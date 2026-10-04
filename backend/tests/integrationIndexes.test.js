const test = require('node:test');
const assert = require('node:assert/strict');
const initializeIntegrationIndexes = require('../config/integrationIndexes');
const IntegrationSequence = require('../models/IntegrationSequence');
const IntegrationSyncEvent = require('../models/IntegrationSyncEvent');
const IntegrationSyncState = require('../models/IntegrationSyncState');

const retention = 90 * 24 * 60 * 60;

function mockDatabase(t, indexes, { collectionError, migrationError } = {}) {
  const calls = [];
  for (const model of [IntegrationSequence, IntegrationSyncEvent, IntegrationSyncState]) {
    t.mock.method(model, 'createCollection', async () => {
      calls.push(`collection:${model.modelName}`);
      if (collectionError) throw collectionError;
    });
    t.mock.method(model, 'createIndexes', async () => calls.push(`indexes:${model.modelName}`));
  }
  t.mock.method(IntegrationSyncEvent.collection, 'listIndexes', () => ({ toArray: async () => indexes }));
  // No database connection or credentials are used in these regression tests.
  const previousDb = IntegrationSyncEvent.db.db;
  IntegrationSyncEvent.db.db = {
    command: async (command) => {
      calls.push(command);
      if (migrationError) throw migrationError;
    },
  };
  t.after(() => { IntegrationSyncEvent.db.db = previousDb; });
  return calls;
}

test('sync events declare one TTL index and disable automatic index creation', () => {
  const indexes = IntegrationSyncEvent.schema.indexes().filter(([key]) => key.occurredAt === 1);
  assert.equal(indexes.length, 1);
  assert.equal(indexes[0][1].expireAfterSeconds, retention);
  assert.equal(IntegrationSyncEvent.schema.options.autoIndex, false);
});

test('legacy non-TTL index is converted before creating schema indexes', async (t) => {
  const calls = mockDatabase(t, [{ name: 'occurredAt_1', key: { occurredAt: 1 } }]);
  await initializeIntegrationIndexes();
  const migration = calls.find((call) => typeof call === 'object');
  assert.deepEqual(migration, {
    collMod: IntegrationSyncEvent.collection.name,
    index: { name: 'occurredAt_1', expireAfterSeconds: retention },
  });
  assert.ok(calls.indexOf(migration) < calls.indexOf('indexes:IntegrationSyncEvent'));
  assert.ok(calls.includes('indexes:IntegrationSyncState'));
});

test('fresh collections and already migrated indexes need no conversion', async (t) => {
  for (const indexes of [[], [{ name: 'occurredAt_1', key: { occurredAt: 1 }, expireAfterSeconds: retention }]]) {
    await t.test(JSON.stringify(indexes), async (child) => {
      const calls = mockDatabase(child, indexes);
      await initializeIntegrationIndexes();
      assert.equal(calls.filter((call) => typeof call === 'object').length, 0);
      assert.ok(calls.includes('indexes:IntegrationSyncEvent'));
    });
  }
});

test('existing TTL with different retention is updated using its actual index name', async (t) => {
  const calls = mockDatabase(t, [{ name: 'event_retention', key: { occurredAt: 1 }, expireAfterSeconds: 3600 }]);
  await initializeIntegrationIndexes();
  assert.deepEqual(calls.find((call) => typeof call === 'object').index, {
    name: 'event_retention', expireAfterSeconds: retention,
  });
});

test('compound occurredAt indexes are not converted to TTL', async (t) => {
  const calls = mockDatabase(t, [{ name: 'compound', key: { occurredAt: 1, resource: 1 } }]);
  await initializeIntegrationIndexes();
  assert.equal(calls.filter((call) => typeof call === 'object').length, 0);
});

test('existing collections are accepted during restart', async (t) => {
  const calls = mockDatabase(t, [], { collectionError: Object.assign(new Error('exists'), { code: 48 }) });
  await initializeIntegrationIndexes();
  assert.ok(calls.includes('indexes:IntegrationSyncEvent'));
});

test('unexpected collection errors fail initialization', async (t) => {
  const error = Object.assign(new Error('unauthorized'), { code: 13 });
  const calls = mockDatabase(t, [], { collectionError: error });
  await assert.rejects(initializeIntegrationIndexes(), (received) => received === error);
  assert.equal(calls.filter((call) => String(call).startsWith('indexes:')).length, 0);
});

test('migration failure is propagated without creating the conflicting TTL index', async (t) => {
  const error = Object.assign(new Error('unauthorized'), { code: 13 });
  const calls = mockDatabase(t, [{ name: 'occurredAt_1', key: { occurredAt: 1 } }], { migrationError: error });
  await assert.rejects(initializeIntegrationIndexes(), (received) => received === error);
  assert.ok(!calls.includes('indexes:IntegrationSyncEvent'));
});
