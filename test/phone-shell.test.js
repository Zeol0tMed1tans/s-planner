const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

function planner(directory) {
  const read = file => readFileSync(path.join(__dirname, '..', directory, file), 'utf8');
  const build = JSON.parse(read('version.json')).build;
  const location = new URL('https://planner.test/school/planner-sw.js');
  const address = key => new URL(key, location).href;
  const handlers = {};
  const buckets = new Map();
  const overrides = {};
  const caches = {
    keys: async () => [...buckets.keys()],
    async open(name) {
      if (!buckets.has(name)) buckets.set(name, new Map());
      const entries = buckets.get(name);
      return {
        put: async (key, response) => entries.set(address(key), response.clone()),
        match: async key => entries.get(address(key))?.clone()
      };
    }
  };
  async function fetch(input) {
    const file = new URL(input.url || input, location).pathname.slice('/school/'.length) || 'index.html';
    const type = { '.js': 'application/javascript', '.css': 'text/css', '.html': 'text/html' }[path.extname(file)];
    const content = overrides[file] ?? (type ? read(file) : '');
    return content instanceof Response ? content.clone() : new Response(content, { headers: { 'content-type': type || 'text/plain' } });
  }
  const worker = { location, addEventListener: (name, fn) => { handlers[name] = fn; } };
  vm.runInNewContext(read('sw.js'), {
    self: worker, caches, fetch, Response, Headers, Request, URL, AbortController, setTimeout, clearTimeout
  });
  function install() {
    let pending;
    handlers.install({ waitUntil(promise) { pending = promise; } });
    return pending;
  }
  function navigate(query) {
    let pending;
    handlers.fetch({
      request: new Request(address('index.html' + query), { headers: { accept: 'text/html' } }),
      respondWith(promise) { pending = promise; }
    });
    return pending;
  }
  return { read, build, buckets, overrides, install, navigate };
}

for (const directory of ['app', '.']) {
  test(directory + ' installs a complete launch page and keeps it across a stale update reload', async () => {
    const p = planner(directory);
    await p.install();
    const entry = p.read('index.html');
    p.overrides['index.html'] = entry.replaceAll(p.build, '2026-11-29.76');
    assert.equal(await (await p.navigate('?u=1')).text(), entry);
    p.overrides['index.html'] = entry.replaceAll(p.build, '2099-01-01.1');
    assert.equal(await (await p.navigate('?u=2')).text(), p.overrides['index.html']);
    assert.equal(await (await p.navigate('')).text(), entry);
  });

  test(directory + ' refuses stale HTML, mixed bootstrap files and partial installs', async () => {
    for (const file of ['index.html', 'js/build.js', 'js/halcyon-bundle.js', 'css/app.min.css']) {
      const p = planner(directory);
      p.overrides[file] = p.read(file).replaceAll(p.build, '2026-11-29.76');
      await assert.rejects(p.install(), /build mismatch/);
      for (const entries of p.buckets.values()) {
        assert.equal([...entries.keys()].some(key => key.endsWith('/index.html')), false);
      }
    }
    const p = planner(directory);
    p.overrides['js/halcyon-bundle.js'] = new Response('', { status: 503 });
    await assert.rejects(p.install(), /Missing shell asset/);
  });

  test(directory + ' rejects an older worker before it can replace an installed build', async () => {
    const p = planner(directory);
    p.buckets.set('sp-v910-209901011-shell', new Map([
      ['https://planner.test/school/index.html', new Response('<html></html>')]
    ]));
    await assert.rejects(p.install(), /newer planner shell is installed/);
  });
}
