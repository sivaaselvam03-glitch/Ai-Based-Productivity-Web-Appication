import { body, param, query } from "express-validator";

export const updateProfileValidator = [
  body("fullName")
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage("Full name must be between 2 and 80 characters."),
  body("phoneNumber")
    .optional()
    .trim()
    .matches(/^\+?[0-9]{10,15}$/)
    .withMessage("Enter a valid phone number.")
];

export const mongoIdParamValidator = [
  param("id").isUUID().withMessage("Invalid user id.")
];

export const adminUsersQueryValidator = [
  query("page").optional().isInt({ min: 1 }).withMessage("Page must be positive."),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100."),
  query("role")
    .optional()
    .isIn(["user", "admin"])
    .withMessage("Role must be user or admin."),
  query("search")
    .optional()
    .trim()
    .isLength({ max: 80 })
    .withMessage("Search cannot exceed 80 characters.")
];

export const roleValidator = [
  body("role")
    .isIn(["user", "admin"])
    .withMessage("Role must be user or admin.")
];
