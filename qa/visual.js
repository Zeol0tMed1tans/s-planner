const assert = require('node:assert/strict');
const path = require('node:path');
const { context, open, openGalaxy, profiles, routes, visit } = require('./browser');

async function screenshots(browser, profile, origin, dir, check, filter) {
  const c = await context(browser, profile, origin);
  try {
    const page = await open(c, origin);
    let app = page;
    const phone = /^(phone|fold)/.test(profile);
    if (phone) {
      await page.goto(origin + '/phone.html', { waitUntil: 'domcontentloaded' });
      const iframe = page.locator('.viewport iframe');
      app = await (await iframe.elementHandle()).contentFrame();
      await app.waitForFunction(() => window.App?.state?.lastRendered > 0);
    }
    await require('./functions').seed(app);
    const views = await routes(app);
    for (const route of views) {
      if (filter && !filter.includes(route)) continue;
      await check('screen/' + route, async () => {
        await visit(app, route);
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        const size = await app.evaluate(() => ({
          viewport: innerWidth, content: document.documentElement.scrollWidth, height: innerHeight
        }));
        const file = 'screen-' + route.replace('/', '-') + '.jpg';
        await page.screenshot({ path: path.join(dir, file), type: 'jpeg', quality: 66, animations: 'disabled' });
        if (route === 'notes') {
          await openGalaxy(app);
          const frame = await (await app.locator('iframe.galaxy-frame').elementHandle()).contentFrame();
          await frame.waitForFunction(() => window.StudyGalaxy?.getAndromedaState().ready, null, { timeout: 30000 });
          await frame.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
          await page.screenshot({ path: path.join(dir, 'notes-galaxy.jpg'), type: 'jpeg', quality: 75, animations: 'disabled' });
        }
        assert.ok(size.content <= size.viewport + 1, 'Page overflows horizontally: ' + JSON.stringify(size));
        assert.equal(size.viewport, profiles[profile][1], 'Unexpected layout viewport width');
        return { file, entry: phone ? 'phone.html' : 'index.html', ...size };
      });
    }
  } finally { await c.close(); }
}

async function launches(browser, profile, origin, dir, check, repeats) {
  const build = require('../app/version.json');
  const c = await context(browser, profile, origin, { serviceWorkers: 'allow', recordVideo: { dir } }, false);
  await c.addInitScript(() => {
    window.qaLaunchAlerts = [];
    const watch = new MutationObserver(() => {
      const warning = document.querySelector('#update-bar, #safe-mode, .dlg');
      if (warning && /update|recover|V8\.1\.47/i.test(warning.innerText)) window.qaLaunchAlerts.push(warning.innerText.slice(0, 120));
    });
    watch.observe(document, { subtree: true, childList: true });
  });
  try {
    for (let i = 1; i <= repeats; i++) {
      await check('launch/' + i, async () => {
        const offline = i % 2 === 0;
        await c.setOffline(offline);
        const p = await c.newPage();
        const video = p.video();
        const file = 'launch-' + i + (offline ? '-offline' : '-online') + '.webm';
        try {
          await p.goto(origin + '/index.html', { waitUntil: 'domcontentloaded', timeout: 15000 });
          await p.waitForFunction(() => navigator.serviceWorker.controller && window.App?.state?.lastRendered > 0, null, { timeout: 15000 });
          // The shell schedules its automatic update check 1.2 s after boot.
          await p.waitForTimeout(2600);
          const skip = p.locator('.guide-card').getByRole('button', { name: /skip/i });
          if (await skip.isVisible()) await skip.click();
          const launch = await p.evaluate(() => ({
            build: Update.current(), version: Update.version(), newest: localStorage.getItem('sp.build.maxBooted'),
            root: App.state.view, alerts: window.qaLaunchAlerts
          }));
          assert.equal(launch.build, build.build);
          assert.equal(launch.newest, build.build);
          assert.equal(launch.version, build.version);
          assert.deepEqual(launch.alerts, []);
          return { file, offline, ...launch };
        } finally {
          await p.close();
          await video.saveAs(path.join(dir, file));
          await video.delete();
        }
      });
    }
  } finally { await c.close(); }
}

module.exports = { screenshots, launches };
