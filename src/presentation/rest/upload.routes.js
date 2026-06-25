const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const env = require('../../config/env');
const { authMiddleware, asyncHandler } = require('../../shared/middleware/asyncHandler.middleware');
const fileActions = require('../../modules/file/actions');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    const dir = path.join(process.cwd(), env.uploadDir, 'temp');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});

const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

router.post(
  '/profile-pic',
  authMiddleware,
  upload.single('file'),
  asyncHandler(async (req, res) => {
    if (!req.file) return res.status(400).json({ success: false, error: 'No file uploaded' });
    const data = await fileActions.uploadProfilePicAction.run({ file: req.file }, { user: req.user });
    res.json({ success: true, data });
  })
);

router.delete(
  '/profile-pic',
  authMiddleware,
  asyncHandler(async (req, res) => {
    const data = await fileActions.deleteProfilePicAction.run({}, { user: req.user });
    res.json({ success: true, data });
  })
);

router.get(
  '/files',
  authMiddleware,
  asyncHandler(async (req, res) => {
    const data = await fileActions.getUploadedFilesAction.run({}, { user: req.user });
    res.json({ success: true, data });
  })
);

router.get(
  '/files/:fileId/presigned',
  authMiddleware,
  asyncHandler(async (req, res) => {
    const data = await fileActions.getPresignedUrlAction.run({ fileId: req.params.fileId }, { user: req.user });
    res.json({ success: true, data });
  })
);

router.post(
  '/post-images',
  authMiddleware,
  upload.array('files', 10),
  asyncHandler(async (req, res) => {
    if (!req.files?.length) return res.status(400).json({ success: false, error: 'No files uploaded' });
    const data = await fileActions.uploadPostImagesAction.run({ files: req.files }, { user: req.user });
    res.json({ success: true, data });
  })
);

module.exports = router;
