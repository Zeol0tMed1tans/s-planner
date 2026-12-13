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
  Tools.RETIRED = ['ai', 'summarize', 'notes', 'quizgen', 'ftable'];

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
        startX = e.clientX;
        startY = e.clientY;
        var sx = startX, sy = startY;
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

    var isZhHub = function () { return global.I18N && global.I18N.getLang && global.I18N.getLang() === 'zh'; };
    ctx.toolGroup = ctx.toolGroup || 'all';
    ctx.toolSubject = ctx.toolSubject || 'all';

    /* Subject-based tool grouping (dash chat: "tools可以拿科目分") */
    var SUBJECT_BUCKETS = [
      { id: 'all', label: { en: 'All subjects', zh: '全部科目' } },
      { id: 'math', label: { en: 'Maths', zh: '数学' }, ids: ['calc', 'graph', 'solver', 'basen', 'complex', 'stats', 'percent', 'units', 'formulas'] },
      { id: 'science', label: { en: 'Physics & Chem', zh: '物理 / 化学' }, ids: ['elements', 'formulas', 'calc', 'units', 'graph', 'stats', 'mistakes'] },
      { id: 'humanities', label: { en: 'English & Humanities', zh: '英语 / 文科' }, ids: ['essay', 'cite', 'vocab', 'reading', 'flashcards', 'wordcount', 'mistakes'] },
      { id: 'study', label: { en: 'Planning & Study', zh: '规划 / 专注' }, ids: ['timetable', 'dayplan', 'workload', 'gpacalc', 'pomodoro', 'studylog', 'habit', 'countdown', 'attendance', 'mistakes', 'flashcards'] }
    ];
    function toolMatchesSubject(tool, subjKey) {
      if (!subjKey || subjKey === 'all') return true;
      for (var i = 0; i < SUBJECT_BUCKETS.length; i++) {
        var bk = SUBJECT_BUCKETS[i];
        if (bk.id === subjKey) return bk.ids && bk.ids.indexOf(tool.id) >= 0;
      }
      return true;
    }

    var groupBar = el('div', 'toolgroups');
    groupBar.setAttribute('role', 'tablist');
    groupBar.setAttribute('aria-label', isZhHub() ? '工具分类' : 'Tool categories');
    var groupOpts = [{ id: 'all', label: { en: 'All tools', zh: '全部' }, icon: 'grid' }].concat(Tools.groups || []);
    groupOpts.forEach(function (g) {
      var gb = el('button', 'toolgroups__pill' + (ctx.toolGroup === g.id ? ' is-active' : ''));
      gb.type = 'button';
      gb.setAttribute('role', 'tab');
      gb.setAttribute('aria-selected', ctx.toolGroup === g.id ? 'true' : 'false');
      gb.setAttribute('data-toolgroup', g.id);
      if (g.icon) gb.appendChild(global.UI.icon(g.icon, 14));
      gb.appendChild(document.createTextNode(Tools.label(g.label)));
      gb.addEventListener('click', function () {
        ctx.toolGroup = g.id;
        Array.prototype.forEach.call(groupBar.children, function (btn) {
          var on = btn === gb;
          btn.classList.toggle('is-active', on);
          btn.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        renderGrid(si.value);
      });
      groupBar.appendChild(gb);
    });
    wrap.appendChild(groupBar);

    var subjBar = el('div', 'toolgroups toolgroups--subjects');
    subjBar.setAttribute('role', 'tablist');
    subjBar.setAttribute('aria-label', isZhHub() ? '按科目筛选工具' : 'Filter tools by subject');
    SUBJECT_BUCKETS.forEach(function (sb) {
      var btn = el('button', 'toolgroups__pill' + (ctx.toolSubject === sb.id ? ' is-active' : ''), Tools.label(sb.label));
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', ctx.toolSubject === sb.id ? 'true' : 'false');
      btn.setAttribute('data-toolsubj', sb.id);
      btn.addEventListener('click', function () {
        ctx.toolSubject = sb.id;
        Array.prototype.forEach.call(subjBar.children, function (elBtn) {
          var on = elBtn === btn;
          elBtn.classList.toggle('is-active', on);
          elBtn.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        renderGrid(si.value);
      });
      subjBar.appendChild(btn);
    });
    wrap.appendChild(subjBar);

    var pinnedWrap = el('div', 'toolsec');
    pinnedWrap.style.display = 'none';
    var pinnedHead = el('div', 'toolsec__head');
    pinnedHead.appendChild(el('span', 'toolsec__title', isZhHub() ? '★ 已置顶工具' : '★ Pinned tools'));
    var pinnedCount = el('span', 'toolsec__count');
    pinnedHead.appendChild(pinnedCount);
    pinnedWrap.appendChild(pinnedHead);
    var pinGrid = el('div', 'toolgrid');
    pinnedWrap.appendChild(pinGrid);
    wrap.appendChild(pinnedWrap);

    var grid = el('div', 'toolgrid');
    grid.style.marginTop = '4px';
    wrap.appendChild(grid);

    function renderGrid(filter) {
      pinGrid.innerHTML = '';
      grid.innerHTML = '';
      var q = (filter || '').toLowerCase();
      var grp = ctx.toolGroup || 'all';
      var subj = ctx.toolSubject || 'all';
      var live = Tools.registry.filter(function (t) { return Tools.RETIRED.indexOf(t.id) < 0; });
      var ordered = global.Store.orderedTools(live);
      var visible = ordered.filter(function (o) {
        if (o.hidden && !editing) return false;
        if (grp !== 'all' && o.tool.group !== grp) return false;
        if (subj !== 'all' && !toolMatchesSubject(o.tool, subj)) return false;
        if (!q) return true;
        var name = Tools.label(o.tool.title) + ' ' + Tools.label(o.tool.desc);
        return name.toLowerCase().indexOf(q) >= 0;
      });

      var pinned = (!q && !editing && grp === 'all' && subj === 'all') ? visible.filter(function (o) { return !!o.fav; }) : [];
      if (pinned.length) {
        pinnedWrap.style.display = '';
        pinnedCount.textContent = String(pinned.length);
        pinned.forEach(function (o) {
          pinGrid.appendChild(toolCard(o, editing));
        });
      } else {
        pinnedWrap.style.display = 'none';
      }

      var unpinned = (!q && !editing && pinned.length) ? visible.filter(function (o) { return !o.fav; }) : visible;
      unpinned.forEach(function (o) {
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
      if (o.fav && editingMode) {
        var st = el('span');
        st.style.color = '#e5a13a';
        st.style.marginLeft = '5px';
        st.innerHTML = '\u2605';
        nm.appendChild(st);
      }
      c.appendChild(nm);
      c.appendChild(el('div', 'toolcard__desc', Tools.label(t.desc)));

      if (!editingMode) {
        var pinBtn = el('span', 'toolcard__pin' + (o.fav ? ' is-pinned' : ''), o.fav ? '★' : '☆');
        pinBtn.setAttribute('role', 'button');
        pinBtn.tabIndex = 0;
        pinBtn.title = o.fav
          ? (isZhHub() ? '取消置顶' : 'Unpin tool')
          : (isZhHub() ? '置顶工具' : 'Pin tool');
        pinBtn.setAttribute('aria-label', pinBtn.title);
        pinBtn.setAttribute('aria-pressed', o.fav ? 'true' : 'false');
        var doPin = function (e) {
          e.preventDefault();
          e.stopPropagation();
          global.Store.setToolFlag(t.id, 'fav', !o.fav);
          renderGrid(si.value);
        };
        pinBtn.addEventListener('click', doPin);
        pinBtn.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') doPin(e);
        });
        c.appendChild(pinBtn);
      }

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
      var lenField = global.UI.field({ label: T('hw_est') + ' (' + T('min') + ')', name: 'len', type: 'number', value: ctx.planLen !== undefined ? ctx.planLen : 90, min: 15, step: 15 });
      var breakField = global.UI.field({ label: T('pomodoro_break'), name: 'brk', type: 'number', value: ctx.planBreak !== undefined ? ctx.planBreak : 10, min: 0, max: 60, step: 5 });
      row.appendChild(startField);
      row.appendChild(lenField);
      row.appendChild(breakField);
      b.appendChild(row);

      var out = el('div', 'kv');
      b.appendChild(out);

      function build() {
        var zh = global.I18N.getLang() === 'zh';
        ctx.planStart = startField._input.value || '17:30';
        var rawLen = Number(lenField._input.value);
        ctx.planLen = isFinite(rawLen) && rawLen >= 15 ? Math.min(480, Math.round(rawLen)) : 90;
        var rawBrk = breakField._input.value;
        ctx.planBreak = rawBrk === '' ? 10 : Math.max(0, Math.min(60, Math.round(Number(rawBrk) || 0)));
        var totalMin = ctx.planLen;
        var today = U.today();

        var items = global.Store.unifiedTasks({ includeDone: false }).filter(function (t) {
          if (t.kind === 'todo') return t.dueDate && t.dueDate <= today;
          return true;
        }).map(function (t) {
          var due = t.dueDate || '9999-12-31';
          var urg = due < today ? 0 : due === today ? 1 : 2;
          return {
            kind: t.kind === 'homework' ? 'hw' : 'todo',
            item: t.raw,
            title: t.title,
            subjectId: t.subjectId,
            due: due,
            urg: urg,
            pri: global.Forms.PRIORITIES.indexOf(t.hwPriority),
            dur: t.kind === 'homework' ? estOf(t.raw, s) : t.estMinutes
          };
        });
        var pool = items.sort(function (a, x) {
          if (a.urg !== x.urg) return a.urg - x.urg;
          if (a.pri !== x.pri) return a.pri - x.pri;
          return a.due < x.due ? -1 : a.due > x.due ? 1 : 0;
        });

        out.innerHTML = '';
        if (!pool.length) { out.appendChild(global.UI.empty(T('planner_empty'))); return; }

        var cursor = U.timeToMinutes(ctx.planStart);
        var end = cursor + totalMin;
        var idx = 0;
        var used = 0;
        for (var pi = 0; pi < pool.length; pi++) {
          var rem = end - cursor;
          if (rem < 10) break;
          var entry = pool[pi];
          var dur = entry.dur;
          var partial = false;
          if (dur > rem) {
            /* Time-box the top task instead of skipping everything when an assignment exceeds remaining time. */
            if (idx === 0 || rem >= 15) {
              dur = rem;
              partial = true;
            } else {
              continue;
            }
          }
          var r = el('div', 'kv__row');
          var time = el('span', 'kv__k');
          time.textContent = U.minutesToTime(cursor) + '–' + U.minutesToTime(cursor + dur);
          time.style.fontFamily = 'var(--mono)';
          time.style.minWidth = '108px';
          r.appendChild(time);
          var dot = el('span', 'task__dot');
          dot.style.background = entry.subjectId ? global.Store.subjectColor(entry.subjectId) : 'var(--accent)';
          r.appendChild(dot);
          var nm = el('span');
          nm.style.flex = '1 1 auto';
          nm.style.minWidth = '0';
          nm.style.fontWeight = '600';
          nm.textContent = entry.title;
          r.appendChild(nm);
          if (entry.kind === 'todo') r.appendChild(el('span', 'chip chip--outline', T('todo_title')));
          if (entry.urg === 0) r.appendChild(el('span', 'chip chip--danger', T('hw_overdue')));
          r.appendChild(el('span', 'chip chip--outline', partial ? (U.fmtMinutes(dur) + ' / ' + U.fmtMinutes(entry.dur)) : U.fmtMinutes(dur)));
          var focusBtn = el('button', 'btn btn--xs btn--focus', '\u25B6 ' + (zh ? '专注' : 'Focus'));
          focusBtn.type = 'button';
          focusBtn.title = zh ? '开始任务专注计时' : 'Start Focus timer for this task';
          (function (en, focusDur) {
            focusBtn.addEventListener('click', function (ev) {
              ev.stopPropagation();
              if (global.App && global.App.startFocusTask) {
                global.App.startFocusTask({
                  id: en.item.id,
                  kind: en.kind === 'todo' ? 'todo' : 'homework',
                  title: en.title,
                  subjectId: en.subjectId || '',
                  estMinutes: focusDur
                });
              }
            });
          })(entry, dur);
          r.appendChild(focusBtn);
          r.style.cursor = 'pointer';
          (function (en) {
            r.addEventListener('click', function () {
              if (en.kind === 'todo') global.Forms.todo(en.item);
              else global.Forms.homework(en.item);
            });
          })(entry);
          out.appendChild(r);
          cursor += dur;
          used += dur;
          idx++;
          if (ctx.planBreak > 0 && pi < pool.length - 1 && (end - cursor) >= ctx.planBreak + 10) {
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
        }
        if (!idx) out.appendChild(global.UI.empty(T('planner_empty')));
        else {
          var sum = el('div', 'banner');
          sum.style.marginTop = '8px';
          sum.textContent = T('focus_total') + ': ' + U.fmtMinutes(used) + SEP(' · ') + U.countOf(idx, T('unit_task_one'), T('unit_task_other')) + (ctx.planBreak === 0 ? SEP(' · ') + (zh ? '无休息' : 'No breaks') : '');
          out.appendChild(sum);
        }
      }

      [startField, lenField, breakField].forEach(function (f) {
        f._input.addEventListener('input', build);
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
    render: function (ctx) {
      var frag = document.createDocumentFragment();
      var zh = global.I18N.getLang() === 'zh';
      var lang = global.Store.settings().lang;
      var s = global.Store.settings();
      var today = U.today();
      ctx.wfCap = ctx.wfCap || 90;
      ctx.wfMode = ctx.wfMode === 'spread' ? 'spread' : 'due';

      var c = global.Views.card(T('workload'), 'chart');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '12px';

      /* Controls toolbar: daily capacity pills + due vs spread pacing */
      var toolbar = el('div', 'wf-toolbar');
      var capWrap = el('div', 'wf-ctrl');
      capWrap.appendChild(el('span', 'wf-ctrl__label', zh ? '每日上限' : 'Daily cap'));
      var capGrp = el('div', 'btn-group');
      [60, 90, 120, 180].forEach(function (mins) {
        var btn = el('button', ctx.wfCap === mins ? 'is-active' : '', mins >= 60 && mins % 60 === 0 ? (mins / 60) + 'h' : mins + 'm');
        btn.type = 'button';
        btn.addEventListener('click', function () { ctx.wfCap = mins; renderForecast(); });
        capGrp.appendChild(btn);
      });
      capWrap.appendChild(capGrp);
      toolbar.appendChild(capWrap);

      var modeGrp = el('div', 'btn-group');
      [['due', zh ? '按截止日' : 'Due date'], ['spread', zh ? '均匀分摊' : 'Spread pacing']].forEach(function (m) {
        var btn = el('button', ctx.wfMode === m[0] ? 'is-active' : '', m[1]);
        btn.type = 'button';
        btn.addEventListener('click', function () { ctx.wfMode = m[0]; renderForecast(); });
        modeGrp.appendChild(btn);
      });
      toolbar.appendChild(modeGrp);
      b.appendChild(toolbar);

      var bodySlot = el('div', 'wf-content');
      b.appendChild(bodySlot);

      function buildData() {
        var days = [];
        var byKey = {};
        for (var i = 0; i < 14; i++) {
          var k = U.addDays(today, i);
          var d = { key: k, idx: i, mins: 0, count: 0, hasExam: false, entries: [] };
          days.push(d);
          byKey[k] = d;
        }
        var overdue = [];
        global.Store.unifiedTasks({ includeDone: false }).forEach(function (t) {
          var isHw = t.kind === 'homework';
          var dur = isHw ? estOf(t.raw, s) : Math.min(t.estMinutes || 20, 20);
          var isExam = isHw && (t.raw.category === 'test' || t.raw.category === 'exam');
          if (!t.dueDate) return;
          if (t.dueDate < today) {
            overdue.push({ kind: isHw ? 'hw' : 'todo', item: t.raw, title: t.title, subjectId: t.subjectId, mins: dur, isExam: isExam, dueDate: t.dueDate });
            return;
          }
          var target = byKey[t.dueDate];
          if (!target) return;
          if (isHw && ctx.wfMode === 'spread' && target.idx > 0) {
            var span = target.idx + 1;
            var per = Math.floor(dur / span);
            var rem = dur - per * span;
            for (var j = 0; j < span; j++) {
              var slice = per + (j < rem ? 1 : 0);
              if (slice <= 0) continue;
              days[j].mins += slice;
              days[j].count++;
              if (isExam && j === target.idx) days[j].hasExam = true;
              days[j].entries.push({ kind: 'hw', item: t.raw, title: t.title, subjectId: t.subjectId, mins: slice, totalMins: dur, isExam: isExam && j === target.idx });
            }
          } else {
            target.mins += dur;
            target.count++;
            if (isExam) target.hasExam = true;
            target.entries.push({ kind: isHw ? 'hw' : 'todo', item: t.raw, title: t.title, subjectId: t.subjectId, mins: dur, totalMins: dur, isExam: isExam });
          }
        });
        return { days: days, overdue: overdue };
      }

      function renderForecast() {
        Array.prototype.forEach.call(capGrp.children, function (btn, idx) {
          btn.classList.toggle('is-active', [60, 90, 120, 180][idx] === ctx.wfCap);
        });
        Array.prototype.forEach.call(modeGrp.children, function (btn, idx) {
          btn.classList.toggle('is-active', ['due', 'spread'][idx] === ctx.wfMode);
        });
        bodySlot.innerHTML = '';

        var data = buildData();
        var days = data.days;
        var overdue = data.overdue;

        if (overdue.length) {
          var overMins = overdue.reduce(function (a, x) { return a + x.mins; }, 0);
          var ob = el('div', 'banner banner--danger');
          ob.style.marginBottom = '10px';
          ob.style.cursor = 'pointer';
          ob.textContent = (zh ? '已逾期：' : 'Overdue carry-over: ') + U.countOf(overdue.length, T('unit_task_one'), T('unit_task_other')) + SEP(' · ') + U.fmtMinutes(overMins);
          ob.addEventListener('click', function () {
            global.App.state.hwFilter.status = 'open';
            global.App.go('homework');
          });
          bodySlot.appendChild(ob);
        }

        var busiest = days.slice().sort(function (a, x) { return x.mins - a.mins; })[0];
        if (!ctx.wfDay || !days.some(function (d) { return d.key === ctx.wfDay; })) {
          ctx.wfDay = (busiest && busiest.mins > 0) ? busiest.key : today;
        }

        var cap = ctx.wfCap;
        var max = Math.max.apply(null, days.map(function (d) { return d.mins; }).concat([cap, 60]));

        var scroll = el('div', 'wf-scroll');
        var chart = el('div', 'wf-chart');
        var capLine = el('div', 'wf-capline');
        capLine.style.bottom = Math.min(96, Math.round((cap / max) * 100)) + '%';
        capLine.title = (zh ? '每日上限 ' : 'Daily cap ') + U.fmtMinutes(cap);
        chart.appendChild(capLine);

        var inspector = el('div', 'wf-inspector');
        function renderInspector(day) {
          inspector.innerHTML = '';
          var hd = el('div', 'wf-inspector__head');
          var titleWrap = el('div');
          var dt = el('div', 'wf-inspector__title', U.formatDateLong(day.key, lang) + (day.key === today ? SEP(' · ') + T('today') : ''));
          var sub = el('div', 'wf-inspector__sub',
            day.entries.length
              ? U.countOf(day.entries.length, T('unit_task_one'), T('unit_task_other')) + SEP(' · ') + U.fmtMinutes(day.mins) + ' / ' + U.fmtMinutes(cap)
              : (zh ? '这一天暂无待办压力' : 'Nothing due this day'));
          titleWrap.appendChild(dt);
          titleWrap.appendChild(sub);
          hd.appendChild(titleWrap);
          var calBtn = el('button', 'btn btn--sm btn--ghost', T('nav_calendar'));
          calBtn.type = 'button';
          calBtn.addEventListener('click', function () {
            global.App.state.selectedDay = day.key;
            global.App.go('calendar');
          });
          hd.appendChild(calBtn);
          inspector.appendChild(hd);

          if (day.entries.length) {
            var list = el('div', 'kv');
            day.entries.forEach(function (en) {
              var r = el('div', 'kv__row');
              r.style.cursor = 'pointer';
              var dot = el('span', 'task__dot');
              dot.style.background = en.subjectId ? global.Store.subjectColor(en.subjectId) : 'var(--accent)';
              r.appendChild(dot);
              var nm = el('span', '', en.title);
              nm.style.flex = '1 1 auto';
              nm.style.minWidth = '0';
              nm.style.fontWeight = '600';
              r.appendChild(nm);
              if (en.isExam) r.appendChild(el('span', 'chip chip--danger', T('cat_test_short')));
              else if (en.kind === 'todo') r.appendChild(el('span', 'chip chip--outline', T('todo_title')));
              r.appendChild(el('span', 'kv__v', U.fmtMinutes(en.mins)));
              r.addEventListener('click', function () {
                if (en.kind === 'todo') global.Forms.todo(en.item);
                else global.Forms.homework(en.item);
              });
              list.appendChild(r);
            });
            inspector.appendChild(list);
          }
        }

        days.forEach(function (d) {
          var col = el('button', 'wf-col' + (d.key === ctx.wfDay ? ' is-selected' : '') + (d.key === today ? ' is-today' : ''));
          col.type = 'button';
          var barWrap = el('div', 'wf-col__barwrap');
          var bar = el('div', 'wf-col__bar');
          var pct = d.mins > 0 ? Math.max(5, (d.mins / max) * 100) : 2;
          bar.style.height = pct + '%';
          bar.style.background = d.mins > cap ? 'var(--danger)' : d.mins >= cap * 0.85 ? 'var(--warn)' : d.mins > 0 ? 'var(--accent)' : 'var(--track)';
          barWrap.appendChild(bar);
          col.appendChild(barWrap);
          var dow = U.weekdayShort(d.key, lang).slice(0, 3);
          var dom = U.fromKey(d.key).getDate();
          col.appendChild(el('div', 'wf-col__day', dow + ' ' + dom + (d.hasExam ? ' ★' : '')));
          col.appendChild(el('div', 'wf-col__val', d.mins ? U.fmtMinutes(d.mins) : '—'));
          col.addEventListener('click', function () {
            ctx.wfDay = d.key;
            Array.prototype.forEach.call(chart.querySelectorAll('.wf-col'), function (x) { x.classList.remove('is-selected'); });
            col.classList.add('is-selected');
            renderInspector(d);
          });
          chart.appendChild(col);
        });

        scroll.appendChild(chart);
        bodySlot.appendChild(scroll);

        var total = days.reduce(function (a, d) { return a + d.mins; }, 0);
        var kv = el('div', 'kv');
        function row(k, v) {
          var r = el('div', 'kv__row');
          r.appendChild(el('span', 'kv__k', k));
          r.appendChild(el('span', 'kv__v', v));
          kv.appendChild(r);
        }
        row(T('focus_total'), U.fmtMinutes(total));
        if (busiest && busiest.mins) {
          row(zh ? '最忙一天' : 'Busiest day', U.formatDateLong(busiest.key, lang) + SEP(' · ') + U.fmtMinutes(busiest.mins));
        }
        row(T('average'), U.fmtMinutes(Math.round(total / 14)) + ' / ' + T('day'));
        bodySlot.appendChild(kv);

        var activeDay = days.filter(function (d) { return d.key === ctx.wfDay; })[0] || days[0];
        renderInspector(activeDay);
        bodySlot.appendChild(inspector);
      }

      renderForecast();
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
        { id: 'q1', tag: 'Q1', priority: 'ui', title: T('matrix_q1'), sub: T('pr_ui'), cls: 'q1' },
        { id: 'q2', tag: 'Q2', priority: 'i', title: T('matrix_q2'), sub: T('pr_i'), cls: 'q2' },
        { id: 'q3', tag: 'Q3', priority: 'u', title: T('matrix_q3'), sub: T('pr_u'), cls: 'q3' },
        { id: 'q4', tag: 'Q4', priority: 'normal', title: T('matrix_q4'), sub: T('pr_normal'), cls: 'q4' }
      ];

      QUADS.forEach(function (q) {
        var quad = el('div', 'quad quad--' + q.cls);
        var h = el('div', 'quad__head');
        h.appendChild(document.createTextNode(q.title));
        h.appendChild(el('small', '', q.sub));
        quad.appendChild(h);
        var tasks = global.Store.unifiedTasks({ includeDone: false }).filter(function (t) {
          if (q.id === 'q4') return t.hwPriority === 'normal' || t.hwPriority === 'low';
          return t.hwPriority === q.priority;
        });
        tasks.forEach(function (t) {
          var m = el('div', 'minitask minitask__row');
          m.draggable = true;
          var label = el('span', 'minitask__title', t.title);
          m.appendChild(label);
          var moves = el('span', 'minitask__moves');
          QUADS.forEach(function (dest) {
            var mv = el('button', 'minitask__mv' + (dest.id === q.id ? ' is-current' : ''), dest.tag);
            mv.type = 'button';
            mv.title = dest.title;
            mv.disabled = dest.id === q.id;
            mv.addEventListener('click', function (ev) {
              ev.stopPropagation();
              var col = t.kind === 'todo' ? 'todos' : 'homework';
              var np = global.Forms.normalizePriority ? global.Forms.normalizePriority(dest.priority, t.kind) : dest.priority;
              global.Store.patch(col, t.id, { priority: np });
              global.App.refresh();
            });
            moves.appendChild(mv);
          });
          m.appendChild(moves);
          m.addEventListener('dragstart', function (e) {
            e.dataTransfer.setData('text/plain', t.kind + ':' + t.id);
            e.dataTransfer.effectAllowed = 'move';
          });
          m.addEventListener('click', function () {
            if (t.kind === 'todo') global.Forms.todo(t.raw);
            else global.Forms.homework(t.raw);
          });
          quad.appendChild(m);
        });
        quad.addEventListener('dragover', function (e) { e.preventDefault(); quad.classList.add('is-over'); });
        quad.addEventListener('dragleave', function () { quad.classList.remove('is-over'); });
        quad.addEventListener('drop', function (e) {
          e.preventDefault();
          quad.classList.remove('is-over');
          var rawId = e.dataTransfer.getData('text/plain');
          if (!rawId) return;
          var parts = rawId.indexOf(':') > 0 ? rawId.split(':') : ['homework', rawId];
          var kind = parts[0] === 'todo' ? 'todo' : 'homework';
          var col = kind === 'todo' ? 'todos' : 'homework';
          var np = global.Forms.normalizePriority ? global.Forms.normalizePriority(q.priority, kind) : q.priority;
          global.Store.patch(col, parts[1], { priority: np });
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
        var va = U.isValidDateKey(a.date), vx = U.isValidDateKey(x.date);
        var na = va ? U.diffDays(todayKey, a.date) : NaN, nx = vx ? U.diffDays(todayKey, x.date) : NaN;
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
          var validD = U.isValidDateKey(cd.date);
          var n = validD ? U.diffDays(todayKey, cd.date) : NaN;
          var noDate = !validD || isNaN(n);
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
            if (!U.isValidDateKey(v.date)) {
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
        head.style.flexWrap = 'wrap';
        head.style.alignItems = 'center';
        head.style.gap = '10px';
        head.style.padding = '10px 12px';
        head.style.background = 'var(--surface-2)';
        var dot = el('span', 'task__dot');
        dot.style.background = global.Store.subjectColor(item.subjectId);
        head.appendChild(dot);
        var nm = el('div');
        nm.style.flex = '1 1 160px';
        nm.style.minWidth = '0';
        nm.style.fontWeight = '650';
        nm.textContent = item.title;
        head.appendChild(nm);
        head.appendChild(el('span', 'chip chip--outline', global.Forms.catLabel(item.category)));
        if (item.dueDate && U.isValidDateKey(item.dueDate)) {
          var n = U.diffDays(U.today(), item.dueDate);
          head.appendChild(el('span', 'chip ' + (n <= 3 ? 'chip--danger' : 'chip--accent'), n < 0 ? T('hw_overdue') : T('due_in', { n: n })));
        }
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

      var weekStart = U.weekStartKey(U.today(), s.showWeekends ? s.weekStartMonday : true);
      for (var d = 0; d < dayCount; d++) {
        var key = U.addDays(weekStart, d);
        var lessons = global.Store.lessonsFor(key).filter(function (l) { return l.subjectId; });
        var busy = {};
        lessons.forEach(function (l) { if (l.period && l.period.id) busy[l.period.id] = l; });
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
      var curPeriod = global.Store.currentPeriod();
      var banner = el('div', 'banner' + (freeNow.length ? ' banner--ok' : ''));
      banner.style.marginTop = '12px';
      banner.textContent = freeNow.length
        ? G(T('cal_free') + ' — ' + T('period') + ' ' + freeNow[0].index + ' (' + freeNow[0].start + '–' + freeNow[0].end + ')',
            T('cal_free') + ': ' + T('period') + ' ' + freeNow[0].index + ', ' + freeNow[0].start + '–' + freeNow[0].end)
        : (curPeriod ? T('cal_lesson') + ' — ' + global.Store.subjectName(curPeriod.subjectId) : T('cal_free'));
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
      /* Timetable linkage: auto-pick current/next class subject when idle & unset */
      if (!st.subjectId && global.Forms && global.Forms.likelySubject) {
        var lk = global.Forms.likelySubject();
        if (lk && lk.id) st.subjectId = lk.id;
      }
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

      function liveSettings() { return global.Store.settings(); }
      function duration() {
        var ls = liveSettings();
        if (st.phase === 'focus') return pomoMin(ls, 'pomodoroFocus') * 60;
        if (st.phase === 'long') return pomoMin(ls, 'pomodoroLong') * 60;
        return pomoMin(ls, 'pomodoroBreak') * 60;
      }
      if (!st.running && !st.endAt && !st.focusStart) {
        st.remain = duration();
      }

      function render(initial) {
        if (!initial && !document.contains(time)) return;
        phase.textContent = st.phase === 'focus' ? T('pomodoro_focus') : st.phase === 'long' ? T('pomodoro_long') : T('pomodoro_break');
        phase.className = 'pomo__phase ' + (st.phase === 'focus' ? 'pomo__phase--focus' : 'pomo__phase--break');
        var m = Math.floor(st.remain / 60), sec = st.remain % 60;
        time.textContent = U.pad(m) + ':' + U.pad(sec);
        startBtn.textContent = st.running ? T('pomodoro_pause') : T('pomodoro_start');
        startBtn.classList.toggle('btn--primary', !st.running);
        dots.innerHTML = '';
        for (var i = 0; i < 4; i++) {
          var d = el('i', i < (st.rounds % 4) ? 'is-in' : '');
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
        var ls = liveSettings();
        if (st.phase === 'focus') {
          var mins = pomoMin(ls, 'pomodoroFocus');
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
        if (ls.pomodoroAuto) start();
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
      render(true);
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
      var st = global.__sw || (global.__sw = { t: 0, running: false, timer: null, laps: [], base: 0 });
      if (st.timer) { clearInterval(st.timer); st.timer = null; }
      if (st.running && st.base) {
        st.t = Date.now() - st.base;
      }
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
        if (!document.contains(time)) {
          if (st.timer) { clearInterval(st.timer); st.timer = null; }
          return;
        }
        time.textContent = fmt(st.t);
        startBtn.textContent = st.running ? T('pomodoro_pause') : T('pomodoro_start');
        startBtn.classList.toggle('btn--primary', !st.running);
        lapBtn.textContent = st.running ? 'Lap' : T('pomodoro_reset');
        lapList.innerHTML = '';
        st.laps.forEach(function (l, i) {
          var r = el('div', 'kv__row');
          r.appendChild(el('span', 'kv__k', '#' + (st.laps.length - i)));
          r.appendChild(el('span', 'kv__v', fmt(l)));
          lapList.appendChild(r);
        });
      }
      function startLoop() {
        if (st.timer) clearInterval(st.timer);
        st.timer = setInterval(function () { st.t = Date.now() - st.base; render(); }, 47);
      }
      startBtn.addEventListener('click', function () {
        if (st.running) {
          if (st.base) st.t = Date.now() - st.base;
          clearInterval(st.timer); st.timer = null; st.running = false; st.base = 0;
        } else {
          st.running = true;
          st.base = Date.now() - st.t;
          startLoop();
        }
        render();
      });
      lapBtn.addEventListener('click', function () {
        if (st.running) { st.laps.unshift(st.t); render(); }
        else { st.t = 0; st.laps = []; render(); }
      });
      resetBtn.addEventListener('click', function () {
        clearInterval(st.timer); st.timer = null;
        st.running = false; st.t = 0; st.laps = []; st.base = 0;
        render();
      });
      setTimeout(function () {
        render();
        if (st.running && st.base && document.contains(time)) startLoop();
      }, 0);
      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ---- Study log (Aligned Bar Graph + Balanced/Linear Scale + Mini Daily Calendar + Inline Edit) ---- */
  Tools.register({
    id: 'studylog', group: 'focus', icon: 'chart', accent: '#0b7285',
    title: { en: 'Study log', zh: '学习记录' },
    desc: { en: 'Every focus session, by subject & daily calendar', zh: '按科目与每日日历统计的学习时长' },
    render: function (ctx) {
      var frag = document.createDocumentFragment();
      var zh = global.I18N.getLang() === 'zh';
      ctx = ctx || {};
      ctx.slScale = ctx.slScale || 'balanced';
      ctx.slMonth = ctx.slMonth || U.today().slice(0, 7);
      ctx.slDay = ctx.slDay || '';

      var c = global.Views.card(T('study_log'), 'chart');
      var h = c.querySelector('.card__head');
      var add = el('button', 'btn btn--sm btn--primary');
      add.type = 'button';
      add.textContent = G('+ ' + T('add'), T('gn_add'));
      add.addEventListener('click', function () { editSession(null, ctx.slDay || U.today()); });
      h.appendChild(add);
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '14px';

      var sessions = global.Store.all('studySessions');
      var bySubject = {};
      var byDay = {};
      var total = 0;
      sessions.forEach(function (x) {
        var mins = Number(x.minutes) || 0;
        bySubject[x.subjectId || '__none__'] = (bySubject[x.subjectId || '__none__'] || 0) + mins;
        if (x.date) byDay[x.date] = (byDay[x.date] || 0) + mins;
        total += mins;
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

      /* Aligned Subject Bar Graph with Balanced (sqrt) / Linear scale toggle */
      if (!sessions.length) b.appendChild(global.UI.empty(T('study_log_empty')));
      else {
        var barHead = el('div', 'hstack');
        barHead.style.justifyContent = 'space-between';
        barHead.appendChild(el('div', 'section-title', T('grades_by_subject')));
        var scaleSeg = el('div', 'btn-group');
        [['balanced', zh ? '均衡刻度' : 'Balanced scale'], ['linear', zh ? '线性刻度' : 'Linear scale']].forEach(function (pair) {
          var sb = el('button', ctx.slScale === pair[0] ? 'is-active' : '', pair[1]);
          sb.type = 'button';
          sb.addEventListener('click', function () { ctx.slScale = pair[0]; global.App.refresh(); });
          scaleSeg.appendChild(sb);
        });
        barHead.appendChild(scaleSeg);
        b.appendChild(barHead);

        var rows = Object.keys(bySubject).sort(function (a, x) { return bySubject[x] - bySubject[a]; });
        var maxMin = bySubject[rows[0]] || 1;
        var bars = el('div', 'studylog-bars');
        rows.forEach(function (sid) {
          var mins = bySubject[sid];
          var ratio = ctx.slScale === 'linear'
            ? (mins / maxMin)
            : (Math.sqrt(mins) / Math.sqrt(maxMin));
          var pct = Math.max(8, Math.min(100, Math.round(ratio * 100)));
          var color = sid === '__none__' ? 'var(--accent)' : global.Store.subjectColor(sid);

          var r = el('div', 'studylog-barrow');
          var lbl = el('div', 'studylog-barlabel');
          var dot = el('span', 'task__dot');
          dot.style.background = color;
          dot.style.flex = 'none';
          lbl.appendChild(dot);
          lbl.appendChild(el('span', '', sid === '__none__' ? T('unassigned') : global.Store.subjectName(sid)));
          r.appendChild(lbl);

          var track = el('div', 'studylog-bartrack');
          var fill = el('div', 'studylog-barfill');
          fill.style.width = pct + '%';
          fill.style.background = color;
          track.appendChild(fill);
          r.appendChild(track);

          r.appendChild(el('span', 'studylog-barval', U.fmtMinutes(mins)));
          bars.appendChild(r);
        });
        b.appendChild(bars);
      }

      /* Mini Daily Focus Calendar ("加个小calendar记录每天多长时间") */
      var calSec = el('div', 'studylog-cal');
      var parts = String(ctx.slMonth).split('-');
      var cy = Number(parts[0]) || new Date().getFullYear();
      var cm = (Number(parts[1]) || (new Date().getMonth() + 1)) - 1;
      var calHead = el('div', 'studylog-cal__head');
      calHead.appendChild(el('div', 'section-title', (zh ? '每日专注日历 · ' : 'Daily Focus Calendar · ') + U.monthName(cy, cm, global.Store.settings().lang)));
      var calNav = el('div', 'hstack');
      var prevM = el('button', 'btn btn--xs btn--ghost', '‹');
      prevM.type = 'button';
      prevM.addEventListener('click', function () {
        var d = new Date(cy, cm - 1, 1);
        ctx.slMonth = U.toKey(d).slice(0, 7);
        global.App.refresh();
      });
      var nextM = el('button', 'btn btn--xs btn--ghost', '›');
      nextM.type = 'button';
      nextM.addEventListener('click', function () {
        var d = new Date(cy, cm + 1, 1);
        ctx.slMonth = U.toKey(d).slice(0, 7);
        global.App.refresh();
      });
      calNav.appendChild(prevM);
      if (ctx.slDay) {
        var clrDay = el('button', 'btn btn--xs btn--soft', (zh ? '筛选：' : 'Day: ') + ctx.slDay + ' ×');
        clrDay.type = 'button';
        clrDay.addEventListener('click', function () { ctx.slDay = ''; global.App.refresh(); });
        calNav.appendChild(clrDay);
      }
      calNav.appendChild(nextM);
      calHead.appendChild(calNav);
      calSec.appendChild(calHead);

      var calGrid = el('div', 'studylog-cal__grid');
      ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].forEach(function (dw) {
        calGrid.appendChild(el('div', 'studylog-cal__dow', T(dw)));
      });
      var matrix = U.monthMatrix(cy, cm, true);
      matrix.forEach(function (wk) {
        wk.forEach(function (dayKey) {
          var d = U.fromKey(dayKey);
          var mTotal = byDay[dayKey] || 0;
          var lvl = mTotal >= 90 ? ' lvl-3' : mTotal >= 40 ? ' lvl-2' : mTotal > 0 ? ' lvl-1' : '';
          var cell = el('button', 'studylog-cal__cell' + (d.getMonth() !== cm ? ' is-out' : '') + (ctx.slDay === dayKey ? ' is-selected' : '') + lvl);
          cell.type = 'button';
          cell.appendChild(el('span', '', String(d.getDate())));
          cell.appendChild(el('span', 'studylog-cal__min', mTotal ? U.fmtMinutes(mTotal) : '·'));
          cell.addEventListener('click', function () {
            ctx.slDay = ctx.slDay === dayKey ? '' : dayKey;
            global.App.refresh();
          });
          calGrid.appendChild(cell);
        });
      });
      calSec.appendChild(calGrid);
      b.appendChild(calSec);

      /* Recent / Filtered Sessions with unified Edit + Delete ("编辑可以和上面一起") */
      var recent = sessions.filter(function (x) { return !ctx.slDay || x.date === ctx.slDay; })
        .slice().sort(function (a, x) { return String(x.date || '').localeCompare(String(a.date || '')); }).slice(0, 25);
      var recHead = el('div', 'hstack');
      recHead.style.justifyContent = 'space-between';
      recHead.appendChild(el('div', 'section-title', ctx.slDay ? (ctx.slDay + ' ' + (zh ? '学习记录' : 'Sessions')) : T('fin_recent')));
      if (ctx.slDay) {
        var addOnDay = el('button', 'btn btn--xs btn--soft', zh ? '+ 记入这一天' : '+ Log on this day');
        addOnDay.type = 'button';
        addOnDay.addEventListener('click', function () { editSession(null, ctx.slDay); });
        recHead.appendChild(addOnDay);
      }
      b.appendChild(recHead);
      if (recent.length) {
        var rk = el('div', 'kv');
        recent.forEach(function (x) {
          var r = el('div', 'kv__row');
          r.appendChild(el('span', 'kv__k', U.formatDateShort(x.date, global.Store.settings().lang)));
          var sLbl = el('span', '', (x.subjectId ? global.Store.subjectName(x.subjectId) : T('unassigned')) + (x.note ? ' · ' + x.note : ''));
          sLbl.style.flex = '1 1 auto';
          r.appendChild(sLbl);
          r.appendChild(el('span', 'kv__v', U.fmtMinutes(x.minutes)));
          var editBtn = el('button', 'btn btn--xs btn--ghost', T('edit'));
          editBtn.type = 'button';
          editBtn.addEventListener('click', function () { editSession(x, x.date); });
          r.appendChild(editBtn);
          var del = el('button', 'iconbtn');
          del.type = 'button';
          del.setAttribute('aria-label', T('delete'));
          del.appendChild(global.UI.icon('trash', 14));
          del.addEventListener('click', function () { global.Store.remove('studySessions', x.id); global.App.refresh(); });
          r.appendChild(del);
          rk.appendChild(r);
        });
        b.appendChild(rk);
      } else if (ctx.slDay) {
        b.appendChild(el('div', 'kv__k', zh ? '这一天还没有专注记录。' : 'No study sessions logged on this day.'));
      }

      function editSession(existing, defaultDate) {
        var isNew = !existing;
        var form = el('div', 'formgrid');
        var subjects = global.Store.activeSubjects();
        var fS = global.UI.field({
          label: T('subject'), name: 'subjectId', type: 'select',
          value: existing ? (existing.subjectId || '') : '',
          options: [{ value: '', label: G('— ' + T('unassigned') + ' —', T('gn_none')) }].concat(
            subjects.map(function (x) { return { value: x.id, label: global.Store.subjectName(x.id) }; }))
        });
        var fD = global.UI.field({ label: T('date'), name: 'date', type: 'date', value: (existing && existing.date) || defaultDate || U.today() });
        var fM = global.UI.field({ label: T('hw_est') + ' (' + T('min') + ')', name: 'minutes', type: 'number', value: existing ? existing.minutes : 45, min: 1 });
        var fN = global.UI.field({ label: T('note'), name: 'note', value: existing ? (existing.note || '') : '', wide: true });
        form.appendChild(fS); form.appendChild(global.UI.row([fD, fM])); form.appendChild(fN);
        var acts = [{ label: T('cancel') }];
        if (!isNew) {
          acts.push({
            label: T('delete'), kind: 'danger', apart: true, onClick: function () {
              global.Store.remove('studySessions', existing.id);
              global.App.refresh();
              return true;
            }
          });
        }
        acts.push({
          label: T('save'), primary: true, onClick: function () {
            var v = global.UI.readFields(form);
            var payload = {
              subjectId: v.subjectId, date: v.date || U.today(),
              minutes: wholeMinutes(v.minutes, 30, 1440), note: v.note || ''
            };
            if (isNew) {
              payload.start = U.nowTime();
              global.Store.add('studySessions', payload);
            } else {
              global.Store.patch('studySessions', existing.id, payload);
            }
            global.App.refresh();
            return true;
          }
        });
        global.UI.dialog({
          title: isNew ? T('study_log') : (T('edit') + ' · ' + T('study_log')),
          body: form, size: 'sm', actions: acts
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
              var name = String(v.name || '').trim();
              if (!name) return false;
              global.Store.add('habits', { name: name, days: {}, color: U.colorFor(name) });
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
        del.addEventListener('click', function () {
          global.UI.confirm({ message: T('delete') + '?', danger: true }).then(function (ok) {
            if (!ok) return;
            global.Store.remove('habits', hb.id);
            global.App.refresh();
          });
        });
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
          var cell = el('button', 'habit-cell' + (on ? ' is-on' : ''));
          cell.type = 'button';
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
