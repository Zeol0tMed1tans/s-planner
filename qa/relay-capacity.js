// Run against a fresh, local production server with disposable storage.
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { setTimeout: delay } = require('node:timers/promises');
const { startServer } = require('./browser');

async function run() {
  const server = await startServer();
  const abort = new AbortController();
  const rooms = Array.from({ length: 20 }, () => randomUUID());
  const clients = rooms.flatMap(code => ['phone', 'computer'].map(device => ({ code, device, deviceId: randomUUID() })));
  const durations = [];
  const streams = [];
  let changed = new Set();
  async function request(path, body) {
    const start = performance.now();
    const res = await fetch(server.origin + '/api/sync/' + path, {
      method: body ? 'POST' : 'GET',
      headers: body ? { 'content-type': 'application/json' } : {},
      body: body && JSON.stringify(body), signal: AbortSignal.timeout(10000)
    });
    assert.ok(res.ok, path + ' returned ' + res.status);
    const data = await res.json();
    assert.ok(data.ok);
    durations.push(performance.now() - start);
    return data;
  }
  try {
    await Promise.all(clients.map(c => request('handshake', c)));
    await Promise.all(rooms.map(async code => assert.equal((await request('room?code=' + code)).deviceCount, 2)));
    await Promise.all(clients.map(async c => {
      const res = await fetch(server.origin + '/api/sync/stream?code=' + c.code, { signal: abort.signal });
      assert.equal(res.status, 200);
      const reader = res.body.getReader();
      streams.push((async () => {
        let pending = '';
        for (;;) {
          const { value, done } = await reader.read();
          if (done) return;
          pending += Buffer.from(value).toString();
          const events = pending.split('\n\n');
          pending = events.pop();
          if (events.some(event => event.includes('event: changed'))) changed.add(c.deviceId);
        }
      })().catch(e => { if (!abort.signal.aborted) throw e; }));
    }));
    for (let rev = 1; rev <= 10; rev++) {
      await Promise.all(clients.map(c => request('push', { ...c, rows: [{
        collection: 'homework', record_id: c.device, rev, device: c.deviceId, payload: { code: c.code, rev }
      }] })));
      await Promise.all(clients.map(async c => {
        const data = await request('pull?code=' + c.code + '&since=' + ((rev - 1) * 2));
        assert.equal(data.cursor, rev * 2);
        assert.deepEqual(data.rows.map(r => r.record_id).sort(), ['computer', 'phone']);
        assert.ok(data.rows.every(row => row.rev === rev && row.payload.code === c.code));
      }));
      await delay(300);
    }
    for (let i = 0; changed.size < clients.length && i < 20; i++) await delay(100);
    assert.equal(changed.size, clients.length);
    durations.sort((a,b) => a - b);
    console.log(JSON.stringify({ rooms: rooms.length, devices: clients.length, streamsWithChanges: changed.size,
      writes: 400, verifiedPeerReads: 400, httpRequests: durations.length,
      p95Ms: Math.ceil(durations[Math.floor(durations.length * .95)]) }));
  } finally {
    abort.abort();
    await Promise.allSettled(streams);
    await server.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
