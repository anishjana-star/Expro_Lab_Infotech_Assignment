import { validationResult } from 'express-validator';
import { ApiError } from '../utils/ApiError.js';

/**
 * Collects express-validator errors and forwards a structured 400 ApiError.
 */
export function validateRequest(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const formattedErrors = result.array({ onlyFirstError: true }).map((err) => ({
    field: err.path || err.param || 'general',
    message: err.msg,
  }));

  return next(
    new ApiError(400, formattedErrors[0]?.message || 'Validation failed', formattedErrors)
  );
}
