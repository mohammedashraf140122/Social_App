const { requireAuth } = require('../../shared/middleware/auth.middleware');
const commentActions = require('../../modules/comment/actions');

const withAuth = (fn, ctx) => {
  requireAuth(ctx.user);
  return fn(ctx);
};

module.exports = {
  Query: {
    getComments: (_, { postId }) => commentActions.getCommentsAction.run({ postId }),
  },
  Mutation: {
    addComment: (_, { postId, content }, ctx) =>
      withAuth((c) => commentActions.addCommentAction.run({ postId, content }, c), ctx),
    addReply: (_, { postId, content, parentCommentId }, ctx) =>
      withAuth((c) => commentActions.addReplyAction.run({ postId, content, parentCommentId }, c), ctx),
    updateComment: (_, { commentId, content }, ctx) =>
      withAuth((c) => commentActions.updateCommentAction.run({ commentId, content }, c), ctx),
    reactToComment: (_, { commentId, reactionType }, ctx) =>
      withAuth((c) => commentActions.reactToCommentAction.run({ commentId, reactionType }, c), ctx),
    deleteComment: (_, { commentId }, ctx) =>
      withAuth((c) => commentActions.deleteCommentAction.run({ commentId }, c), ctx),
  },
};
