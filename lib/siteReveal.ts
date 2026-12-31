export type RevealThresholds = {
  showFooter: boolean;
  showContent: boolean;
  showHeader: boolean;
};

export const INITIAL_REVEAL_THRESHOLDS: RevealThresholds = {
  showFooter: false,
  showContent: false,
  showHeader: false,
};

export function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

export function computeRevealThresholds(
  scrollY: number,
  viewportHeight: number,
): RevealThresholds {
  const transitionHeight = viewportHeight * 0.65;
  if (transitionHeight <= 0) {
    return INITIAL_REVEAL_THRESHOLDS;
  }

  const progress = clamp01(scrollY / transitionHeight);
  return {
    showFooter: progress > 0.6,
    showContent: progress > 0.65,
    showHeader: progress > 0.7,
  };
}

export function areRevealThresholdsEqual(
  a: RevealThresholds,
  b: RevealThresholds,
): boolean {
  return (
    a.showFooter === b.showFooter &&
    a.showContent === b.showContent &&
    a.showHeader === b.showHeader
  );
}
