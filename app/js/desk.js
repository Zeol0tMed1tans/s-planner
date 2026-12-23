// Lightweight entry points. The planner and language model load on first use.
(function (w) {
  'use strict';
  const label = (en, zh) => (w.I18N.getLang() === 'zh' ? zh : en);
  const key = 'samsplanner.flux';
  const flux = () => document.documentElement.dataset.flux === '1';
  function setFlux(on) {
    document.documentElement.dataset.flux = on ? '1' : '0';
    try {
      localStorage.setItem(key, on ? '1' : '0');
    } catch (_) {}
  }

  let loading;
  function load() {
    if (!loading)
      loading = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        let src = 'js/halcyon-desk.js?v=' + encodeURIComponent(w.APP_BUILD);
        if (w.SYNC && w.SYNC.withRelayQuery) src = w.SYNC.withRelayQuery(new URL(src, location.href).href);
        script.src = src;
        script.onload = () => (w.DeskActions ? resolve(w.DeskActions) : reject());
        script.onerror = reject;
        document.head.appendChild(script);
      });
    return loading;
  }
  let opening = false;
  async function open(name, text, replace) {
    if (opening) return;
    opening = true;
    try {
      const actions = await load();
      if (replace) w.UI.closeAll();
      actions[name](text);
    } catch (err) {
      loading = null;
      console.error(err);
      w.UI.toast(label('Could not open this tool. Try again.', '无法打开工具，请重试。'), 'err');
    } finally {
      opening = false;
    }
  }
  function commands() {
    return [
      [
        'capture',
        'Smart capture',
        '智能速记',
        label('Batch add · alarms', '批量添加 · 闹钟'),
        () => open('capture'),
      ],
      [
        'plan',
        'Today’s plan',
        '今日计划',
        label('Adaptive schedule · focus', '自适应安排 · 专注'),
        () => open('plan'),
      ],
      ['instant', 'Instant note', '随手记', label('Draft · Notes', '草稿 · 笔记'), () => open('instant')],
      ['cards', 'Create flashcards', '生成记忆卡', label('From Notes', '从笔记提取'), () => open('cards')],
      [
        'settings',
        'Settings',
        '设置',
        label('Preferences', '偏好设置'),
        () => w.App.go('settings', 'general'),
      ],
      [
        'brightness',
        'Brightness · Flux mode',
        '亮度 · 节能模式',
        label('Theme · appearance', '主题 · 外观'),
        () => w.App.go('settings', 'appearance'),
      ],
      ['add', 'Quick add', '快速添加', label('Homework · to-do', '作业 · 待办'), () => w.App.quickAdd()],
      ['timetable', 'Timetable', '课表', label('Classes', '课程'), () => w.App.go('timetable')],
      ['notes', 'Notes', '笔记', label('Galaxy', '星系'), () => w.App.go('folio')],
      [
        'finished',
        'Finished',
        '已完成',
        label('Completed tasks', '已完成的任务'),
        () => w.App.go('finished'),
      ],
    ];
  }
  function shortcuts() {
    const stored = w.Store.settings().calendarShortcuts;
    return Array.isArray(stored) ? stored : ['capture', 'plan', 'instant'];
  }
  function customize() {
    const body = w.Views.el('div', 'desk-stack');
    const choices = commands().map(([id, en, zh]) => {
      const labelNode = w.Views.el('label', 'desk-line');
      const check = document.createElement('input');
      check.type = 'checkbox';
      check.checked = shortcuts().includes(id);
      labelNode.append(check, w.Views.el('span', '', label(en, zh)));
      body.appendChild(labelNode);
      return { id, check };
    });
    w.UI.dialog({
      title: label('Calendar shortcuts', '日历快捷方式'),
      body,
      actions: [
        { label: label('Cancel', '取消') },
        {
          label: label('Save', '保存'),
          primary: true,
          onClick: () => {
            w.Store.setSettings({
              calendarShortcuts: choices.filter((o) => o.check.checked).map((o) => o.id),
            });
            w.App.refresh();
          },
        },
      ],
    });
  }
  function toolbar() {
    const bar = w.Views.el('div', 'desk-bar no-print');
    commands()
      .filter(([id]) => shortcuts().includes(id))
      .forEach(([id, en, zh, hint, run]) => {
        const btn = w.Views.el('button', 'btn btn--sm', label(en, zh));
        btn.type = 'button';
        btn.title = hint;
        btn.dataset.desk = id;
        btn.onclick = run;
        bar.appendChild(btn);
      });
    return bar;
  }

  // Study bells follow event edits, repeats and deletions in the shared store.
  let lastMinute = '';
  function checkBells() {
    const now = new Date();
    const day = w.U.today(),
      time = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    if (lastMinute === day + time) return;
    lastMinute = day + time;
    w.Store.eventsFor(day)
      .filter((e) => e.studyBell && !e.allDay && e.startTime === time)
      .forEach((e) => {
        const id = 'samsplanner.bell.' + e.id;
        try {
          if (sessionStorage.getItem(id) === lastMinute) return;
          sessionStorage.setItem(id, lastMinute);
        } catch (_) {}
        w.UI.toast(time + ' · ' + e.title, 'ok', {
          reminder: true,
          label: label('Open', '打开'),
          onClick: () => w.Forms.event(e),
        });
      });
  }
  function init() {
    try {
      setFlux(localStorage.getItem(key) === '1');
    } catch (_) {}
    setInterval(checkBells, 15000);
    document.addEventListener('visibilitychange', checkBells);
    setTimeout(checkBells, 1500);
  }
  w.Desk = { init, label, toolbar, commands, open, flux, setFlux, customize };
})(window);
