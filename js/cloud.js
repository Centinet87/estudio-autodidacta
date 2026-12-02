// Google sign-in and sync of the whole study state with Firestore (users/{uid}); the merge rules are in sync.js.
// The web uses Firebase's popup; the Android app signs in natively (@capacitor-firebase/authentication) and hands the token over.
(function () {
  const PUSH_DELAY_MS = 3000;
  const MAX_STATE_CHARS = 900000; // Firestore documents top out at 1 MiB
  const BEFORE_PULL_KEY = 'estudio-app.antes-de-sincronizar';
  const QUIET_ERRORS = new Set(['auth/popup-closed-by-user', 'auth/cancelled-popup-request']);

  const Cloud = { available: false, user: null, status: 'off', error: null, lastSyncedAt: 0, onChange: null };
  let auth = null;
  let db = null;
  let stopListening = null;
  let pushTimer = null;

  const nativeAuth = () => (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()
    ? window.Capacitor.Plugins.FirebaseAuthentication : null);
  const userDoc = () => db.collection('users').doc(Cloud.user.uid);

  function notify(status, error = null) {
    Cloud.status = status;
    Cloud.error = error;
    Cloud.lastSyncedAt = Cloud.user ? Sync.readMeta(localStorage, Cloud.user.uid).lastSyncedAt : 0;
    if (Cloud.onChange) Cloud.onChange();
  }

  const fail = err => notify('error', err && err.message ? err.message : 'No pude sincronizar.');

  async function push() {
    pushTimer = null;
    if (!Cloud.user) return;
    const json = JSON.stringify(App.state);
    if (json.length > MAX_STATE_CHARS) { notify('error', 'Tus datos superan el límite de 1 MB de la nube. Borra materias que no uses.'); return; }
    const uid = Cloud.user.uid;
    const before = Sync.readMeta(localStorage, uid);
    const updatedAt = Date.now();
    // Written before the server answers so our own snapshot is not taken as someone else's change; undone on failure.
    Sync.writeMeta(localStorage, { ...before, lastSyncedAt: updatedAt });
    notify('saving');
    try {
      await userDoc().set({ state: json, updatedAt });
      notify('ok');
    } catch (err) {
      Sync.writeMeta(localStorage, before);
      fail(err);
    }
  }

  function pull(doc, meta) {
    const remote = Sync.parseRemote(doc, Store.validate);
    if (meta.localChangedAt > meta.lastSyncedAt) localStorage.setItem(BEFORE_PULL_KEY, JSON.stringify(App.state));
    Sync.writeMeta(localStorage, { uid: meta.uid, lastSyncedAt: remote.updatedAt, localChangedAt: remote.updatedAt });
    App.state = remote.state;
    Store.save(remote.state, localStorage);
    App.refreshFromOutside();
  }

  function onRemote(snap) {
    if (snap.metadata.hasPendingWrites) return;
    const doc = snap.exists ? snap.data() : null;
    const meta = Sync.readMeta(localStorage, Cloud.user.uid);
    const action = Sync.decide({ remoteAt: doc ? doc.updatedAt : null, ...meta });
    try {
      if (action === 'push') { push(); return; }
      if (action === 'pull') pull(doc, meta);
      notify('ok');
    } catch (err) {
      fail(err);
    }
  }

  function onUser(user) {
    if (stopListening) stopListening();
    stopListening = null;
    Cloud.user = user;
    if (!user) { notify('off'); return; }
    notify('syncing');
    stopListening = userDoc().onSnapshot(onRemote, fail);
  }

  /** Called on every saved change; uploads a few seconds later so a burst of clicks is one write. */
  Cloud.changed = () => {
    Sync.touch(localStorage, Date.now());
    if (!Cloud.user) return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(push, PUSH_DELAY_MS);
  };

  Cloud.signIn = async () => {
    try {
      const native = nativeAuth();
      if (!native) { await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()); return; }
      const result = await native.signInWithGoogle({ skipNativeAuth: true });
      const token = result && result.credential && result.credential.idToken;
      if (!token) throw new Error('Google no devolvió tu sesión. Intenta de nuevo.');
      await auth.signInWithCredential(firebase.auth.GoogleAuthProvider.credential(token));
    } catch (err) {
      if (!QUIET_ERRORS.has(err.code)) throw new Error(`No pude iniciar sesión: ${err.message}`);
    }
  };

  Cloud.signOut = async () => {
    if (pushTimer) { clearTimeout(pushTimer); await push(); }
    const native = nativeAuth();
    if (native) await native.signOut();
    await auth.signOut();
  };

  Cloud.syncNow = () => { clearTimeout(pushTimer); return push(); };

  Cloud.start = () => {
    // No SDK (opened as a file) or no js/firebase-config.js (a fresh clone): the app keeps working offline only.
    if (!window.firebase || !window.FIREBASE_CONFIG) return;
    firebase.initializeApp(window.FIREBASE_CONFIG);
    auth = firebase.auth();
    db = firebase.firestore();
    Cloud.available = true;
    auth.onAuthStateChanged(onUser);
    document.addEventListener('visibilitychange', () => { if (document.hidden && pushTimer) Cloud.syncNow(); });
  };

  window.Cloud = Cloud;
})();
