const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

for (const tree of ['app/js', 'js']) {
  const window = {};
  const source = fs.readFileSync(path.join(__dirname, '..', tree, 'shsid-gpa.js'), 'utf8');
  vm.runInNewContext(source, { window });
  const gpa = window.SHSIDGPA;

  function compute(scheduleId, s1, s2 = {}, mode = 'simple') {
    const grade = gpa.scheduleById(scheduleId).grade;
    return gpa.computeState({ grade, scheduleId, semesters: { s1, s2 }, unweightedMode: mode });
  }

  test(tree + ' uses Class of 2027 preset credits and honors separate Art grades', () => {
    for (const [id, credits, benchmark] of [
      ['g9-school', [6, 6, 4, 4, 3, 4, 4], '4.319'],
      ['g10-school', [6, 3, 6, 4, 4, 4, 4], '4.431']
    ]) {
      const schedule = gpa.scheduleById(id);
      assert.deepEqual(Array.from(schedule.slots, row => row.credit), [...credits, 1]);
      assert.equal(gpa.maximumGpa(schedule).gpa.toFixed(3), benchmark);
    }
    for (const schedule of gpa.SCHEDULES) {
      assert.equal(compute(schedule.id, {}).weightedGPA, null);
      const art = compute(schedule.id, { art: { score: 95 } }).semesters.s1;
      assert.equal(art.credits, 1);
      assert.equal(art.gpa, 4);
    }
    const result = compute('g9-school', { eng: { score: 'A', level: 'H' }, art: { score: 'F' } });
    assert.equal(result.semesters.s1.credits, 7);
    assert.equal(result.weightedGPA, 6 * 4.3 / 7);
  });

  test(tree + ' accepts transcript letters, exact cutoffs, and fractional scores', () => {
    const course = gpa.scheduleById('g9-school').slots[0];
    for (const [score, letter] of [[0, 'F'], [59.9999999, 'F'], [60, 'C-'], [63, 'C'], [68, 'C+'],
      [73, 'B-'], [78, 'B'], [83, 'B+'], [88, 'A-'], [92.99999, 'A-'], [93, 'A'], [96, 'A+'], [100, 'A+']]) {
      const band = gpa.scoreInfo(course, score);
      assert.equal(band.letter, letter);
      assert.equal(gpa.scoreInfo(course, letter.toLowerCase()), band);
    }
    for (const invalid of ['', ' ', -1, 101, 'abc']) assert.equal(gpa.scoreInfo(course, invalid), null);
    assert.equal(compute('g9-school', { eng: { score: 'A-' } }).unweightedGPA, 3.7);
  });

  test(tree + ' applies and persists transcript credits independently per semester', () => {
    const s1 = { eng: { score: 100, credit: 3.5 }, art: { score: 0 } };
    const result = compute('g9-school', s1, { eng: { score: 0 } }, 'credit');
    assert.equal(result.semesters.s1.gpa, 14 / 4.5);
    assert.equal(result.semesters.s1.unweighted, 14 / 4.5);
    assert.equal(result.semesters.s2.credits, 6);
    assert.equal(result.weightedGPA, (14 / 4.5) / 2);
    assert.equal(gpa.computeState(JSON.parse(JSON.stringify(result.state))).weightedGPA, result.weightedGPA);
    for (const credit of ['', 0, -1, 'abc', Infinity]) {
      assert.equal(compute('g9-school', { eng: { score: 90, credit } }).semesters.s1.credits, 6);
    }
  });

  test(tree + ' preserves elective indices and applies course-specific credits', () => {
    for (const [schedule, id, choice, level, expected] of [
      ['g11-ap-combined', 'm34', 'Environmental Science', 'S', 6],
      ['g11-ap-combined', 'm34', 'Computer Skills', 'AP', 3],
      ['g11-ap-split', 'm4', 'Environmental Science', 'AP', 6],
      ['g12-ap-2sci', 'hum', 'Social Foundations 25', 'AP', 3],
      ['g12-ap-2sci', 'hum', 'History', 'S', 4.5],
      ['g12-ap-combined', 'm34', 'High School Art', 'H', 3]
    ]) {
      const slot = gpa.scheduleById(schedule).slots.find(slot => slot.id === id);
      const course = slot.choices.findIndex(item => item.en === choice && !item.legacy);
      assert.ok(course >= 0, choice);
      assert.equal(compute(schedule, { [id]: { course, level, score: 90 } }).semesters.s1.credits, expected);
    }
    // In version 1, index 4 in the combined module meant Computer Skills.
    const state = compute('g11-ap-combined', { m34: { course: 4, level: 'H', score: 'B+' } });
    const row = state.semesters.s1.rows.find(row => row.slot.id === 'm34');
    assert.equal(row.slot.choices[row.input.course].en, 'Computer Skills');
    assert.equal(row.credit, 3);
    assert.equal(compute('g10-school', { elec: { score: 100 } }).weightedGPA, null);
  });

  test(tree + ' counts one shared TOK/EE result only when both grades exist', () => {
    const tok = { score: 'B' }, ee = { score: 'C' };
    assert.equal(compute('g12-ib', { tok }).weightedGPA, null);
    const semester = compute('g12-ib', { tok, ee, math: { score: 7 } }).semesters.s1;
    assert.equal(semester.credits, 1.5);
    assert.equal(semester.gpa, (4.5 + 2.5 * 0.5) / 1.5);
    for (const score of ['E', 'F']) {
      const result = compute('g12-ib', { tok: { score }, ee });
      assert.equal(result.weightedGPA, 0);
      assert.equal(result.state.semesters.s1.tok.score, 'E');
    }
  });
}
