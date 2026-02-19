const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');

process.env.DB_BOOT_CHECK = 'false';
const app = require('../server');

async function withServer(run) {
  const server = app.listen(0);
  await once(server, 'listening');

  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    await run(baseUrl);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }
}

test('GET / returns API status message', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.message, 'BlueFarm API is running');
  });
});

test('POST /auth/login rejects invalid payload', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '', password: '' }),
    });
    const body = await res.json();
    assert.equal(res.status, 400);
    assert.equal(body.code, 'VALIDATION_ERROR');
  });
});

test('GET /auth/me requires token', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/auth/me`);
    const body = await res.json();
    assert.equal(res.status, 401);
    assert.equal(body.code, 'AUTH_MISSING_TOKEN');
  });
});
