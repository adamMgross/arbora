export function shuffled<T>(pool: readonly T[], random: () => number): T[] {
  const out = [...pool];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

export const pickFrom = <T>(pool: readonly T[], random: () => number): T => pool[Math.floor(random() * pool.length)]!;

export function pickOther<T extends { id: string }>(pool: readonly T[], last: string | null, random: () => number): T {
  const others = pool.filter((p) => p.id !== last);
  return pickFrom(others.length ? others : pool, random);
}
