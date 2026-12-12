const assert = require('node:assert/strict');
const { context, open, openGalaxy, routes, visit } = require('./browser');
const { seed } = require('./functions');

// Use a fresh document and the same fixture for each click. Deleting a test
// record, switching language, or opening a modal cannot hide the next control.
async function run(browser, profile, origin, check, filter) {
  const c = await context(browser, profile, origin, { reducedMotion: 'reduce' });
  try {
    const p = await open(c, origin);
    await seed(p);
    await p.evaluate(() => Store.flush());
    const fixture = await p.evaluate(() => Object.fromEntries(Object.entries(localStorage)));
    await c.addInitScript(data => {
      if (self === top && location.protocol === 'http:') {
        localStorage.clear();
        for (const [k, v] of Object.entries(data)) localStorage.setItem(k, v);
      }
      window.print = () => {};
      window.qaListeners = new WeakSet();
      const add = EventTarget.prototype.addEventListener;
      EventTarget.prototype.addEventListener = function(type, ...args) {
        if (['click','pointerdown','mousedown','touchstart','pointerup','mouseup','touchend'].includes(type)) window.qaListeners.add(this);
        return add.call(this, type, ...args);
      };
    }, fixture);
    const errors = [];
    p.on('pageerror', err => errors.push(err.message));
    c.on('page', popup => { if (popup !== p) popup.close().catch(() => {}); });
    const catalog = await routes(p);
    async function scan(route) {
      // Shell buttons that change by view are included. The off-canvas menu
      // has its own open state, inspected after the menu button is clicked.
      let serial = 0;
      async function reset(region) {
        const url = origin + '/index.html?qa=' + (++serial) + '#' + route;
        try { await p.goto(url, { waitUntil: 'domcontentloaded' }); }
        catch (err) {
          if (!/ERR_ABORTED|interrupted by another navigation/.test(err.message)) throw err;
          await p.goto(url, { waitUntil: 'domcontentloaded' });
        }
        await p.waitForFunction(() => window.App?.state?.lastRendered > 0);
        if (route.startsWith('tool/')) await p.evaluate(() => new Promise(resolve => App.ensureToolsLoaded(resolve)));
        if (route === 'notes') await p.locator('[data-testid=fast-notes-list], iframe.galaxy-frame').first().waitFor();
        if (route === 'notes' && (region === 'galaxy' || !await p.locator('[data-testid=fast-notes-list]').isVisible())) {
          await openGalaxy(p);
          const galaxy = p.frameLocator('iframe.galaxy-frame');
          await galaxy.locator('#galQuick.show').waitFor({ timeout: 20000 });
          await galaxy.locator('#labels').getByText('QA Astronomy', { exact: true }).first().waitFor();
        }
        if (region === '#sidebar' && await p.locator('#sidebar-toggle').isVisible()) {
          await p.locator('#sidebar-toggle').click();
          await p.locator('#sidebar.is-open').waitFor();
        }
      }
      const regions = ['#view-root'];
      if (['calendar','notes','homework'].includes(route)) regions.push('#topbar');
      if (route === 'calendar') regions.push('#sidebar', '#tabbar');
      if (route === 'notes') regions.push('galaxy');
      for (const region of regions) {
        // The Notes engine keeps the inactive editor and its toolbar mounted
        // off-screen. Start from the active star labels and galaxy action bar.
        const frame = region === 'galaxy' ? p.frameLocator('iframe.galaxy-frame') : p;
        const root = frame.locator(region === 'galaxy' ? 'body' : region);
        const selector = region === 'galaxy' ? '#galQuick.show button, #labels [role=button]' : 'button, [role=button]';
        const locate = (...args) => root.locator('qa-control=' + JSON.stringify([selector, ...args]));
        await reset(region);
        const items = await locate().evaluateAll(nodes => {
          const seen = new Map();
          return nodes.map((n, index) => {
            const label = n.getAttribute('aria-label') || n.title || n.textContent.trim().replace(/\s+/g,' ').slice(0,80) || n.id || n.className;
            const occurrence = seen.get(label) || 0;
            seen.set(label, occurrence + 1);
            return { index, label, occurrence };
          });
        });
        for (const item of items) {
          await check([route, region, item.index, item.label].join(' / '), async () => {
            await reset(region);
            const target = locate(item.label, item.occurrence);
            const info = await target.evaluate(n => {
              const ancestors = [];
              for (let el = n; el && el !== document.body; el = el.parentElement) ancestors.push(el);
              return { tool: n.getAttribute('data-tool'), label: n.getAttribute('aria-label') || n.title || n.textContent.trim().replace(/\s+/g,' ').slice(0,80) || n.id || n.className,
                handler: ancestors.some(el => window.qaListeners.has(el) || el.onclick || el.onpointerdown || el.onmousedown ||
                  el.matches('a[href],label,button[type=submit],button[type=reset]')) };
            });
            assert.equal(info.label, item.label, 'Control changed before click');
            errors.length = 0;
            // Fixed navigation may cover the bottom edge of an otherwise visible control.
            await target.evaluate(n => n.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' }));
            await target.click();
            if (route === 'tools' && info.tool) {
              await p.waitForFunction(id => App.state.view === 'tool' && App.state.toolId === id, info.tool);
            }
            assert.ok(info.handler, 'No activation handler or native action');
            assert.deepEqual(errors, []);
          });
        }
      }
      console.log(profile, 'buttons', route);
    }
    for (const route of catalog) {
      if (filter && !filter.includes(route)) continue;
      try { await scan(route); }
      catch (err) { await check(route + ' / setup', () => { throw err; }); }
    }
  } finally { await c.close(); }
}
module.exports = { run };
