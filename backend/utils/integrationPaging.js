function istDayStart(now = new Date()) {
  const day = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(now);
  return new Date(`${day}T00:00:00+05:30`);
}

function parseCursor(value) {
  if (!value || typeof value !== 'string' || value.length > 512) return null;
  try {
    const cursor = JSON.parse(Buffer.from(value, 'base64url').toString('utf8'));
    if (!cursor || !/^[a-f\d]{24}$/i.test(cursor.id) || !Number.isFinite(Date.parse(cursor.updatedAt))) return null;
    return { id: cursor.id, updatedAt: new Date(cursor.updatedAt) };
  } catch {
    return null;
  }
}

const encodeCursor = (doc) => Buffer.from(JSON.stringify({ id: String(doc._id), updatedAt: doc.updatedAt.toISOString() })).toString('base64url');

module.exports = { istDayStart, parseCursor, encodeCursor };
