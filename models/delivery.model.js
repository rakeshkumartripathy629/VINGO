// import mongoose from "mongoose";

// const deliverySchema = new mongoose.Schema(
//   {
//     order: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "Order",
//       required: true,
//     },
//     shop: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "Shop",
//       required: true,
//     },
//     shopOrderId: {
//       type: mongoose.Schema.Types.ObjectId,
    
//       required: true,
//     },
//     broadcastTo: [
//       {
//         type: mongoose.Schema.Types.ObjectId,
//         ref: "User", // e.g., delivery boys to whom this delivery is broadcasted
//       },
//     ],
//     assignTo: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User", // the delivery boy who accepted
//     },
//     status: {
//       type: String,
//       enum: ["broadcasted", "assigned", "expired"],
//       default: "broadcasted",
//     },
//     acceptedAt: {
//       type: Date,
//     },
//   },
//   { timestamps: true }
// );

// export default mongoose.model("Delivery", deliverySchema);



import mongoose from "mongoose";

const deliverySchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true },
    shop: { type: mongoose.Schema.Types.ObjectId, ref: "Shop", required: true },
    shopOrderId: { type: mongoose.Schema.Types.ObjectId, required: true },

    broadcastTo: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    assignTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    status: { type: String, enum: ["broadcasted", "assigned", "expired"], default: "broadcasted" },
    acceptedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model("Delivery", deliverySchema);
