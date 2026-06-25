const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    mimetype: { type: String, required: true },
    size: { type: Number, required: true },
    path: { type: String, required: true },
    storage: { type: String, enum: ['local', 'cloudinary', 'memory'], default: 'local' },
    type: { type: String, enum: ['profile', 'post', 'general'], default: 'general' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('File', fileSchema);
