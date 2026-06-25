require('dotenv').config();

function envBool(key, defaultValue = false) {
  const val = process.env[key];
  if (val === undefined) return defaultValue;
  return val === 'true' || val === '1';
}

module.exports = {
  port: parseInt(process.env.PORT, 10) || 4000,
  nodeEnv: process.env.NODE_ENV || 'development',

  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/social-app',

  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-me',
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || process.env.JWT_ACCESS_EXPIRES_IN || '15m',

  requireEmailVerified: envBool('REQUIRE_EMAIL_VERIFIED', true),

  uploadStrategy: process.env.UPLOAD_STRATEGY || 'local',
  uploadDir: process.env.UPLOAD_DIR || 'uploads',

  cloudinary: {
    enabled: envBool('CLOUDINARY_ENABLED'),
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },

  firebase: {
    enabled: envBool('FIREBASE_ENABLED'),
    projectId: process.env.FIREBASE_PROJECT_ID || '',
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL || '',
    privateKey: (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
    databaseURL: process.env.FIREBASE_DATABASE_URL || '',
  },

  corsOrigin: process.env.CORS_ORIGIN || '*',

  email: {
    enabled: envBool('EMAIL_ENABLED'),
    host: process.env.EMAIL_HOST || '',
    port: parseInt(process.env.EMAIL_PORT, 10) || 587,
    secure: envBool('EMAIL_SECURE'),
    user: process.env.EMAIL_USER || '',
    pass: process.env.EMAIL_PASS || '',
    from: process.env.EMAIL_FROM || 'Social App <noreply@socialapp.com>',
  },

  appUrl: process.env.APP_URL || 'http://localhost:4000',

  otpExpiryMinutes: parseInt(process.env.OTP_EXPIRY_MINUTES, 10) || 60,

  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000,
    max: parseInt(process.env.RATE_LIMIT_MAX, 10) || 100,
  },

  otpRateLimit: {
    windowMs: parseInt(process.env.OTP_RATE_LIMIT_WINDOW_MS, 10) || 60 * 60 * 1000,
    max: parseInt(process.env.OTP_RATE_LIMIT_MAX, 10) || 3,
  },
};
