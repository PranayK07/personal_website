import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'next/server') {
      return nextResolve('next/server.js', context);
    }
    return nextResolve(specifier, context);
  },
});

const { POST } = await import('../app/api/chat/route.ts');

const originalFetch = globalThis.fetch;

function makeRequest(body) {
  return new Request('http://localhost/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
  });
}

describe('POST /api/chat error handling', () => {
  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('returns 400 without details for malformed JSON', async () => {
    const res = await POST(makeRequest('{'));
    assert.equal(res.status, 400);
    const json = await res.json();
    assert.deepEqual(json, { error: 'Invalid JSON request body.' });
    assert.equal('details' in json, false);
  });

  it('returns 400 without details for an empty request body', async () => {
    const res = await POST(makeRequest(''));
    assert.equal(res.status, 400);
    const json = await res.json();
    assert.deepEqual(json, { error: 'Invalid JSON request body.' });
    assert.equal('details' in json, false);
  });

  for (const invalidBody of ['null', '[]', '42', '"hello"', 'true']) {
    it(`returns 400 without details for non-object JSON body: ${invalidBody}`, async () => {
      const res = await POST(makeRequest(invalidBody));
      assert.equal(res.status, 400);
      const json = await res.json();
      assert.deepEqual(json, { error: 'Invalid request body.' });
      assert.equal('details' in json, false);
    });
  }

  it('returns 400 without details when messages array is missing', async () => {
    const res = await POST(makeRequest(JSON.stringify({})));
    assert.equal(res.status, 400);
    const json = await res.json();
    assert.deepEqual(json, { error: 'Missing messages array in request body' });
    assert.equal('details' in json, false);
  });

  it('returns 500 without details when upstream Groq API returns an error', async () => {
    const sensitiveUpstreamBody = JSON.stringify({
      error: {
        message: 'Invalid API key provided: gsk_secret_token_12345',
        type: 'invalid_request_error',
      },
    });

    globalThis.fetch = async () =>
      new Response(sensitiveUpstreamBody, {
        status: 401,
        statusText: 'Unauthorized',
        headers: { 'Content-Type': 'application/json' },
      });

    const res = await POST(
      makeRequest(JSON.stringify({ messages: [{ role: 'user', content: 'Hello' }] }))
    );

    assert.equal(res.status, 500);
    const rawText = await res.text();
    const json = JSON.parse(rawText);
    assert.deepEqual(json, { error: 'Something went wrong processing your message.' });
    assert.equal('details' in json, false);
    assert.equal(rawText.includes('gsk_secret_token_12345'), false);
    assert.equal(rawText.includes('llama-3.3-70b-versatile'), false);
    assert.equal(rawText.includes('openai/gpt-oss-120b'), false);
  });

  it('returns 500 without details when upstream Groq returns an empty body', async () => {
    globalThis.fetch = async () =>
      new Response(null, {
        status: 200,
        statusText: 'OK',
      });

    const res = await POST(
      makeRequest(JSON.stringify({ messages: [{ role: 'user', content: 'Hello' }] }))
    );

    assert.equal(res.status, 500);
    const json = await res.json();
    assert.deepEqual(json, { error: 'Something went wrong processing your message.' });
    assert.equal('details' in json, false);
  });

  it('preserves 429 rate-limit cooldown response', async () => {
    globalThis.fetch = async () =>
      new Response('Rate limit exceeded', {
        status: 429,
        statusText: 'Too Many Requests',
      });

    const res = await POST(
      makeRequest(JSON.stringify({ messages: [{ role: 'user', content: 'Hello' }] }))
    );

    assert.equal(res.status, 429);
    const text = await res.text();
    assert.match(text, /rate limit/i);
  });

  it('preserves normal SSE streaming response on success', async () => {
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(
          encoder.encode('data: {"choices":[{"delta":{"content":"Hello "}}]}\n\n')
        );
        controller.enqueue(
          encoder.encode('data: {"choices":[{"delta":{"content":"world!"}}]}\n\n')
        );
        controller.enqueue(encoder.encode('data: [DONE]\n\n'));
        controller.close();
      },
    });

    globalThis.fetch = async () =>
      new Response(stream, {
        status: 200,
        headers: { 'Content-Type': 'text/event-stream' },
      });

    const res = await POST(
      makeRequest(JSON.stringify({ messages: [{ role: 'user', content: 'Hi' }] }))
    );

    assert.equal(res.status, 200);
    const text = await res.text();
    assert.equal(text, 'Hello world!');
  });
});
