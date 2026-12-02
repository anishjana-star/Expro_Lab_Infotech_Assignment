import { body, param, query } from 'express-validator';
import {
  REQUEST_CATEGORIES,
  REQUEST_PRIORITIES,
  REQUEST_STATUSES,
} from '../constants/requestConstants.js';

export const requestIdParamValidator = [
  param('id').isMongoId().withMessage('Invalid request ID format'),
];

export const createRequestValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 3, max: 140 })
    .withMessage('Title must be between 3 and 140 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),
  body('category')
    .trim()
    .notEmpty()
    .withMessage('Category is required')
    .isIn(REQUEST_CATEGORIES)
    .withMessage('Invalid category selected'),
  body('priority')
    .trim()
    .notEmpty()
    .withMessage('Priority is required')
    .isIn(REQUEST_PRIORITIES)
    .withMessage('Priority must be Low, Medium, or High'),
];

export const updateRequestValidator = [
  ...requestIdParamValidator,
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 140 })
    .withMessage('Title must be between 3 and 140 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),
  body('category')
    .optional()
    .trim()
    .isIn(REQUEST_CATEGORIES)
    .withMessage('Invalid category selected'),
  body('priority')
    .optional()
    .trim()
    .isIn(REQUEST_PRIORITIES)
    .withMessage('Priority must be Low, Medium, or High'),
  body('status')
    .optional()
    .trim()
    .isIn(REQUEST_STATUSES)
    .withMessage('Invalid status value'),
  body('assignedTo')
    .optional({ nullable: true })
    .custom((val) => val === null || val === '' || /^[a-f\d]{24}$/i.test(val))
    .withMessage('Invalid staff ID'),
  body('resolutionNotes')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Resolution notes cannot exceed 1000 characters'),
];

export const assignRequestValidator = [
  ...requestIdParamValidator,
  body('staffId')
    .notEmpty()
    .withMessage('Staff member is required')
    .isMongoId()
    .withMessage('Invalid staff member ID'),
  body('note')
    .optional()
    .trim()
    .isLength({ max: 300 })
    .withMessage('Assignment note cannot exceed 300 characters'),
];

export const updateStatusValidator = [
  ...requestIdParamValidator,
  body('status')
    .trim()
    .notEmpty()
    .withMessage('Status is required')
    .isIn(REQUEST_STATUSES)
    .withMessage('Invalid status value'),
  body('note')
    .optional()
    .trim()
    .isLength({ max: 300 })
    .withMessage('Status note cannot exceed 300 characters'),
  body('resolutionNotes')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Resolution notes cannot exceed 1000 characters'),
  body('staffId')
    .optional({ nullable: true })
    .isMongoId()
    .withMessage('Invalid staff member ID'),
];

export const listRequestsQueryValidator = [
  query('status')
    .optional({ values: 'falsy' })
    .isIn(REQUEST_STATUSES)
    .withMessage('Invalid status filter'),
  query('category')
    .optional({ values: 'falsy' })
    .isIn(REQUEST_CATEGORIES)
    .withMessage('Invalid category filter'),
  query('priority')
    .optional({ values: 'falsy' })
    .isIn(REQUEST_PRIORITIES)
    .withMessage('Invalid priority filter'),
  query('page')
    .optional({ values: 'falsy' })
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional({ values: 'falsy' })
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
];
