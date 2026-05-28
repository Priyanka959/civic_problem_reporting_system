import { Router } from 'express';
import {
  createComplaint,
  reportEmergency,
  getMyComplaints,
  getComplaintById,
  deleteComplaint,
} from '../controllers/complaintController';
import { protect, authorize } from '../middleware/authMiddleware';
import { uploadMultiple } from '../middleware/uploadMiddleware';
import {
  validateCreateComplaint,
  validateMongoId,
  validatePagination,
} from '../middleware/validateMiddleware';
import { UserRole } from '../types';

const router = Router();

// All routes require authentication as citizen
router.use(protect, authorize(UserRole.CITIZEN));

router.post('/emergency', reportEmergency);

/**
 * @swagger
 * /complaints:
 *   post:
 *     summary: Create a new complaint
 *     tags: [Complaints]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               category:
 *                 type: string
 *               priority:
 *                 type: string
 *               location[coordinates][0]:
 *                 type: number
 *               location[coordinates][1]:
 *                 type: number
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: Created
 *   get:
 *     summary: Get all my complaints
 *     tags: [Complaints]
 *     security:
 *       - bearerAuth: []
 *     parameters:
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
router
  .route('/')
  .post(uploadMultiple, validateCreateComplaint, createComplaint)
  .get(validatePagination, getMyComplaints);

/**
 * @swagger
 * /complaints/{id}:
 *   get:
 *     summary: Get a specific complaint
 *     tags: [Complaints]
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
 *   delete:
 *     summary: Delete a complaint
 *     tags: [Complaints]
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
 *         description: Deleted
 */
router
  .route('/:id')
  .get(validateMongoId, getComplaintById)
  .delete(validateMongoId, deleteComplaint);

export default router;
