import express from "express";
import { protect } from "../middlewares/isAuth.js";
import {
  broadcastDelivery,
  assignDelivery,
  getMyDeliveries,
 
} from "../controllers/delivery.controller.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Delivery
 *   description: Delivery management endpoints
 */

/**
 * @swagger
 * /api/delivery/broadcast:
 *   post:
 *     summary: Broadcast a shop order to delivery boys
 *     tags: [Delivery]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               orderId:
 *                 type: string
 *                 description: ID of the order
 *               shopOrderId:
 *                 type: string
 *                 description: ID of the shop order
 *               deliveryBoys:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Array of delivery boy IDs
 *     responses:
 *       201:
 *         description: Delivery broadcasted successfully
 */
router.post("/broadcast", protect, broadcastDelivery);

/**
 * @swagger
 * /api/delivery/assign:
 *   post:
 *     summary: Assign delivery to logged-in delivery boy
 *     tags: [Delivery]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               deliveryId:
 *                 type: string
 *                 description: ID of the delivery to assign
 *     responses:
 *       200:
 *         description: Delivery assigned successfully
 */
router.post("/assign", protect, assignDelivery);

/**
 * @swagger
 * /api/delivery/my:
 *   get:
 *     summary: Get all deliveries assigned to logged-in delivery boy
 *     tags: [Delivery]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: List of deliveries
 */
router.get("/my", protect, getMyDeliveries);




export default router;
