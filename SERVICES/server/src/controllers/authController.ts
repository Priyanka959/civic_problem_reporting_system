import { Request, Response } from 'express';
import User from '../models/User';
import { signToken } from '../utils/jwtHelper';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import { UserRole } from '../types';

// ─── Helpers ─────────────────────────────────────────────────────────────────
const sendTokenResponse = (res: Response, user: any, statusCode: number): void => {
  const token = signToken(user._id.toString(), user.role as UserRole);

  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      createdAt: user.createdAt,
    },
  });
};

// ─── POST /api/auth/register ─────────────────────────────────────────────────
export const register = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, password, phone, role } = req.body;

  const existing = await User.findOne({ email }).lean();
  if (existing) throw ApiError.conflict('Email already registered');

  const userRole = role || UserRole.CITIZEN;
  const user = await User.create({ name, email, password, phone, role: userRole });
  sendTokenResponse(res, user, 201);
});

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  // Explicitly select password (excluded by default)
  const user = await User.findOne({ email }).select('+password');
  if (!user) throw ApiError.unauthorized('Invalid credentials');

  const isMatch = await user.matchPassword(password);
  if (!isMatch) throw ApiError.unauthorized('Invalid credentials');

  sendTokenResponse(res, user, 200);
});

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────
export const getMe = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findById(req.user!.id).lean();
  if (!user) throw ApiError.notFound('User not found');

  res.status(200).json({ success: true, user });
});

// ─── PUT /api/auth/profile ────────────────────────────────────────────────────
export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  const { name, phone, password } = req.body;

  const user = await User.findById(req.user!.id).select('+password');
  if (!user) throw ApiError.notFound('User not found');

  if (name) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (password) user.password = password; // bcrypt hook will hash it

  await user.save();

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
  });
});
