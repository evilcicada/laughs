const mongoose = require('mongoose');

const BiodataSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    dateOfBirth: { type: String },
    gender: { type: String },
    phone: { type: String },
    address: { type: String },
    emergencyContact: { type: String },
  },
  { _id: false }
);

const UserSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ['nurse', 'doctor', 'surgeon', 'counsellor', 'patient', 'guest'],
      default: 'patient',
    },
    biodata: BiodataSchema,
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', UserSchema);


