// Data layer. Firebase normally; an in-memory copy when window.__DEMO is set (used for previews and tests).
import { firebaseConfig, OWNER_UID } from './config.js';
export const COLS = ['people', 'entries', 'rounds', 'config'];

export async function openStore({ onData, onOwner, onError }) {
  if (window.__DEMO) {
    const db = structuredClone(window.__DEMO);
    const push = () => COLS.forEach((c) => onData(c, Object.entries(db[c] || {}).map(([id, d]) => ({ ...d, id }))));
    onOwner(!location.search.includes('viewer')); push();
    return {
      demo: true,
      commit: async (ops) => { ops.forEach(({ col, id, data }) => { db[col] ||= {}; if (data) db[col][id] = data; else delete db[col][id]; }); push(); },
      signIn: async () => onOwner(true), signOut: async () => onOwner(false), reset: async () => {}
    };
  }
  if (Object.values(firebaseConfig).includes('PASTE_HERE')) { onError('setup'); return null; }
  const f = await import('../vendor/firebase-13.4.0.js');
  const app = f.initializeApp(firebaseConfig);
  const auth = f.getAuth(app);
  const db = f.initializeFirestore(app, { localCache: f.persistentLocalCache({ tabManager: f.persistentMultipleTabManager() }) });
  f.onAuthStateChanged(auth, (u) => onOwner(!!u && u.uid === OWNER_UID));
  COLS.forEach((c) => f.onSnapshot(f.collection(db, c), { includeMetadataChanges: true },
    (s) => { if (s.metadata.fromCache && s.empty) return; onData(c, s.docs.map((d) => ({ ...d.data(), id: d.id }))); },
    (e) => { console.error(c, e); onError('read'); }));
  return {
    commit: (ops) => { const b = f.writeBatch(db); ops.forEach(({ col, id, data }) => { const r = f.doc(db, col, id); if (data) b.set(r, data); else b.delete(r); }); return b.commit(); },
    signIn: async (email, pw) => {
      const c = await f.signInWithEmailAndPassword(auth, email, pw);
      if (c.user.uid !== OWNER_UID) { await f.signOut(auth); throw new Error('not-owner'); }
    },
    signOut: () => f.signOut(auth),
    reset: (email) => f.sendPasswordResetEmail(auth, email)
  };
}
