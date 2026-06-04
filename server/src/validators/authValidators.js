import { body } from "express-validator";

export const registerValidator = [
  body("fullName")
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage("Full name must be between 2 and 80 characters."),
  body("email")
    .isEmail()
    .withMessage("Enter a valid email address.")
    .normalizeEmail(),
  body("phoneNumber")
    .trim()
    .matches(/^\+?[0-9]{10,15}$/)
    .withMessage("Enter a valid phone number."),
  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters.")
    .matches(/[A-Z]/)
    .withMessage("Password must contain an uppercase letter.")
    .matches(/[a-z]/)
    .withMessage("Password must contain a lowercase letter.")
    .matches(/[0-9]/)
    .withMessage("Password must contain a number."),
  body("confirmPassword").custom((value, { req }) => {
    if (value !== req.body.password) {
      throw new Error("Passwords do not match.");
    }

    return true;
  })
];

export const loginValidator = [
  body("email")
    .isEmail()
    .withMessage("Enter a valid email address.")
    .normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required.")
];

export const forgotPasswordValidator = [
  body("email")
    .isEmail()
    .withMessage("Enter a valid email address.")
    .normalizeEmail()
];

export const resetPasswordValidator = [
  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters.")
    .matches(/[A-Z]/)
    .withMessage("Password must contain an uppercase letter.")
    .matches(/[a-z]/)
    .withMessage("Password must contain a lowercase letter.")
    .matches(/[0-9]/)
    .withMessage("Password must contain a number."),
  body("confirmPassword").custom((value, { req }) => {
    if (value !== req.body.password) {
      throw new Error("Passwords do not match.");
    }

    return true;
  })
];
