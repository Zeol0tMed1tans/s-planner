const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { chromium, selectors } = require('playwright-core');
const { profiles, startServer } = require('./browser');
const { screenshots, launches } = require('./visual');

async function main() {
  const selected = (process.env.QA_PROFILES || Object.keys(profiles).join(',')).split(',');
  const stages = (process.env.QA_STAGES || 'functions,buttons,screens,launches').split(',');
  const routes = process.env.QA_ROUTES?.split(',');
  const repeats = Number(process.env.QA_LAUNCHES || 6);
  const jobs = Number(process.env.QA_JOBS || 2);
  if (!selected.every(p => Object.hasOwn(profiles, p)) || !stages.every(s => ['functions','buttons','screens','launches'].includes(s)) ||
      !Number.isInteger(repeats) || repeats < 1 || !Number.isInteger(jobs) || jobs < 1) throw new Error('Invalid QA selection');
  const output = process.env.QA_OUTPUT || await fs.mkdtemp(path.join(os.tmpdir(), 's-planner-evidence-'));
  console.log('Evidence directory', output);
  const server = await startServer();
  let browser, failures = 0;
  try {
    await selectors.register('qa-control', require('./controls'));
    browser = await chromium.launch({ channel: process.env.QA_BROWSER || 'chromium',
      args: ['--enable-unsafe-swiftshader', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] });
    // Complete round one before starting screenshot and startup recording work.
    for (const stage of stages) {
      const queue = [...selected];
      async function work() {
        while (queue.length) {
          const profile = queue.shift();
          const dir = path.join(output, profile);
          await fs.mkdir(dir, { recursive: true });
          const rows = [];
          async function check(name, fn) {
            try { rows.push({ name, passed: true, detail: await fn() }); }
            catch (err) {
              failures++;
              rows.push({ name, passed: false, error: err.message });
              console.error('FAIL', profile, name, err.message);
            }
          }
          try {
            if (stage === 'screens') await screenshots(browser, profile, server.origin, dir, check, routes);
            if (stage === 'launches') await launches(browser, profile, server.origin, dir, check, repeats);
            if (stage === 'functions') await require('./functions').run(browser, profile, server.origin, check, routes);
            if (stage === 'buttons') await require('./buttons').run(browser, profile, server.origin, check, routes);
          } catch (err) { await check('setup', () => { throw err; }); }
          if (!rows.length) await check('selection', () => { throw new Error('No checks matched the selected routes'); });
          await fs.writeFile(path.join(dir, stage + '.json'), JSON.stringify(rows, null, 2) + '\n');
          console.log(profile, stage, rows.filter(r => r.passed).length + '/' + rows.length);
        }
      }
      await Promise.all(Array.from({ length: Math.min(jobs, selected.length) }, work));
    }
  } finally { await browser?.close(); await server.close(); }
  if (failures) process.exitCode = 1;
}
main().catch(err => { console.error(err); process.exitCode = 1; });
