import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Generate JWT Token
export const generateToken = (user) => {
  // Payload
  const payload = {
    id: user._id,
    email: user.email,
    role: user.role
  };

  // Sign token using .env variables
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d' // fallback to 7 days if not set
  });
};
