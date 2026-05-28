import { Request, Response } from 'express';
import Complaint from '../models/Complaint';
import Assignment from '../models/Assignment';
import User from '../models/User';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError } from '../utils/ApiError';
import { ComplaintCategory, ComplaintStatus, UserRole } from '../types';
import { emitToUser, emitToAll } from '../config/socket';

// ─── GET /api/admin/dashboard ─────────────────────────────────────────────────
export const getDashboard = asyncHandler(async (_req: Request, res: Response) => {
  const [statusCounts, categoryBreakdown, recentActivity, totalUsers] = await Promise.all([
    Complaint.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Complaint.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title status category createdAt')
      .lean(),
    User.countDocuments({ role: UserRole.CITIZEN }),
  ]);

  // Build stats map
  const statsMap: Record<string, number> = {};
  statusCounts.forEach(({ _id, count }) => { statsMap[_id] = count; });

  const total = Object.values(statsMap).reduce((a, b) => a + b, 0);
  const resolved = statsMap[ComplaintStatus.RESOLVED] || 0;

  res.status(200).json({
    success: true,
    dashboard: {
      stats: {
        total,
        pending: statsMap[ComplaintStatus.PENDING] || 0,
        assigned: statsMap[ComplaintStatus.ASSIGNED] || 0,
        inProgress: statsMap[ComplaintStatus.IN_PROGRESS] || 0,
        resolved,
        rejected: statsMap[ComplaintStatus.REJECTED] || 0,
        resolutionRate: total > 0 ? ((resolved / total) * 100).toFixed(1) + '%' : '0%',
      },
      categoryBreakdown: categoryBreakdown.map(({ _id, count }) => ({
        category: _id,
        count,
      })),
      recentActivity,
      totalCitizens: totalUsers,
    },
  });
});

// ─── GET /api/admin/complaints ────────────────────────────────────────────────
export const getAllComplaints = asyncHandler(async (req: Request, res: Response) => {
  const page = Math.max(1, parseInt(req.query.page as string) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.category) filter.category = req.query.category;
  if (req.query.search) {
    filter.$text = { $search: req.query.search as string };
  }
  if (req.query.startDate || req.query.endDate) {
    const dateFilter: Record<string, Date> = {};
    if (req.query.startDate) dateFilter.$gte = new Date(req.query.startDate as string);
    if (req.query.endDate) dateFilter.$lte = new Date(req.query.endDate as string);
    filter.createdAt = dateFilter;
  }

  const sortField = (req.query.sort as string) || '-createdAt';

  const [complaints, total] = await Promise.all([
    Complaint.find(filter)
      .sort(sortField)
      .skip(skip)
      .limit(limit)
      .populate('citizen', 'name email phone')
      .populate({
        path: 'assignment',
        populate: { path: 'officer', select: 'name email' }
      })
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

// ─── GET /api/admin/complaints/:id ────────────────────────────────────────────
export const getComplaintDetailAdmin = asyncHandler(async (req: Request, res: Response) => {
  const [complaint, assignment] = await Promise.all([
    Complaint.findById(req.params.id)
      .populate('citizen', 'name email phone')
      .populate('statusHistory.updatedBy', 'name role')
      .lean(),
    Assignment.findOne({ complaint: req.params.id })
      .populate('officer', 'name email phone')
      .populate('assignedBy', 'name')
      .lean(),
  ]);

  if (!complaint) throw ApiError.notFound('Complaint not found');

  res.status(200).json({ success: true, complaint, assignment });
});

// ─── POST /api/admin/assign ───────────────────────────────────────────────────
export const assignOfficer = asyncHandler(async (req: Request, res: Response) => {
  const { complaintId, officerId, note } = req.body;

  const [complaint, officer] = await Promise.all([
    Complaint.findById(complaintId),
    User.findOne({ _id: officerId, role: UserRole.OFFICER }).lean(),
  ]);

  if (!complaint) throw ApiError.notFound('Complaint not found');
  if (!officer) throw ApiError.notFound('Officer not found');

  if ([ComplaintStatus.RESOLVED, ComplaintStatus.REJECTED].includes(complaint.status)) {
    throw ApiError.badRequest('Cannot assign a resolved or rejected complaint');
  }

  // Upsert assignment (replace if already assigned)
  await Assignment.findOneAndUpdate(
    { complaint: complaintId },
    { officer: officerId, assignedBy: req.user!.id, note, assignedAt: new Date() },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  // Update complaint status
  complaint.status = ComplaintStatus.ASSIGNED;
  complaint.statusHistory.push({
    status: ComplaintStatus.ASSIGNED,
    note: note || `Assigned to officer ${officer.name}`,
    updatedBy: req.user!.id as any,
    updatedAt: new Date(),
  });
  await complaint.save();

  // Notify officer and citizen
  emitToUser(officerId, 'complaint_assigned', {
    complaintId: complaint._id,
    title: complaint.title,
    category: complaint.category,
  });
  emitToUser((complaint.citizen as any).toString(), 'complaint_status_updated', {
    complaintId: complaint._id,
    title: complaint.title,
    status: ComplaintStatus.ASSIGNED,
  });

  res.status(200).json({
    success: true,
    message: `Complaint assigned to ${officer.name}`,
  });
});

// ─── PUT /api/admin/complaints/:id/category ───────────────────────────────────
export const overrideCategory = asyncHandler(async (req: Request, res: Response) => {
  const { category } = req.body;

  const complaint = await Complaint.findByIdAndUpdate(
    req.params.id,
    { category: category as ComplaintCategory },
    { new: true, runValidators: true }
  ).lean();

  if (!complaint) throw ApiError.notFound('Complaint not found');

  res.status(200).json({
    success: true,
    message: 'Category updated',
    complaint: { id: complaint._id, category: complaint.category },
  });
});

// ─── GET /api/admin/heatmap ───────────────────────────────────────────────────
export const getHeatmap = asyncHandler(async (req: Request, res: Response) => {
  const filter: Record<string, unknown> = {};
  if (req.query.category) filter.category = req.query.category;
  if (req.query.status) filter.status = req.query.status;

  const complaints = await Complaint.find(filter)
    .select('location.coordinates category status')
    .lean();

  const features = complaints.map((c) => ({
    type: 'Feature' as const,
    geometry: {
      type: 'Point' as const,
      coordinates: c.location.coordinates,
    },
    properties: {
      category: c.category,
      status: c.status,
    },
  }));

  res.status(200).json({
    success: true,
    geoJSON: {
      type: 'FeatureCollection',
      features,
    },
  });
});

// ─── GET /api/admin/officers ──────────────────────────────────────────────────
export const getOfficers = asyncHandler(async (_req: Request, res: Response) => {
  const [officers, workloadCounts] = await Promise.all([
    User.find({ role: UserRole.OFFICER }).select('name email phone createdAt').lean(),
    Assignment.aggregate([
      {
        $lookup: {
          from: 'complaints',
          localField: 'complaint',
          foreignField: '_id',
          as: 'complaintData',
        },
      },
      { $unwind: '$complaintData' },
      {
        $match: {
          'complaintData.status': { $nin: [ComplaintStatus.RESOLVED, ComplaintStatus.REJECTED] },
        },
      },
      { $group: { _id: '$officer', activeCount: { $sum: 1 } } },
    ]),
  ]);

  // Build workload map
  const workloadMap: Record<string, number> = {};
  workloadCounts.forEach(({ _id, activeCount }) => {
    workloadMap[_id.toString()] = activeCount;
  });

  const officersWithWorkload = officers.map((o) => ({
    ...o,
    activeComplaints: workloadMap[(o._id as any).toString()] || 0,
  }));

  res.status(200).json({
    success: true,
    count: officersWithWorkload.length,
    officers: officersWithWorkload,
  });
});

// ─── DELETE /api/admin/complaints/:id ────────────────────────────────────────
export const deleteComplaintAdmin = asyncHandler(async (req: Request, res: Response) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) throw ApiError.notFound('Complaint not found');

  await Promise.all([
    complaint.deleteOne(),
    Assignment.deleteOne({ complaint: req.params.id }),
  ]);

  emitToAll('complaint_deleted', { complaintId: req.params.id });

  res.status(200).json({ success: true, message: 'Complaint deleted successfully' });
});
