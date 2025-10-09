import Order from "../models/order.model.js";
import Shop from "../models/shope.model.js";
import Item from "../models/item.model.js";
import Delivery from "../models/delivery.model.js";

/**
 * 🟩 Place Order Controller
 * - Splits items by shop
 * - Creates nested shopOrders
 * - Broadcasts delivery to delivery agents
 */
// export const placeOrder = async (req, res) => {
//   try {
//     const { paymentMethod, deliveryAddress, cartItems } = req.body;
//     const userId = req.user.id;

//     // ✅ 1️⃣ Validation
//     if (!cartItems || !cartItems.length) {
//       return res.status(400).json({ success: false, message: "Cart is empty" });
//     }

//     if (
//       !deliveryAddress ||
//       !deliveryAddress.text ||
//       deliveryAddress.latitude === undefined ||
//       deliveryAddress.longitude === undefined
//     ) {
//       return res.status(400).json({
//         success: false,
//         message: "Delivery address with text, latitude & longitude is required",
//       });
//     }

//     if (!paymentMethod || !["cod", "online"].includes(paymentMethod)) {
//       return res.status(400).json({ success: false, message: "Invalid payment method" });
//     }

//     // ✅ 2️⃣ Group cart items by Shop
//     const groupItemsByShop = {};

//     for (const cartItem of cartItems) {
//       const item = await Item.findById(cartItem.itemId).populate("shop");
//       if (!item || !item.shop) continue;

//       const shopId = item.shop._id.toString();
//       if (!groupItemsByShop[shopId]) {
//         groupItemsByShop[shopId] = {
//           shop: item.shop._id,
//           owner: item.shop.owner,
//           subtotal: 0,
//           items: [],
//         };
//       }

//       const quantity = cartItem.quantity || 1;
//       const itemPrice = item.price * quantity;

//       groupItemsByShop[shopId].items.push({
//         item: item._id,
//         quantity,
//         price: itemPrice,
//       });

//       groupItemsByShop[shopId].subtotal += itemPrice;
//     }

//     const shopOrders = Object.values(groupItemsByShop);
//     if (!shopOrders.length) {
//       return res.status(400).json({ success: false, message: "No valid shop items found" });
//     }

//     // ✅ 3️⃣ Calculate total order amount
//     const totalAmount = shopOrders.reduce((sum, s) => sum + s.subtotal, 0);

//     // ✅ 4️⃣ Create the Order
//     const order = await Order.create({
//       user: userId,
//       paymentMethod,
//       deliveryAddress,
//       totalAmount,
//       shopOrders,
//     });

//     // ✅ 5️⃣ Create Delivery (one per ShopOrder)
//     for (const s of order.shopOrders) {
//       const delivery = await Delivery.create({
//         order: order._id,
//         shop: s.shop,
//         shopOrderId: s._id,
//         status: "broadcasted",
//       });

//       s.assignment = delivery._id;
//       s.status = "broadcasted";
//     }

//     await order.save();

//     // ✅ 6️⃣ Populate and send response
//     const populatedOrder = await Order.findById(order._id)
//       .populate("user", "fullname email mobile")
//       .populate({
//         path: "shopOrders.shop",
//         select: "name city state address",
//       })
//       .populate({
//         path: "shopOrders.owner",
//         select: "fullname email mobile role",
//       })
//       .populate({
//         path: "shopOrders.items.item",
//         select: "name price category foodType image",
//       })
//       .populate({
//         path: "shopOrders.assignment",
//         model: "Delivery",
//         select: "status assignTo createdAt",
//       });

//     res.status(201).json({
//       success: true,
//       message: "Order placed successfully",
//       order: populatedOrder,
//     });
//   } catch (error) {
//     console.error("❌ Error placing order:", error);
//     res.status(500).json({ success: false, message: "Server Error" });
//   }
// };


export const placeOrder = async (req, res) => {
  try {
    const { paymentMethod, deliveryAddress, cartItems } = req.body;
    const userId = req.user.id;

    if (!cartItems?.length)
      return res.status(400).json({ success: false, message: "Cart is empty" });

    if (!deliveryAddress?.text || !deliveryAddress.latitude || !deliveryAddress.longitude)
      return res.status(400).json({ success: false, message: "Delivery address required" });

    // Group items by shop
    const groupItemsByShop = {};
    for (const cartItem of cartItems) {
      const item = await Item.findById(cartItem.itemId).populate("shop");
      if (!item) continue;

      const shopId = item.shop._id.toString();
      if (!groupItemsByShop[shopId]) {
        groupItemsByShop[shopId] = {
          shop: item.shop._id,
          owner: item.shop.owner,
          items: [],
          subtotal: 0,
        };
      }

      const quantity = cartItem.quantity || 1;
      const price = item.price * quantity;

      groupItemsByShop[shopId].items.push({
        item: item._id,
        quantity,
        price,
      });
      groupItemsByShop[shopId].subtotal += price;
    }

    const shopOrders = Object.values(groupItemsByShop);
    if (!shopOrders.length)
      return res.status(400).json({ success: false, message: "No valid items in cart" });

    const totalAmount = shopOrders.reduce((sum, so) => sum + so.subtotal, 0);

    const order = await Order.create({
      user: userId,
      paymentMethod,
      deliveryAddress,
      totalAmount,
      shopOrders,
    });

    // Populate for proper response
    const populatedOrder = await Order.findById(order._id)
      .populate("user", "fullname email mobile")
      .populate({ path: "shopOrders.shop", select: "name city state address" })
      .populate({ path: "shopOrders.owner", select: "fullname email mobile role" })
      .populate({ path: "shopOrders.items.item", select: "name price category foodType image" });

    res.status(201).json({ success: true, message: "Order placed successfully", order: populatedOrder });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { orderId, shopOrderId } = req.params;
    const { status } = req.body;

    const allowedStatuses = [
      "broadcasted",
      "assigned",
      "processing",
      "out_for_delivery",
      "delivered",
      "expired",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed: ${allowedStatuses.join(", ")}`,
      });
    }

    // 🔍 Find order + shopOrder
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });

    const shopOrder = order.shopOrders.id(shopOrderId);
    if (!shopOrder)
      return res.status(404).json({ success: false, message: "Shop order not found" });

    // 🟨 Update status
    shopOrder.status = status;

    // 🟦 Update related delivery record if exists
    if (shopOrder.assignment) {
      const delivery = await Delivery.findById(shopOrder.assignment);

      if (delivery) {
        // Match delivery status transitions
        if (status === "out_for_delivery") delivery.status = "assigned";
        else if (status === "delivered") delivery.status = "completed";
        else if (status === "expired") delivery.status = "expired";
        else if (status === "broadcasted") delivery.status = "broadcasted";

        await delivery.save();
      }
    }

    await order.save();

    res.status(200).json({
      success: true,
      message: `Shop order status updated to '${status}'`,
      shopOrder,
    });
  } catch (error) {
    console.error("❌ Error updating order status:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

export const trackOrder = async (req, res) => {
  try {
    const { orderId } = req.query;
    if (!orderId) {
      return res.status(400).json({ success: false, message: "OrderId required" });
    }

    const order = await Order.findById(orderId)
      .populate("user", "fullname email mobile")
      .populate({
        path: "shopOrders.shop",
        select: "name city state address",
      })
      .populate({
        path: "shopOrders.owner",
        select: "fullname email mobile role",
      })
      .populate({
        path: "shopOrders.items.item",
        select: "name price category foodType image",
      })
      .lean();

    if (!order) return res.status(404).json({ success: false, message: "Order not found" });

    // Populate assignment from Delivery collection
    for (let shopOrder of order.shopOrders) {
      const delivery = await Delivery.findOne({ shopOrderId: shopOrder._id })
        .populate("assignTo", "fullname email mobile");
      if (delivery) {
        shopOrder.assignment = {
          status: delivery.status,
          assignTo: delivery.assignTo || null,
          acceptedAt: delivery.acceptedAt || null,
        };
        shopOrder.assignTo = delivery.assignTo || null;
        shopOrder.acceptedAt = delivery.acceptedAt || null;
      } else {
        shopOrder.assignment = null;
      }
    }

    res.status(200).json({ success: true, message: "Order retrieved successfully", order });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

export const acceptDeliveryByAssignmentId = async (req, res) => {
  try {
   const { assignmentId } = req.query; // URL parameter
    const deliveryBoyId = req.user.id; // Logged-in delivery boy

    if (!assignmentId) {
      return res.status(400).json({ success: false, message: "Assignment ID is required" });
    }

    // Find delivery by assignment ID
    const delivery = await Delivery.findById(assignmentId);
    if (!delivery) {
      return res.status(404).json({ success: false, message: "Delivery not found" });
    }

    // Only broadcasted deliveries can be accepted
    if (delivery.status !== "broadcasted") {
      return res.status(400).json({ 
        success: false, 
        message: `Delivery already ${delivery.status}, cannot accept` 
      });
    }

    // Assign delivery boy
    delivery.assignTo = deliveryBoyId;
    delivery.status = "assigned";
    delivery.acceptedAt = new Date();

    await delivery.save();

    // Populate assignTo info
    const populatedDelivery = await Delivery.findById(delivery._id)
      .populate("assignTo", "fullname email mobile");

    res.status(200).json({
      success: true,
      message: "Delivery accepted successfully",
      delivery: populatedDelivery,
    });

  } catch (error) {
    console.error("❌ Error accepting delivery:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

export const getCurrentOrders = async (req, res) => {
  try {
    const userId = req.user.id;

    const orders = await Order.find({
      user: userId,
      "shopOrders.status": { $in: ["broadcasted", "assigned", "processing", "out_for_delivery"] }
    })
      .populate("user", "fullname email mobile")
      .populate({
        path: "shopOrders.shop",
        select: "name city state address",
      })
      .populate({
        path: "shopOrders.items.item",
        select: "name price category foodType image",
      })
      .populate({
        path: "shopOrders.owner",
        select: "fullname email mobile role",
      });

    if (!orders.length) {
      return res.status(404).json({
        success: false,
        message: "No current orders found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Current orders retrieved successfully",
      orders,
    });
  } catch (error) {
    console.error("❌ Error fetching current orders:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};