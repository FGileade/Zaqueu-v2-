// Save na nuvem para quem entrou com a conta. Visitante continua só no aparelho.
import { deleteDoc, doc, getDoc, getFirestore, serverTimestamp, setDoc } from 'firebase/firestore/lite';
import { onAuthStateChanged } from 'firebase/auth';
import { createDefaultProgress, loadProgress } from './game/levels';
import { mergeProgress } from './game/mergeProgress';
import type { SavedProgress } from './game/types';
import { app, auth } from './sso';

const PROGRESS_KEY = 'zaqueu_jerico_progress_v1';
const OWNER_KEY = 'zaqueu_progress_owner_v1';
const RESET_KEY = 'zaqueu_progress_reset_v1';

export type CloudStatus = 'local' | 'sincronizando' | 'nuvem' | 'erro';

const db = getFirestore(app);
let status: CloudStatus = 'local';
const listeners = new Set<() => void>();
let queue: Promise<void> = Promise.resolve();

export const getCloudStatus = () => status;
export function subscribeCloudStatus(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
function setStatus(next: CloudStatus) {
  status = next;
  listeners.forEach((listener) => listener());
}

const ref = (uid: string) => doc(db, 'jogadores', uid, 'jogos', 'zaqueu', 'slots', 'main');

async function sync() {
  const user = auth.currentUser;
  if (!user) return setStatus('local');
  setStatus('sincronizando');
  const snapshot = await getDoc(ref(user.uid));
  const saved = snapshot.exists() ? (snapshot.data().progress as SavedProgress) : null;
  // Daqui até gravar no aparelho não há espera: nada concluído nesse meio tempo se perde.
  const reset = localStorage.getItem(RESET_KEY) === user.uid;
  const cloud = reset ? null : saved;
  const owner = localStorage.getItem(OWNER_KEY);
  const local = loadProgress();
  // Aparelho compartilhado: o progresso de outra conta não se mistura com esta.
  const base = owner && owner !== user.uid ? createDefaultProgress() : local;
  const merged = cloud ? mergeProgress(base, cloud) : base;
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(merged));
  localStorage.setItem(OWNER_KEY, user.uid);
  window.dispatchEvent(new Event('zaqueu:progress'));
  if (Object.keys(merged.stages).length > 0) {
    await setDoc(ref(user.uid), { version: 1, savedAt: serverTimestamp(), progress: merged });
  } else if (reset && saved) {
    await deleteDoc(ref(user.uid));
  }
  if (reset) localStorage.removeItem(RESET_KEY);
  setStatus('nuvem');
}

function schedule() {
  queue = queue.then(sync).catch(() => setStatus('erro'));
}

export function initCloudSave() {
  onAuthStateChanged(auth, schedule);
  window.addEventListener('online', schedule);
  window.addEventListener('zaqueu:save', schedule);
  window.addEventListener('zaqueu:reset', () => {
    if (!auth.currentUser) return;
    localStorage.setItem(RESET_KEY, auth.currentUser.uid);
    schedule();
  });
}

/** Grava agora na nuvem (se houver conta) e espera terminar. */
export function flushCloudSave(): Promise<void> {
  schedule();
  return queue;
}
