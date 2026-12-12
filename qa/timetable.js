const assert = require('node:assert/strict');
const { visit } = require('./browser');

module.exports = async function timetable(p) {
  const name = 'QA Ceramics';
  const text = [
    'Mon|2|QA Ceramics|Ms Grey|B21',
    'Mon|3|QA Ceramics|Ms Grey|B21',
    'Tue|4|QA Ceramics|Ms Grey|B21|odd',
    'Tue|4|QA Ceramics|Ms Grey|B21|even'
  ].join('\n');
  async function importSheet() {
    await visit(p, 'timetable');
    await p.getByRole('button', { name: 'Import', exact: true }).click();
    await p.locator('.ttimp__paste').fill(text);
    await p.getByRole('button', { name: 'Fill the grid from this text' }).click();
    await p.getByRole('button', { name: 'Import timetable', exact: true }).click();
    await p.locator('.ttimp').waitFor({ state: 'detached' });
  }
  const courses = () => p.evaluate(name => Store.activeSubjects().filter(s => s.name === name), name);
  const entries = id => p.evaluate(id => Store.all('timetable').filter(r => r.subjectId === id), id);
  await importSheet();
  const [subject] = await courses();
  assert.ok(subject);
  await p.evaluate(id => Store.patch('subjects', id, { code: 'CER-11' }), subject.id);
  await importSheet();
  assert.equal((await courses()).length, 1);
  assert.deepEqual((await entries(subject.id)).map(r => r.week).sort(), ['A', 'B', 'all', 'all']);
  const lesson = p.locator('.ttday__row:visible,.tt__cell:visible').filter({ hasText: name }).first();
  async function edit(alternating) {
    if (alternating) await p.getByRole('button', { name: /QA Ceramics.*Period 4|Period 4.*QA Ceramics/i }).first().click();
    else await lesson.click();
    return p.locator('.dlg').filter({ has: p.locator('[name=teacher]') }).last();
  }
  let dlg = await edit();
  await dlg.locator('[name=teacher]').fill('Ms Green');
  await dlg.getByRole('button', { name: 'Save', exact: true }).click();
  assert.equal((await courses())[0].teacher, 'Ms Green');
  assert.ok((await entries(subject.id)).every(r => r.teacher === 'Ms Green'));
  await visit(p, 'tool/subjects');
  await p.getByRole('button', { name: 'Edit: ' + name, exact: true }).click();
  dlg = p.locator('.dlg').filter({ has: p.locator('[name=room]') }).last();
  await dlg.locator('[name=room]').fill('C22');
  await dlg.getByRole('button', { name: 'Save', exact: true }).click();
  assert.ok((await entries(subject.id)).every(r => r.room === 'C22'));
  await visit(p, 'timetable');
  const confirm = p.locator('.dlg').filter({ hasText: 'Confirm lesson removal' }).last();
  for (const [choice, remaining] of [['Cancel', 4], ['Remove this lesson', 3], ['Remove all lessons for this subject', 0]]) {
    dlg = await edit(choice !== 'Remove all lessons for this subject');
    await dlg.getByRole('button', { name: 'Clear', exact: true }).click();
    await confirm.getByRole('button', { name: choice, exact: true }).click();
    await confirm.waitFor({ state: 'detached' });
    assert.equal((await entries(subject.id)).length, remaining);
  }
  assert.equal((await courses())[0].id, subject.id);
};
