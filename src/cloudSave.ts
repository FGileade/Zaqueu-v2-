// Save só com login: o progresso fica na conta (Firestore) e na memória enquanto o jogo está aberto.
// Convidado joga sem salvar. Nada de progresso é guardado no navegador.
// Três slots: jogadores/{uid}/jogos/zaqueu/slots/{main|2|3}. 'main' é o slot 1, o mesmo documento de antes dos 3 slots.
// O jogo continua no slot salvo por último.
import { deleteDoc, doc, getDoc, getFirestore, serverTimestamp, setDoc } from 'firebase/firestore/lite';
import { onAuthStateChanged } from 'firebase/auth';
import { createDefaultProgress, loadProgress } from './game/levels';
import { mergeProgress } from './game/mergeProgress';
import type { SavedProgress } from './game/types';
import type { Slot, SlotId } from './gileade';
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
let active: SlotId = 'main';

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

const SLOTS: SlotId[] = ['main', '2', '3'];
const ref = (uid: string, slot: SlotId) => doc(db, 'jogadores', uid, 'jogos', 'zaqueu', 'slots', slot);
type Saved = { progress: SavedProgress; at: number };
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

async function readSlot(uid: string, slot: SlotId): Promise<Saved | null> {
  const snapshot = await getDoc(ref(uid, slot));
  if (!snapshot.exists()) return null;
  const { progress, savedAt } = snapshot.data();
  return { progress: progress as SavedProgress, at: savedAt?.toMillis?.() ?? 0 };
}
const readSlots = (uid: string) => Promise.all(SLOTS.map((slot) => readSlot(uid, slot)));

/** Primeiro acesso da conta nesta aba: traz o slot salvo por último (e o progresso do aparelho, se for levar). */
async function load(uid: string) {
  setStatus('sincronizando');
  const slots = await readSlots(uid);
  if (auth.currentUser?.uid !== uid) return;
  const newest = slots.reduce<Saved | null>((a, b) => (!b ? a : !a || b.at > a.at ? b : a), null);
  active = SLOTS[Math.max(0, slots.indexOf(newest))];
  const cloud = newest?.progress ?? null;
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
    await setDoc(ref(uid, active), { version: 1, savedAt: serverTimestamp(), progress });
  }
}

async function sync() {
  const user = auth.currentUser;
  if (!user) {
    loadedFor = null;
    dirty = false;
    resetPending = false;
    active = 'main';
    writeProgressRaw(null);
    window.dispatchEvent(new Event('zaqueu:progress'));
    if (DEVICE_SAVE_POLICY === 'descartar') clearLegacyProgress(null);
    return setStatus('convidado');
  }
  if (resetPending) {
    await deleteDoc(ref(user.uid, active)); // só o slot em uso; os outros ficam
    resetPending = false;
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

export const activeSlot = (): SlotId => active;

function signedUid(): string {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('sem conta');
  return uid;
}

function describe(progress: SavedProgress): string {
  const cleared = Object.values(progress.stages).filter((stage) => stage.cleared).length;
  return `${cleared} de 12 fases concluídas`;
}

/** Os 3 slots da conta, para as telas de salvar e carregar. */
export async function listSlots(): Promise<Slot[]> {
  const slots = await readSlots(signedUid());
  return slots.map((saved, i) => ({
    id: SLOTS[i],
    resumo: saved ? describe(saved.progress) : null,
    quando: saved?.at || null,
  }));
}

function enqueue(task: () => Promise<void>): Promise<void> {
  const running = queue.then(task).then(() => setStatus('nuvem'));
  queue = running.catch(() => setStatus('erro'));
  return running;
}

/** Grava o progresso atual no slot escolhido, que passa a ser o slot em uso. Rejeita se a conta não confirmou. */
export const saveToSlot = (slot: SlotId): Promise<void> =>
  enqueue(async () => {
    const uid = signedUid();
    // O progresso da conta precisa ter chegado antes, para não gravar por cima dele.
    if (loadedFor !== uid) await load(uid);
    if (resetPending) {
      await deleteDoc(ref(uid, active));
      resetPending = false;
    }
    setStatus('sincronizando');
    await setDoc(ref(uid, slot), { version: 1, savedAt: serverTimestamp(), progress: loadProgress() });
    active = slot;
    dirty = false;
  });

/** Troca o progresso atual pelo do slot escolhido. */
export const loadSlot = (slot: SlotId): Promise<void> =>
  enqueue(async () => {
    const uid = signedUid();
    if (loadedFor !== uid) await load(uid);
    if (dirty) await upload(uid);
    const saved = await readSlot(uid, slot);
    if (!saved) throw new Error('slot vazio');
    active = slot;
    writeProgressRaw(JSON.stringify(saved.progress));
    window.dispatchEvent(new Event('zaqueu:progress'));
  });
