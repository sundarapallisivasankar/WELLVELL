const crypto = require('crypto');
const mongoose = require('mongoose');
const Application = require('../models/Application');
const ContactRequest = require('../models/ContactRequest');
const IntegrationSequence = require('../models/IntegrationSequence');
const IntegrationSyncEvent = require('../models/IntegrationSyncEvent');
const IntegrationSyncState = require('../models/IntegrationSyncState');
const Job = require('../models/Job');
const Notification = require('../models/Notification');
const Project = require('../models/Project');
const QuoteRequest = require('../models/QuoteRequest');

const collectionResources = new Map([
  [Project.collection.name, 'portfolioProject'],
  [QuoteRequest.collection.name, 'quote'],
  [ContactRequest.collection.name, 'contact'],
  [Job.collection.name, 'job'],
  [Application.collection.name, 'application'],
  [Notification.collection.name, 'notification'],
]);
const stateId = 'wellvell-igris-change-stream';
let stopping = false;
let activeStream;

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function describeChange(change) {
  const operation = change.operationType;
  const updates = change.updateDescription?.updatedFields || {};
  const changedFields = Object.keys(updates)
    .concat(change.updateDescription?.removedFields || [])
    .map((field) => field.split('.')[0])
    .filter((field, index, all) => all.indexOf(field) === index)
    .filter((field) => !['password', 'otp', 'token', 'secret', 'email', 'phone', 'message', 'hrNotes', 'evaluation', 'answers'].includes(field))
    .slice(0, 30);
  const action = operation === 'insert' ? 'created'
    : operation === 'delete' ? 'deleted'
      : Object.hasOwn(updates, 'status') ? 'status_changed' : 'updated';
  const eventId = crypto.createHash('sha256').update(JSON.stringify(change._id)).digest('hex');
  return {
    eventId,
    resource: collectionResources.get(change.ns.coll),
    resourceId: String(change.documentKey._id),
    action,
    changedFields,
    occurredAt: change.clusterTime ? new Date(change.clusterTime.getHighBits() * 1000) : new Date(),
    resumeToken: change._id,
  };
}

async function persistChange(change) {
  const event = describeChange(change);
  await mongoose.connection.transaction(async (session) => {
    const sequence = await IntegrationSequence.findOneAndUpdate(
      { _id: 'igris-sync-events' },
      { $inc: { value: 1 } },
      { new: true, upsert: true, setDefaultsOnInsert: true, session },
    );
    await IntegrationSyncEvent.create([{
      sequence: sequence.value,
      eventId: event.eventId,
      resource: event.resource,
      resourceId: event.resourceId,
      action: event.action,
      changedFields: event.changedFields,
      occurredAt: event.occurredAt,
      schemaVersion: 1,
    }], { session });
    await IntegrationSyncState.findOneAndUpdate(
      { _id: stateId },
      { $set: { resumeToken: event.resumeToken, lastSequence: sequence.value } },
      { new: true, upsert: true, setDefaultsOnInsert: true, session },
    );
  });
}

async function persistHistoryGap() {
  await mongoose.connection.transaction(async (session) => {
    const sequence = await IntegrationSequence.findOneAndUpdate(
      { _id: 'igris-sync-events' }, { $inc: { value: 1 } },
      { new: true, upsert: true, setDefaultsOnInsert: true, session },
    );
    await IntegrationSyncEvent.create([{
      sequence: sequence.value,
      eventId: crypto.randomUUID(),
      resource: 'system',
      resourceId: 'all',
      action: 'resync_required',
      changedFields: [],
      occurredAt: new Date(),
      schemaVersion: 1,
    }], { session });
    await IntegrationSyncState.deleteOne({ _id: stateId }, { session });
  });
}

async function consume() {
  while (!stopping) {
    try {
      const checkpoint = await IntegrationSyncState.findById(stateId).lean();
      const options = { fullDocument: 'updateLookup', maxAwaitTimeMS: 1000 };
      if (checkpoint?.resumeToken) options.resumeAfter = checkpoint.resumeToken;
      activeStream = mongoose.connection.watch([
        { $match: { 'ns.coll': { $in: [...collectionResources.keys()] } } },
      ], options);
      for await (const change of activeStream) {
        if (stopping) break;
        await persistChange(change);
      }
    } catch (error) {
      if (!stopping && (error.code === 286 || error.codeName === 'ChangeStreamHistoryLost')) {
        try {
          await persistHistoryGap();
          console.error('[integration-events] change history expired; emitted resync_required and will resume from now');
        } catch (gapError) {
          console.error('[integration-events] could not record history gap', { code: gapError.code || 'unknown' });
        }
      } else if (!stopping) {
        console.error('[integration-events] stream unavailable; retrying', { code: error.code || 'unknown', message: error.message });
      }
      await pause(5000);
    } finally {
      if (activeStream) {
        await activeStream.close().catch(() => {});
        activeStream = null;
      }
    }
  }
}

async function startIntegrationChangeStream() {
  const models = [IntegrationSequence, IntegrationSyncEvent, IntegrationSyncState];
  await Promise.all(models.map(async (model) => {
    try { await model.createCollection(); }
    catch (error) { if (error.code !== 48) throw error; }
    await model.createIndexes();
  }));
  stopping = false;
  void consume();
  return async () => {
    stopping = true;
    await activeStream?.close().catch(() => {});
  };
}

module.exports = { startIntegrationChangeStream };
