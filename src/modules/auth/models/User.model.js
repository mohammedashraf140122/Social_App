const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    displayName: { type: String, trim: true },
    profilePic: { type: String, default: null },
    fcmTokens: [{ type: String }],
    bio: { type: String, default: '' },
    emailVerified: { type: Boolean, default: false },
    emailVerifyToken: { type: String, default: null }, // hashed OTP
    emailVerifyExpires: { type: Date, default: null },
    resetPasswordToken: { type: String, default: null }, // reset link token
    resetPasswordExpires: { type: Date, default: null },
    refreshTokenHash: { type: String, default: null },
    lastSeen: { type: Date, default: Date.now },
    friends: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    blockedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    groups: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Group' }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
