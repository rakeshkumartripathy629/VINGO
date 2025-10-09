// import mongoose from "mongoose";

// // ShopOrderItem Schema
// const shopOrderItemSchema = new mongoose.Schema(
//   {
//     item: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "Item",
//       required: true,
//     },
//     quantity: {
//       type: Number,
//       default: 1,
//       min: 1,
//     },
//     price: {
//       type: Number,
//       required: true,
//     },
//   },
//   { _id: true }
// );

// // ShopOrder Schema (per shop)
// const shopOrderSchema = new mongoose.Schema(
//   {
//     shop: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "Shop",
//       required: true,
//     },
//     owner: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User",
//       required: true,
//     },
//     subtotal: {
//       type: Number,
//       required: true,
//       min: 0,
//     },
//     items: [shopOrderItemSchema],

//     status: {
//       type: String,
//       enum: ["broadcasted", "assigned", "processing", "out_for_delivery", "delivered", "expired"],
//       default: "broadcasted",
//     },

//     assignTo: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User", // delivery boy
//       default: null,
//     },

//     acceptedAt: {
//       type: Date,
//       default: null,
//     },

//     assignment: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "Delivery", // link to delivery
//       default: null,
//     },
//   },
//   { _id: true, timestamps: true }
// );

// // Main Order Schema
// const orderSchema = new mongoose.Schema(
//   {
//     user: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User",
//       required: true,
//     },
//     paymentMethod: {
//       type: String,
//       required: true,
//       enum: ["cod", "online"],
//     },
//     deliveryAddress: {
//       text: { type: String, required: true },
//       latitude: { type: Number, required: true },
//       longitude: { type: Number, required: true },
//     },
//     totalAmount: {
//       type: Number,
//       required: true,
//       min: 0,
//     },
//     shopOrders: [shopOrderSchema],
//   },
//   { timestamps: true }
// );

// export default mongoose.model("Order", orderSchema);

