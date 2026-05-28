import { body, param, query, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/ApiError';
import { ComplaintCategory, ComplaintStatus } from '../types';

// ─── Run validations and return errors ──────────────────────────────────────
export const validate = (req: Request, _res: Response, next: NextFunction): void => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const messages = errors
      .array()
      .map((e) => e.msg)
      .join(', ');
    throw ApiError.badRequest(messages);
  }
  next();
};

// ─── Auth validators ─────────────────────────────────────────────────────────
export const validateRegister = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2–50 characters'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email address')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
    .matches(/\d/).withMessage('Password must contain at least one number'),
  body('phone')
    .optional()
    .trim()
    .matches(/^\+?[\d\s\-()]{7,15}$/).withMessage('Invalid phone number'),
  validate,
];

export const validateLogin = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email address')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required'),
  validate,
];

export const validateUpdateProfile = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2–50 characters'),
  body('phone')
    .optional()
    .trim()
    .matches(/^\+?[\d\s\-()]{7,15}$/).withMessage('Invalid phone number'),
  body('password')
    .optional()
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
    .matches(/\d/).withMessage('Password must contain at least one number'),
  validate,
];

// ─── Complaint validators ─────────────────────────────────────────────────────
export const validateCreateComplaint = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ min: 5, max: 100 }).withMessage('Title must be 5–100 characters'),
  body('description')
    .trim()
    .notEmpty().withMessage('Description is required')
    .isLength({ min: 10, max: 1000 }).withMessage('Description must be 10–1000 characters'),
  body('category')
    .notEmpty().withMessage('Category is required')
    .isIn(Object.values(ComplaintCategory)).withMessage('Invalid category'),
  body('location.coordinates')
    .notEmpty().withMessage('Coordinates are required')
    .isArray({ min: 2, max: 2 }).withMessage('Coordinates must be [longitude, latitude]'),
  body('location.coordinates.*')
    .isFloat().withMessage('Coordinates must be numbers'),
  body('location.address')
    .optional()
    .trim()
    .isLength({ max: 200 }).withMessage('Address cannot exceed 200 characters'),
  validate,
];

export const validateUpdateStatus = [
  param('id').isMongoId().withMessage('Invalid complaint ID'),
  body('status')
    .notEmpty().withMessage('Status is required')
    .isIn(Object.values(ComplaintStatus)).withMessage('Invalid status'),
  body('note')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Note cannot exceed 500 characters'),
  validate,
];

export const validateAssign = [
  body('complaintId').isMongoId().withMessage('Invalid complaint ID'),
  body('officerId').isMongoId().withMessage('Invalid officer ID'),
  body('note')
    .optional()
    .trim()
    .isLength({ max: 300 }).withMessage('Note cannot exceed 300 characters'),
  validate,
];

export const validateOverrideCategory = [
  param('id').isMongoId().withMessage('Invalid complaint ID'),
  body('category')
    .notEmpty().withMessage('Category is required')
    .isIn(Object.values(ComplaintCategory)).withMessage('Invalid category'),
  validate,
];

export const validateMongoId = [
  param('id').isMongoId().withMessage('Invalid ID'),
  validate,
];

export const validatePagination = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be 1–100'),
  validate,
];
