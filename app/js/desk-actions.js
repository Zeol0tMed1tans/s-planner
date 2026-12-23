// Store adapter for the isolated Bridgewater engines. No second planner database.
(function (w) {
  'use strict';
  if (!w) {
    self.onmessage = (e) => self.postMessage(self.PlannerEngines.schedule(e.data));
    return;
  }
  const { Store: S, UI, U, Forms, PlannerEngines: engine } = w;
  const L = w.Desk.label,
    el = w.Views.el;
  const workerUrl = document.currentScript?.src;
  // Only the detached scheduling snapshot goes to the worker. Older hosts
  // that prohibit workers get the same calculation on the main thread.
  function compute(data) {
    if (!workerUrl || !w.Worker) return Promise.resolve(engine.schedule(data));
    return new Promise((resolve) => {
      let worker,
        timeout,
        done = false;
      function finish(output) {
        if (done) return;
        done = true;
        clearTimeout(timeout);
        if (worker) worker.terminate();
        resolve(output || engine.schedule(data));
      }
      try {
        worker = new Worker(workerUrl);
        worker.onmessage = (e) => finish(e.data);
        worker.onerror = (e) => {
          e.preventDefault();
          finish();
        };
        timeout = setTimeout(() => finish(), 3000);
        worker.postMessage(data);
      } catch (_) {
        finish();
      }
    });
  }
  function button(text, run) {
    const b = el('button', 'btn btn--sm', text);
    b.type = 'button';
    b.onclick = run;
    return b;
  }
  function field(parent, name, value, type, options) {
    const label = el('label', 'desk-field', name);
    const input = el(options ? 'select' : 'input', 'input');
    if (options) options.forEach(([v, t]) => input.add(new Option(t, v)));
    else input.type = type;
    input.value = value || '';
    label.appendChild(input);
    parent.appendChild(label);
    return input;
  }
  function noteData(title, subjectId, body, tags) {
    const now = Date.now();
    return {
      title,
      subjectId: subjectId ? 'ps_' + subjectId : '',
      kind: 'md',
      body,
      tags,
      starred: false,
      mastery: 0,
      progress: 'todo',
      attachments: [],
      created: now,
      updated: now,
      order: 0,
      due: null,
      generated: '',
      _rev: 1,
    };
  }
  function record(row) {
    const { parsed: p, kind, title, subject, date, time, estimate, category, priority, repeat } = row;
    const name = title.value.trim(),
      subjectId = subject.value;
    const day = date.value,
      at = time.value;
    const base = { title: name, subjectId };
    if (kind.value === 'note') return ['folio_note', noteData(name, subjectId, row.body.value, p.tags)];
    if (kind.value === 'event' || kind.value === 'alarm') {
      return [
        'events',
        {
          ...base,
          date: day,
          type: 'event',
          repeat: repeat.value,
          allDay: !at,
          startTime: at,
          endDate: '',
          endTime: '',
          note: '',
          location: '',
          studyBell: kind.value === 'alarm',
        },
      ];
    }
    const task = {
      ...base,
      dueDate: day,
      priority: Forms.normalizePriority(priority.value, kind.value),
      subtasks: [],
    };
    if (kind.value === 'todo')
      return ['todos', { ...task, done: false, completedAt: '', notes: '', pinned: false }];
    return [
      'homework',
      {
        ...task,
        assignedDate: U.today(),
        dueTime: at,
        category: category.value,
        estMinutes: Number(estimate.value),
        tags: p.tags,
        labels: [],
        desc: '',
        status: 'todo',
        createdAt: new Date().toISOString(),
      },
    ];
  }
  function review(line, subjects) {
    const p = engine.parse(line, { store: S, u: U, zh: w.I18N.getLang() === 'zh', now: new Date() });
    const box = el('fieldset', 'desk-item');
    box.appendChild(el('legend', '', line));
    const kinds = [
      ['homework', L('Homework', '作业')],
      ['todo', L('To-do', '待办')],
      ['event', L('Event', '日程')],
      ['note', L('Note', '笔记')],
      ['alarm', L('Study bell', '学习提醒')],
    ];
    const kind = field(
      box,
      L('Type', '类型'),
      kinds.some((k) => k[0] === p.target) ? p.target : 'homework',
      null,
      kinds,
    );
    const title = field(box, L('Title', '标题'), p.cleanTitle || line, 'text');
    title.required = true;
    const subject = field(box, L('Subject', '科目'), p.subjectId, null, subjects);
    const date = field(box, L('Date', '日期'), p.dueDate || U.today(), 'date');
    const time = field(box, L('Time', '时间'), p.timeStr, 'time');
    const repeat = field(
      box,
      L('Repeat', '重复'),
      ['daily', 'weekly', 'monthly'].includes(p.repeat) ? p.repeat : 'none',
      null,
      [
        ['none', L('Once', '一次')],
        ['daily', L('Daily', '每天')],
        ['weekly', L('Weekly', '每周')],
        ['monthly', L('Monthly', '每月')],
      ],
    );
    const estimate = field(
      box,
      L('Minutes', '分钟'),
      p.estMinutes || S.settings().defaultEstimate || 30,
      'number',
    );
    estimate.min = 1;
    estimate.max = 1440;
    estimate.required = true;
    const category = field(
      box,
      L('Category', '类别'),
      Forms.CATS.includes(p.category) ? p.category : 'homework',
      null,
      Forms.CATS.map((c) => [c, Forms.catLabel(c)]),
    );
    const priority = field(
      box,
      L('Priority', '优先级'),
      Forms.normalizePriority(p.priority, 'homework'),
      null,
      [
        ['normal', L('Normal', '普通')],
        ['ui', L('Urgent + important', '紧急且重要')],
        ['i', L('Important', '重要')],
        ['u', L('Urgent', '紧急')],
        ['low', L('Low', '低')],
      ],
    );
    const body = field(box, L('Note text', '笔记正文'), p.body || p.cleanTitle || line, 'text');
    const hint = el(
      'small',
      'desk-hint',
      L('Alerts appear while S-Planner is open.', '仅在 S-Planner 打开时提醒。'),
    );
    box.appendChild(hint);
    function show(input, on) {
      input.disabled = !on;
      input.parentElement.hidden = !on;
    }
    function update() {
      const hw = kind.value === 'homework',
        alarm = kind.value === 'alarm',
        event = alarm || kind.value === 'event';
      show(estimate, hw);
      show(category, hw);
      show(priority, hw || kind.value === 'todo');
      show(date, kind.value !== 'note');
      show(time, event || hw);
      show(repeat, event);
      show(body, kind.value === 'note');
      hint.hidden = !alarm;
      time.required = alarm;
      date.required = event;
    }
    kind.onchange = update;
    update();
    return { box, kind, title, subject, date, time, estimate, category, priority, repeat, body, parsed: p };
  }

  function capture(seed) {
    const pane = el('div', 'desk-stack'),
      input = el('textarea', 'input');
    input.rows = 4;
    input.autofocus = true;
    input.value = seed || '';
    input.placeholder = L(
      'Physics worksheet tomorrow 30m !!\nnote: Read chapter 3\nevent: Debate Friday 4pm',
      '物理作业 明天 30分钟 !!\n笔记：阅读第三章\n周五下午4点辩论赛',
    );
    const help = el(
      'label',
      'desk-field',
      L('One item per line. Review before saving.', '每行一项，确认后保存。'),
    );
    help.appendChild(input);
    const list = el('div', 'desk-stack'),
      status = el('div', 'desk-hint');
    status.setAttribute('role', 'status');
    pane.append(help, status, list);
    let rows = [],
      timer,
      previous = null,
      saved = false;
    function preview() {
      clearTimeout(timer);
      if (input.value === previous) return;
      const lines = input.value
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      const subjects = [
        ['', L('Unfiled', '未分类')],
        ...S.activeSubjects().map((s) => [s.id, S.subjectName(s.id)]),
      ];
      const old = rows.slice();
      rows =
        lines.length > 50
          ? []
          : lines.map((line) => {
              const i = old.findIndex((r) => r.line === line);
              if (i >= 0) return old.splice(i, 1)[0];
              return { ...review(line, subjects), line };
            });
      list.textContent = '';
      rows.forEach((r) => list.appendChild(r.box));
      status.textContent =
        lines.length > 50
          ? L('Limit each batch to 50 items.', '每批最多 50 项。')
          : rows.length
            ? L('Review · ', '确认 · ') + rows.length
            : '';
      previous = input.value;
    }
    input.oninput = () => {
      clearTimeout(timer);
      timer = setTimeout(preview, 150);
    };
    preview();
    function save() {
      preview();
      if (saved || !rows.length) {
        input.focus();
        return false;
      }
      for (const r of rows) {
        r.title.setCustomValidity(r.title.value.trim() ? '' : L('Enter a title', '请填写标题'));
        r.time.setCustomValidity(
          r.kind.value === 'alarm' &&
            r.time.value &&
            new Date(r.date.value + 'T' + r.time.value) <= new Date()
            ? L('Choose a future time', '请选择未来的时间')
            : '',
        );
        for (const f of r.box.elements) if (!f.reportValidity()) return false;
        if (r.subject.value && !S.subjectById(r.subject.value)) {
          status.textContent = L('This subject changed. Choose another subject.', '科目已变更，请重新选择。');
          return false;
        }
        if (r.kind.value === 'note' && r.subject.value) {
          const mirror = S.get('folio_subject', 'ps_' + r.subject.value);
          if (mirror && (mirror.owner !== 'planner' || mirror.plannerId !== r.subject.value)) {
            status.textContent = L('Subject conflict. Choose Unfiled.', '科目冲突，请选择未分类。');
            return false;
          }
        }
      }
      const records = rows.map(record);
      saved = true;
      const added = records.map(([collection, data]) => {
        const item = S.add(collection, data);
        return [collection, item.id, item._upd];
      });
      S.flush();
      w.App.refresh();
      UI.toast(L('Added ', '已添加 ') + added.length, 'ok', {
        label: L('Undo', '撤销'),
        onClick: () => {
          for (const [collection, id, stamp] of added) {
            const item = S.get(collection, id);
            if (item && item._upd === stamp) S.remove(collection, id);
          }
          w.App.refresh();
        },
      });
    }
    UI.dialog({
      title: L('Smart capture', '智能速记'),
      body: pane,
      returnKey: false,
      keepOnBackdrop: () => !!input.value.trim(),
      actions: [{ label: L('Cancel', '取消') }, { label: L('Save', '保存'), primary: true, onClick: save }],
    }).then(() => clearTimeout(timer));
  }

  function schedule(cap, now) {
    const data = engine.inputs(S, U, now);
    data.dailyCapMins = cap;
    const completed = new Set(
      S.all('homework')
        .filter((h) => h.status === 'done')
        .map((h) => h.id),
    );
    data.tasks.forEach((t) => {
      if (t.kind === 'homework') {
        t.done = t.done || completed.has(t.id);
        if (t.priority === 'ui') t.priority = 'high';
        else if (t.priority === 'i' || t.priority === 'u') t.priority = 'medium';
      }
    });
    data.events = [];
    for (let i = 0; i < data.horizonDays; i++) {
      const date = U.addDays(data.todayKey, i);
      for (const ev of S.eventsFor(date)) {
        if (ev.type === 'holiday') {
          data.holidays.push({ start: date, end: date, autoShift: true });
          continue;
        }
        if (ev.allDay || !ev.startTime || ev.studyBell) continue;
        data.events.push({ date, time: ev.startTime, endTime: ev.endTime, title: ev.title });
      }
    }
    return compute(data);
  }
  function plan() {
    const pane = el('div', 'desk-stack'),
      results = el('div', 'desk-stack');
    const controls = el('div', 'desk-line');
    const cap = field(
      controls,
      L('Daily study limit (minutes)', '每日学习上限（分钟）'),
      S.settings().dailyStudyCapMins || 240,
      'number',
    );
    cap.min = 30;
    cap.max = 720;
    cap.required = true;
    let revision = 0;
    async function run() {
      if (!cap.reportValidity()) return;
      results.textContent = '';
      const now = new Date(),
        today = U.today();
      const clock = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
      const lesson = S.lessonsFor(today).find((l) => l.end > clock);
      if (lesson)
        results.appendChild(
          el(
            'strong',
            '',
            [lesson.start + '–' + lesson.end, S.subjectName(lesson.subjectId), lesson.room]
              .filter(Boolean)
              .join(' · '),
          ),
        );
      const request = ++revision;
      const output = await schedule(Number(cap.value), now);
      if (request !== revision) return;
      if (output.overloadMins > 0)
        results.appendChild(
          el('div', 'desk-hint', U.fmtMinutes(output.overloadMins) + L(' outside the plan', ' 超出计划容量')),
        );
      if (!output.todayBlocks.length)
        results.appendChild(
          el('div', 'desk-hint', L('No study blocks scheduled for today.', '今天没有安排学习时段。')),
        );
      let day;
      for (const block of output.blocks
        .slice()
        .sort((a, b) => a.dayKey.localeCompare(b.dayKey) || a.startMin - b.startMin)) {
        if (day !== block.dayKey) {
          day = block.dayKey;
          results.appendChild(el('strong', '', day === today ? L('Today', '今天') : day));
        }
        const line = el('div', 'desk-line'),
          todo = block.taskKind === 'todo';
        const info = button(block.title, () => {
          const task = S.get(todo ? 'todos' : 'homework', block.taskId);
          if (!task) return run();
          UI.closeAll();
          if (todo) Forms.todo(task);
          else Forms.homework(task);
        });
        info.className = 'desk-task';
        info.appendChild(
          el(
            'small',
            'desk-hint',
            [
              block.startTime + '–' + block.endTime,
              block.subjectId && S.subjectName(block.subjectId),
              block.partLabel,
            ]
              .filter(Boolean)
              .join(' · '),
          ),
        );
        line.append(
          info,
          button(L('Focus', '专注'), () => {
            const task = S.get(todo ? 'todos' : 'homework', block.taskId);
            if (!task || task.done || task.status === 'done') return run();
            UI.closeAll();
            w.App.startFocusTask({ ...task, kind: block.taskKind, estMinutes: block.minutes });
          }),
        );
        results.appendChild(line);
      }
    }
    controls.appendChild(button(L('Recalculate', '重新安排'), run));
    controls.appendChild(
      button(L('Add holiday', '添加假期'), () => {
        UI.closeAll();
        Forms.event(null, { type: 'holiday', date: U.today() });
      }),
    );
    pane.append(
      controls,
      el(
        'small',
        'desk-hint',
        L(
          'Seven-day preview. Holidays are skipped. Deadlines stay unchanged.',
          '预览未来七天的安排，跳过假期，不改变截止日期。',
        ),
      ),
      results,
    );
    run();
    UI.dialog({
      title: L('Today’s plan', '今日计划'),
      body: pane,
      returnKey: false,
      actions: [{ label: L('Close', '关闭') }],
    });
  }
  // Keep unfinished writing local. Only an explicit save creates a synced note.
  function instant() {
    const key = 'samsplanner.instant.v1';
    const pane = el('div', 'desk-stack');
    let draft = {};
    try {
      draft = JSON.parse(localStorage.getItem(key) || '{}') || {};
    } catch (_) {}
    const title = field(pane, L('Title', '标题'), draft.title, 'text');
    const subject = field(pane, L('Subject', '科目'), draft.subjectId, null, [
      ['', L('Unfiled', '未分类')],
      ...S.activeSubjects().map((s) => [s.id, S.subjectName(s.id)]),
    ]);
    const body = el('textarea', 'input');
    body.rows = 9;
    body.autofocus = true;
    body.value = draft.body || '';
    body.setAttribute('aria-label', L('Note text', '笔记正文'));
    const wrap = el('label', 'desk-field', L('Markdown', 'Markdown 正文'));
    wrap.appendChild(body);
    const state = el('small', 'desk-hint');
    pane.append(wrap, state);
    function park() {
      try {
        localStorage.setItem(
          key,
          JSON.stringify({ title: title.value, body: body.value, subjectId: subject.value }),
        );
        state.textContent = L('Draft on this device', '草稿保存在本机') + ' · ' + body.value.length;
      } catch (_) {
        state.textContent = L(
          'Draft storage unavailable. Save to Notes before closing.',
          '无法保存本地草稿，请先存为笔记。',
        );
      }
    }
    let saved = false;
    pane.oninput = park;
    if (draft.body) park();
    function save() {
      if (!body.value.trim()) {
        body.focus();
        return false;
      }
      const sid = subject.value,
        mirror = sid && S.get('folio_subject', 'ps_' + sid);
      if (
        sid &&
        (!S.subjectById(sid) || (mirror && (mirror.owner !== 'planner' || mirror.plannerId !== sid)))
      ) {
        state.textContent = L('Choose another subject or Unfiled.', '请选择其他科目或未分类。');
        return false;
      }
      const name = title.value.trim() || body.value.trim().split('\n')[0].slice(0, 100);
      const data = noteData(name, sid, body.value, []);
      S.add('folio_note', data);
      saved = true;
      S.flush();
      try {
        localStorage.removeItem(key);
      } catch (_) {}
      w.App.refresh();
      UI.toast(L('Saved to Notes', '已存为笔记'), 'ok');
    }
    UI.dialog({
      title: L('Instant note', '随手记'),
      body: pane,
      actions: [
        { label: L('Close', '关闭') },
        { label: L('Save to Notes', '存为笔记'), primary: true, onClick: save },
      ],
    }).then(() => {
      if (!saved && (body.value || title.value)) park();
    });
  }

  function cards(mistake) {
    const pane = el('div', 'desk-stack'),
      list = el('div', 'desk-stack');
    const notes = mistake ? [] : S.all('folio_note').filter((n) => !n.generated && n.kind === 'md' && n.body);
    let picker;
    if (!mistake) {
      picker = field(
        pane,
        L('Note', '笔记'),
        notes[0]?.id,
        null,
        notes.map((n) => [n.id, n.title]),
      );
      pane.appendChild(
        el(
          'small',
          'desk-hint',
          L('One pair per line, e.g. Force :: mass × acceleration', '每行一组，例如 力 :: 质量 × 加速度'),
        ),
      );
      picker.onchange = render;
    }
    pane.appendChild(list);
    let pairs = [];
    function render() {
      list.textContent = '';
      const note = picker && notes.find((n) => n.id === picker.value);
      const mirror = note && S.get('folio_subject', note.subjectId);
      const sid = mistake
        ? mistake.subjectId
        : mirror?.owner === 'planner'
          ? mirror.plannerId
          : !mirror && note?.subjectId?.startsWith('ps_')
            ? note.subjectId.slice(3)
            : '';
      const subjectId = sid && S.subjectById(sid) ? sid : '';
      const raw = mistake
        ? [[null, [mistake.topic, mistake.wrong].filter(Boolean).join(' · '), mistake.fix]]
        : (note?.body || '').split(/\r?\n/).map((line) => line.match(/^(.+?)\s*(?:::|=>|→)\s*(.+)$/));
      const id = (s, f, b) => JSON.stringify([s || '', f, b]);
      const seen = new Set(S.all('flashcards').map((c) => id(c.subjectId, c.front, c.back)));
      pairs = [];
      for (const match of raw) {
        if (!match) continue;
        const front = match[1].trim(),
          back = match[2].trim(),
          key = id(subjectId, front, back);
        if (!front || !back || seen.has(key)) continue;
        seen.add(key);
        const label = el('label', 'desk-line'),
          check = document.createElement('input');
        check.type = 'checkbox';
        check.checked = true;
        label.append(check, el('span', '', front + ' → ' + back));
        list.appendChild(label);
        pairs.push({ front, back, subjectId, check });
      }
      if (!pairs.length)
        list.appendChild(el('div', 'desk-hint', L('No new pairs found.', '没有找到新的问答对。')));
    }
    render();
    UI.dialog({
      title: L('Create flashcards', '生成记忆卡'),
      body: pane,
      actions: [
        { label: L('Cancel', '取消') },
        {
          label: L('Add selected', '添加所选'),
          primary: true,
          onClick: () => {
            const chosen = pairs.filter((p) => p.check.checked);
            if (!chosen.length) return false;
            chosen.forEach(({ front, back, subjectId }) =>
              S.add('flashcards', { front, back, subjectId, box: 0, due: U.today(), reviews: 0 }),
            );
            if (w.__flash) {
              w.__flash.queue = null;
              w.__flash.idx = 0;
            }
            w.App.refresh();
            UI.toast(L('Cards added · ', '已添加记忆卡 · ') + chosen.length, 'ok');
          },
        },
      ],
    });
  }
  w.DeskActions = { capture, plan, instant, cards };
})(typeof window === 'undefined' ? null : window);
