import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { asyncHandler } from "../utils/asyncHandler.js";
import { formatUser } from "../utils/formatUser.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const getProfile = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: formatUser(req.user)
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = ["fullName", "phoneNumber"];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      req.user[field] = req.body[field];
    }
  }

  await req.user.save();

  res.json({
    success: true,
    message: "Profile updated successfully.",
    user: formatUser(req.user)
  });
});

export const uploadProfilePicture = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error("Profile image is required.");
  }

  if (req.user.profileImage?.startsWith("/uploads/profile-images/")) {
    const oldImagePath = path.join(
      __dirname,
      "..",
      req.user.profileImage.replace(/^\//, "")
    );
    await fs.rm(oldImagePath, { force: true }).catch(() => {});
  }

  req.user.profileImage = `/uploads/profile-images/${req.file.filename}`;
  await req.user.save();

  res.json({
    success: true,
    message: "Profile picture updated successfully.",
    user: formatUser(req.user)
  });
});

export const deleteAccount = asyncHandler(async (req, res) => {
  await req.user.destroy();

  res.json({
    success: true,
    message: "Account deleted successfully."
  });
});
