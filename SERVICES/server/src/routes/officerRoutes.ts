import { Router } from 'express';
import {
  getAssignedComplaints,
  getComplaintDetail,
  updateStatus,
  updateLocation,
} from '../controllers/officerController';
import { protect, authorize } from '../middleware/authMiddleware';
import {
  validateUpdateStatus,
  validateMongoId,
  validatePagination,
} from '../middleware/validateMiddleware';
import { UserRole } from '../types';

const router = Router();

// All routes require officer role
router.use(protect, authorize(UserRole.OFFICER));

router.post('/location', updateLocation);

/**
 * @swagger
 * /officer/complaints:
 *   get:
 *     summary: Get assigned complaints
 *     tags: [Officer]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Success
 */
router.get('/complaints', validatePagination, getAssignedComplaints);

/**
 * @swagger
 * /officer/complaints/{id}:
 *   get:
 *     summary: Get specific complaint details
 *     tags: [Officer]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Success
 */
router.get('/complaints/:id', validateMongoId, getComplaintDetail);

/**
 * @swagger
 * /officer/complaints/{id}/status:
 *   put:
 *     summary: Update complaint status
 *     tags: [Officer]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *     responses:
 *       200:
 *         description: Success
 */
router.put('/complaints/:id/status', validateUpdateStatus, updateStatus);

export default router;
