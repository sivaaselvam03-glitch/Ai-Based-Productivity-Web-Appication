import { Router } from "express";
import {
  deleteAccount,
  getProfile,
  updateProfile,
  uploadProfilePicture
} from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";
import { uploadProfileImage } from "../middleware/upload.js";
import { validate } from "../middleware/validate.js";
import { updateProfileValidator } from "../validators/userValidators.js";

const router = Router();

router.use(protect);
router
  .route("/profile")
  .get(getProfile)
  .patch(updateProfileValidator, validate, updateProfile)
  .delete(deleteAccount);
router.patch(
  "/profile/photo",
  uploadProfileImage.single("profileImage"),
  uploadProfilePicture
);

export default router;
