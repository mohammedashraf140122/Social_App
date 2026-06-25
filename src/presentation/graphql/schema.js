const typeDefs = `#graphql
  enum ReactionType {
    like
    love
    haha
    wow
    sad
    angry
  }

  type Reaction {
    user: User!
    type: ReactionType!
  }

  type User {
    _id: ID!
    username: String!
    displayName: String
    profilePic: String
  }

  type Comment {
    _id: ID!
    author: User!
    content: String!
    parentComment: Comment
    reactions: [Reaction]
    createdAt: String
  }

  type DeleteResponse {
    success: Boolean!
    message: String!
  }

  type Query {
    getComments(postId: ID!): [Comment]
  }

  type Mutation {
    addComment(postId: ID!, content: String!): Comment
    addReply(postId: ID!, content: String!, parentCommentId: ID!): Comment
    updateComment(commentId: ID!, content: String!): Comment
    reactToComment(commentId: ID!, reactionType: ReactionType): Comment
    deleteComment(commentId: ID!): DeleteResponse
  }
`;

module.exports = typeDefs;
