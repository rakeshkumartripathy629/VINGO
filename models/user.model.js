import mongoose from 'mongoose';

// Define the schema
const userSchema = new mongoose.Schema({
  fullname: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true, // ensures no duplicate emails
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  mobile: {
    type: String,
    required: true,
    trim: true
  },
  role: {
    type: String,
    enum: ['user', 'owner', 'deliveryboy'], // only these values allowed
   require:true,
  }
}, {
  timestamps: true // adds createdAt and updatedAt
});

// Create and export the model
const User = mongoose.model('User', userSchema);
export default User;
