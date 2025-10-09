import express from 'express';
import upload from '../middlewares/multer.js';
import { createShop, getCurrentShop } from '../controllers/shop.controller.js';
import { protect } from '../middlewares/isAuth.js';

const router = express.Router();

/**
 * @swagger
 * /api/shop:
 *   post:
 *     summary: Create or update a shop
 *     tags: [Shop]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               id:
 *                 type: string
 *                 description: Shop ID (for update, optional for create)
 *               name:
 *                 type: string
 *                 description: Shop name
 *               city:
 *                 type: string
 *                 description: City of the shop
 *               state:
 *                 type: string
 *                 description: State of the shop
 *               address:
 *                 type: string
 *                 description: Shop address
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Shop image (required for create, optional for update)
 *     responses:
 *       201:
 *         description: Shop created successfully
 *       200:
 *         description: Shop updated successfully
 *       400:
 *         description: Bad request
 *       403:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.post('/shop', protect, upload.single('image'), createShop);

/**
 * @swagger
 * /api/shop/current:
 *   get:
 *     summary: Get current logged-in owner's shop with items
 *     tags: [Shop]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Shop retrieved successfully
 *       404:
 *         description: Shop not found
 *       500:
 *         description: Server error
 */
router.get('/current', protect, getCurrentShop);

export default router;
