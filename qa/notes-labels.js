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
  const labels = p.frameLocator('iframe.galaxy-frame').locator('#labels .lbl--linked');
  await labels.first().waitFor();
  const geometry = await labels.evaluateAll(nodes => nodes.filter(n => n.checkVisibility({ checkVisibilityCSS: true }))
    .map(n => { const r = n.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }));
  assert.ok(geometry.length >= 6, 'Expected a populated subject galaxy');
  geometry.forEach((a, index) => geometry.slice(0, index).forEach(b => {
    assert.ok(Math.min(a[2], b[2]) <= Math.max(a[0], b[0]) + 1 ||
      Math.min(a[3], b[3]) <= Math.max(a[1], b[1]) + 1, 'Subject labels overlap');
  }));
  return { visibleLabels: geometry.length };
};
