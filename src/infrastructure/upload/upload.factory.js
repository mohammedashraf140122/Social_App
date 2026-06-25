const env = require('../../config/env');
const DiskUploadStrategy = require('./DiskUploadStrategy');
const MemoryUploadStrategy = require('./MemoryUploadStrategy');
const CloudinaryUploadStrategy = require('./CloudinaryUploadStrategy');

function createUploadStrategy(strategy = env.uploadStrategy) {
  if (strategy === 'cloudinary' || (env.cloudinary.enabled && strategy === 'cloudinary')) {
    if (env.cloudinary.cloudName) return new CloudinaryUploadStrategy();
    console.warn('⚠️  Cloudinary selected but credentials missing — falling back to local');
  }
  switch (strategy) {
    case 'memory': return new MemoryUploadStrategy();
    case 'cloudinary':
      return env.cloudinary.cloudName ? new CloudinaryUploadStrategy() : new DiskUploadStrategy();
    default: return new DiskUploadStrategy();
  }
}

module.exports = { createUploadStrategy };
