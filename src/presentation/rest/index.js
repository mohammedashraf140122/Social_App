const express = require('express');
const authRoutes = require('./auth.routes');
const usersRoutes = require('./users.routes');
const postsRoutes = require('./posts.routes');
const commentsRoutes = require('./comments.routes');
const friendsRoutes = require('./friends.routes');
const groupsRoutes = require('./groups.routes');
const chatsRoutes = require('./chats.routes');
const notificationsRoutes = require('./notifications.routes');
const uploadRoutes = require('./upload.routes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/users', usersRoutes);
router.use('/posts', postsRoutes);
router.use('/posts/:postId/comments', commentsRoutes);
router.use('/friends', friendsRoutes);
router.use('/groups', groupsRoutes);
router.use('/chats', chatsRoutes);
router.use('/notifications', notificationsRoutes);
router.use('/upload', uploadRoutes);

module.exports = router;
