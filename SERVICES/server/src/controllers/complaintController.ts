import { Request, Response } from 'express';
import Complaint from '../models/Complaint';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError } from '../utils/ApiError';
import { ComplaintStatus, ComplaintPriority, ComplaintCategory } from '../types';
import { uploadImages } from '../services/cloudinaryService';
import { predictCategory } from '../services/aiService';
import { emitToRole } from '../config/socket';
import { autoAssignEmergency, handleEmergencyEscalation } from '../services/emergencyService';

// ─── POST /api/complaints/emergency ───────────────────────────────────────────
export const reportEmergency = asyncHandler(async (req: Request, res: Response) => {
  const { title, description, category, location } = req.body;

  const complaint = await Complaint.create({
    title: title || 'EMERGENCY: Immediate Assistance Required',
    description: description || 'User reported an emergency via Quick Action.',
    category: category || ComplaintCategory.OTHER,
    priority: ComplaintPriority.CRITICAL,
    isEmergency: true,
    location: {
      type: 'Point',
      coordinates: location.coordinates,
      address: location?.address || 'Unknown Address',
    },
    citizen: req.user!.id,
    statusHistory: [
      {
        status: ComplaintStatus.PENDING,
        note: 'Emergency complaint submitted',
        updatedBy: req.user!.id,
        updatedAt: new Date(),
      },
    ],
  });

  // Notify admins in real-time
  emitToRole('admin', 'new_emergency', {
    complaintId: complaint._id,
    title: complaint.title,
    category: complaint.category,
    location: complaint.location,
  });

  // Auto assign Logic
  await autoAssignEmergency(complaint._id.toString(), location.coordinates);

  // Trigger Escalation timeout
  handleEmergencyEscalation(complaint._id.toString());

  res.status(201).json({
    success: true,
    message: 'Emergency reported successfully. Officers have been alerted.',
    complaint,
  });
});

// ─── POST /api/complaints ─────────────────────────────────────────────────────
export const createComplaint = asyncHandler(async (req: Request, res: Response) => {
  const { title, description, category, location } = req.body;
  
  // Read location string carefully. if it's already an object, use it directly.
  let locationData;
  if (typeof location === 'string') {
    try {
      locationData = JSON.parse(location);
    } catch (e) {
      locationData = null;
    }
  } else {
    locationData = location;
  }

  const files = req.files as Express.Multer.File[] | undefined;

  // Upload images concurrently with AI prediction
  const [imageUrls, aiPrediction] = await Promise.all([
    files && files.length > 0 ? uploadImages(files) : Promise.resolve([]),
    predictCategory(title, description),
  ]);

  const complaint = await Complaint.create({
    title,
    description,
    category,
    aiCategory: aiPrediction?.category,
    aiConfidence: aiPrediction?.confidence,
    aiReasoning: aiPrediction?.reasoning,
    priority: aiPrediction?.priority || ComplaintPriority.MEDIUM,
    images: imageUrls,
    location: locationData ? {
      type: 'Point',
      coordinates: locationData.coordinates,
      address: locationData.address,
    } : undefined,
    citizen: req.user!.id,
    statusHistory: [
      {
        status: ComplaintStatus.PENDING,
        note: 'Complaint submitted',
        updatedBy: req.user!.id,
        updatedAt: new Date(),
      },
    ],
  });

  res.status(201).json({
    success: true,
    message: 'Complaint submitted successfully',
    complaint,
    aiPrediction,
  });
});

// ─── GET /api/complaints ──────────────────────────────────────────────────────
export const getMyComplaints = asyncHandler(async (req: Request, res: Response) => {
  const page = Math.max(1, parseInt(req.query.page as string) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string) || 10));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = { citizen: req.user!.id };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.category) filter.category = req.query.category;

  const [complaints, total] = await Promise.all([
    Complaint.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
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

// ─── GET /api/complaints/:id ──────────────────────────────────────────────────
export const getComplaintById = asyncHandler(async (req: Request, res: Response) => {
  const complaint = await Complaint.findOne({
    _id: req.params.id,
    citizen: req.user!.id,
  })
    .populate('statusHistory.updatedBy', 'name role')
    .populate({
      path: 'assignment',
      populate: { path: 'officer', select: 'name email phone' },
    })
    .lean();

  if (!complaint) throw ApiError.notFound('Complaint not found');

  res.status(200).json({ success: true, complaint });
});

// ─── DELETE /api/complaints/:id ───────────────────────────────────────────────
export const deleteComplaint = asyncHandler(async (req: Request, res: Response) => {
  const complaint = await Complaint.findOne({
    _id: req.params.id,
    citizen: req.user!.id,
  });

  if (!complaint) throw ApiError.notFound('Complaint not found');

  if (complaint.status !== ComplaintStatus.PENDING) {
    throw ApiError.badRequest('Only pending complaints can be deleted');
  }

  await complaint.deleteOne();

  res.status(200).json({ success: true, message: 'Complaint deleted successfully' });
});
