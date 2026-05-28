import mongoose, { Document, Schema, Model } from 'mongoose';
import { IComplaint, IStatusHistory, ComplaintStatus, ComplaintCategory, ComplaintPriority } from '../types';

export interface IComplaintDocument extends Omit<IComplaint, '_id'>, Document {}

const statusHistorySchema = new Schema<IStatusHistory>(
  {
    status: {
      type: String,
      enum: Object.values(ComplaintStatus),
      required: true,
    },
    note: { type: String, trim: true, maxlength: 500 },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const complaintSchema = new Schema<IComplaintDocument>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    category: {
      type: String,
      enum: Object.values(ComplaintCategory),
      required: [true, 'Category is required'],
    },
    aiCategory: {
      type: String,
      enum: Object.values(ComplaintCategory),
    },
    aiConfidence: {
      type: Number,
      min: 0,
      max: 1,
    },
    aiReasoning: {
      type: String,
    },
    priority: {
      type: String,
      enum: Object.values(ComplaintPriority),
      default: ComplaintPriority.MEDIUM,
    },
    status: {
      type: String,
      enum: Object.values(ComplaintStatus),
      default: ComplaintStatus.PENDING,
    },
    isEmergency: {
      type: Boolean,
      default: false,
    },
    lastEscalatedAt: {
      type: Date,
    },
    images: [{ type: String }],
    location: {
      type: {
        type: String,
        enum: ['Point'],
        required: true,
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
        validate: {
          validator: (v: number[]) =>
            v.length === 2 &&
            v[0] >= -180 && v[0] <= 180 &&
            v[1] >= -90 && v[1] <= 90,
          message: 'Invalid coordinates',
        },
      },
      address: { type: String, trim: true, maxlength: 200 },
    },
    citizen: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    statusHistory: [statusHistorySchema],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─── Indexes ────────────────────────────────────────────────────────────────
complaintSchema.index({ location: '2dsphere' });
complaintSchema.index({ citizen: 1, createdAt: -1 });
complaintSchema.index({ status: 1 });
complaintSchema.index({ category: 1 });
complaintSchema.index({ createdAt: -1 });
complaintSchema.index({ status: 1, category: 1 });
complaintSchema.index({ title: 'text', description: 'text' });

// ─── Virtuals ───────────────────────────────────────────────────────────────
complaintSchema.virtual('assignment', {
  ref: 'Assignment',
  localField: '_id',
  foreignField: 'complaint',
  justOne: true,
});

const Complaint: Model<IComplaintDocument> = mongoose.model<IComplaintDocument>(
  'Complaint',
  complaintSchema
);
export default Complaint;
