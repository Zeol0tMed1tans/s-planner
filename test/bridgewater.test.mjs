import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { bridgewaterEngines } from '../build-tools/bridgewater.mjs';

const sandbox = {};
vm.runInNewContext(bridgewaterEngines(), sandbox);
const { parse, schedule } = sandbox.PlannerEngines;
const options = {
  store: {
    activeSubjects: () => [
      { name: 'Physics', id: 'p' },
      { name: '数学', id: 'm' },
    ],
  },
  u: { today: () => '2026-12-23' },
  now: new Date(2026, 11, 23, 8),
};
test('Capture uses existing subjects and local dates in both languages', () => {
  const en = parse('Physics ws3 tomorrow 30m !! #exam', options);
  assert.deepEqual(
    [en.subjectId, en.dueDate, en.estMinutes, en.priority, en.category],
    ['p', '2026-12-24', 30, 'ui', 'exam'],
  );
  const zh = parse('数学作业 明天 30分钟', { ...options, zh: true });
  assert.deepEqual([zh.subjectId, zh.dueDate, zh.estMinutes], ['m', '2026-12-24', 30]);
  for (const kind of ['note', 'todo', 'event', 'alarm'])
    assert.equal(parse(kind + ': study tomorrow 5pm', options).target, kind);
  assert.deepEqual(Object.keys(sandbox), ['PlannerEngines']);
});

test('Worker schedule respects holidays, lessons, events, completed work and daily limits', () => {
  const data = {
    todayKey: '2026-12-23',
    nowMinutes: 480,
    horizonDays: 3,
    dailyCapMins: 60,
    holidays: [{ start: '2026-12-23', end: '2026-12-23' }],
    lessonsByDay: { '2026-12-24': [{ startMin: 420, endMin: 540 }] },
    events: [{ date: '2026-12-24', time: '09:00', endTime: '10:00' }],
    tasks: [
      { id: 'done', title: 'Done', done: true },
      { id: 'due', title: 'Read', estMinutes: 30, dueDate: '2026-12-23' },
    ],
  };
  const original = JSON.stringify(data);
  let output;
  const self = {
    postMessage: (value) => {
      output = value;
    },
  };
  self.self = self;
  vm.runInNewContext(readFileSync(new URL('../app/js/halcyon-desk.js', import.meta.url), 'utf8'), self);
  self.onmessage({ data });
  assert.equal(output.blocks.length, 1);
  const block = output.blocks[0];
  assert.equal(block.taskId, 'due');
  assert.equal(block.dayKey, '2026-12-24');
  assert.ok(block.startMin >= 600 && block.minutes <= 60);
  assert.equal(JSON.stringify(output), JSON.stringify(schedule(data)));
  assert.equal(JSON.stringify(data), original);
});
