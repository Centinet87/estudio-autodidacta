// Pure rules for syncing the study state with the user's Firestore document (cloud.js does the network part).
(function (root) {
  const META_KEY = 'estudio-app.sync';

  /**
   * What to do with the account copy. Times are ms; lastSyncedAt = updatedAt of the copy this device last wrote or read.
   * A device's first sign-in always takes the account copy, so a fresh install never overwrites real progress.
   * @returns {'push'|'pull'|'none'}
   */
  function decide({ remoteAt, lastSyncedAt, localChangedAt }) {
    if (remoteAt == null) return 'push';
    const isLocalDirty = localChangedAt > lastSyncedAt;
    if (remoteAt <= lastSyncedAt) return isLocalDirty ? 'push' : 'none';
    if (!lastSyncedAt || !isLocalDirty) return 'pull';
    return localChangedAt > remoteAt ? 'push' : 'pull';
  }

  const toTime = v => (Number.isFinite(v) && v > 0 ? v : 0);

  /** Sync bookkeeping of this device; another account starts as never synced. */
  function readMeta(storage, uid) {
    const meta = rawMeta(storage);
    return { uid, lastSyncedAt: meta.uid === uid ? toTime(meta.lastSyncedAt) : 0, localChangedAt: toTime(meta.localChangedAt) };
  }

  function rawMeta(storage) {
    try { return JSON.parse(storage.getItem(META_KEY) || '{}') || {}; } catch (err) { return {}; }
  }

  function writeMeta(storage, meta) { storage.setItem(META_KEY, JSON.stringify(meta)); }

  /** Marks that this device changed its data at `now`, signed in or not. */
  function touch(storage, now) {
    const meta = rawMeta(storage);
    writeMeta(storage, { uid: meta.uid || null, lastSyncedAt: toTime(meta.lastSyncedAt), localChangedAt: now });
  }

  /** The Firestore document is untrusted input: its state goes through the same validation as a backup file. */
  function parseRemote(doc, validate) {
    if (!doc || typeof doc.state !== 'string' || !Number.isInteger(doc.updatedAt)) throw new Error('La copia de tu cuenta no tiene el formato esperado.');
    return { state: validate(JSON.parse(doc.state)), updatedAt: doc.updatedAt };
  }

  const api = { META_KEY, decide, readMeta, writeMeta, touch, parseRemote };
  root.Sync = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
