import Delivery from "../models/delivery.model.js";
import Order from "../models/order.model.js";
import User from "../models/user.model.js";

/**
 * @desc Broadcast shopOrder to delivery boys
 * @route POST /api/delivery/broadcast
 * @access Private (Admin / Dispatcher)
 */
// export const broadcastDelivery = async (req, res) => {
//   try {
//     const { orderId, shopOrderId, deliveryBoys } = req.body;

//     if (!orderId || !shopOrderId || !deliveryBoys || !deliveryBoys.length) {
//       return res.status(400).json({ success: false, message: "Missing required fields" });
//     }

//     // Check if order exists
//     const order = await Order.findById(orderId);
//     if (!order) {
//       return res.status(404).json({ success: false, message: "Order not found" });
//     }

//     // Find shopOrder
//     const shopOrder = order.shopOrders.id(shopOrderId);
//     if (!shopOrder) {
//       return res.status(404).json({ success: false, message: "Shop order not found" });
//     }

//     // Create delivery document
//     const delivery = await Delivery.create({
//       order: order._id,
//       shop: shopOrder.shop,
//       shopOrderId: shopOrder._id,
//       broadcastTo: deliveryBoys, // array of delivery boy IDs
//       status: "broadcasted",
//     });

//     res.status(201).json({
//       success: true,
//       message: "Delivery broadcasted to delivery boys",
//       delivery,
//     });
//   } catch (error) {
//     console.error("❌ Error broadcasting delivery:", error);
//     res.status(500).json({ success: false, message: "Server Error" });
//   }
// };


// export const assignDelivery = async (req, res) => {
//   try {
//     const { deliveryId } = req.body;
//     const deliveryBoyId = req.user.id; // logged-in delivery boy

//     if (!deliveryId) {
//       return res.status(400).json({ success: false, message: "Delivery ID is required" });
//     }

//     const delivery = await Delivery.findById(deliveryId);
//     if (!delivery) {
//       return res.status(404).json({ success: false, message: "Delivery not found" });
//     }

//     if (delivery.status !== "broadcasted") {
//       return res.status(400).json({ success: false, message: "Delivery already assigned or expired" });
//     }

//     // Assign delivery boy
//     delivery.assignTo = deliveryBoyId;
//     delivery.status = "assigned";
//     delivery.acceptedAt = new Date();

//     await delivery.save();

//     res.status(200).json({
//       success: true,
//       message: "Delivery assigned successfully",
//       delivery,
//     });
//   } catch (error) {
//     console.error("❌ Error assigning delivery:", error);
//     res.status(500).json({ success: false, message: "Server Error" });
//   }
// };

export const broadcastDelivery = async (req, res) => {
  try {
    const { orderId, shopOrderId, deliveryBoys } = req.body;

    if (!orderId || !shopOrderId || !deliveryBoys?.length)
      return res.status(400).json({ success: false, message: "Missing required fields" });

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });

    const shopOrder = order.shopOrders.id(shopOrderId);
    if (!shopOrder) return res.status(404).json({ success: false, message: "Shop order not found" });

    const delivery = await Delivery.create({
      order: order._id,
      shop: shopOrder.shop,
      shopOrderId: shopOrder._id,
      broadcastTo: deliveryBoys,
      status: "broadcasted",
    });

    // Update shopOrder assignment
    shopOrder.assignment = delivery._id;
    await order.save();

    res.status(201).json({ success: true, message: "Delivery broadcasted to delivery boys", delivery });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// Assign delivery
export const assignDelivery = async (req, res) => {
  try {
    const { deliveryId } = req.body;
    const deliveryBoyId = req.user.id;

    if (!deliveryId) return res.status(400).json({ success: false, message: "Delivery ID required" });

    const delivery = await Delivery.findById(deliveryId);
    if (!delivery) return res.status(404).json({ success: false, message: "Delivery not found" });

    if (delivery.status !== "broadcasted")
      return res.status(400).json({ success: false, message: "Already assigned or expired" });

    delivery.assignTo = deliveryBoyId;
    delivery.status = "assigned";
    delivery.acceptedAt = new Date();
    await delivery.save();

    // Update shopOrder assignTo
    const order = await Order.findById(delivery.order);
    const shopOrder = order.shopOrders.id(delivery.shopOrderId);
    shopOrder.assignTo = deliveryBoyId;
    shopOrder.acceptedAt = delivery.acceptedAt;
    await order.save();

    res.status(200).json({ success: true, message: "Delivery assigned successfully", delivery });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};




export const getMyDeliveries = async (req, res) => {
  try {
    const deliveryBoyId = req.user.id;

    const deliveries = await Delivery.find({ assignTo: deliveryBoyId })
      .populate("order", "user paymentMethod totalAmount deliveryAddress")
      .populate("shop", "name city state address")
      .populate("shopOrderId.items.item", "name price category foodType image");

    res.status(200).json({
      success: true,
      message: "Deliveries retrieved successfully",
      deliveries,
    });
  } catch (error) {
    console.error("❌ Error fetching deliveries:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

