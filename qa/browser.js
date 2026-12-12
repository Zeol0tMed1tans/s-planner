const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { devices } = require('playwright-core');

const profiles = {
  'phone-small': ['iPhone 13', 320, 568], phone: ['iPhone 13', 390, 844],
  'phone-landscape': ['iPhone 13', 844, 390], 'fold-cover': ['Pixel 7', 344, 882],
  'fold-open': ['Pixel 7', 717, 512], 'fold-portrait': ['Pixel 7', 512, 717],
  ipad: ['iPad (gen 7)', 820, 1180], 'ipad-landscape': ['iPad (gen 7)', 1180, 820],
  laptop: ['Desktop Chrome', 1280, 720], desktop: ['Desktop Chrome', 1920, 1080]
};

async function startServer() {
  const data = await fs.mkdtemp(path.join(os.tmpdir(), 's-planner-qa-'));
  const child = spawn(process.execPath, ['server.js'], {
    cwd: path.join(__dirname, '..'), env: { ...process.env, DATA_DIR: data, PORT: '0', HOST: '127.0.0.1' },
    stdio: ['ignore', 'pipe', 'inherit']
  });
  const stopped = once(child, 'exit');
  const address = new Promise((resolve, reject) => {
    let output = '';
    child.stdout.on('data', chunk => {
      output += chunk;
      const match = output.match(/listening on (http:\/\/127\.0\.0\.1:\d+)/);
      if (match) resolve(match[1]);
    });
    child.once('error', reject);
    child.once('exit', () => reject(new Error('Local QA relay exited before startup')));
  });
  return { origin: await address, async close() {
    child.kill(); await stopped; await fs.rm(data, { recursive: true, force: true });
  } };
}

async function context(browser, profile, origin, options = {}, skipGuide = true) {
  const [device, width, height] = profiles[profile];
  const c = await browser.newContext({ ...devices[device], viewport: { width, height }, screen: { width, height },
    deviceScaleFactor: 1, colorScheme: 'light', locale: 'en-US', serviceWorkers: 'block', ...options });
  c.setDefaultTimeout(15000);
  c.setDefaultNavigationTimeout(30000);
  await c.route(/^https?:\/\//, route =>
    new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  if (skipGuide) await c.addInitScript(() => {
    if (location.protocol === 'http:') localStorage.setItem('samsplanner.guide.v901.seen', '1');
  });
  return c;
}

async function open(c, origin) {
  const p = await c.newPage();
  await p.goto(origin, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.App?.state?.lastRendered > 0);
  return p;
}

async function routes(p) {
  await p.evaluate(() => new Promise(resolve => window.App.ensureToolsLoaded ? App.ensureToolsLoaded(resolve) : resolve()));
  const tools = await p.evaluate(() => Tools.registry.filter(t => !Tools.RETIRED.includes(t.id)).map(t => 'tool/' + t.id));
  return ['calendar', 'notes', 'timetable', 'homework', 'homework/todo', 'finished', 'grades', 'tools',
    'settings', 'settings/appearance', 'settings/data', 'settings/grades', 'settings/about', 'help', 'changelog', ...tools];
}

async function openGalaxy(p) {
  if (await p.locator('[data-testid=fast-notes-list]').isVisible()) await p.locator('#notes-mode-btn').click();
  await p.frameLocator('iframe.galaxy-frame').locator('#galQuick.show').waitFor({ timeout: 20000 });
}

async function visit(p, route) {
  const [section, arg] = route.split('/');
  const view = section === 'notes' ? 'folio' : section;
  await p.evaluate(([v, a]) => App.go(v, a), [view, arg || (view === 'settings' ? 'general' : '')]);
  const actual = await p.evaluate(() => [App.state.view, App.state.toolId]);
  assert.equal(actual[0], view);
  if (view === 'tool') assert.equal(actual[1], arg);
  if (view === 'folio') await p.locator('[data-testid=fast-notes-list]:visible,iframe.galaxy-frame:visible').first().waitFor();
  else {
    const main = p.locator('#view-root');
    assert.ok((await main.innerText()).trim().length > 10, 'empty view ' + route);
    assert.equal(await main.getByText(await p.evaluate(() => I18N.t('err_view')), { exact: true }).count(), 0);
  }
}

module.exports = { context, open, openGalaxy, profiles, routes, startServer, visit };
