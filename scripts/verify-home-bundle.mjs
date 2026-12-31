import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const NEXT_DIR = path.resolve(process.cwd(), '.next');
const INDEX_HTML_PATH = path.join(NEXT_DIR, 'server', 'app', 'index.html');
const CHUNKS_DIR = path.join(NEXT_DIR, 'static', 'chunks');

// Unique markers emitted in the compiled JS for US_STATE_PATHS and the six below-the-fold sections.
const DEFERRED_MARKERS = [
  { label: 'US_STATE_PATHS (usaMapData.ts)', token: 'M662.3 318.4' },
  { label: 'AIChat (#chat)', token: 'Query my work' },
  { label: 'WorkExperience (#work)', token: 'Voya Financial' },
  { label: 'HackathonCircuit (#hackathons)', token: 'CodeLinc 10' },
  { label: 'Projects (#projects)', token: 'project-finmate' },
  { label: 'TechStack (#stack)', token: '04 // Stack' },
  { label: 'Contact (#contact)', token: '06 // Contact' },
];

function fail(message) {
  console.error(`\n[verify-home-bundle] FAIL: ${message}`);
  process.exit(1);
}

if (!fs.existsSync(INDEX_HTML_PATH)) {
  fail(`Missing ${INDEX_HTML_PATH}. Run "npm run build" first.`);
}

if (!fs.existsSync(CHUNKS_DIR)) {
  fail(`Missing ${CHUNKS_DIR}. Run "npm run build" first.`);
}

const indexHtml = fs.readFileSync(INDEX_HTML_PATH, 'utf8');

// 1. Ensure SSR HTML for "/" does not include deferred section markup or map geometry.
for (const { label, token } of DEFERRED_MARKERS) {
  if (indexHtml.includes(token)) {
    fail(`Deferred content "${label}" (token: ${token}) was found in .next/server/app/index.html.`);
  }
}

// 2. Collect all JS chunks referenced directly in the initial "/" HTML document.
const initialChunkNames = [
  ...new Set(
    [...indexHtml.matchAll(/\/_next\/static\/chunks\/([a-zA-Z0-9._-]+\.js)/g)].map((m) => m[1]),
  ),
];

if (initialChunkNames.length === 0) {
  fail('No initial /_next/static/chunks/*.js references found in .next/server/app/index.html.');
}

let initialRawBytes = 0;
let initialGzipBytes = 0;

for (const chunkName of initialChunkNames) {
  const chunkPath = path.join(CHUNKS_DIR, chunkName);
  if (!fs.existsSync(chunkPath)) continue;
  const content = fs.readFileSync(chunkPath, 'utf8');
  initialRawBytes += Buffer.byteLength(content, 'utf8');
  initialGzipBytes += zlib.gzipSync(content).length;

  for (const { label, token } of DEFERRED_MARKERS) {
    if (content.includes(token)) {
      fail(
        `Deferred content "${label}" (token: ${token}) leaked into initial "/" chunk ${chunkName}.`,
      );
    }
  }
}

// 3. Verify that all deferred markers exist in non-initial async chunk(s) so the check is non-vacuous.
const initialSet = new Set(initialChunkNames);
const allChunkNames = fs.readdirSync(CHUNKS_DIR).filter((f) => f.endsWith('.js'));
const asyncChunkNames = allChunkNames.filter((f) => !initialSet.has(f));

const foundInAsync = new Map();
const matchedAsyncChunks = new Map();

for (const chunkName of asyncChunkNames) {
  const chunkPath = path.join(CHUNKS_DIR, chunkName);
  const content = fs.readFileSync(chunkPath, 'utf8');
  for (const { label, token } of DEFERRED_MARKERS) {
    if (content.includes(token)) {
      foundInAsync.set(label, chunkName);
      if (!matchedAsyncChunks.has(chunkName)) {
        matchedAsyncChunks.set(chunkName, {
          raw: Buffer.byteLength(content, 'utf8'),
          gzip: zlib.gzipSync(content).length,
        });
      }
    }
  }
}

for (const { label, token } of DEFERRED_MARKERS) {
  if (!foundInAsync.has(label)) {
    fail(
      `Expected deferred marker "${label}" (token: ${token}) was not found in any async chunk under .next/static/chunks/.`,
    );
  }
}

console.log('[verify-home-bundle] PASS');
console.log(
  `  Initial "/" chunks (${initialChunkNames.length} files): ${(initialRawBytes / 1024).toFixed(1)} kB raw / ${(initialGzipBytes / 1024).toFixed(1)} kB gzip`,
);
for (const [chunkName, sizes] of matchedAsyncChunks.entries()) {
  console.log(
    `  Deferred async chunk ${chunkName}: ${(sizes.raw / 1024).toFixed(1)} kB raw / ${(sizes.gzip / 1024).toFixed(1)} kB gzip`,
  );
}
for (const [label, chunkName] of foundInAsync.entries()) {
  console.log(`  ✓ ${label} -> ${chunkName}`);
}
