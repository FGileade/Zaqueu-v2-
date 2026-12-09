import { useCallback, useEffect, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';

export type UpdateStatus =
  | 'idle'
  | 'checking'
  | 'up_to_date'
  | 'found'
  | 'downloading'
  | 'updating_files'
  | 'updating_cache'
  | 'applying'
  | 'restarting'
  | 'updated'
  | 'error';

export interface UpdaterSnapshot {
  status: UpdateStatus;
  message: string | null;
  justUpdated: boolean;
}

const UPDATED_SESSION_KEY = 'zaqueu_pwa_just_updated_v1';

let initialized = false;
let swUpdateFn: ((reloadPage?: boolean) => Promise<void>) | null = null;
let swRegistration: ServiceWorkerRegistration | null = null;
let pendingNeedRefresh = false;
let manualCheckActive = false;
let reloadScheduled = false;

let snapshot: UpdaterSnapshot = {
  status: 'idle',
  message: null,
  justUpdated: false,
};

const listeners = new Set<() => void>();

function emit(patch: Partial<UpdaterSnapshot>) {
  snapshot = { ...snapshot, ...patch };
  listeners.forEach((fn) => fn());
}

function consumeUpdatedFlag(): boolean {
  try {
    if (window.sessionStorage.getItem(UPDATED_SESSION_KEY) === '1') {
      window.sessionStorage.removeItem(UPDATED_SESSION_KEY);
      return true;
    }
  } catch {
    // ignore storage errors
  }
  return false;
}

function markUpdatedBeforeReload() {
  try {
    window.sessionStorage.setItem(UPDATED_SESSION_KEY, '1');
  } catch {
    // ignore storage errors
  }
}

function triggerReloadAfterControllerChange() {
  if (reloadScheduled) return;
  reloadScheduled = true;
  manualCheckActive = false;
  markUpdatedBeforeReload();
  emit({
    status: 'restarting',
    message: '🔄 Reiniciando aplicação...',
  });
  window.setTimeout(() => {
    window.location.reload();
  }, 350);
}

/**
 * Initializes the Vite PWA Service Worker once at application startup
 * using the existing `virtual:pwa-register` integration.
 */
export function initAppUpdater(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  if (consumeUpdatedFlag()) {
    snapshot = {
      status: 'updated',
      message: '✅ Aplicação atualizada com sucesso.',
      justUpdated: true,
    };
  }

  swUpdateFn = registerSW({
    immediate: true,
    onRegisteredSW(_swUrl, registration) {
      if (registration) {
        swRegistration = registration;
      }
    },
    onNeedRefresh() {
      pendingNeedRefresh = true;
      if (manualCheckActive) {
        emit({
          status: 'applying',
          message: '♻ Aplicando atualização...',
        });
        void swUpdateFn?.(true);
      }
    },
  });

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (manualCheckActive) {
        triggerReloadAfterControllerChange();
      }
    });
  }
}

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

async function applyDetectedWorker(
  registration: ServiceWorkerRegistration,
  worker: ServiceWorker | null
): Promise<void> {
  emit({
    status: 'found',
    message: '⬇ Encontramos uma nova versão.',
  });
  await waitMs(280);

  if (worker && worker.state === 'installing') {
    emit({
      status: 'downloading',
      message: '⬇ Baixando atualização...',
    });

    await new Promise<void>((resolve) => {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        worker.removeEventListener('statechange', onStateChange);
        resolve();
      };
      const onStateChange = () => {
        if (worker.state === 'installed') {
          emit({
            status: 'updating_files',
            message: '⚙ Atualizando arquivos...',
          });
          done();
        } else if (worker.state === 'activated' || worker.state === 'redundant') {
          done();
        }
      };
      worker.addEventListener('statechange', onStateChange);
      window.setTimeout(done, 15000);
    });
  }

  emit({
    status: 'updating_cache',
    message: '🧹 Atualizando cache...',
  });
  await waitMs(220);

  emit({
    status: 'applying',
    message: '♻ Aplicando atualização...',
  });

  const controllerChanged = new Promise<void>((resolve) => {
    if (!('serviceWorker' in navigator)) {
      resolve();
      return;
    }
    const onChange = () => {
      navigator.serviceWorker.removeEventListener('controllerchange', onChange);
      resolve();
    };
    navigator.serviceWorker.addEventListener('controllerchange', onChange);
    // Safety fallback in case the worker already took control right before listener registration
    window.setTimeout(() => {
      navigator.serviceWorker.removeEventListener('controllerchange', onChange);
      resolve();
    }, 5000);
  });

  if (registration.waiting) {
    registration.waiting.postMessage({ type: 'SKIP_WAITING' });
  }
  if (swUpdateFn) {
    try {
      await swUpdateFn(false);
    } catch {
      // Fallback handled by direct SKIP_WAITING + controllerchange listener
    }
  }

  await controllerChanged;
  triggerReloadAfterControllerChange();
}

export async function runManualUpdateCheck(): Promise<void> {
  if (
    snapshot.status === 'checking' ||
    snapshot.status === 'found' ||
    snapshot.status === 'downloading' ||
    snapshot.status === 'updating_files' ||
    snapshot.status === 'updating_cache' ||
    snapshot.status === 'applying' ||
    snapshot.status === 'restarting'
  ) {
    return;
  }

  manualCheckActive = true;
  emit({
    status: 'checking',
    message: '🔍 Procurando atualizações...',
    justUpdated: false,
  });

  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    await waitMs(350);
    manualCheckActive = false;
    emit({
      status: 'up_to_date',
      message: '✔ Você já está utilizando a versão mais recente.',
    });
    return;
  }

  if (navigator.onLine === false) {
    manualCheckActive = false;
    emit({
      status: 'error',
      message: 'Sem conexão com a internet. Conecte-se e tente novamente.',
    });
    return;
  }

  try {
    const registration =
      swRegistration ?? (await navigator.serviceWorker.getRegistration()) ?? null;

    if (!registration) {
      await waitMs(350);
      manualCheckActive = false;
      emit({
        status: 'up_to_date',
        message: '✔ Você já está utilizando a versão mais recente.',
      });
      return;
    }

    swRegistration = registration;

    // Already waiting worker from an earlier check
    if (registration.waiting || pendingNeedRefresh) {
      await applyDetectedWorker(registration, registration.waiting);
      return;
    }

    let foundWorker: ServiceWorker | null = null;
    const onUpdateFound = () => {
      foundWorker = registration.installing;
    };
    registration.addEventListener('updatefound', onUpdateFound);

    try {
      await registration.update();
      // Give the browser a brief tick to surface `updatefound` if a new SW script was fetched
      await waitMs(300);
    } finally {
      registration.removeEventListener('updatefound', onUpdateFound);
    }

    const candidate = foundWorker ?? registration.installing ?? registration.waiting;
    if (candidate || pendingNeedRefresh) {
      await applyDetectedWorker(registration, candidate);
      return;
    }

    manualCheckActive = false;
    emit({
      status: 'up_to_date',
      message: '✔ Você já está utilizando a versão mais recente.',
    });
  } catch {
    manualCheckActive = false;
    emit({
      status: 'error',
      message: 'Não foi possível verificar agora. Tente novamente.',
    });
  }
}

export function dismissJustUpdatedToast(): void {
  if (!snapshot.justUpdated) return;
  emit({ justUpdated: false });
}

export function useAppUpdater() {
  const [state, setState] = useState<UpdaterSnapshot>(() => snapshot);

  useEffect(() => {
    const sync = () => setState(snapshot);
    listeners.add(sync);
    sync();
    return () => {
      listeners.delete(sync);
    };
  }, []);

  const isBusy =
    state.status === 'checking' ||
    state.status === 'found' ||
    state.status === 'downloading' ||
    state.status === 'updating_files' ||
    state.status === 'updating_cache' ||
    state.status === 'applying' ||
    state.status === 'restarting';

  const checkForUpdates = useCallback(() => {
    return runManualUpdateCheck();
  }, []);

  const dismissToast = useCallback(() => {
    dismissJustUpdatedToast();
  }, []);

  return {
    status: state.status,
    message: state.message,
    justUpdated: state.justUpdated,
    isBusy,
    checkForUpdates,
    dismissToast,
  };
}
