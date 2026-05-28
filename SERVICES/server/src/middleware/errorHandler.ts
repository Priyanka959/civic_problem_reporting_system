import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError';
import logger from '../utils/logger';

interface ErrorResponse {
  success: false;
  message: string;
  errors?: unknown;
  stack?: string;
}

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  let error = err;
  const isDev = process.env.NODE_ENV === 'development';

  logger.error({
    message: err.message,
    method: req.method,
    path: req.path,
    stack: err.stack,
  });

  // Mongoose bad ObjectId
  if (err instanceof mongoose.Error.CastError) {
    error = ApiError.badRequest(`Invalid ${err.path}: ${err.value}`);
  }

  // Mongoose duplicate key
  if ((err as any).code === 11000) {
    const field = Object.keys((err as any).keyValue || {})[0] || 'field';
    error = ApiError.conflict(`Duplicate value for ${field}. Please use a different value.`);
  }

  // Mongoose validation error
  if (err instanceof mongoose.Error.ValidationError) {
    const messages = Object.values(err.errors).map((e) => e.message);
    error = ApiError.badRequest(messages.join(', '));
  }

  // JWT errors are already handled in jwtHelper
  // Multer errors
  if ((err as any).code === 'LIMIT_FILE_SIZE') {
    error = ApiError.badRequest('File size exceeds 5MB limit');
  }
  if ((err as any).code === 'LIMIT_FILE_COUNT') {
    error = ApiError.badRequest('Too many files. Maximum 5 images allowed');
  }
  if ((err as any).code === 'LIMIT_UNEXPECTED_FILE') {
    error = ApiError.badRequest('Unexpected field name in file upload');
  }

  const apiError = error instanceof ApiError ? error : ApiError.internal(err.message);

  const response: ErrorResponse = {
    success: false,
    message: apiError.isOperational ? apiError.message : 'Something went wrong',
  };

  if (isDev) {
    response.stack = err.stack;
  }

  res.status(apiError.statusCode).json(response);
};

// 404 handler — mount before errorHandler
export const notFoundHandler = (req: Request, _res: Response, next: NextFunction): void => {
  next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} not found`));
};
