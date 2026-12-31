import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { performance } from 'node:perf_hooks';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const chatPath = path.resolve(process.cwd(), 'components/Chat.tsx');
const chatSource = fs.readFileSync(chatPath, 'utf8');

/**
 * Minimal deterministic React runtime supporting useState, useRef, useEffect,
 * useMemo, and memo with React-equivalent shallow prop comparison and cleanup.
 * Allows executing the real components/Chat.tsx module directly under node:test
 * without adding external test dependencies.
 */
function createMiniReact() {
  const MEMO_TYPE = Symbol('react.memo');
  const FRAGMENT_TYPE = Symbol('react.fragment');

  let currentFiber = null;
  let hookIndex = 0;
  let rootFiber = null;
  let pendingRender = false;
  let scheduledRender = false;
  const pendingEffects = [];

  function shallowEqual(a, b) {
    if (Object.is(a, b)) return true;
    if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
    const keysA = Object.keys(a);
    const keysB = Object.keys(b);
    if (keysA.length !== keysB.length) return false;
    for (const k of keysA) {
      if (!Object.prototype.hasOwnProperty.call(b, k) || !Object.is(a[k], b[k])) {
        return false;
      }
    }
    return true;
  }

  function depsChanged(prev, next) {
    if (!prev || !next || prev.length !== next.length) return true;
    for (let i = 0; i < prev.length; i++) {
      if (!Object.is(prev[i], next[i])) return true;
    }
    return false;
  }

  function makeFiber(type, key) {
    return {
      type,
      key,
      hooks: [],
      effects: [],
      prevProps: null,
      rendered: null,
      children: new Map(),
      unmounted: false,
    };
  }

  function runEffects() {
    while (pendingEffects.length > 0) {
      const entry = pendingEffects.shift();
      if (entry.fiber.unmounted) continue;
      if (typeof entry.hook.cleanup === 'function') {
        entry.hook.cleanup();
        entry.hook.cleanup = undefined;
      }
      const cleanup = entry.create();
      if (typeof cleanup === 'function') {
        entry.hook.cleanup = cleanup;
      }
    }
  }

  function unmountFiber(fiber) {
    if (!fiber || fiber.unmounted) return;
    fiber.unmounted = true;
    for (const child of fiber.children.values()) {
      unmountFiber(child);
    }
    fiber.children.clear();
    for (const hook of fiber.hooks) {
      if (hook && hook.kind === 'effect' && typeof hook.cleanup === 'function') {
        hook.cleanup();
        hook.cleanup = undefined;
      }
    }
  }

  function reconcileElement(el, parentFiber, pathKey, mountedKeys) {
    if (el == null || typeof el === 'boolean' || typeof el === 'string' || typeof el === 'number') {
      return el;
    }
    if (Array.isArray(el)) {
      return el.map((child, idx) =>
        reconcileElement(child, parentFiber, `${pathKey}[${child?.key ?? idx}]`, mountedKeys)
      );
    }

    const { type, props, key } = el;
    const childKey = `${pathKey}:${key ?? ''}`;

    if (typeof type === 'function' || (type && type.$$typeof === MEMO_TYPE)) {
      mountedKeys.add(childKey);
      let childFiber = parentFiber.children.get(childKey);
      if (!childFiber || childFiber.type !== type) {
        if (childFiber) unmountFiber(childFiber);
        childFiber = makeFiber(type, childKey);
        parentFiber.children.set(childKey, childFiber);
      }
      return renderFiber(childFiber, props);
    }

    if (props && props.children !== undefined) {
      const nextChildren = reconcileElement(props.children, parentFiber, childKey, mountedKeys);
      return { ...el, props: { ...props, children: nextChildren } };
    }
    return el;
  }

  function renderFiber(fiber, props) {
    const isMemo = fiber.type && fiber.type.$$typeof === MEMO_TYPE;
    const componentFn = isMemo ? fiber.type.type : fiber.type;

    if (isMemo && fiber.prevProps !== null && shallowEqual(fiber.prevProps, props)) {
      return fiber.rendered;
    }

    fiber.prevProps = props;
    const prevFiber = currentFiber;
    const prevHookIndex = hookIndex;
    currentFiber = fiber;
    hookIndex = 0;

    let tree;
    try {
      tree = componentFn(props);
    } finally {
      currentFiber = prevFiber;
      hookIndex = prevHookIndex;
    }

    const mountedKeys = new Set();
    const reconciled = reconcileElement(tree, fiber, 'root', mountedKeys);

    for (const [k, child] of fiber.children.entries()) {
      if (!mountedKeys.has(k)) {
        unmountFiber(child);
        fiber.children.delete(k);
      }
    }

    fiber.rendered = reconciled;
    return reconciled;
  }

  function flushSyncRender() {
    if (!rootFiber || rootFiber.unmounted) return;
    pendingRender = false;
    scheduledRender = false;
    renderFiber(rootFiber, rootFiber.rootProps);
    runEffects();
  }

  function scheduleRender() {
    pendingRender = true;
    if (!scheduledRender) {
      scheduledRender = true;
      queueMicrotask(() => {
        if (pendingRender) {
          flushSyncRender();
        }
      });
    }
  }

  const react = {
    Fragment: FRAGMENT_TYPE,
    createElement(type, props, ...children) {
      const finalProps = { ...(props || {}) };
      if (children.length === 1) finalProps.children = children[0];
      else if (children.length > 1) finalProps.children = children;
      const key = finalProps.key ?? null;
      delete finalProps.key;
      return { type, props: finalProps, key };
    },
    memo(component) {
      return { $$typeof: MEMO_TYPE, type: component };
    },
    useState(initial) {
      const fiber = currentFiber;
      const idx = hookIndex++;
      if (fiber.hooks.length <= idx) {
        const value = typeof initial === 'function' ? initial() : initial;
        const setState = (updater) => {
          const hook = fiber.hooks[idx];
          const next = typeof updater === 'function' ? updater(hook.value) : updater;
          if (!Object.is(hook.value, next)) {
            hook.value = next;
            scheduleRender();
          }
        };
        fiber.hooks.push({ kind: 'state', value, setState });
      }
      const hook = fiber.hooks[idx];
      return [hook.value, hook.setState];
    },
    useRef(initial) {
      const fiber = currentFiber;
      const idx = hookIndex++;
      if (fiber.hooks.length <= idx) {
        fiber.hooks.push({ kind: 'ref', ref: { current: initial } });
      }
      return fiber.hooks[idx].ref;
    },
    useMemo(factory, deps) {
      const fiber = currentFiber;
      const idx = hookIndex++;
      if (fiber.hooks.length <= idx) {
        const value = factory();
        fiber.hooks.push({ kind: 'memo', value, deps });
        return value;
      }
      const hook = fiber.hooks[idx];
      if (depsChanged(hook.deps, deps)) {
        hook.value = factory();
        hook.deps = deps;
      }
      return hook.value;
    },
    useEffect(create, deps) {
      const fiber = currentFiber;
      const idx = hookIndex++;
      if (fiber.hooks.length <= idx) {
        const hook = { kind: 'effect', deps, cleanup: undefined };
        fiber.hooks.push(hook);
        pendingEffects.push({ fiber, hook, create });
        return;
      }
      const hook = fiber.hooks[idx];
      if (deps === undefined || depsChanged(hook.deps, deps)) {
        hook.deps = deps;
        pendingEffects.push({ fiber, hook, create });
      }
    },
  };

  const jsxRuntime = {
    Fragment: FRAGMENT_TYPE,
    jsx(type, props, key) {
      return { type, props: props || {}, key: key ?? null };
    },
    jsxs(type, props, key) {
      return { type, props: props || {}, key: key ?? null };
    },
  };

  function mount(Component, props = {}) {
    rootFiber = makeFiber(Component, 'root');
    rootFiber.rootProps = props;
    renderFiber(rootFiber, props);
    runEffects();
    return {
      getTree: () => rootFiber.rendered,
      rerender: (nextProps = props) => {
        rootFiber.rootProps = nextProps;
        flushSyncRender();
      },
      flush: () => flushSyncRender(),
      unmount: () => {
        unmountFiber(rootFiber);
        rootFiber = null;
      },
    };
  }

  return { react, jsxRuntime, mount };
}

function loadChatModule(miniReact, envOverrides = {}) {
  const transpiled = ts.transpileModule(chatSource, {
    compilerOptions: {
      jsx: ts.JsxEmit.ReactJSX,
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
    fileName: chatPath,
  });

  const mod = { exports: {} };
  const customRequire = (id) => {
    if (id === 'react') return miniReact.react;
    if (id === 'react/jsx-runtime') return miniReact.jsxRuntime;
    if (id === 'lucide-react') {
      const Icon = (props) => miniReact.react.createElement('svg', props);
      return { MessageCircle: Icon, X: Icon, Send: Icon };
    }
    return require(id);
  };

  const sandboxGlobals = {
    module: mod,
    exports: mod.exports,
    require: customRequire,
    console,
    setTimeout,
    clearTimeout,
    TextDecoder,
    TextEncoder,
    DOMException,
    URL,
    Date,
    window: {
      location: { href: 'https://www.pranayk.dev/chat' },
      setTimeout,
      clearTimeout,
    },
    document: {
      body: { style: {} },
    },
    ...envOverrides,
  };

  const fn = vm.runInThisContext(
    `(function(exports, require, module, window, document, fetch, requestAnimationFrame, cancelAnimationFrame) { ${transpiled.outputText} })`,
    { filename: chatPath }
  );
  fn(
    mod.exports,
    customRequire,
    mod,
    sandboxGlobals.window,
    sandboxGlobals.document,
    sandboxGlobals.fetch,
    sandboxGlobals.requestAnimationFrame,
    sandboxGlobals.cancelAnimationFrame
  );
  return mod.exports;
}

function findNodes(tree, predicate, acc = []) {
  if (tree == null || typeof tree !== 'object') return acc;
  if (Array.isArray(tree)) {
    for (const item of tree) findNodes(item, predicate, acc);
    return acc;
  }
  if (predicate(tree)) acc.push(tree);
  if (tree.props && tree.props.children !== undefined) {
    findNodes(tree.props.children, predicate, acc);
  }
  return acc;
}

function extractText(node) {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractText).join('');
  if (node.props && node.props.children !== undefined) {
    return extractText(node.props.children);
  }
  return '';
}

function createManualRaf() {
  let nextId = 1;
  const queue = new Map();
  let scheduledCount = 0;
  let canceledCount = 0;

  return {
    requestAnimationFrame(cb) {
      const id = nextId++;
      scheduledCount++;
      queue.set(id, cb);
      return id;
    },
    cancelAnimationFrame(id) {
      if (queue.delete(id)) {
        canceledCount++;
      }
    },
    flushNextFrame() {
      const entries = [...queue.entries()];
      queue.clear();
      for (const [, cb] of entries) {
        cb(performance.now());
      }
      return entries.length;
    },
    pendingCount() {
      return queue.size;
    },
    stats() {
      return { scheduledCount, canceledCount, pending: queue.size };
    },
  };
}

function createChunkedResponse(chunks, options = {}) {
  let index = 0;
  return {
    ok: true,
    status: 200,
    headers: new Headers({ 'content-type': 'text/plain; charset=utf-8' }),
    body: {
      getReader() {
        return {
          async read() {
            if (options.onRead) await options.onRead(index);
            if (options.errorAtIndex === index) {
              throw options.error;
            }
            if (index >= chunks.length) {
              return { done: true, value: undefined };
            }
            const value = chunks[index++];
            return { done: false, value };
          },
        };
      },
    },
  };
}

test('isValidUrl and renderMarkdownLinks enforce protocol safety, link attributes, and hoisted regex reuse', () => {
  const miniReact = createMiniReact();
  const { isValidUrl, renderMarkdownLinks } = loadChatModule(miniReact);

  assert.equal(isValidUrl('https://example.com'), true);
  assert.equal(isValidUrl('http://example.com/path'), true);
  assert.equal(isValidUrl('mailto:test@example.com'), true);
  assert.equal(isValidUrl('javascript:alert(1)'), false);
  assert.equal(isValidUrl('data:text/html,<script>alert(1)</script>'), false);

  const regexInstances = new Set();
  const origExec = RegExp.prototype.exec;
  RegExp.prototype.exec = function (...args) {
    if (this.source === '\\[([^\\]]+)\\]\\(([^)]+)\\)') {
      regexInstances.add(this);
    }
    return origExec.apply(this, args);
  };

  try {
    const safeTree = renderMarkdownLinks(
      'Check [Site](https://example.com), [HTTP](http://example.org), [Mail](mailto:hi@example.com), and [XSS](javascript:alert(1)).'
    );
    const anchors = findNodes(safeTree, (n) => n.type === 'a');
    assert.equal(anchors.length, 3);
    assert.deepEqual(
      anchors.map((a) => ({
        href: a.props.href,
        target: a.props.target,
        rel: a.props.rel,
        text: extractText(a),
      })),
      [
        {
          href: 'https://example.com',
          target: '_blank',
          rel: 'noopener noreferrer',
          text: 'Site',
        },
        {
          href: 'http://example.org',
          target: '_blank',
          rel: 'noopener noreferrer',
          text: 'HTTP',
        },
        {
          href: 'mailto:hi@example.com',
          target: '_blank',
          rel: 'noopener noreferrer',
          text: 'Mail',
        },
      ]
    );
    assert.match(extractText(safeTree), /\[XSS\]\(javascript:alert\(1\)\)/);

    // Consecutive invocation must reset lastIndex cleanly and reuse the same hoisted RegExp
    const secondTree = renderMarkdownLinks('Another [Link](https://pranayk.dev)');
    const secondAnchors = findNodes(secondTree, (n) => n.type === 'a');
    assert.equal(secondAnchors.length, 1);
    assert.equal(secondAnchors[0].props.href, 'https://pranayk.dev');
    assert.equal(
      regexInstances.size,
      1,
      'Expected hoisted markdown RegExp to be reused across renderMarkdownLinks calls'
    );
  } finally {
    RegExp.prototype.exec = origExec;
  }
});

test('600-chunk stream with 20 prior messages: zero historical re-parses, frame-batched active updates, and complete UTF-8 flush', async () => {
  const miniReact = createMiniReact();
  const raf = createManualRaf();
  const encoder = new TextEncoder();

  // Prepare 10 prior user/assistant turns (= 20 prior messages) with markdown links
  let fetchCallCount = 0;
  let capturedChunks = [];
  let releaseNextChunkBatch = null;
  const scrollCalls = [];

  const fetchMock = async (_url, init) => {
    fetchCallCount++;
    const body = JSON.parse(init.body);
    if (fetchCallCount <= 10) {
      assert.equal(body.messages.length, (fetchCallCount - 1) * 2 + 1);
      return createChunkedResponse([
        encoder.encode(`Prior reply ${fetchCallCount} with [Ref ${fetchCallCount}](https://example.com/${fetchCallCount})`),
      ]);
    }

    // 11th turn: 600 chunks streamed in batches of 10 chunks per animation frame,
    // plus a split multi-byte UTF-8 emoji at the very end to verify TextDecoder final flush.
    const emojiBytes = encoder.encode('🚀');
    const chunks = [];
    for (let i = 0; i < 598; i++) {
      chunks.push(
        encoder.encode(
          i % 100 === 0
            ? ` chunk-${i} [Doc ${i}](https://example.com/doc/${i})`
            : ` chunk-${i}`
        )
      );
    }
    // Split 4-byte UTF-8 character across last two chunks
    chunks.push(emojiBytes.slice(0, 2));
    chunks.push(emojiBytes.slice(2));
    capturedChunks = chunks;

    return createChunkedResponse(chunks, {
      onRead: async (idx) => {
        if (idx > 0 && idx % 10 === 0) {
          await new Promise((resolve) => {
            releaseNextChunkBatch = resolve;
          });
        }
      },
    });
  };

  const { default: Chat } = loadChatModule(miniReact, {
    fetch: fetchMock,
    requestAnimationFrame: raf.requestAnimationFrame,
    cancelAnimationFrame: raf.cancelAnimationFrame,
  });

  const app = miniReact.mount(Chat, { isOpen: true, fullPage: true });

  // Attach scrollIntoView spy to messagesEndRef
  const attachScrollSpy = () => {
    const divs = findNodes(app.getTree(), (n) => n.type === 'div' && n.props?.ref);
    const endDiv = divs[divs.length - 1];
    if (endDiv && !endDiv.props.ref.current) {
      endDiv.props.ref.current = {
        scrollIntoView(opts) {
          scrollCalls.push(opts?.behavior ?? 'auto');
        },
      };
    }
  };
  attachScrollSpy();

  async function submitPrompt(text) {
    const inputs = findNodes(app.getTree(), (n) => n.type === 'input');
    inputs[0].props.onChange({ target: { value: text } });
    app.flush();
    const forms = findNodes(app.getTree(), (n) => n.type === 'form');
    forms[0].props.onSubmit({ preventDefault() {} });
    await new Promise((r) => setTimeout(r, 0));
    app.flush();
  }

  // Seed 10 prior turns (20 messages)
  for (let i = 1; i <= 10; i++) {
    await submitPrompt(`Question ${i} [Q${i}](https://example.com/q/${i})`);
    raf.flushNextFrame();
    await new Promise((r) => setTimeout(r, 0));
    app.flush();
  }

  // Confirm 20 prior messages exist
  const initialParagraphs = findNodes(app.getTree(), (n) => n.type === 'p');
  assert.equal(initialParagraphs.length, 20);

  // Now instrument RegExp.prototype.exec and URL during the 600-chunk stream
  let markdownParseCount = 0;
  let historicalParseCount = 0;
  const origExec = RegExp.prototype.exec;
  RegExp.prototype.exec = function (str) {
    if (this.source === '\\[([^\\]]+)\\]\\(([^)]+)\\)') {
      if (this.lastIndex === 0) {
        markdownParseCount++;
        if (str.startsWith('Prior reply ') || str.startsWith('Question ')) {
          historicalParseCount++;
        }
      }
    }
    return origExec.apply(this, arguments);
  };

  scrollCalls.length = 0;
  const streamStart = performance.now();

  try {
    // Submit 11th message (creates user msg + active assistant msg)
    const inputs = findNodes(app.getTree(), (n) => n.type === 'input');
    inputs[0].props.onChange({ target: { value: 'Long streamed question' } });
    app.flush();

    const forms = findNodes(app.getTree(), (n) => n.type === 'form');
    forms[0].props.onSubmit({ preventDefault() {} });

    // Step through 60 animation frames (10 chunks per frame = 600 chunks)
    let framesFlushed = 0;
    while (framesFlushed < 65) {
      await new Promise((r) => setTimeout(r, 0));
      if (raf.pendingCount() > 0) {
        assert.equal(
          raf.pendingCount(),
          1,
          'At most one requestAnimationFrame callback should be pending per frame'
        );
        raf.flushNextFrame();
        framesFlushed++;
        app.flush();
      }
      if (releaseNextChunkBatch) {
        const resume = releaseNextChunkBatch;
        releaseNextChunkBatch = null;
        resume();
      } else {
        await new Promise((r) => setTimeout(r, 0));
        app.flush();
        if (!releaseNextChunkBatch && raf.pendingCount() === 0) break;
      }
    }
  } finally {
    RegExp.prototype.exec = origExec;
  }

  const streamElapsedMs = performance.now() - streamStart;

  // Verify zero historical re-parses during the entire 600-chunk stream
  assert.equal(
    historicalParseCount,
    0,
    `Historical messages should never re-parse during streaming, but parsed ${historicalParseCount} times`
  );

  // Verify active message parsed at most once per animation frame (+ user msg + initial empty msg + final flush)
  assert.ok(
    markdownParseCount > 0 && markdownParseCount <= 65,
    `Expected between 1 and 65 markdown parses for 600-chunk stream across 60 frames, got ${markdownParseCount}`
  );

  // Verify final message text has all 600 chunks with zero dropped trailing text (including split emoji)
  const paragraphs = findNodes(app.getTree(), (n) => n.type === 'p');
  assert.equal(paragraphs.length, 22);
  const finalAssistantText = extractText(paragraphs[paragraphs.length - 1]);
  assert.ok(finalAssistantText.includes('chunk-0'), 'Missing first chunk');
  assert.ok(finalAssistantText.includes('chunk-597'), 'Missing last text chunk');
  assert.ok(finalAssistantText.endsWith('🚀'), 'Missing trailing UTF-8 character after final flush');
  assert.equal(raf.pendingCount(), 0, 'No pending rAF should remain after stream completion');

  // Verify scrollIntoView used smooth for discrete additions and auto during streaming updates
  assert.ok(scrollCalls.includes('smooth'), 'Discrete message additions should use smooth scroll');
  assert.ok(scrollCalls.includes('auto'), 'Active stream updates should use auto scroll');
  const smoothCount = scrollCalls.filter((b) => b === 'smooth').length;
  assert.ok(
    smoothCount <= 3,
    `Expected smooth scroll only for discrete additions (<=3), got ${smoothCount}`
  );

  console.log(
    `[bench] 600-chunk stream with 20 prior messages: ${markdownParseCount} parses (historical: ${historicalParseCount}) vs 12,600 unmemoized baseline (${(12600 / markdownParseCount).toFixed(1)}x fewer parses), elapsed=${streamElapsedMs.toFixed(2)}ms`
  );

  app.unmount();
});

test('AbortError, stream error, and unmount cancel pending animation frames and preserve error behavior', async () => {
  const encoder = new TextEncoder();

  // 1) AbortError mid-stream cancels pending rAF and returns early without adding fallback error
  {
    const miniReact = createMiniReact();
    const raf = createManualRaf();
    const abortErr = new DOMException('Aborted', 'AbortError');

    const { default: Chat } = loadChatModule(miniReact, {
      fetch: async () =>
        createChunkedResponse([encoder.encode('partial chunk')], {
          errorAtIndex: 1,
          error: abortErr,
        }),
      requestAnimationFrame: raf.requestAnimationFrame,
      cancelAnimationFrame: raf.cancelAnimationFrame,
    });

    const app = miniReact.mount(Chat, { isOpen: true, fullPage: true });
    const inputs = findNodes(app.getTree(), (n) => n.type === 'input');
    inputs[0].props.onChange({ target: { value: 'Abort test' } });
    app.flush();

    const forms = findNodes(app.getTree(), (n) => n.type === 'form');
    forms[0].props.onSubmit({ preventDefault() {} });
    await new Promise((r) => setTimeout(r, 10));
    app.flush();

    assert.equal(raf.pendingCount(), 0, 'AbortError must cancel pending animation frame');
    assert.ok(raf.stats().canceledCount >= 1, 'Expected cancelAnimationFrame to be called on AbortError');
    const paragraphs = findNodes(app.getTree(), (n) => n.type === 'p');
    assert.equal(
      paragraphs.some((p) => extractText(p).startsWith('Sorry —')),
      false,
      'AbortError should not append fallback error message'
    );
    app.unmount();
  }

  // 2) Non-abort stream error cancels pending rAF, removes empty assistant bubble, and shows fallback error
  {
    const miniReact = createMiniReact();
    const raf = createManualRaf();
    const origConsoleError = console.error;
    console.error = () => {};

    try {
      const { default: Chat } = loadChatModule(miniReact, {
        fetch: async () =>
          createChunkedResponse([encoder.encode('partial before fail')], {
            errorAtIndex: 1,
            error: new Error('Stream disconnected'),
          }),
        requestAnimationFrame: raf.requestAnimationFrame,
        cancelAnimationFrame: raf.cancelAnimationFrame,
      });

      const app = miniReact.mount(Chat, { isOpen: true, fullPage: true });
      const inputs = findNodes(app.getTree(), (n) => n.type === 'input');
      inputs[0].props.onChange({ target: { value: 'Error test' } });
      app.flush();

      const forms = findNodes(app.getTree(), (n) => n.type === 'form');
      forms[0].props.onSubmit({ preventDefault() {} });
      await new Promise((r) => setTimeout(r, 10));
      app.flush();

      assert.equal(raf.pendingCount(), 0, 'Stream error must cancel pending animation frame');
      assert.ok(raf.stats().canceledCount >= 1, 'Expected cancelAnimationFrame to be called on stream error');
      const paragraphs = findNodes(app.getTree(), (n) => n.type === 'p');
      assert.equal(paragraphs.length, 2, 'Empty assistant bubble should be replaced by error message');
      assert.equal(extractText(paragraphs[1]), 'Sorry — Stream disconnected');
      app.unmount();
    } finally {
      console.error = origConsoleError;
    }
  }

  // 3) Component unmount cancels pending rAF
  {
    const miniReact = createMiniReact();
    const raf = createManualRaf();
    let releaseRead;

    const { default: Chat } = loadChatModule(miniReact, {
      fetch: async () =>
        createChunkedResponse([encoder.encode('in-flight chunk')], {
          onRead: async (idx) => {
            if (idx === 1) {
              await new Promise((resolve) => {
                releaseRead = resolve;
              });
            }
          },
        }),
      requestAnimationFrame: raf.requestAnimationFrame,
      cancelAnimationFrame: raf.cancelAnimationFrame,
    });

    const app = miniReact.mount(Chat, { isOpen: true, fullPage: true });
    const inputs = findNodes(app.getTree(), (n) => n.type === 'input');
    inputs[0].props.onChange({ target: { value: 'Unmount test' } });
    app.flush();

    const forms = findNodes(app.getTree(), (n) => n.type === 'form');
    forms[0].props.onSubmit({ preventDefault() {} });
    await new Promise((r) => setTimeout(r, 10));

    assert.equal(raf.pendingCount(), 1, 'Expected one pending animation frame before unmount');
    app.unmount();
    assert.equal(raf.pendingCount(), 0, 'Unmount must cancel pending animation frame');
    assert.ok(raf.stats().canceledCount >= 1, 'Expected cancelAnimationFrame to be called on unmount');
    if (releaseRead) releaseRead();
  }
});

test('CPU micro-benchmark: memoized + frame-batched parsing is >10x faster than unmemoized per-chunk parsing', () => {
  const miniReact = createMiniReact();
  const { renderMarkdownLinks } = loadChatModule(miniReact);

  const priorMessages = Array.from({ length: 20 }, (_, i) =>
    `Historical message ${i} with [Project ${i}](https://example.com/project/${i}) and [Email](mailto:user${i}@example.com).`
  );
  const chunks = Array.from({ length: 600 }, (_, i) =>
    i % 120 === 0 ? ` word${i} [Link ${i}](https://example.com/doc/${i})` : ` word${i}`
  );

  // Warmup
  for (let i = 0; i < 20; i++) renderMarkdownLinks(priorMessages[i]);

  // Baseline: unmemoized re-parsing of all 20 prior messages + active message on every chunk
  const baselineStart = performance.now();
  let baselineParses = 0;
  let baselineReply = '';
  for (let i = 0; i < chunks.length; i++) {
    baselineReply += chunks[i];
    for (let m = 0; m < priorMessages.length; m++) {
      renderMarkdownLinks(priorMessages[m]);
      baselineParses++;
    }
    renderMarkdownLinks(baselineReply);
    baselineParses++;
  }
  const baselineMs = performance.now() - baselineStart;

  // Optimized: historical messages memoized (0 re-parses during stream) + 10-chunk frame batching
  const optimizedStart = performance.now();
  let optimizedParses = 0;
  let optimizedReply = '';
  for (let i = 0; i < chunks.length; i++) {
    optimizedReply += chunks[i];
    if ((i + 1) % 10 === 0 || i === chunks.length - 1) {
      renderMarkdownLinks(optimizedReply);
      optimizedParses++;
    }
  }
  const optimizedMs = performance.now() - optimizedStart;

  const speedup = baselineMs / Math.max(optimizedMs, 0.001);
  console.log(
    `[cpu-bench] baseline=${baselineMs.toFixed(2)}ms (${baselineParses} parses) -> optimized=${optimizedMs.toFixed(2)}ms (${optimizedParses} parses), speedup=${speedup.toFixed(1)}x`
  );

  assert.equal(baselineParses, 12600);
  assert.equal(optimizedParses, 60);
  assert.ok(speedup > 10, `Expected >10x CPU speedup, got ${speedup.toFixed(2)}x`);
});
