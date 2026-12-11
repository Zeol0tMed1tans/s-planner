/* S-Planner — Tools hub: registry, app-grid with drag-to-rearrange,
   and the Planning + Focus tool groups. */
(function (global) {
  'use strict';

  var Tools = {};
  var T = function (k, v) { return global.I18N.t(k, v); };
  /* G(original, skin): copy built inline, worded for the GNOME skin. */
  var G = function (a, b) { return global.I18N.g(a, b); };
  var SEP = function (a) { return global.I18N.sep(a); };
  var COLON = function (a) { return global.I18N.colon(a); };
  var U = global.U;

  /* Whole minutes from 1 to 120 with each field's own default. A synced or
     typed -5 used to run a "0-5:00" timer that logged a -5 minute session. */
  var POMO_DEFAULT = { pomodoroFocus: 25, pomodoroBreak: 5, pomodoroLong: 15 };
  function wholeMinutes(v, dflt, max) {
    var n = Math.round(Number(v));
    return isFinite(n) && n >= 1 ? Math.min(n, max || 120) : dflt;
  }
  function pomoMin(s, key) { return wholeMinutes(s && s[key], POMO_DEFAULT[key]); }
  Tools.wholeMinutes = wholeMinutes;
  /* A task's estimate, or the default estimate, as a positive number. */
  function estOf(h, s) { return wholeMinutes(h && h.estMinutes, wholeMinutes(s && s.defaultEstimate, 30, 600), 600); }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  Tools.el = el;

  /* Tools removed from the product. Their data is still readable (and their
     render code still runnable by deep link) so an old bookmark keeps working,
     but they never appear in the hub, in search or in the edit grid. */
  /* 'ai' was retired in V2: the study helper never actually worked, and a tool
   that cannot do its job is worse than no tool. 'notes' is retired in V8.1:
   Folio is the single notes interface; old records stay in Store and old links
   are routed there by app.js rather than opening a second editor. */
  Tools.RETIRED = ['ai', 'summarize', 'notes'];

  Tools.label = function (o) {
    if (!o) return '';
    if (typeof o === 'string') return o;
    /* o.gn: the GNOME skin's wording, where the original does not fit it. */
    if (o.gn && global.I18N.skin()) return o.gn[global.I18N.getLang()] || o.gn.en || '';
    return o[global.I18N.getLang()] || o.en || '';
  };

  /* ------------------------------------------------------------------ */
  /* Drag-to-rearrange                                                   */
  /* ------------------------------------------------------------------ */
  function makeSortable(container, itemSelector, onCommit) {
    var drag = null, ghost = null, startX = 0, startY = 0, holdTimer = null;
    var moved = false, originIndex = 0;

    function items() {
      return Array.prototype.slice.call(container.querySelectorAll(itemSelector));
    }

    function begin(item, x, y) {
      drag = item;
      moved = false;
      originIndex = items().indexOf(item);
      var rect = item.getBoundingClientRect();
      startX = x; startY = y;
      ghost = item.cloneNode(true);
      ghost.classList.add('is-ghost');
      ghost.style.position = 'fixed';
      ghost.style.left = rect.left + 'px';
      ghost.style.top = rect.top + 'px';
      ghost.style.width = rect.width + 'px';
      ghost.style.height = rect.height + 'px';
      ghost.style.pointerEvents = 'none';
      ghost.style.zIndex = '500';
      ghost.style.opacity = '.9';
      document.body.appendChild(ghost);
      item.classList.add('is-dragging');
      if (navigator.vibrate) { try { navigator.vibrate(12); } catch (e) {} }
    }

    function move(x, y) {
      if (!drag) return;
      var dx = x - startX, dy = y - startY;
      if (!moved && Math.abs(dx) + Math.abs(dy) < 6) return;
      moved = true;
      ghost.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(1.04)';

      var list = items().filter(function (i) { return i !== drag; });
      var target = null;
      for (var i = 0; i < list.length; i++) {
        var r = list[i].getBoundingClientRect();
        if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) { target = list[i]; break; }
      }
      if (!target) return;
      var tr = target.getBoundingClientRect();
      var before = (x - tr.left) / tr.width < 0.5;
      var pos = items().indexOf(target);
      var cur = items().indexOf(drag);
      var insertAt = before ? pos : pos + 1;
      if (insertAt > cur) insertAt--;
      if (insertAt !== cur) {
        var ref = items()[insertAt];
        if (ref) container.insertBefore(drag, insertAt < cur ? ref : ref.nextSibling);
      }
    }

    function end() {
      if (!drag) return;
      var item = drag;
      if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost);
      ghost = null;
      item.classList.remove('is-dragging');
      item.style.transform = '';
      drag = null;
      if (moved) {
        var ids = items().map(function (i) { return i.getAttribute('data-tool'); });
        onCommit(ids);
      } else {
        item.classList.add('was-tapped');
        setTimeout(function () { item.classList.remove('was-tapped'); }, 160);
      }
      moved = false;
    }

    container.addEventListener('pointerdown', function (e) {
      var item = e.target.closest(itemSelector);
      if (!item) return;
      if (e.target.closest('.toolcard__menu') || e.target.closest('button.toolcard__menu')) return;
      if (e.button !== undefined && e.button !== 0) return;
      if (e.pointerType === 'mouse') {
        begin(item, e.clientX, e.clientY);
        e.preventDefault();
      } else {
        var sx = e.clientX, sy = e.clientY;
        holdTimer = setTimeout(function () {
          holdTimer = null;
          begin(item, sx, sy);
          move(sx, sy + 1);
        }, 340);
      }
    }, { passive: false });

    container.addEventListener('pointermove', function (e) {
      if (holdTimer) {
        if (Math.abs(e.clientX - startX) + Math.abs(e.clientY - startY) > 10) {
          clearTimeout(holdTimer); holdTimer = null;
        }
        return;
      }
      if (!drag) return;
      move(e.clientX, e.clientY);
      if (moved) e.preventDefault();
    }, { passive: false });

    container.addEventListener('pointerup', function (e) {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
      if (drag) {
        if (moved) e.preventDefault();
        end();
      }
    });
    container.addEventListener('pointercancel', function () {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
      end();
    });
  }
  Tools.makeSortable = makeSortable;

  /* ------------------------------------------------------------------ */
  /* Registry                                                            */
  /* ------------------------------------------------------------------ */
  Tools.registry = [];
  Tools.groups = [
    { id: 'plan', label: { en: 'Planning', zh: '规划' }, icon: 'calendar' },
    { id: 'focus', label: { en: 'Focus', zh: '专注' }, icon: 'timer' },
    { id: 'records', label: { en: 'Records', zh: '记录' }, icon: 'book' },
    { id: 'learn', label: { en: 'Learning', zh: '学习' }, icon: 'cards' },
    { id: 'math', label: { en: 'Maths', zh: '数学' }, icon: 'calc' },
    { id: 'utility', label: { en: 'Utilities', zh: '小工具' }, icon: 'grid' }
  ];

  Tools.register = function (def) {
    if (Tools.registry.some(function (t) { return t.id === def.id; })) return;
    Tools.registry.push(def);
  };

  Tools.byId = function (id) {
    for (var i = 0; i < Tools.registry.length; i++) if (Tools.registry[i].id === id) return Tools.registry[i];
    return null;
  };

  /* ------------------------------------------------------------------ */
  /* Hub                                                                 */
  /* ------------------------------------------------------------------ */
  Tools.hub = function (ctx) {
    var frag = document.createDocumentFragment();
    var wrap = el('div', 'stack');

    var head = el('div', 'hstack');
    var search = el('div', 'searchbox');
    search.appendChild(global.UI.icon('search', 15));
    var si = document.createElement('input');
    si.placeholder = T('search');
    search.appendChild(si);
    head.appendChild(search);
    head.appendChild(el('div', 'spacer'));

    var editing = false;
    var editBtn = el('button', 'btn btn--sm');
    editBtn.type = 'button';
    editBtn.appendChild(global.UI.icon('grid', 15));
    editBtn.appendChild(document.createTextNode(global.I18N.getLang() === 'zh' ? '调整位置' : 'Rearrange'));
    head.appendChild(editBtn);

    var hint = el('p', '', global.I18N.getLang() === 'zh'
      ? '按住卡片拖动即可调整顺序（电脑上直接拖动）。顺序会自动同步到你的所有设备。'
      : 'Press and hold a card to drag it — or just drag with a mouse. Your order syncs to every device.');
    hint.style.fontSize = '12.5px';
    hint.style.color = 'var(--text-faint)';
    wrap.appendChild(head);
    wrap.appendChild(hint);

    var grid = el('div', 'toolgrid');
    grid.style.marginTop = '4px';
    wrap.appendChild(grid);

    function renderGrid(filter) {
      grid.innerHTML = '';
      var q = (filter || '').toLowerCase();
      var live = Tools.registry.filter(function (t) { return Tools.RETIRED.indexOf(t.id) < 0; });
      var ordered = global.Store.orderedTools(live);
      var visible = ordered.filter(function (o) {
        if (o.hidden && !editing) return false;
        if (!q) return true;
        var name = Tools.label(o.tool.title) + ' ' + Tools.label(o.tool.desc);
        return name.toLowerCase().indexOf(q) >= 0;
      });

      visible.forEach(function (o) {
        grid.appendChild(toolCard(o, editing));
      });
      if (!visible.length) grid.appendChild(global.UI.empty(T('empty')));
    }

    function toolCard(o, editingMode) {
      var t = o.tool;
      var c = el('button', 'toolcard');
      c.type = 'button';
      c.setAttribute('data-tool', t.id);
      if (editingMode) c.style.cursor = 'grab';

      var ic = el('div', 'toolcard__icon');
      ic.appendChild(global.UI.icon(t.icon, 19));
      if (t.accent) {
        ic.style.background = t.accent + '22';
        ic.style.color = t.accent;
      }
      c.appendChild(ic);

      var nm = el('div', 'toolcard__name');
      nm.textContent = Tools.label(t.title);
      if (o.fav) {
        var st = el('span');
        st.style.color = '#e5a13a';
        st.style.marginLeft = '5px';
        st.innerHTML = '\u2605';
        nm.appendChild(st);
      }
      c.appendChild(nm);
      c.appendChild(el('div', 'toolcard__desc', Tools.label(t.desc)));

      if (editingMode) {
        var menu = el('div', 'toolcard__menu');
        menu.style.position = 'absolute';
        menu.style.top = '6px';
        menu.style.right = '6px';
        menu.style.display = 'flex';
        menu.style.gap = '3px';
        c.style.position = 'relative';

        var favBtn = el('span', 'chip chip--btn');
        favBtn.style.padding = '2px 6px';
        favBtn.textContent = o.fav ? '\u2605' : '\u2606';
        favBtn.title = global.I18N.getLang() === 'zh' ? '置顶' : 'Pin';
        favBtn.addEventListener('click', function (e) {
          e.stopPropagation();
          global.Store.setToolFlag(t.id, 'fav', !o.fav);
          renderGrid(si.value);
        });
        menu.appendChild(favBtn);

        var hideBtn = el('span', 'chip chip--btn');
        hideBtn.style.padding = '2px 6px';
        hideBtn.textContent = o.hidden ? '\u21BB' : '\u2715';
        hideBtn.title = o.hidden
          ? (global.I18N.getLang() === 'zh' ? '取消隐藏' : 'Unhide')
          : (global.I18N.getLang() === 'zh' ? '隐藏' : 'Hide');
        hideBtn.addEventListener('click', function (e) {
          e.stopPropagation();
          global.Store.setToolFlag(t.id, 'hidden', !o.hidden);
          renderGrid(si.value);
        });
        menu.appendChild(hideBtn);
        c.appendChild(menu);
      }

      c.addEventListener('click', function (e) {
        if (editingMode) return;
        e.preventDefault();
        global.App.go('tool', t.id);
      });
      return c;
    }

    editBtn.addEventListener('click', function () {
      editing = !editing;
      editBtn.classList.toggle('btn--primary', editing);
      editBtn.lastChild.textContent = editing
        ? (global.I18N.getLang() === 'zh' ? '完成' : 'Done')
        : (global.I18N.getLang() === 'zh' ? '调整位置' : 'Rearrange');
      renderGrid(si.value);
    });

    si.addEventListener('input', U.debounce(function () { renderGrid(si.value); }, 200));
    renderGrid('');

    makeSortable(grid, '.toolcard', function (ids) {
      global.Store.setToolOrder(ids);
      global.UI.toast(T('toast_saved'), 'ok');
      renderGrid(si.value);
    });

    frag.appendChild(wrap);
    return frag;
  };

  /* ================================================================== */
  /* PLANNING                                                            */
  /* ================================================================== */

  /* ---- Master timetable ---- */
  /* The grid, the cell editor and the period editor all live in views.js now,
     so the page and the tool are the same object and cannot drift apart. */
  Tools.register({
    id: 'timetable', group: 'plan', icon: 'grid', accent: '#2447f0',
    title: { en: 'Master timetable', zh: '总课程表' },
    desc: { en: 'Your weekly lessons', zh: '每周课程' },
    render: function (ctx) { return global.Views.timetable(ctx); }
  });

  /* ---- Day planner ---- */
  Tools.register({
    id: 'dayplan', group: 'plan', icon: 'clock', accent: '#16a34a',
    title: { en: 'Evening planner', zh: '晚间计划' },
    desc: { en: 'Plan your evening around homework', zh: '按作业安排晚间时间' },
    render: function (ctx) {
      var frag = document.createDocumentFragment();
      var s = global.Store.settings();
      var c = global.Views.card(T('planner'), 'clock');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '13px';
      var hint = el('p', '', T('planner_hint'));
      hint.style.fontSize = '12.5px';
      hint.style.color = 'var(--text-faint)';
      b.appendChild(hint);

      var row = el('div', 'hstack');
      var startField = global.UI.field({ label: T('cal_start'), name: 'start', type: 'time', value: ctx.planStart || '17:30' });
      var lenField = global.UI.field({ label: T('hw_est') + ' (' + T('min') + ')', name: 'len', type: 'number', value: ctx.planLen || 90, min: 15, step: 15 });
      var breakField = global.UI.field({ label: T('pomodoro_break'), name: 'brk', type: 'number', value: ctx.planBreak || 10, min: 0, step: 5 });
      row.appendChild(startField);
      row.appendChild(lenField);
      row.appendChild(breakField);
      b.appendChild(row);

      var out = el('div', 'kv');
      b.appendChild(out);

      function build() {
        ctx.planStart = startField._input.value;
        ctx.planLen = Number(lenField._input.value) || 90;
        ctx.planBreak = Number(breakField._input.value) || 10;
        var totalMin = ctx.planLen;
        var open = global.Store.all('homework').filter(function (h) { return h.status !== 'done'; });
        var pool = open.slice().sort(function (a, x) {
          var pa = global.Forms.PRIORITIES.indexOf(a.priority), pb = global.Forms.PRIORITIES.indexOf(x.priority);
          if (pa !== pb) return pa - pb;
          return (a.dueDate || '9999') < (x.dueDate || '9999') ? -1 : 1;
        });
        out.innerHTML = '';
        if (!pool.length) { out.appendChild(global.UI.empty(T('planner_empty'))); return; }

        var cursor = U.timeToMinutes(ctx.planStart);
        var end = cursor + totalMin;
        var idx = 0;
        var used = 0;
        pool.forEach(function (h) {
          var dur = estOf(h, s);
          if (cursor + dur > end) return;
          var r = el('div', 'kv__row');
          var time = el('span', 'kv__k');
          time.textContent = U.minutesToTime(cursor) + '–' + U.minutesToTime(cursor + dur);
          time.style.fontFamily = 'var(--mono)';
          time.style.minWidth = '108px';
          r.appendChild(time);
          var dot = el('span', 'task__dot');
          dot.style.background = global.Store.subjectColor(h.subjectId);
          r.appendChild(dot);
          var nm = el('span');
          nm.style.flex = '1 1 auto';
          nm.style.fontWeight = '600';
          nm.textContent = h.title;
          r.appendChild(nm);
          r.appendChild(el('span', 'chip chip--outline', U.fmtMinutes(dur)));
          r.style.cursor = 'pointer';
          r.addEventListener('click', function () { global.Forms.homework(h); });
          out.appendChild(r);
          cursor += dur;
          used += dur;
          idx++;
          if (idx < pool.length && cursor + ctx.planBreak <= end) {
            var br = el('div', 'kv__row');
            var bt = el('span', 'kv__k');
            bt.textContent = U.minutesToTime(cursor) + '–' + U.minutesToTime(cursor + ctx.planBreak);
            bt.style.fontFamily = 'var(--mono)';
            bt.style.minWidth = '108px';
            br.appendChild(bt);
            br.appendChild(el('span', '', '\u2615 ' + T('pomodoro_break')));
            br.style.opacity = '.65';
            out.appendChild(br);
            cursor += ctx.planBreak;
          }
        });
        if (!idx) out.appendChild(global.UI.empty(T('planner_empty')));
        else {
          var sum = el('div', 'banner');
          sum.style.marginTop = '8px';
          sum.textContent = T('focus_total') + ': ' + U.fmtMinutes(used) + SEP(' · ') + idx + ' ' + T('homework').toLowerCase();
          out.appendChild(sum);
        }
      }

      [startField, lenField, breakField].forEach(function (f) {
        f._input.addEventListener('change', build);
      });
      build();
      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ---- Workload forecast ---- */
  Tools.register({
    id: 'workload', group: 'plan', icon: 'chart', accent: '#8b5cf6',
    title: { en: 'Workload forecast', zh: '作业量预测' },
    desc: { en: 'Estimated load for the next 14 days', zh: '未来 14 天的作业量' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = global.Views.card(T('workload'), 'chart');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '12px';
      var hint = el('p', '', T('workload_hint'));
      hint.style.fontSize = '12.5px';
      hint.style.color = 'var(--text-faint)';
      b.appendChild(hint);

      var days = [];
      for (var i = 0; i < 14; i++) {
        var key = U.addDays(U.today(), i);
        var mins = 0, count = 0;
        global.Store.all('homework').forEach(function (h) {
          if (h.status === 'done') return;
          if (h.dueDate === key) { mins += estOf(h, global.Store.settings()); count++; }
        });
        days.push({ key: key, mins: mins, count: count });
      }
      var max = Math.max.apply(null, days.map(function (d) { return d.mins; }).concat([60]));

      var chartWrap = el('div');
      chartWrap.style.display = 'flex';
      chartWrap.style.alignItems = 'flex-end';
      chartWrap.style.gap = '6px';
      chartWrap.style.height = '160px';
      chartWrap.style.padding = '8px 0';
      days.forEach(function (d) {
        var col = el('div');
        col.style.flex = '1 1 0';
        col.style.display = 'flex';
        col.style.flexDirection = 'column';
        col.style.alignItems = 'center';
        col.style.gap = '5px';
        col.style.justifyContent = 'flex-end';
        col.style.height = '100%';
        var barWrap = el('div');
        barWrap.style.width = '100%';
        barWrap.style.display = 'flex';
        barWrap.style.alignItems = 'flex-end';
        barWrap.style.height = '100%';
        var bar = el('div');
        var hgt = Math.max(3, (d.mins / max) * 100);
        bar.style.height = hgt + '%';
        bar.style.width = '100%';
        bar.style.borderRadius = '6px 6px 3px 3px';
        bar.style.background = d.mins > 120 ? 'var(--danger)' : d.mins > 60 ? 'var(--warn)' : 'var(--accent)';
        bar.style.transition = 'height .4s';
        bar.title = U.countOf(d.count, T('unit_task_one'), T('unit_task_other')) + SEP(' · ') + U.fmtMinutes(d.mins);
        barWrap.appendChild(bar);
        col.appendChild(barWrap);
        var lab = el('div');
        lab.style.fontSize = '10px';
        lab.style.color = 'var(--text-faint)';
        lab.style.fontWeight = '650';
        lab.textContent = U.weekdayShort(d.key, global.Store.settings().lang).slice(0, 2);
        col.appendChild(lab);
        var num = el('div');
        num.style.fontSize = '10px';
        num.style.color = 'var(--text-dim)';
        num.textContent = d.mins ? U.fmtMinutes(d.mins) : '—';
        col.appendChild(num);
        col.addEventListener('click', function () {
          global.App.state.selectedDay = d.key;
          global.App.go('calendar');
        });
        chartWrap.appendChild(col);
      });
      b.appendChild(chartWrap);

      var total = days.reduce(function (a, d) { return a + d.mins; }, 0);
      var busiest = days.slice().sort(function (a, x) { return x.mins - a.mins; })[0];
      var kv = el('div', 'kv');
      function row(k, v) {
        var r = el('div', 'kv__row');
        r.appendChild(el('span', 'kv__k', k));
        r.appendChild(el('span', 'kv__v', v));
        kv.appendChild(r);
      }
      row(T('focus_total'), U.fmtMinutes(total));
      if (busiest && busiest.mins) row(global.I18N.getLang() === 'zh' ? '最忙的一天' : 'Busiest day', U.formatDateLong(busiest.key, global.Store.settings().lang) + SEP(' · ') + U.fmtMinutes(busiest.mins));
      row(T('average'), U.fmtMinutes(total / 14) + ' / ' + T('day'));
      b.appendChild(kv);

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ---- Priority matrix ---- */
  Tools.register({
    id: 'matrix', group: 'plan', icon: 'target', accent: '#dc2626',
    title: { en: 'Priority matrix', zh: '优先级矩阵' },
    desc: { en: 'Sort tasks urgent vs important', zh: '按紧急与重要排序任务' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = global.Views.card(T('matrix'), 'target');
      var note = el('div', 'card__note');
      note.appendChild(global.UI.icon('warn', 15));
      note.appendChild(el('span', '', T('matrix_hint')));
      c.appendChild(note);
      var b = el('div', 'card__body');
      var grid = el('div', 'matrix');

      var QUADS = [
        { id: 'q1', priority: 'ui', title: T('matrix_q1'), sub: T('pr_ui'), cls: 'q1' },
        { id: 'q2', priority: 'i', title: T('matrix_q2'), sub: T('pr_i'), cls: 'q2' },
        { id: 'q3', priority: 'u', title: T('matrix_q3'), sub: T('pr_u'), cls: 'q3' },
        { id: 'q4', priority: 'normal', title: T('matrix_q4'), sub: T('pr_normal'), cls: 'q4' }
      ];

      QUADS.forEach(function (q) {
        var quad = el('div', 'quad quad--' + q.cls);
        var h = el('div', 'quad__head');
        h.appendChild(document.createTextNode(q.title));
        h.appendChild(el('small', '', q.sub));
        quad.appendChild(h);
        var items = global.Store.all('homework').filter(function (hw) {
          if (hw.status === 'done') return false;
          if (q.id === 'q4') return hw.priority === 'normal' || hw.priority === 'low' || !hw.priority;
          return hw.priority === q.priority;
        });
        items.forEach(function (hw) {
          var m = el('div', 'minitask');
          m.draggable = true;
          m.textContent = hw.title;
          m.addEventListener('dragstart', function (e) {
            e.dataTransfer.setData('text/plain', hw.id);
            e.dataTransfer.effectAllowed = 'move';
          });
          m.addEventListener('click', function () { global.Forms.homework(hw); });
          quad.appendChild(m);
        });
        quad.addEventListener('dragover', function (e) { e.preventDefault(); quad.classList.add('is-over'); });
        quad.addEventListener('dragleave', function () { quad.classList.remove('is-over'); });
        quad.addEventListener('drop', function (e) {
          e.preventDefault();
          quad.classList.remove('is-over');
          var id = e.dataTransfer.getData('text/plain');
          if (!id) return;
          global.Store.patch('homework', id, { priority: q.priority });
          global.App.refresh();
        });
        grid.appendChild(quad);
      });

      b.appendChild(grid);
      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ---- Countdown ---- */
  Tools.register({
    id: 'countdown', group: 'plan', icon: 'flag', accent: '#e8590c',
    title: { en: 'Countdown', zh: '倒计时' },
    desc: { en: 'Days until exams and deadlines', zh: '距离考试还有几天' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = global.Views.card(T('countdown'), 'flag');
      var h = c.querySelector('.card__head');
      var add = el('button', 'btn btn--sm btn--primary');
      add.type = 'button';
      add.appendChild(global.UI.icon('plus', 14));
      add.appendChild(document.createTextNode(T('countdown_new')));
      add.addEventListener('click', function () { addDialog(); });
      h.appendChild(add);

      var b = el('div', 'card__body');
      var todayKey = U.today();
      var list = global.Store.all('countdowns').slice().sort(function (a, x) {
        var na = U.diffDays(todayKey, a.date), nx = U.diffDays(todayKey, x.date);
        /* A record without a usable date (older versions saved one) goes last. */
        var pa = isNaN(na) ? 2 : na < 0 ? 1 : 0, px = isNaN(nx) ? 2 : nx < 0 ? 1 : 0;
        if (pa !== px) return pa - px;
        if (pa === 1) return (x.date || '') < (a.date || '') ? -1 : 1;
        return (a.date || '') < (x.date || '') ? -1 : 1;
      });
      if (!list.length) {
        b.appendChild(global.UI.empty(T('countdown_empty'), T('countdown_new'), addDialog));
      } else {
        var g = el('div', 'grid3');
        list.forEach(function (cd) {
          var n = U.diffDays(todayKey, cd.date);
          var noDate = isNaN(n);
          var isDone = n < 0;
          var t = el('div', 'tile' + (noDate ? '' : isDone ? ' tile--done' : n <= 3 ? ' tile--danger' : n <= 7 ? ' tile--warn' : ''));
          t.style.cursor = 'pointer';
          t.appendChild(el('div', 'tile__label', cd.title));
          var v = el('div', 'tile__value');
          if (noDate) {
            v.textContent = '—';
          } else if (isDone) {
            v.classList.add('tile__value--done');
            v.textContent = T('countdown_done');
          } else if (n === 0) {
            v.textContent = T('today');
          } else {
            v.appendChild(document.createTextNode(String(n)));
            v.appendChild(el('small', '', T('countdown_days')));
          }
          t.appendChild(v);
          var metaText = noDate ? G(T('date') + ' — ' + T('required'), T('gn_date_required')) : U.formatDateLong(cd.date, global.Store.settings().lang);
          if (isDone) metaText += SEP(' · ') + String(Math.abs(n)) + T('countdown_ago');
          t.appendChild(el('div', 'tile__meta', metaText));
          t.addEventListener('click', function () { addDialog(cd); });
          g.appendChild(t);
        });
        b.appendChild(g);
      }
      c.appendChild(b);
      frag.appendChild(c);

      function addDialog(existing) {
        var form = el('div', 'formgrid');
        var fT = global.UI.field({ label: T('title'), name: 'title', value: existing ? existing.title : '', autofocus: true, wide: true });
        var fD = global.UI.field({ label: T('date'), name: 'date', type: 'date', value: existing ? existing.date : U.addDays(U.today(), 30) });
        form.appendChild(fT); form.appendChild(fD);
        var acts = [{ label: T('cancel') }];
        if (existing) acts.push({ label: T('delete'), kind: 'ghost', onClick: function () { global.Store.remove('countdowns', existing.id); global.App.refresh(); return true; } });
        acts.push({
          label: T('save'), primary: true, onClick: function () {
            var v = global.UI.readFields(form);
            if (!v.title) return false;
            if (!/^\d{4}-\d{2}-\d{2}$/.test(String(v.date || '')) || isNaN(U.diffDays(U.today(), v.date))) {
              global.UI.toast(G(T('date') + ' — ' + T('required'), T('gn_date_required')), 'error');
              return false;
            }
            if (existing) global.Store.patch('countdowns', existing.id, { title: v.title, date: v.date });
            else global.Store.add('countdowns', { title: v.title, date: v.date });
            global.App.refresh();
            return true;
          }
        });
        global.UI.dialog({ title: T('countdown_new'), body: form, size: 'sm', actions: acts });
      }
      return frag;
    }
  });

  /* ---- Revision planner ---- */
  Tools.register({
    id: 'revision', group: 'plan', icon: 'check', accent: '#0f9d8f',
    title: { en: 'Revision planner', zh: '复习计划' },
    desc: { en: 'Checklist per upcoming test or exam', zh: '为每次考试列复习清单' },
    render: function () {
      var frag = document.createDocumentFragment();
      var upcoming = global.Store.all('homework').filter(function (h) {
        return (h.category === 'test' || h.category === 'exam') && h.status !== 'done';
      }).sort(function (a, b) { return (a.dueDate || '9999') < (b.dueDate || '9999') ? -1 : 1; });

      var c = global.Views.card(T('revision'), 'check');
      var hd = c.querySelector('.card__head');
      var add = el('button', 'btn btn--sm');
      add.type = 'button';
      add.textContent = G('+ ' + T('cat_test_short'), T('gn_add_test'));
      add.addEventListener('click', function () { global.Forms.homework(null, { category: 'test' }); });
      hd.appendChild(add);

      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '14px';

      if (!upcoming.length) {
        b.appendChild(global.UI.empty(T('empty'), T('homework_new'), function () {
          global.Forms.homework(null, { category: 'test' });
        }));
      }

      upcoming.forEach(function (item) {
        var box = el('div');
        box.style.border = '1px solid var(--border)';
        box.style.borderRadius = 'var(--radius-sm)';
        box.style.overflow = 'hidden';
        var head = el('div');
        head.style.display = 'flex';
        head.style.alignItems = 'center';
        head.style.gap = '10px';
        head.style.padding = '10px 12px';
        head.style.background = 'var(--surface-2)';
        var dot = el('span', 'task__dot');
        dot.style.background = global.Store.subjectColor(item.subjectId);
        head.appendChild(dot);
        var nm = el('div');
        nm.style.flex = '1 1 auto';
        nm.style.fontWeight = '650';
        nm.textContent = item.title;
        head.appendChild(nm);
        head.appendChild(el('span', 'chip chip--outline', global.Forms.catLabel(item.category)));
        var n = U.diffDays(U.today(), item.dueDate || U.today());
        head.appendChild(el('span', 'chip ' + (n <= 3 ? 'chip--danger' : 'chip--accent'), n < 0 ? T('hw_overdue') : T('due_in', { n: n })));
        box.appendChild(head);

        var body = el('div');
        body.style.padding = '10px 12px';
        var subs = item.subtasks || [];
        if (!subs.length) {
          var e2 = el('p', '', T('hw_add_subtask'));
          e2.style.fontSize = '12.5px';
          e2.style.color = 'var(--text-faint)';
          body.appendChild(e2);
        }
        subs.forEach(function (st, i) {
          var r = el('div');
          r.style.display = 'flex';
          r.style.alignItems = 'center';
          r.style.gap = '9px';
          r.style.padding = '5px 0';
          var cb = document.createElement('input');
          cb.type = 'checkbox';
          cb.checked = !!st.done;
          cb.addEventListener('change', function () {
            var arr = subs.map(function (x, j) { return j === i ? { id: x.id, text: x.text, done: cb.checked } : x; });
            global.Store.patch('homework', item.id, { subtasks: arr });
            global.App.refresh();
          });
          r.appendChild(cb);
          var tx = el('span', '', st.text);
          tx.style.fontSize = '13.5px';
          if (st.done) tx.style.textDecoration = 'line-through';
          r.appendChild(tx);
          body.appendChild(r);
        });
        var addIn = document.createElement('input');
        addIn.className = 'input';
        addIn.placeholder = T('hw_add_subtask');
        addIn.style.marginTop = '8px';
        addIn.addEventListener('keydown', function (e) {
          if (e.isComposing || e.keyCode === 229) return;
          if (e.key === 'Enter' && addIn.value.trim()) {
            e.preventDefault();
            var arr = subs.concat([{ id: U.uid('st'), text: addIn.value.trim(), done: false }]);
            global.Store.patch('homework', item.id, { subtasks: arr });
            global.App.refresh();
          }
        });
        body.appendChild(addIn);
        box.appendChild(body);
        b.appendChild(box);
      });

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ---- Free periods ---- */
  Tools.register({
    id: 'freetime', group: 'plan', icon: 'clock', accent: '#2b8a3e',
    title: { en: 'Free periods', zh: '空闲节次' },
    desc: { en: 'Where your timetable has gaps', zh: '找出课表里的空档' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = global.Views.card(T('free_periods'), 'clock');
      var b = el('div', 'card__body');
      var s = global.Store.settings();
      var periods = global.Store.all('periods').slice().sort(function (a, x) { return a.index - x.index; });
      var dayCount = s.showWeekends ? 7 : 5;
      var kv = el('div', 'kv');

      for (var d = 0; d < dayCount; d++) {
        var key = U.addDays(U.weekStartKey(U.today(), dayCount === 5 || s.weekStartMonday), d);
        var lessons = global.Store.lessonsFor(key).filter(function (l) { return l.subjectId; });
        var busy = {};
        lessons.forEach(function (l) { busy[l.period.id] = l; });
        var free = periods.filter(function (p) { return !busy[p.id]; });
        var r = el('div', 'kv__row');
        r.style.alignItems = 'flex-start';
        var k = el('span', 'kv__k');
        k.textContent = U.formatDate(key, s.lang, { weekday: 'long' });
        k.style.minWidth = '120px';
        r.appendChild(k);
        var chips = el('div', 'chips');
        chips.style.marginLeft = 'auto';
        chips.style.justifyContent = 'flex-end';
        if (!free.length) chips.appendChild(el('span', 'chip chip--outline', T('none')));
        free.forEach(function (p) {
          chips.appendChild(global.UI.chip(T('period') + ' ' + p.index + (p.start ? SEP(' · ') + p.start : ''), { kind: 'ok' }));
        });
        r.appendChild(chips);
        kv.appendChild(r);
      }
      b.appendChild(kv);

      var today = U.today();
      var now = U.nowTime();
      var freeNow = periods.filter(function (p) {
        return p.start && p.end && p.start <= now && now < p.end &&
          !global.Store.lessonsFor(today).some(function (l) { return l.period && l.period.id === p.id && l.subjectId; });
      });
      var banner = el('div', 'banner' + (freeNow.length ? ' banner--ok' : ''));
      banner.style.marginTop = '12px';
      banner.textContent = freeNow.length
        ? G(T('cal_free') + ' — ' + T('period') + ' ' + freeNow[0].index + ' (' + freeNow[0].start + '–' + freeNow[0].end + ')',
            T('cal_free') + ': ' + T('period') + ' ' + freeNow[0].index + ', ' + freeNow[0].start + '–' + freeNow[0].end)
        : (global.Store.lessonsFor(today).some(function (lesson) { return lesson.subjectId && lesson.start <= now && now < lesson.end; })
          ? T('cal_lesson') : (global.I18N.getLang() === 'zh' ? '当前没有课程' : 'No lesson now'));
      b.appendChild(banner);

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ================================================================== */
  /* FOCUS                                                               */
  /* ================================================================== */
  Tools.register({
    id: 'pomodoro', group: 'focus', icon: 'timer', accent: '#3b82f6',
    title: { en: 'Focus timer', zh: '专注计时' },
    desc: { en: 'Pomodoro with study logging', zh: '番茄钟并记录学习时长' },
    render: function () {
      var s = global.Store.settings();
      var st = ctxStore();
      function ctxStore() {
        if (!global.__pomo) {
          global.__pomo = {
            phase: 'focus', remain: pomoMin(s, 'pomodoroFocus') * 60, running: false, rounds: 0, timer: null,
            subjectId: '', startAt: 0
          };
        }
        return global.__pomo;
      }

      var frag = document.createDocumentFragment();
      var c = global.Views.card(T('pomodoro'), 'timer');
      var h = c.querySelector('.card__head');
      var subjSel = document.createElement('select');
      subjSel.className = 'input';
      subjSel.style.maxWidth = '180px';
      subjSel.appendChild(new Option(T('subject') + ': —', ''));
      global.Store.activeSubjects().forEach(function (x) {
        var o = new Option(global.Store.subjectName(x.id), x.id);
        if (st.subjectId === x.id) o.selected = true;
        subjSel.appendChild(o);
      });
      subjSel.addEventListener('change', function () { st.subjectId = subjSel.value; });
      h.appendChild(subjSel);

      var b = el('div', 'card__body');
      var pomo = el('div', 'pomo');
      var phase = el('div', 'pomo__phase');
      var time = el('div', 'pomo__time');
      var dots = el('div', 'pomo__dots');
      pomo.appendChild(phase);
      pomo.appendChild(time);
      pomo.appendChild(dots);

      var ctrls = el('div', 'hstack');
      var startBtn = el('button', 'btn btn--primary');
      startBtn.type = 'button';
      var resetBtn = el('button', 'btn', T('pomodoro_reset'));
      resetBtn.type = 'button';
      ctrls.appendChild(startBtn);
      ctrls.appendChild(resetBtn);
      pomo.appendChild(ctrls);

      var stat = el('div', 'grid3');
      stat.style.width = '100%';
      stat.style.marginTop = '10px';
      pomo.appendChild(stat);
      b.appendChild(pomo);

      function duration() {
        if (st.phase === 'focus') return pomoMin(s, 'pomodoroFocus') * 60;
        if (st.phase === 'long') return pomoMin(s, 'pomodoroLong') * 60;
        return pomoMin(s, 'pomodoroBreak') * 60;
      }

      function render() {
        phase.textContent = st.phase === 'focus' ? T('pomodoro_focus') : st.phase === 'long' ? T('pomodoro_long') : T('pomodoro_break');
        phase.className = 'pomo__phase ' + (st.phase === 'focus' ? 'pomo__phase--focus' : 'pomo__phase--break');
        var m = Math.floor(st.remain / 60), sec = st.remain % 60;
        time.textContent = U.pad(m) + ':' + U.pad(sec);
        startBtn.textContent = st.running ? T('pomodoro_pause') : T('pomodoro_start');
        startBtn.classList.toggle('btn--primary', !st.running);
        dots.innerHTML = '';
        for (var i = 0; i < 4; i++) {
          var d = el('i', i < (st.rounds % 4) ? 'on' : '');
          dots.appendChild(d);
        }
        var stats = global.Store.stats();
        stat.innerHTML = '';
        function tile(l, v) {
          var t = el('div', 'tile');
          t.appendChild(el('div', 'tile__label', l));
          t.appendChild(el('div', 'tile__value', v));
          return t;
        }
        stat.appendChild(tile(T('pomodoro_sessions'), String(stats.sessionsToday)));
        stat.appendChild(tile(T('pomodoro_minutes'), String(stats.minutesToday)));
        stat.appendChild(tile(T('focus_total'), U.fmtMinutes(stats.minutesTotal)));
      }

      /* Remaining time comes from the stored end timestamp, not from counting
         interval callbacks: browsers throttle or suspend timers in background
         tabs and on a locked phone, so a tick count runs slow. */
      function syncRemain() {
        if (st.running && st.endAt) st.remain = Math.max(0, Math.ceil((st.endAt - Date.now()) / 1000));
      }

      function tick() {
        syncRemain();
        if (st.remain <= 0) {
          complete();
          return;
        }
        render();
      }
      /* The running interval calls whichever view is current, so coming back
         to this page after navigating away shows the live time. */
      st.onTick = tick;
      if (!st.visBound && typeof document !== 'undefined' && document.addEventListener) {
        st.visBound = true;
        document.addEventListener('visibilitychange', function () {
          if (st.running && st.onTick) st.onTick();
        });
      }

      function complete() {
        clearInterval(st.timer);
        st.timer = null;
        st.running = false;
        st.endAt = 0;
        if (st.phase === 'focus') {
          var mins = pomoMin(s, 'pomodoroFocus');
          global.Store.add('studySessions', {
            date: st.focusDate || U.today(), subjectId: st.subjectId, minutes: mins,
            start: st.focusStart || U.nowTime(), note: 'pomodoro'
          });
          st.focusStart = '';
          st.focusDate = '';
          st.rounds++;
          st.phase = (st.rounds % 4 === 0) ? 'long' : 'break';
          if (navigator.vibrate) { try { navigator.vibrate([120, 60, 120]); } catch (e) {} }
          global.UI.toast(T('pomodoro_focus') + ' \u2713 ' + mins + ' ' + T('min'), 'ok');
        } else {
          st.phase = 'focus';
          global.UI.toast(T('pomodoro_break') + ' \u2713', 'ok');
        }
        st.remain = duration();
        render();
        if (s.pomodoroAuto) start();
      }

      function start() {
        if (st.running) return;
        if (st.phase === 'focus' && !st.focusStart) {
          st.focusStart = U.nowTime();   // when the focus session began
          st.focusDate = U.today();
        }
        st.running = true;
        st.endAt = Date.now() + st.remain * 1000;
        st.timer = setInterval(function () { if (st.onTick) st.onTick(); }, 1000);
        render();
      }
      function pause() {
        syncRemain();
        st.running = false;
        st.endAt = 0;
        clearInterval(st.timer);
        st.timer = null;
        render();
      }

      startBtn.addEventListener('click', function () { st.running ? pause() : start(); });
      resetBtn.addEventListener('click', function () {
        pause();
        st.phase = 'focus';
        st.remain = duration();
        st.focusStart = '';
        st.focusDate = '';
        render();
      });

      syncRemain();
      render();
      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ---- Stopwatch ---- */
  Tools.register({
    id: 'stopwatch', group: 'focus', icon: 'timer', accent: '#5c940d',
    title: { en: 'Stopwatch', zh: '秒表' },
    desc: { en: 'Timed laps and splits', zh: '计时与分段记录' },
    render: function () {
      var st = global.__sw || (global.__sw = { t: 0, running: false, timer: null, laps: [], last: 0 });
      var frag = document.createDocumentFragment();
      var c = global.Views.card(T('stopwatch'), 'timer');
      var b = el('div', 'card__body');
      var pomo = el('div', 'pomo');
      var time = el('div', 'pomo__time');
      pomo.appendChild(time);
      var ctrls = el('div', 'hstack');
      var startBtn = el('button', 'btn btn--primary');
      var lapBtn = el('button', 'btn');
      var resetBtn = el('button', 'btn', T('pomodoro_reset'));
      ctrls.appendChild(startBtn); ctrls.appendChild(lapBtn); ctrls.appendChild(resetBtn);
      pomo.appendChild(ctrls);
      b.appendChild(pomo);
      var lapList = el('div', 'kv');
      b.appendChild(lapList);

      function fmt(ms) {
        var t = Math.floor(ms / 10);
        var cs = t % 100, sec = Math.floor(t / 100) % 60, min = Math.floor(t / 6000);
        return U.pad(min) + ':' + U.pad(sec) + '.' + U.pad(cs);
      }
      function render() {
        time.textContent = fmt(st.t);
        startBtn.textContent = st.running ? T('pomodoro_pause') : T('pomodoro_start');
        startBtn.classList.toggle('btn--primary', !st.running);
        lapBtn.textContent = st.running ? 'Lap' : 'Reset';
        lapList.innerHTML = '';
        st.laps.forEach(function (l, i) {
          var r = el('div', 'kv__row');
          r.appendChild(el('span', 'kv__k', '#' + (st.laps.length - i)));
          r.appendChild(el('span', 'kv__v', fmt(l)));
          lapList.appendChild(r);
        });
      }
      startBtn.addEventListener('click', function () {
        if (st.running) {
          clearInterval(st.timer); st.timer = null; st.running = false;
        } else {
          st.running = true;
          var base = Date.now() - st.t;
          st.timer = setInterval(function () { st.t = Date.now() - base; render(); }, 47);
        }
        render();
      });
      lapBtn.addEventListener('click', function () {
        if (st.running) { st.laps.unshift(st.t); render(); }
        else { st.t = 0; st.laps = []; render(); }
      });
      resetBtn.addEventListener('click', function () {
        clearInterval(st.timer); st.timer = null;
        st.running = false; st.t = 0; st.laps = [];
        render();
      });
      render();
      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ---- Study log ---- */
  Tools.register({
    id: 'studylog', group: 'focus', icon: 'chart', accent: '#0b7285',
    title: { en: 'Study log', zh: '学习记录' },
    desc: { en: 'Every focus session, by subject', zh: '按科目统计的学习时长' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = global.Views.card(T('study_log'), 'chart');
      var h = c.querySelector('.card__head');
      var add = el('button', 'btn btn--sm btn--primary');
      add.type = 'button';
      add.textContent = G('+ ' + T('add'), T('gn_add'));
      add.addEventListener('click', function () { addSession(); });
      h.appendChild(add);
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '14px';

      var sessions = global.Store.all('studySessions');
      var bySubject = {};
      var total = 0;
      sessions.forEach(function (x) {
        bySubject[x.subjectId || '__none__'] = (bySubject[x.subjectId || '__none__'] || 0) + (x.minutes || 0);
        total += x.minutes || 0;
      });

      var tiles = el('div', 'grid3');
      function tile(l, v, m) {
        var t = el('div', 'tile');
        t.appendChild(el('div', 'tile__label', l));
        t.appendChild(el('div', 'tile__value', v));
        if (m) t.appendChild(el('div', 'tile__meta', m));
        return t;
      }
      tiles.appendChild(tile(T('focus_total'), U.fmtMinutes(total),
        U.countOf(sessions.length, T('unit_session_one'), T('unit_session_other'))));
      tiles.appendChild(tile(T('pomodoro_minutes'), String(global.Store.stats().minutesToday), T('today')));
      tiles.appendChild(tile(T('average'), sessions.length ? U.fmtMinutes(total / Math.max(1, U.uniq(sessions.map(function (x) { return x.date; })).length)) : '—', T('day')));
      b.appendChild(tiles);

      if (!sessions.length) b.appendChild(global.UI.empty(T('study_log_empty')));
      else {
        b.appendChild(el('div', 'section-title', T('grades_by_subject')));
        var rows = Object.keys(bySubject).sort(function (a, x) { return bySubject[x] - bySubject[a]; });
        var kv = el('div', 'kv');
        rows.forEach(function (sid) {
          var r = el('div', 'kv__row');
          var dot = el('span', 'task__dot');
          dot.style.background = sid === '__none__' ? 'var(--text-faint)' : global.Store.subjectColor(sid);
          r.appendChild(dot);
          r.appendChild(el('span', '', sid === '__none__' ? T('unassigned') : global.Store.subjectName(sid)));
          var bar = global.UI.bar(bySubject[sid] / bySubject[rows[0]] * 100);
          bar.style.maxWidth = '160px';
          bar.style.marginLeft = 'auto';
          r.appendChild(bar);
          r.appendChild(el('span', 'kv__v', U.fmtMinutes(bySubject[sid])));
          kv.appendChild(r);
        });
        b.appendChild(kv);
      }

      var recent = sessions.slice().sort(function (a, x) { return (x.date || '') < (a.date || '') ? -1 : 1; }).slice(0, 15);
      if (recent.length) {
        b.appendChild(el('div', 'section-title', T('fin_recent')));
        var rk = el('div', 'kv');
        recent.forEach(function (x) {
          var r = el('div', 'kv__row');
          r.appendChild(el('span', 'kv__k', U.formatDateShort(x.date, global.Store.settings().lang)));
          r.appendChild(el('span', '', x.subjectId ? global.Store.subjectName(x.subjectId) : T('unassigned')));
          r.appendChild(el('span', 'kv__v', U.fmtMinutes(x.minutes)));
          var del = el('button', 'iconbtn');
          del.type = 'button';
          del.appendChild(global.UI.icon('trash', 14));
          del.addEventListener('click', function () { global.Store.remove('studySessions', x.id); global.App.refresh(); });
          r.appendChild(del);
          rk.appendChild(r);
        });
        b.appendChild(rk);
      }

      function addSession() {
        var form = el('div', 'formgrid');
        var subjects = global.Store.activeSubjects();
        var fS = global.UI.field({
          label: T('subject'), name: 'subjectId', type: 'select',
          options: [{ value: '', label: G('— ' + T('unassigned') + ' —', T('gn_none')) }].concat(
            subjects.map(function (x) { return { value: x.id, label: global.Store.subjectName(x.id) }; }))
        });
        var fD = global.UI.field({ label: T('date'), name: 'date', type: 'date', value: U.today() });
        var fM = global.UI.field({ label: T('hw_est') + ' (' + T('min') + ')', name: 'minutes', type: 'number', value: 45, min: 1 });
        var fN = global.UI.field({ label: T('note'), name: 'note', wide: true });
        form.appendChild(fS); form.appendChild(global.UI.row([fD, fM])); form.appendChild(fN);
        global.UI.dialog({
          title: T('study_log'), body: form, size: 'sm',
          actions: [{ label: T('cancel') }, {
            label: T('save'), primary: true, onClick: function () {
              var v = global.UI.readFields(form);
              global.Store.add('studySessions', {
                subjectId: v.subjectId, date: v.date || U.today(),
                minutes: wholeMinutes(v.minutes, 30, 1440), note: v.note, start: U.nowTime()
              });
              global.App.refresh();
              return true;
            }
          }]
        });
      }

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ---- Habits ---- */
  Tools.register({
    id: 'habit', group: 'focus', icon: 'star', accent: '#9c36b5',
    title: { en: 'Habit tracker', zh: '习惯打卡' },
    desc: { en: 'Daily habits and streaks', zh: '每日打卡与连续天数' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = global.Views.card(T('habit') , 'star');
      var h = c.querySelector('.card__head');
      var add = el('button', 'btn btn--sm btn--primary');
      add.type = 'button';
      add.textContent = G('+ ' + T('add'), T('gn_add'));
      add.addEventListener('click', function () {
        var form = el('div', 'formgrid');
        var f = global.UI.field({ label: T('name'), name: 'name', autofocus: true, wide: true });
        form.appendChild(f);
        global.UI.dialog({
          title: T('habit'), body: form, size: 'sm',
          actions: [{ label: T('cancel') }, {
            label: T('save'), primary: true, onClick: function () {
              var v = global.UI.readFields(form);
              if (!v.name) return false;
              global.Store.add('habits', { name: v.name, days: {}, color: U.colorFor(v.name) });
              global.App.refresh();
              return true;
            }
          }]
        });
      });
      h.appendChild(add);

      var b = el('div', 'card__body');
      var habits = global.Store.all('habits');
      if (!habits.length) {
        b.appendChild(global.UI.empty(T('empty'), T('add'), function () { add.click(); }));
      }
      var today = U.today();
      habits.forEach(function (hb) {
        var days = hb.days || {};
        var box = el('div');
        box.style.marginBottom = '16px';
        var top = el('div', 'hstack');
        var nm = el('div');
        nm.style.fontWeight = '650';
        nm.style.flex = '1 1 auto';
        nm.textContent = hb.name;
        top.appendChild(nm);
        var streak = 0;
        for (var i = 0; i < 400; i++) {
          if (days[U.addDays(today, -i)]) streak++;
          else if (i > 0) break;
        }
        top.appendChild(el('span', 'chip chip--accent', T('streak_days', { n: streak })));
        var del = el('button', 'iconbtn');
        del.type = 'button';
        del.appendChild(global.UI.icon('trash', 14));
        del.addEventListener('click', function () { global.Store.remove('habits', hb.id); global.App.refresh(); });
        top.appendChild(del);
        box.appendChild(top);

        var strip = el('div');
        strip.style.display = 'flex';
        strip.style.gap = '5px';
        strip.style.marginTop = '9px';
        strip.style.flexWrap = 'wrap';
        for (var j = 27; j >= 0; j--) {
          var key = U.addDays(today, -j);
          var on = !!days[key];
          var cell = el('div');
          cell.style.width = '24px';
          cell.style.height = '24px';
          cell.style.borderRadius = '7px';
          cell.style.cursor = 'pointer';
          cell.style.display = 'grid';
          cell.style.placeItems = 'center';
          cell.style.fontSize = '9px';
          cell.style.fontWeight = '700';
          cell.style.background = on ? (hb.color || 'var(--accent)') : 'var(--surface-3)';
          cell.style.color = on ? '#fff' : 'var(--text-faint)';
          cell.textContent = String(U.fromKey(key).getDate());
          cell.title = U.formatDateLong(key, global.Store.settings().lang);
          (function (k) {
            cell.addEventListener('click', function () {
              var d2 = Object.assign({}, days);
              if (d2[k]) delete d2[k]; else d2[k] = true;
              global.Store.patch('habits', hb.id, { days: d2 });
              global.App.refresh();
            });
          })(key);
          strip.appendChild(cell);
        }
        box.appendChild(strip);
        b.appendChild(box);
      });
      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ---- Sleep / bedtime ---- */
  Tools.register({
    id: 'sleep', group: 'focus', icon: 'moon', accent: '#4c6ef5',
    title: { en: 'Bedtime calculator', zh: '睡眠计算' },
    desc: { en: 'When to sleep for a full cycle count', zh: '按睡眠周期推算就寝时间' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = global.Views.card(T('sleep'), 'moon');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '13px';

      var mode = 'wake';
      var seg = el('div', 'segmented');
      [['wake', global.I18N.getLang() === 'zh' ? '我要几点起床' : 'I need to wake at'],
        ['sleep', global.I18N.getLang() === 'zh' ? '我准备几点睡' : 'I will go to bed at']].forEach(function (m, i) {
        var btn = el('button', null, m[1]);
        btn.type = 'button';
        if (i === 0) btn.classList.add('is-active');
        btn.addEventListener('click', function () {
          mode = m[0];
          Array.prototype.forEach.call(seg.children, function (x) { x.classList.remove('is-active'); });
          btn.classList.add('is-active');
          run();
        });
        seg.appendChild(btn);
      });
      b.appendChild(seg);

      var row = el('div', 'hstack');
      var timeIn = document.createElement('input');
      timeIn.type = 'time';
      timeIn.className = 'input';
      timeIn.style.maxWidth = '150px';
      timeIn.value = '06:45';
      timeIn.addEventListener('change', run);
      row.appendChild(timeIn);
      b.appendChild(row);

      var out = el('div', 'kv');
      b.appendChild(out);

      function run() {
        var base = U.timeToMinutes(timeIn.value || '06:45');
        out.innerHTML = '';
        var cycle = 90, fall = 14;
        var label = el('div', 'section-title', global.I18N.getLang() === 'zh'
          ? (mode === 'wake' ? '预计就寝时间' : '预计起床时间')
          : (mode === 'wake' ? 'Estimated bedtimes' : 'Estimated wake times'));
        out.appendChild(label);
        for (var n = 6; n >= 4; n--) {
          var total = n * cycle + fall;
          var t = mode === 'wake' ? base - total : base + total;
          t = ((t % 1440) + 1440) % 1440;
          var r = el('div', 'kv__row');
          var v = el('span', 'kv__v');
          v.style.fontSize = '17px';
          v.style.fontFamily = 'var(--font-display)';
          v.style.marginLeft = '0';
          v.textContent = U.minutesToTime(t);
          r.appendChild(v);
          r.appendChild(el('span', '', U.countOf(n, T('unit_cycle_one'), T('unit_cycle_other')) + SEP(' · ') + (n * 1.5) + ' h'));
          out.appendChild(r);
        }
        var note = el('p', '', global.I18N.getLang() === 'zh'
          ? '按每个周期 90 分钟、入睡 14 分钟估算。实际周期因人而异。'
          : 'These estimates assume 90 minutes per cycle and 14 minutes to fall asleep. Actual cycle length varies.');
        note.style.fontSize = '12.5px';
        note.style.color = 'var(--text-faint)';
        note.style.marginTop = '8px';
        out.appendChild(note);
      }
      run();
      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  global.Tools = Tools;
})(window);
