const { toggleReaction, REACTION_TYPES } = require('../src/shared/utils/reactions.util');

describe('reactions.util', () => {
  let mockDoc;
  const userId = '507f1f77bcf86cd799439011';

  beforeEach(() => {
    mockDoc = { reactions: [] };
  });

  test('adds reaction', () => {
    const result = toggleReaction(mockDoc, userId, 'love');
    expect(result.action).toBe('added');
    expect(mockDoc.reactions).toHaveLength(1);
  });

  test('removes same reaction', () => {
    toggleReaction(mockDoc, userId, 'love');
    const result = toggleReaction(mockDoc, userId, 'love');
    expect(result.action).toBe('removed');
    expect(mockDoc.reactions).toHaveLength(0);
  });

  test('changes reaction type', () => {
    toggleReaction(mockDoc, userId, 'like');
    const result = toggleReaction(mockDoc, userId, 'haha');
    expect(result.action).toBe('changed');
    expect(mockDoc.reactions[0].type).toBe('haha');
  });

  test('has all facebook reaction types', () => {
    expect(REACTION_TYPES).toEqual(['like', 'love', 'haha', 'wow', 'sad', 'angry']);
  });
});
