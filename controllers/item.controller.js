import Item from "../models/item.model.js";
import Shop from "../models/shope.model.js";
import { uploadOnCloudinary } from "../utils/claudinary.js";

/**
 * @desc Create or Update Item (Auto-detects shop by owner)
 * @route POST /api/item (for create)
 * @route PUT /api/item/:id (for update)
 * @access Private (Owner only)
 */

// 🟢 CREATE ITEM
export const addItem = async (req, res) => {
  try {
    const { name, category, price, foodType } = req.body;

    const shop = await Shop.findOne({ owner: req.user.id });
    if (!shop) return res.status(404).json({ success: false, message: "Shop not found" });

    if (!req.file) return res.status(400).json({ success: false, message: "Item image is required" });

    const image = await uploadOnCloudinary(req.file.path);

    const item = await Item.create({
      name,
      category,
      price,
      foodType,
      image,
      shop: shop._id
    });

    // Add item to shop.items array
    shop.items.push(item._id);
    await shop.save();

    await item.populate("shop", "name city state");

    res.status(201).json({ success: true, message: "Item created successfully", item });

  } catch (error) {
    console.error("❌ Error creating item:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

/**
 * Edit item
 */
export const editItem = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, price, foodType } = req.body;

    const item = await Item.findById(id);
    if (!item) return res.status(404).json({ success: false, message: "Item not found" });

    const shop = await Shop.findOne({ owner: req.user.id });
    if (!shop || item.shop.toString() !== shop._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    if (req.file) {
      const image = await uploadOnCloudinary(req.file.path);
      item.image = image;
    }

    item.name = name || item.name;
    item.category = category || item.category;
    item.price = price || item.price;
    item.foodType = foodType || item.foodType;

    await item.save();
    await item.populate("shop", "name city state");

    res.status(200).json({ success: true, message: "Item updated successfully", item });

  } catch (error) {
    console.error("❌ Error updating item:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};