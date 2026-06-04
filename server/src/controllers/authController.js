import crypto from "node:crypto";
import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendEmail } from "../utils/email.js";
import { formatUser } from "../utils/formatUser.js";
import { signJwt } from "../utils/jwt.js";

function buildClientUrl(pathname) {
  return `${env.clientUrl.split(",")[0].replace(/\/$/, "")}${pathname}`;
}

function sendAuthResponse(res, statusCode, message, user) {
  const token = signJwt(user);

  res.status(statusCode).json({
    success: true,
    message,
    token,
    user: formatUser(user)
  });
}

export const register = asyncHandler(async (req, res) => {
  const { fullName, email, password, phoneNumber } = req.body;
  const user = await User.create({
    fullName,
    email,
    password,
    phoneNumber
  });
  const verificationToken = user.createEmailVerificationToken();
  await user.save({ validate: false });

  const verificationUrl = buildClientUrl(`/verify-email/${verificationToken}`);

  await sendEmail({
    to: user.email,
    subject: "Verify your email address",
    text: `Verify your account: ${verificationUrl}`,
    html: `<p>Welcome, ${user.fullName}.</p><p>Verify your account here: <a href="${verificationUrl}">${verificationUrl}</a></p>`
  });

  res.status(201).json({
    success: true,
    message: "Account created. Check your email to verify your account.",
    user: formatUser(user),
    verificationUrl: env.nodeEnv === "development" ? verificationUrl : undefined
  });
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const hashedToken = crypto
    .createHash("sha256")
    .update(req.params.token)
    .digest("hex");
  const user = await User.findOne({
    where: {
      emailVerificationToken: hashedToken,
      emailVerificationExpires: { [User.sequelize.Sequelize.Op.gt]: new Date() }
    }
  });

  if (!user) {
    res.status(400);
    throw new Error("Verification link is invalid or expired.");
  }

  user.isEmailVerified = true;
  user.emailVerificationToken = null;
  user.emailVerificationExpires = null;
  await user.save({ validate: false });

  sendAuthResponse(res, 200, "Email verified successfully.", user);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ where: { email } });

  if (!user || !(await user.comparePassword(password))) {
    res.status(401);
    throw new Error("Invalid email or password.");
  }

  if (!user.isEmailVerified) {
    res.status(403);
    throw new Error("Please verify your email before signing in.");
  }

  sendAuthResponse(res, 200, "Signed in successfully.", user);
});

export const logout = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    message: "Signed out successfully."
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ where: { email: req.body.email } });

  if (user) {
    const resetToken = user.createPasswordResetToken();
    await user.save({ validate: false });

    const resetUrl = buildClientUrl(`/reset-password/${resetToken}`);

    await sendEmail({
      to: user.email,
      subject: "Reset your password",
      text: `Reset your password: ${resetUrl}`,
      html: `<p>Reset your password here: <a href="${resetUrl}">${resetUrl}</a></p>`
    });
  }

  res.json({
    success: true,
    message: "If that email exists, a reset link has been sent."
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const hashedToken = crypto
    .createHash("sha256")
    .update(req.params.token)
    .digest("hex");
  const user = await User.findOne({
    where: {
      passwordResetToken: hashedToken,
      passwordResetExpires: { [User.sequelize.Sequelize.Op.gt]: new Date() }
    }
  });

  if (!user) {
    res.status(400);
    throw new Error("Password reset link is invalid or expired.");
  }

  user.password = req.body.password;
  user.passwordResetToken = null;
  user.passwordResetExpires = null;
  await user.save();

  sendAuthResponse(res, 200, "Password reset successfully.", user);
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: formatUser(req.user)
  });
});
