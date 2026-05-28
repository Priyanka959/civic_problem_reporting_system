import { Request, Response } from 'express';
import Complaint from '../models/Complaint';
import Assignment from '../models/Assignment';
import User from '../models/User';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError } from '../utils/ApiError';
import { ComplaintStatus } from '../types';
import { emitToUser } from '../config/socket';

// ─── POST /api/officer/location ──────────────────────────────────────────────
export const updateLocation = asyncHandler(async (req: Request, res: Response) => {
  const { coordinates } = req.body;
  if (!coordinates || coordinates.length !== 2) {
    throw ApiError.badRequest('Invalid coordinates');
  }

  await User.findByIdAndUpdate(req.user!.id, {
    lastLocation: {
      type: 'Point',
      coordinates,
    }
  });

  res.status(200).json({ success: true, message: 'Location updated' });
});

// ─── GET /api/officer/complaints ─────────────────────────────────────────────
export const getAssignedComplaints = asyncHandler(async (req: Request, res: Response) => {
  const page = Math.max(1, parseInt(req.query.page as string) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string) || 10));
  const skip = (page - 1) * limit;

  // Find complaint IDs assigned to this officer
  const assignments = await Assignment.find({ officer: req.user!.id })
    .select('complaint')
    .lean();

  const complaintIds = assignments.map((a) => a.complaint);

  const filter: Record<string, unknown> = { _id: { $in: complaintIds } };
  if (req.query.status) filter.status = req.query.status;

  const [complaints, total] = await Promise.all([
    Complaint.find(filter)
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('citizen', 'name email phone')
      .select('-statusHistory')
      .lean(),
    Complaint.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    count: complaints.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    complaints,
  });
});

// ─── GET /api/officer/complaints/:id ─────────────────────────────────────────
export const getComplaintDetail = asyncHandler(async (req: Request, res: Response) => {
  // Verify officer is assigned to this complaint
  const assignment = await Assignment.findOne({
    complaint: req.params.id,
    officer: req.user!.id,
  }).lean();

  if (!assignment) throw ApiError.forbidden('You are not assigned to this complaint');

  const complaint = await Complaint.findById(req.params.id)
    .populate('citizen', 'name email phone')
    .populate('statusHistory.updatedBy', 'name role')
    .lean();

  if (!complaint) throw ApiError.notFound('Complaint not found');

  res.status(200).json({ success: true, complaint, assignment });
});

// ─── PUT /api/officer/complaints/:id/status ───────────────────────────────────
export const updateStatus = asyncHandler(async (req: Request, res: Response) => {
  const { status, note } = req.body;

  // Verify assignment
  const assignment = await Assignment.findOne({
    complaint: req.params.id,
    officer: req.user!.id,
  }).lean();

  if (!assignment) throw ApiError.forbidden('You are not assigned to this complaint');

  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) throw ApiError.notFound('Complaint not found');

  // Status transition validation
  const allowedTransitions: Record<string, ComplaintStatus[]> = {
    [ComplaintStatus.ASSIGNED]: [ComplaintStatus.IN_PROGRESS, ComplaintStatus.REJECTED],
    [ComplaintStatus.IN_PROGRESS]: [ComplaintStatus.RESOLVED, ComplaintStatus.REJECTED],
  };

  const allowed = allowedTransitions[complaint.status] || [];
  if (!allowed.includes(status as ComplaintStatus)) {
    throw ApiError.badRequest(
      `Cannot transition from '${complaint.status}' to '${status}'`
    );
  }

  complaint.status = status as ComplaintStatus;
  complaint.statusHistory.push({
    status: status as ComplaintStatus,
    note,
    updatedBy: req.user!.id as any,
    updatedAt: new Date(),
  });

  await complaint.save();

  const updatedComplaint = await Complaint.findById(req.params.id)
    .populate('citizen', 'name email phone')
    .populate('statusHistory.updatedBy', 'name role')
    .lean();

  // Notify the citizen
  emitToUser((complaint.citizen as any).toString(), 'complaint_status_updated', {
    complaintId: complaint._id,
    title: complaint.title,
    status: complaint.status,
    note,
  });

  res.status(200).json({
    success: true,
    message: `Complaint status updated to '${status}'`,
    complaint: updatedComplaint,
  });
});
