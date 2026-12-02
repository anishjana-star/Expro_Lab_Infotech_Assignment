import { body, param } from 'express-validator';

export const createStaffValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Staff name is required')
    .isLength({ min: 2, max: 80 })
    .withMessage('Staff name must be between 2 and 80 characters'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Staff email is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('department')
    .trim()
    .notEmpty()
    .withMessage('Department is required')
    .isLength({ max: 80 })
    .withMessage('Department cannot exceed 80 characters'),
  body('specialization')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Specialization cannot exceed 100 characters'),
];

export const updateStaffValidator = [
  param('id').isMongoId().withMessage('Invalid staff ID format'),
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Staff name must be between 2 and 80 characters'),
  body('department')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Department cannot be empty')
    .isLength({ max: 80 })
    .withMessage('Department cannot exceed 80 characters'),
  body('specialization')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Specialization cannot exceed 100 characters'),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
];
