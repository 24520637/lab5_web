export function fpsStatus(fps) {
  if (!Number.isFinite(fps) || fps < 0) return 'UNCLASSIFIED';
  if (fps < 55) return 'DESYNC';
  if (fps <= 59) return 'MARGINAL';
  if (fps >= 59.4 && fps <= 60) return 'NOMINAL';
  return 'UNCLASSIFIED';
}
