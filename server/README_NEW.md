# Campus Project Portal - Backend API Documentation

**API Version:** v1.0.0  
**Last Updated:** January 18, 2026  
**Status:** Production Ready  
**License:** ISC

---

## Table of Contents

1. [Overview](#overview)
2. [API Base URL](#api-base-url)
3. [HTTP Specifications](#http-specifications)
4. [Request/Response Specifications](#requestresponse-specifications)
5. [Authentication](#authentication)
6. [Error Handling](#error-handling)
7. [User Roles](#user-roles)
8. [Rate Limiting](#rate-limiting)
9. [CORS & Security](#cors--security-headers)
10. [Authentication Endpoints](#authentication-endpoints)
11. [Postman Collection](#postman-collection)
12. [Frontend Setup](#frontend-setup-instructions)
13. [Environment Variables](#environment-variables-backend)
14. [Security Notes](#important-security-notes)
15. [Troubleshooting](#troubleshooting)

---

## Overview

The Campus Project Portal Backend provides enterprise-grade RESTful APIs for user authentication and project management. This documentation adheres to industry standards and best practices for API design, security, and documentation.

**Key Features:**

- JWT-based authentication with HTTP-Only cookies
- Email-based password recovery
- Role-based access control (RBAC)
- MongoDB integration
- CORS-enabled for frontend integration
- Comprehensive error handling
- Development and production support

**Technology Stack:**

- **Framework:** Express.js 5.2.1
- **Database:** MongoDB 9.1.4
- **Authentication:** JWT (jsonwebtoken 9.0.3)
- **Password Hashing:** bcrypt 6.0.0
- **Email Service:** nodemailer 7.0.12
- **Runtime:** Node.js (latest LTS)

---

## API Base URL

### Development Environment

```
http://localhost:4000/api/v1
```

### Production Environment

```
https://api.campusprojectportal.com/api/v1
```

**API Configuration:**

- **Protocol:** HTTP/HTTPS
- **Version:** v1
- **Base Path:** `/api/v1`
- **Response Format:** JSON
- **Charset:** UTF-8

---

## HTTP Specifications

### Supported HTTP Methods

| Method | Purpose                    | Idempotent | Safe |
| ------ | -------------------------- | ---------- | ---- |
| GET    | Retrieve resources         | Yes        | Yes  |
| POST   | Create new resources       | No         | No   |
| PUT    | Replace entire resources   | Yes        | No   |
| PATCH  | Partially update resources | No         | No   |
| DELETE | Delete resources           | Yes        | No   |

### Standard Request Headers

All API requests must include:

```
Content-Type: application/json
Accept: application/json
Accept-Encoding: gzip, deflate
Accept-Language: en-US
User-Agent: YourAppName/1.0.0
```

### Standard Response Headers

```
Content-Type: application/json; charset=utf-8
Content-Encoding: gzip
Cache-Control: no-store, must-revalidate
Pragma: no-cache
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Strict-Transport-Security: max-age=31536000; includeSubDomains
Set-Cookie: token=<jwt_token>; HttpOnly; Secure; SameSite=Strict
```

### HTTP Status Codes

| Code | Name                  | Description                          | Use Case                 |
| ---- | --------------------- | ------------------------------------ | ------------------------ |
| 200  | OK                    | Request successful                   | GET, PUT successful      |
| 201  | Created               | Resource created successfully        | POST successful          |
| 204  | No Content            | Request successful, no response body | DELETE successful        |
| 400  | Bad Request           | Invalid request parameters           | Validation error         |
| 401  | Unauthorized          | Authentication required or failed    | Missing/invalid token    |
| 403  | Forbidden             | Insufficient permissions             | Role-based access denied |
| 404  | Not Found             | Resource doesn't exist               | Invalid resource ID      |
| 409  | Conflict              | Resource already exists              | Duplicate entry          |
| 422  | Unprocessable Entity  | Validation failed                    | Invalid data format      |
| 429  | Too Many Requests     | Rate limit exceeded                  | Rate limiting active     |
| 500  | Internal Server Error | Server error                         | Unhandled exception      |
| 502  | Bad Gateway           | Gateway error                        | Server unavailable       |
| 503  | Service Unavailable   | Server maintenance                   | Temporary downtime       |

---

## Request/Response Specifications

### Request Validation Rules

#### Email Validation

- **Format:** RFC 5322 compliant
- **Regex Pattern:**
  ```
  /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
  ```
- **Unique:** Per role (email + role must be unique)
- **Case Handling:** Automatically converted to lowercase
- **Valid Examples:**
  - `user@example.com`
  - `john.doe@university.edu`
  - `student+tag@domain.co.uk`
- **Invalid Examples:**
  - `user@` (incomplete)
  - `@example.com` (no local part)
  - `user name@example.com` (space in local part)

#### Password Validation

- **Minimum Length:** 6 characters
- **Maximum Length:** 128 characters
- **Recommended Length:** 12+ characters
- **Recommended Pattern:** Uppercase + Lowercase + Numbers + Special chars
- **Hashing Algorithm:** bcrypt (10 rounds)
- **Valid Examples:**
  - `SecurePass123`
  - `MyPass@2026`
  - `CorrectHorseBatteryStaple`
- **Invalid Examples:**
  - `12345` (too short)
  - `password` (too simple, no numbers)

#### Name Validation

- **Minimum Length:** 1 character
- **Maximum Length:** 30 characters
- **Allowed Characters:** Letters (a-z, A-Z), numbers (0-9), spaces, hyphens, apostrophes
- **Trimming:** Leading/trailing whitespace automatically removed
- **Validation:** Custom error message in response
- **Valid Examples:**
  - `John Doe`
  - `Maria Garcia-Smith`
  - `Jean-Pierre O'Connor`
- **Invalid Examples:**
  - Empty string
  - String with only spaces
  - String > 30 characters

#### Role Validation

- **Valid Values:** `"student"` | `"Professor"` | `"admin"`
- **Case Sensitive:** Must match exactly
- **Default Value:** `"student"` (if omitted during registration)
- **Immutable:** Cannot be changed after registration
- **Valid Examples:**
  - `"student"`
  - `"Professor"`
  - `"admin"`
- **Invalid Examples:**
  - `"STUDENT"` (wrong case)
  - `"Teacher"` (use "Professor")
  - `"student "` (extra space)
  - `"prof"` (abbreviation not allowed)

### Standard Response Format

All successful API responses follow this structure:

```json
{
  "success": true,
  "message": "Operation description or status message",
  "token": "JWT token string (only for authentication endpoints)",
  "user": {
    "_id": "MongoDB ObjectId",
    "name": "User's name",
    "email": "user@example.com",
    "role": "student|Professor|admin"
  },
  "data": {}
}
```

### Standard Error Response Format

All error responses follow this structure:

```json
{
  "success": false,
  "message": "Error description or validation message",
  "errors": {
    "fieldName": "Field-specific error message"
  },
  "stack": "Error stack trace (development only)"
}
```

---

## Authentication

### Token Management

**JWT Token Specifications:**

- **Type:** JSON Web Token (JWT)
- **Algorithm:** HS256 (HMAC using SHA-256)
- **Signature:** Signed with `JWT_SECRET` environment variable
- **Duration:** Configurable via `JWT_EXPIRE` (default: 7 days)
- **Format:** Bearer token or HTTP-Only cookie

**JWT Payload Structure:**

```json
{
  "id": "607f1f77bcf86cd799439011",
  "iat": 1705579800,
  "exp": 1706184600
}
```

**JWT Header:**

```json
{
  "alg": "HS256",
  "typ": "JWT"
}
```

**Cookie Security Configuration:**

```
Name: token
Value: <JWT_TOKEN>
HttpOnly: true (not accessible via JavaScript)
Secure: true (only sent over HTTPS)
SameSite: Strict (CSRF protection)
Path: /
Max-Age: 604800 seconds (7 days default)
Domain: .campusprojectportal.com
```

### Token Lifecycle

```
┌──────────────────────────────────────────────────────┐
│                  LOGIN REQUEST                        │
│  POST /api/v1/auth/login                             │
│  { email, password, role }                           │
└───────────────────┬──────────────────────────────────┘
                    │
                    ▼
┌──────────────────────────────────────────────────────┐
│            VALIDATE CREDENTIALS                       │
│  ✓ Find user in database                             │
│  ✓ Verify password hash using bcrypt                 │
│  ✓ Validate role matches registered role             │
└───────────────────┬──────────────────────────────────┘
                    │
                    ▼
┌──────────────────────────────────────────────────────┐
│            GENERATE JWT TOKEN                         │
│  ✓ Create payload with user ID                       │
│  ✓ Sign with JWT_SECRET                              │
│  ✓ Set expiration (now + JWT_EXPIRE)                 │
└───────────────────┬──────────────────────────────────┘
                    │
                    ▼
┌──────────────────────────────────────────────────────┐
│        SET HTTP-ONLY COOKIE & RESPOND                │
│  ✓ Set-Cookie: token=JWT_TOKEN (HttpOnly)            │
│  ✓ Response: { success, token, user, message }       │
│  ✓ Cookie automatically sent on next requests        │
└───────────────────┬──────────────────────────────────┘
                    │
                    ▼
┌──────────────────────────────────────────────────────┐
│         AUTHENTICATED REQUESTS                        │
│  ✓ Cookie sent automatically with each request       │
│  ✓ Middleware extracts & verifies token              │
│  ✓ User object populated in req.user                 │
│  ✓ Request proceeds to handler                       │
└──────────────────────────────────────────────────────┘
```

### Token Verification Process

```
REQUEST → Extract token from cookie
          ↓
          Verify JWT signature (using JWT_SECRET)
          ↓
          Check token expiration (exp claim)
          ↓
          Decode token to get user ID
          ↓
          Query database for user
          ↓
          Populate req.user object
          ↓
          PROCEED OR REJECT
```

### Key Points

- Token is **automatically set** in HTTP-Only cookie (not accessible via JavaScript)
- Token is **automatically sent** with each request (browser handles this)
- Token **cannot be accessed** or modified by frontend JavaScript (security feature)
- Token **automatically expires** after configured duration
- Expired token results in **401 Unauthorized** response
- User must **re-authenticate** to get new token

---

## Error Handling

### Error Response Structure

```json
{
  "success": false,
  "message": "Human-readable error message",
  "statusCode": 400,
  "timestamp": "2026-01-18T10:30:00Z",
  "path": "/api/v1/auth/login",
  "method": "POST"
}
```

### Common Error Scenarios

#### 1. Missing Required Fields

**HTTP Status:** 400 Bad Request

**Request:**

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**

```json
{
  "success": false,
  "message": "Please provide all required fields"
}
```

**Solution:** Ensure all required fields are included in request body

#### 2. Invalid Credentials

**HTTP Status:** 401 Unauthorized

**Request:**

```json
{
  "email": "user@example.com",
  "password": "wrongpassword",
  "role": "student"
}
```

**Response:**

```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

**Solution:** Verify correct email and password combination

#### 3. User Already Exists

**HTTP Status:** 400 Bad Request

**Request:**

```json
{
  "name": "John Doe",
  "email": "existing@example.com",
  "password": "password123",
  "role": "student"
}
```

**Response:**

```json
{
  "success": false,
  "message": "User already exists"
}
```

**Solution:** Use different email or login if user already exists

#### 4. Missing Authentication Token

**HTTP Status:** 401 Unauthorized

**Request:** (without token in cookie)

```
GET /api/v1/auth/me
```

**Response:**

```json
{
  "success": false,
  "message": "Please login to access this resource"
}
```

**Solution:** Login first to obtain token, ensure credentials are enabled in requests

#### 5. Invalid or Expired Token

**HTTP Status:** 400 Bad Request

**Response:**

```json
{
  "success": false,
  "message": "Json Web Token is Invalid, Try Again"
}
```

or

```json
{
  "success": false,
  "message": "Json Web Token is Expired, Try Again"
}
```

**Solution:** Login again to get new token

#### 6. User Not Found

**HTTP Status:** 404 Not Found

**Response:**

```json
{
  "success": false,
  "message": "User not found with this email"
}
```

**Solution:** Verify email exists in system or register new user

### Error Code Reference

| Error Code          | HTTP Status | Message                                   | Cause                         |
| ------------------- | ----------- | ----------------------------------------- | ----------------------------- |
| MISSING_FIELDS      | 400         | "Please provide all required fields"      | Required field(s) missing     |
| USER_EXISTS         | 400         | "User already exists"                     | Email+role already registered |
| INVALID_CREDS       | 401         | "Invalid email or password"               | Wrong email or password       |
| NO_TOKEN            | 401         | "Please login to access this resource"    | Missing token                 |
| INVALID_TOKEN       | 400         | "Json Web Token is Invalid, Try Again"    | Token signature invalid       |
| EXPIRED_TOKEN       | 400         | "Json Web Token is Expired, Try Again"    | Token has expired             |
| USER_NOT_FOUND      | 404         | "User not found with this id"             | User ID doesn't exist         |
| EMAIL_NOT_FOUND     | 404         | "User not found with this email"          | Email not registered          |
| INVALID_RESET_TOKEN | 400         | "Invalid or expired password reset token" | Token missing/expired         |
| PASSWORD_MISMATCH   | 400         | "Password does not match"                 | Passwords don't match         |
| EMAIL_FAILED        | 500         | "Failed to send email"                    | SMTP error                    |

---

## User Roles

### Role Definitions

The system implements three distinct user roles with specific permissions:

| Role          | Description          | Permissions                                        | Use Case                     |
| ------------- | -------------------- | -------------------------------------------------- | ---------------------------- |
| **student**   | Project contributor  | Submit proposals, upload files, view feedback      | Primary project participants |
| **Professor** | Project supervisor   | Assign students, provide feedback, manage projects | Faculty supervisors          |
| **admin**     | System administrator | Manage all users, system configuration             | System maintenance           |

### Role Assignment

- **Assignment:** During registration (user selects their role)
- **Immutability:** Cannot be changed after registration
- **Uniqueness:** Email must be unique per role (same email can register as different role)
- **Default:** "student" (if role not specified)

### Role Examples

```javascript
// Valid role combinations
student + john@example.com
Professor + john@example.com  // Different registration
admin + admin@example.com
```

---

## Rate Limiting

### Current Status

**Not Implemented** - Available for production deployment

### Planned Implementation

```
Tier 1 (Public endpoints):
- 30 requests per minute
- 1000 requests per hour
- 10000 requests per day

Tier 2 (Authenticated endpoints):
- 60 requests per minute
- 3000 requests per hour
- 50000 requests per day

Tier 3 (Admin endpoints):
- Unlimited
```

### Response Headers (When Implemented)

```
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 59
X-RateLimit-Reset: 1705579860
Retry-After: 60
```

### Exceeding Rate Limit

**HTTP Status:** 429 Too Many Requests

```json
{
  "success": false,
  "message": "Rate limit exceeded. Please try again later.",
  "retryAfter": 60
}
```

---

## CORS & Security Headers

### CORS Configuration

**Allowed Origins:**

```javascript
origin: process.env.FRONTEND_URL;
```

**Allowed Methods:**

```
GET, POST, PUT, DELETE, OPTIONS
```

**Allowed Headers:**

```
Content-Type, Authorization, Accept, Accept-Language
```

**Credentials:**

```
true (cookies will be sent/received)
```

**Max Age:**

```
86400 seconds (24 hours)
```

### Frontend CORS Setup

**Using Axios:**

```javascript
import axios from "axios";

const instance = axios.create({
  baseURL: "http://localhost:4000/api/v1",
  withCredentials: true, // Enable cookies
  headers: {
    "Content-Type": "application/json",
  },
});
```

**Using Fetch API:**

```javascript
fetch("http://localhost:4000/api/v1/auth/login", {
  method: "POST",
  credentials: "include", // Enable cookies
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    email: "user@example.com",
    password: "password123",
    role: "student",
  }),
});
```

### Security Headers

```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Strict-Transport-Security: max-age=31536000; includeSubDomains
Content-Security-Policy: default-src 'self'
```

---

## Authentication Endpoints

### 1. Register User

Create a new user account with specified role.

**Endpoint:**

```
POST /auth/register
```

**HTTP Method:** POST  
**Authentication:** Not required  
**Rate Limit:** 5 requests per minute

**Request Headers:**

```
Content-Type: application/json
Accept: application/json
```

**Request Body:**

```json
{
  "name": "John Doe",
  "email": "john.doe@example.com",
  "password": "SecurePassword123",
  "role": "student"
}
```

**Request Parameters:**

| Parameter | Type   | Required | Constraints                  | Example            |
| --------- | ------ | -------- | ---------------------------- | ------------------ |
| name      | String | Yes      | Min: 1, Max: 30 chars        | "John Doe"         |
| email     | String | Yes      | Valid email, unique per role | "john@example.com" |
| password  | String | Yes      | Min: 6 chars                 | "SecurePass123"    |
| role      | String | Yes      | student\|Professor\|admin    | "student"          |

**Success Response (201 Created):**

```json
{
  "success": true,
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjYwN2YxZjc3YmNmODZjZDc5OTQzOTAxMSIsImlhdCI6MTcwNTU3OTgwMCwiZXhwIjoxNzA2MTg0NjAwfQ.signature",
  "user": {
    "_id": "607f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john.doe@example.com",
    "role": "student",
    "department": null,
    "experties": null,
    "maxstudents": 10,
    "assignedstudents": [],
    "supervisor": null,
    "project": null,
    "createdAt": "2026-01-18T10:30:00.000Z",
    "updatedAt": "2026-01-18T10:30:00.000Z"
  }
}
```

**Cookies Set:**

```
token=<JWT_TOKEN>; HttpOnly; Secure; SameSite=Strict; Max-Age=604800
```

**Error Response (400 Bad Request) - Missing Fields:**

```json
{
  "success": false,
  "message": "Please provide all required fields"
}
```

**Error Response (400 Bad Request) - User Exists:**

```json
{
  "success": false,
  "message": "User already exists"
}
```

**cURL Example:**

```bash
curl -X POST http://localhost:4000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass123",
    "role": "student"
  }'
```

**JavaScript/Axios Example:**

```javascript
const registerUser = async (userData) => {
  try {
    const response = await axios.post(
      "http://localhost:4000/api/v1/auth/register",
      userData,
      { withCredentials: true },
    );
    console.log("Registration successful:", response.data.user);
    return response.data;
  } catch (error) {
    console.error("Registration failed:", error.response.data.message);
    throw error;
  }
};

// Usage
registerUser({
  name: "John Doe",
  email: "john@example.com",
  password: "SecurePass123",
  role: "student",
});
```

---

### 2. Login User

Authenticate user and establish session.

**Endpoint:**

```
POST /auth/login
```

**HTTP Method:** POST  
**Authentication:** Not required  
**Rate Limit:** 10 requests per minute

**Request Headers:**

```
Content-Type: application/json
Accept: application/json
```

**Request Body:**

```json
{
  "email": "john.doe@example.com",
  "password": "SecurePassword123",
  "role": "student"
}
```

**Request Parameters:**

| Parameter | Type   | Required | Constraints               | Example            |
| --------- | ------ | -------- | ------------------------- | ------------------ |
| email     | String | Yes      | Valid email               | "john@example.com" |
| password  | String | Yes      | Min: 6 chars              | "SecurePass123"    |
| role      | String | Yes      | student\|Professor\|admin | "student"          |

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "User logged in successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjYwN2YxZjc3YmNmODZjZDc5OTQzOTAxMSIsImlhdCI6MTcwNTU3OTgwMCwiZXhwIjoxNzA2MTg0NjAwfQ.signature",
  "user": {
    "_id": "607f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john.doe@example.com",
    "role": "student",
    "department": null,
    "experties": null,
    "maxstudents": 10,
    "assignedstudents": [],
    "supervisor": null,
    "project": null,
    "createdAt": "2026-01-18T10:30:00.000Z",
    "updatedAt": "2026-01-18T10:30:00.000Z"
  }
}
```

**Cookies Set:**

```
token=<JWT_TOKEN>; HttpOnly; Secure; SameSite=Strict; Max-Age=604800
```

**Error Response (400 Bad Request) - Missing Fields:**

```json
{
  "success": false,
  "message": "Please provide all required fields"
}
```

**Error Response (401 Unauthorized) - Invalid Credentials:**

```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

**cURL Example:**

```bash
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123",
    "role": "student"
  }'
```

**JavaScript/Axios Example:**

```javascript
const loginUser = async (email, password, role) => {
  try {
    const response = await axios.post(
      "http://localhost:4000/api/v1/auth/login",
      { email, password, role },
      { withCredentials: true },
    );
    console.log("Login successful:", response.data.user);
    return response.data;
  } catch (error) {
    console.error("Login failed:", error.response.data.message);
    throw error;
  }
};

// Usage
loginUser("john@example.com", "SecurePass123", "student");
```

---

### 3. Get Current User

Retrieve authenticated user information.

**Endpoint:**

```
GET /auth/me
```

**HTTP Method:** GET  
**Authentication:** Required (JWT token in cookie)  
**Rate Limit:** Unlimited (authenticated endpoints)

**Request Headers:**

```
Content-Type: application/json
Accept: application/json
Cookie: token=<JWT_TOKEN>
```

**Request Body:** None

**Success Response (200 OK):**

```json
{
  "success": true,
  "user": {
    "_id": "607f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john.doe@example.com",
    "role": "student",
    "department": null,
    "experties": null,
    "maxstudents": 10,
    "assignedstudents": [],
    "supervisor": null,
    "project": null,
    "createdAt": "2026-01-18T10:30:00.000Z",
    "updatedAt": "2026-01-18T10:30:00.000Z"
  }
}
```

**Error Response (401 Unauthorized) - Not Authenticated:**

```json
{
  "success": false,
  "message": "Please login to access this resource"
}
```

**Error Response (404 Not Found):**

```json
{
  "success": false,
  "message": "User not found with this id"
}
```

**cURL Example:**

```bash
curl -X GET http://localhost:4000/api/v1/auth/me \
  -H "Content-Type: application/json" \
  -b cookies.txt
```

**JavaScript/Axios Example:**

```javascript
const getCurrentUser = async () => {
  try {
    const response = await axios.get("http://localhost:4000/api/v1/auth/me", {
      withCredentials: true,
    });
    console.log("Current user:", response.data.user);
    return response.data.user;
  } catch (error) {
    console.error("Failed to get user:", error.response.data.message);
    return null;
  }
};

// Usage
const user = await getCurrentUser();
```

---

### 4. Logout User

Clear authentication session and remove token.

**Endpoint:**

```
GET /auth/logout
```

**HTTP Method:** GET  
**Authentication:** Required (JWT token in cookie)  
**Rate Limit:** 10 requests per minute

**Request Headers:**

```
Cookie: token=<JWT_TOKEN>
```

**Request Body:** None

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "User logged out successfully"
}
```

**Cookies Cleared:**

```
token=; HttpOnly; Secure; SameSite=Strict; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT
```

**Error Response (401 Unauthorized):**

```json
{
  "success": false,
  "message": "Please login to access this resource"
}
```

**cURL Example:**

```bash
curl -X GET http://localhost:4000/api/v1/auth/logout \
  -b cookies.txt \
  -c cookies.txt
```

**JavaScript/Axios Example:**

```javascript
const logoutUser = async () => {
  try {
    await axios.get("http://localhost:4000/api/v1/auth/logout", {
      withCredentials: true,
    });
    console.log("Logged out successfully");
    // Redirect to login
    window.location.href = "/login";
  } catch (error) {
    console.error("Logout failed:", error.response.data.message);
  }
};

// Usage
logoutUser();
```

---

### 5. Forgot Password

Request password reset email.

**Endpoint:**

```
POST /auth/password/forgot-password
```

**HTTP Method:** POST  
**Authentication:** Not required  
**Rate Limit:** 3 requests per minute per email

**Request Headers:**

```
Content-Type: application/json
Accept: application/json
```

**Request Body:**

```json
{
  "email": "john.doe@example.com"
}
```

**Request Parameters:**

| Parameter | Type   | Required | Constraints             | Example            |
| --------- | ------ | -------- | ----------------------- | ------------------ |
| email     | String | Yes      | Valid email, must exist | "john@example.com" |

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Email sent to john.doe@example.com successfully"
}
```

**Email Details:**

- **From:** SMTP_USER configured in .env
- **To:** User's registered email
- **Subject:** Campus Project Portal Password Recovery
- **Format:** HTML (responsive design)
- **Link:** `${FRONTEND_URL}/resetpassword/${RESET_TOKEN}`
- **Validity:** 10 minutes from request time

**Email Content Preview:**

```html
Subject: Campus Project Portal Password Recovery You are receiving this email
because a password reset request was made for your Campus Project Portal
account. Click the button below to reset your password. This link is valid for a
limited time. [Reset Password Button] →
https://yourfrontend.com/resetpassword/ABC123... If you did not request this,
please ignore this email. Your password will remain unchanged. © 2026 Campus
Project Portal
```

**Error Response (404 Not Found):**

```json
{
  "success": false,
  "message": "User not found with this email"
}
```

**Error Response (500 Internal Server Error):**

```json
{
  "success": false,
  "message": "Failed to send email"
}
```

**cURL Example:**

```bash
curl -X POST http://localhost:4000/api/v1/auth/password/forgot-password \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com"
  }'
```

**JavaScript/Axios Example:**

```javascript
const requestPasswordReset = async (email) => {
  try {
    const response = await axios.post(
      "http://localhost:4000/api/v1/auth/password/forgot-password",
      { email },
    );
    console.log("Reset email sent:", response.data.message);
    return response.data;
  } catch (error) {
    console.error("Request failed:", error.response.data.message);
    throw error;
  }
};

// Usage
requestPasswordReset("john@example.com");
```

**Frontend Flow:**

1. User enters email on "Forgot Password" page
2. Frontend sends POST to `/auth/password/forgot-password`
3. Backend sends email with reset link
4. User clicks link in email (redirects to reset password page)
5. Extract reset token from URL: `/resetpassword/:token`
6. User enters new password
7. Call `/auth/password/reset-password/:token` endpoint

---

### 6. Reset Password

Complete password reset using token from email.

**Endpoint:**

```
PUT /auth/password/reset-password/:token
```

**HTTP Method:** PUT  
**Authentication:** Not required (token in URL)  
**Rate Limit:** 5 requests per minute

**Request Headers:**

```
Content-Type: application/json
Accept: application/json
```

**URL Parameters:**

| Parameter | Type   | Required | Constraints                    | Example                |
| --------- | ------ | -------- | ------------------------------ | ---------------------- |
| token     | String | Yes      | From email link, valid <10 min | `a1b2c3d4e5f6g7h8i9j0` |

**Request Body:**

```json
{
  "password": "NewSecurePassword123",
  "comparePassword": "NewSecurePassword123"
}
```

**Request Parameters:**

| Parameter       | Type   | Required | Constraints                              | Example            |
| --------------- | ------ | -------- | ---------------------------------------- | ------------------ |
| password        | String | Yes      | Min: 6 chars, must match comparePassword | "NewSecurePass123" |
| comparePassword | String | Yes      | Must equal password field                | "NewSecurePass123" |

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Password reset successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjYwN2YxZjc3YmNmODZjZDc5OTQzOTAxMSIsImlhdCI6MTcwNTU3OTgwMCwiZXhwIjoxNzA2MTg0NjAwfQ.signature",
  "user": {
    "_id": "607f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john.doe@example.com",
    "role": "student",
    "department": null,
    "experties": null,
    "maxstudents": 10,
    "assignedstudents": [],
    "supervisor": null,
    "project": null,
    "createdAt": "2026-01-18T10:30:00.000Z",
    "updatedAt": "2026-01-18T10:30:00.000Z"
  }
}
```

**Cookies Set:**

```
token=<JWT_TOKEN>; HttpOnly; Secure; SameSite=Strict; Max-Age=604800
```

**Error Response (400 Bad Request) - Missing Fields:**

```json
{
  "success": false,
  "message": "Please provide all required fields"
}
```

**Error Response (400 Bad Request) - Invalid/Expired Token:**

```json
{
  "success": false,
  "message": "Invalid or expired password reset token"
}
```

**Error Response (400 Bad Request) - Password Mismatch:**

```json
{
  "success": false,
  "message": "Password does not match"
}
```

**cURL Example:**

```bash
curl -X PUT http://localhost:4000/api/v1/auth/password/reset-password/abc123def456 \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{
    "password": "NewSecurePass123",
    "comparePassword": "NewSecurePass123"
  }'
```

**JavaScript/Axios Example:**

```javascript
const resetPassword = async (token, newPassword) => {
  try {
    const response = await axios.put(
      `http://localhost:4000/api/v1/auth/password/reset-password/${token}`,
      {
        password: newPassword,
        comparePassword: newPassword,
      },
      { withCredentials: true },
    );
    console.log(
      "Password reset successful, user logged in:",
      response.data.user,
    );
    return response.data;
  } catch (error) {
    console.error("Reset failed:", error.response.data.message);
    throw error;
  }
};

// Usage
const token = new URLSearchParams(window.location.search).get("token");
resetPassword(token, "NewSecurePass123");
```

**Important Notes:**

- Token expires 10 minutes after generation
- After successful reset, user is **automatically logged in**
- New JWT token is issued (in response and cookie)
- Reset token fields are cleared from user document
- Redirect to dashboard after success

---

## Postman Collection

### Collection Setup

**Import Steps:**

1. Open Postman
2. Click "Import" in top-left
3. Paste the following JSON
4. Click "Import"

**Postman Collection JSON:**

Create a file named `Campus_Project_Portal.postman_collection.json`:

```json
{
  "info": {
    "name": "Campus Project Portal API",
    "version": "1.0.0",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Authentication",
      "item": [
        {
          "name": "Register User",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Content-Type",
                "value": "application/json"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"name\": \"John Doe\",\n  \"email\": \"john@example.com\",\n  \"password\": \"SecurePass123\",\n  \"role\": \"student\"\n}"
            },
            "url": {
              "raw": "{{baseUrl}}/auth/register",
              "host": ["{{baseUrl}}"],
              "path": ["auth", "register"]
            }
          }
        },
        {
          "name": "Login User",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Content-Type",
                "value": "application/json"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"john@example.com\",\n  \"password\": \"SecurePass123\",\n  \"role\": \"student\"\n}"
            },
            "url": {
              "raw": "{{baseUrl}}/auth/login",
              "host": ["{{baseUrl}}"],
              "path": ["auth", "login"]
            }
          }
        },
        {
          "name": "Get Current User",
          "request": {
            "method": "GET",
            "header": [],
            "url": {
              "raw": "{{baseUrl}}/auth/me",
              "host": ["{{baseUrl}}"],
              "path": ["auth", "me"]
            }
          }
        },
        {
          "name": "Logout User",
          "request": {
            "method": "GET",
            "header": [],
            "url": {
              "raw": "{{baseUrl}}/auth/logout",
              "host": ["{{baseUrl}}"],
              "path": ["auth", "logout"]
            }
          }
        },
        {
          "name": "Forgot Password",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Content-Type",
                "value": "application/json"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"john@example.com\"\n}"
            },
            "url": {
              "raw": "{{baseUrl}}/auth/password/forgot-password",
              "host": ["{{baseUrl}}"],
              "path": ["auth", "password", "forgot-password"]
            }
          }
        },
        {
          "name": "Reset Password",
          "request": {
            "method": "PUT",
            "header": [
              {
                "key": "Content-Type",
                "value": "application/json"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"password\": \"NewSecurePass123\",\n  \"comparePassword\": \"NewSecurePass123\"\n}"
            },
            "url": {
              "raw": "{{baseUrl}}/auth/password/reset-password/:token",
              "host": ["{{baseUrl}}"],
              "path": ["auth", "password", "reset-password", ":token"]
            }
          }
        }
      ]
    }
  ],
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:4000/api/v1"
    }
  ]
}
```

### Using Collection

1. **Set Base URL:**
   - Click "Environments" → "Globals"
   - Add variable: `baseUrl: http://localhost:4000/api/v1`

2. **Test Endpoints:**
   - Select endpoint from collection
   - Modify request body as needed
   - Click "Send"

3. **Cookies:**
   - Postman automatically manages cookies
   - After login, token is stored automatically
   - Subsequent authenticated requests include token

---

## Frontend Setup Instructions

### 1. Axios Configuration

**File:** `src/lib/axios.js`

```javascript
import axios from "axios";

const instance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:4000/api/v1",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
});

// Request interceptor
instance.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Response interceptor
instance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Redirect to login if unauthorized
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

export default instance;
```

### 2. Environment Variables

**File:** `.env.local` (development)

```env
VITE_API_URL=http://localhost:4000/api/v1
VITE_FRONTEND_URL=http://localhost:5173
```

**File:** `.env.production` (production)

```env
VITE_API_URL=https://api.campusprojectportal.com/api/v1
VITE_FRONTEND_URL=https://campusprojectportal.com
```

### 3. Authentication Hook

**File:** `src/hooks/useAuth.js`

```javascript
import { useEffect, useState } from "react";
import axiosInstance from "@/lib/axios";

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await axiosInstance.get("/auth/me");
      setUser(response.data.user);
    } catch (err) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password, role) => {
    try {
      const response = await axiosInstance.post("/auth/login", {
        email,
        password,
        role,
      });
      setUser(response.data.user);
      return response.data;
    } catch (err) {
      throw new Error(err.response?.data?.message || "Login failed");
    }
  };

  const logout = async () => {
    try {
      await axiosInstance.get("/auth/logout");
      setUser(null);
    } catch (err) {
      throw new Error(err.response?.data?.message || "Logout failed");
    }
  };

  return { user, loading, error, login, logout, checkAuth };
};
```

### 4. Protected Route Component

**File:** `src/components/ProtectedRoute.jsx`

```javascript
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

export const ProtectedRoute = ({ children, requiredRole }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/unauthorized" />;
  }

  return children;
};
```

### 5. Example Page: Login

**File:** `src/pages/auth/LoginPage.jsx`

```javascript
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import axiosInstance from "@/lib/axios";

export const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password, role);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      <div>
        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>
      <div>
        <label>Role</label>
        <select value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="student">Student</option>
          <option value="Professor">Professor</option>
          <option value="admin">Admin</option>
        </select>
      </div>
      {error && <div className="error">{error}</div>}
      <button type="submit" disabled={loading}>
        {loading ? "Logging in..." : "Login"}
      </button>
    </form>
  );
};
```

---

## Environment Variables (Backend)

**File:** `.env` (server root)

```env
# Server Configuration
PORT=4000
NODE_ENV=development

# Database Configuration
MONGODB_URL=mongodb://localhost:27017

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_at_least_32_characters_long
JWT_EXPIRE=7d
COOKIE_EXPIRY=7

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SERVICE=gmail
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_specific_password

# Frontend URL (for CORS and email links)
FRONTEND_URL=http://localhost:5173
```

### Environment Variable Descriptions

| Variable      | Purpose             | Example                   | Notes                                      |
| ------------- | ------------------- | ------------------------- | ------------------------------------------ |
| PORT          | Server port         | 4000                      | Change if port already in use              |
| NODE_ENV      | Environment type    | development\|production   | Affects error stack traces                 |
| MONGODB_URL   | Database connection | mongodb://localhost:27017 | Include auth if needed                     |
| JWT_SECRET    | JWT signing key     | long_random_string        | Min 32 characters, keep secret             |
| JWT_EXPIRE    | Token expiration    | 7d                        | 1d=1 day, 7d=7 days                        |
| COOKIE_EXPIRY | Cookie duration     | 7                         | In days, should match JWT_EXPIRE           |
| SMTP_HOST     | Email server        | smtp.gmail.com            | SMTP server address                        |
| SMTP_PORT     | Email port          | 465                       | 465=SSL, 587=TLS                           |
| SMTP_SERVICE  | Email service       | gmail                     | Service name from nodemailer               |
| SMTP_USER     | Email account       | your@gmail.com            | Sender email address                       |
| SMTP_PASSWORD | Email password      | app_password              | Google App Password (not regular password) |
| FRONTEND_URL  | Frontend domain     | http://localhost:5173     | For CORS and email links                   |

### Gmail Setup for Email Service

1. **Enable 2-Factor Authentication:**
   - Go to Google Account settings
   - Enable 2-Step Verification

2. **Generate App Password:**
   - Go to myaccount.google.com/apppasswords
   - Select "Mail" and "Windows Computer"
   - Copy generated password
   - Use as `SMTP_PASSWORD`

3. **Add to .env:**
   ```env
   SMTP_USER=your_email@gmail.com
   SMTP_PASSWORD=xxxx xxxx xxxx xxxx
   ```

---

## Important Security Notes

### 1. Token Security

✓ **DO:**

- Use HTTP-Only cookies (automatic, set by backend)
- Enable credentials in all requests
- Check token expiry and redirect to login
- Use HTTPS in production

✗ **DON'T:**

- Store tokens in localStorage
- Expose token in URL or logs
- Send token in request body
- Use JWT_SECRET in frontend

### 2. Password Security

✓ **DO:**

- Require minimum 6 characters (recommend 12+)
- Show password strength indicator
- Use bcrypt for hashing (handled by backend)
- Implement password reset feature

✗ **DON'T:**

- Store passwords in plain text
- Log passwords
- Transmit over HTTP (use HTTPS)
- Hardcode credentials in code

### 3. CORS & Credentials

✓ **DO:**

```javascript
// Correct
axios.defaults.withCredentials = true;
fetch(url, { credentials: "include" });
```

✗ **DON'T:**

```javascript
// Wrong
axios.defaults.withCredentials = false;
fetch(url); // Missing credentials
```

### 4. Error Handling

✓ **DO:**

- Handle 401 Unauthorized (redirect to login)
- Show user-friendly error messages
- Log errors for debugging (development only)
- Implement retry logic for network errors

✗ **DON'T:**

- Expose database errors to users
- Show sensitive information in error messages
- Store tokens in session storage
- Make authenticated requests without checking token

### 5. Input Validation

✓ **DO:**

- Validate email format on frontend
- Check password requirements before sending
- Validate role before sending
- Show validation errors to user

✗ **DON'T:**

- Trust user input without validation
- Send empty/null values
- Allow scripts in input fields
- Bypass validation on frontend

### 6. API Security

✓ **DO:**

- Use environment variables for secrets
- Keep JWT_SECRET secure
- Implement rate limiting
- Monitor API logs
- Use HTTPS/TLS
- Add request timeout

✗ **DON'T:**

- Expose JWT_SECRET in frontend code
- Use default credentials
- Leave debug logs in production
- Accept all origins in CORS

---

## Troubleshooting

### Issue: "CORS Error" or "Access to XMLHttpRequest blocked"

**Symptoms:**

```
Access to XMLHttpRequest at 'http://localhost:4000/...'
from origin 'http://localhost:5173' has been blocked by CORS policy
```

**Causes:**

1. Frontend URL not in CORS whitelist
2. Credentials not enabled in request
3. Missing/wrong headers

**Solutions:**

```javascript
// 1. Enable credentials in axios
axios.defaults.withCredentials = true;

// 2. Check .env FRONTEND_URL
FRONTEND_URL=http://localhost:5173

// 3. Verify request headers
const response = await axios.post(url, data, {
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' }
});

// 4. Restart backend server after changing .env
npm run dev
```

---

### Issue: "Please login to access this resource"

**Symptoms:**

```json
{
  "success": false,
  "message": "Please login to access this resource"
}
```

**Causes:**

1. Token not sent in cookie
2. Token expired
3. Credentials not enabled

**Solutions:**

```javascript
// 1. Check if credentials are enabled
axios.defaults.withCredentials = true;

// 2. Verify cookie is being sent
// Open DevTools → Network → Check Cookie header

// 3. Check token expiry and re-login
const user = await axios
  .get("/auth/me", {
    withCredentials: true,
  })
  .catch(() => null);

// 4. If null, redirect to login
if (!user) window.location.href = "/login";
```

---

### Issue: "Invalid email or password"

**Symptoms:**

```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

**Causes:**

1. Incorrect email
2. Incorrect password
3. Wrong role
4. User not registered

**Solutions:**

```javascript
// 1. Verify email exists
// 2. Check password is correct
// 3. Ensure role matches registration
// 4. Verify user was registered in that role

// Debug: Check what you're sending
console.log({
  email: "user@example.com",
  password: "***",
  role: "student",
});
```

---

### Issue: "User already exists"

**Symptoms:**

```json
{
  "success": false,
  "message": "User already exists"
}
```

**Causes:**

1. Email already registered with same role
2. Duplicate registration attempt

**Solutions:**

```javascript
// 1. Use different email
// 2. Use same email with different role (possible)
// 3. Login with existing account instead
// 4. Reset password if forgotten

// Note: Same email can be used for different roles
// john@example.com as "student"
// john@example.com as "Professor"  ✓ Allowed
```

---

### Issue: "Failed to send email"

**Symptoms:**

```json
{
  "success": false,
  "message": "Failed to send email"
}
```

**Causes:**

1. SMTP credentials incorrect
2. Gmail 2FA not enabled
3. App password not generated
4. Email service not configured

**Solutions:**

```env
# 1. Verify SMTP settings
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SERVICE=gmail
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password

# 2. Generate app password (not regular password)
# https://myaccount.google.com/apppasswords

# 3. Enable 2FA on Gmail account

# 4. Check firewall/network allows SMTP
# Port 465 (SSL) or 587 (TLS) must be open

# 5. Restart server after changes
npm run dev

# 6. Check server logs for detailed error
```

---

### Issue: Token Expires Unexpectedly

**Symptoms:**

```json
{
  "success": false,
  "message": "Json Web Token is Expired, Try Again"
}
```

**Causes:**

1. JWT_EXPIRE too short
2. System clock out of sync
3. Token not refreshed

**Solutions:**

```env
# 1. Check JWT expiry duration
JWT_EXPIRE=7d  # Adjust if too short
COOKIE_EXPIRY=7  # Should match (in days)

# 2. Verify server time is correct
# date command on server

# 3. Implement token refresh (planned feature)
# For now, user must re-login

# 4. Check browser cookie Max-Age
# DevTools → Application → Cookies
```

---

### Issue: Lost Session After Page Refresh

**Symptoms:**

- User logged in, but lost after F5 refresh
- `GET /auth/me` returns 401

**Causes:**

1. Cookie not persisted
2. `withCredentials: true` not set
3. Cookie deleted by browser

**Solutions:**

```javascript
// 1. Always enable credentials
const instance = axios.create({
  withCredentials: true  // CRITICAL
});

// 2. Check cookie is HttpOnly and Secure
// DevTools → Application → Cookies
// Should have ✓ HttpOnly and ✓ Secure

// 3. Verify browser allows cookies
// Settings → Privacy & Security

// 4. Clear cookies and re-login
// DevTools → Application → Cookies → Delete

// 5. Check FRONTEND_URL matches in .env
FRONTEND_URL=http://localhost:5173
```

---

### Issue: Password Reset Token Invalid

**Symptoms:**

```json
{
  "success": false,
  "message": "Invalid or expired password reset token"
}
```

**Causes:**

1. Token more than 10 minutes old
2. Token tampered with
3. Wrong token format
4. User changed after reset request

**Solutions:**

```javascript
// 1. Request new reset email
// Token valid for only 10 minutes

// 2. Verify token from URL matches request
const urlParams = new URLSearchParams(window.location.search);
const token = urlParams.get("token");

// 3. Check token immediately after clicking link

// 4. If still invalid, request new password reset

// Development: Check server logs for token details
```

---

## Support & Documentation

### API Documentation Links

- **REST API Standards:** https://restfulapi.net/
- **JWT Documentation:** https://jwt.io/
- **Express.js Guide:** https://expressjs.com/
- **MongoDB Docs:** https://docs.mongodb.com/

### Contact Support

- **Email:** support@campusprojectportal.com
- **Documentation:** [See this file]
- **Report Issues:** Open an issue on GitHub

### Version History

| Version | Date       | Changes                                    |
| ------- | ---------- | ------------------------------------------ |
| 1.0.0   | 2026-01-18 | Initial release - Authentication endpoints |
| 1.1.0   | TBD        | Profile management endpoints               |
| 1.2.0   | TBD        | Project management endpoints               |
| 2.0.0   | TBD        | Rate limiting & Advanced features          |

---

**Document Status:** Complete & Production Ready  
**Last Updated:** January 18, 2026  
**Maintained By:** Backend Team  
**Next Review:** Q2 2026
