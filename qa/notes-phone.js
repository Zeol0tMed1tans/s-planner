const assert = require('node:assert/strict');
const { openGalaxy, visit } = require('./browser');

async function checkBars(p) {
  const clipped = await p.evaluate(() => {
    const labels = document.querySelectorAll('#topbar-title, #notes-mode-btn, #tabbar > button > span:not(.badge)');
    return [...labels].filter(el => {
      const r = el.getBoundingClientRect(), parent = el.parentElement.getBoundingClientRect();
      return r.width && (r.left < 0 || r.right > innerWidth + 1 || r.left < parent.left - 1 ||
        r.right > parent.right + 1 || el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1);
    }).map(el => el.textContent);
  });
  assert.deepEqual(clipped, [], 'Clipped navigation labels');
}

module.exports = async function phoneNotes(p) {
  const downloads = [];
  p.on('request', req => {
    if (/\/(folio-bundle\.js|galaxy\.html|galaxy-engine\.js|andromeda-m31\.bin)\b/.test(req.url())) downloads.push(req.url());
  });
  await visit(p, 'settings/appearance');
  await p.getByRole('button', { name: 'GNOME', exact: true }).click();
  await visit(p, 'calendar');
  await checkBars(p);
  await p.locator('#sidebar-toggle').click();
  const close = p.locator('#sidebar .sidebar__close');
  await close.waitFor();
  await p.waitForFunction(() => Math.abs(document.getElementById('sidebar').getBoundingClientRect().left) < 1);
  assert.ok(await close.evaluate(el => {
    const menu = el.closest('#sidebar').getBoundingClientRect();
    const b = el.getBoundingClientRect(), x = el.querySelector('svg').getBoundingClientRect();
    return Math.abs(menu.width - innerWidth) < 1 && Math.abs(menu.height - innerHeight) < 1 &&
      Math.abs(b.left + b.width / 2 - x.left - x.width / 2) <= 1 &&
      Math.abs(b.top + b.height / 2 - x.top - x.height / 2) <= 1;
  }), 'Menu must fill the viewport with a centred close icon');
  await close.click();

  const subject = await p.evaluate(() => {
    const course = Store.addSubject({ name: 'Astronomy', color: '#3568c8' }).subject;
    for (let i = 0; i < 14; ++i) Store.add('folio_note', {
      title: 'Reading ' + i, subjectId: '', tags: [], body: 'Introduction', updated: Date.now() - i * 1000
    });
    return 'ps_' + course.id;
  });
  await p.locator('#tabbar [data-view=folio]').click();
  const list = p.locator('.fastnotes');
  await list.waitFor();
  await checkBars(p);
  await p.mouse.move(120, 310);
  await p.mouse.wheel(0, 600);
  await p.waitForFunction(() => document.querySelector('.fastnotes').getBoundingClientRect().top < 0);
  await list.locator('.fastnotes__actions button').click();
  const dialog = p.locator('.dlg').last();
  const save = dialog.locator('.dlg__actions .btn--primary');
  await dialog.locator('input[name=title]').fill('Constellations');
  await dialog.locator('select').selectOption(subject);
  await dialog.locator('textarea').fill('Find Lyra');
  await save.click();
  const item = list.locator('.fastnotes__item').filter({ hasText: 'Constellations' });
  await item.locator('.fastnotes__star').click();
  await list.locator('.fastnotes__filters select').selectOption(subject);
  await list.locator('.fastnotes__filters button').click();
  const search = list.locator('input[type=search]');
  await search.fill('Orion');
  await list.locator('.fastnotes__empty').waitFor();
  await search.fill('Lyra');
  assert.equal(await list.locator('.fastnotes__item').count(), 1);
  await item.click();
  await dialog.locator('textarea').fill('Find Lyra and Vega');
  await save.click();
  await item.getByText('Find Lyra and Vega').waitFor();
  assert.deepEqual(downloads, [], 'Fast List should not fetch Galaxy assets');
  await openGalaxy(p);
  await checkBars(p);
  await p.locator('#notes-mode-btn').click();
  await item.waitFor();
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.App?.state?.lastRendered);
  await visit(p, 'notes');
  await item.getByText('Find Lyra and Vega').waitFor();
  assert.equal(await item.locator('.fastnotes__star').getAttribute('aria-pressed'), 'true');
  assert.equal(await item.locator('.fastnotes__subj').innerText(), 'Astronomy');
  await item.click();
  await dialog.locator('.dlg__actions .btn--danger').click();
  await item.waitFor({ state: 'detached' });
};
