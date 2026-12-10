import type { SavedProgress } from './types';

const menor = (a?: number | null, b?: number | null) => (a == null ? b : b == null ? a : Math.min(a, b));

/** Junta dois progressos sem perder nada: fica o melhor resultado de cada fase. */
export function mergeProgress(a: SavedProgress, b: SavedProgress): SavedProgress {
  const stages: SavedProgress['stages'] = { ...a.stages };
  for (const [key, other] of Object.entries(b.stages)) {
    const id = Number(key);
    const mine = stages[id];
    stages[id] = mine
      ? {
          cleared: mine.cleared || other.cleared,
          bestTime: menor(mine.bestTime, other.bestTime) ?? null,
          bestCoins: Math.max(mine.bestCoins, other.bestCoins),
          totalCoins: Math.max(mine.totalCoins, other.totalCoins),
          fewestAlerts: menor(mine.fewestAlerts, other.fewestAlerts) ?? null,
        }
      : other;
  }
  return { highestUnlocked: Math.max(a.highestUnlocked, b.highestUnlocked), stages };
}
