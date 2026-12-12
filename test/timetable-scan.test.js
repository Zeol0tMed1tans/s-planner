const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

function timetablePage() {
  const page = { width: 600, height: 500, items: [], hLines: [25, 75, 180, 355], vLines: [0, 90, 190, 290, 390, 490, 590] };
  const item = (s, x, y) => page.items.push({ s, x, y, h: 9, w: 28 });
  ['Time', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].forEach((day, i) => item(day, 30 + 100*i, 55));
  item('1', 30, 96); item('08:30-09:30', 30, 110);
  item('2', 30, 205); item('09:40-10:20', 30, 221);
  const block = (y, lines) => lines.forEach((s, i) => item(s, 120, y + i * 12));
  block(102, ['陶艺', 'Pottery', '李老师', 'Room 401']);
  block(193, ['数学（几何荣誉水', '平）', 'Honors Geometry', '单', '林老师', 'Room 402']);
  block(283, ['陶艺', 'Pottery', '双', '李老师', 'Room 401']);
  return page;
}
for (const root of ['app', '.']) {
  test(root + ' reads wrapped bilingual courses, shared subjects and alternating lessons through the last row', () => {
    const globals = {};
    const script = fs.readFileSync(path.join(__dirname, '..', root, 'js/timetable-parse.js'), 'utf8');
    vm.runInNewContext(script, { window: globals });
    const rows = Array.from(globals.TimetableParse.parsePages([timetablePage(), { width: 600, height: 500, items: [] }]));
    assert.deepEqual(rows.map(r => [r.day, r.periodIndex, r.week, r.subjectEn, r.room]), [
      [0, 1, 'all', 'Pottery', 'Room 401'],
      [0, 2, 'A', 'Honors Geometry', 'Room 402'],
      [0, 2, 'B', 'Pottery', 'Room 401']
    ]);
    assert.match(rows[1].subject, /荣誉水平/);
    assert.equal(rows[1].teacher, '林老师');
    assert.equal(rows[0].subject, rows[2].subject);
  });
}
