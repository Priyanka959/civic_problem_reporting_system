import mongoose, { Document, Schema, Model } from 'mongoose';
import { IAssignment } from '../types';

export interface IAssignmentDocument extends Omit<IAssignment, '_id'>, Document {}

const assignmentSchema = new Schema<IAssignmentDocument>(
  {
    complaint: {
      type: Schema.Types.ObjectId,
      ref: 'Complaint',
      required: true,
      unique: true, // One active assignment per complaint
    },
    officer: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    assignedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    note: {
      type: String,
      trim: true,
      maxlength: 300,
    },
    assignedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

// ─── Indexes ────────────────────────────────────────────────────────────────
// assignmentSchema.index({ officer: 1 });
// assignmentSchema.index({ complaint: 1 });
assignmentSchema.index({ officer: 1, assignedAt: -1 });

const Assignment: Model<IAssignmentDocument> = mongoose.model<IAssignmentDocument>(
  'Assignment',
  assignmentSchema
);
export default Assignment;
