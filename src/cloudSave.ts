// Save só com login: o progresso fica na conta (Firestore) e na memória enquanto o jogo está aberto.
// Convidado joga sem salvar. Nada de progresso é guardado no navegador.
import { deleteDoc, doc, getDoc, getFirestore, serverTimestamp, setDoc } from 'firebase/firestore/lite';
import { onAuthStateChanged } from 'firebase/auth';
import { createDefaultProgress, loadProgress } from './game/levels';
import { mergeProgress } from './game/mergeProgress';
import type { SavedProgress } from './game/types';
import {
  clearLegacyProgress,
  DEVICE_SAVE_POLICY,
  takeLegacyProgress,
  writeProgressRaw,
} from './progressStore';
import { app, auth } from './sso';

export type CloudStatus = 'convidado' | 'sincronizando' | 'nuvem' | 'erro';

const db = getFirestore(app);
let status: CloudStatus = 'convidado';
const listeners = new Set<() => void>();
let queue: Promise<void> = Promise.resolve();
let loadedFor: string | null = null;
let dirty = false;
let resetPending = false;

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
const hasProgress = (p: SavedProgress) => Object.keys(p.stages).length > 0;

function parseLegacy(raw: string | null): SavedProgress | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return { highestUnlocked: Math.max(1, Math.min(12, parsed.highestUnlocked ?? 12)), stages: parsed.stages ?? {} };
  } catch {
    return null;
  }
}

/** Primeiro acesso da conta nesta aba: traz o progresso da nuvem (e o do aparelho, se for levar). */
async function load(uid: string) {
  setStatus('sincronizando');
  const snapshot = await getDoc(ref(uid));
  if (auth.currentUser?.uid !== uid) return;
  const cloud = snapshot.exists() ? (snapshot.data().progress as SavedProgress) : null;
  const legacy = DEVICE_SAVE_POLICY === 'levar' ? parseLegacy(takeLegacyProgress(uid)) : null;
  // O que já foi jogado nesta aba antes da nuvem responder também conta.
  let merged = loadProgress();
  if (cloud) merged = mergeProgress(merged, cloud);
  if (legacy) merged = mergeProgress(merged, legacy);
  writeProgressRaw(JSON.stringify(merged));
  loadedFor = uid;
  window.dispatchEvent(new Event('zaqueu:progress'));
  if (hasProgress(merged) && (legacy || dirty || !cloud)) dirty = true;
  if (dirty) await upload(uid);
  clearLegacyProgress(uid);
}

async function upload(uid: string) {
  const progress = loadProgress();
  dirty = false;
  if (hasProgress(progress)) {
    await setDoc(ref(uid), { version: 1, savedAt: serverTimestamp(), progress });
  }
}

async function sync() {
  const user = auth.currentUser;
  if (!user) {
    loadedFor = null;
    dirty = false;
    resetPending = false;
    writeProgressRaw(null);
    window.dispatchEvent(new Event('zaqueu:progress'));
    if (DEVICE_SAVE_POLICY === 'descartar') clearLegacyProgress(null);
    return setStatus('convidado');
  }
  if (resetPending) {
    resetPending = false;
    await deleteDoc(ref(user.uid));
  }
  if (loadedFor !== user.uid) await load(user.uid);
  else if (dirty) {
    setStatus('sincronizando');
    await upload(user.uid);
  }
  setStatus('nuvem');
}

function schedule() {
  queue = queue.then(sync).catch(() => {
    if (auth.currentUser) dirty = true;
    setStatus('erro');
  });
}

export function initCloudSave() {
  if (DEVICE_SAVE_POLICY === 'descartar') clearLegacyProgress(null);
  onAuthStateChanged(auth, schedule);
  window.addEventListener('online', schedule);
  window.addEventListener('zaqueu:save', () => {
    if (!auth.currentUser) return;
    dirty = true;
    schedule();
  });
  window.addEventListener('zaqueu:reset', () => {
    if (!auth.currentUser) return;
    resetPending = true;
    dirty = false;
    schedule();
  });
}

/** Grava agora na nuvem (se houver conta) e espera terminar. */
export function flushCloudSave(): Promise<void> {
  schedule();
  return queue;
}
