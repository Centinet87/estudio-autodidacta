// PDFs loaded from the computer, kept in this browser's IndexedDB (localStorage is far too small for files).
(function (root) {
  const DB_NAME = 'estudio-pdfs';
  const STORE = 'files';
  const MAX_BYTES = 100 * 1024 * 1024;
  const MAX_NAME = 200;
  const PDF_MAGIC = '%PDF-';

  /** Why a file cannot be added, or null if it is a PDF we accept. head: its first bytes. */
  function checkPdf(name, size, head) {
    if (!size) return `«${name}» está vacío.`;
    if (size > MAX_BYTES) return `«${name}» es muy grande (máximo ${MAX_BYTES / 1048576} MB).`;
    if (String.fromCharCode(...head.slice(0, PDF_MAGIC.length)) !== PDF_MAGIC) return `«${name}» no es un PDF.`;
    return null;
  }

  /** File name without folders or control characters, at most MAX_NAME long. */
  function cleanName(raw) {
    const base = String(raw).split(/[\\/]/).pop().replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim();
    return (base || 'documento.pdf').slice(0, MAX_NAME);
  }

  let dbPromise = null;
  function db() {
    dbPromise = dbPromise || new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id' }).createIndex('subjectId', 'subjectId');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return dbPromise;
  }

  async function run(mode, work) {
    const tx = (await db()).transaction(STORE, mode);
    const result = work(tx.objectStore(STORE));
    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve(result ? result.result : undefined);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error('No se pudo guardar el PDF.'));
    });
  }

  /** Checks and stores one file for a subject. @returns {Promise<object>} the stored record */
  async function add(subjectId, file) {
    const name = cleanName(file.name);
    const head = [...new Uint8Array(await file.slice(0, PDF_MAGIC.length).arrayBuffer())];
    const problem = checkPdf(name, file.size, head);
    if (problem) throw new Error(problem);
    if (navigator.storage && navigator.storage.persist) await navigator.storage.persist();
    const record = { id: `pdf-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`, subjectId, name, size: file.size, addedAt: Date.now(), blob: file.slice(0, file.size, 'application/pdf') };
    await run('readwrite', store => store.add(record));
    return record;
  }

  const list = subjectId => run('readonly', store => store.index('subjectId').getAll(subjectId))
    .then(rows => [...rows].sort((a, b) => a.addedAt - b.addedAt));
  const remove = id => run('readwrite', store => store.delete(id));

  /** Deletes PDFs of subjects that no longer exist. */
  async function removeOrphans(subjectIds) {
    const keep = new Set(subjectIds);
    const all = await run('readonly', store => store.getAll());
    const orphans = all.filter(r => !keep.has(r.subjectId));
    if (orphans.length) await run('readwrite', store => orphans.forEach(r => store.delete(r.id)));
    return orphans.length;
  }

  const api = { MAX_BYTES, checkPdf, cleanName, add, list, remove, removeOrphans };
  root.Pdfs = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
