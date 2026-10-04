const test = require('node:test');
const assert = require('node:assert/strict');
const { istDayStart, parseCursor, encodeCursor } = require('../utils/integrationPaging');

test('IST day starts at 18:30 UTC on the preceding date', () => {
  assert.equal(istDayStart(new Date('2026-10-04T09:30:00.000Z')).toISOString(), '2026-10-03T18:30:00.000Z');
});

test('cursor round-trips the stable timestamp and object id tuple', () => {
  const doc = { _id: '507f1f77bcf86cd799439011', updatedAt: new Date('2026-10-04T09:30:00.000Z') };
  assert.deepEqual(parseCursor(encodeCursor(doc)), { id: doc._id, updatedAt: doc.updatedAt });
});

test('malformed and oversized cursors are rejected', () => {
  assert.equal(parseCursor('not-a-cursor'), null);
  assert.equal(parseCursor('a'.repeat(513)), null);
  assert.equal(parseCursor(Buffer.from(JSON.stringify({ id: 'nope', updatedAt: 'bad' })).toString('base64url')), null);
});
