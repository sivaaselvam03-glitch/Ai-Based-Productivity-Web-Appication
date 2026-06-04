import { Router } from "express";
import {
  deleteUserById,
  getUserById,
  getUsers,
  updateUserRole
} from "../controllers/adminController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import {
  adminUsersQueryValidator,
  mongoIdParamValidator,
  roleValidator
} from "../validators/userValidators.js";

const router = Router();

router.use(protect, authorize("admin"));
router.get("/users", adminUsersQueryValidator, validate, getUsers);
router
  .route("/users/:id")
  .get(mongoIdParamValidator, validate, getUserById)
  .delete(mongoIdParamValidator, validate, deleteUserById);
router.patch(
  "/users/:id/role",
  mongoIdParamValidator,
  roleValidator,
  validate,
  updateUserRole
);

export default router;
