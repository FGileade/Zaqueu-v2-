// Progresso só com login: fica na memória enquanto o jogo está aberto e é gravado na conta.
// Nada de progresso é guardado no navegador. Convidado joga sem salvar.

/** Chaves antigas do save no aparelho (antes do save só com login). */
export const LEGACY_PROGRESS_KEY = 'zaqueu_jerico_progress_v1';
export const LEGACY_OWNER_KEY = 'zaqueu_progress_owner_v1';
export const LEGACY_RESET_KEY = 'zaqueu_progress_reset_v1';

/**
 * O que fazer com o progresso que ficou guardado no aparelho:
 * 'levar' = entra na conta no primeiro login e sai do aparelho; 'descartar' = sai do aparelho.
 */
export const DEVICE_SAVE_POLICY: 'levar' | 'descartar' = 'levar';

let memory: string | null = null;

export const readProgressRaw = () => memory;

export function writeProgressRaw(raw: string | null) {
  memory = raw;
}

/** Lê o save antigo do aparelho, se for de convidado ou desta conta. */
export function takeLegacyProgress(uid: string): string | null {
  try {
    const raw = localStorage.getItem(LEGACY_PROGRESS_KEY);
    const owner = localStorage.getItem(LEGACY_OWNER_KEY);
    if (!raw || (owner && owner !== uid)) return null;
    return raw;
  } catch {
    return null;
  }
}

/** Tira do aparelho o save antigo desta conta (ou de convidado). Save de outra conta fica para ela levar. */
export function clearLegacyProgress(uid: string | null) {
  try {
    const owner = localStorage.getItem(LEGACY_OWNER_KEY);
    if (uid && owner && owner !== uid && DEVICE_SAVE_POLICY === 'levar') return;
    localStorage.removeItem(LEGACY_PROGRESS_KEY);
    localStorage.removeItem(LEGACY_OWNER_KEY);
    localStorage.removeItem(LEGACY_RESET_KEY);
  } catch {
    // sem armazenamento: nada a limpar
  }
}
