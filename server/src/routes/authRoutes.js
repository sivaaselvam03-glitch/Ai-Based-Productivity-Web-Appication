import { Router } from "express";
import {
  forgotPassword,
  getMe,
  login,
  logout,
  register,
  resetPassword,
  verifyEmail
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import {
  forgotPasswordValidator,
  loginValidator,
  registerValidator,
  resetPasswordValidator
} from "../validators/authValidators.js";

const router = Router();

router.post("/register", registerValidator, validate, register);
router.post("/login", loginValidator, validate, login);
router.post("/logout", protect, logout);
router.get("/me", protect, getMe);
router.get("/verify-email/:token", verifyEmail);
router.post(
  "/forgot-password",
  forgotPasswordValidator,
  validate,
  forgotPassword
);
router.post(
  "/reset-password/:token",
  resetPasswordValidator,
  validate,
  resetPassword
);

export default router;
