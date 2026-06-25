const express = require('express');
const commentActions = require('../../modules/comment/actions');
const { asyncHandler } = require('../../shared/middleware/asyncHandler.middleware');

const router = express.Router({ mergeParams: true });

router.get('/', asyncHandler(async (req, res) => {
  const data = await commentActions.getCommentsAction.run({ postId: req.params.postId });
  res.json({ success: true, data });
}));

module.exports = router;
