import { Router } from 'express';
import {
  getDashboard,
  getAllComplaints,
  getComplaintDetailAdmin,
  assignOfficer,
  overrideCategory,
  getHeatmap,
  getOfficers,
  deleteComplaintAdmin,
} from '../controllers/adminController';
import { protect, authorize } from '../middleware/authMiddleware';
import {
  validateAssign,
  validateOverrideCategory,
  validateMongoId,
  validatePagination,
} from '../middleware/validateMiddleware';
import { UserRole } from '../types';

const router = Router();

// All routes require admin role
router.use(protect, authorize(UserRole.ADMIN));

/**
 * @swagger
 * /admin/dashboard:
 *   get:
 *     summary: Get admin dashboard stats
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Success
 */
router.get('/dashboard', getDashboard);

/**
 * @swagger
 * /admin/heatmap:
 *   get:
 *     summary: Get data for map heatmap
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Success
 */
router.get('/heatmap', getHeatmap);

/**
 * @swagger
 * /admin/officers:
 *   get:
 *     summary: Get list of all officers
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Success
 */
router.get('/officers', getOfficers);

/**
 * @swagger
 * /admin/complaints:
 *   get:
 *     summary: Get all complaints
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Success
 */
router
  .route('/complaints')
  .get(validatePagination, getAllComplaints);

/**
 * @swagger
 * /admin/complaints/{id}:
 *   get:
 *     summary: Get complaint details
 *     tags: [Admin]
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
 *     summary: Delete a complaint entirely
 *     tags: [Admin]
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
  .route('/complaints/:id')
  .get(validateMongoId, getComplaintDetailAdmin)
  .delete(validateMongoId, deleteComplaintAdmin);

/**
 * @swagger
 * /admin/complaints/{id}/category:
 *   put:
 *     summary: Override an AI predicted category
 *     tags: [Admin]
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
 *               category:
 *                 type: string
 *     responses:
 *       200:
 *         description: Success
 */
router.put('/complaints/:id/category', validateOverrideCategory, overrideCategory);

/**
 * @swagger
 * /admin/assign:
 *   post:
 *     summary: Assign a complaint to an officer
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               complaintId:
 *                 type: string
 *               officerId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Success
 */
router.post('/assign', validateAssign, assignOfficer);

export default router;
