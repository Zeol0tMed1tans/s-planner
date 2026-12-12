const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { context, open, openGalaxy, routes, visit } = require('./browser');

const course = 'QA Astronomy';
const task = 'Measure the orbital period';

async function seed(p) {
  await p.evaluate(([name, title]) => {
    const s = Store.activeSubjects().find(s => s.name === name) || Store.addSubject({ name, color: '#3574c6' }).subject;
    const existing = Store.all('homework').find(h => h.title === title);
    if (existing) Store.patch('homework', existing.id, { dueDate: U.today(), estMinutes: 20 });
    else
      Store.add('homework', { title, subjectId: s.id, category: 'homework', status: 'open', dueDate: U.today(), estMinutes: 20 });
    Store.setSettings({ showWeekends: true });
    if (!Store.all('timetable').length) Store.add('timetable', {
      day: U.mondayIndex(U.today()), periodId: Store.all('periods')[0].id, week: 'all', subjectId: s.id
    });
  }, [course, task]);
}

async function subjectHomework(p) {
  await visit(p, 'tool/subjects');
  await p.getByRole('button', { name: 'New subject', exact: true }).first().click();
  const dialog = p.locator('.dlg').last();
  await dialog.locator('[name=name]').fill(course);
  await dialog.locator('.dlg__actions .btn--primary').click();
  await visit(p, 'homework');
  await p.getByRole('button', { name: 'New task', exact: true }).first().click();
  await dialog.locator('input[name=title]').fill(task);
  await dialog.getByRole('button', { name: course, exact: true }).first().click();
  await dialog.locator('.dlg__actions .btn--primary').click();
  await p.waitForFunction(([name, title]) => Store.all('homework').some(h =>
    h.title === title && Store.subjectName(h.subjectId) === name), [course, task]);
}

async function note(p) {
  await visit(p, 'notes');
  await openGalaxy(p);
  const galaxy = p.frameLocator('iframe.galaxy-frame');
  await galaxy.locator('#gqNewNote').click();
  await galaxy.locator('#nnTitle').fill('Spectral lines');
  await galaxy.locator('#nnSubject').selectOption({ label: course });
  await galaxy.locator('#nnCreate').click();
  await p.waitForFunction(name => {
    const subject = Store.activeSubjects().find(s => s.name === name);
    return Store.all('folio_note').some(n => n.title === 'Spectral lines' && n.subjectId === 'ps_' + subject.id);
  }, course);
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.Store?.all('folio_note').some(n => n.title === 'Spectral lines'));
  await visit(p, 'notes');
  await openGalaxy(p);
  await galaxy.locator('#gqList').click();
  await p.locator('.row__title').filter({ hasText: /^Spectral lines$/ }).click();
  await p.locator('.doc__title').filter({ hasText: /^Spectral lines$/ }).waitFor();
}

async function sync(p, browser, profile, origin) {
  await visit(p, 'homework');
  const peer = await context(browser, profile, origin);
  try {
    const q = await open(peer, origin);
    const pair = await p.evaluate(() => SYNC.pair(SYNC.newPairCode(), location.origin));
    await q.evaluate(code => SYNC.pair(code, location.origin), pair.code);
    await q.waitForFunction(([course, task]) => Store.all('homework').some(h => h.title === task &&
      Store.subjectName(h.subjectId) === course), [course, task], { polling: 150, timeout: 15000 });
    const id = await q.evaluate(title => {
      const h = Store.all('homework').find(h => h.title === title);
      Store.patch('homework', h.id, { desc: 'Confirmed on peer' }); return h.id;
    }, task);
    await p.waitForFunction(id => Store.get('homework', id)?.desc === 'Confirmed on peer', id, { polling: 150, timeout: 15000 });
    await visit(p, 'tool/transfer');
    const name = 'observation.txt', content = 'Two local devices, one observation.';
    await p.locator('.dropzone input[type=file]').setInputFiles({ name, mimeType: 'text/plain', buffer: Buffer.from(content) });
    await p.locator('.filerow').filter({ hasText: name }).waitFor();
    await visit(q, 'tool/transfer');
    const file = q.locator('.filerow').filter({ hasText: name });
    const downloadButton = file.getByRole('button', { name: /download/i });
    await downloadButton.waitFor();
    const [download] = await Promise.all([
      q.waitForEvent('download'),
      downloadButton.click()
    ]);
    assert.equal(await fs.readFile(await download.path(), 'utf8'), content);
    await file.getByRole('button', { name: /delete/i }).click();
    await file.waitFor({ state: 'detached' });
  } finally { await peer.close(); }
}

async function plannerActions(p) {
  await visit(p, 'calendar');
  await p.getByRole('button', { name: 'Agenda', exact: true }).click();
  await p.locator('#view-root').getByText(task, { exact: true }).first().waitFor();
  await visit(p, 'homework/todo');
  const compose = p.locator('.todo-compose');
  await compose.getByRole('button', { name: course, exact: true }).click();
  await compose.locator('input[type=text]').fill('Review the spectrum');
  await compose.locator('input[type=text]').press('Enter');
  const item = p.locator('.todo-item').filter({ hasText: 'Review the spectrum' });
  await item.locator('.todo-check').click();
  await p.waitForFunction(name => Store.all('todos').some(t => t.done && Store.subjectName(t.subjectId) === name), course);
  await visit(p, 'homework');
  await p.locator('.task--homework').filter({ hasText: task }).locator('.task__check').first().click();
  await p.getByRole('button', { name: 'Enter score', exact: true }).click();
  const score = p.locator('.dlg').filter({ has: p.locator('input[name=value]') });
  await score.locator('input[name=value]').fill('93');
  await score.locator('.dlg__actions .btn--primary').click();
  await visit(p, 'finished');
  await p.locator('#view-root').getByText(task, { exact: true }).first().waitFor();
  await visit(p, 'grades');
  await p.locator('#view-root').getByText(/93/).first().waitFor();
}

async function navigation(p) {
  for (const skin of ['Original', 'GNOME']) {
    await visit(p, 'settings/appearance');
    const name = skin === 'Original' ? 'S-Planner (original)' : skin;
    await p.getByRole('button', { name, exact: true }).click();
    const menu = p.locator('#sidebar-toggle'), sidebar = p.locator('#sidebar');
    await sidebar.evaluate(async el => {
      await new Promise(requestAnimationFrame);
      await Promise.all(el.getAnimations().map(anim => anim.finished.catch(() => {})));
    });
    const offscreen = await sidebar.evaluate(el => {
      const r = el.getBoundingClientRect();
      return r.right <= 1 || getComputedStyle(el).visibility === 'hidden';
    });
    assert.equal(await sidebar.getAttribute('inert') !== null, offscreen, skin + ' visible sidebar must accept input');
    if (offscreen) await menu.click();
    await sidebar.getByRole('button', { name: 'Help', exact: true }).click();
    assert.equal(await p.evaluate(() => App.state.view), 'help');
  }
}

async function focus(p) {
  await visit(p, 'tool/units');
  await p.locator('#view-root input[type=number]:visible').fill('2500');
  await visit(p, 'tool/percent');
  const fields = p.locator('#view-root input[type=number]:visible');
  assert.equal(await fields.nth(0).inputValue(), '80');
  await fields.nth(1).fill('100');
  await p.evaluate(() => App.refresh());
  assert.equal(await fields.nth(0).inputValue(), '80');
  assert.equal(await fields.nth(1).inputValue(), '100');
  assert.equal(await fields.nth(1).evaluate(n => document.activeElement === n), true);
}

async function toolCase(p, id) {
  const main = p.locator('#view-root');
  const button = name => main.getByRole('button', { name, exact: true }).first().click();
  const field = (i, value) => main.locator('input:visible,textarea:visible').nth(i).fill(value);
  const has = async text => { await main.getByText(text, { exact: false }).first().waitFor(); };
  const row = (collection, key, value) => p.waitForFunction(([c,k,v]) => Store.all(c).some(r => r[k] === v), [collection,key,value]);
  const dialog = p.locator('.dlg').last();
  const create = async (trigger, fields, collection, key, value) => {
    await button(trigger);
    for (const [name, val] of Object.entries(fields)) await dialog.locator('[name="' + name + '"]').fill(val);
    await dialog.locator('.dlg__actions .btn--primary').click();
    await row(collection, key, value);
  };
  switch (id) {
    case 'timetable': await button('Next week'); await button('Today'); await has(course); break;
    case 'dayplan': await field(0, '18:00'); await has(task); await has('18:00'); break;
    case 'workload': await has('20m'); break;
    case 'matrix': await has(task); break;
    case 'countdown': await create('New countdown', { title: 'Exam day' }, 'countdowns', 'title', 'Exam day'); break;
    case 'revision': await button('+ Test'); await dialog.locator('input[name=title]').waitFor(); await dialog.locator('.dlg__close').click(); break;
    case 'freetime': await has('Period 2'); break;
    case 'pomodoro': case 'stopwatch': await button('Start'); await button('Pause'); await button('Reset'); break;
    case 'studylog': await create('+ Add', { minutes: '28' }, 'studySessions', 'minutes', 28); break;
    case 'habit': await create('+ Add', { name: 'Review stars' }, 'habits', 'name', 'Review stars'); break;
    case 'sleep': await button('I will go to bed at'); await has('wake'); break;
    case 'calc':
      for (const k of ['AC','7','+','2','=']) await button(k);
      assert.equal(await main.locator('.calc__result').innerText(), '9'); break;
    case 'solver': await field(2, '4'); await has('4.000000'); break;
    case 'ftable': await field(0, 'x+10'); await has('13'); break;
    case 'basen': await field(0, '26'); assert.equal(await main.locator('input').nth(1).inputValue(), '1A'); break;
    case 'complex': await button('+'); await has('4 + 2i'); break;
    case 'stats': await field(0, '2,6,10'); await has('6.000000'); break;
    case 'units': await field(0, '2500'); await has('2.5'); break;
    case 'percent': await field(1, '100'); assert.equal(parseFloat(await main.locator('.solverrow b').first().innerText()), 25); break;
    case 'subjects': await has(course); break;
    case 'attendance': await button('Present'); await row('attendance', 'status', 'present'); break;
    case 'reading': await create('+ Add', { title: 'Sky atlas', pages: '18' }, 'reading', 'pages', 18); break;
    case 'budget': await create('+ Add', { amount: '12' }, 'budget', 'amount', 12); break;
    case 'report':
      await p.evaluate(() => { window.print = () => { window.qaPrinted = true; }; });
      await button('Print / PDF'); assert.ok(await p.evaluate(() => window.qaPrinted)); break;
    case 'gpacalc':
      await main.getByPlaceholder('0–100 / A+…F').first().fill('A');
      await main.getByPlaceholder('0–100 / A+…F').first().press('Tab');
      await has('4.0'); break;
    case 'update': {
      const version = await p.evaluate(() => window.APP_VERSION);
      await button('Preview ' + version);
      await dialog.getByText(version, { exact: true }).first().waitFor();
      assert.ok((await dialog.locator('p').count()) > 0);
      await dialog.locator('.dlg__close').click();
      await button('Check now'); await has('Up to date'); break;
    }
    case 'printhub': {
      const [saved] = await Promise.all([
        p.waitForEvent('download'),
        main.getByRole('button', { name: /Export calendar/ }).click()
      ]);
      assert.match(saved.suggestedFilename(), /\.ics$/); break;
    }
    case 'flashcards': await create('+ New card', { front: 'Closest star?', back: 'Sun' }, 'flashcards', 'front', 'Closest star?'); break;
    case 'vocab': await create('+ Add', { word: 'orbit', meaning: 'curved path' }, 'vocab', 'word', 'orbit'); break;
    case 'formulas': await has('Discriminant'); await has('b²'); break;
    case 'elements': await main.getByRole('button', { name: /2 Helium/ }).first().click(); await dialog.getByText('Helium', { exact: false }).first().waitFor(); await dialog.locator('.dlg__close').click(); break;
    case 'cite': await button('APA'); await field(0, 'Kepler'); await field(1, 'Astronomy'); await has('Kepler'); break;
    case 'wordcount': await field(0, 'The stars shine.'); await has('3'); break;
    case 'quizgen': await button('Generate questions'); assert.equal(await main.locator('ol').first().locator('li').count(), 5); break;
    case 'picker': await field(0, 'Ada\nLee'); await button('Make groups'); await has('Ada'); break;
    case 'dice': await field(0, '13'); await field(1, '13'); await button('Generate'); await has('13'); break;
    case 'scratch': await field(0, 'Observation log'); await p.waitForFunction(() => Store.settings().scratch === 'Observation log'); break;
    case 'graph': await button('x²'); await has('y(1) = 1'); break;
    case 'mistakes': await field(0, 'Parallax'); await field(1, 'Wrong units'); await field(2, 'Use arcseconds');
      await button('Save mistake'); await row('mistakes', 'topic', 'Parallax'); break;
    case 'essay': await field(0, 'Planet formation'); await field(1, 'Dust gathers'); await button('Save outline');
      await row('essays', 'title', 'Planet formation'); break;
    case 'transfer': await button('Refresh'); await has('Send a file'); break;
    default: throw new Error('Add a functional case for the new tool ' + id);
  }
}

async function run(browser, profile, origin, check, filter) {
  const c = await context(browser, profile, origin);
  try {
    const p = await open(c, origin);
    const catalog = await routes(p);
    if (filter && filter.some(r => r !== 'sync' && !catalog.includes(r))) throw new Error('Unknown route filter');
    const errors = [];
    p.on('pageerror', err => errors.push(err.message));
    if (!filter || filter.includes('homework')) await check('homework/create-with-subject', () => subjectHomework(p));
    await seed(p);
    if (!filter || filter.includes('timetable'))
      await check('timetable/import-reimport-linked-edits-and-removal', () => require('./timetable')(p));
    if (!filter || filter.includes('notes')) await check('notes/create-and-reopen', () => note(p));
    if (!filter || filter.includes('sync')) await check('sync/linked-homework-roundtrip', () => sync(p, browser, profile, origin));
    for (const route of catalog) {
      if (!route.startsWith('tool/') || (filter && !filter.includes(route))) continue;
      await check(route, async () => {
        await visit(p, route);
        try { await toolCase(p, route.slice(5)); }
        finally {
          const close = p.locator('.dlg.is-in .dlg__close:visible').last();
          if (await close.count()) await close.click();
        }
      });
    }
    if (!filter || filter.includes('tool/percent')) await check('focus/same-route-and-navigation', () => focus(p));
    if (!filter || filter.some(r => ['calendar','homework/todo','finished','grades'].includes(r)))
      await check('planner/calendar-todo-score-grades', () => plannerActions(p));
    if (!filter || filter.includes('settings/appearance'))
      await check('navigation/drawer-and-fixed-sidebar', () => navigation(p));
    if (['phone-small', 'phone', 'fold-cover'].includes(profile) && (!filter || filter.includes('notes')))
      await check('notes/gnome-phone-menu-and-fast-list', async () => {
        const fresh = await context(browser, profile, origin);
        try { await require('./notes-phone')(await open(fresh, origin)); }
        finally { await fresh.close(); }
      });
    if (profile === 'phone' && (!filter || filter.includes('notes')))
      await check('notes/populated-phone-labels', async () => {
        const fresh = await context(browser, profile, origin);
        try { return await require('./notes-labels')(await open(fresh, origin)); }
        finally { await fresh.close(); }
      });
    await check('uncaught-errors', () => assert.deepEqual(errors, []));
  } finally { await c.close(); }
}
module.exports = { run, seed };
