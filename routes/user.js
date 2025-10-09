import express from 'express';
import { getCurrentUser } from '../controllers/user.controller.js';
import { protect } from '../middlewares/isAuth.js';

const router = express.Router();

/**
 * @swagger
 * /api/user/current:
 *   get:
 *     summary: Get the currently logged-in user
 *     tags:
 *       - User
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Returns the current user
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     fullname:
 *                       type: string
 *                     email:
 *                       type: string
 *                     mobile:
 *                       type: string
 *                     role:
 *                       type: string
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *       401:
 *         description: Not authenticated
 */
router.get('/current', protect, getCurrentUser);

export default router;
