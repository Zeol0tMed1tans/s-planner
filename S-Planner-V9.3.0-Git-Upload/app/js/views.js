/* S-Planner — main views: Calendar, Homework, Finished, Grades */
(function (global) {
  'use strict';

  var Views = {};
  var T = function (k, v) { return global.I18N.t(k, v); };
  /* G(original, skin): copy built inline, worded for the GNOME skin. */
  var G = function (a, b) { return global.I18N.g(a, b); };
  var SEP = function (a) { return global.I18N.sep(a); };
  var COLON = function (a) { return global.I18N.colon(a); };
  /* NIL(): an empty mark. The skin says so in words instead of a dash, and
     PER100 drops the "/100" that would otherwise follow it. */
  var NIL = function () { return global.I18N.skin() ? T('gn_no_marks') : '\u2014'; };
  var PER100 = function (v) { return (v === null || v === undefined) && global.I18N.skin() ? '' : '/100'; };
  var U = global.U;

  /* A typed percentage: blank or not a number gives the default, anything
     else is held to 0-100 (a min/max attribute does not stop typing). */
  function clampPct(v, dflt) {
    var n = Number(v);
    if (String(v === undefined || v === null ? '' : v).trim() === '' || !isFinite(n)) return dflt;
    return Math.min(100, Math.max(0, n));
  }
  /* Period times: accept 16:00, 16-00, 16.00, 1600, etc. Returns minutes or null. */
  function periodSpan(start, end) {
    var s = U.normalizeTime ? U.normalizeTime(start) : String(start || '');
    var e = U.normalizeTime ? U.normalizeTime(end) : String(end || '');
    if (!/^\d{2}:\d{2}$/.test(s) || !/^\d{2}:\d{2}$/.test(e)) return null;
    var a = U.timeToMinutes(s), b = U.timeToMinutes(e);
    return b > a ? b - a : null;
  }
  /* Consistent period credit rule: 26–50m (incl. 40m & 45m) = 1.0 课时,
     51–75m (incl. 55m & 60m) = 1.5 课时, 76–100m = 2.0 课时. */
  function creditsForSpan(mins) {
    if (mins <= 25) return 0.5;
    if (mins <= 50) return 1;
    if (mins <= 75) return 1.5;
    if (mins <= 100) return 2;
    return Math.max(0.5, Math.round((mins / 40) * 2) / 2);
  }
  function overlapWith(id, start, end) {
    var a = U.timeToMinutes(start), b = U.timeToMinutes(end), hit = null;
    global.Store.all('periods').forEach(function (p) {
      if (hit || p.id === id || periodSpan(p.start, p.end) === null) return;
      if (U.timeToMinutes(p.start) < b && a < U.timeToMinutes(p.end)) hit = p;
    });
    return hit;
  }
  Views.cutoffNote = function (kind) {
    var s = global.Store.settings();
    var short = kind === 'short';
    if (!s.cutoff) return T(short ? 'fin_note_short_all' : 'fin_note_all');
    return T(short ? 'fin_note_short' : 'fin_note_title', { date: U.formatDateLong(s.cutoff, s.lang) });
  };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function card(title, iconName, actions) {
    var c = el('div', 'card');
    if (title) {
      var h = el('div', 'card__head');
      var t = el('div', 'card__title');
      if (iconName) t.appendChild(global.UI.icon(iconName, 16));
      t.appendChild(document.createTextNode(title));
      h.appendChild(t);
      h.appendChild(el('div', 'card__grow'));
      (actions || []).forEach(function (a) { h.appendChild(a); });
      c.appendChild(h);
    }
    return c;
  }
  Views.card = card;
  Views.el = el;

  /* Keyboard access for a non-button click target (calendar cells, event
     rows, timetable cells): focusable, announced as a button, and Enter or
     Space runs the same click. Keys aimed at a nested control are ignored. */
  function pressable(node, label) {
    node.tabIndex = 0;
    node.setAttribute('role', 'button');
    if (label) node.setAttribute('aria-label', label);
    node.addEventListener('keydown', function (e) {
      if (e.target !== node) return;
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        node.click();
      }
    });
    return node;
  }
  Views.pressable = pressable;

  /* Per-render memo. App.render switches it on for the duration of one
     synchronous render, so the month grid, week grid, agenda and day panel
     share one homework/events bucket and one lessonsFor result per day
     instead of rescanning every collection for each of 42 cells. Any store
     event clears it, and it is off outside a render. */
  var memo = null;
  Views.memoStart = function () { memo = { lessons: {}, items: {}, hw: null }; };
  Views.memoEnd = function () { memo = null; };
  Views.memoClear = function () { if (memo) memo = { lessons: {}, items: {}, hw: null }; };
  function lessonsFor(dayKey) {
    if (!memo) return global.Store.lessonsFor(dayKey);
    if (!Object.prototype.hasOwnProperty.call(memo.lessons, dayKey)) memo.lessons[dayKey] = global.Store.lessonsFor(dayKey);
    return memo.lessons[dayKey];
  }
  Views.lessonsFor = lessonsFor;

  /* The cover picture on the home screen.
     Only built when the user has added one, so an untouched install keeps the
     plain look. It carries today's date and what is due — today and tomorrow.

     It used to collapse to one chip that said "Nothing due today" whenever the
     day was empty, which is a sentence with no information in it: the useful
     question on opening a planner is "what is coming", and the answer to that
     is tomorrow as much as today. Two counts are always shown, so the empty
     case reads "0 due today" rather than hiding the card's only content. */
  var startupGreeting = null, startupGreetingKey = '';
  /* One random choice per app launch. Re-rendering a calendar cell must not
     reshuffle the sentence, while a fresh launch gets a fresh voice. */
  Views.greeting = function () {
    var st = global.Store.settings();
    var lang = st.lang === 'zh' ? 'zh' : 'en';
    var name = String(st.displayName || '').trim();
    /* Re-pick when the language or the phrase list changes; otherwise the
       old language's sentence stayed until the next launch. */
    var greetingKey = lang + '|' + JSON.stringify(st.greetingPhrases || null);
    if (startupGreetingKey !== greetingKey) { startupGreeting = null; startupGreetingKey = greetingKey; }
    if (!startupGreeting) {
      var custom = Array.isArray(st.greetingPhrases) ? st.greetingPhrases.filter(function (s) {
        return typeof s === 'string' && s.trim();
      }).map(function (s) { return s.trim().slice(0, 160); }).slice(0, 30) : [];
      if (!custom.length) custom = [0, 1, 2, 3, 4, 5].map(function (i) { return T('greeting_random_' + i); });
      startupGreeting = custom[Math.floor(Math.random() * custom.length)];
    }
    var hour = new Date().getHours();
    var period = hour < 6 ? 'night' : hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
    var fallback = T('greeting_' + period) + (lang === 'zh' ? '。' : '.');
    var phrase = startupGreeting || fallback;
    if (phrase.indexOf('{name}') >= 0 && !name) phrase = fallback;
    var displayName = name || (lang === 'zh' ? '同学' : 'there');
    var text = phrase.replace(/\{name\}/g, displayName);
    /* Only weave the name in when the user actually set one; an unnamed
       account must not read "there, Good evening." */
    if (name && text.indexOf(name) < 0) text = name + (lang === 'zh' ? '，' : ', ') + text;
    var styles = ['editorial', 'modern', 'script', 'minimal'];
    var fonts = ['palatino', 'avenir', 'rounded', 'georgia', 'handwritten', 'mono'];
    return {
      text: text,
      style: styles.indexOf(st.greetingStyle) >= 0 ? st.greetingStyle : 'editorial',
      font: fonts.indexOf(st.greetingFont) >= 0 ? st.greetingFont : 'palatino',
      size: Math.max(28, Math.min(48, Number(st.greetingSize) || 38)),
      align: st.greetingAlign === 'center' ? 'center' : 'left'
    };
  };

  function bannerStrip() {
    var st = global.Store.settings();
    var today = U.today();
    var tomorrow = U.addDays(today, 1);
    var nextWorkday = U.nextSchoolDay ? U.nextSchoolDay(today) : tomorrow;

    function dueOn(key) {
      return global.Store.all('homework').filter(function (h) {
        return h.dueDate === key && h.status !== 'done';
      }).length;
    }
    var nToday = dueOn(today);
    var nNextWorkday = dueOn(nextWorkday);
    var nextIsTomorrow = nextWorkday === tomorrow;
    var nextLabel = nextIsTomorrow
      ? T('banner_due_tomorrow', { n: nNextWorkday })
      : (st.lang === 'zh'
        ? (nNextWorkday + ' 项下个上学日 (' + U.formatDateShort(nextWorkday, st.lang) + ') 截止')
        : (nNextWorkday + ' due ' + U.formatDateShort(nextWorkday, st.lang) + ' (next school day)'));

    var wrap = el('div', 'cover');
    var col = el('div', 'cover__col');
    var greetingInfo = Views.greeting();
    var hello = greetingInfo.text;
    var quoteIndex = Number(String(today).replace(/-/g, '')) % 5;
    col.appendChild(el('div', 'cover__label', T('banner_today')));
    var helloEl = el('div', 'cover__hello', hello);
    helloEl.setAttribute('data-style', greetingInfo.style);
    helloEl.setAttribute('data-font', greetingInfo.font);
    helloEl.setAttribute('data-align', greetingInfo.align);
    helloEl.style.setProperty('--greeting-size-px', greetingInfo.size + 'px');
    col.appendChild(helloEl);
    col.appendChild(el('div', 'cover__poem', T('greeting_quote_' + quoteIndex)));
    col.appendChild(el('div', 'cover__date',
      U.formatDate(today, st.lang, { weekday: 'long', day: 'numeric', month: 'long' })));
    wrap.appendChild(col);

    var chips = el('div', 'cover__chips');
    [
      [nToday, T('banner_due_today', { n: nToday }), function () {
        if (nToday > 0) global.App.go('homework');
        else if (global.App && global.App.quickAdd) global.App.quickAdd();
      }],
      [nNextWorkday, nextLabel, function () {
        if (nNextWorkday > 0) global.App.go('homework');
        else if (global.App && global.App.quickAdd) global.App.quickAdd();
      }]
    ].forEach(function (pair) {
      var chip = el('button', 'cover__chip cover__chip--btn');
      chip.type = 'button';
      if (!pair[0]) chip.classList.add('cover__chip--clear');
      chip.appendChild(global.UI.icon('book', 14));
      chip.appendChild(el('span', null, pair[1]));
      chip.addEventListener('click', pair[2]);
      chips.appendChild(chip);
    });
    var todayLessons = lessonsFor(today).filter(function (l) { return !!(l && l.subjectId && l.start); });
    if (todayLessons.length) {
      var nowMin = new Date().getHours() * 60 + new Date().getMinutes();
      var nextLesson = todayLessons.find(function (l) {
        var parts = String(l.start).split(':');
        return parts.length >= 2 && ((+parts[0]) * 60 + (+parts[1])) >= nowMin - 5;
      });
      if (nextLesson) {
        var nextChip = el('button', 'cover__chip cover__chip--btn cover__chip--next');
        nextChip.type = 'button';
        nextChip.appendChild(global.UI.icon('clock', 14));
        nextChip.appendChild(el('span', null, (st.lang === 'zh' ? '下节 · ' : 'Next · ') + global.Store.subjectName(nextLesson.subjectId) + ' ' + nextLesson.start));
        nextChip.addEventListener('click', function () { global.App.go('timetable'); });
        chips.appendChild(nextChip);
      }
    }
    wrap.appendChild(chips);
    return wrap;
  }

  /* The cover is empty until the user adds one, and an empty feature nobody
     can find is the same as no feature. This is the way in: one dashed strip
     where the cover will appear, and it removes itself the moment there is a
     picture there. */
  function coverPrompt() {
    var wrap = el('div', 'coveradd');
    /* A <label> wrapping the input, not a button that clicks it: the browser
       opens the picker itself, and it keeps working with a keyboard. */
    var btn = el('label', 'coveradd__btn');
    btn.setAttribute('tabindex', '0');
    btn.appendChild(global.UI.icon('plus', 15));
    btn.appendChild(el('span', null, T('cover_add')));

    var file = el('input');
    file.type = 'file';
    file.accept = 'image/*';
    file.style.display = 'none';
    file.addEventListener('change', function () {
      var f = file.files && file.files[0];
      file.value = '';
      if (!f) return;
      global.Forms.shrinkImage(f, function (err, data) {
        if (err || !data) { global.UI.toast(T('subject_art_failed'), 'error'); return; }
        global.Theme.setArt('banner', { src: data });
        global.UI.toast(T('diy_saved'), 'ok');
        global.App.refresh();
      }, { max: 2400, budget: 900000, q: .86 });
    });
    btn.appendChild(file);
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); file.click(); }
    });
    wrap.appendChild(btn);
    return wrap;
  }

  /* ------------------------------------------------------------------ */
  /* V8.1.23 — the phone home page actually shows your work: due and overdue
     homework sits right under the greeting instead of being buried in a
     side rail that a phone never sees. Desktop keeps its existing layout. */
  function mobileTodayStrip() {
    var st = global.Store.settings();
    var today = U.today();
    var nextWorkday = U.nextSchoolDay ? U.nextSchoolDay(today) : U.addDays(today, 1);
    var cutoffDay = nextWorkday > U.addDays(today, 1) ? nextWorkday : U.addDays(today, 1);
    var items = global.Store.all('homework').filter(function (h) {
      if (!h || h.status === 'done') return false;
      return h.dueDate && h.dueDate <= cutoffDay;
    }).sort(function (a, b) { return String(a.dueDate).localeCompare(String(b.dueDate)); });

    var wrap = el('div', 'todaystrip' + (!items.length ? ' todaystrip--empty' : ''));
    var head = el('div', 'todaystrip__head');
    var headingTxt = nextWorkday > U.addDays(today, 1)
      ? (st.lang === 'zh' ? ('今日 & 下个上学日 (' + U.formatDateShort(nextWorkday, st.lang) + ')') : ('Today & Next School Day (' + U.formatDateShort(nextWorkday, st.lang) + ')'))
      : T('banner_today');
    head.appendChild(el('span', 'todaystrip__title', headingTxt));
    if (!items.length) {
      head.appendChild(el('span', 'todaystrip__empty', T('cal_nothing_today')));
    }
    var all = el('button', 'todaystrip__all', G(T('homework') + ' →', T('gn_all_homework')));
    all.type = 'button';
    all.addEventListener('click', function () { global.App.go('homework'); });
    head.appendChild(all);
    wrap.appendChild(head);
    if (items.length) {
      items.slice(0, 4).forEach(function (h) { wrap.appendChild(taskRow(h, { homework: true })); });
      if (items.length > 4) {
        var more = el('button', 'todaystrip__all', G('+ ' + (items.length - 4) + ' →', T('gn_n_more', { n: items.length - 4 })));
        more.type = 'button';
        more.addEventListener('click', function () { global.App.go('homework'); });
        wrap.appendChild(more);
      }
    }
    return wrap;
  }

  /* Shared task row                                                     */
  /* ------------------------------------------------------------------ */
  function taskRow(item, opts) {
    opts = opts || {};
    var row = el('div', 'task task--homework' + (item.status === 'done' ? ' task--done' : ''));
    if (item.status !== 'done' && item.dueDate && item.dueDate < U.today()) row.classList.add('task--overdue');

    var bar = el('div', 'task__bar');
    bar.style.background = global.Store.subjectColor(item.subjectId);
    row.appendChild(bar);

    var check = el('button', 'task__check' + (item.status === 'done' ? ' is-done' : ''));
    check.type = 'button';
    check.setAttribute('aria-label', T('hw_mark_done'));
    /* 13px inside a 19px box read as a speck at arm's length on a phone. */
    check.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';
    check.addEventListener('click', function (e) {
      e.stopPropagation();
      global.Forms.toggleDone(item);
    });
    row.appendChild(check);

    var main = el('div', 'task__main');
    var title = el('div', 'task__title', item.title);
    main.appendChild(title);

    var meta = el('div', 'task__meta');
    var subjName = global.Store.subjectName(item.subjectId);
    if (subjName) {
      row.classList.add('task--wide-subject');
      var s = el('span', 'chip task__subject');
      s.title = subjName;
      s.style.setProperty('--subject-color', global.Store.subjectColor(item.subjectId));
      var sdot = el('i', 'task__subject-dot');
      sdot.setAttribute('aria-hidden', 'true');
      s.appendChild(sdot);
      s.appendChild(el('span', 'task__subject-name', subjName));
      meta.appendChild(s);
    }
    meta.appendChild(el('span', 'chip chip--outline', global.Forms.catLabel(item.category)));
    if (item.status === 'correction') {
      var corrChip = el('span', 'chip chip--warn', global.I18N.getLang() === 'zh' ? '需订正' : 'Correction');
      meta.appendChild(corrChip);
    }
    if (Array.isArray(item.attachments) && item.attachments.length) {
      var attChip = el('span', 'chip chip--outline', '📎 ' + item.attachments.length);
      meta.appendChild(attChip);
    }
    if (item.priority && item.priority !== 'normal') {
      meta.appendChild(el('span', 'chip ' + global.Forms.priorityClass(item.priority), global.Forms.priorityLabel(item.priority)));
    }
    if (item.estMinutes) meta.appendChild(el('span', '', U.fmtMinutes(item.estMinutes)));
    (item.tags || []).slice(0, 3).forEach(function (tg) {
      meta.appendChild(el('span', 'chip', '#' + tg));
    });
    (item.labels || []).slice(0, 2).forEach(function (lb) {
      meta.appendChild(global.UI.chip(lb, { color: U.colorFor(lb) }));
    });
    main.appendChild(meta);

    if (item.desc) main.appendChild(el('div', 'task__sub', item.desc));
    if (item.subtasks && item.subtasks.length) {
      var done = item.subtasks.filter(function (s) { return s.done; }).length;
      var sd = el('div', 'task__subs');
      sd.appendChild(el('span', '', '\u2611 ' + done + '/' + item.subtasks.length));
      var b = global.UI.bar(item.subtasks.length ? done / item.subtasks.length * 100 : 0);
      b.style.maxWidth = '90px';
      sd.appendChild(b);
      main.appendChild(sd);
    }
    row.appendChild(main);

    var right = el('div', 'task__right');
    if (item.status === 'done') {
      var pct = global.CALC.percentOf(item.score);
      if (pct !== null && pct !== undefined) {
        var letter = global.CALC.letterOfScore(item.score, item.category);
        right.appendChild(el('span', 'task__score', item.category === 'exam'
          ? (item.score.letter || '')
          : (item.score.value + '/' + item.score.max)));
        right.appendChild(global.UI.letterBadge(letter));
      } else {
        var sc = el('button', 'btn btn--sm btn--soft', T('fin_enter_score'));
        sc.type = 'button';
        sc.addEventListener('click', function (e) { e.stopPropagation(); global.Forms.score(item); });
        right.appendChild(sc);
      }
    } else if (item.dueDate) {
      var n = U.diffDays(U.today(), item.dueDate);
      var txt = n < 0 ? T('overdue_by', { n: -n }) : n === 0 ? T('hw_due_today') : n === 1 ? T('hw_due_tomorrow') : U.formatDateShort(item.dueDate, global.Store.settings().lang);
      var d = el('span', 'task__due' + (n < 0 ? ' task__due--over' : n === 0 ? ' task__due--today' : ''), txt);
      if (opts.homework && global.matchMedia && global.matchMedia('(max-width: 700px)').matches) {
        d.classList.add('task__due--inline');
        main.insertBefore(d, meta.nextSibling);
      } else right.appendChild(d);
    }
    if (item.status !== 'done') {
      var fBtn = el('button', 'btn btn--xs btn--focus task__focus', '\u25B6');
      fBtn.type = 'button';
      var focusLbl = global.I18N.getLang() === 'zh' ? '开始专注计时' : 'Start Focus timer';
      fBtn.title = focusLbl;
      fBtn.setAttribute('aria-label', focusLbl);
      fBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (global.App && global.App.startFocusTask) {
          global.App.startFocusTask({
            id: item.id,
            kind: 'homework',
            title: item.title,
            subjectId: item.subjectId || '',
            estMinutes: item.estMinutes || 25
          });
        }
      });
      right.appendChild(fBtn);
    }
    var exp = el('button', 'task__expand');
    exp.type = 'button';
    exp.setAttribute('aria-label', T('details'));
    exp.setAttribute('aria-expanded', 'false');
    exp.appendChild(global.UI.icon('chevronDown', 15));
    right.appendChild(exp);
    row.appendChild(right);

    var open = false;
    exp.addEventListener('click', function (e) {
      e.stopPropagation();
      open = !open;
      exp.setAttribute('aria-expanded', open ? 'true' : 'false');
      exp.classList.toggle('is-open', open);
      if (open) {
        var d2 = taskDetails(item);
        row.parentNode.insertBefore(d2, row.nextSibling);
      } else {
        var nxt = row.nextSibling;
        if (nxt && nxt.classList && nxt.classList.contains('task__details')) nxt.remove();
      }
    });

    row.addEventListener('click', function () {
      global.Forms.homework(item);
    });
    pressable(row, item.title);

    return row;
  }
  Views.taskRow = taskRow;

  function taskDetails(item) {
    var d = el('div', 'task__details');
    if (item.desc) {
      var p = el('p', '', item.desc);
      p.style.fontSize = '13.5px';
      p.style.color = 'var(--text-dim)';
      d.appendChild(p);
    }
    if (item.subtasks && item.subtasks.length) {
      var list = el('div', 'kv');
      item.subtasks.forEach(function (s) {
        var r = el('div', 'kv__row');
        var cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = !!s.done;
        cb.addEventListener('change', function () {
          var arr = item.subtasks.map(function (x) { return x.id === s.id ? { id: x.id, text: x.text, done: cb.checked } : x; });
          global.Store.patch('homework', item.id, { subtasks: arr });
          global.App.refresh();
        });
        var lb = el('span', '');
        lb.textContent = s.text;
        if (s.done) lb.style.textDecoration = 'line-through';
        r.appendChild(cb);
        r.appendChild(lb);
        d.appendChild(r);
      });
    }
    var info = el('div', 'kv');
    function row(k, v) {
      var r = el('div', 'kv__row');
      r.appendChild(el('span', 'kv__k', k));
      r.appendChild(el('span', 'kv__v', v));
      info.appendChild(r);
    }
    if (item.assignedDate) row(T('hw_assigned'), U.formatDate(item.assignedDate, global.Store.settings().lang, { day: 'numeric', month: 'short', year: 'numeric' }));
    if (item.dueDate) row(T('hw_due'), U.formatDate(item.dueDate, global.Store.settings().lang, { day: 'numeric', month: 'short', year: 'numeric' }) + (item.dueTime ? ' ' + item.dueTime : ''));
    if (item.completedAt) row(T('hw_done_on'), U.formatDate(item.completedAt, global.Store.settings().lang, { day: 'numeric', month: 'short', year: 'numeric' }));
    if (item.estMinutes) row(T('hw_est'), U.fmtMinutes(item.estMinutes));
    d.appendChild(info);

    if (Array.isArray(item.attachments) && item.attachments.length) {
      var attBox = el('div', 'hw-attlist');
      attBox.style.margin = '6px 0';
      item.attachments.forEach(function (fid) {
        var fRec = global.Store.get('hwFiles', fid);
        if (!fRec) return;
        var chip = el('button', 'btn btn--xs btn--soft', '📎 ' + fRec.name);
        chip.type = 'button';
        chip.addEventListener('click', function (ev) {
          ev.stopPropagation();
          if (global.Store.files) global.Store.files.open(fRec);
        });
        attBox.appendChild(chip);
      });
      if (attBox.children.length) d.appendChild(attBox);
    }

    var zhDet = global.I18N.getLang() === 'zh';
    var actions = el('div', 'hstack');
    actions.style.flexWrap = 'wrap';
    var editBtn = el('button', 'btn btn--sm', T('edit'));
    editBtn.type = 'button';
    editBtn.addEventListener('click', function () { global.Forms.homework(item); });
    actions.appendChild(editBtn);
    var corrBtn = el('button', 'btn btn--sm' + (item.status === 'correction' ? ' btn--primary' : ' btn--soft'),
      item.status === 'correction' ? (zhDet ? '查看错题本' : 'Open Mistake Log') : (zhDet ? '标记订正 → 错题本' : 'Correction → Mistakes'));
    corrBtn.type = 'button';
    corrBtn.addEventListener('click', function () {
      if (item.status === 'correction') { global.App.go('tool', 'mistakes'); return; }
      global.Store.patch('homework', item.id, { status: 'correction' });
      var latest = global.Store.get('homework', item.id);
      if (global.Forms.syncCorrectionToMistake && latest) global.Forms.syncCorrectionToMistake(latest);
      global.UI.toast(zhDet ? '已加入订正并同步至错题本' : 'Marked for Correction & synced to Mistake Log', 'ok');
      global.App.refresh();
    });
    actions.appendChild(corrBtn);
    if (item.status === 'done') {
      var dateBtn = el('button', 'btn btn--sm btn--soft', zhDet ? '修改完成日期' : 'Edit done date');
      dateBtn.type = 'button';
      dateBtn.addEventListener('click', function () { global.Forms.finish(item); });
      actions.appendChild(dateBtn);
      var re = el('button', 'btn btn--sm', T('hw_reopen'));
      re.type = 'button';
      re.addEventListener('click', function () { global.Forms.toggleDone(item); });
      actions.appendChild(re);
    }
    var dup = el('button', 'btn btn--sm btn--ghost', T('duplicate'));
    dup.type = 'button';
    dup.addEventListener('click', function () {
      var copy = U.deepClone(item);
      delete copy.id; delete copy._rev; delete copy._upd; delete copy._dev; delete copy._dirty;
      copy.title = item.title + ' (2)';
      copy.status = 'todo';
      copy.completedAt = '';
      copy.score = null;
      global.Store.add('homework', copy);
      global.App.refresh();
      global.UI.toast(T('toast_added'), 'ok');
    });
    actions.appendChild(dup);
    d.appendChild(actions);
    return d;
  }

  /* ================================================================== */
  /* CALENDAR                                                            */
  /* ================================================================== */
  /* The "+ Add" menu lives on <body>, outside the view. A re-render (a sync,
     a tick) must close it through its own closer so its listeners and the
     button state go with it. */
  var calAddMenuClose = null;
  Views.closeCalAddMenu = function () { if (calAddMenuClose) calAddMenuClose(); };

  Views.holidayDialog = function () {
    var zh = global.I18N.getLang() === 'zh';
    var wrap = el('div', 'stack');
    wrap.style.gap = '12px';

    var intro = el('p', 'dlg__text', zh
      ? '添加学校放假或校历休息日（如寒假、春假、国庆、运动会等）。放假期间日历会标记假期徽章，作业智能截止日与首页「下个上学日」也会自动跳过放假日。'
      : 'Add school holidays and breaks. Holidays show badges on your Calendar and are automatically skipped by Next School Day homework counters and smart due dates.');
    wrap.appendChild(intro);

    var form = el('div', 'formgrid');
    var fTitle = global.UI.field({ label: zh ? '假期名称' : 'Holiday name', name: 'title', placeholder: zh ? '例如：春假 / 国庆节 / 寒假' : 'e.g. Spring Break / Winter Holiday', wide: true });
    var fStart = global.UI.field({ label: zh ? '开始日期' : 'Start date', name: 'startDate', type: 'date', value: U.today() });
    var fEnd = global.UI.field({ label: zh ? '结束日期' : 'End date', name: 'endDate', type: 'date', value: U.today() });
    form.appendChild(fTitle);
    form.appendChild(global.UI.row([fStart, fEnd]));
    var addBtn = el('button', 'btn btn--sm btn--primary', zh ? '+ 添加放假安排' : '+ Add holiday');
    addBtn.type = 'button';
    addBtn.addEventListener('click', function () {
      var v = global.UI.readFields(form);
      var title = String(v.title || '').trim();
      var start = v.startDate || '';
      var end = v.endDate || start;
      if (!title || !start) { global.UI.toast(zh ? '请填写假期名称和开始日期' : 'Enter a holiday name and start date', 'warn'); return; }
      if (end < start) end = start;
      global.Store.add('holidays', { title: title, startDate: start, endDate: end });
      fTitle._input.value = '';
      renderList();
      global.App.refresh();
    });
    form.appendChild(addBtn);
    wrap.appendChild(form);

    /* Quick SHSID / Academic Calendar presets */
    var presets = el('div', 'chips');
    var yr = new Date().getFullYear();
    [
      [zh ? '国庆假期 (10/1-10/7)' : 'National Day (Oct 1-7)', yr + '-10-01', yr + '-10-07'],
      [zh ? '元旦假期 (1/1-1/3)' : 'New Year (Jan 1-3)', (yr + 1) + '-01-01', (yr + 1) + '-01-03'],
      [zh ? '劳动节 (5/1-5/5)' : 'Labour Day (May 1-5)', yr + '-05-01', yr + '-05-05']
    ].forEach(function (p) {
      presets.appendChild(global.UI.chip('+ ' + p[0], {
        kind: 'outline',
        onClick: function () {
          global.Store.add('holidays', { title: p[0].split(' (')[0], startDate: p[1], endDate: p[2] });
          renderList();
          global.App.refresh();
        }
      }));
    });
    wrap.appendChild(presets);

    var listBox = el('div', 'kv');
    function renderList() {
      listBox.innerHTML = '';
      var items = global.Store.all('holidays').slice().sort(function (a, b) { return String(a.startDate || '').localeCompare(String(b.startDate || '')); });
      if (!items.length) {
        listBox.appendChild(el('div', 'kv__k', zh ? '暂未添加校历放假日' : 'No holidays added yet.'));
        return;
      }
      items.forEach(function (h) {
        var row = el('div', 'kv__row');
        var txt = el('span', '', h.title + ' · ' + h.startDate + (h.endDate && h.endDate !== h.startDate ? ' → ' + h.endDate : ''));
        var del = el('button', 'iconbtn', '×');
        del.type = 'button';
        del.setAttribute('aria-label', T('delete'));
        del.addEventListener('click', function () {
          global.Store.remove('holidays', h.id);
          renderList();
          global.App.refresh();
        });
        row.appendChild(txt);
        row.appendChild(del);
        listBox.appendChild(row);
      });
    }
    renderList();
    wrap.appendChild(listBox);

    global.UI.dialog({
      title: zh ? '校历与放假安排' : 'School Calendar & Holidays',
      body: wrap,
      size: 'md',
      actions: [{ label: T('done'), primary: true }]
    });
  };

  Views.calendar = function (ctx) {
    if (calAddMenuClose) calAddMenuClose();
    var frag = document.createDocumentFragment();
    var s = global.Store.settings();
    if (global.Theme && global.Theme.hasArt('banner')) frag.appendChild(bannerStrip());
    else frag.appendChild(coverPrompt());
    /* Single-device Cloud Sync protection recommendation banner (dismissible) */
    var syncOff = !(global.SYNC && global.SYNC.isConfigured && global.SYNC.isConfigured());
    var dismissedAgo = Date.now() - (Number(s.syncNudgeDismissedAt) || 0);
    if (syncOff && global.Store.countRecords() > 1 && dismissedAgo > 7 * 86400000) {
      var zhN = s.lang === 'zh';
      var nudge = el('div', 'banner banner--ok sync-nudge');
      nudge.style.display = 'flex';
      nudge.style.alignItems = 'center';
      nudge.style.gap = '10px';
      nudge.style.flexWrap = 'wrap';
      nudge.appendChild(global.UI.icon('cloud', 16));
      var ntx = el('span', '', zhN
        ? '建议开启云同步（即使仅一台设备）：永久云端留存数据，多年后换新机输入配对码仍可 100% 恢复。'
        : 'Tip: Enable Cloud Sync even on 1 device — your pairing code restores 100% of your data on any new device, even years later.');
      ntx.style.flex = '1 1 220px';
      ntx.style.fontSize = '12.5px';
      nudge.appendChild(ntx);
      var nGo = el('button', 'btn btn--xs btn--primary', zhN ? '去开启同步' : 'Enable Sync');
      nGo.type = 'button';
      nGo.addEventListener('click', function () { global.App.go('settings', 'data'); });
      var nHide = el('button', 'btn btn--xs btn--ghost', zhN ? '稍后' : 'Later');
      nHide.type = 'button';
      nHide.addEventListener('click', function () {
        global.Store.setSettings({ syncNudgeDismissedAt: Date.now() });
        global.App.refresh();
      });
      nudge.appendChild(nGo);
      nudge.appendChild(nHide);
      frag.appendChild(nudge);
    }
    frag.appendChild(mobileTodayStrip());
    var lang = s.lang;
    var cal = card(null, null);

    /* ---- toolbar ---- */
    var bar = el('div', 'calbar');
    var nav = el('div', 'calbar__nav');
    var prev = el('button', 'iconbtn iconbtn--bordered');
    prev.type = 'button'; prev.setAttribute('aria-label', T('previous_period')); prev.title = T('previous_period'); prev.appendChild(global.UI.icon('arrowLeft', 16));
    var next = el('button', 'iconbtn iconbtn--bordered');
    next.type = 'button'; next.setAttribute('aria-label', T('next_period')); next.title = T('next_period'); next.appendChild(global.UI.icon('arrowRight', 16));
    nav.appendChild(prev); nav.appendChild(next);
    bar.appendChild(nav);

    var label = el('div', 'calbar__month');
    bar.appendChild(label);
    bar.appendChild(el('div', 'spacer'));

    var modes = el('div', 'btn-group calbar__modes');
    [['month', 'nav_month'], ['week', 'nav_week'], ['agenda', 'nav_agenda']].forEach(function (m) {
      var b = el('button', null, T(m[1]));
      b.type = 'button';
      if (ctx.calMode === m[0]) b.classList.add('is-active');
      b.addEventListener('click', function () {
        if (m[0] === 'agenda' && ctx.calMode !== 'agenda') ctx.calCursor = U.today();
        ctx.calMode = m[0];
        global.App.refresh();
      });
      modes.appendChild(b);
    });
    bar.appendChild(modes);

    var todayBtn = el('button', 'btn btn--sm calbar__today', T('cal_today_btn'));
    todayBtn.type = 'button';
    var todayKeyNow = U.today();
    var onToday = (ctx.calCursor === todayKeyNow && ctx.selectedDay === todayKeyNow) ||
      (ctx.calMode === 'month' && String(ctx.calCursor || '').slice(0, 7) === todayKeyNow.slice(0, 7) && ctx.selectedDay === todayKeyNow);
    if (!onToday) todayBtn.classList.add('is-needed');
    todayBtn.addEventListener('click', function () { ctx.calCursor = U.today(); ctx.selectedDay = U.today(); global.App.refresh(); });
    bar.appendChild(todayBtn);

    var ttBtn = el('button', 'btn btn--sm btn--ghost calbar__tt');
    ttBtn.type = 'button';
    ttBtn.appendChild(global.UI.icon('grid', 14));
    ttBtn.appendChild(document.createTextNode(T('nav_timetable')));
    ttBtn.addEventListener('click', function () { global.App.go('timetable'); });
    bar.appendChild(ttBtn);

    var holBtn = el('button', 'btn btn--sm btn--ghost calbar__hol');
    holBtn.type = 'button';
    holBtn.appendChild(global.UI.icon('calendar', 14));
    holBtn.appendChild(document.createTextNode(lang === 'zh' ? '校历放假' : 'Holidays'));
    holBtn.addEventListener('click', function () { Views.holidayDialog(); });
    bar.appendChild(holBtn);

    var addBtn = el('button', 'btn btn--sm btn--primary calbar__add');
    addBtn.type = 'button';
    addBtn.setAttribute('aria-label', T('cal_add'));
    addBtn.setAttribute('aria-haspopup', 'menu');
    addBtn.setAttribute('aria-expanded', 'false');
    addBtn.appendChild(global.UI.icon('plus', 15));
    addBtn.appendChild(el('span', 'btn__label', T('cal_add')));
    addBtn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (calAddMenuClose) { calAddMenuClose(); return; }
      var stray = document.getElementById('cal-add-menu');
      if (stray) stray.remove();
      var chosenDay = ctx.selectedDay || U.today();
      var menu = el('div', 'caladd-menu');
      menu.id = 'cal-add-menu';
      menu.setAttribute('role', 'menu');
      function closeMenu() {
        if (calAddMenuClose === closeMenu) calAddMenuClose = null;
        if (menu.parentNode) menu.parentNode.removeChild(menu);
        addBtn.setAttribute('aria-expanded', 'false');
        document.removeEventListener('pointerdown', onOutside, true);
        document.removeEventListener('keydown', onEsc, true);
      }
      function onOutside(e) {
        if (!menu.contains(e.target) && !addBtn.contains(e.target)) closeMenu();
      }
      function onEsc(e) {
        if (e.key === 'Escape') { e.preventDefault(); closeMenu(); }
      }
      [
        ['book', T('cal_new_homework'), function () { global.Forms.homework(null, { dueDate: chosenDay }); }],
        ['check', T('todo_new'), function () { global.Forms.todo(null, { dueDate: chosenDay }); }],
        ['calendar', T('cal_new_event'), function () { global.Forms.event(null, { date: chosenDay }); }]
      ].forEach(function (opt) {
        var item = el('button', 'caladd-menu__item');
        item.type = 'button';
        item.setAttribute('role', 'menuitem');
        item.appendChild(global.UI.icon(opt[0], 16));
        item.appendChild(el('span', 'caladd-menu__label', opt[1]));
        item.addEventListener('click', function () {
          closeMenu();
          opt[2]();
        });
        menu.appendChild(item);
      });
      document.body.appendChild(menu);
      var r = addBtn.getBoundingClientRect();
      var mw = menu.offsetWidth || 184;
      var left = Math.max(10, Math.min(window.innerWidth - mw - 10, r.right - mw));
      var top = Math.min(window.innerHeight - 124, r.bottom + 8);
      menu.style.left = Math.round(left) + 'px';
      menu.style.top = Math.round(top) + 'px';
      addBtn.setAttribute('aria-expanded', 'true');
      calAddMenuClose = closeMenu;
      document.addEventListener('pointerdown', onOutside, true);
      document.addEventListener('keydown', onEsc, true);
    });
    bar.appendChild(addBtn);

    var quickTaskBtn = el('button', 'btn btn--sm calbar__quickadd');
    quickTaskBtn.type = 'button';
    quickTaskBtn.setAttribute('aria-label', T('quick_add'));
    quickTaskBtn.title = T('quick_add');
    quickTaskBtn.appendChild(global.UI.icon('book', 15));
    quickTaskBtn.appendChild(el('span', 'btn__label', T('quick_add')));
    quickTaskBtn.addEventListener('click', function () {
      if (global.App && global.App.quickAdd) global.App.quickAdd();
    });
    bar.appendChild(quickTaskBtn);

    cal.appendChild(bar);

    var body = el('div', 'card__body card__body--flush');
    cal.appendChild(body);

    var cursor = U.isValidDateKey(ctx.calCursor) ? ctx.calCursor : U.today();
    ctx.calCursor = cursor;
    var curDate = U.fromKey(cursor);

    function step(dir) {
      if (ctx.calMode === 'month') {
        var d = new Date(curDate.getFullYear(), curDate.getMonth() + dir, 1);
        ctx.calCursor = U.toKey(d);
      } else {
        ctx.calCursor = U.addDays(cursor, dir * 7);
      }
      global.App.refresh();
    }
    prev.addEventListener('click', function () { step(-1); });
    next.addEventListener('click', function () { step(1); });

    /* Horizontal swipe on touch devices to step months or weeks smoothly. */
    (function attachCalSwipe(elTarget) {
      var sx = 0, sy = 0, tracking = false;
      elTarget.addEventListener('touchstart', function (e) {
        if (!e.touches || e.touches.length !== 1) { tracking = false; return; }
        sx = e.touches[0].clientX; sy = e.touches[0].clientY; tracking = true;
      }, { passive: true });
      elTarget.addEventListener('touchend', function (e) {
        if (!tracking || !e.changedTouches || !e.changedTouches.length) return;
        tracking = false;
        var dx = e.changedTouches[0].clientX - sx;
        var dy = e.changedTouches[0].clientY - sy;
        if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.45) {
          step(dx < 0 ? 1 : -1);
        }
      }, { passive: true });
    })(body);

    if (ctx.calMode === 'month') {
      label.textContent = U.monthName(curDate.getFullYear(), curDate.getMonth(), lang);
      body.appendChild(monthGrid(ctx, curDate, lang));
    } else if (ctx.calMode === 'week') {
      var ws = U.weekStartKey(cursor, s.weekStartMonday);
      var weekEnd = U.addDays(ws, 6);
      if (!ctx.selectedDay || ctx.selectedDay < ws || ctx.selectedDay > weekEnd) {
        ctx.selectedDay = cursor >= ws && cursor <= weekEnd ? cursor : ws;
      }
      label.textContent = T('week_of', { d: U.formatDateShort(ws, lang) });
      /* A seven-column timetable becomes a seven-screen vertical list at
         phone widths. Use a compact date switcher instead; the selected day's
         full homework, events and lessons are shown once in the detail card. */
      body.appendChild(global.UI.isMobile() ? weekPicker(ctx, ws, lang) : weekGrid(ctx, ws, lang));
    } else {
      label.textContent = T('nav_agenda') + (cursor !== U.today() ? SEP(' \u00b7 ') + U.formatDateShort(cursor, lang) : '');
      body.appendChild(agendaList(ctx, lang));
    }

    /* legend */
    var legend = el('div', 'legend');
    function lg(color, text) {
      var sp = el('span');
      var i = el('i');
      i.style.background = color;
      sp.appendChild(i);
      sp.appendChild(document.createTextNode(text));
      return sp;
    }
    legend.appendChild(lg('var(--accent)', T('homework')));
    legend.appendChild(lg('#8b5cf6', T('cal_events')));
    legend.appendChild(lg('var(--danger)', T('hw_overdue')));
    legend.appendChild(lg('var(--ok)', T('hw_completed')));
    cal.appendChild(legend);

    frag.appendChild(cal);

    /* On a phone the rail is not beside the calendar, it is below it — so a
       month grid of six 50px columns would be the only thing on screen, and
       every event would be truncated to three letters. The day panel carries
       the real titles; it belongs directly under the grid. */
    if (global.UI.isMobile()) {
      frag.appendChild(Views.dayDetail(ctx));
      frag.appendChild(Views.quickTodoCard(ctx));
    }
    return frag;
  };

  function homeworkBuckets() {
    /* Same rules as Store.homeworkFor plus the completed-on-day list, built
       in one pass and kept in array order. */
    var due = {}, done = {};
    global.Store.all('homework').forEach(function (h) {
      if (h.status !== 'done') {
        if (h.dueDate) (due[h.dueDate] = due[h.dueDate] || []).push(h);
      } else if (h.completedAt) {
        (done[h.completedAt] = done[h.completedAt] || []).push(h);
      }
    });
    return { due: due, done: done };
  }

  /* Open to-dos by due day, one pass, shared through the memo like the
     homework buckets. */
  function todoBuckets() {
    var due = {};
    global.Store.all('todos').forEach(function (t) {
      if (!t.done && t.dueDate) (due[t.dueDate] = due[t.dueDate] || []).push(t);
    });
    return due;
  }
  /* Homework keeps its own order (Urgent + Imp first, Urgent last); a to-do
     has high, normal and low. */
  function dayItemRank(it) {
    var p = it.data.priority;
    if (it.kind === 'todo') return p === 'high' ? 0 : p === 'low' ? 2 : 1;
    return p === 'ui' ? 0 : p === 'u' ? 2 : 1;
  }

  function dayItems(dayKey) {
    if (memo && Object.prototype.hasOwnProperty.call(memo.items, dayKey)) return memo.items[dayKey].slice();
    var out = [];
    var hb = memo ? (memo.hw || (memo.hw = homeworkBuckets())) : homeworkBuckets();
    (hb.due[dayKey] || []).forEach(function (h) { out.push({ kind: 'hw', data: h }); });
    var tb = memo ? (memo.td || (memo.td = todoBuckets())) : todoBuckets();
    (tb[dayKey] || []).forEach(function (td) { out.push({ kind: 'todo', data: td }); });
    global.Store.eventsFor(dayKey).forEach(function (e) { out.push({ kind: 'ev', data: e }); });
    (hb.done[dayKey] || []).forEach(function (h) { out.push({ kind: 'done', data: h }); });
    out.sort(function (a, b) { return dayItemRank(a) - dayItemRank(b); });
    if (memo) memo.items[dayKey] = out.slice();
    return out;
  }

  function monthGrid(ctx, curDate, lang) {
    var s = global.Store.settings();
    /* Compact means "a cell is too narrow to read a title in", which is a
       question about the CALENDAR's width — not about which shell is in use.
       Tying it to UI.isMobile() hid every homework title on an iPad in
       portrait: the shell is phone-shaped at 820px, but each cell is 108px
       wide and fits a title comfortably. Homework then looked missing. The
       cut-off is the real one: a 620px viewport leaves ~84px cells, below
       which a truncated word reads as a failed load. */
    var compact = window.matchMedia('(max-width: 620px)').matches;
    var wrap = el('div');
    var grid = el('div', 'cal' + (compact ? ' cal--compact' : ''));
    var dows = s.weekStartMonday
      ? ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']
      : ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
    dows.forEach(function (d) { grid.appendChild(el('div', 'cal__dow', T(d))); });

    var matrix = U.monthMatrix(curDate.getFullYear(), curDate.getMonth(), s.weekStartMonday);
    var today = U.today();
    var month = curDate.getMonth();

    matrix.forEach(function (row) {
      row.forEach(function (dayKey) {
        var cell = el('div', 'cal__cell');
        var d = U.fromKey(dayKey);
        var hol = U.holidayOn ? U.holidayOn(dayKey) : null;
        if (d.getMonth() !== month) cell.classList.add('cal__cell--out');
        if (dayKey === today) cell.classList.add('cal__cell--today');
        if (dayKey === ctx.selectedDay) cell.classList.add('cal__cell--selected');
        if (hol) cell.classList.add('cal__cell--holiday');

        var num = el('div', 'cal__num');
        if (dayKey === today) {
          num.appendChild(el('span', 'cal__today-dot', String(d.getDate())));
        } else {
          num.appendChild(el('span', '', String(d.getDate())));
        }
        if (hol) {
          var htag = el('span', 'cal__holtag', hol.title || (lang === 'zh' ? '假' : 'Off'));
          htag.title = hol.title || '';
          num.appendChild(htag);
        }
        var items = dayItems(dayKey);
        var hasOver = items.some(function (i) { return (i.kind === 'hw' || i.kind === 'todo') && i.data.dueDate < today; });
        var dotColors = [];
        if (items.some(function (i) { return i.kind === 'ev'; })) dotColors.push('#8b5cf6');
        if (items.some(function (i) { return i.kind === 'hw' || i.kind === 'todo'; })) dotColors.push(hasOver ? 'var(--danger)' : 'var(--accent)');
        if (items.some(function (i) { return i.kind === 'done'; })) dotColors.push('var(--ok)');

        /* Dots on both devices. Bars were tried on the phone and read as
           smeared stripes rather than information; a round dot with a soft
           shadow is legible at arm's length and still means one thing only. */
        var dots = el('div', 'cal__dots');
        dotColors.slice(0, 3).forEach(function (c) {
          var i3 = el('i');
          i3.style.background = c;
          dots.appendChild(i3);
        });
        num.appendChild(dots);
        cell.appendChild(num);

        /* A 50px-wide phone column cannot show a title — it showed "Mi…",
           "ICT…", which is worse than no title at all because it looks like
           the event failed to load. On a phone the cell says *how much* is
           there (dots plus a count) and the day panel underneath says *what*. */
        if (compact) {
          if (items.length > 3) {
            var more = el('span', 'cal__count', '+' + (items.length - 3));
            num.appendChild(more);
          }
        } else {
          var list = el('div', 'cal__items');
          var cellLimit = window.innerWidth < 700 ? 2 : 3;
          items.slice(0, cellLimit).forEach(function (it) {
            var chip = el('div', 'cal__item');
            if (it.kind === 'ev') {
              chip.classList.add('cal__item--ev');
              chip.textContent = it.data.title;
            } else {
              chip.classList.add('cal__item--hw');
              if (it.kind === 'todo') chip.classList.add('cal__item--todo');
              if (it.kind === 'done') chip.classList.add('cal__item--done');
              if (it.kind === 'hw' && it.data.dueDate < today) chip.classList.add('cal__item--over');
              var sc = global.Store.subjectColor(it.data.subjectId);
              chip.style.borderLeftColor = sc;
              if (it.kind === 'done') chip.style.borderLeftColor = 'var(--ok)';
              chip.textContent = it.data.title;
            }
            list.appendChild(chip);
          });
          /* V8.1.26 — the +N counter lives OUTSIDE the clipped chip list, so
             it can never be cut off by the cell's overflow rule. A phone
             cell shows two chips + the counter instead of clipping three. */
          if (items.length > cellLimit) cell.appendChild(el('div', 'cal__more', T('cal_more', { n: items.length - cellLimit })));
          cell.appendChild(list);
        }

        cell.addEventListener('click', function () {
          ctx.selectedDay = dayKey;
          ctx.calCursor = dayKey;
          global.App.refresh();
        });
        pressable(cell, U.formatDateLong(dayKey, lang) + (items.length ? ' (' + items.length + ')' : ''));
        if (dayKey === ctx.selectedDay) cell.setAttribute('aria-pressed', 'true');
        cell.addEventListener('dblclick', function () {
          global.Forms.homework(null, { dueDate: dayKey });
        });
        grid.appendChild(cell);
      });
    });

    wrap.appendChild(grid);
    return wrap;
  }

  function weekPicker(ctx, weekStart, lang) {
    var wrap = el('div', 'weekpick');
    var grid = el('div', 'weekpick__grid');
    for (var i = 0; i < 7; i++) {
      var dayKey = U.addDays(weekStart, i);
      var selected = dayKey === ctx.selectedDay;
      var btn = el('button', 'weekpick__day');
      btn.type = 'button';
      btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
      btn.setAttribute('aria-label', U.formatDateLong(dayKey, lang));
      if (dayKey === U.today()) btn.setAttribute('aria-current', 'date');
      btn.appendChild(el('span', 'weekpick__dow', U.weekdayShort(dayKey, lang)));
      btn.appendChild(el('span', 'weekpick__num', String(U.fromKey(dayKey).getDate())));
      btn.addEventListener('click', function (key) {
        return function () {
          ctx.selectedDay = key;
          ctx.calCursor = key;
          global.App.refresh();
        };
      }(dayKey));
      grid.appendChild(btn);
    }
    wrap.appendChild(grid);
    return wrap;
  }

  function weekGrid(ctx, weekStart, lang) {
    var wrap = el('div');
    var grid = el('div', 'weekgrid');
    for (var i = 0; i < 7; i++) {
      var dayKey = U.addDays(weekStart, i);
      var col = el('div', 'weekcol' + (dayKey === U.today() ? ' is-today' : ''));
      var head = el('div', 'weekcol__head');
      head.appendChild(el('div', 'weekcol__dow', U.weekdayShort(dayKey, lang)));
      head.appendChild(el('div', 'weekcol__num', String(U.fromKey(dayKey).getDate())));
      col.appendChild(head);
      var b = el('div', 'weekcol__body');
      lessonsFor(dayKey).forEach(function (l) {
        if (!l.subjectId) return;
        var it = el('div', 'weekcol__item weekcol__item--lesson');
        it.appendChild(el('div', 'weekcol__time', (l.start || '') + (l.end ? '–' + l.end : '')));
        it.appendChild(el('div', '', global.Store.subjectName(l.subjectId)));
        b.appendChild(it);
      });
      dayItems(dayKey).forEach(function (it) {
        if (it.kind === 'done') return;
        var d = el('div', 'weekcol__item' + (it.kind === 'ev' ? ' weekcol__item--ev' : '') + (it.kind === 'todo' ? ' weekcol__item--todo' : ''));
        if (it.kind === 'hw') d.style.borderLeftColor = global.Store.subjectColor(it.data.subjectId);
        var t = it.data.dueTime || it.data.startTime || '';
        if (t) d.appendChild(el('div', 'weekcol__time', t));
        d.appendChild(el('div', '', it.data.title));
        d.addEventListener('click', function () {
          if (it.kind === 'hw') global.Forms.homework(it.data);
          else if (it.kind === 'todo') global.Forms.todo(it.data);
          else global.Forms.event(it.data);
        });
        pressable(d, it.data.title);
        b.appendChild(d);
      });
      if (!b.children.length) {
        var e = el('div', '', G('—', T('gn_none')));
        e.style.color = 'var(--text-faint)';
        e.style.fontSize = '12px';
        e.style.textAlign = 'center';
        e.style.padding = '10px 0';
        b.appendChild(e);
      }
      col.appendChild(b);
      col.addEventListener('click', function (kk) {
        return function () { ctx.selectedDay = kk; ctx.calCursor = kk; global.App.refresh(); };
      }(dayKey));
      pressable(col, U.formatDateLong(dayKey, lang));
      grid.appendChild(col);
    }
    wrap.appendChild(grid);
    return wrap;
  }

  function agendaList(ctx, lang) {
    var wrap = el('div', 'agendaday');
    /* Starts at the calendar cursor so the prev/next arrows page through it
       a week at a time; choosing Agenda or Today puts the cursor on today. */
    var start = ctx.calCursor || U.today();
    var any = false;
    for (var i = 0; i < 45; i++) {
      var dayKey = U.addDays(start, i);
      var items = dayItems(dayKey).filter(function (x) { return x.kind !== 'done'; });
      var lessons = lessonsFor(dayKey).filter(function (l) { return l.subjectId; });
      if (!items.length && !lessons.length) continue;
      any = true;
      var head = el('div', 'agendaday__head');
      head.appendChild(el('div', 'agendaday__date', U.formatDateLong(dayKey, lang)));
      head.appendChild(el('div', 'agendaday__rel', U.relativeDay(dayKey, lang)));
      wrap.appendChild(head);
      var list = el('div', 'tasklist');
      lessons.forEach(function (l) {
        var r = el('div', 'task');
        var bar2 = el('div', 'task__bar');
        bar2.style.background = global.Store.subjectColor(l.subjectId);
        r.appendChild(bar2);
        var m = el('div', 'task__main');
        m.appendChild(el('div', 'task__title', global.Store.subjectName(l.subjectId)));
        var meta = el('div', 'task__meta');
        meta.appendChild(el('span', 'chip chip--outline', T('cal_lesson')));
        if (l.start) meta.appendChild(el('span', '', l.start + (l.end ? '–' + l.end : '')));
        if (l.room) meta.appendChild(el('span', '', l.room));
        m.appendChild(meta);
        r.appendChild(m);
        list.appendChild(r);
      });
      items.forEach(function (it) {
        if (it.kind === 'hw') list.appendChild(taskRow(it.data));
        else {
          var r = el('div', 'task' + (it.kind === 'todo' ? ' task--todo' : ''));
          var m = el('div', 'task__main');
          m.appendChild(el('div', 'task__title', it.data.title));
          var meta = el('div', 'task__meta');
          meta.appendChild(el('span', 'chip chip--accent', it.kind === 'todo' ? T('todo_title') : T('ev_' + (it.data.type || 'event'))));
          if (it.data.startTime) meta.appendChild(el('span', '', it.data.startTime));
          if (it.data.location) meta.appendChild(el('span', '', it.data.location));
          m.appendChild(meta);
          r.appendChild(m);
          r.addEventListener('click', function () {
            if (it.kind === 'todo') global.Forms.todo(it.data);
            else global.Forms.event(it.data);
          });
          pressable(r, it.data.title);
          list.appendChild(r);
        }
      });
      wrap.appendChild(list);
    }
    if (!any) wrap.appendChild(global.UI.empty(T('empty')));
    return wrap;
  }

  /* ================================================================== */
  /* Day detail (rail / mobile)                                          */
  /* ================================================================== */
  Views.dayDetail = function (ctx) {
    var dayKey = ctx.selectedDay || U.today();
    var lang = global.Store.settings().lang;
    var c = card(U.formatDateCompact(dayKey, lang), 'calendar');
    c.classList.add('day-detail');
    var head = c.querySelector('.card__head');
    var addHw = el('button', 'btn btn--sm btn--soft');
    addHw.type = 'button';
    addHw.textContent = G('+ ' + T('homework'), T('gn_add_homework'));
    addHw.addEventListener('click', function () { global.Forms.homework(null, { dueDate: dayKey }); });
    head.appendChild(addHw);

    var b = el('div', 'card__body card__body--flush');

    /* Homework and events come FIRST in the day panel — a student opens the
       calendar to see what is due, then what they are sitting in. Timetable
       (lessons) follows. (Per user request 2026-10-22.) */
    var items = dayItems(dayKey);
    if (items.length) {
      b.appendChild(el('div', 'taskgroup__head', T('cal_day_all')));
      var list = el('div', 'tasklist');
      items.forEach(function (it) {
        if (it.kind === 'ev') {
          var r = el('div', 'task');
          var bar3 = el('div', 'task__bar');
          bar3.style.background = '#8b5cf6';
          r.appendChild(bar3);
          var m = el('div', 'task__main');
          m.appendChild(el('div', 'task__title', it.data.title));
          var meta = el('div', 'task__meta');
          meta.appendChild(el('span', 'chip chip--accent', T('ev_' + (it.data.type || 'event'))));
          if (it.data.startTime) meta.appendChild(el('span', '', it.data.startTime));
          m.appendChild(meta);
          r.appendChild(m);
          r.addEventListener('click', function () { global.Forms.event(it.data); });
          pressable(r, it.data.title);
          list.appendChild(r);
        } else if (it.kind === 'todo') {
          var tr = el('div', 'task task--todo');
          var tbar = el('div', 'task__bar');
          tbar.style.background = it.data.subjectId ? global.Store.subjectColor(it.data.subjectId) : 'var(--accent)';
          tr.appendChild(tbar);
          var chk = el('button', 'todo-check');
          chk.type = 'button';
          chk.setAttribute('aria-label', T('done'));
          chk.addEventListener('click', function (ev) { ev.stopPropagation(); global.Forms.toggleTodo(it.data); });
          tr.appendChild(chk);
          var tm = el('div', 'task__main');
          tm.appendChild(el('div', 'task__title', it.data.title));
          var tmeta = el('div', 'task__meta');
          tmeta.appendChild(el('span', 'chip chip--outline', T('todo_title')));
          if (it.data.subjectId) tmeta.appendChild(el('span', '', global.Store.subjectName(it.data.subjectId)));
          tm.appendChild(tmeta);
          tr.appendChild(tm);
          tr.addEventListener('click', function () { global.Forms.todo(it.data); });
          pressable(tr, it.data.title);
          list.appendChild(tr);
        } else {
          list.appendChild(taskRow(it.data));
        }
      });
      b.appendChild(list);
    }

    var lessons = lessonsFor(dayKey).filter(function (l) { return !!(l && l.subjectId); });
    var previewInfo = ttNextWeekPreview(dayKey, dayKey);
    var showingNextMon = false;
    var displayLessons = lessons;
    var lessonHeading = T('timetable');
    if (previewInfo.active) {
      var nextMonLessons = lessonsFor(previewInfo.viewedDay).filter(function (l) { return !!(l && l.subjectId); });
      if (nextMonLessons.length) {
        showingNextMon = true;
        displayLessons = nextMonLessons;
        var nextMonWeek = global.Store.weekFor(previewInfo.viewedDay);
        lessonHeading = T('tt_mon_next_week') + (nextMonWeek === 'A' || nextMonWeek === 'B' ? SEP(' \u00b7 ') + ttFullWeek(nextMonWeek) : '');
      }
    }
    if (displayLessons.length) {
      var ttHead = el('div', 'taskgroup__head', lessonHeading);
      if (showingNextMon) ttHead.setAttribute('data-next-week-preview', 'true');
      b.appendChild(ttHead);
      displayLessons.forEach(function (l) {
        var r = el('div', 'task');
        var bar2 = el('div', 'task__bar');
        bar2.style.background = global.Store.subjectColor(l.subjectId);
        r.appendChild(bar2);
        var m = el('div', 'task__main');
        m.appendChild(el('div', 'task__title', l.subjectId ? global.Store.subjectName(l.subjectId) : T('cal_free')));
        var meta = el('div', 'task__meta');
        if (l.start) meta.appendChild(el('span', '', l.start + (l.end ? '–' + l.end : '')));
        if (l.room) meta.appendChild(el('span', '', l.room));
        if (l.teacher) meta.appendChild(el('span', '', l.teacher));
        m.appendChild(meta);
        r.appendChild(m);
        r.addEventListener('click', function () { global.App.go('timetable'); });
        pressable(r, (l.subjectId ? global.Store.subjectName(l.subjectId) : T('cal_free')) + (l.start ? ' ' + l.start : ''));
        b.appendChild(r);
      });
    } else if (!items.length) {
      b.appendChild(global.UI.empty(T('empty'), T('homework_new'), function () {
        global.Forms.homework(null, { dueDate: dayKey });
      }));
    }
    c.appendChild(b);
    return c;
  };

  /* ================================================================== */
  /* TIMETABLE                                                           */
  /* ================================================================== */
  /* A week at a glance, plus the only two questions a student actually
     asks in a corridor: what am I in now, and what is next. The grid used
     to live only inside a tool; it is a first-class page now because the
     planner reads it to decide what "due tomorrow" means. */

  function ttFullWeek(week) { return T(week === 'A' ? 'week_a_full' : 'week_b_full'); }

  function ttHasAnyScheduled() {
    return global.Store.all('timetable').some(function (e) { return !!(e && e.subjectId); });
  }

  /* On Saturdays, Sundays, or a current day with NO scheduled classes at all,
     automatically preview NEXT WEEK's Monday (with the correct alternating A/B
     week) while leaving Store.lessonsFor(actualDate) completely untouched. */
  function ttNextWeekPreview(selectedDay, today) {
    var dow = U.mondayIndex(selectedDay);
    /* A student with real weekend lessons (Sat + Sun enabled) sees that
       day's own lessons; only an empty or hidden weekend previews Monday. */
    var weekendLessons = dow > 4 && global.Store.settings().showWeekends &&
      lessonsFor(selectedDay).some(function (l) { return !!(l && l.subjectId); });
    if (dow > 4 && !weekendLessons) {
      return {
        active: true,
        reason: 'weekend',
        viewedDay: U.addDays(U.weekStartKey(selectedDay, true), 7)
      };
    }
    if (selectedDay === today && ttHasAnyScheduled()) {
      var hasTodayClasses = lessonsFor(selectedDay).some(function (l) { return !!(l && l.subjectId); });
      if (!hasTodayClasses) {
        return {
          active: true,
          reason: 'no-classes',
          viewedDay: U.addDays(U.weekStartKey(selectedDay, true), 7)
        };
      }
    }
    return { active: false, reason: '', viewedDay: selectedDay };
  }
  Views.ttNextWeekPreview = ttNextWeekPreview;

  function ttWeekBrowser(ctx, selectedDay, viewedDay, todayWeek, viewWeek, previewReason) {
    var wrap = el('div', 'tt-weekbar');
    var weekendPreview = selectedDay !== viewedDay;
    wrap.setAttribute('data-selected-day', selectedDay);
    wrap.setAttribute('data-view-week-start', U.weekStartKey(viewedDay, true));
    wrap.setAttribute('data-week', viewWeek);
    wrap.setAttribute('data-weekend-preview', weekendPreview ? 'true' : 'false');
    if (previewReason) wrap.setAttribute('data-preview-reason', previewReason);

    var prev = el('button', 'iconbtn'); prev.type = 'button'; prev.title = T('tt_previous_week');
    prev.setAttribute('aria-label', prev.title); prev.appendChild(global.UI.icon('arrowLeft', 17));
    prev.addEventListener('click', function () { ctx.ttDay = U.addDays(U.weekStartKey(viewedDay, true), -7); global.App.refresh(); });
    wrap.appendChild(prev);

    var date = el('input', 'input tt-weekbar__date'); date.type = 'date'; date.value = selectedDay;
    date.min = '2020-01-01'; date.max = '2040-12-31';
    date.setAttribute('aria-label', T('tt_choose_date')); date.title = T('tt_choose_date');
    date.addEventListener('change', function () {
      if (!U.isValidDateKey(date.value)) { date.value = selectedDay; return; }
      ctx.ttDay = date.value; global.App.refresh();
    });
    wrap.appendChild(date);

    var next = el('button', 'iconbtn'); next.type = 'button'; next.title = T('tt_next_week');
    next.setAttribute('aria-label', next.title); next.appendChild(global.UI.icon('arrowRight', 17));
    next.addEventListener('click', function () { ctx.ttDay = U.addDays(U.weekStartKey(viewedDay, true), 7); global.App.refresh(); });
    wrap.appendChild(next);

    var today = el('button', 'btn btn--sm btn--ghost', T('today')); today.type = 'button'; today.title = T('tt_back_today');
    today.addEventListener('click', function () { ctx.ttDay = null; global.App.refresh(); }); wrap.appendChild(today);

    if (todayWeek === 'A' || todayWeek === 'B') {
      var status = el('div', 'tt-weekbar__status');
      status.appendChild(el('span', 'tt-weekbar__today', T('tt_today_week', { week: ttFullWeek(todayWeek) })));
      var viewKey = weekendPreview ? (previewReason === 'no-classes' ? 'tt_view_next_week_free' : 'tt_view_next_week') : 'tt_view_week';
      status.appendChild(el('span', 'tt-weekbar__view', T(viewKey, { week: ttFullWeek(viewWeek) })));
      wrap.appendChild(status);
    }
    return wrap;
  }

  Views.timetable = function (ctx) {
    var frag = document.createDocumentFragment();
    var s = global.Store.settings();
    var today = U.today();
    var selectedDay = ctx.ttDay || today;
    /* Saturday, Sunday, and no-class days preview the upcoming school week.
       This is strictly a presentation rule: Store.lessonsFor(actualDate) still
       returns that real date's own A/B lessons for Calendar and homework logic. */
    var preview = ttNextWeekPreview(selectedDay, today);
    var viewedDay = preview.viewedDay;
    var automaticWeek = global.Store.weekFor(today);
    var viewWeek = global.Store.weekFor(viewedDay);
    /* FIX Photo 7/10: the displayed week ALWAYS matches the active Odd(A)/Even(B) button.
       Clicking A/B switches the viewed week immediately; global calendar calibration is
       a separate explicit action so the table and header never contradict each other. */
    var autoGridWeek = viewWeek === 'all' ? 'A' : viewWeek;
    var week = (ctx.ttWeek === 'A' || ctx.ttWeek === 'B') ? ctx.ttWeek : autoGridWeek;
    var currentWeek = automaticWeek === 'all' ? autoGridWeek : automaticWeek;
    var periods = global.Store.all('periods').slice().sort(function (a, b) { return a.index - b.index; });
    var ttCardTitle = preview.active && !ctx.ttWeek ? T('tt_mon_next_week') : T('tt_title');

    var weekBar = ttWeekBrowser(ctx, selectedDay, viewedDay, automaticWeek, week, preview.reason);
    if (s.rotation || global.Store.hasRotationWeeks()) {
      var calBtn = el('button', 'btn btn--xs btn--ghost',
        global.I18N.getLang() === 'zh' ? ('校准本周：' + ttFullWeek(currentWeek)) : ('Calibrate today: ' + ttFullWeek(currentWeek)));
      calBtn.type = 'button';
      calBtn.title = T('rotation_switch_hint');
      calBtn.addEventListener('click', function () {
        var nextW = currentWeek === 'A' ? 'B' : 'A';
        global.UI.confirm({
          title: T('rotation_invert_title'),
          message: T('rotation_invert_body', { from: ttFullWeek(currentWeek), to: ttFullWeek(nextW) }),
          confirmText: T('rotation_invert_confirm')
        }).then(function (confirmed) {
          if (!confirmed) return;
          global.Store.setRotationWeek(nextW, today);
          ctx.ttWeek = null; ctx.ttDay = null;
          global.App.refresh();
        });
      });
      weekBar.appendChild(calBtn);
    }
    frag.appendChild(weekBar);
    frag.appendChild(ttNowCard());

    if (!periods.length) {
      var empty = card(ttCardTitle, 'grid');
      var eb = el('div', 'card__body');
      eb.appendChild(global.UI.empty(T('tt_none'), T('add_period'), function () { Views.ttPeriodDialog(); }));
      empty.appendChild(eb);
      frag.appendChild(empty);
      return frag;
    }

    var c = card(ttCardTitle, 'grid');
    c.classList.add('ttcard--compact');
    var h = c.querySelector('.card__head');

    /* Clean Viewed-Week switcher: ALWAYS matches the exact grid rendered below. */
    var seg = el('div', 'btn-group tt-rotation');
    seg.title = global.I18N.getLang() === 'zh' ? '切换查看单周 (O/A) 或双周 (E/B) 课表' : 'Switch viewed Odd (O/A) or Even (E/B) week';
    seg.setAttribute('aria-label', T('rotation'));
    ['A', 'B'].forEach(function (w) {
      var lbl = global.I18N.getLang() === 'zh' ? (w === 'A' ? '单周 (O/A)' : '双周 (E/B)') : (w === 'A' ? 'Odd (A)' : 'Even (B)');
      var b = el('button', null, lbl);
      b.type = 'button';
      b.setAttribute('data-rotation-week', w);
      b.setAttribute('aria-pressed', week === w ? 'true' : 'false');
      if (week === w) b.classList.add('is-active');
      b.addEventListener('click', function () {
        if (week === w) return;
        ctx.ttWeek = w;
        global.App.refresh();
      });
      seg.appendChild(b);
    });
    h.appendChild(seg);

    var imp = el('button', 'btn btn--sm');
    imp.type = 'button';
    imp.appendChild(global.UI.icon('plus', 15));
    imp.appendChild(document.createTextNode(global.I18N.getLang() === 'zh' ? '导入课表' : 'Import'));
    imp.addEventListener('click', function () {
      if (global.TimetableImport) { global.TimetableImport.open(); return; }
      if (global.App && global.App.ensureToolsLoaded) {
        global.App.ensureToolsLoaded(function () {
          if (global.TimetableImport) global.TimetableImport.open();
        });
      }
    });
    h.appendChild(imp);

    var addP = el('button', 'btn btn--sm');
    addP.type = 'button';
    addP.appendChild(global.UI.icon('plus', 15));
    addP.appendChild(document.createTextNode(T('add_period')));
    addP.addEventListener('click', function () { Views.ttPeriodDialog(); });
    h.appendChild(addP);

    var b = el('div', 'card__body card__body--flush');
    b.appendChild(global.UI.isMobile() ? ttDayList(week, viewedDay, preview.active && !ctx.ttWeek) : Views.ttGrid(week, viewedDay, preview.active && !ctx.ttWeek));
    c.appendChild(b);

    /* Compact side-by-side layout matching notebook diagram: Grid left, Lesson Times & Periods right on desktop */
    var layout = el('div', 'ttlayout');
    var mainCol = el('div', 'ttlayout__main');
    mainCol.appendChild(c);
    var sideCol = el('div', 'ttlayout__side');
    sideCol.appendChild(ttHoursCard(week));
    sideCol.appendChild(ttPeriodsCard());
    layout.appendChild(mainCol);
    layout.appendChild(sideCol);
    frag.appendChild(layout);
    return frag;
  };

  /* Which lesson is running now, or which one is next. Looks up to two weeks
     ahead so a Friday evening still answers "Monday, period 1". */
  function ttNow() {
    var nowM = U.timeToMinutes(U.nowTime());
    var today = U.today();
    var dayCount = global.Store.settings().showWeekends ? 7 : 5;
    for (var k = 0; k < 14; k++) {
      var key = U.addDays(today, k);
      if (U.mondayIndex(key) >= dayCount) continue;
      var lessons = lessonsFor(key);
      for (var i = 0; i < lessons.length; i++) {
        var l = lessons[i];
        if (!l.start || !l.end || !l.subjectId) continue;
        var a = U.timeToMinutes(l.start);
        var z = U.timeToMinutes(l.end);
        if (k === 0 && nowM >= a && nowM < z) return { current: l, left: z - nowM, day: key };
        if (k > 0 || a > nowM) return { next: l, inMin: k === 0 ? a - nowM : null, day: key };
      }
    }
    return {};
  }

  function ttMeta(l) {
    var bits = [];
    if (l.start) bits.push(l.start + (l.end ? '\u2013' + l.end : ''));
    if (l.room) bits.push(l.room);
    if (l.teacher) bits.push(l.teacher);
    return bits.join(SEP(' \u00b7 '));
  }

  function ttNowCard() {
    var c = card(null, 'clock');
    c.classList.add('ttnow');
    var b = el('div', 'card__body ttnow__body');
    var info = ttNow();
    var label, name, meta, tone;

    if (info.current) {
      label = T('tt_now'); tone = 'now';
      name = global.Store.subjectName(info.current.subjectId);
      meta = ttMeta(info.current) + SEP('  \u00b7  ') + T('tt_left', { n: info.left });
    } else if (info.next) {
      label = T('tt_next'); tone = 'next';
      name = global.Store.subjectName(info.next.subjectId);
      meta = ttMeta(info.next);
      var todayKey = U.today();
      var nextPreview = ttNextWeekPreview(todayKey, todayKey);
      if (info.inMin === null) {
        var dayLabel = (nextPreview.active && info.day === nextPreview.viewedDay)
          ? T('tt_mon_next_week')
          : U.formatDateShort(info.day, global.Store.settings().lang);
        var nextWeekBadge = global.Store.weekFor(info.day);
        if (nextPreview.active && info.day === nextPreview.viewedDay && (nextWeekBadge === 'A' || nextWeekBadge === 'B')) {
          dayLabel += SEP(' \u00b7 ') + ttFullWeek(nextWeekBadge);
        }
        meta = dayLabel + SEP('  \u00b7  ') + meta;
      } else meta = T('tt_in', { n: info.inMin }) + SEP('  \u00b7  ') + meta;
    } else {
      label = T('tt_free_day'); tone = 'free';
      name = T('tt_no_lessons'); meta = '';
    }

    var chip = el('span', 'ttnow__label ttnow__label--' + tone, label);
    b.appendChild(chip);
    b.appendChild(el('div', 'ttnow__name', name));
    if (meta) b.appendChild(el('div', 'ttnow__meta', meta));
    if (info.current) {
      var col = global.Store.subjectColor(info.current.subjectId);
      var rail = el('div', 'ttnow__rail');
      rail.style.background = col;
      c.appendChild(rail);
    }
    c.appendChild(b);
    return c;
  }

  /* One entry per (day, period). A week-specific row beats a shared one, so
     editing week A can never silently rewrite week B. */
  function ttEntryFor(day, periodId, week) {
    var list = global.Store.all('timetable').filter(function (e) {
      return e.day === day && e.periodId === periodId;
    });
    var exact = null, shared = null;
    list.forEach(function (e) {
      var storedWeek = String(e.week || 'all').toUpperCase();
      if (storedWeek === String(week || 'all').toUpperCase()) exact = e;
      else if (storedWeek === 'ALL') shared = e;
    });
    return exact || shared;
  }

  /* The phone timetable: one block per day, lessons in order, each row
     tappable. Free periods are omitted rather than drawn as empty cells —
     on a phone a wall of "+" is noise, and "no lessons" is the useful fact. */
  function ttDayList(week, viewedDay, previewActive) {
    var s = global.Store.settings();
    viewedDay = viewedDay || U.today();
    var periods = global.Store.all('periods').slice().sort(function (a, b) { return a.index - b.index; });
    var dayCount = s.showWeekends ? 7 : 5;
    var todayIdx = U.weekStartKey(viewedDay, true) === U.weekStartKey(U.today(), true) ? U.mondayIndex(U.today()) : -1;
    var names = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
    var wrap = el('div', 'ttdays');

    for (var d = 0; d < dayCount; d++) { (function (day) {
      var dayCard = el('div', 'ttday' + (day === todayIdx ? ' ttday--today' : ''));
      var head = el('div', 'ttday__head');
      var dayTitle = (previewActive && day === 0) ? T('tt_mon_next_week') : T(names[day]);
      head.appendChild(el('span', 'ttday__name', dayTitle));
      if (day === todayIdx) head.appendChild(el('span', 'chip chip--outline', T('today')));
      else if (previewActive && day === 0 && (week === 'A' || week === 'B')) head.appendChild(el('span', 'chip chip--accent', ttFullWeek(week)));
      dayCard.appendChild(head);

      var shown = 0;
      periods.forEach(function (p) {
        var entry = ttEntryFor(day, p.id, week);
        if (!entry || !entry.subjectId) return;
        shown++;
        var row = el('button', 'ttday__row');
        row.type = 'button';
        row.appendChild(el('span', 'ttday__time', p.start || ''));
        var sub = el('span', 'ttday__sub');
        row.style.setProperty('--lesson-color', global.Store.subjectColor(entry.subjectId));
        sub.appendChild(el('span', 'ttday__sname', global.Store.subjectName(entry.subjectId)));
        var extra = [entry.room || (global.Store.subjectById(entry.subjectId) || {}).room, entry.teacher]
          .filter(Boolean).join(SEP(' \u00b7 '));
        if (extra) sub.appendChild(el('small', '', extra));
        row.appendChild(sub);
        row.appendChild(el('span', 'ttday__p', T('period') + ' ' + p.index + T('period_after')));
        row.addEventListener('click', function () { Views.ttCellDialog(day, p, week); });
        dayCard.appendChild(row);
      });

      if (!shown) dayCard.appendChild(el('div', 'ttday__empty', T('tt_no_lessons_day')));

      var add = el('button', 'ttday__add');
      add.type = 'button';
      add.appendChild(global.UI.icon('plus', 13));
      add.appendChild(document.createTextNode(T('tt_add_lesson')));
      add.addEventListener('click', function () {
        /* Open the first period that is still free on that day. */
        var free = null;
        for (var i = 0; i < periods.length; i++) {
          var e = ttEntryFor(day, periods[i].id, week);
          if (!e || !e.subjectId) { free = periods[i]; break; }
        }
        Views.ttCellDialog(day, free || periods[0], week);
      });
      dayCard.appendChild(add);
      wrap.appendChild(dayCard);
    })(d); }
    return wrap;
  }

  Views.ttGrid = function (week, viewedDay, previewActive) {
    var s = global.Store.settings();
    viewedDay = viewedDay || U.today();
    var periods = global.Store.all('periods').slice().sort(function (a, b) { return a.index - b.index; });
    var dayCount = s.showWeekends ? 7 : 5;
    var todayIdx = U.weekStartKey(viewedDay, true) === U.weekStartKey(U.today(), true) ? U.mondayIndex(U.today()) : -1;
    var wrap = el('div', 'ttwrap');
    var table = el('table', 'tt');

    var thead = el('thead');
    var hr = el('tr');
    hr.appendChild(el('th', 'tt__corner', ''));
    for (var d = 0; d < dayCount; d++) {
      var colLabel = (previewActive && d === 0) ? T('tt_mon_next_week') : T(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'][d]);
      hr.appendChild(el('th', d === todayIdx ? 'tt__today' : '', colLabel));
    }
    thead.appendChild(hr);
    table.appendChild(thead);

    var tbody = el('tbody');
    periods.forEach(function (p) {
      var tr = el('tr');
      var td0 = el('td', 'tt__period');
      td0.appendChild(el('div', 'tt__pindex', T('period') + ' ' + p.index + T('period_after')));
      var tm = el('div', 'tt__ptime');
      tm.appendChild(el('span', '', p.start || ''));
      tm.appendChild(el('span', '', p.end || ''));
      td0.appendChild(tm);
      tr.appendChild(td0);

      for (var d2 = 0; d2 < dayCount; d2++) {
        var td = el('td', 'tt__cell');
        var entry = ttEntryFor(d2, p.id, week);
        if (entry && entry.subjectId) {
          var sub = el('span', 'tt__subject');
          td.style.setProperty('--lesson-color', global.Store.subjectColor(entry.subjectId));
          sub.appendChild(el('span', 'tt__name', global.Store.subjectName(entry.subjectId)));
          var extra = [entry.room || (global.Store.subjectById(entry.subjectId) || {}).room, entry.teacher].filter(Boolean).join(SEP(' \u00b7 '));
          if (extra) sub.appendChild(el('small', '', extra));
          td.appendChild(sub);
        } else {
          td.appendChild(el('span', 'tt__empty', '+'));
        }
        (function (day, period) {
          td.addEventListener('click', function () { Views.ttCellDialog(day, period, week); });
        })(d2, p);
        pressable(td, T(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'][d2]) + SEP(' \u00b7 ') + T('period') + ' ' + p.index + T('period_after') +
          (entry && entry.subjectId ? SEP(' \u00b7 ') + global.Store.subjectName(entry.subjectId) : ''));
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    wrap.appendChild(table);
    return wrap;
  };

  Views.ttCellDialog = function (day, period, week) {
    var s = global.Store.settings();
    var zh = global.I18N.getLang() === 'zh';
    var effWeek = (s.rotation || global.Store.hasRotationWeeks()) ? (week || 'A') : 'all';
    var existing = ttEntryFor(day, period.id, effWeek);

    var form = el('div', 'formgrid');
    var subjects = global.Store.activeSubjects();
    var fSub = global.UI.field({
      label: T('subject'), name: 'subjectId', type: 'select',
      value: existing ? existing.subjectId : '',
      options: [{ value: '', label: G('\u2014 ' + T('cal_free') + ' \u2014', T('cal_free')) }].concat(
        subjects.map(function (x) { return { value: x.id, label: global.Store.subjectName(x.id) }; }))
    });
    var subject = existing && global.Store.subjectById(existing.subjectId);
    var fRoom = global.UI.field({ label: T('subject_room'), name: 'room', value: (subject && subject.room) || (existing && existing.room) || '' });
    var fTeach = global.UI.field({ label: T('subject_teacher'), name: 'teacher', value: (subject && subject.teacher) || (existing && existing.teacher) || '' });

    /* Per-lesson Odd / Even / Every-week picker (Notebook #4) */
    var weekWrap = el('div', 'field field--wide');
    weekWrap.appendChild(el('span', 'field__label', zh ? '上课周次 (单周 O / 双周 E / 每周)' : 'Schedule week (All / Odd O / Even E)'));
    var weekSeg = el('div', 'segmented segmented--chips');
    var chosenWeek = existing ? String(existing.week || 'all') : (effWeek === 'A' || effWeek === 'B' ? effWeek : 'all');
    if (chosenWeek.toLowerCase() === 'all') chosenWeek = 'all';
    [
      ['all', zh ? '每周 (All)' : 'Every week'],
      ['A', zh ? '仅单周 (O / A)' : 'Odd only (O / A)'],
      ['B', zh ? '仅双周 (E / B)' : 'Even only (E / B)']
    ].forEach(function (pair) {
      var wb = el('button', chosenWeek === pair[0] ? 'is-active' : '', pair[1]);
      wb.type = 'button';
      wb.addEventListener('click', function () {
        chosenWeek = pair[0];
        Array.prototype.forEach.call(weekSeg.children, function (x) { x.classList.remove('is-active'); });
        wb.classList.add('is-active');
      });
      weekSeg.appendChild(wb);
    });
    weekWrap.appendChild(weekSeg);

    /* Custom subject color picker matching school folders (Notebook #3) */
    var colorWrap = el('div', 'field field--wide');
    colorWrap.appendChild(el('span', 'field__label', zh ? '科目颜色（可匹配文件夹颜色，全应用同步）' : 'Subject color (match your folders — syncs everywhere)'));
    var colorRow = el('div', 'tt-colors');
    var FOLDER_COLORS = ['#ef4444', '#f97316', '#f59e0b', '#eab308', '#22c55e', '#10b981', '#06b6d4', '#3b82f6', '#2447f0', '#6366f1', '#8b5cf6', '#ec4899', '#64748b'];
    var chosenColor = (subject && subject.color) || '';
    var hexInput = document.createElement('input');
    hexInput.type = 'color';
    hexInput.className = 'tt-color-native';
    hexInput.value = /^#[0-9a-f]{6}$/i.test(chosenColor) ? chosenColor : '#2447f0';
    hexInput.title = zh ? '自定义颜色' : 'Custom color';
    function paintSwatches() {
      Array.prototype.forEach.call(colorRow.querySelectorAll('.tt-swatch'), function (sw) {
        sw.classList.toggle('is-active', sw.dataset.hex.toLowerCase() === String(chosenColor || '').toLowerCase());
      });
      if (/^#[0-9a-f]{6}$/i.test(chosenColor)) hexInput.value = chosenColor;
    }
    FOLDER_COLORS.forEach(function (hex) {
      var sw = el('button', 'tt-swatch');
      sw.type = 'button';
      sw.dataset.hex = hex;
      sw.style.background = hex;
      sw.setAttribute('aria-label', hex);
      sw.addEventListener('click', function () { chosenColor = hex; paintSwatches(); });
      colorRow.appendChild(sw);
    });
    hexInput.addEventListener('input', function () { chosenColor = hexInput.value; paintSwatches(); });
    colorRow.appendChild(hexInput);
    colorWrap.appendChild(colorRow);
    paintSwatches();

    fSub._input.addEventListener('change', function () {
      var selected = global.Store.subjectById(fSub._input.value) || {};
      fRoom._input.value = selected.room || '';
      fTeach._input.value = selected.teacher || '';
      chosenColor = selected.color || '#2447f0';
      paintSwatches();
    });
    var fNote = global.UI.field({ label: T('note'), name: 'note', value: existing ? existing.note : '', wide: true });
    form.appendChild(fSub);
    form.appendChild(weekWrap);
    form.appendChild(colorWrap);
    form.appendChild(global.UI.row([fRoom, fTeach]));
    form.appendChild(fNote);

    /* Freeing a slot in one alternating week must leave the other week's
       lesson alone. A shared every-week row gets a free override for this
       week (lessonsFor lets the week-specific row win); a week row that sits
       over a shared row is blanked rather than removed, which would bring
       the shared lesson back. Only a plain row is removed. */
    function freeCell() {
      if (!existing) return;
      var exWeek = String(existing.week || 'all').toUpperCase();
      if (effWeek !== 'all' && exWeek === 'ALL') {
        global.Store.add('timetable', { day: day, periodId: period.id, week: effWeek, subjectId: '', room: '', teacher: '', note: '' });
        return;
      }
      var sharedBelow = effWeek !== 'all' && global.Store.all('timetable').some(function (e) {
        return e.day === day && e.periodId === period.id && String(e.week || 'all').toUpperCase() === 'ALL';
      });
      if (sharedBelow) global.Store.patch('timetable', existing.id, { subjectId: '', room: '', teacher: '', note: '' });
      else global.Store.remove('timetable', existing.id);
    }

    function confirmRemoval() {
      var all = global.Store.all('timetable').filter(function (row) { return row.subjectId === existing.subjectId; });
      var name = global.Store.subjectName(existing.subjectId);
      var zh = global.I18N.getLang() === 'zh';
      var body = el('p', 'dlg__text', zh ? '从课表中移除「' + name + '」的这节课或全部 ' + all.length + ' 节课？科目、作业和笔记将保留。' :
        'Remove this lesson or all ' + all.length + ' timetable entries for ' + name + '? The subject, homework and notes will be kept.');
      global.UI.dialog({ title: zh ? '确认移除课程' : 'Confirm lesson removal', body: body, actions: [
        { label: T('cancel') },
        { label: zh ? '仅移除此课时' : 'Remove this lesson', value: 'one' },
        { label: zh ? '移除本科目全部课时' : 'Remove all lessons for this subject', value: 'all', kind: 'danger' }
      ] }).then(function (choice) {
        if (choice === 'one') freeCell();
        else if (choice === 'all') all.forEach(function (row) { global.Store.remove('timetable', row.id); });
        else return;
        global.App.refresh();
      });
    }
    var acts = [{ label: T('cancel') }];
    if (existing && existing.subjectId) acts.push({ label: T('clear_cell'), kind: 'ghost', onClick: function () {
      confirmRemoval();
      return true;
    } });
    acts.push({
      label: T('save'), primary: true, onClick: function () {
        var v = global.UI.readFields(form);
        if (!v.subjectId) {
          if (existing && existing.subjectId) confirmRemoval();
          return true;
        }
        var targetWeek = chosenWeek || effWeek;
        if (targetWeek === 'A' || targetWeek === 'B') {
          if (!global.Store.settings().rotation) global.Store.setSettings({ rotation: true });
        }
        var shared = existing && String(existing.week || 'all').toUpperCase() === 'ALL' && targetWeek !== 'all';
        var sameWeek = existing && String(existing.week || 'all').toLowerCase() === String(targetWeek).toLowerCase();
        var metadataOnly = existing && sameWeek && existing.subjectId === v.subjectId && (existing.note || '') === (v.note || '');
        if (!metadataOnly) {
          var changes = { subjectId: v.subjectId, room: v.room, teacher: v.teacher, note: v.note, week: targetWeek };
          if (existing && !shared) global.Store.patch('timetable', existing.id, changes);
          else global.Store.add('timetable', Object.assign(changes, { day: day, periodId: period.id }));
        }
        if (chosenColor && /^#[0-9a-f]{6}$/i.test(chosenColor)) {
          global.Store.patch('subjects', v.subjectId, { color: chosenColor });
        }
        global.Store.applyLessonInfo(v.subjectId, { teacher: v.teacher, room: v.room }, 'all');
        global.App.refresh();
        return true;
      }
    });

    global.UI.dialog({
      title: T(['day_mon', 'day_tue', 'day_wed', 'day_thu', 'day_fri', 'day_sat', 'day_sun'][day]) + SEP(' \u00b7 ') + T('period') + ' ' + period.index + T('period_after'),
      body: form, actions: acts
    });
  };

  Views.ttPeriodDialog = function () {
    var zh = global.I18N.getLang() === 'zh';
    var form = el('div', 'formgrid');
    var fStart = global.UI.field({ label: T('cal_start'), name: 'start', type: 'text', value: '16:00', placeholder: '16:00 / 16-00' });
    var fEnd = global.UI.field({ label: T('cal_end'), name: 'end', type: 'text', value: '17:00', placeholder: '17:00 / 17-00' });
    if (fStart._input) fStart._input.setAttribute('inputmode', 'numeric');
    if (fEnd._input) fEnd._input.setAttribute('inputmode', 'numeric');
    form.appendChild(global.UI.row([fStart, fEnd]));
    form.appendChild(el('p', 'field__hint', zh ? '支持输入 16:00、16-00、16.00 或 1600 等常见时间格式。' : 'Supports 16:00, 16-00, 16.00 or 1600 formats.'));
    global.UI.dialog({
      title: T('add_period'),
      body: form, size: 'sm',
      actions: [
        { label: T('cancel') },
        {
          label: T('save'), primary: true, onClick: function () {
            var v = global.UI.readFields(form);
            var ns = U.normalizeTime ? U.normalizeTime(v.start) : v.start;
            var ne = U.normalizeTime ? U.normalizeTime(v.end) : v.end;
            var span = periodSpan(ns, ne);
            if (span === null) { global.UI.toast(T('period_time_bad'), 'error'); return false; }
            var maxIdx = 0;
            global.Store.all('periods').forEach(function (p) { if (p.index > maxIdx) maxIdx = p.index; });
            var clash = overlapWith(null, ns, ne);
            if (clash) global.UI.toast(T('period_time_overlap', { n: clash.index }), 'warn');
            global.Store.add('periods', { index: maxIdx + 1, start: ns, end: ne, label: '', credits: creditsForSpan(span) });
            global.App.refresh();
            return true;
          }
        }
      ]
    });
  };

  /* 每周课时 — the weekly load per subject, measured in 课时.
     1 课时 = 40 minutes: a double period is 2, a 60-minute block is 1.5.
     With an A/B rotation a subject that meets in both weeks meets every
     week, so the two-week cycle is divided by two. Counting both weeks raw
     is what made every number come out roughly double. Lessons whose period
     times are missing are flagged, never silently counted as a period. */
  /* How many 课时 a lesson is worth. The period carries this: 1 for a normal
     period, 1.5 for the long blocks (periods 1 and 5). Only when a period has
     no credit — an old record, an imported one — does it fall back to the
     clock, rounded to the nearest half so the chart can never print 1.1. */
  function periodCreditsOf(lesson, periods) {
    var p = null;
    for (var i = 0; i < periods.length; i++) if (periods[i].id === lesson.periodId) { p = periods[i]; break; }
    if (p && typeof p.credits === 'number' && p.credits > 0) return p.credits;
    var m = periodMinutes(lesson, periods);
    if (m === null) return null;
    return creditsForSpan(m);
  }

  function periodMinutes(lesson, periods) {
    var p = null;
    for (var i = 0; i < periods.length; i++) if (periods[i].id === lesson.periodId) { p = periods[i]; break; }
    /* The PERIOD is the source of truth, not the lesson. An imported lesson
       carries whatever times the PDF happened to print, and those inflated the
       total — four lessons were being counted as 5.4 课时. The period length is
       what the timetable actually shows, so it wins. */
    var start = (p && p.start) || lesson.start || '';
    var end = (p && p.end) || lesson.end || '';
    var toMin = function (t) {
      var m = /^(\d{1,2}):(\d{2})$/.exec(String(t || '').trim());
      return m ? (Number(m[1]) * 60 + Number(m[2])) : null;
    };
    var a = toMin(start), z = toMin(end);
    if (a === null || z === null || z <= a) return null;
    return z - a;
  }
  function ttHoursCard(week) {
    var s = global.Store.settings();
    var dayCount = s.showWeekends ? 7 : 5;
    var periods = global.Store.all('periods');
    /* Counted on the user's CURRENT timetable — the newest set of rows.
       Duplicates left behind by older builds are repaired at boot, so what
       is counted here is exactly what the timetable shows. */
    var rowsNow = global.Store.all('timetable');
    /* Count exactly what the selected automatic week displays. */
    var weekType = week || global.Store.weekFor(global.U.today());
    var mins = {}, lessons = {}, unknown = {};
    rowsNow.forEach(function (e) {
      if (e.day >= dayCount || !e.subjectId) return;
      var w = String(e.week || 'all').toUpperCase();
      if (w === 'ALL' && weekType !== 'all') {
        var exact = rowsNow.some(function (o) {
          return o.day === e.day && o.periodId === e.periodId && String(o.week || 'all').toUpperCase() === weekType;
        });
        if (exact) return;
      } else if (w !== 'ALL' && weekType !== 'all' && w !== weekType) return;
      mins[e.subjectId] = mins[e.subjectId] || 0;
      lessons[e.subjectId] = lessons[e.subjectId] || 0;
      unknown[e.subjectId] = unknown[e.subjectId] || 0;
      lessons[e.subjectId] += 1;
      var cr = periodCreditsOf(e, periods);
      if (cr === null) { unknown[e.subjectId] += 1; return; }
      mins[e.subjectId] += cr;
    });
    var rows = Object.keys(lessons).map(function (id) {
      /* Real clock hours: total minutes ÷ 60. This used to divide by 40 — the
       length of one 课时 — and then label the result "hours", which is why the
       chart showed impossible figures like "7 lessons · 7.1 hours". */
      /* 1 课时 = 40 minutes, which is the unit this chart has always meant.
         A 45-minute lesson is 1.1 课时, a 60-minute block is 1.5. No /2 here:
         the week filter above already scoped the count to one week. */
      /* mins[] now holds 课时, already in half steps. */
      return { id: id, hours: Math.round((mins[id] || 0) * 2) / 2, n: lessons[id], unknown: unknown[id] || 0 };
    }).sort(function (x, y) {
      return y.hours - x.hours || y.n - x.n || global.Store.subjectName(x.id).localeCompare(global.Store.subjectName(y.id));
    });

    var c = card(T('tt_hours'), 'chart');
    var b = el('div', 'card__body');
    if (!rows.length) {
      b.appendChild(global.UI.empty(T('tt_none')));
      c.appendChild(b);
      return c;
    }
    var max = rows[0].hours || 1;
    rows.forEach(function (r) {
      var row = el('div', 'ttbar');
      var dot = el('span', 'ttbar__dot');
      dot.style.background = global.Store.subjectColor(r.id);
      row.appendChild(dot);
      row.appendChild(el('span', 'ttbar__name', global.Store.subjectName(r.id)));
      var track = el('div', 'ttbar__track');
      var fill = el('div', 'ttbar__fill');
      fill.style.width = Math.max(6, Math.round(r.hours / max * 100)) + '%';
      fill.style.background = global.Store.subjectColor(r.id);
      track.appendChild(fill);
      row.appendChild(track);
      var n = el('span', 'ttbar__n');
      n.appendChild(el('span', 'ttbar__count', String(r.n)));
      n.appendChild(el('span', 'ttbar__unit', ' ' + T(r.n === 1 ? 'tt_hours_lesson' : 'tt_hours_lessons') + SEP(' · ')));
      n.appendChild(el('b', 'ttbar__hours', global.U.round(r.hours, 1).toFixed(1)));
      n.appendChild(el('span', 'ttbar__unit', ' ' + T('tt_hours_unit')));
      row.appendChild(n);
      if (r.unknown) {
        var warn = el('span', 'ttbar__warn', String(r.unknown));
        warn.title = T('tt_hours_unknown');
        row.appendChild(warn);
      }
      b.appendChild(row);
    });
    /* A total, so the per-subject figures can be checked against the timetable
       instead of being taken on trust. */
    var sumLessons = 0, sumHours = 0;
    rows.forEach(function (r) { sumLessons += r.n; sumHours += r.hours; });
    if (rows.length) {
      var tot = el('div', 'ttbar');
      tot.style.borderTop = '1px solid var(--hairline)';
      tot.style.marginTop = '6px';
      tot.style.paddingTop = '8px';
      tot.appendChild(el('span', 'ttbar__dot'));
      tot.appendChild(el('span', 'ttbar__name', global.I18N.getLang() === 'zh' ? '合计' : 'Total'));
      tot.appendChild(el('span', ''));
      var tn = el('span', 'ttbar__n');
      tn.appendChild(el('span', 'ttbar__count', String(sumLessons)));
      tn.appendChild(el('span', 'ttbar__unit', ' ' + T('tt_hours_lessons') + SEP(' · ')));
      tn.appendChild(el('b', 'ttbar__hours', global.U.round(sumHours, 1).toFixed(1)));
      tn.appendChild(el('span', 'ttbar__unit', ' ' + T('tt_hours_unit')));
      tot.appendChild(tn);
      b.appendChild(tot);
    }

    b.appendChild(el('p', 'tthours__note', T('tt_hours_note')));
    c.appendChild(b);
    return c;
  }

  function ttPeriodsCard() {
    var c = card(T('period_times'), 'clock');
    var b = el('div', 'card__body');
    var list = el('div', 'kv');
    global.Store.all('periods').sort(function (a, x) { return a.index - x.index; }).forEach(function (p) {
      var r = el('div', 'kv__row');
      r.appendChild(el('span', 'kv__k', T('period') + ' ' + p.index + T('period_after')));
      var mid = el('div', 'hstack hstack--nowrap');
      mid.style.marginLeft = 'auto';
      ['start', 'end'].forEach(function (k) {
        var inp = document.createElement('input');
        inp.type = 'text';
        inp.setAttribute('inputmode', 'numeric');
        inp.className = 'input tt-time-inp';
        inp.value = p[k] || '';
        inp.placeholder = '16:00';
        inp.setAttribute('aria-label', T('period') + ' ' + p.index + T('period_after') + ' ' + T(k === 'start' ? 'cal_start' : 'cal_end'));
        inp.addEventListener('change', function () {
          var norm = U.normalizeTime ? U.normalizeTime(inp.value) : inp.value;
          var next = { start: p.start, end: p.end };
          next[k] = norm;
          var span = periodSpan(next.start, next.end);
          /* An emptied box or an end before the start is put back, not saved. */
          if (!norm || span === null) { inp.value = p[k] || ''; global.UI.toast(T('period_time_bad'), 'error'); return; }
          inp.value = norm;
          var clash = overlapWith(p.id, next.start, next.end);
          if (clash) global.UI.toast(T('period_time_overlap', { n: clash.index }), 'warn');
          var patch = { credits: creditsForSpan(span) };
          patch[k] = norm;
          global.Store.patch('periods', p.id, patch);
          global.App.refresh();
        });
        mid.appendChild(inp);
      });
      var del = el('button', 'iconbtn');
      del.type = 'button';
      del.setAttribute('aria-label', T('delete'));
      del.appendChild(global.UI.icon('trash', 15));
      del.addEventListener('click', function () {
        global.UI.confirm({ message: T('delete') + '?', danger: true }).then(function (ok) {
          if (!ok) return;
          global.Store.remove('periods', p.id);
          global.Store.all('timetable').filter(function (e) { return e.periodId === p.id; })
            .forEach(function (e) { global.Store.remove('timetable', e.id); });
          global.App.refresh();
        });
      });
      mid.appendChild(del);
      r.appendChild(mid);
      list.appendChild(r);
    });
    b.appendChild(list);
    c.appendChild(b);
    return c;
  }

  /* ================================================================== */
  /* HOMEWORK & SYNCED TO-DO                                             */
  /* ================================================================== */
  /* Notes per subject, counted once per render instead of once per row.
     Folio notes win; the older notes collection counts when a subject has
     no Folio notes yet. */
  function subjectNoteCounts() {
    var folio = {}, legacy = {};
    global.Store.all('folio_note').forEach(function (n) {
      if (!n || n._del || !n.subjectId) return;
      var sid = String(n.subjectId).indexOf('ps_') === 0 ? String(n.subjectId).slice(3) : n.subjectId;
      folio[sid] = (folio[sid] || 0) + 1;
    });
    global.Store.all('notes').forEach(function (n) {
      if (!n || n._del || !n.subjectId) return;
      legacy[n.subjectId] = (legacy[n.subjectId] || 0) + 1;
    });
    return function (subjectId) { return subjectId ? (folio[subjectId] || legacy[subjectId] || 0) : 0; };
  }

  /* A to-do's due day as shown, or '' when it is missing or not a real date
     (an old or synced record), so U.relativeDay never sees garbage. */
  function todoDue(t) { return global.Forms.todoDay(t.dueDate); }

  function todoTitleNode(cls, t) {
    var n = el('div', cls);
    if (t.pinned) {
      var star = global.UI.icon('star', 12);
      star.setAttribute('aria-hidden', 'true');
      n.appendChild(star);
      n.appendChild(document.createTextNode(' '));
    }
    n.appendChild(document.createTextNode(String(t.title || '')));
    return n;
  }

  function todoQuickKey(e) {
    return e.key === 'Enter' && !e.isComposing && e.keyCode !== 229;
  }

  function sortTodos(list) {
    var priRank = { high: 0, normal: 1, low: 2 };
    return list.slice().sort(function (a, b) {
      if (!!a.done !== !!b.done) return a.done ? 1 : -1;
      if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1;
      var da = a.dueDate || '9999-99-99', db = b.dueDate || '9999-99-99';
      if (da !== db) return da < db ? -1 : 1;
      var pa = priRank[a.priority] !== undefined ? priRank[a.priority] : 1;
      var pb = priRank[b.priority] !== undefined ? priRank[b.priority] : 1;
      if (pa !== pb) return pa - pb;
      return (b._rev || 0) - (a._rev || 0);
    });
  }

  Views.quickTodoCard = function () {
    var openAll = el('button', 'btn btn--sm btn--ghost');
    openAll.type = 'button';
    openAll.textContent = T('todo_view_all');
    openAll.addEventListener('click', function () {
      global.App.go('homework', 'todo');
    });
    var c = card(T('todo_title'), 'check', [openAll]);
    c.classList.add('todo-quick');
    var b = el('div', 'card__body');

    var qform = el('div', 'todo-quick__form');
    var inp = document.createElement('input');
    inp.type = 'text';
    inp.className = 'input';
    inp.placeholder = T('todo_quick_placeholder');
    inp.setAttribute('aria-label', T('todo_add'));
    inp.setAttribute('enterkeyhint', 'done');
    inp.maxLength = global.Forms.TODO_TITLE_MAX;
    /* An empty field opens the full form. The field is cleared before the
       add, so a second Return cannot add the same to-do twice. */
    function submitQuick() {
      var v = inp.value.trim();
      if (!v) { global.Forms.todo(null, { dueDate: U.today() }); return; }
      inp.value = '';
      global.Forms.addTodo({ title: v, dueDate: U.today() });
    }
    inp.addEventListener('keydown', function (e) { if (todoQuickKey(e)) { e.preventDefault(); submitQuick(); } });
    var addBtn = el('button', 'btn btn--sm btn--primary');
    addBtn.type = 'button';
    addBtn.setAttribute('aria-label', T('todo_add'));
    addBtn.appendChild(global.UI.icon('plus', 15));
    addBtn.addEventListener('click', submitQuick);
    qform.appendChild(inp);
    qform.appendChild(addBtn);
    b.appendChild(qform);

    var openList = sortTodos(global.Store.all('todos').filter(function (t) { return !t.done; })).slice(0, 5);
    if (!openList.length) {
      b.appendChild(el('div', 'todo-quick__empty', T('todo_empty')));
    } else {
      var list = el('div', 'todo-quick__list');
      var today = U.today();
      openList.forEach(function (t) {
        var row = el('div', 'todo-quick__row');
        var chk = el('button', 'todo-check');
        chk.type = 'button';
        chk.setAttribute('aria-label', T('done'));
        chk.addEventListener('click', function (ev) { ev.stopPropagation(); global.Forms.toggleTodo(t); });
        row.appendChild(chk);
        var main = el('div', 'todo-item__body');
        main.appendChild(todoTitleNode('todo-item__title', t));
        var meta = el('div', 'todo-item__meta');
        if (t.subjectId) {
          var sc = el('span', 'todo-subjchip');
          var dot = el('span', 'todo-subjchip__dot');
          dot.style.background = global.Store.subjectColor(t.subjectId);
          sc.appendChild(dot);
          sc.appendChild(document.createTextNode(global.Store.subjectName(t.subjectId)));
          meta.appendChild(sc);
        }
        if (t.priority === 'high') meta.appendChild(el('span', 'todo-pri todo-pri--high', T('todo_high')));
        var due = todoDue(t);
        if (due) {
          meta.appendChild(el('span', 'todo-due' + (due < today ? ' todo-due--over' : (due === today ? ' todo-due--today' : '')),
            U.relativeDay(due, global.Store.settings().lang)));
        }
        if (meta.childNodes.length) main.appendChild(meta);
        row.appendChild(main);
        row.addEventListener('click', function () { global.Forms.todo(t); });
        pressable(row, t.title);
        list.appendChild(row);
      });
      b.appendChild(list);
    }
    c.appendChild(b);
    return c;
  };

  Views.todoWorkspace = function (ctx) {
    var frag = document.createDocumentFragment();
    var lang = global.Store.settings().lang;
    var today = U.today();
    /* Keep the composer's relative day ('today', 'tomorrow', '') and resolve
       it dynamically at submit time so a tab left open past midnight stays accurate. */
    var tf = ctx.todoFilter = ctx.todoFilter || { status: 'open', subject: '', draftTitle: '', draftSubject: '', draftWhen: 'today', draftPri: 'normal' };
    function draftDue() {
      var td = U.today();
      return tf.draftWhen === 'today' ? td : tf.draftWhen === 'tomorrow' ? U.addDays(td, 1) : '';
    }
    var stats = global.Store.todoStats();
    var todayTotal = (stats.dueToday || 0) + (stats.overdue || 0);
    var active = {};
    global.Store.activeSubjects().forEach(function (s) { active[s.id] = 1; });
    if (tf.subject && !active[tf.subject]) tf.subject = '';
    if (tf.draftSubject && !active[tf.draftSubject]) tf.draftSubject = '';

    /* Desktop 1x4 summary tiles (hidden on mobile in favour of live filter pill counts) */
    var tiles = el('div', 'grid4 hw-summary todo-summary');
    function tile(label, value, cls) {
      var t = el('div', 'tile' + (cls ? ' ' + cls : ''));
      t.appendChild(el('div', 'tile__label', label));
      t.appendChild(el('div', 'tile__value', String(value)));
      return t;
    }
    tiles.appendChild(tile(T('todo_open'), stats.open));
    tiles.appendChild(tile(T('todo_today'), todayTotal, todayTotal ? 'tile--warn' : ''));
    tiles.appendChild(tile(T('todo_priority'), stats.high, stats.high ? 'tile--danger' : ''));
    tiles.appendChild(tile(T('todo_done'), stats.done, stats.done ? 'tile--ok' : ''));
    frag.appendChild(tiles);

    /* Zero-flicker Quick-Add Composer: toggles update in place without rebuilding DOM */
    var compCard = card(null, null);
    compCard.classList.add('todo-compose');
    var cb = el('div', 'card__body card__body--tight');

    var cMain = el('div', 'todo-compose__main');
    var cInp = document.createElement('input');
    cInp.type = 'text';
    cInp.className = 'input';
    cInp.placeholder = T('todo_quick_placeholder');
    cInp.setAttribute('aria-label', T('todo_add'));
    cInp.setAttribute('enterkeyhint', 'done');
    cInp.maxLength = global.Forms.TODO_TITLE_MAX;
    cInp.value = tf.draftTitle || '';
    cInp.addEventListener('input', function () {
      tf.draftTitle = cInp.value;
      cMain.classList.remove('is-nudge');
    });

    function submitComposer() {
      var raw = cInp.value.trim();
      if (!raw) {
        cMain.classList.remove('is-nudge');
        void cMain.offsetWidth;
        cMain.classList.add('is-nudge');
        cInp.focus();
        global.UI.toast(T('todo_quick_placeholder'), 'warn');
        return;
      }
      var parsed = global.Forms.parseQuickLine ? global.Forms.parseQuickLine(raw) : null;
      cInp.value = '';
      tf.draftTitle = '';
      global.Forms.addTodo({
        title: (parsed && parsed.title) ? parsed.title : raw,
        priority: (parsed && parsed.priority) ? parsed.priority : tf.draftPri,
        dueDate: (parsed && parsed.dueDate) ? parsed.dueDate : draftDue(),
        subjectId: (parsed && parsed.subjectId) ? parsed.subjectId : (tf.draftSubject || '')
      });
    }
    cInp.addEventListener('keydown', function (e) { if (todoQuickKey(e)) { e.preventDefault(); submitComposer(); } });

    var cAdd = el('button', 'btn btn--sm btn--primary');
    cAdd.type = 'button';
    cAdd.appendChild(global.UI.icon('plus', 15));
    cAdd.appendChild(document.createTextNode(T('todo_add')));
    cAdd.addEventListener('click', submitComposer);

    var cDet = el('button', 'btn btn--sm btn--ghost todo-compose__details');
    cDet.type = 'button';
    cDet.title = T('todo_new');
    cDet.setAttribute('aria-label', T('todo_new'));
    cDet.appendChild(global.UI.icon('edit', 14));
    cDet.appendChild(el('span', 'btn__label', lang === 'zh' ? '详细' : 'Details'));
    cDet.addEventListener('click', function () {
      global.Forms.todo(null, {
        title: cInp.value.trim(),
        subjectId: tf.draftSubject || '',
        dueDate: draftDue(),
        priority: tf.draftPri || 'normal'
      });
    });

    cMain.appendChild(cInp);
    cMain.appendChild(cAdd);
    cMain.appendChild(cDet);
    cb.appendChild(cMain);

    var cCtrl = el('div', 'todo-compose__controls');
    var dueOpts = [['today', T('todo_today')], ['tomorrow', T('todo_tomorrow')], ['', T('todo_someday')]];
    var dueGrp = el('div', 'btn-group');
    dueGrp.setAttribute('role', 'group');
    dueGrp.setAttribute('aria-label', T('hw_due'));
    dueOpts.forEach(function (pair) {
      var db = el('button', tf.draftWhen === pair[0] ? 'is-active' : '', pair[1]);
      db.type = 'button';
      db.setAttribute('aria-pressed', tf.draftWhen === pair[0] ? 'true' : 'false');
      db.addEventListener('click', function () {
        tf.draftWhen = pair[0];
        Array.prototype.forEach.call(dueGrp.children, function (btn) {
          var on = btn === db;
          btn.classList.toggle('is-active', on);
          btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
      });
      dueGrp.appendChild(db);
    });
    cCtrl.appendChild(dueGrp);

    var priOpts = [['low', T('todo_low')], ['normal', T('todo_normal')], ['high', T('todo_high')]];
    var priGrp = el('div', 'btn-group todo-compose__pri');
    priGrp.setAttribute('role', 'group');
    priGrp.setAttribute('aria-label', T('todo_priority'));
    priOpts.forEach(function (pair) {
      var pb = el('button', (tf.draftPri || 'normal') === pair[0] ? 'is-active' : '', pair[1]);
      pb.type = 'button';
      pb.setAttribute('aria-pressed', (tf.draftPri || 'normal') === pair[0] ? 'true' : 'false');
      pb.addEventListener('click', function () {
        tf.draftPri = pair[0];
        Array.prototype.forEach.call(priGrp.children, function (btn) {
          var on = btn === pb;
          btn.classList.toggle('is-active', on);
          btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
      });
      priGrp.appendChild(pb);
    });
    cCtrl.appendChild(priGrp);
    cb.appendChild(cCtrl);

    /* Single clean subject pill picker: today's lessons first, updates in-place */
    var seenSub = {};
    var quickSubs = [];
    global.Store.lessonsFor(today).forEach(function (l) {
      if (l && active[l.subjectId] && !seenSub[l.subjectId]) { seenSub[l.subjectId] = 1; quickSubs.push(l.subjectId); }
    });
    global.Store.activeSubjects().forEach(function (s) {
      if (!seenSub[s.id]) { seenSub[s.id] = 1; quickSubs.push(s.id); }
    });
    if (quickSubs.length) {
      var sbar = el('div', 'todo-subjbar');
      var noneChip = el('button', 'todo-subjchip' + (!tf.draftSubject ? ' is-active' : ''));
      noneChip.type = 'button';
      noneChip.textContent = T('unassigned');
      noneChip.setAttribute('aria-pressed', !tf.draftSubject ? 'true' : 'false');
      noneChip.addEventListener('click', function () {
        tf.draftSubject = '';
        Array.prototype.forEach.call(sbar.children, function (ch) {
          var on = ch === noneChip;
          ch.classList.toggle('is-active', on);
          ch.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
      });
      sbar.appendChild(noneChip);
      quickSubs.forEach(function (sid) {
        var chip = el('button', 'todo-subjchip' + (tf.draftSubject === sid ? ' is-active' : ''));
        chip.type = 'button';
        chip.setAttribute('aria-pressed', tf.draftSubject === sid ? 'true' : 'false');
        var dot = el('span', 'todo-subjchip__dot');
        dot.style.background = global.Store.subjectColor(sid);
        chip.appendChild(dot);
        chip.appendChild(document.createTextNode(global.Store.subjectName(sid)));
        chip.addEventListener('click', function () {
          tf.draftSubject = tf.draftSubject === sid ? '' : sid;
          Array.prototype.forEach.call(sbar.children, function (ch) {
            var on = tf.draftSubject ? (ch === chip) : (ch === noneChip);
            ch.classList.toggle('is-active', on);
            ch.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
        });
        sbar.appendChild(chip);
      });
      cb.appendChild(sbar);
    }
    compCard.appendChild(cb);
    frag.appendChild(compCard);

    /* Filter bar with live counts inside pills */
    var fc = card(null, null);
    fc.classList.add('hw-filters');
    var fb = el('div', 'card__body card__body--tight');
    var row = el('div', 'hstack hw-filter__primary');
    var seg = el('div', 'btn-group');
    [
      ['open', 'todo_open', stats.open],
      ['today', 'todo_today', todayTotal],
      ['high', 'todo_priority', stats.high],
      ['done', 'todo_done', stats.done]
    ].forEach(function (o) {
      var b2 = el('button', tf.status === o[0] ? 'is-active' : '');
      b2.type = 'button';
      b2.appendChild(document.createTextNode(T(o[1]) + ' '));
      b2.appendChild(el('span', 'todo-tabcount', '(' + o[2] + ')'));
      b2.addEventListener('click', function () { tf.status = o[0]; global.App.refresh(); });
      seg.appendChild(b2);
    });
    row.appendChild(seg);

    var fSubj = document.createElement('select');
    fSubj.className = 'input';
    fSubj.style.maxWidth = '180px';
    fSubj.setAttribute('aria-label', T('subject'));
    fSubj.appendChild(new Option(G('— ' + T('subject') + ' —', T('gn_all_subjects')), ''));
    global.Store.activeSubjects().forEach(function (x) {
      var o = new Option(global.Store.subjectName(x.id), x.id);
      if (tf.subject === x.id) o.selected = true;
      fSubj.appendChild(o);
    });
    fSubj.addEventListener('change', function () { tf.subject = fSubj.value; global.App.refresh(); });
    row.appendChild(fSubj);

    row.appendChild(el('div', 'spacer'));
    if (stats.done > 0) {
      var clr = el('button', 'btn btn--sm btn--ghost', T('todo_clear_done'));
      clr.type = 'button';
      clr.addEventListener('click', function () {
        var gone = global.Store.all('todos').filter(function (t) { return !!t.done; })
          .map(function (t) { return global.U.deepClone(t); });
        if (!gone.length) return;
        gone.forEach(function (t) { global.Store.remove('todos', t.id); });
        global.App.refresh();
        global.UI.toast(T('toast_deleted'), 'ok', {
          label: T('undo'), undo: true, onClick: function () {
            gone.forEach(function (t) {
              delete t._del;
              if (!global.Store.get('todos', t.id)) global.Store.add('todos', t);
            });
            global.App.refresh();
            global.UI.toast(T('toast_restored'), 'ok');
          }
        });
      });
      row.appendChild(clr);
    }
    fb.appendChild(row);
    fc.appendChild(fb);
    frag.appendChild(fc);

    /* Filtered To-Do List (Today filter includes overdue open To-Dos) */
    var items = sortTodos(global.Store.all('todos').filter(function (t) {
      if (tf.status === 'open' && t.done) return false;
      if (tf.status === 'today') {
        var tdKey = todoDue(t);
        if (t.done || !tdKey || tdKey > today) return false;
      }
      if (tf.status === 'high' && (t.done || t.priority !== 'high')) return false;
      if (tf.status === 'done' && !t.done) return false;
      if (tf.subject && t.subjectId !== tf.subject) return false;
      return true;
    }));

    var listCard = card(null, null);
    listCard.classList.add('todo-list');
    var lb = el('div', 'card__body card__body--flush');
    var noteCount = items.length ? subjectNoteCounts() : null;
    if (!items.length) {
      lb.appendChild(global.UI.empty(T('todo_empty'), T('todo_new'), function () {
        global.Forms.todo(null, { subjectId: tf.subject || tf.draftSubject || '', dueDate: tf.status === 'today' ? U.today() : '' });
      }));
    } else {
      items.forEach(function (t) {
        var rowEl = el('div', 'todo-item' + (t.done ? ' todo-item--done' : '') + (t.priority === 'high' ? ' todo-item--high' : ''));
        var chk = el('button', 'todo-check' + (t.done ? ' is-active' : ''));
        chk.type = 'button';
        chk.setAttribute('aria-pressed', t.done ? 'true' : 'false');
        chk.setAttribute('aria-label', T('done'));
        if (t.done) chk.appendChild(global.UI.icon('check', 13));
        chk.addEventListener('click', function (ev) { ev.stopPropagation(); global.Forms.toggleTodo(t); });
        rowEl.appendChild(chk);

        var body = el('div', 'todo-item__body');
        var head = el('div', 'todo-item__head');
        head.appendChild(todoTitleNode('todo-item__title', t));
        body.appendChild(head);

        if (t.notes) body.appendChild(el('div', 'todo-item__notes', String(t.notes)));

        var meta = el('div', 'todo-item__meta');
        if (t.subjectId) {
          var sc = el('span', 'todo-subjchip');
          var dot = el('span', 'todo-subjchip__dot');
          dot.style.background = global.Store.subjectColor(t.subjectId);
          sc.appendChild(dot);
          var nCount = noteCount(t.subjectId);
          sc.appendChild(document.createTextNode(global.Store.subjectName(t.subjectId) + (nCount ? ' · ' + nCount : '')));
          meta.appendChild(sc);
        }
        if (t.priority === 'high') meta.appendChild(el('span', 'todo-pri todo-pri--high', T('todo_high')));
        else if (t.priority === 'low') meta.appendChild(el('span', 'todo-pri todo-pri--low', T('todo_low')));
        var due = todoDue(t);
        if (due) {
          var isOver = !t.done && due < today;
          var isToday = !t.done && due === today;
          meta.appendChild(el('span', 'todo-due' + (isOver ? ' todo-due--over' : (isToday ? ' todo-due--today' : '')),
            U.relativeDay(due, lang)));
        }
        var steps = Array.isArray(t.subtasks) ? t.subtasks.filter(function (st) { return st && st.text; }) : [];
        if (steps.length) {
          var doneSubs = steps.filter(function (st) { return st.done; }).length;
          meta.appendChild(el('span', 'todo-due', doneSubs + '/' + steps.length));
        }
        if (meta.childNodes.length) body.appendChild(meta);

        if (steps.length) {
          var subsWrap = el('div', 'todo-subs');
          steps.forEach(function (st) {
            var sRow = el('button', 'todo-sub' + (st.done ? ' todo-sub--done' : ''));
            sRow.type = 'button';
            sRow.setAttribute('aria-pressed', st.done ? 'true' : 'false');
            sRow.textContent = (st.done ? '\u2713 ' : '\u25CB ') + String(st.text);
            sRow.addEventListener('click', function (ev) {
              ev.stopPropagation();
              var cur = global.Store.get('todos', t.id);
              if (!cur || !Array.isArray(cur.subtasks)) return;
              var copy = cur.subtasks.map(function (x) { return x === st || (st.id && x && x.id === st.id) ? Object.assign({}, x, { done: !x.done }) : x; });
              global.Store.patch('todos', cur.id, { subtasks: copy });
              global.Forms.syncTodoToHomework(cur, { subtasks: copy });
              global.App.refresh();
            });
            subsWrap.appendChild(sRow);
          });
          body.appendChild(subsWrap);
        }

        rowEl.appendChild(body);

        var acts = el('div', 'todo-item__actions');
        if (!t.done) {
          var focusTodoBtn = el('button', 'btn btn--sm btn--focus', '\u25B6 ' + (lang === 'zh' ? '专注' : 'Focus'));
          focusTodoBtn.type = 'button';
          focusTodoBtn.addEventListener('click', function (ev) {
            ev.stopPropagation();
            if (global.App && global.App.startFocusTask) {
              global.App.startFocusTask({
                id: t.id,
                kind: 'todo',
                title: t.title,
                subjectId: t.subjectId || '',
                estMinutes: t.estMinutes || 20
              });
            }
          });
          acts.appendChild(focusTodoBtn);
        }
        if (!t.done) {
          var tmr = U.addDays(U.today(), 1);
          if (todoDue(t) !== tmr) {
            var deferBtn = el('button', 'btn btn--sm btn--ghost todo-defer-btn', T('todo_tomorrow'));
            deferBtn.type = 'button';
            deferBtn.addEventListener('click', function (ev) {
              ev.stopPropagation();
              var prevDue = t.dueDate || '';
              var targetDay = U.addDays(U.today(), 1);
              global.Store.patch('todos', t.id, { dueDate: targetDay });
              global.Forms.syncTodoToHomework(t, { dueDate: targetDay });
              global.App.refresh();
              global.UI.toast(T('toast_saved'), 'ok', {
                label: T('undo'), undo: true, onClick: function () {
                  if (!global.Store.get('todos', t.id)) return;
                  global.Store.patch('todos', t.id, { dueDate: prevDue });
                  global.Forms.syncTodoToHomework(t, { dueDate: prevDue });
                  global.App.refresh();
                }
              });
            });
            acts.appendChild(deferBtn);
          }
        }
        if (t.subjectId) {
          var openNote = el('button', 'btn btn--sm btn--ghost', T('todo_open_notes'));
          openNote.type = 'button';
          openNote.addEventListener('click', function (ev) {
            ev.stopPropagation();
            if (global.FolioHost && global.FolioHost.openSubject) global.FolioHost.openSubject('ps_' + t.subjectId);
            global.App.go('folio');
          });
          acts.appendChild(openNote);
        }
        var linkedHw = t.promotedHomeworkId ? global.Store.get('homework', t.promotedHomeworkId) : null;
        if (linkedHw || !t.done) {
          var prom = el('button', 'btn btn--sm btn--ghost', '\u2192 ' + T('homework'));
          prom.type = 'button';
          prom.title = linkedHw ? T('homework') : T('todo_promote_hw');
          prom.setAttribute('aria-label', prom.title);
          prom.addEventListener('click', function (ev) {
            ev.stopPropagation();
            var hw = t.promotedHomeworkId ? global.Store.get('homework', t.promotedHomeworkId) : null;
            if (hw) global.Forms.homework(hw);
            else if (!t.done) global.Forms.promoteTodoToHomework(t);
          });
          acts.appendChild(prom);
        }
        rowEl.appendChild(acts);
        rowEl.addEventListener('click', function () { global.Forms.todo(t); });
        pressable(rowEl, t.title);
        lb.appendChild(rowEl);
      });
    }
    listCard.appendChild(lb);
    frag.appendChild(listCard);
    return frag;
  };

  /* Dedicated Homework File Organizer Workspace (dash chat: "作业附上一个file + 再加个地方整理") */
  Views.hwFilesWorkspace = function (ctx) {
    var frag = document.createDocumentFragment();
    var zh = global.I18N.getLang() === 'zh';
    var ff = ctx.fileFilter = ctx.fileFilter || { subject: '', q: '' };
    var allFiles = global.Store.all('hwFiles').slice().sort(function (a, b) {
      return String(b.addedAt || '').localeCompare(String(a.addedAt || ''));
    });

    var c = card(zh ? '作业文件整理库' : 'Homework File Organizer', 'book');
    var h = c.querySelector('.card__head');
    var upInput = document.createElement('input');
    upInput.type = 'file';
    upInput.multiple = true;
    upInput.style.display = 'none';
    var upBtn = el('button', 'btn btn--sm btn--primary', zh ? '+ 上传整理文件' : '+ Upload files');
    upBtn.type = 'button';
    upBtn.addEventListener('click', function () { upInput.click(); });
    upInput.addEventListener('change', function () {
      var list = Array.prototype.slice.call(upInput.files || []);
      upInput.value = '';
      if (!list.length || !global.Store.files) return;
      Promise.all(list.map(function (fl) {
        return global.Store.files.put(fl, { subjectId: ff.subject || '' });
      })).then(function () {
        global.UI.toast(zh ? '文件已归档保存' : 'Files saved to organizer', 'ok');
        global.App.refresh();
      });
    });
    h.appendChild(upBtn);
    h.appendChild(upInput);

    var b = el('div', 'card__body');
    var bar = el('div', 'hstack');
    bar.style.flexWrap = 'wrap';
    bar.style.marginBottom = '10px';
    var fSub = document.createElement('select');
    fSub.className = 'input';
    fSub.style.maxWidth = '200px';
    fSub.appendChild(new Option(zh ? '全部科目' : 'All subjects', ''));
    global.Store.activeSubjects().forEach(function (sub) {
      var o = new Option(global.Store.subjectName(sub.id), sub.id);
      if (ff.subject === sub.id) o.selected = true;
      fSub.appendChild(o);
    });
    fSub.addEventListener('change', function () { ff.subject = fSub.value; global.App.refresh(); });
    var qIn = document.createElement('input');
    qIn.className = 'input';
    qIn.style.flex = '1 1 180px';
    qIn.placeholder = zh ? '搜索文件名、科目或关联作业…' : 'Search file name, subject, or homework…';
    qIn.value = ff.q || '';
    qIn.addEventListener('input', U.debounce(function () { ff.q = qIn.value; global.App.refresh(); }, 220));
    bar.appendChild(fSub);
    bar.appendChild(qIn);
    b.appendChild(bar);

    var shown = allFiles.filter(function (fl) {
      if (ff.subject && fl.subjectId !== ff.subject) return false;
      if (ff.q) {
        var hwRec = fl.homeworkId ? global.Store.get('homework', fl.homeworkId) : null;
        var hay = [fl.name, fl.folder, fl.notes, global.Store.subjectName(fl.subjectId), hwRec ? hwRec.title : ''].join(' ').toLowerCase();
        if (hay.indexOf(ff.q.toLowerCase()) < 0) return false;
      }
      return true;
    });

    if (!shown.length) {
      b.appendChild(global.UI.empty(zh ? '还没有整理的文件。在新建/编辑作业时附上文件，或点右上角直接上传。' : 'No files yet. Attach files in any Homework item or upload directly above.'));
    } else {
      var listEl = el('div', 'kv');
      shown.forEach(function (fl) {
        var row = el('div', 'kv__row hw-filerow');
        var left = el('div', 'hw-filerow__main');
        left.appendChild(el('div', 'hw-filerow__name', '📎 ' + fl.name));
        var meta = el('div', 'hw-filerow__meta');
        if (fl.subjectId) {
          var sc = el('span', 'chip chip--outline', global.Store.subjectName(fl.subjectId));
          sc.style.borderColor = global.Store.subjectColor(fl.subjectId);
          meta.appendChild(sc);
        }
        var hwRec = fl.homeworkId ? global.Store.get('homework', fl.homeworkId) : null;
        if (hwRec) meta.appendChild(el('span', 'chip', hwRec.title));
        if (fl.size) {
          var kb = fl.size < 1048576 ? Math.max(1, Math.round(fl.size / 1024)) + ' KB' : (fl.size / 1048576).toFixed(1) + ' MB';
          meta.appendChild(el('span', 'kv__k', kb));
        }
        left.appendChild(meta);
        row.appendChild(left);

        var acts = el('div', 'hstack');
        var subPick = document.createElement('select');
        subPick.className = 'input';
        subPick.style.maxWidth = '130px';
        subPick.appendChild(new Option(zh ? '未分类科目' : 'No subject', ''));
        global.Store.activeSubjects().forEach(function (s2) {
          var opt = new Option(global.Store.subjectName(s2.id), s2.id);
          if (fl.subjectId === s2.id) opt.selected = true;
          subPick.appendChild(opt);
        });
        subPick.addEventListener('change', function () {
          global.Store.patch('hwFiles', fl.id, { subjectId: subPick.value });
          global.App.refresh();
        });
        var dlBtn = el('button', 'btn btn--xs btn--soft', zh ? '下载' : 'Download');
        dlBtn.type = 'button';
        dlBtn.addEventListener('click', function () {
          if (global.Store.files) {
            global.Store.files.open(fl).then(function (ok) {
              if (!ok) global.UI.toast(zh ? '该文件未在当前设备缓存' : 'File blob not cached on this device', 'warn');
            });
          }
        });
        var rmBtn = el('button', 'iconbtn', '×');
        rmBtn.type = 'button';
        rmBtn.setAttribute('aria-label', T('delete'));
        rmBtn.addEventListener('click', function () {
          if (global.Store.files) global.Store.files.remove(fl.id);
          global.App.refresh();
        });
        acts.appendChild(subPick);
        acts.appendChild(dlBtn);
        acts.appendChild(rmBtn);
        row.appendChild(acts);
        listEl.appendChild(row);
      });
      b.appendChild(listEl);
    }
    c.appendChild(b);
    frag.appendChild(c);
    return frag;
  };

  Views.homework = function (ctx) {
    var frag = document.createDocumentFragment();
    var s = global.Store.settings();
    var all = global.Store.all('homework');
    var f = ctx.hwFilter || { status: 'open', subject: '', category: '', tag: '', q: '' };
    var hwTab = ctx.hwTab === 'todo' ? 'todo' : (ctx.hwTab === 'finished' ? 'finished' : (ctx.hwTab === 'files' ? 'files' : 'homework'));
    var st = global.Store.stats();
    var ts = global.Store.todoStats ? global.Store.todoStats() : { open: 0 };
    var finCount = all.filter(function (h) { return h.status === 'done' && !global.CALC.isScored(h); }).length;
    var fileCount = global.Store.all('hwFiles').length;

    /* Top workspace switcher: Homework | To-Do | Files | Finished */
    var modebar = el('div', 'btn-group todo-modebar');
    modebar.setAttribute('role', 'tablist');
    [
      ['homework', T('homework'), st.open],
      ['todo', T('todo_title'), ts.open],
      ['files', T('hw_files'), fileCount],
      ['finished', T('nav_finished'), finCount]
    ].forEach(function (pair) {
      var b = el('button', hwTab === pair[0] ? 'is-active' : '');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', hwTab === pair[0] ? 'true' : 'false');
      b.setAttribute('data-hwtab', pair[0]);
      b.appendChild(document.createTextNode(pair[1]));
      if (pair[2] > 0) b.appendChild(el('span', 'todo-modebar__badge', String(pair[2])));
      b.addEventListener('click', function () {
        if (ctx.hwTab === pair[0]) return;
        /* A tab switch is a history step, so Back returns to the other tab. */
        global.App.go('homework', pair[0] === 'homework' ? '' : pair[0]);
      });
      modebar.appendChild(b);
    });
    frag.appendChild(modebar);

    if (hwTab !== 'finished') {
      var zhBridge = s.lang === 'zh';
      var bridgeRow = el('div', 'ctxbridges');
      var bQuick = el('button', 'ctxbridges__chip ctxbridges__chip--quick');
      bQuick.type = 'button';
      bQuick.appendChild(global.UI.icon('plus', 14));
      bQuick.appendChild(document.createTextNode(T('quick_add')));
      bQuick.addEventListener('click', function () {
        if (global.App && global.App.quickAdd) global.App.quickAdd();
      });
      var bPlan = el('button', 'ctxbridges__chip');
      bPlan.type = 'button';
      bPlan.appendChild(global.UI.icon('clock', 14));
      bPlan.appendChild(document.createTextNode(zhBridge ? '今晚计划' : 'Plan Tonight'));
      bPlan.addEventListener('click', function () { global.App.go('tool', 'dayplan'); });
      var bFc = el('button', 'ctxbridges__chip');
      bFc.type = 'button';
      bFc.appendChild(global.UI.icon('chart', 14));
      bFc.appendChild(document.createTextNode(zhBridge ? '作业量预测' : 'Forecast'));
      bFc.addEventListener('click', function () { global.App.go('tool', 'workload'); });
      bridgeRow.appendChild(bQuick);
      bridgeRow.appendChild(bPlan);
      bridgeRow.appendChild(bFc);
      frag.appendChild(bridgeRow);
    }

    if (hwTab === 'todo') {
      frag.appendChild(Views.todoWorkspace(ctx));
      return frag;
    }
    if (hwTab === 'files') {
      frag.appendChild(Views.hwFilesWorkspace(ctx));
      return frag;
    }
    if (hwTab === 'finished') {
      frag.appendChild(Views.finished(ctx));
      return frag;
    }

    /* summary tiles */
    var tiles = el('div', 'grid4 hw-summary');
    function tile(label, value, meta, cls) {
      var t = el('div', 'tile' + (cls ? ' ' + cls : ''));
      t.appendChild(el('div', 'tile__label', label));
      var v = el('div', 'tile__value');
      v.appendChild(document.createTextNode(String(value)));
      t.appendChild(v);
      if (meta) t.appendChild(el('div', 'tile__meta', meta));
      return t;
    }
    /* Colour has to mean something: a tile is tinted only when its number is
       actually a problem or a win. Zero overdue is not a win worth shouting
       about, and zero finished is not a failure — so both stay neutral. */
    tiles.appendChild(tile(T('hw_open'), st.open, T('homework')));
    tiles.appendChild(tile(T('hw_due_today'), st.dueToday, '', st.dueToday ? 'tile--warn' : ''));
    tiles.appendChild(tile(T('hw_overdue'), st.overdue, '', st.overdue ? 'tile--danger' : ''));
    tiles.appendChild(tile(T('hw_completed'), st.done, '', st.done ? 'tile--ok' : ''));
    /* The GNOME skin has no stat banner (the open list below is the count). */
    if (!global.I18N.skin()) frag.appendChild(tiles);
    var quickSections = document.createDocumentFragment();

    /* Lessons stay visible by default. A manual fold is remembered only for
       this view session; the detail/compact preference is device-local so one
       device's layout never changes another device's through sync. */
    function quickDisclosure(title, iconName, hint, cls) {
      var root = el('details', 'card hw-quick ' + cls);
      var quickKey = cls.indexOf('tomorrow') >= 0 ? 'tomorrow' : 'today';
      var saved = ctx.hwQuick && ctx.hwQuick[quickKey];
      root.open = typeof saved === 'boolean' ? saved : true;
      root.addEventListener('toggle', function () {
        ctx.hwQuick = ctx.hwQuick || {};
        ctx.hwQuick[quickKey] = root.open;
      });
      var summary = el('summary', 'card__head hw-quick__summary');
      var heading = el('div', 'card__title');
      heading.appendChild(global.UI.icon(iconName, 16));
      heading.appendChild(el('span', '', title));
      summary.appendChild(heading);
      summary.appendChild(el('div', 'spacer'));
      var chevron = global.UI.icon('chevronDown', 16);
      chevron.classList.add('hw-quick__chevron');
      summary.appendChild(chevron);
      root.appendChild(summary);
      var body = el('div', 'card__body hw-quick__body');
      body.appendChild(el('p', 'hw-quick__hint', hint));
      root.appendChild(body);
      return { root: root, body: body };
    }

    var courseDisplay = 'detail';
    try {
      var savedCourseDisplay = global.localStorage.getItem('samsplanner.hwCourseDetail');
      if (savedCourseDisplay === 'compact' || savedCourseDisplay === 'detail') courseDisplay = savedCourseDisplay;
    } catch (e) {}

    function courseDisplayControl() {
      var wrap = el('div', 'hw-course-mode');
      wrap.appendChild(el('span', 'hw-course-mode__label', T('hw_course_display')));
      var group = el('div', 'btn-group hw-course-mode__buttons');
      group.setAttribute('role', 'group');
      group.setAttribute('aria-label', T('hw_course_display'));
      [['detail', 'hw_course_detail'], ['compact', 'hw_course_compact']].forEach(function (option) {
        var btn = el('button', courseDisplay === option[0] ? 'is-active' : '', T(option[1]));
        btn.type = 'button';
        btn.dataset.courseMode = option[0];
        btn.setAttribute('aria-pressed', courseDisplay === option[0] ? 'true' : 'false');
        btn.addEventListener('click', function () {
          if (courseDisplay === option[0]) return;
          courseDisplay = option[0];
          try { global.localStorage.setItem('samsplanner.hwCourseDetail', courseDisplay); } catch (e) {}
          global.App.refresh();
        });
        group.appendChild(btn);
      });
      wrap.appendChild(group);
      return wrap;
    }

    function lessonQuickAdd(lessons, dateKey, todayMode) {
      var strip = el('div', 'classstrip classstrip--' + courseDisplay);
      lessons.forEach(function (l) {
        var b = el('button', 'classstrip__item');
        b.type = 'button';
        b.style.setProperty('--sc', global.Store.subjectColor(l.subjectId));
        var subjectName = global.Store.subjectName(l.subjectId);
        if (courseDisplay === 'detail') {
          var time = [l.start, l.end].filter(Boolean).join('–');
          if (time) b.appendChild(el('span', 'classstrip__time', time));
        }
        b.appendChild(el('span', 'classstrip__name', subjectName));
        if (courseDisplay === 'detail') {
          if (l.teacher) b.appendChild(el('span', 'classstrip__teacher', l.teacher));
          if (l.room) b.appendChild(el('span', 'classstrip__room', l.room));
        }
        b.setAttribute('aria-label', [subjectName, courseDisplay === 'detail' ? l.teacher : '', courseDisplay === 'detail' ? l.room : ''].filter(Boolean).join(', '));
        b.addEventListener('click', function () {
          global.Forms.homework(null, {
            subjectId: l.subjectId,
            dueDate: todayMode ? global.Forms.suggestDueDate(l.subjectId, U.today()) : dateKey,
            assignedDate: U.today()
          });
        });
        strip.appendChild(b);
      });
      return strip;
    }

    var tmrKey = U.addDays(U.today(), 1);
    var tmrLessons = lessonsFor(tmrKey);
    if (tmrLessons.length) {
      var tmr = quickDisclosure(T('hw_tomorrow_class'), 'calendar', T('hw_tomorrow_hint'), 'hw-quick--tomorrow');
      tmr.body.appendChild(courseDisplayControl());
      tmr.body.appendChild(lessonQuickAdd(tmrLessons, tmrKey, false));
      quickSections.appendChild(tmr.root);
    }

    var todayLessons = lessonsFor(U.today());
    if (todayLessons.length) {
      var today = quickDisclosure(T('hw_from_class'), 'book', T('hw_from_class_hint'), 'hw-quick--today');
      today.body.appendChild(courseDisplayControl());
      today.body.appendChild(lessonQuickAdd(todayLessons, U.today(), true));
      quickSections.appendChild(today.root);
    }

    /* filters: status, search and create stay visible; secondary filters fold away. */
    var fc = card(null, null);
    fc.classList.add('hw-filters');
    var fb = el('div', 'card__body card__body--tight');
    var row1 = el('div', 'hstack hw-filter__primary');
    var seg = el('div', 'btn-group hw-status');
    [['open', 'hw_open'], ['correction', 'hw_correction'], ['done', 'hw_completed'], ['all', 'homework_all']].forEach(function (o) {
      var btn = el('button', null, T(o[1]));
      btn.type = 'button';
      btn.setAttribute('data-status', o[0]);
      btn.setAttribute('aria-pressed', f.status === o[0] ? 'true' : 'false');
      if (f.status === o[0]) btn.classList.add('is-active');
      btn.addEventListener('click', function () { f.status = o[0]; global.App.refresh(); });
      seg.appendChild(btn);
    });
    row1.appendChild(seg);

    var qIn = document.createElement('input');
    qIn.className = 'input hw-search';
    qIn.placeholder = T('search');
    qIn.setAttribute('aria-label', T('search'));
    qIn.value = f.q || '';
    /* Search filters the list card in place. Rebuilding the whole page on
       each pause replaced this input mid-IME-composition (pinyin lost its
       candidate window) and re-ran the sidebar, stats and lesson lookups. */
    var runSearch = U.debounce(function () {
      f.q = qIn.value;
      /* A delayed search from the previous page must never touch the page
         the user has since opened. */
      if (!qIn.isConnected || !global.App.state || global.App.state.view !== 'homework') return;
      if (!listNode || !listNode.parentNode) { global.App.refresh(); return; }
      var fresh = hwList();
      listNode.parentNode.replaceChild(fresh, listNode);
      listNode = fresh;
    }, 220);
    qIn.addEventListener('input', function (e) {
      if (e.isComposing) return;
      runSearch();
    });
    qIn.addEventListener('compositionend', runSearch);
    row1.appendChild(qIn);

    row1.appendChild(el('div', 'spacer'));
    var newBtn = el('button', 'btn btn--sm btn--primary hw-new');
    newBtn.type = 'button';
    newBtn.appendChild(global.UI.icon('plus', 15));
    newBtn.appendChild(document.createTextNode(T('homework_new')));
    newBtn.addEventListener('click', function () { global.Forms.homework(null); });
    row1.appendChild(newBtn);
    fb.appendChild(row1);

    var advanced = el('details', 'hw-advanced');
    advanced.open = global.matchMedia && global.matchMedia('(max-width: 700px)').matches ? f.advancedOpen !== false : true;
    advanced.addEventListener('toggle', function () { f.advancedOpen = advanced.open; });
    var advancedSummary = el('summary', 'hw-advanced__summary');
    /* A filter change can rebuild the view before the details element's queued
       toggle event runs. Capture the user's intent during the summary click so
       a fast tap never re-closes the panel or strands focus on a hidden select. */
    advancedSummary.addEventListener('click', function () { f.advancedOpen = !advanced.open; });
    advancedSummary.appendChild(global.UI.icon('filter', 15));
    advancedSummary.appendChild(el('span', '', T('filter')));
    advancedSummary.appendChild(global.UI.icon('chevronDown', 14));
    advanced.appendChild(advancedSummary);
    var advancedBody = el('div', 'hw-advanced__body');

    var subjSel = document.createElement('select');
    subjSel.className = 'input hw-subject-filter';
    subjSel.setAttribute('aria-label', T('subject'));
    subjSel.appendChild(new Option(G('— ' + T('subject') + ' —', T('gn_all_subjects')), ''));
    global.Store.activeSubjects().forEach(function (x) {
      var o = new Option(global.Store.subjectName(x.id), x.id);
      if (f.subject === x.id) o.selected = true;
      subjSel.appendChild(o);
    });
    subjSel.addEventListener('change', function () { f.subject = subjSel.value; global.App.refresh(); });
    advancedBody.appendChild(subjSel);

    var catSel = document.createElement('select');
    catSel.className = 'input hw-category-filter';
    catSel.setAttribute('aria-label', T('hw_category'));
    catSel.appendChild(new Option(G('— ' + T('hw_category') + ' —', T('gn_all_categories')), ''));
    (global.Forms.allCats ? global.Forms.allCats() : global.Forms.CATS).forEach(function (c3) {
      var o = new Option(global.Forms.catLabel(c3), c3);
      if (f.category === c3) o.selected = true;
      catSel.appendChild(o);
    });
    catSel.addEventListener('change', function () { f.category = catSel.value; global.App.refresh(); });
    advancedBody.appendChild(catSel);

    var tags = global.Store.allTags();
    if (tags.length) {
      var tagSel = document.createElement('select');
      tagSel.className = 'input hw-tag-filter';
      tagSel.setAttribute('aria-label', T('hw_tags'));
      tagSel.appendChild(new Option(G('— ' + T('hw_tags') + ' —', T('gn_all_tags')), ''));
      tags.forEach(function (tg) {
        var o = new Option('#' + tg, tg);
        if (f.tag === tg) o.selected = true;
        tagSel.appendChild(o);
      });
      tagSel.addEventListener('change', function () { f.tag = tagSel.value; global.App.refresh(); });
      advancedBody.appendChild(tagSel);
    }
    advanced.appendChild(advancedBody);
    fb.appendChild(advanced);
    fc.appendChild(fb);
    frag.appendChild(fc);
    /* Put subject/status/search controls before lesson shortcuts so the filter
       is reachable without first scrolling past one or two class cards. */
    frag.appendChild(quickSections);

    /* filtered list */
    function hwList() {
    var items = all.filter(function (h) {
      if (f.status === 'open' && h.status === 'done') return false;
      if (f.status === 'correction' && h.status !== 'correction') return false;
      if (f.status === 'done' && h.status !== 'done') return false;
      if (f.subject && h.subjectId !== f.subject) return false;
      if (f.category && h.category !== f.category) return false;
      if (f.tag && (h.tags || []).indexOf(f.tag) < 0) return false;
      if (f.q) {
        var hay = (h.title + ' ' + (h.desc || '') + ' ' + (h.tags || []).join(' ') + ' ' + (h.labels || []).join(' ')).toLowerCase();
        if (hay.indexOf(f.q.toLowerCase()) < 0) return false;
      }
      return true;
    });

    var groups = [
      { key: 'over', label: T('hw_overdue'), test: function (h) { return h.dueDate && h.dueDate < U.today(); } },
      { key: 'today', label: T('hw_due_today'), test: function (h) { return h.dueDate === U.today(); } },
      { key: 'tomorrow', label: T('hw_due_tomorrow'), test: function (h) { return h.dueDate === U.addDays(U.today(), 1); } },
      { key: 'week', label: T('hw_this_week'), test: function (h) { return h.dueDate > U.addDays(U.today(), 1) && h.dueDate <= U.addDays(U.today(), 7); } },
      { key: 'later', label: T('hw_later'), test: function (h) { return h.dueDate > U.addDays(U.today(), 7); } },
      { key: 'nodue', label: T('hw_no_due'), test: function (h) { return !h.dueDate; } },
      { key: 'done', label: T('hw_completed'), test: function (h) { return h.status === 'done'; } }
    ];

    var container = card(null, null);
    container.classList.add('hw-list');
    var cbody = el('div', 'card__body card__body--flush hw-list__body');
    var used = {};
    var total = 0;
    groups.forEach(function (g) {
      if (f.status === 'done' && g.key !== 'done') return;
      if (f.status === 'open' && g.key === 'done') return;
      var list = items.filter(function (h) {
        if (used[h.id]) return false;
        if (g.key === 'done') return h.status === 'done';
        if (h.status === 'done') return false;
        if (g.test(h)) { used[h.id] = 1; return true; }
        return false;
      });
      if (!list.length) return;
      total += list.length;
      list.sort(function (a, b) {
        if (a.dueDate !== b.dueDate) return (a.dueDate || '9999') < (b.dueDate || '9999') ? -1 : 1;
        var pa = global.Forms.PRIORITIES.indexOf(a.priority), pb = global.Forms.PRIORITIES.indexOf(b.priority);
        return pa - pb;
      });
      var gh = el('div', 'taskgroup__head hw-group__head');
      gh.appendChild(document.createTextNode(g.label));
      gh.appendChild(el('span', 'count', G(' · ', ' ') + list.length));
      cbody.appendChild(gh);
      var tl = el('div', 'tasklist hw-tasklist');
      list.forEach(function (h) { tl.appendChild(taskRow(h, { homework: true })); });
      cbody.appendChild(tl);
    });

    if (!total) cbody.appendChild(global.UI.empty(T('hw_none'), T('homework_new'), function () { global.Forms.homework(null); }));
    container.appendChild(cbody);
    return container;
    }
    var listNode = hwList();
    frag.appendChild(listNode);

    return frag;
  };

  /* ================================================================== *
   * RAW GPA SCORE
   * ------------------------------------------------------------------
   * The school's term mark, built from five weighted parts. This panel is
   * shared by the Finished page and the Grades page so both report the same
   * number from the same weights. Values are read off the records; any of
   * them can be typed over to run a what-if without touching the data.
   * ================================================================== */
  var RAW_ROWS = [
    { key: 'test', label: 'cat_test_full' },
    { key: 'homework', label: 'cat_homework_full' },
    { key: 'project', label: 'cat_project_full' },
    { key: 'essay', label: 'cat_essay_full' },
    { key: 'daily', label: 'raw_gpa_daily' },
    { key: 'mid', label: 'term_mid' },
    { key: 'final', label: 'term_final' }
  ];

  var RAW_COLUMNS = [['test', 'homework', 'project', 'essay'], ['daily', 'mid', 'final']];

  function numInput(value, cls) {
    var i = document.createElement('input');
    i.type = 'number';
    i.className = 'input input--num' + (cls ? ' ' + cls : '');
    i.min = '0';
    i.max = '100';
    i.step = 'any';
    if (value !== null && value !== undefined && !isNaN(value)) i.value = Math.round(value * 100) / 100;
    return i;
  }

  /* Every surface that turns schoolwork into a GPA estimate carries the same
     warning. The model is useful for planning, but it is not an official
     transcript and must never be presented as one. */
  Views.gpaDisclaimer = function () {
    var d = el('div', 'gpa-disclaimer');
    d.appendChild(global.UI.icon('warn', 15));
    var s = el('span', '', T('gpa_disclaimer'));
    d.appendChild(s);
    return d;
  };

  /* ------------------------------------------------------------------ *
   * Letter-only scores and mixed averages (V8.1.17)
   *
   * A record may carry a letter grade with no number (an exam marked "A-",
   * homework graded "B+"). When a NUMBER average spans such items, the letter
   * has to become a number somehow — and different users want different
   * stand-ins. The policy lives in settings.letterValue {mode, custom} and
   * syncs like everything else. mode: 'ask' | 'mid' | 'lo' | 'hi' | 'custom'.
   * ------------------------------------------------------------------ */

  function letterOnlyItems(items) {
    var out = [];
    (items || []).forEach(function (it) {
      if (!it || !it.score) return;
      var m = Number(it.score.max);
      var hasNumber = !isNaN(Number(it.score.value)) && !isNaN(m) && m > 0;
      var letter = global.CALC.letterOfScore(it.score, global.CALC.categoryOf(it));
      if (!hasNumber && letter) out.push({ item: it, letter: letter });
    });
    return out;
  }

  /* Average of the band midpoints of the letter-only items — the one-click
     "取 letter grade 平均分数值" the ask-dialog offers. */
  function letterMidAverage(items) {
    var only = letterOnlyItems(items);
    if (!only.length) return null;
    var sum = 0;
    only.forEach(function (o) { sum += global.CALC.MID[o.letter]; });
    return Math.round((sum / only.length) * 10) / 10;
  }

  function saveLetterValue(mode, custom) {
    var patch = { mode: mode };
    if (mode === 'custom') patch.custom = Math.max(0, Math.min(100, Number(custom) || 0));
    global.Store.setSettings({ letterValue: patch });
  }

  /* The settings-page control: a segmented chooser plus a custom input. */
  Views.letterValueChooser = function () {
    var st = global.Store.settings();
    var lv = (st.letterValue && typeof st.letterValue === 'object') ? st.letterValue : { mode: 'ask', custom: null };
    var wrap = el('div', 'lv-chooser');
    var seg = el('div', 'btn-group');
    [['ask', 'lv_ask'], ['mid', 'lv_mid'], ['lo', 'lv_lo'], ['hi', 'lv_hi'], ['custom', 'lv_custom']].forEach(function (o) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = T(o[1]);
      if (lv.mode === o[0]) b.classList.add('is-active');
      b.addEventListener('click', function () {
        saveLetterValue(o[0], customInput.value);
        if (global.App && global.App.refresh) global.App.refresh();
      });
      seg.appendChild(b);
    });
    wrap.appendChild(seg);
    var customWrap = el('div', 'lv-chooser__custom');
    customWrap.appendChild(el('span', '', T('lv_custom_hint')));
    var customInput = document.createElement('input');
    customInput.type = 'number'; customInput.min = 0; customInput.max = 100; customInput.step = 'any';
    customInput.className = 'input';
    customInput.style.width = '90px';
    customInput.value = lv.custom === null || lv.custom === undefined ? '' : lv.custom;
    customInput.setAttribute('aria-label', T('lv_custom'));
    customInput.addEventListener('change', function () {
      saveLetterValue('custom', customInput.value);
      if (global.App && global.App.refresh) global.App.refresh();
    });
    customWrap.appendChild(customInput);
    customWrap.style.display = lv.mode === 'custom' ? '' : 'none';
    wrap.appendChild(customWrap);
    return wrap;
  };

  /* The first-run ask — a non-blocking banner, not a modal: it sits inside
     the averages card until the user picks a policy, so it never traps other
     dialogs (forms, tests) under a modal it owns. */
  Views.letterValueNotice = function (items) {
    var st = global.Store.settings();
    var lv = (st.letterValue && typeof st.letterValue === 'object') ? st.letterValue : { mode: 'ask' };
    if (lv.mode !== 'ask') return null;
    var only = letterOnlyItems(items);
    if (!only.length) return null;
    var suggested = letterMidAverage(items);

    var banner = el('div', 'lv-notice');
    var txt = el('span', 'lv-notice__text', T('lv_ask_body', { n: only.length }));
    banner.appendChild(txt);
    var seg = el('div', 'lv-notice__actions');
    function pick(mode, custom) {
      saveLetterValue(mode, custom);
      if (global.App && global.App.refresh) global.App.refresh();
    }
    [['mid', 'lv_mid'], ['lo', 'lv_lo'], ['hi', 'lv_hi']].forEach(function (o) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = T(o[1]);
      b.addEventListener('click', function () { pick(o[0]); });
      seg.appendChild(b);
    });
    if (suggested !== null) {
      var sb = document.createElement('button');
      sb.type = 'button';
      sb.className = 'lv-notice__suggested';
      sb.textContent = T('lv_use_suggested') + ' (' + suggested + ')';
      sb.addEventListener('click', function () { pick('custom', suggested); });
      seg.appendChild(sb);
    }
    var cb = document.createElement('input');
    cb.type = 'number'; cb.min = 0; cb.max = 100; cb.step = 'any';
    cb.className = 'input'; cb.placeholder = T('lv_custom_hint');
    cb.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); var v = Number(cb.value); if (!isNaN(v)) pick('custom', v); }
    });
    seg.appendChild(cb);
    var apply = document.createElement('button');
    apply.type = 'button';
    apply.textContent = T('lv_custom_apply');
    apply.addEventListener('click', function () { var v = Number(cb.value); if (!isNaN(v)) pick('custom', v); });
    seg.appendChild(apply);
    banner.appendChild(seg);
    return banner;
  };

  /**
   * res     — a CALC.compute() result
   * ctx     — the view context; holds transient what-if overrides
   * compact — drop the explanatory copy (used on the Grades page)
   */
  Views.rawGpaPanel = function (res, ctx, compact, subjectId) {
    var s = global.Store.settings();
    var zh = global.I18N.getLang() === 'zh';
    ctx.rawOverride = ctx.rawOverride || {};

    var hasSubCustom = !!(subjectId && s.subjectWeights && s.subjectWeights[subjectId]);
    var weights = subjectId && global.CALC.weightsForSubject
      ? global.CALC.weightsForSubject(subjectId, s)
      : global.CALC.normaliseRawWeights(s.weights);
    var autoParts = global.CALC.rawParts(res, null);

    /* Daily performance lives in settings because it is a real, standing
       value rather than a one-off guess. */
    var overrides = {};
    Object.keys(ctx.rawOverride).forEach(function (k) { overrides[k] = ctx.rawOverride[k]; });
    if (s.dailyScore !== undefined && s.dailyScore !== null) overrides.daily = s.dailyScore;

    var liveParts = global.CALC.rawParts(res, overrides);

    var panelTitle = subjectId
      ? (global.Store.subjectName(subjectId) + (zh ? ' · 专属总评公式' : ' · Overall Grade Formula'))
      : T('raw_gpa_title');
    var c = card(panelTitle, 'target');
    var b = el('div', 'card__body');
    b.style.display = 'flex';
    b.style.flexDirection = 'column';
    b.style.gap = '12px';

    if (subjectId) {
      var subBanner = el('div', 'banner ' + (hasSubCustom ? 'banner--ok' : ''));
      subBanner.style.fontSize = '12.5px';
      subBanner.textContent = hasSubCustom
        ? (zh ? '当前科目正在使用自定义总评权重（修改下方权重仅影响此科目）。' : 'Using a custom overall formula for this subject only.')
        : (zh ? '当前沿用全局学校公式。直接修改下方任意权重，即可为本科目保存独立公式。' : 'Inheriting global weights. Edit any weight below to save an independent formula for this subject.');
      b.appendChild(subBanner);
    }

    b.appendChild(Views.gpaDisclaimer());

    if (!compact) {
      var lead = el('p', '', T('raw_gpa_desc'));
      lead.style.fontSize = '13px';
      lead.style.color = 'var(--text-dim)';
      lead.style.margin = '0';
      b.appendChild(lead);
    }

    var grid = el('div', 'rawgrid');
    var columns = RAW_COLUMNS.map(function (keys) {
      var col = el('div', 'rawcol');
      var head = el('div', 'rawhead');
      head.appendChild(el('div', '', ''));
      head.appendChild(el('div', '', T('raw_gpa_weight')));
      head.appendChild(el('div', '', T('raw_gpa_value')));
      head.appendChild(el('div', '', ''));
      col.appendChild(head);
      grid.appendChild(col);
      return col;
    });

    var weightInputs = {}, scoreInputs = {}, flagNodes = {}, rowNodes = {};

    RAW_ROWS.forEach(function (r) {
      var row = el('div', 'rawrow');
      if (!Number(weights[r.key])) row.classList.add('is-off');

      var name = el('div', 'rawrow__name');
      name.appendChild(el('b', '', T(r.label)));
      row.appendChild(name);

      var wIn = numInput(weights[r.key]);
      weightInputs[r.key] = wIn;
      row.appendChild(wIn);

      var vIn = numInput(liveParts[r.key]);
      vIn.placeholder = G('—', '');
      scoreInputs[r.key] = vIn;
      row.appendChild(vIn);

      var flag = el('span', 'chip chip--outline rawrow__flag');
      flagNodes[r.key] = flag;
      row.appendChild(flag);

      rowNodes[r.key] = row;
      var into = columns[0];
      RAW_COLUMNS.forEach(function (keys, ci) {
        if (keys.indexOf(r.key) >= 0) into = columns[ci];
      });
      into.appendChild(row);
    });

    b.appendChild(grid);

    /* result — updated in place on every keystroke, so the field never
       loses focus while the number is being typed. */
    var out = el('div', 'rawresult');
    var big = el('div', 'rawresult__num');
    var bigNum = el('span', '', NIL());
    big.appendChild(bigNum);
    var per = el('small', '', PER100(null));
    big.appendChild(per);
    out.appendChild(big);

    var meta = el('div', 'rawresult__meta');
    var letterHost = el('span', '');
    var pts = el('span', 'chip chip--outline', '');
    meta.appendChild(letterHost);
    meta.appendChild(pts);
    out.appendChild(meta);
    b.appendChild(out);

    /* How much of the term is actually behind the number. A mark built from
       30 of 100 weight is a projection, and printing it in 40px type with no
       qualifier reads as the finished term mark. */
    var partial = el('p', 'rawwarn');
    partial.style.display = 'none';
    b.appendChild(partial);

    var hint = el('p', '', T('raw_gpa_renorm') + ' ' + T('raw_gpa_hint_edit'));
    hint.style.fontSize = '12.5px';
    hint.style.color = 'var(--text-faint)';
    hint.style.margin = '0';
    b.appendChild(hint);

    /* --- live recompute ------------------------------------------------ */
    function readWeights() {
      var w = {};
      RAW_ROWS.forEach(function (r) {
        var v = weightInputs[r.key].value;
        w[r.key] = v === '' ? 0 : Number(v);
      });
      return w;
    }
    function readValues() {
      var vals = {};
      RAW_ROWS.forEach(function (r) {
        var v = scoreInputs[r.key].value;
        vals[r.key] = v === '' ? null : Number(v);
      });
      return vals;
    }
    function paint() {
      var w = readWeights();
      var vals = readValues();
      var sc = global.CALC.rawGpaScore(vals, w);

      bigNum.textContent = sc.percent === null ? NIL() : U.round(sc.percent, 2);
      per.textContent = PER100(sc.percent);
      letterHost.innerHTML = '';
      if (sc.letter) letterHost.appendChild(global.UI.letterBadge(sc.letter, { large: true }));
      pts.textContent = sc.points === null ? T('raw_gpa_letter') + ': ' + NIL() : T('raw_gpa_points') + ': ' + sc.points.toFixed(1);
      pts.style.display = sc.points === null ? 'none' : '';

      /* A number that covers only part of the term is labelled as such. */
      var shortBy = sc.total - (sc.counted || 0);
      if (sc.percent !== null && shortBy > 0.01) {
        partial.style.display = '';
        partial.textContent = T('raw_gpa_partial', {
          n: U.round(sc.counted, 2),
          t: U.round(sc.total, 2)
        });
      } else {
        partial.style.display = 'none';
      }

      RAW_ROWS.forEach(function (r) {
        var on = Number(w[r.key]) > 0;
        rowNodes[r.key].classList.toggle('is-off', !on);
        var manual = Object.prototype.hasOwnProperty.call(ctx.rawOverride, r.key) &&
          ctx.rawOverride[r.key] !== null && ctx.rawOverride[r.key] !== '';
        var flag = flagNodes[r.key];
        if (!on) {
          flag.textContent = T('raw_gpa_not_counted');
          flag.title = T('raw_gpa_not_counted_full');
          flag.style.opacity = '.7';
        } else if (manual) {
          flag.textContent = T('raw_gpa_manual');
          flag.title = T('raw_gpa_hint_edit');
          flag.style.opacity = '';
        } else if (vals[r.key] === null || isNaN(vals[r.key])) {
          /* "auto" claimed a value was filled in from the records when the
             field beside it was empty and showing a dash. Say what is true. */
          flag.textContent = T('raw_gpa_missing_short');
          flag.title = T('raw_gpa_missing_hint');
          flag.style.opacity = '.7';
        } else {
          flag.textContent = T('raw_gpa_auto');
          flag.title = '';
          flag.style.opacity = '';
        }
      });
    }

    RAW_ROWS.forEach(function (r) {
      /* Score fields: remember the override, keep the focus, repaint only. */
      scoreInputs[r.key].addEventListener('input', function () {
        var v = scoreInputs[r.key].value;
        if (r.key === 'daily') {
          global.Store.setSettings({ dailyScore: clampPct(v, 100) });
        } else if (v === '') {
          delete ctx.rawOverride[r.key];
        } else {
          ctx.rawOverride[r.key] = Number(v);
        }
        paint();
      });
      /* On blur, snap the stored override back in line with the field. */
      scoreInputs[r.key].addEventListener('change', function () {
        var v = scoreInputs[r.key].value;
        if (r.key === 'daily') {
          global.Store.setSettings({ dailyScore: clampPct(v, 100) });
          scoreInputs[r.key].value = global.Store.settings().dailyScore;
        } else if (v === '') {
          delete ctx.rawOverride[r.key];
          scoreInputs[r.key].value = autoParts[r.key] === null ? '' : Math.round(autoParts[r.key] * 100) / 100;
        } else {
          ctx.rawOverride[r.key] = clampPct(v, 0);
          scoreInputs[r.key].value = ctx.rawOverride[r.key];
        }
        paint();
      });
      /* Weights are a real setting, so they are persisted and synced — per-subject when subjectId is set! */
      weightInputs[r.key].addEventListener('change', function () {
        var curSettings = global.Store.settings();
        var baseW = subjectId && global.CALC.weightsForSubject
          ? global.CALC.weightsForSubject(subjectId, curSettings)
          : Object.assign({}, curSettings.weights);
        var v = weightInputs[r.key].value;
        baseW[r.key] = clampPct(v, 0);
        weightInputs[r.key].value = baseW[r.key];
        if (subjectId) {
          var map = Object.assign({}, curSettings.subjectWeights || {});
          map[subjectId] = baseW;
          global.Store.setSettings({ subjectWeights: map });
        } else {
          global.Store.setSettings({ weights: baseW });
        }
        global.App.refresh();
      });
    });

    paint();

    var acts = el('div', 'hstack');
    acts.style.marginTop = '2px';
    var reset = el('button', 'btn btn--sm', subjectId
      ? (zh ? '恢复沿用全局公式' : 'Reset to global formula')
      : T('raw_gpa_reset'));
    reset.type = 'button';
    reset.addEventListener('click', function () {
      ctx.rawOverride = {};
      if (subjectId) {
        var map = Object.assign({}, global.Store.settings().subjectWeights || {});
        delete map[subjectId];
        global.Store.setSettings({ subjectWeights: map });
      } else {
        global.Store.setSettings({
          weights: Object.assign({}, global.CALC.RAW_WEIGHTS_DEFAULT),
          dailyScore: global.CALC.DAILY_DEFAULT
        });
      }
      global.App.refresh();
    });
    acts.appendChild(reset);
    b.appendChild(acts);

    c.appendChild(b);
    return c;
  };

  /* ------------------------------------------------------------------ *
   * Project scores — the latest one for a chosen subject, and the total
   * average across every subject. Two separate tiles, as asked for.
   * ------------------------------------------------------------------ */
  Views.projectTiles = function (res, list, ctx) {
    ctx.projSubject = ctx.projSubject || '';
    var wrap = el('div', 'projgrid');

    /* --- latest project score, per subject --- */
    var t1 = el('div', 'tile');
    t1.appendChild(el('div', 'tile__label', T('grades_project_latest')));

    var pick = el('div', 'projpick');
    var sel = document.createElement('select');
    sel.className = 'input';
    sel.appendChild(new Option(T('grades_project_latest_sub'), ''));
    global.Store.all('subjects').forEach(function (x) {
      var o = new Option(global.Store.subjectName(x.id), x.id);
      if (ctx.projSubject === x.id) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener('change', function () { ctx.projSubject = sel.value; global.App.refresh(); });
    pick.appendChild(sel);
    t1.appendChild(pick);

    var latest = global.CALC.latestProject(list, ctx.projSubject);
    var v1 = el('div', 'tile__value');
    if (latest) {
      var pct = global.CALC.percentOf(latest.score);
      v1.appendChild(document.createTextNode(pct === null ? NIL() : U.round(pct, 2)));
      v1.appendChild(el('small', '', PER100(pct)));
    } else {
      v1.appendChild(document.createTextNode(NIL()));
    }
    t1.appendChild(v1);

    var m1 = el('div', 'tile__meta');
    if (latest) {
      var when = latest.completedAt || latest.dueDate || '';
      m1.textContent = (latest.title || '') +
        (when ? SEP(' · ') + T('grades_project_on') + ' ' + U.formatDateShort(when, global.Store.settings().lang) : '');
    } else {
      m1.textContent = T('grades_project_none');
    }
    t1.appendChild(m1);
    if (latest) {
      var hb1 = el('div', 'hstack');
      hb1.appendChild(global.UI.letterBadge(global.CALC.letterOfScore(latest.score, 'project')));
      if (latest.subjectId) {
        hb1.appendChild(el('span', 'chip chip--outline', global.Store.subjectName(latest.subjectId)));
      }
      t1.appendChild(hb1);
    }
    wrap.appendChild(t1);

    /* --- total average of every project score --- */
    var g = res.byCategory.project;
    var t2 = el('div', 'tile');
    t2.appendChild(el('div', 'tile__label', T('grades_project_total')));
    var v2 = el('div', 'tile__value');
    v2.appendChild(document.createTextNode(g.numberAverage === null ? NIL() : U.round(g.numberAverage, 2)));
    v2.appendChild(el('small', '', PER100(g.numberAverage)));
    t2.appendChild(v2);
    t2.appendChild(el('div', 'tile__meta', T('grades_project_total_sub') + SEP(' · ') + T('grades_counted', { n: g.count })));
    if (g.letterAverage) {
      var hb2 = el('div', 'hstack');
      hb2.appendChild(global.UI.letterBadge(g.letterAverage));
      t2.appendChild(hb2);
    }
    wrap.appendChild(t2);

    return wrap;
  };

  /* ================================================================== */
  /* FINISHED                                                            */
  /* ================================================================== */
  Views.finished = function (ctx) {
    var frag = document.createDocumentFragment();
    var lang = global.Store.settings().lang;
    var done = global.Store.all('homework').filter(function (h) { return h.status === 'done'; });
    var f = ctx.finFilter || { subject: '', category: '', from: '', to: '' };
    var finCut = global.Store.settings().cutoff || '';

    /* The list below is the single source of truth: whatever is on this page
       is exactly what the averages are computed from. The filters are the only
       thing that narrows it — nothing is dropped from the maths behind the
       user's back, so the "counted" figure always equals the rows shown. */
    var list = done.filter(function (h) {
      if (f.subject && h.subjectId !== f.subject) return false;
      if (f.category && h.category !== f.category) return false;
      var day = (h.completedAt || h.dueDate || '').slice(0, 10);
      /* The cutoff applies here exactly as on Grades, so both pages count
         the same records and the note above the list is true. */
      if (finCut && day && day < finCut) return false;
      if (f.from && day && day < f.from) return false;
      if (f.to && day && day > f.to) return false;
      return true;
    });
    list.sort(function (a, b) {
      return (b.completedAt || '') < (a.completedAt || '') ? -1 : 1;
    });

    /* The cutoff was applied to the list above; passing it again is a no-op,
       so it stays off here and the totals equal the rows shown. */
    var opts = {
      cutoff: '', from: f.from, to: f.to,
      method: global.Store.settings().method, examMethod: global.Store.settings().examMethod
    };
    var res = global.CALC.compute(list, opts);

    /* Mixed average with letter-only records and no chosen policy yet:
       surface the chooser inline (non-blocking), once the body exists. */
    var lvNotice = Views.letterValueNotice(list);

    /* The user picks which average leads the headline; both stay visible. */
    var avgMode = global.Store.settings().avgMode === 'letter' ? 'letter' : 'number';

    var finSettings = global.Store.settings();
    var rawWeights = global.CALC.normaliseRawWeights(finSettings.weights);
    var rawScore = global.CALC.rawGpaScore(
      global.CALC.rawParts(res, { daily: finSettings.dailyScore }), rawWeights);

    /* headline card */
    var head = card(T('fin_title'), 'check');
    var note = el('div', 'card__note');
    note.appendChild(global.UI.icon('warn', 15));
    note.appendChild(el('span', '', Views.cutoffNote('title')));
    head.appendChild(note);

    var hb = el('div', 'card__body');
    /* A bento, not three equal columns: two small measures and one wide hero.
       Equal columns say "these three matter the same"; they don't. The RAW
       score is the headline, so it gets half the row. */
    var grid = el('div', 'bento finished-hero');

    /* Mode toggle lives in the hero tile's label row. */
    var modeSeg = el('div', 'avgmode-seg');
    [['number', 'grades_number_avg'], ['letter', 'grades_letter_avg']].forEach(function (o) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = T(o[1]);
      if (avgMode === o[0]) b.classList.add('is-active');
      b.addEventListener('click', function () {
        global.Store.setSettings({ avgMode: o[0] });
        if (global.App && global.App.refresh) global.App.refresh();
      });
      modeSeg.appendChild(b);
    });

    var t1 = el('div', 'tile bento__w3' + (avgMode === 'number' ? ' tile--accent' : ''));
    var t1label = el('div', 'tile__label', T('grades_number_avg'));
    t1.appendChild(t1label);
    var v1 = el('div', 'tile__value');
    v1.appendChild(document.createTextNode(res.total.numberAverage === null ? NIL() : U.round(res.total.numberAverage, 2)));
    v1.appendChild(el('small', '', PER100(res.total.numberAverage)));
    t1.appendChild(v1);
    t1.appendChild(el('div', 'tile__meta', T('grades_counted', { n: res.total.count })));
    grid.appendChild(t1);

    var t2 = el('div', 'tile bento__w3' + (avgMode === 'letter' ? ' tile--accent' : ''));
    t2.appendChild(el('div', 'tile__label', T('grades_letter_avg')));
    var v2 = el('div', 'tile__value');
    v2.appendChild(global.UI.letterBadge(res.total.letterAverage, { large: true }));
    t2.appendChild(v2);
    t2.appendChild(el('div', 'tile__meta', Views.cutoffNote('short')));
    grid.appendChild(t2);

    var t3 = el('div', 'tile tile--accent bento__w6');
    t3.appendChild(el('div', 'tile__label', T('raw_gpa_score')));
    var v3 = el('div', 'tile__value');
    v3.style.fontSize = 'var(--t-3xl)';
    v3.appendChild(document.createTextNode(rawScore.percent === null ? NIL() : U.round(rawScore.percent, 2)));
    v3.appendChild(el('small', '', PER100(rawScore.percent)));
    t3.appendChild(v3);
    var m3 = el('div', 'tile__meta');
    m3.textContent = rawScore.letter
      ? G(T('raw_gpa_letter') + ': ' + rawScore.letter + SEP(' · ') + T('raw_gpa_points') + ': ' + rawScore.points.toFixed(1),
          T('gn_letter_points', { l: rawScore.letter, p: rawScore.points.toFixed(1) }))
      : T('grades_exam_note');
    t3.appendChild(m3);
    grid.appendChild(t3);

    /* Which average leads is the user's call; both remain on screen. */
    var modeRow = el('div', 'avgmode-row');
    modeRow.appendChild(el('span', 'avgmode-row__label', T('avg_mode_label')));
    modeRow.appendChild(modeSeg);
    if (res.total.letterOnly > 0) {
      var lvNote = el('span', 'avgmode-row__note', T('avg_letter_only_note', { n: res.total.letterOnly }));
      modeRow.appendChild(lvNote);
    }
    hb.appendChild(modeRow);

    if (lvNotice) hb.appendChild(lvNotice);

    hb.appendChild(grid);

    /* category breakdown */
    hb.appendChild(el('div', 'section-title', T('grades_cat_breakdown')));
    hb.style.display = 'flex';
    hb.style.flexDirection = 'column';
    hb.style.gap = '12px';
    var cats = el('div', 'grid4');
    [['homework', 'grades_hw_avg'], ['test', 'grades_test_avg'],
     ['project', 'grades_project_avg'], ['exam', 'grades_exam_avg']].forEach(function (p) {
      var g = res.byCategory[p[0]];
      var t = el('div', 'tile');
      t.appendChild(el('div', 'tile__label', T(p[1])));
      var v = el('div', 'tile__value');
      if (p[0] === 'exam') {
        if (res.examLetterAverage) v.appendChild(global.UI.letterBadge(res.examLetterAverage, { large: true }));
        else v.appendChild(document.createTextNode(NIL()));
      } else {
        v.appendChild(document.createTextNode(g.numberAverage === null ? NIL() : U.round(g.numberAverage, 2)));
        v.appendChild(el('small', '', PER100(g.numberAverage)));
      }
      t.appendChild(v);
      var meta = el('div', 'tile__meta');
      meta.textContent = T('grades_counted', { n: g.count });
      t.appendChild(meta);
      if (g.letterAverage) {
        var hb2 = el('div', 'hstack');
        hb2.appendChild(global.UI.letterBadge(g.letterAverage));
        if (p[0] !== 'exam' && g.weightedAverage !== undefined) {
          hb2.appendChild(el('span', '', T('grades_points') + ': ' + U.round(g.weightedAverage, 2)));
        }
        t.appendChild(hb2);
      }
      cats.appendChild(t);
    });
    hb.appendChild(cats);
    head.appendChild(hb);
    frag.appendChild(head);

    /* project scores — the latest for one subject, and the average over all */
    var pcard = card(T('cat_project_full'), 'star');
    var pb = el('div', 'card__body');
    pb.appendChild(Views.projectTiles(res, list, ctx));
    pcard.appendChild(pb);
    frag.appendChild(pcard);

    /* RAW GPA SCORE */
    frag.appendChild(Views.rawGpaPanel(res, ctx));

    /* filters */
    var fc = card(null, null);
    var fb = el('div', 'card__body card__body--tight');
    var fr = el('div', 'hstack');
    var subjSel = document.createElement('select');
    subjSel.className = 'input';
    subjSel.style.maxWidth = '190px';
    subjSel.appendChild(new Option(T('fin_by_subject') + ': ' + T('all'), ''));
    global.Store.all('subjects').forEach(function (x) {
      var o = new Option(global.Store.subjectName(x.id), x.id);
      if (f.subject === x.id) o.selected = true;
      subjSel.appendChild(o);
    });
    subjSel.addEventListener('change', function () { f.subject = subjSel.value; global.App.refresh(); });
    fr.appendChild(subjSel);

    var catSel = document.createElement('select');
    catSel.className = 'input';
    catSel.style.maxWidth = '170px';
    catSel.appendChild(new Option(T('fin_by_category') + ': ' + T('all'), ''));
    global.Forms.CATS.forEach(function (c) {
      var o = new Option(global.Forms.catLabel(c), c);
      if (f.category === c) o.selected = true;
      catSel.appendChild(o);
    });
    catSel.addEventListener('change', function () { f.category = catSel.value; global.App.refresh(); });
    fr.appendChild(catSel);

    var fromIn = document.createElement('input');
    fromIn.type = 'date'; fromIn.className = 'input'; fromIn.style.maxWidth = '150px';
    fromIn.value = f.from || '';
    fromIn.addEventListener('change', function () { f.from = fromIn.value; global.App.refresh(); });
    var toIn = document.createElement('input');
    toIn.type = 'date'; toIn.className = 'input'; toIn.style.maxWidth = '150px';
    toIn.value = f.to || '';
    toIn.addEventListener('change', function () { f.to = toIn.value; global.App.refresh(); });
    var rangeWrap = el('div', 'hstack');
    rangeWrap.appendChild(el('span', '', T('grades_from')));
    rangeWrap.appendChild(fromIn);
    rangeWrap.appendChild(el('span', '', T('grades_to')));
    rangeWrap.appendChild(toIn);
    fr.appendChild(rangeWrap);

    if (f.from || f.to || f.subject || f.category) {
      var clear = el('button', 'btn btn--sm btn--ghost', T('clear'));
      clear.type = 'button';
      clear.addEventListener('click', function () { ctx.finFilter = { subject: '', category: '', from: '', to: '' }; global.App.refresh(); });
      fr.appendChild(clear);
    }

    fr.appendChild(el('div', 'spacer'));
    var csv = el('button', 'btn btn--sm');
    csv.type = 'button';
    csv.textContent = T('fin_export_csv');
    csv.addEventListener('click', function () { exportFinishedCsv(list); });
    fr.appendChild(csv);
    fb.appendChild(fr);
    fc.appendChild(fb);
    frag.appendChild(fc);

    /* list — already built above, so the rows and the totals can never differ */
    var lc = card(G(T('fin_title') + SEP(' · ') + list.length, T('fin_title')), 'check');
    var lb = el('div', 'card__body card__body--flush');
    if (!list.length) {
      lb.appendChild(global.UI.empty(T('fin_empty')));
    } else {
      var byMonth = {};
      list.forEach(function (h) {
        var mk = (h.completedAt || h.dueDate || 'unknown').slice(0, 7);
        (byMonth[mk] = byMonth[mk] || []).push(h);
      });
      Object.keys(byMonth).sort().reverse().forEach(function (mk) {
        var gh = el('div', 'taskgroup__head');
        gh.appendChild(document.createTextNode(mk === 'unknown' ? T('hw_no_due') : U.monthName(+mk.slice(0, 4), +mk.slice(5, 7) - 1, lang)));
        gh.appendChild(el('span', 'count', G(' · ', ' ') + byMonth[mk].length));
        lb.appendChild(gh);
        var tl = el('div', 'tasklist');
        byMonth[mk].forEach(function (h) {
          var row = taskRow(h);
          /* add the assigned / finished / score strip */
          var strip = el('div', 'task__meta');
          strip.style.marginTop = '2px';
          if (h.assignedDate) strip.appendChild(el('span', '', T('fin_assigned_on') + ' ' + U.formatDateShort(h.assignedDate, lang)));
          if (h.completedAt) strip.appendChild(el('span', '', T('fin_finished_on') + ' ' + U.formatDateShort(h.completedAt, lang)));
          if (h.assignedDate && h.completedAt) {
            var dd = U.diffDays(h.assignedDate, h.completedAt);
            if (dd >= 0) strip.appendChild(el('span', 'chip chip--outline', T('fin_days', { n: dd })));
          }
          var pct = global.CALC.percentOf(h.score);
          if (pct !== null) strip.appendChild(el('span', 'chip chip--outline', U.round(pct, 2) + '%'));
          if (h.score && h.score.value !== undefined) {
            strip.appendChild(el('span', 'chip chip--outline', h.score.value + '/' + h.score.max));
          }
          var mainEl = row.querySelector('.task__main');
          if (mainEl) mainEl.appendChild(strip);
          tl.appendChild(row);
        });
        lb.appendChild(tl);
      });
    }
    lc.appendChild(lb);
    frag.appendChild(lc);

    return frag;
  };

  function exportFinishedCsv(list) {
    var rows = [['Title', 'Subject', 'Category', 'Assigned', 'Finished', 'Score', 'Max', 'Percent', 'Letter']];
    list.forEach(function (h) {
      var pct = global.CALC.percentOf(h.score);
      rows.push([
        h.title,
        global.Store.subjectName(h.subjectId) || '',
        h.category,
        h.assignedDate || '',
        h.completedAt || '',
        h.score && h.score.value !== undefined ? h.score.value : (h.score && h.score.letter) || '',
        h.score && h.score.max !== undefined ? h.score.max : '',
        pct === null ? '' : U.round(pct, 2),
        global.CALC.letterOfScore(h.score, h.category) || ''
      ]);
    });
    var csv = rows.map(function (r) {
      return r.map(function (c) {
        var s = String(c === undefined || c === null ? '' : c);
        return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
      }).join(',');
    }).join('\r\n');
    U.download('sams-planner-finished-' + U.today() + '.csv', '\uFEFF' + csv, 'text/csv;charset=utf-8');
    global.UI.toast(T('toast_saved'), 'ok');
  }

  /* ================================================================== */
  /* GRADES                                                              */
  /* ================================================================== */
  Views.grades = function (ctx) {
    var frag = document.createDocumentFragment();
    var s = global.Store.settings();
    var lang = s.lang;
    var done = global.Store.all('homework').filter(function (h) { return h.status === 'done'; });
    var f = ctx.gradeFilter || (ctx.gradeFilter = { from: '', to: '', subject: '', method: '', examMethod: '' });
    /* An empty method means "follow Settings → Grades", so this page and the
       Finished page agree unless the user picks a method here. */
    var gMethod = f.method || s.method || 'mean';
    var gExamMethod = f.examMethod || s.examMethod || 'points';

    var cutoff = s.cutoff === undefined ? global.CALC.CUTOFF_DEFAULT : s.cutoff;
    var eligibleDone = done.filter(function (h) {
      if (!h || h.status !== 'done') return false;
      var when = h.completedAt || h.dueDate || h.assignedDate || '';
      var day = when ? String(when).slice(0, 10) : '';
      if (cutoff && day && day < cutoff) return false;
      if (f.from && day && day < f.from) return false;
      if (f.to && day && day > f.to) return false;
      return global.CALC.isScored(h);
    });
    var res = global.CALC.compute(eligibleDone, {
      cutoff: '', method: gMethod, examMethod: gExamMethod
    });
    var lvNotice2 = Views.letterValueNotice(eligibleDone);

    /* controls */
    var cc = card(T('grades'), 'chart');
    var cb = el('div', 'card__body');
    if (lvNotice2) cb.appendChild(lvNotice2);
    cb.style.display = 'flex';
    cb.style.flexDirection = 'column';
    cb.style.gap = '14px';

    var fr = el('div', 'hstack');
    var seg = el('div', 'btn-group');
    [['all', 'grades_all_time'], ['custom', 'grades_custom']].forEach(function (o) {
      var b = el('button', null, T(o[1]));
      b.type = 'button';
      var active = (o[0] === 'all' && !f.from && !f.to) || (o[0] === 'custom' && (f.from || f.to));
      if (active) b.classList.add('is-active');
      b.addEventListener('click', function () {
        if (o[0] === 'all') { f.from = ''; f.to = ''; }
        else { if (!f.from) f.from = s.cutoff; if (!f.to) f.to = U.today(); }
        global.App.refresh();
      });
      seg.appendChild(b);
    });
    fr.appendChild(seg);

    var fromIn = document.createElement('input');
    fromIn.type = 'date'; fromIn.className = 'input'; fromIn.style.maxWidth = '150px'; fromIn.value = f.from || '';
    fromIn.addEventListener('change', function () { f.from = fromIn.value; global.App.refresh(); });
    var toIn = document.createElement('input');
    toIn.type = 'date'; toIn.className = 'input'; toIn.style.maxWidth = '150px'; toIn.value = f.to || '';
    toIn.addEventListener('change', function () { f.to = toIn.value; global.App.refresh(); });
    var customRange = !!(f.from || f.to);
    fromIn.hidden = !customRange; toIn.hidden = !customRange;
    fr.classList.add('grades-filters');
    fr.appendChild(fromIn); fr.appendChild(toIn);

    var subjSel = document.createElement('select');
    subjSel.className = 'input'; subjSel.style.maxWidth = '190px';
    subjSel.appendChild(new Option(T('grades_total'), ''));
    global.Store.all('subjects').forEach(function (x) {
      var o = new Option(global.Store.subjectName(x.id), x.id);
      if (f.subject === x.id) o.selected = true;
      subjSel.appendChild(o);
    });
    subjSel.addEventListener('change', function () { f.subject = subjSel.value; global.App.refresh(); });
    fr.appendChild(subjSel);

    var methodSel = document.createElement('select');
    methodSel.className = 'input'; methodSel.style.maxWidth = '190px';
    [['mean', 'grades_method_mean'], ['weighted', 'grades_method_weighted']].forEach(function (m) {
      var o = new Option(T(m[1]), m[0]);
      if (gMethod === m[0]) o.selected = true;
      methodSel.appendChild(o);
    });
    methodSel.addEventListener('change', function () { f.method = methodSel.value; global.App.refresh(); });
    fr.appendChild(methodSel);

    var gpaBridge = el('button', 'ctxbridges__chip');
    gpaBridge.type = 'button';
    gpaBridge.appendChild(global.UI.icon('calc', 14));
    gpaBridge.appendChild(document.createTextNode(lang === 'zh' ? 'SHSID GPA 计算' : 'SHSID GPA'));
    gpaBridge.addEventListener('click', function () { global.App.go('tool', 'gpacalc'); });
    fr.appendChild(gpaBridge);

    cb.appendChild(fr);

    /* headline */
    var target = f.subject ? res.bySubject[f.subject] : res.total;
    if (f.subject && !target) target = res.total;

    var hg = el('div', 'grid4 grades-hero');
    /* One hero per row, not two. The gradient is the row's single headline and
       here that headline is the RAW GPA SCORE — the same object that leads the
       Finished page — so the filtered average beside it gets the tinted, flat
       treatment instead of a second competing gradient. */
    var tA = el('div', 'tile tile--accent-soft');
    tA.appendChild(el('div', 'tile__label', f.subject ? T('grades_subject') : T('grades_total')));
    var vA = el('div', 'tile__value');
    vA.appendChild(document.createTextNode(target.numberAverage === null ? NIL() : U.round(target.numberAverage, 2)));
    vA.appendChild(el('small', '', PER100(target.numberAverage)));
    tA.appendChild(vA);
    tA.appendChild(el('div', 'tile__meta', T('grades_counted', { n: target.count })));
    hg.appendChild(tA);

    var tB = el('div', 'tile');
    tB.appendChild(el('div', 'tile__label', T('grades_letter_avg')));
    var vB = el('div', 'tile__value');
    vB.appendChild(global.UI.letterBadge(target.letterAverage, { large: true }));
    tB.appendChild(vB);
    tB.appendChild(el('div', 'tile__meta', G(T('grades_number_avg') + ' \u2192 ' + T('grades_letter_avg'), T('gn_number_to_letter'))));
    hg.appendChild(tB);

    var subjectRes = f.subject
      ? global.CALC.compute(eligibleDone.filter(function (h) { return h.subjectId === f.subject; }), {
          cutoff: '', method: gMethod, examMethod: gExamMethod
        })
      : res;
    var gradeRawWeights = f.subject && global.CALC.weightsForSubject
      ? global.CALC.weightsForSubject(f.subject, s)
      : global.CALC.normaliseRawWeights(s.weights);
    var gradeRaw = global.CALC.rawGpaScore(
      global.CALC.rawParts(subjectRes, { daily: s.dailyScore }), gradeRawWeights);

    var tC = el('div', 'tile tile--accent');
    tC.appendChild(el('div', 'tile__label', T('raw_gpa_score')));
    var vC = el('div', 'tile__value');
    vC.appendChild(document.createTextNode(gradeRaw.percent === null ? NIL() : U.round(gradeRaw.percent, 2)));
    vC.appendChild(el('small', '', PER100(gradeRaw.percent)));
    tC.appendChild(vC);
    tC.appendChild(el('div', 'tile__meta', gradeRaw.letter
      ? G(T('raw_gpa_letter') + ': ' + gradeRaw.letter + SEP(' · ') + T('raw_gpa_points') + ': ' + gradeRaw.points.toFixed(1),
          T('gn_letter_points', { l: gradeRaw.letter, p: gradeRaw.points.toFixed(1) }))
      : T('grades_exam_note')));
    hg.appendChild(tC);

    var tD = el('div', 'tile');
    tD.appendChild(el('div', 'tile__label', T('grades_points')));
    /* "Mean of percentages" has no weighted average, but it still knows the
       raw points. Showing "—" as the headline while 362 / 420 sat underneath
       read as a broken tile, so fall back to the points percentage. */
    var ptsKnown = target.earned !== undefined && target.possible;
    var ptsHead = target.weightedAverage !== undefined ? target.weightedAverage
      : (ptsKnown ? (target.earned / target.possible) * 100 : null);
    var vD = el('div', 'tile__value');
    vD.appendChild(document.createTextNode(ptsHead === null || ptsHead === undefined ? NIL() : U.round(ptsHead, 2)));
    tD.appendChild(vD);
    tD.appendChild(el('div', 'tile__meta', ptsKnown ? (U.round(target.earned, 1) + ' / ' + U.round(target.possible, 1)) : ''));
    hg.appendChild(tD);
    cb.appendChild(hg);
    cb.appendChild(Views.gpaDisclaimer());
    cc.appendChild(cb);
    frag.appendChild(cc);

    if (res.counted === 0) {
      var e = card(null, null);
      var eb = el('div', 'card__body');
      eb.appendChild(global.UI.empty(T('grades_no_data')));
      e.appendChild(eb);
      frag.appendChild(e);
      return frag;
    }

    /* category + exam detail */
    var dc = card(T('grades_cat_breakdown'), 'chart');
    var db = el('div', 'card__body');
    db.style.display = 'flex';
    db.style.flexDirection = 'column';
    db.style.gap = '14px';

    var cg = el('div', 'grid4');
    [['homework', 'grades_hw_avg'], ['test', 'grades_test_avg'],
     ['project', 'grades_project_avg'], ['exam', 'grades_exam_avg']].forEach(function (p) {
      var g = res.byCategory[p[0]];
      var t = el('div', 'tile');
      t.appendChild(el('div', 'tile__label', T(p[1])));
      var v = el('div', 'tile__value');
      if (p[0] === 'exam') {
        if (res.examLetterAverage) v.appendChild(global.UI.letterBadge(res.examLetterAverage, { large: true }));
        else v.appendChild(document.createTextNode(NIL()));
      } else {
        v.appendChild(document.createTextNode(g.numberAverage === null ? NIL() : U.round(g.numberAverage, 2)));
        v.appendChild(el('small', '', PER100(g.numberAverage)));
      }
      t.appendChild(v);
      t.appendChild(el('div', 'tile__meta', T('grades_counted', { n: g.count })));
      if (p[0] === 'exam') t.appendChild(el('div', 'tile__meta', T('grades_exam_note')));
      cg.appendChild(t);
    });
    db.appendChild(cg);

    /* exam letters, itemised */
    if (res.byCategory.exam.count) {
      db.appendChild(el('div', 'section-title', T('cat_exam_full')));
      var examList = eligibleDone.filter(function (h) { return h.category === 'exam'; })
        .sort(function (a, b) { return (a.completedAt || '') < (b.completedAt || '') ? -1 : 1; });
      var ekv = el('div', 'kv');
      examList.forEach(function (h) {
        var r = el('div', 'kv__row');
        r.appendChild(el('span', 'kv__k', h.title));
        var mid = el('span', 'kv__v');
        mid.style.display = 'flex';
        mid.style.alignItems = 'center';
        mid.style.gap = '8px';
        mid.appendChild(el('span', '', U.formatDateShort(h.completedAt || h.dueDate, lang)));
        mid.appendChild(el('span', '', T('subject') + ': ' + (global.Store.subjectName(h.subjectId) || G('—', T('gn_none')))));
        mid.appendChild(global.UI.letterBadge(h.score && h.score.letter));
        r.appendChild(mid);
        ekv.appendChild(r);
      });
      db.appendChild(ekv);
    }

    /* letter distribution */
    db.appendChild(el('div', 'section-title', T('grades_letter_dist')));
    var totalDist = 0;
    global.CALC.LETTERS.forEach(function (l) { totalDist += res.distribution[l] || 0; });
    var dist = el('div', 'distbar');
    global.CALC.LETTERS.forEach(function (l) {
      var n = res.distribution[l] || 0;
      if (!n) return;
      var i = el('i', 'lg-' + l.replace('+', 'p').replace('-', 'm'), String(n));
      i.style.width = (n / totalDist * 100) + '%';
      dist.appendChild(i);
    });
    db.appendChild(dist);

    dc.appendChild(db);
    frag.appendChild(dc);

    /* project scores — latest per subject, and the average over all */
    var projList = eligibleDone;
    var pc = card(T('cat_project_full'), 'star');
    var pcb = el('div', 'card__body');
    pcb.appendChild(Views.projectTiles(res, projList, ctx));
    pc.appendChild(pcb);
    frag.appendChild(pc);

    /* RAW GPA SCORE (uses active subject's independent formula when filtered by subject) */
    frag.appendChild(Views.rawGpaPanel(subjectRes, ctx, true, f.subject || ''));

    /* trend */
    var months = Object.keys(res.byMonth).sort();
    if (months.length >= 2) {
      var tc = card(T('grades_trend'), 'chart');
      var tb = el('div', 'card__body');
      tb.appendChild(lineChart(months.map(function (m) {
        return { label: U.monthName(+m.slice(0, 4), +m.slice(5, 7) - 1, lang).split(' ')[0], value: res.byMonth[m].numberAverage };
      }), 0, 100));
      tc.appendChild(tb);
      frag.appendChild(tc);
    }

    /* per subject */
    var sc = card(T('grades_by_subject'), 'book');
    var sb = el('div', 'card__body card__body--flush');
    var subs = global.Store.all('subjects').filter(function (x) { return res.bySubject[x.id]; });
    if (!subs.length) sb.appendChild(global.UI.empty(T('grades_no_data')));
    subs.sort(function (a, b) {
      var va = res.bySubject[a.id].numberAverage || 0, vb = res.bySubject[b.id].numberAverage || 0;
      return vb - va;
    });
    subs.forEach(function (subj, idx) {
      var g = res.bySubject[subj.id];
      /* The row and its detail are siblings, so expanding one does not rebuild
         the page: the chevron used to set a filter and re-render, which looked
         like nothing had happened because the list was rebuilt in place. */
      var wrapRow = el('div', 'subjwrap');
      var r = el('div', 'subjrow');
      r.setAttribute('role', 'button');
      r.setAttribute('tabindex', '0');
      r.setAttribute('aria-expanded', 'false');
      var dot = el('div', 'subjrow__dot');
      dot.style.background = subj.color || U.colorFor(subj.name);
      r.appendChild(dot);
      var m = el('div');
      m.style.flex = '1 1 auto';
      m.style.minWidth = '0';
      m.appendChild(el('div', 'subjrow__name', global.Store.subjectName(subj.id)));
      var subOv = global.CALC.subjectOverall ? global.CALC.subjectOverall(subj.id, eligibleDone, s, { cutoff: '', method: gMethod, examMethod: gExamMethod }) : null;
      var hasCustomF = !!(s.subjectWeights && s.subjectWeights[subj.id]);
      var meta = el('div', 'subjrow__meta');
      meta.textContent = T('grades_counted', { n: g.count }) +
        (subOv && subOv.percent !== null ? SEP(' · ') + (lang === 'zh' ? '总评 ' : 'Overall ') + U.round(subOv.percent, 1) + '%' : '') +
        (hasCustomF ? SEP(' · ') + (lang === 'zh' ? '独立公式' : 'Custom formula') : '') +
        (idx === 0 ? SEP('  ·  ') + T('grades_best') : '');
      m.appendChild(meta);
      r.appendChild(m);
      var fBtn = el('button', 'btn btn--xs btn--soft', lang === 'zh' ? '公式' : 'Formula');
      fBtn.type = 'button';
      fBtn.title = lang === 'zh' ? '自定义该科目总评公式' : 'Customize overall grade formula for this subject';
      fBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        f.subject = subj.id;
        global.App.refresh();
      });
      r.appendChild(fBtn);
      var ring = global.UI.progressRing(g.numberAverage || 0, 42, g.numberAverage === null ? G('—', '') : U.round(g.numberAverage, 0));
      r.appendChild(ring);
      if (g.letterAverage) r.appendChild(global.UI.letterBadge(g.letterAverage));

      var edit = el('button', 'iconbtn subjrow__chev');
      edit.type = 'button';
      edit.setAttribute('aria-label', T('grades_open_subject'));
      edit.appendChild(global.UI.icon('chevronDown', 16));
      r.appendChild(edit);

      /* ---- the panel ---- */
      var detail = el('div', 'subjdetail');
      detail.hidden = true;

      var mine = eligibleDone.filter(function (h) { return h.subjectId === subj.id; });
      var cats = el('div', 'subjdetail__cats');
      [['homework', 'grades_hw_avg'], ['test', 'grades_test_avg'],
       ['project', 'grades_project_avg'], ['exam', 'grades_exam_avg']].forEach(function (c) {
        var items = mine.filter(function (h) { return global.CALC.categoryOf(h) === c[0]; });
        var pcts = [];
        items.forEach(function (h) { var p = global.CALC.itemPercent(h); if (p !== null) pcts.push(p); });
        var avg = pcts.length ? pcts.reduce(function (a, b) { return a + b; }, 0) / pcts.length : null;
        var t = el('div', 'subjdetail__tile');
        t.appendChild(el('div', 'subjdetail__label', T(c[1])));
        var v = el('div', 'subjdetail__value');
        if (c[0] === 'exam' && !pcts.length) {
          var last = items.filter(function (h) { return h.score && h.score.letter; }).pop();
          v.textContent = last ? last.score.letter : NIL();
        } else {
          v.textContent = avg === null ? NIL() : U.round(avg, 1);
          if (avg !== null) v.appendChild(el('small', '', '/100'));
        }
        t.appendChild(v);
        t.appendChild(el('div', 'subjdetail__meta', T('grades_counted', { n: items.length })));
        cats.appendChild(t);
      });
      detail.appendChild(cats);

      var scored = mine.filter(function (h) { return global.CALC.itemPercent(h) !== null; })
        .sort(function (a, b) { return (b.completedAt || '') < (a.completedAt || '') ? -1 : 1; })
        .slice(0, 6);
      if (scored.length) {
        var list = el('div', 'kv subjdetail__list');
        scored.forEach(function (h) {
          var row = el('div', 'kv__row');
          row.appendChild(el('span', 'kv__k', h.title));
          var v = el('span', 'kv__v');
          v.style.display = 'flex';
          v.style.alignItems = 'center';
          v.style.gap = '8px';
          v.appendChild(el('span', 'subjdetail__date', U.formatDateShort(h.completedAt || h.dueDate, lang)));
          v.appendChild(el('span', '', U.round(global.CALC.itemPercent(h), 1) + '%'));
          if (h.score && h.score.letter) v.appendChild(global.UI.letterBadge(h.score.letter));
          row.appendChild(v);
          list.appendChild(row);
        });
        detail.appendChild(list);
      }

      var acts = el('div', 'hstack subjdetail__acts');
      var only = el('button', 'btn btn--sm', T('grades_only_subject'));
      only.type = 'button';
      only.addEventListener('click', function () {
        ctx.gradeFilter.subject = subj.id;
        global.App.refresh();
      });
      acts.appendChild(only);
      var fin = el('button', 'btn btn--sm btn--ghost', T('grades_view_finished'));
      fin.type = 'button';
      fin.addEventListener('click', function () {
        ctx.finFilter = { subject: subj.id, category: '', from: '', to: '' };
        global.App.go('finished');
      });
      acts.appendChild(fin);
      detail.appendChild(acts);

      function toggle(force) {
        var open = force === undefined ? detail.hidden : !!force;
        detail.hidden = !open;
        wrapRow.classList.toggle('is-open', open);
        r.setAttribute('aria-expanded', open ? 'true' : 'false');
      }
      edit.addEventListener('click', function (e) { e.stopPropagation(); toggle(); });
      r.addEventListener('click', function (e) {
        if (e.target.closest('button')) return;
        toggle();
      });
      r.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
      });

      wrapRow.appendChild(r);
      wrapRow.appendChild(detail);
      sb.appendChild(wrapRow);
    });
    sc.appendChild(sb);
    frag.appendChild(sc);

    /* what-if */
    var wic = card(T('grades_whatif'), 'target');
    var wib = el('div', 'card__body');
    wib.style.display = 'flex';
    wib.style.flexDirection = 'column';
    wib.style.gap = '12px';
    var wihint = el('p', '', T('grades_whatif_hint'));
    wihint.style.fontSize = '12.5px';
    wihint.style.color = 'var(--text-faint)';
    wib.appendChild(wihint);

    var wrow = el('div', 'hstack');
    var tgtIn = document.createElement('input');
    tgtIn.type = 'number'; tgtIn.className = 'input'; tgtIn.style.maxWidth = '110px';
    tgtIn.value = '90';
    var tgtField = el('label', 'field');
    tgtField.appendChild(el('span', 'field__label', T('grades_target')));
    tgtField.appendChild(tgtIn);
    wrow.appendChild(tgtField);

    var out = el('div', 'banner');
    out.style.flex = '1 1 220px';
    wib.appendChild(wrow);
    wib.appendChild(out);

    function recompute() {
      var pcts = [];
      done.forEach(function (h) {
        /* Same record set as the headline above (CALC.compute's filter). */
        var when = String(h.completedAt || h.dueDate || h.assignedDate || '').slice(0, 10);
        if (s.cutoff && when && when < s.cutoff) return;
        if (f.from && when && when < f.from) return;
        if (f.to && when && when > f.to) return;
        if (f.subject && h.subjectId !== f.subject) return;
        var p = global.CALC.itemPercent(h);
        if (p !== null) pcts.push(p);
      });
      /* 0 is a real target; only a blank box means the default 90. */
      var targetVal = clampPct(tgtIn.value, 90);
      var r = global.CALC.whatIf(pcts, targetVal, 1);
      out.innerHTML = '';
      out.className = 'banner ' + (r.achievable ? '' : 'banner--warn');
      if (r.need <= 0) {
        out.textContent = T('grades_reached');
      } else if (!r.achievable) {
        out.textContent = T('grades_need') + ' ' + U.round(r.need, 2) + '%' + G(' — ', global.I18N.getLang() === 'zh' ? '。' : '. ') + T('grades_impossible');
      } else {
        out.textContent = T('grades_need') + ' ' + U.round(r.need, 2) + '% ' + T('grades_on_next') + ' ' + T('cat_homework').toLowerCase() + '.';
      }
    }
    tgtIn.addEventListener('input', recompute);
    recompute();
    wic.appendChild(wib);
    frag.appendChild(wic);

    /* scale reference */
    var rc = card(T('set_scale'), 'star');
    var rb = el('div', 'card__body');
    var kv = el('div', 'kv');
    global.CALC.BANDS.forEach(function (b) {
      var r = el('div', 'kv__row');
      r.appendChild(global.UI.letterBadge(b.letter));
      r.appendChild(el('span', '', global.CALC.bandLabel(b)));
      var v = el('span', 'kv__v');
      v.textContent = T('unit_pts', { n: b.points.toFixed(1) });
      r.appendChild(v);
      kv.appendChild(r);
    });
    rb.appendChild(kv);
    rc.appendChild(rb);
    frag.appendChild(rc);

    return frag;
  };

  /* ------------------------------------------------------------------ */
  /* Tiny SVG line chart                                                 */
  /* ------------------------------------------------------------------ */
  function lineChart(points, min, max) {
    var W = 640, H = 190, PAD = 30;
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'chart');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.setAttribute('preserveAspectRatio', 'none');

    var vals = points.map(function (p) { return p.value; }).filter(function (v) { return v !== null && v !== undefined; });
    if (!vals.length) return svg;
    var lo = min !== undefined ? min : Math.min.apply(null, vals) - 5;
    var hi = max !== undefined ? max : Math.max.apply(null, vals) + 5;
    if (hi === lo) hi = lo + 1;

    function x(i) { return PAD + (points.length === 1 ? (W - PAD * 2) / 2 : i * (W - PAD * 2) / (points.length - 1)); }
    function y(v) { return H - PAD - ((v - lo) / (hi - lo)) * (H - PAD * 2); }

    for (var g = 0; g <= 4; g++) {
      var val = lo + (hi - lo) * g / 4;
      var ln = document.createElementNS(ns, 'line');
      ln.setAttribute('x1', PAD); ln.setAttribute('x2', W - PAD);
      ln.setAttribute('y1', y(val)); ln.setAttribute('y2', y(val));
      ln.setAttribute('class', 'chart__grid');
      svg.appendChild(ln);
      var tx = document.createElementNS(ns, 'text');
      tx.setAttribute('x', 2); tx.setAttribute('y', y(val) + 3);
      tx.setAttribute('class', 'chart__label');
      tx.textContent = U.round(val, 0);
      svg.appendChild(tx);
    }

    var d = '', a = '';
    points.forEach(function (p, i) {
      if (p.value === null || p.value === undefined) return;
      d += (d ? ' L' : 'M') + x(i) + ' ' + y(p.value);
    });
    a = d + ' L' + x(points.length - 1) + ' ' + (H - PAD) + ' L' + x(0) + ' ' + (H - PAD) + ' Z';

    var area = document.createElementNS(ns, 'path');
    area.setAttribute('d', a);
    area.setAttribute('class', 'chart__area');
    svg.appendChild(area);

    var path = document.createElementNS(ns, 'path');
    path.setAttribute('d', d);
    path.setAttribute('class', 'chart__line');
    svg.appendChild(path);

    points.forEach(function (p, i) {
      if (p.value === null || p.value === undefined) return;
      var c = document.createElementNS(ns, 'circle');
      c.setAttribute('cx', x(i)); c.setAttribute('cy', y(p.value)); c.setAttribute('r', 3.5);
      c.setAttribute('class', 'chart__dot');
      svg.appendChild(c);
      var t = document.createElementNS(ns, 'text');
      t.setAttribute('x', x(i)); t.setAttribute('y', H - 10);
      t.setAttribute('text-anchor', 'middle');
      t.setAttribute('class', 'chart__label');
      t.textContent = p.label;
      svg.appendChild(t);
    });

    return svg;
  }
  Views.lineChart = lineChart;

  /* ================================================================== */
  /* RELEASE NOTES                                                       */
  /* ================================================================== */
  /* Every version the app has ever been, not just the newest. A changelog
     that only shows the last release is a marketing page; this one is the
     project's memory, and it is generated from the same file that stamps the
     build so it cannot quietly leave a version out. */
  Views.changelog = function () {
    var frag = document.createDocumentFragment();
    var lang = global.Store.settings().lang;
    var list = (global.RELEASES || []).slice();

    var c = card(null, 'flag');
    c.classList.add('relhead');
    var b = el('div', 'card__body relhead__body');
    var latest = list[0] || {};
    b.appendChild(el('div', 'relhead__label', T('v_test') + ' ' + (latest.version || global.APP_VERSION || '')));
    b.appendChild(el('div', 'relhead__name', (latest.title && (latest.title[lang] || latest.title.en)) || ''));
    b.appendChild(el('div', 'relhead__meta',
      (latest.date ? U.formatDate(latest.date, lang, { day: 'numeric', month: 'long', year: 'numeric' }) : '') +
      SEP('  \u00b7  ') + (latest.build || global.APP_BUILD || '')));
    var relAct = el('div', 'relhead__actions');
    var updStatus = el('span', 'relhead__status');
    var checkBtn = el('button', 'btn btn--sm btn--primary');
    checkBtn.type = 'button';
    checkBtn.appendChild(global.UI.icon('refresh', 14));
    checkBtn.appendChild(document.createTextNode(T('upd_check')));
    checkBtn.addEventListener('click', function () {
      if (!global.Update || !global.Update.check) return;
      checkBtn.disabled = true;
      updStatus.textContent = T('upd_checking');
      global.Update.check().then(function (r) {
        checkBtn.disabled = false;
        if (!r || !r.ok) {
          updStatus.textContent = T('upd_cannot_check');
          return;
        }
        if (r.behind) {
          updStatus.textContent = T('update_ready', { v: r.version || r.latest });
          if (global.App && global.App.go) global.App.go('tool', 'update');
        } else {
          updStatus.textContent = T('upd_uptodate') + SEP(' \u00b7 ') + (global.APP_VERSION || r.current);
          global.UI.toast(G(T('upd_uptodate') + ' \u2014 ' + (global.APP_VERSION || r.current), T('updates_uptodate', { v: global.APP_VERSION || r.current })), 'ok');
        }
      });
    });
    var centerBtn = el('button', 'btn btn--sm');
    centerBtn.type = 'button';
    centerBtn.appendChild(global.UI.icon('download', 14));
    centerBtn.appendChild(document.createTextNode(T('upd_open_center')));
    centerBtn.addEventListener('click', function () {
      if (global.App && global.App.go) global.App.go('tool', 'update');
    });
    relAct.appendChild(checkBtn);
    relAct.appendChild(centerBtn);
    relAct.appendChild(updStatus);
    b.appendChild(relAct);
    c.appendChild(b);
    frag.appendChild(c);

    var wrap = el('div', 'rellist');
    list.forEach(function (r, i) {
      var row = el('div', 'rel');
      var rail = el('div', 'rel__rail');
      rail.appendChild(el('span', 'rel__dot' + (i === 0 ? ' rel__dot--now' : '')));
      row.appendChild(rail);

      var main = el('div', 'rel__main');
      var head = el('div', 'rel__head');
      var chip = el('span', 'rel__ver' + (i === 0 ? ' rel__ver--now' : ''), r.version || '');
      head.appendChild(chip);
      head.appendChild(el('span', 'rel__title', (r.title && (r.title[lang] || r.title.en)) || ''));
      head.appendChild(el('span', 'rel__date', r.date ? U.formatDateShort(r.date, lang) : ''));
      main.appendChild(head);

      var notes = (r.notes && (r.notes[lang] || r.notes.en)) || [];
      var ul = el('ul', 'rel__notes');
      notes.forEach(function (n) { ul.appendChild(el('li', '', n)); });
      main.appendChild(ul);
      row.appendChild(main);
      wrap.appendChild(row);
    });
    frag.appendChild(wrap);
    if (global.__RELEASES_PARTIAL) {
      var failed = global.App && global.App.releaseLoadFailed;
      var more = el('div', 'relhead__meta', failed
        ? (lang === 'zh' ? '完整版本历史暂时无法加载。' : 'Full version history is temporarily unavailable.')
        : (lang === 'zh' ? '正在载入完整版本历史…' : 'Loading full version history…'));
      more.style.cssText = 'text-align:center;padding:12px 0;opacity:.85;';
      frag.appendChild(more);
      if (global.App && global.App.ensureReleaseLoaded) {
        function loadHistory() {
          global.App.releaseLoadFailed = false;
          global.App.ensureReleaseLoaded(function () {
            if (global.App && global.App.state.view === 'changelog' && global.App.refresh) global.App.refresh();
          });
        }
        if (failed) {
          var retry = el('button', 'btn btn--sm', lang === 'zh' ? '重试' : 'Retry');
          retry.type = 'button';
          retry.addEventListener('click', function () { retry.disabled = true; loadHistory(); });
          more.appendChild(retry);
        } else loadHistory();
      }
    }
    return frag;
  };

  global.Views = Views;
})(window);
