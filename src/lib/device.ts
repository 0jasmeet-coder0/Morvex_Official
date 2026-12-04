export type Tier = 'high' | 'low' | 'none';

export function deviceTier(): Tier {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'none';
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const cores = navigator.hardwareConcurrency ?? 4;
  const touch = window.matchMedia('(pointer: coarse)').matches;
  return touch || memory <= 4 || cores <= 4 ? 'low' : 'high';
}
