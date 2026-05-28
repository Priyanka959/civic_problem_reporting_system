import User from '../models/User';
import Assignment from '../models/Assignment';
import Complaint from '../models/Complaint';
import { UserRole, ComplaintPriority, ComplaintStatus } from '../types';
import { emitToRole, emitToUser } from '../config/socket';
import { Types } from 'mongoose';

export const handleEmergencyEscalation = async (complaintId: string) => {
  const complaint = await Complaint.findById(complaintId);
  if (!complaint || !complaint.isEmergency || complaint.status === ComplaintStatus.RESOLVED || complaint.status === ComplaintStatus.REJECTED) {
    return;
  }
  
  // If not responded to in 5 minutes, escalate
  const escalate = () => {
    // Escalate to ADMIN
    console.log(`[EMERGENCY ESCALATION] Escalating complaint ${complaintId} to Admins!`);
    complaint.lastEscalatedAt = new Date();
    complaint.save();
    
    emitToRole(UserRole.ADMIN, 'emergency:escalated', { complaint });
    emitToRole(UserRole.OFFICER, 'emergency:escalated', { complaint });
  };
  
  setTimeout(escalate, 5 * 60 * 1000); // 5 minutes
};

export const autoAssignEmergency = async (complaintId: string, coordinates: [number, number]) => {
  try {
    // Find nearest officer based on lastLocation
    const nearestOfficer = await User.findOne({
      role: UserRole.OFFICER,
      lastLocation: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: coordinates, // [lng, lat]
          },
          // Find within 50km
          $maxDistance: 50000,
        },
      },
    });

    if (nearestOfficer) {
      // Create assignment
      const assignment = await Assignment.create({
        complaint: complaintId,
        officer: nearestOfficer._id,
        assignedBy: nearestOfficer._id, // System auto-assignment
        assignedAt: new Date(),
        note: 'AUTO-ASSIGNED EMERGENCY',
      });

      // Update complaint status
      await Complaint.findByIdAndUpdate(complaintId, {
        status: ComplaintStatus.ASSIGNED,
        $push: {
          statusHistory: {
            status: ComplaintStatus.ASSIGNED,
            note: 'System auto-assigned emergency',
            updatedBy: nearestOfficer._id,
          },
        },
      });

      emitToUser(nearestOfficer._id.toString(), 'complaint:assigned', { complaintId, note: 'EMERGENCY DISPATCH' });
      return nearestOfficer;
    }
    
    // No officer found, broadcast to all officers and admins
    emitToRole(UserRole.OFFICER, 'emergency:unassigned', { complaintId });
    emitToRole(UserRole.ADMIN, 'emergency:unassigned', { complaintId });
    return null;
  } catch (error) {
    console.error('Failed to auto-assign emergency:', error);
    return null;
  }
};
