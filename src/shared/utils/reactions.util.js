const REACTION_TYPES = ['like', 'love', 'haha', 'wow', 'sad', 'angry'];

function toggleReaction(doc, userId, reactionType = 'like') {
  if (!REACTION_TYPES.includes(reactionType)) {
    throw new Error(`Invalid reaction type. Allowed: ${REACTION_TYPES.join(', ')}`);
  }
  const idx = doc.reactions.findIndex((r) => r.user.toString() === userId.toString());
  if (idx === -1) {
    doc.reactions.push({ user: userId, type: reactionType });
    return { action: 'added', type: reactionType };
  }
  if (doc.reactions[idx].type === reactionType) {
    doc.reactions.splice(idx, 1);
    return { action: 'removed', type: reactionType };
  }
  doc.reactions[idx].type = reactionType;
  return { action: 'changed', type: reactionType };
}

module.exports = { REACTION_TYPES, toggleReaction };
