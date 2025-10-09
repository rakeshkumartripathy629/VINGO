import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  image: { type: String, required: true },
  shop: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', required: true },
  category: { 
    type: String, 
    required: true,
    enum: ['snacks','biriyani', 'main course', 'dessert', 'pizza', 'burger', 'sandwich', 'south indian', 'north indian', 'chinese', 'fast food', 'others']
  },
  price: { type: Number, required: true, min: 0 },
  foodType: { type: String, enum: ['veg','non-veg','egg'], required: true }
}, { timestamps: true });

export default mongoose.model('Item', itemSchema);
