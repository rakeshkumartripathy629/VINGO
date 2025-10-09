import express from "express";
import { protect } from "../middlewares/isAuth.js";
import upload from '../middlewares/multer.js';
import { addItem, editItem } from "../controllers/item.controller.js";

const router = express.Router();

// Create Item
router.post("/add", protect, upload.single("image"), addItem);

// Edit Item
router.put("/:id", protect, upload.single("image"), editItem);

export default router;
