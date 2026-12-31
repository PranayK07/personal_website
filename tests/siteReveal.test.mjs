import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  areRevealThresholdsEqual,
  computeRevealThresholds,
  INITIAL_REVEAL_THRESHOLDS,
} from '../lib/siteReveal.ts';

const REPO_ROOT = resolve(import.meta.dirname, '..');

test('computeRevealThresholds matches exact 0.6 / 0.65 / 0.7 cutoffs', () => {
  const viewportHeight = 1000;
  // transitionHeight = 1000 * 0.65 = 650
  assert.deepEqual(computeRevealThresholds(0, viewportHeight), {
    showFooter: false,
    showContent: false,
    showHeader: false,
  });

  // Exact boundary 0.6 (390 / 650 = 0.6) uses strict >
  assert.deepEqual(computeRevealThresholds(390, viewportHeight), {
    showFooter: false,
    showContent: false,
    showHeader: false,
  });
  assert.deepEqual(computeRevealThresholds(391, viewportHeight), {
    showFooter: true,
    showContent: false,
    showHeader: false,
  });

  // Exact boundary 0.65 (422.5 / 650 = 0.65)
  assert.deepEqual(computeRevealThresholds(422.5, viewportHeight), {
    showFooter: true,
    showContent: false,
    showHeader: false,
  });
  assert.deepEqual(computeRevealThresholds(423, viewportHeight), {
    showFooter: true,
    showContent: true,
    showHeader: false,
  });

  // Exact boundary 0.7 (455 / 650 = 0.7)
  assert.deepEqual(computeRevealThresholds(455, viewportHeight), {
    showFooter: true,
    showContent: true,
    showHeader: false,
  });
  assert.deepEqual(computeRevealThresholds(456, viewportHeight), {
    showFooter: true,
    showContent: true,
    showHeader: true,
  });
});

test('continuous scroll sweep triggers at most 3 state transitions down and 3 up', () => {
  const viewportHeight = 800;
  let current = INITIAL_REVEAL_THRESHOLDS;
  let transitionsDown = 0;

  for (let scrollY = 0; scrollY <= 800; scrollY += 4) {
    const next = computeRevealThresholds(scrollY, viewportHeight);
    if (!areRevealThresholdsEqual(current, next)) {
      transitionsDown += 1;
      current = next;
    }
  }

  assert.equal(transitionsDown, 3);
  assert.deepEqual(current, {
    showFooter: true,
    showContent: true,
    showHeader: true,
  });

  let transitionsUp = 0;
  for (let scrollY = 800; scrollY >= 0; scrollY -= 4) {
    const next = computeRevealThresholds(scrollY, viewportHeight);
    if (!areRevealThresholdsEqual(current, next)) {
      transitionsUp += 1;
      current = next;
    }
  }

  assert.equal(transitionsUp, 3);
  assert.deepEqual(current, INITIAL_REVEAL_THRESHOLDS);
});

test('recalculates thresholds cleanly on viewport resize and handles zero/negative inputs', () => {
  // At scrollY=300, height=800 -> progress=300/520=0.577 (< 0.6)
  const beforeResize = computeRevealThresholds(300, 800);
  assert.deepEqual(beforeResize, INITIAL_REVEAL_THRESHOLDS);

  // Resizing height to 600 -> progress=300/390=0.769 (> 0.7)
  const afterResize = computeRevealThresholds(300, 600);
  assert.deepEqual(afterResize, {
    showFooter: true,
    showContent: true,
    showHeader: true,
  });

  assert.deepEqual(computeRevealThresholds(-50, 800), INITIAL_REVEAL_THRESHOLDS);
  assert.deepEqual(computeRevealThresholds(300, 0), INITIAL_REVEAL_THRESHOLDS);
});

test('SiteRevealContext does not reintroduce continuous heroProgress state or unused DOM work', () => {
  const contextSource = readFileSync(
    resolve(REPO_ROOT, 'components/SiteRevealContext.tsx'),
    'utf8',
  );

  assert.doesNotMatch(contextSource, /\bheroProgress\b/);
  assert.doesNotMatch(contextSource, /\bpastHero\b/);
  assert.doesNotMatch(contextSource, /getBoundingClientRect/);
  assert.doesNotMatch(contextSource, /--hero-progress/);
  assert.match(contextSource, /\buseMemo\b/);
  assert.match(contextSource, /\bshowFooter\b/);
  assert.match(contextSource, /\bshowContent\b/);
  assert.match(contextSource, /\bshowHeader\b/);
  assert.match(contextSource, /areRevealThresholdsEqual/);
  assert.match(contextSource, /siteRevealedRef/);
});

test('consumers read discrete threshold booleans instead of heroProgress or pastHero', () => {
  const footerSource = readFileSync(resolve(REPO_ROOT, 'components/Footer.tsx'), 'utf8');
  const homeSource = readFileSync(resolve(REPO_ROOT, 'components/HomePageContent.tsx'), 'utf8');
  const shellSource = readFileSync(resolve(REPO_ROOT, 'components/PortfolioShell.tsx'), 'utf8');

  assert.match(footerSource, /\{\s*showFooter\s*\}\s*=\s*useSiteReveal\(\)/);
  assert.doesNotMatch(footerSource, /\bheroProgress\b/);

  assert.match(homeSource, /\{\s*showContent\s*\}\s*=\s*useSiteReveal\(\)/);
  assert.doesNotMatch(homeSource, /\bheroProgress\b/);

  assert.match(shellSource, /\{\s*showHeader\s*\}\s*=\s*useSiteReveal\(\)/);
  assert.doesNotMatch(shellSource, /\bheroProgress\b/);
  assert.doesNotMatch(shellSource, /\bpastHero\b/);
});
