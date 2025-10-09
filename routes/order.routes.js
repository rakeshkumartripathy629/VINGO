import express from 'express';
import { protect } from '../middlewares/isAuth.js';
import { placeOrder,trackOrder,acceptDeliveryByAssignmentId,getCurrentOrders } from '../controllers/order.controller.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Order
 *   description: Order management endpoints
 */

/**
 * @swagger
 * /api/order:
 *   post:
 *     summary: Place a new order
 *     tags: [Order]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               paymentMethod:
 *                 type: string
 *                 enum: [cash, card, online]
 *                 description: Payment method
 *               deliveryAddress:
 *                 type: object
 *                 properties:
 *                   text:
 *                     type: string
 *                     description: Delivery address
 *                   latitude:
 *                     type: number
 *                   longitude:
 *                     type: number
 *                 required:
 *                   - text
 *                   - latitude
 *                   - longitude
 *               cartItems:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     itemId:
 *                       type: string
 *                       description: ID of the item
 *                     quantity:
 *                       type: number
 *                       description: Quantity of the item
 *                 description: List of items in the cart
 *     responses:
 *       201:
 *         description: Order placed successfully
 *       400:
 *         description: Bad request
 *       403:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.post('/creteorder', protect, placeOrder);

router.get("/track", protect, trackOrder);

router.post("/accept", protect, acceptDeliveryByAssignmentId);

router.get("/current", protect, getCurrentOrders);


export default router;
