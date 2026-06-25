const express = require('express');
const postActions = require('../../modules/post/actions');
const { authMiddleware, asyncHandler } = require('../../shared/middleware/asyncHandler.middleware');

const router = express.Router();

router.get('/', asyncHandler(async (req, res) => {
  const data = await postActions.getPostsAction.run({ limit: req.query.limit });
  res.json({ success: true, data });
}));

router.get('/feed', authMiddleware, asyncHandler(async (req, res) => {
  const data = await postActions.getFriendsFeedAction.run({ limit: req.query.limit }, { user: req.user });
  res.json({ success: true, data });
}));

router.get('/:postId', asyncHandler(async (req, res) => {
  const data = await postActions.getPostByIdAction.run({ postId: req.params.postId });
  res.json({ success: true, data });
}));

router.post('/', authMiddleware, asyncHandler(async (req, res) => {
  const { content, images } = req.body;
  const data = await postActions.createPostAction.run({ content, images }, { user: req.user });
  res.status(201).json({ success: true, data });
}));

router.patch('/:postId', authMiddleware, asyncHandler(async (req, res) => {
  const data = await postActions.updatePostAction.run(
    { postId: req.params.postId, ...req.body },
    { user: req.user }
  );
  res.json({ success: true, data });
}));

router.post('/:postId/react', authMiddleware, asyncHandler(async (req, res) => {
  const data = await postActions.reactToPostAction.run(
    { postId: req.params.postId, reactionType: req.body.reactionType || 'like' },
    { user: req.user }
  );
  res.json({ success: true, data });
}));

router.delete('/:postId', authMiddleware, asyncHandler(async (req, res) => {
  const data = await postActions.deletePostAction.run({ postId: req.params.postId }, { user: req.user });
  res.json({ success: true, data });
}));

module.exports = router;
