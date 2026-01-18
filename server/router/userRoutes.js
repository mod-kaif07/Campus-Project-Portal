import express from "express";
import { isAuthienticated } from "../middlewares/authMiddleware.js";

import {
  registerUser,
  forgotPassword,
  getUser,
  loginUser,
  logoutUser,
  resetPassword,
} from "../controllers/authController.js";

const authrouter = express.Router();

authrouter.post("/register", registerUser);
authrouter.post("/login", loginUser);
authrouter.get("/logout", isAuthienticated, logoutUser);
authrouter.post("/password/forgot-password", forgotPassword);
authrouter.put("/password/reset-password/:token", resetPassword);
authrouter.get("/me", isAuthienticated, getUser);

export default authrouter;