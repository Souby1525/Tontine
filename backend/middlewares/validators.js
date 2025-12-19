import { body, param, validationResult } from "express-validator";

// Middleware pour capturer les erreurs de validation
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map((err) => ({
      field: err.param,
      message: err.msg,
    }));
    return res.status(400).json({
      success: false,
      error: "Validation Error",
      details: formattedErrors,
      statusCode: 400,
    });
  }
  next();
};

// ===== AUTH VALIDATORS =====
export const validateRegister = [
  body("name")
    .trim()
    .isLength({ min: 2 })
    .withMessage("Name must be at least 2 characters long"),
  body("email")
    .isEmail()
    .withMessage("Please provide a valid email address")
    .normalizeEmail(),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long"),
  body("phone")
    .optional()
    .isMobilePhone()
    .withMessage("Please provide a valid phone number"),
  handleValidationErrors,
];

export const validateLogin = [
  body("email")
    .isEmail()
    .withMessage("Please provide a valid email address")
    .normalizeEmail(),
  body("password")
    .notEmpty()
    .withMessage("Password is required"),
  handleValidationErrors,
];

// ===== TONTINE VALIDATORS =====
export const validateCreateTontine = [
  body("name")
    .trim()
    .isLength({ min: 2 })
    .withMessage("Tontine name must be at least 2 characters"),
  body("description")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Description cannot exceed 500 characters"),
  body("cotisationAmount")
    .isInt({ min: 1 })
    .withMessage("Cotisation amount must be at least 1"),
  body("frequency")
    .isIn(["daily", "weekly", "monthly", "yearly"])
    .withMessage("Frequency must be daily, weekly, monthly, or yearly"),
  handleValidationErrors,
];

// ===== GROUP VALIDATORS =====
export const validateCreateGroup = [
  body("name")
    .trim()
    .isLength({ min: 2 })
    .withMessage("Group name must be at least 2 characters"),
  body("description")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Description cannot exceed 500 characters"),
  handleValidationErrors,
];

// ===== MEMBER VALIDATORS =====
export const validateAddMember = [
  body("name")
    .trim()
    .isLength({ min: 2 })
    .withMessage("Member name must be at least 2 characters"),
  body("email")
    .optional()
    .isEmail()
    .withMessage("Please provide a valid email address")
    .normalizeEmail(),
  body("phone")
    .optional()
    .isMobilePhone()
    .withMessage("Please provide a valid phone number"),
  handleValidationErrors,
];

export const validateInviteMember = [
  body("email")
    .isEmail()
    .withMessage("Please provide a valid email address")
    .normalizeEmail(),
  body("name")
    .trim()
    .isLength({ min: 2 })
    .withMessage("Name must be at least 2 characters"),
  body("phone")
    .optional()
    .isMobilePhone()
    .withMessage("Please provide a valid phone number"),
  handleValidationErrors,
];

// ===== COTISATION VALIDATORS =====
export const validateAddCotisation = [
  body("amount")
    .isInt({ min: 1 })
    .withMessage("Amount must be at least 1"),
  body("description")
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage("Description cannot exceed 200 characters"),
  handleValidationErrors,
];

// ===== MEMBER STATUS VALIDATORS =====
export const validateUpdateMemberStatus = [
  body("status")
    .isIn(["active", "pending", "removed", "banned"])
    .withMessage("Status must be active, pending, removed, or banned"),
  handleValidationErrors,
];

// ===== ID VALIDATORS =====
export const validateMongoId = (paramName = "id") => [
  param(paramName)
    .matches(/^[0-9a-fA-F]{24}$/)
    .withMessage(`Invalid ${paramName} format`),
  handleValidationErrors,
];
