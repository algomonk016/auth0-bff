const { test } = require('node:test');
const assert = require('node:assert/strict');
const { buildApp } = require('../dist/app');

test('all resource routes forward method, query, body, and upstream status', async () => {
  const calls = [];
  const app = buildApp(async (url, options) => {
    calls.push({ url, ...options });
    return new Response(JSON.stringify({ id: 1 }), { status: options.method === 'POST' ? 201 : 200 });
  });
  try {
    for (const resource of ['users', 'todos', 'posts']) {
      for (const [method, suffix] of [['GET', '?userId=1'], ['GET', '/1'], ['POST', ''], ['PUT', '/1'], ['PATCH', '/1'], ['DELETE', '/1']]) {
        const payload = ['POST', 'PUT', 'PATCH'].includes(method) ? { title: 'Hello' } : undefined;
        const response = await app.inject({ method, url: `/api/${resource}${suffix}`, payload });
        assert.equal(response.statusCode, method === 'POST' ? 201 : 200);
        assert.deepEqual(response.json(), { id: 1 });
        const call = calls.at(-1);
        assert.equal(call.url, `https://jsonplaceholder.typicode.com/${resource}${suffix}`);
        assert.equal(call.method, method);
        assert.equal(call.body, JSON.stringify(payload));
      }
    }
    assert.equal((await app.inject('/api/users/invalid')).statusCode, 400);
    assert.equal((await app.inject('/api/comments')).statusCode, 404);
    assert.equal(calls.length, 18);
  } finally { await app.close(); }
});

test('upstream errors are preserved and connection failures become 502', async () => {
  const missing = buildApp(async () => new Response('{}', { status: 404 }));
  const unavailable = buildApp(async () => { throw new Error('offline'); });
  try {
    assert.equal((await missing.inject('/api/posts/999')).statusCode, 404);
    const response = await unavailable.inject('/api/todos');
    assert.equal(response.statusCode, 502);
    assert.match(response.json().message, /Could not reach/);
  } finally { await missing.close(); await unavailable.close(); }
});
