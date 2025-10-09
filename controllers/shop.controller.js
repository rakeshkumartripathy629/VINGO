import Shop from '../models/shope.model.js';
import { uploadOnCloudinary } from '../utils/claudinary.js';

/**
 * @desc Create or Update a shop
 * @route POST /api/shop  (with optional id for update)
 * @access Private (Owner only)
 */
export const createShop = async (req, res) => {
  try {
    const { name, city, state, address } = req.body;

    if (!name || !city || !state || !address) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: "Shop image is required" });
    }

    const ownerId = req.user.id;

    // Check if shop already exists
    let shop = await Shop.findOne({ owner: ownerId });
    if (shop) {
      return res.status(400).json({ success: false, message: "Shop already exists. Use update instead." });
    }

    const imageUrl = await uploadOnCloudinary(req.file.path);

    shop = await Shop.create({
      name,
      image: imageUrl,
      owner: ownerId,
      city,
      state,
      address
    });

    await shop.populate("owner", "fullname email mobile role");

    res.status(201).json({
      success: true,
      message: "Shop created successfully",
      shop
    });

  } catch (error) {
    console.error("❌ Error creating shop:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

/**
 * Update existing shop
 */
export const updateShop = async (req, res) => {
  try {
    const { name, city, state, address } = req.body;
    const ownerId = req.user.id;

    let shop = await Shop.findOne({ owner: ownerId });
    if (!shop) {
      return res.status(404).json({ success: false, message: "Shop not found" });
    }

    if (req.file) {
      const imageUrl = await uploadOnCloudinary(req.file.path);
      shop.image = imageUrl;
    }

    shop.name = name || shop.name;
    shop.city = city || shop.city;
    shop.state = state || shop.state;
    shop.address = address || shop.address;

    await shop.save();
    await shop.populate("owner", "fullname email mobile role")
              .populate("items", "name category price foodType image");

    res.status(200).json({ success: true, message: "Shop updated successfully", shop });

  } catch (error) {
    console.error("❌ Error updating shop:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

/**
 * Get current shop with populated items
 */
export const getCurrentShop = async (req, res) => {
  try {
    const ownerId = req.user.id;

    const shop = await Shop.findOne({ owner: ownerId })
      .populate("owner", "fullname email mobile role")
      .populate("items", "name category price foodType image");

    if (!shop) {
      return res.status(404).json({ success: false, message: "Shop not found" });
    }

    res.status(200).json({ success: true, message: "Shop retrieved successfully", shop });

  } catch (error) {
    console.error("❌ Error fetching shop:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};