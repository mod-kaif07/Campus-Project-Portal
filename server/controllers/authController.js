import { User } from "../models/user.js";
import { ErrorHandler } from "../middlewares/error.js";
import { generateToken } from "../utils/generateToken.js";
import { getEmailTemplate } from "../utils/emailTemplate.js";
import crypto from "crypto";
import { sendEmail } from "../services/emailServices.js";

export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password || !role) {
      return next(new ErrorHandler("Please provide all required fields", 400));
    }
    let user = await User.findOne({ email, role });
    if (user) {
      return next(new ErrorHandler("User already exists", 400));
    }
    user = new User({ name, email, password, role });
    await user.save();
    generateToken(user, 201, "User registered successfully", res);
  } catch (error) {
    next(error);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) {
      return next(new ErrorHandler("Please provide all required fields", 400));
    }
    const user = await User.findOne({ email, role }).select("+password");
    if (!user) {
      return next(new ErrorHandler("Invalid email or password", 401));
    }
    const isPasswordMatched = await user.comparePassword(password);
    if (!isPasswordMatched) {
      return next(new ErrorHandler("Invalid email or password", 401));
    }
    generateToken(user, 200, "User logged in successfully", res);
  } catch (error) {
    next(error);
  }
};

export const logoutUser = async (req, res, next) => {
  try {
    res
      .status(200)
      .cookie("token", "", {
        expires: new Date(Date.now()),
        httpOnly: true,
      })
      .json({
        success: true,
        message: "User logged out successfully",
      });
  } catch (error) {
    next(error);
  }
};

export const getUser = async (req, res, next) => {
  try {
    const user = req.user;
    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req, res, next) => {
  console.log("=== FORGOT PASSWORD FUNCTION STARTED ===");
  console.log("Request body:", req.body);
  console.log("Next function type:", typeof next);
  console.log("Next function:", next);

  try {
    console.log("Step 1: Finding user with email:", req.body.email);

    const user = await User.findOne({ email: req.body.email });
    if (!user) {
      console.log("Step 1: User not found");
      return next(new ErrorHandler("User not found with this email", 404));
    }

    console.log("Step 2: User found, generating reset token...");
    const resetToken = user.getResetPasswordToken();
    await user.save({ validateBeforeSave: false });

    const resetpasswordUrl = `${process.env.FRONTEND_URL}/resetpassword/${resetToken}`;
    const message = getEmailTemplate(resetpasswordUrl);

    console.log("Step 3: Attempting to send email...");
    try {
      await sendEmail({
        to: user.email,
        subject: "Campus Project Portal Password Recovery",
        message,
      });

      console.log("Step 4: Email sent successfully");
      console.log("Step 5: Sending response...");

      return res.status(200).json({
        success: true,
        message: `Email sent to ${user.email} successfully`,
      });
    } catch (emailError) {
      console.error("Email sending failed:", emailError);
      user.resetpasswordToken = undefined;
      user.resetpasswordExpire = undefined;
      await user.save({ validateBeforeSave: false });
      return next(
        new ErrorHandler(emailError.message || "Failed to send email", 500),
      );
    }
  } catch (error) {
    return next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { token } = req.params;
    const resetpasswordToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const user = await User.findOne({
      resetpasswordToken,
      resetpasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return next(
        new ErrorHandler("Invalid or expired password reset token", 400),
      );
    }

    if (!req.body.password || !req.body.comparePassword) {
      return next(new ErrorHandler("Please provide all required fields", 400));
    }

    if (req.body.password !== req.body.comparePassword) {
      return next(new ErrorHandler("Password does not match", 400));
    }

    user.password = req.body.password;
    user.resetpasswordToken = undefined;
    user.resetpasswordExpire = undefined;
    await user.save();

    generateToken(user, 200, "Password reset successfully", res);
  } catch (error) {
    next(error);
  }
};
