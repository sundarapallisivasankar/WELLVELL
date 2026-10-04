const IntegrationSequence = require('../models/IntegrationSequence');
const IntegrationSyncEvent = require('../models/IntegrationSyncEvent');
const IntegrationSyncState = require('../models/IntegrationSyncState');

async function initializeIntegrationIndexes() {
  const models = [IntegrationSequence, IntegrationSyncEvent, IntegrationSyncState];
  for (const model of models) {
    try {
      await model.createCollection();
    } catch (error) {
      if (error.code !== 48) throw error; // NamespaceExists is safe on restarts.
    }

    if (model === IntegrationSyncEvent) {
      const [, ttlOptions] = model.schema.indexes().find(([key]) => key.occurredAt === 1);
      const indexes = await model.collection.listIndexes().toArray();
      const existing = indexes.find(({ key }) => key.occurredAt === 1 && Object.keys(key).length === 1);
      if (existing && existing.expireAfterSeconds !== ttlOptions.expireAfterSeconds) {
        // MongoDB 5.1+: change options in place without dropping the existing index.
        await model.db.db.command({
          collMod: model.collection.name,
          index: { name: existing.name, expireAfterSeconds: ttlOptions.expireAfterSeconds },
        });
        console.log('[integration-events] Updated occurredAt index to 90-day retention');
      }
    }

    await model.createIndexes();
  }
}

module.exports = initializeIntegrationIndexes;
