const test = require('node:test');
const assert = require('node:assert/strict');
const { validateSession } = require('./server');

test('rejects incomplete study sessions', () => {
  assert.equal(validateSession({ topic: 'A', minutes: 30, confidence: 4 }).error, 'Topic must be at least 2 characters.');
});

test('accepts a valid study session and normalizes text', () => {
  const result = validateSession({ topic: '  SQL joins  ', minutes: '45', confidence: '5', notes: '  Review examples  ', studied_at: '2026-08-21' });
  assert.deepEqual(result.value, { topic: 'SQL joins', minutes: 45, confidence: 5, notes: 'Review examples', studied_at: '2026-08-21' });
});
