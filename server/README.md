# Campus Project Portal - Backend API Documentation

**API Version:** v1.0.0  
**Last Updated:** January 18, 2026  
**Status:** Production Ready  
**License:** ISC

## Table of Contents

- [Overview](#overview)
- [API Base URL](#api-base-url)
- [HTTP Specifications](#http-specifications)
- [Authentication](#authentication)
- [Request/Response Specifications](#requestresponse-specifications)
- [Error Handling](#error-handling)
- [Authentication Endpoints](#authentication-endpoints)
- [User Roles](#user-roles)
- [Rate Limiting](#rate-limiting)
- [CORS & Security Headers](#cors--security-headers)

---

## Overview

The Campus Project Portal Backend provides RESTful APIs for user authentication and project management. This documentation is designed for Frontend developers to understand the request/response formats, required parameters, and expected behaviors.

**Server Information:**

- Framework: Express.js
- Database: MongoDB
- Authentication: JWT (JSON Web Tokens)
- Database Name: `campus_project_portal`

---

## API Base URL

**Development Environment:**

```
http://localhost:4000/api/v1
```

**Production Environment:**

```
https://api.campusprojectportal.com/api/v1
```

**API Version:** v1  
**Protocol:** HTTP/HTTPS  
**Base Path:** `/api/v1`

---

## HTTP Specifications

### Supported Methods

- `GET` - Retrieve resources
- `POST` - Create new resources
- `PUT` - Update existing resources
- `DELETE` - Delete resources

### Request Headers (Default)

All requests should include:

```
Content-Type: application/json
Accept: application/json
Accept-Encoding: gzip, deflate
User-Agent: YourAppName/1.0
```

### Response Headers (Standard)

```
Content-Type: application/json; charset=utf-8
Content-Encoding: gzip
Cache-Control: no-store, must-revalidate
Pragma: no-cache
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

---

## Request/Response Specifications

### Request Validation Rules

#### Email Validation

- **Pattern:** RFC 5322 compliant email format
- **Regex:** `/^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/`
- **Example:** `user@example.com`, `john.doe@university.edu`
- **Case:** Automatically converted to lowercase

#### Password Validation

- **Minimum Length:** 6 characters
- **Recommended:** At least 8 characters with mix of uppercase, lowercase, numbers, and special characters
- **Character Set:** Any UTF-8 character allowed
- **Examples:**
  - ✓ `SecurePass123`
  - ✓ `MyPass@2026`
  - ✗ `12345` (Too short)

#### Name Validation

- **Minimum Length:** 1 character
- **Maximum Length:** 30 characters
- **Allowed Characters:** Letters, numbers, spaces, hyphens, apostrophes
- **Trimming:** Leading/trailing whitespace removed
- **Examples:**
  - ✓ `John Doe`
  - ✓ `Maria Garcia-Smith`
  - ✗ `A` (Generally should be longer for practical use)

#### Role Validation

- **Valid Values:** `"student"`, `"Professor"`, `"admin"`
- **Case Sensitive:** Must match exactly
- **Default:** `"student"` (if not specified during registration)
- **Invalid Examples:**
  - ✗ `"STUDENT"` (Wrong case)
  - ✗ `"teacher"` (Use "Professor")
  - ✗ `"student "` (Extra space)

### Standard Response Format

All API responses follow this structure:

```json
{
  "success": true,
  "message": "Operation description",
  "token": "JWT token (only for auth endpoints)",
  "user": "User object (when applicable)",
  "data": "Additional data object (for future endpoints)"
}
```

---

## Authentication

### Token Management

- **Token Type:** JWT (JSON Web Token)
- **Storage Location:** HTTP-Only Cookie (name: `token`)
- **Token Expiry:** Configured via `JWT_EXPIRE` environment variable
- **Cookie Expiry:** Configured via `COOKIE_EXPIRY` environment variable (in days)

#### Important Notes:

- The token is automatically sent in cookies by the backend after successful login/registration
- Frontend should enable credentials in axios/fetch requests
- The token is required for protected endpoints

---

## Error Handling

### Standard Error Response Format

All errors follow this structure:

```json
{
  "success": false,
  "message": "Error description",
  "stack": "Stack trace (only in development mode)"
}
```

### Common HTTP Status Codes

| Status Code | Meaning                                          |
| ----------- | ------------------------------------------------ |
| 200         | OK - Request successful                          |
| 201         | Created - Resource created successfully          |
| 400         | Bad Request - Invalid input or validation failed |
| 401         | Unauthorized - Missing or invalid token          |
| 404         | Not Found - Resource not found                   |
| 500         | Internal Server Error - Server error             |

### Common Error Messages

| Error Message                             | Cause                                         | Solution                                    |
| ----------------------------------------- | --------------------------------------------- | ------------------------------------------- |
| "Please provide all required fields"      | Missing required fields in request            | Ensure all mandatory fields are sent        |
| "User already exists"                     | Email and role combination already registered | Use different email or check if user exists |
| "Invalid email or password"               | Credentials don't match                       | Verify email and password                   |
| "Please login to access this resource"    | Missing authentication token                  | Login first to get token                    |
| "User not found with this email"          | Email doesn't exist in database               | Check email spelling                        |
| "Invalid or expired password reset token" | Reset token is invalid or expired             | Request new password reset                  |
| "Password does not match"                 | Passwords in reset request don't match        | Ensure both password fields match           |

---

## User Roles

The system supports three user roles:

```
1. "student"  - Student user
2. "Professor" - Teacher/Professor user
3. "admin"    - Administrator user
```

**Note:** Role is case-sensitive and must match exactly.

---

## Authentication Endpoints

### 1. Register User

Register a new user in the system.

**Endpoint:**

```
POST /auth/register
```

**Request Headers:**

```
Content-Type: application/json
```

**Request Body:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePassword123",
  "role": "student"
}
```

**Request Parameters:**

| Field    | Type   | Required | Constraints                         | Description               |
| -------- | ------ | -------- | ----------------------------------- | ------------------------- |
| name     | String | Yes      | Max 30 characters                   | User's full name          |
| email    | String | Yes      | Valid email format, unique per role | User's email address      |
| password | String | Yes      | Min 6 characters                    | User's password           |
| role     | String | Yes      | "student" \| "Professor" \| "admin" | User's role in the system |

**Success Response (201 Created):**

```json
{
  "success": true,
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "student",
    "department": null,
    "experties": null,
    "maxstudents": 10,
    "assignedstudents": [],
    "supervisor": null,
    "project": null,
    "createdAt": "2026-01-18T10:30:00Z",
    "updatedAt": "2026-01-18T10:30:00Z"
  }
}
```

**Error Responses:**

```json
{
  "success": false,
  "message": "Please provide all required fields"
}
```

```json
{
  "success": false,
  "message": "User already exists"
}
```

**Frontend Implementation Example:**

```javascript
// Using Axios
const registerUser = async (userData) => {
  try {
    const response = await axios.post(
      "http://localhost:4000/api/v1/auth/register",
      userData,
      { withCredentials: true },
    );
    console.log("Registration successful:", response.data);
  } catch (error) {
    console.error("Registration failed:", error.response.data.message);
  }
};
```

---

### 2. Login User

Authenticate and login a user.

**Endpoint:**

```
POST /auth/login
```

**Request Headers:**

```
Content-Type: application/json
```

**Request Body:**

```json
{
  "email": "john@example.com",
  "password": "SecurePassword123",
  "role": "student"
}
```

**Request Parameters:**

| Field    | Type   | Required | Constraints                         | Description                              |
| -------- | ------ | -------- | ----------------------------------- | ---------------------------------------- |
| email    | String | Yes      | Valid email format                  | User's email address                     |
| password | String | Yes      | Min 6 characters                    | User's password                          |
| role     | String | Yes      | "student" \| "Professor" \| "admin" | User's role (must match registered role) |

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "User logged in successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "student",
    "department": null,
    "experties": null,
    "maxstudents": 10,
    "assignedstudents": [],
    "supervisor": null,
    "project": null,
    "createdAt": "2026-01-18T10:30:00Z",
    "updatedAt": "2026-01-18T10:30:00Z"
  }
}
```

**Error Responses:**

```json
{
  "success": false,
  "message": "Please provide all required fields"
}
```

```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

**Cookies Set:**

- `token`: JWT token (HTTP-Only, expires based on `COOKIE_EXPIRY`)

---

### 3. Get Current User

Retrieve information about the currently logged-in user.

**Endpoint:**

```
GET /auth/me
```

**Request Headers:**

```
Content-Type: application/json
Cookie: token=<JWT_TOKEN>
```

**Authentication:** Required (HTTP-Only Cookie)

**Request Body:** None

**Success Response (200 OK):**

```json
{
  "success": true,
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "student",
    "department": null,
    "experties": null,
    "maxstudents": 10,
    "assignedstudents": [],
    "supervisor": null,
    "project": null,
    "createdAt": "2026-01-18T10:30:00Z",
    "updatedAt": "2026-01-18T10:30:00Z"
  }
}
```

**Error Responses:**

```json
{
  "success": false,
  "message": "Please login to access this resource"
}
```

```json
{
  "success": false,
  "message": "User not found with this id"
}
```

---

### 4. Logout User

Logout the current user and clear authentication token.

**Endpoint:**

```
GET /auth/logout
```

**Request Headers:**

```
Cookie: token=<JWT_TOKEN>
```

**Authentication:** Required (HTTP-Only Cookie)

**Request Body:** None

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "User logged out successfully"
}
```

**Cookies Cleared:**

- `token`: Set to empty string with expiry date (removes cookie)

**Frontend Implementation Example:**

```javascript
const logoutUser = async () => {
  try {
    await axios.get("http://localhost:4000/api/v1/auth/logout", {
      withCredentials: true,
    });
    console.log("Logged out successfully");
    // Redirect to login page
  } catch (error) {
    console.error("Logout failed:", error.response.data.message);
  }
};
```

---

### 5. Forgot Password

Request a password reset link via email.

**Endpoint:**

```
POST /auth/password/forgot-password
```

**Request Headers:**

```
Content-Type: application/json
```

**Request Body:**

```json
{
  "email": "john@example.com"
}
```

**Request Parameters:**

| Field | Type   | Required | Constraints        | Description             |
| ----- | ------ | -------- | ------------------ | ----------------------- |
| email | String | Yes      | Valid email format | Registered user's email |

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Email sent to john@example.com successfully"
}
```

**Email Details:**

- **Subject:** Campus Project Portal Password Recovery
- **Content:** HTML email with password reset link
- **Link Format:** `${FRONTEND_URL}/resetpassword/${RESET_TOKEN}`
- **Link Validity:** 10 minutes from request time

**Error Responses:**

```json
{
  "success": false,
  "message": "User not found with this email"
}
```

```json
{
  "success": false,
  "message": "Failed to send email"
}
```

**Frontend Implementation Flow:**

1. User enters email on "Forgot Password" page
2. Frontend sends POST request to `/auth/password/forgot-password`
3. Backend sends email with reset link
4. User clicks link in email (redirects to reset password page)
5. Reset token is extracted from URL
6. User enters new password and confirms
7. Frontend sends PUT request to `/auth/password/reset-password/:token`

---

### 6. Reset Password

Reset user password using the reset token received via email.

**Endpoint:**

```
PUT /auth/password/reset-password/:token
```

**Request Headers:**

```
Content-Type: application/json
```

**URL Parameters:**

| Parameter | Type   | Required | Description                        |
| --------- | ------ | -------- | ---------------------------------- |
| token     | String | Yes      | Reset token received in email link |

**Request Body:**

```json
{
  "password": "NewSecurePassword123",
  "comparePassword": "NewSecurePassword123"
}
```

**Request Parameters:**

| Field           | Type   | Required | Constraints               | Description           |
| --------------- | ------ | -------- | ------------------------- | --------------------- |
| password        | String | Yes      | Min 6 characters          | New password          |
| comparePassword | String | Yes      | Must match password field | Password confirmation |

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Password reset successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "student",
    "department": null,
    "experties": null,
    "maxstudents": 10,
    "assignedstudents": [],
    "supervisor": null,
    "project": null,
    "createdAt": "2026-01-18T10:30:00Z",
    "updatedAt": "2026-01-18T10:30:00Z"
  }
}
```

**Error Responses:**

```json
{
  "success": false,
  "message": "Please provide all required fields"
}
```

```json
{
  "success": false,
  "message": "Invalid or expired password reset token"
}
```

```json
{
  "success": false,
  "message": "Password does not match"
}
```

**Important Notes:**

- Token expires after 10 minutes
- After successful password reset, user is automatically logged in
- New token is issued (user receives both in response and cookie)

---

## User Data Structure

### User Schema

```json
{
  "_id": "MongoDB ObjectId",
  "name": "String (max 30 characters)",
  "email": "String (unique per role, valid email format)",
  "password": "String (hashed, min 6 characters)",
  "role": "String (student | Professor | admin)",
  "department": "String or null",
  "experties": "Array of Strings or null",
  "maxstudents": "Number (default: 10, min: 1)",
  "assignedstudents": "Array of ObjectIds (references to User)",
  "supervisor": "ObjectId (reference to User) or null",
  "project": "ObjectId (reference to Project) or null",
  "resetpasswordToken": "String (only during password reset)",
  "resetpasswordExpire": "Date (only during password reset)",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

### User Field Descriptions

| Field            | Type     | Description                       | Notes                                 |
| ---------------- | -------- | --------------------------------- | ------------------------------------- |
| \_id             | ObjectId | Unique user identifier            | MongoDB auto-generated                |
| name             | String   | User's full name                  | Required, max 30 chars, trimmed       |
| email            | String   | User's email address              | Required, unique per role, lowercase  |
| password         | String   | Hashed password                   | Required, min 6 chars, never returned |
| role             | String   | User's role in system             | Required, must be exact match         |
| department       | String   | Department name                   | Optional, null by default             |
| experties        | Array    | Array of expertise areas          | Optional, null by default             |
| maxstudents      | Number   | Max students for Professor        | Default 10, min 1                     |
| assignedstudents | Array    | Student IDs assigned to Professor | Empty by default                      |
| supervisor       | ObjectId | Reference to Professor supervisor | For students, null by default         |
| project          | ObjectId | Reference to assigned project     | null by default                       |
| createdAt        | Date     | Account creation timestamp        | Auto-generated                        |
| updatedAt        | Date     | Last update timestamp             | Auto-generated                        |

---

## Frontend Setup Instructions

### 1. Axios Configuration

Create an axios instance with credentials enabled:

```javascript
// lib/axios.js or similar
import axios from "axios";

const instance = axios.create({
  baseURL: "http://localhost:4000/api/v1",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export default instance;
```

### 2. Enable Cookies in Requests

```javascript
// For Axios (already configured above)
const response = await axiosInstance.post("/auth/login", {
  email: "user@example.com",
  password: "password",
  role: "student",
});
// Cookies are automatically sent with withCredentials: true

// For Fetch API
fetch("http://localhost:4000/api/v1/auth/login", {
  method: "POST",
  credentials: "include", // Enable sending cookies
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    email: "user@example.com",
    password: "password",
    role: "student",
  }),
});
```

### 3. Middleware for Authentication Check

```javascript
// Middleware to check if user is logged in
export const isAuthenticatedUser = async (axiosInstance) => {
  try {
    const response = await axiosInstance.get("/auth/me");
    return response.data.user;
  } catch (error) {
    return null;
  }
};
```

---

## Complete Frontend Example

### Registration Flow

```javascript
import axiosInstance from "@/lib/axios";

export const registerUser = async (formData) => {
  try {
    const response = await axiosInstance.post("/auth/register", {
      name: formData.name,
      email: formData.email,
      password: formData.password,
      role: formData.role,
    });

    // User data and token are available
    console.log("User registered:", response.data.user);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || "Registration failed");
  }
};
```

### Login Flow

```javascript
export const loginUser = async (email, password, role) => {
  try {
    const response = await axiosInstance.post("/auth/login", {
      email,
      password,
      role,
    });

    // Token is automatically set in cookie
    console.log("User logged in:", response.data.user);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || "Login failed");
  }
};
```

### Protected Route Example

```javascript
export const getCurrentUser = async () => {
  try {
    const response = await axiosInstance.get("/auth/me");
    return response.data.user;
  } catch (error) {
    // User not authenticated or token expired
    return null;
  }
};
```

---

## Environment Variables (Backend)

Ensure these are configured in `.env` file:

```env
# Server
PORT=4000
NODE_ENV=development

# Database
MONGODB_URL=mongodb://localhost:27017

# JWT Configuration
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=7d

# Cookie
COOKIE_EXPIRY=7

# Email Service
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SERVICE=gmail
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password

# Frontend URL
FRONTEND_URL=http://localhost:5173
```

---

## Important Security Notes

1. **Never store tokens in localStorage** - Use HTTP-Only cookies instead (already configured)
2. **Always use HTTPS in production** - Update `FRONTEND_URL` accordingly
3. **Validate input on frontend** - Before sending requests
4. **Never expose sensitive data** - Password fields are never returned from API
5. **Check authentication status** - Call `/auth/me` on app load to verify session
6. **Handle token expiry** - Redirect to login if token expires

---

## Troubleshooting

### Issue: "Please login to access this resource"

- **Cause:** Token is missing or expired
- **Solution:** User needs to login again. Check if cookies are enabled in browser

### Issue: "User already exists"

- **Cause:** Email and role combination already registered
- **Solution:** Use different email or login if user exists

### Issue: CORS Error

- **Cause:** Frontend URL not in CORS whitelist
- **Solution:** Add frontend URL to `FRONTEND_URL` in `.env` and restart server

### Issue: "Failed to send email"

- **Cause:** Email service not configured properly
- **Solution:** Check SMTP credentials and settings in `.env`

---

## Support & Contact

For API-related issues or questions, contact the backend team or refer to this documentation.

**Last Updated:** January 18, 2026
**API Version:** v1
**Backend Status:** Development
