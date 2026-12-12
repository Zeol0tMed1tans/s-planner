const assert = require('node:assert/strict');
const { openGalaxy, visit } = require('./browser');

module.exports = async function notesLabels(p) {
  await p.evaluate(() => {
    const names = ['Literature','Biology','Honours Mathematics','Honours Chemistry','Honours Physics','Computer Science','Visual Arts','Spanish','History','Music','CAS','Pottery'];
    names.forEach((name, i) => {
      const subject = Store.addSubject({ name, color: U.PALETTE[i % U.PALETTE.length] }).subject;
      Store.add('folio_note', { title: name + ' notebook', subjectId: 'ps_' + subject.id, body: 'Practice', tags: [] });
    });
  });
  await visit(p, 'notes');
  await openGalaxy(p);
  const labels = p.frameLocator('iframe.galaxy-frame').locator('#labels .lbl--placed');
  await labels.first().waitFor();
  const frame = p.frames().find(f => f.url().includes('/galaxy.html'));
  await frame.waitForFunction(() => window.StudyGalaxy?.getAndromedaState().ready, null, { timeout: 30000 });
  const { mainN, mobileTurbo } = await frame.evaluate(() => StudyGalaxy.getAndromedaState());
  assert.ok(mainN > 0 && !mobileTurbo, 'Phone did not render the M31 catalogue');
  assert.ok(await labels.evaluateAll(nodes => nodes.every(n => getComputedStyle(n, '::after').content === 'none')),
    'Unexpected connector on a phone subject');
  const geometry = await labels.evaluateAll(nodes => nodes.filter(n => n.checkVisibility({ checkVisibilityCSS: true }))
    .map(n => { const r = n.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }));
  assert.ok(geometry.length >= 6, 'Expected a populated subject galaxy');
  geometry.forEach((a, index) => geometry.slice(0, index).forEach(b => {
    assert.ok(Math.min(a[2], b[2]) <= Math.max(a[0], b[0]) + 1 ||
      Math.min(a[3], b[3]) <= Math.max(a[1], b[1]) + 1, 'Subject labels overlap');
  }));
  return { visibleLabels: geometry.length, mainN };
};
