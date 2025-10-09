import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import dotenv from "dotenv";

dotenv.config();

// ✅ Configure Cloudinary once
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLIENT_NAME,
  api_key: process.env.CLOUDINARY_CLIENT_API,
  api_secret: process.env.CLOUDINARY_CLIENT_SECRET,
});

// ✅ Function to upload file to Cloudinary
const uploadOnCloudinary = async (filePath) => {
  try {
    if (!filePath) return null;

    // Upload to Cloudinary
    const result = await cloudinary.uploader.upload(filePath, {
      folder: "vingo_uploads", // optional folder name
    });

    // Delete local file after upload
    fs.unlinkSync(filePath);

    return result.secure_url;
  } catch (error) {
    console.error("❌ Cloudinary upload failed:", error);
    fs.unlinkSync(filePath); // cleanup local file if upload fails
    return null;
  }
};

export { cloudinary, uploadOnCloudinary };
