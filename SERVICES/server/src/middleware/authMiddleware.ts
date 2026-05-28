import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwtHelper';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import { UserRole } from '../types';
import User from '../models/User';

/**
 * Protect routes — validates JWT and attaches user to req
 */
export const protect = asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
  let token: string | undefined;

  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  }

  if (!token) {
    throw ApiError.unauthorized('No token provided. Please login.');
  }

  const decoded = verifyToken(token);

  // Fetch fresh user data to ensure account still exists
  const user = await User.findById(decoded.id).select('_id name email role').lean();
  if (!user) {
    throw ApiError.unauthorized('User no longer exists');
  }

  req.user = {
    id: (user._id as any).toString(),
    name: user.name,
    email: user.email,
    role: user.role as UserRole,
  };

  next();
});

/**
 * Authorize by roles — must be used after protect()
 */
export const authorize = (...roles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw ApiError.forbidden(
        `Role '${req.user?.role}' is not authorized to access this route`
      );
    }
    next();
  };
};
