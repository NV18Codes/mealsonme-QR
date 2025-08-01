const mongoose = require('mongoose');

const tokenSchema = new mongoose.Schema({
  token: { type: String, required: true, unique: true },
  used: { type: Boolean, default: false },
  usedAt: { type: Date, default: null },
  expiresAt: { type: Date, required: true }, // Token expires after 2 minutes
  userId: { type: String, default: null }, // Optional user identifier
  scanAttempts: { type: Number, default: 0 }, // Track scan attempts
  lastScanAttempt: { type: Date, default: null }, // Track last scan attempt
}, { timestamps: true });

// Add index for better query performance
tokenSchema.index({ expiresAt: 1 });
tokenSchema.index({ used: 1 });
tokenSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Token', tokenSchema);
