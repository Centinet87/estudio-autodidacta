const test = require('node:test');
const assert = require('node:assert/strict');
const Sync = require('../js/sync.js');

test('decide pushes when the account has no saved state yet', () => {
  assert.equal(Sync.decide({ remoteAt: null, lastSyncedAt: 0, localChangedAt: 0 }), 'push');
});

test('decide does nothing when both sides match the last sync', () => {
  assert.equal(Sync.decide({ remoteAt: 100, lastSyncedAt: 100, localChangedAt: 90 }), 'none');
});

test('decide pushes local changes made after the last sync', () => {
  assert.equal(Sync.decide({ remoteAt: 100, lastSyncedAt: 100, localChangedAt: 150 }), 'push');
});

test('decide pulls newer account data when this device has no pending changes', () => {
  assert.equal(Sync.decide({ remoteAt: 200, lastSyncedAt: 100, localChangedAt: 90 }), 'pull');
});

test('decide pulls on the first sign-in of a device even if it has local changes', () => {
  assert.equal(Sync.decide({ remoteAt: 200, lastSyncedAt: 0, localChangedAt: 999 }), 'pull');
});

test('decide keeps the newer side when both changed since the last sync', () => {
  assert.equal(Sync.decide({ remoteAt: 200, lastSyncedAt: 100, localChangedAt: 300 }), 'push');
  assert.equal(Sync.decide({ remoteAt: 300, lastSyncedAt: 100, localChangedAt: 200 }), 'pull');
});

test('readMeta starts from zero for another account or broken data', () => {
  const store = { 'estudio-app.sync': JSON.stringify({ uid: 'a', lastSyncedAt: 5, localChangedAt: 7 }) };
  const storage = { getItem: k => store[k] ?? null };
  assert.deepEqual(Sync.readMeta(storage, 'a'), { uid: 'a', lastSyncedAt: 5, localChangedAt: 7 });
  assert.deepEqual(Sync.readMeta(storage, 'b'), { uid: 'b', lastSyncedAt: 0, localChangedAt: 7 });
  store['estudio-app.sync'] = '{roto';
  assert.deepEqual(Sync.readMeta(storage, 'a'), { uid: 'a', lastSyncedAt: 0, localChangedAt: 0 });
});

test('touch records a local change and keeps the account and last sync', () => {
  const store = { 'estudio-app.sync': JSON.stringify({ uid: 'a', lastSyncedAt: 5, localChangedAt: 7 }) };
  const storage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
  Sync.touch(storage, 50);
  assert.deepEqual(JSON.parse(store['estudio-app.sync']), { uid: 'a', lastSyncedAt: 5, localChangedAt: 50 });
});

test('parseRemote validates the stored state and rejects junk', () => {
  const ok = Sync.parseRemote({ state: JSON.stringify({ subjects: [] }), updatedAt: 10 }, raw => ({ clean: raw }));
  assert.deepEqual(ok, { state: { clean: { subjects: [] } }, updatedAt: 10 });
  assert.throws(() => Sync.parseRemote({ state: 42, updatedAt: 10 }, x => x), /formato/);
  assert.throws(() => Sync.parseRemote({ state: '{}', updatedAt: 'x' }, x => x), /formato/);
});
