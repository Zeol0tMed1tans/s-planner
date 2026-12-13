/* S-Planner — Records, Learning, AI and Utility tools */
(function (global) {
  'use strict';
  /* SEP(a): a separator built in JS; a comma in the GNOME skin. */
  var SEP = function (a) { return global.I18N.sep(a); };

  var Tools = global.Tools;
  var U = global.U;
  var SC = global.SCICALC;
  var T = function (k, v) { return global.I18N.t(k, v); };
  var ZH = function () { return global.I18N.getLang() === 'zh'; };
  var el = Tools.el;
  function card(t, i) { return global.Views.card(t, i); }

  /* ================================================================== */
  /* RECORDS                                                             */
  /* ================================================================== */

  Tools.register({
    id: 'subjects', group: 'records', icon: 'book', accent: '#3b82f6',
    title: { en: 'Subjects', zh: '科目管理' },
    desc: { en: 'Add subjects, teachers and colours', zh: '添加科目、老师与颜色' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = card(T('subjects'), 'book');
      var h = c.querySelector('.card__head');
      var add = el('button', 'btn btn--sm btn--primary');
      add.type = 'button';
      add.appendChild(global.UI.icon('plus', 14));
      add.appendChild(document.createTextNode(T('subject_new')));
      add.addEventListener('click', function () { global.Forms.subject(null); });
      /* V8.1.34 — the one-tap reset also lives on the card header, on every
         platform. It used to exist only as a small link at the very bottom
         of a long list, which nobody found. */
      var wipeTop = el('button', 'btn btn--sm btn--ghost');
      wipeTop.type = 'button';
      wipeTop.title = T('subjects_wipe');
      wipeTop.style.color = 'var(--danger)';
      wipeTop.setAttribute('aria-label', T('subjects_wipe'));
      wipeTop.appendChild(global.UI.icon('trash', 15));
      wipeTop.appendChild(document.createTextNode(ZH() ? '清空' : 'Clear all'));
      wipeTop.addEventListener('click', function () {
        global.UI.confirm({
          title: T('subjects_wipe'),
          message: T('subjects_wipe_body'),
          confirmText: T('subjects_wipe'),
          danger: true
        }).then(function (ok) {
          if (!ok) return;
          global.Store.snapshot('pre-subjects-wipe');
          global.Store.all('subjects').forEach(function (sx) { global.Store.remove('subjects', sx.id); });
          global.Store.all('timetable').forEach(function (l) { global.Store.remove('timetable', l.id); });
          global.App.refresh();
          global.UI.toast(T('subjects_wiped'), 'ok');
        });
      });
      h.appendChild(wipeTop);
      var selection = {};
      var selectAll = el('button', 'btn btn--sm btn--soft', ZH() ? '全选' : 'Select all');
      selectAll.type = 'button';
      var batch = el('button', 'btn btn--sm btn--soft', ZH() ? '完全删除所选' : 'Delete selected for all');
      batch.type = 'button'; batch.disabled = true;
      function updateSelection() {
        var ids = Object.keys(selection).filter(function (id) { return selection[id] && global.Store.get('subjects', id); });
        batch.disabled = !ids.length;
        batch.textContent = (ZH() ? '完全删除 ' : 'Delete for all ') + ids.length;
        selectAll.textContent = ids.length === subs.length && ids.length ? (ZH() ? '清除选择' : 'Clear selection') : (ZH() ? '全选' : 'Select all');
      }
      selectAll.addEventListener('click', function () {
        var clear = Object.keys(selection).filter(function (id) { return selection[id]; }).length === subs.length;
        subs.forEach(function (s) { selection[s.id] = !clear; });
        c.querySelectorAll('[data-subject-batch]').forEach(function (box) { box.checked = !clear; });
        updateSelection();
      });
      batch.addEventListener('click', function () {
        var ids = Object.keys(selection).filter(function (id) { return selection[id]; });
        if (!ids.length) return;
        global.UI.confirm({
          title: ZH() ? '完全删除所选科目？' : 'Delete selected subjects everywhere?',
          message: ZH() ? '将永久删除 ' + ids.length + ' 个共享科目，并同步到全部功能与设备。关联内容按安全规则解除关联；操作前自动创建快照。此操作不提供仅 Notes 选项。' : 'Permanently delete ' + ids.length + ' shared subjects across every function and device. Linked content is safely detached, with a snapshot first. No Notes-only option is available.',
          confirmText: ZH() ? '确认完全删除' : 'Confirm Delete for all', danger: true
        }).then(function (confirmed) {
          if (!confirmed) return;
          global.Store.snapshot('pre-subject-batch-delete');
          ids.forEach(function (id) { global.Store.remove('subjects', id); });
          global.App.refresh(); global.UI.toast(ZH() ? '所选共享科目已完全删除。' : 'Selected shared subjects deleted everywhere.', 'ok');
        });
      });
      h.appendChild(selectAll); h.appendChild(batch); h.appendChild(add);

      var b = el('div', 'card__body card__body--flush');
      var subs = global.Store.all('subjects');
      if (!subs.length) {
        b.appendChild(global.UI.empty(T('subject_empty'), T('subject_new'), function () { global.Forms.subject(null); }));
      }
      subs.sort(function (a, x) { return (a.name || '') < (x.name || '') ? -1 : 1; });
      var duplicatePairs = [], pairKeys = {};
      subs.filter(function (s) { return !s.archived; }).forEach(function (s) {
        global.Store.findSubjectDuplicates(s, s.id).forEach(function (other) {
          var ids = [String(s.id), String(other.id)].sort();
          var key = ids.join('|');
          if (!pairKeys[key]) { pairKeys[key] = true; duplicatePairs.push({ first: s, second: other, ids: ids }); }
        });
      });
      if (duplicatePairs.length) {
        var duplicateBox = el('div', 'card__body');
        duplicateBox.style.borderTop = '1px solid var(--border)';
        duplicateBox.appendChild(el('p', 'field__hint', ZH()
          ? '发现同名且课程代码相同的科目。合并会将作业、课表、笔记、出勤、词汇卡等记录迁移到保留科目；每次合并前都会先创建快照。'
          : 'Subjects with the same name and course code were found. Merging moves linked records to the kept subject; a safety snapshot is taken first.'));
        duplicatePairs.forEach(function (pair) {
          var row = el('div', 'subjrow');
          row.appendChild(el('div', 'subjrow__name', global.Store.subjectName(pair.first.id) + SEP(' · ') + (pair.first.code || (ZH() ? '无代码' : 'no code'))));
          var count = global.Store.subjectReferenceCount(pair.first.id) + global.Store.subjectReferenceCount(pair.second.id);
          row.appendChild(el('span', 'chip chip--outline', U.countOf(count, ZH() ? '条关联记录' : 'linked record', ZH() ? '条关联记录' : 'linked records')));
          var merge = el('button', 'btn btn--sm btn--soft', ZH() ? '合并重复项' : 'Merge duplicate');
          merge.type = 'button';
          merge.addEventListener('click', function () {
            var keepId = pair.ids[0], removeId = pair.ids[1];
            var keep = global.Store.get('subjects', keepId), remove = global.Store.get('subjects', removeId);
            if (!keep || !remove) { global.App.refresh(); return; }
            global.UI.confirm({
              title: ZH() ? '合并重复科目？' : 'Merge duplicate subjects?',
              message: ZH()
                ? '保留「' + global.Store.subjectName(keepId) + '」，将「' + global.Store.subjectName(removeId) + '」及其 ' + global.Store.subjectReferenceCount(removeId) + ' 条关联记录迁移过去。此操作会同步到配对设备，但可通过合并前快照恢复。'
                : 'Keep "' + global.Store.subjectName(keepId) + '" and move ' + global.Store.subjectReferenceCount(removeId) + ' linked records from "' + global.Store.subjectName(removeId) + '". The merge syncs to paired devices; a pre-merge snapshot is available for recovery.',
              confirmText: ZH() ? '合并科目' : 'Merge subjects'
            }).then(function (confirmed) {
              if (!confirmed) return;
              global.Store.snapshot('pre-subject-merge');
              var result = global.Store.mergeSubjects(removeId, keepId);
              if (!result || !result.ok) {
                global.UI.toast(ZH() ? '科目已变化，请刷新后重试。' : 'The subjects changed. Refresh and try again.', 'error');
                return;
              }
              global.App.refresh();
              global.UI.toast(ZH() ? '科目及关联记录已合并。' : 'Subjects and linked records merged.', 'ok');
            });
          });
          row.appendChild(merge);
          duplicateBox.appendChild(row);
        });
        c.appendChild(duplicateBox);
      }
      subs.forEach(function (s) {
        var r = el('div', 'subjrow');
        var pick = el('input'); pick.type = 'checkbox'; pick.setAttribute('data-subject-batch', s.id);
        pick.setAttribute('aria-label', (ZH() ? '选择 ' : 'Select ') + global.Store.subjectName(s.id));
        pick.addEventListener('change', function () { selection[s.id] = pick.checked; updateSelection(); });
        r.appendChild(pick);
        var dot = el('div', 'subjrow__dot');
        dot.style.background = s.color || U.colorFor(s.name);
        r.appendChild(dot);
        var m = el('div');
        m.style.flex = '1 1 auto';
        m.style.minWidth = '0';
        var nm = el('div', 'subjrow__name', global.Store.subjectName(s.id));
        if (s.archived) {
          var ar = el('span', 'chip', T('subject_archived'));
          ar.style.marginLeft = '8px';
          nm.appendChild(ar);
        }
        m.appendChild(nm);
        var meta = el('div', 'subjrow__meta');
        meta.textContent = [s.code, s.teacher, s.room, s.credits ? T('unit_cr', { n: s.credits }) : ''].filter(Boolean).join(SEP(' · ')) || '—';
        m.appendChild(meta);
        r.appendChild(m);

        var count = global.Store.all('homework').filter(function (hw) { return hw.subjectId === s.id; }).length;
        var badge = el('span', 'chip chip--outline',
          U.countOf(count, T('unit_task_one'), T('unit_task_other')));
        r.appendChild(badge);

        var actions = el('div', 'subjrow__actions');
        var arch = el('button', 'iconbtn');
        arch.type = 'button';
        arch.title = T('subject_archive');
        arch.appendChild(global.UI.icon(s.archived ? 'check' : 'flag', 15));
        arch.addEventListener('click', function (e) {
          e.stopPropagation();
          global.Store.patch('subjects', s.id, { archived: !s.archived });
          global.App.refresh();
        });
        actions.appendChild(arch);

        /* V8.1.26 — per-subject Notes visibility, right on the row. Hiding a
           subject here only removes its notes presence; the subject, its
           lessons and its homework are untouched. */
        var ps = global.Store.get('folio_subject', 'ps_' + s.id);
        var notesHidden = !!(ps && ps.notesHidden);
        var eye = el('button', 'iconbtn' + (notesHidden ? ' is-muted' : ''));
        eye.type = 'button';
        eye.title = T('subject_notes_toggle');
        eye.setAttribute('aria-pressed', notesHidden ? 'true' : 'false');
        eye.appendChild(global.UI.icon('eye', 15));
        eye.addEventListener('click', function (e) {
          e.stopPropagation();
          if (global.FolioHost && global.FolioHost.setSubjectNotesHidden) {
            var cur = global.Store.get('folio_subject', 'ps_' + s.id);
            global.FolioHost.setSubjectNotesHidden(s.id, !(cur && cur.notesHidden));
            global.App.refresh();
          }
        });
        actions.appendChild(eye);

        var ed = el('button', 'iconbtn');
        ed.type = 'button';
        ed.title = T('edit'); ed.setAttribute('aria-label', T('edit') + ': ' + global.Store.subjectName(s.id));
        ed.appendChild(global.UI.icon('edit', 15));
        ed.addEventListener('click', function () { global.Forms.subject(s); });
        actions.appendChild(ed);
        r.appendChild(actions);
        b.appendChild(r);
      });
      c.appendChild(b);

      /* V8.1.21 — one-tap reset. Wipes every subject and every timetable
         lesson, and detaches homework from subjects (the homework itself
         survives, subject-less, so nothing the user wrote is ever lost).
         Two-step confirm keeps it from firing by accident. */
      if (subs.length) {
        var dz = el('div', 'card__body');
        dz.style.paddingTop = '0';
        var wipe = el('button', 'btn btn--soft btn--sm', T('subjects_wipe'));
        wipe.type = 'button';
        wipe.style.color = 'var(--danger, #e23b3b)';
        wipe.addEventListener('click', function () {
          global.UI.confirm({
            title: T('subjects_wipe'),
            message: T('subjects_wipe_body'),
            confirmText: T('subjects_wipe'),
            danger: true
          }).then(function (ok) {
            if (!ok) return;
            global.Store.snapshot('pre-subjects-wipe');
            var keep = {};
            global.Store.all('homework').forEach(function (hw) { keep[hw.id] = hw.subjectId; });
            global.Store.all('subjects').forEach(function (sx) { global.Store.remove('subjects', sx.id); });
            global.Store.all('timetable').forEach(function (l) { global.Store.remove('timetable', l.id); });
            global.App.refresh();
            global.UI.toast(T('subjects_wiped'), 'ok');
          });
        });
        dz.appendChild(wipe);
        c.appendChild(dz);
      }
      frag.appendChild(c);

      /* A glance view above the list. Where the user attached a picture it is
         shown here — this is the surface with room for it — and the focal
         point they chose decides what stays in frame. */
      if (subs.length) {
        var gc = card(T('subj_cards'), 'star');
        var gb = el('div', 'card__body card__body--flush');
        var grid = el('div', 'subjgrid');
        subs.forEach(function (s2) {
          var tile = el('button', 'subjcard' + (s2.art ? '' : ' subjcard--plain'));
          tile.type = 'button';
          tile.title = global.Store.subjectName(s2.id);
          if (typeof s2.art === 'string' && s2.art) {
            var im = document.createElement('img');
            im.className = 'subjcard__img';
            im.alt = '';
            im.src = s2.art;
            var fp = s2.artFocus && typeof s2.artFocus.x === 'number' ? s2.artFocus : { x: 50, y: 34 };
            im.style.objectPosition = fp.x + '% ' + fp.y + '%';
            tile.appendChild(im);
            tile.appendChild(el('div', 'subjcard__scrim'));
          } else {
            var col = global.U.normHex(s2.color) || U.colorFor(s2.name);
            var rgb = global.U.hexToRgb(col) || { r: 36, g: 71, b: 240 };
            tile.style.background = 'linear-gradient(150deg, rgba(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ',.2) 0%, var(--surface) 78%)';
          }
          var body = el('div', 'subjcard__body');
          body.appendChild(el('div', 'subjcard__name', global.Store.subjectName(s2.id)));
          var meta = [s2.code, s2.room].filter(Boolean).join(SEP(' \u00b7 '));
          body.appendChild(el('span', 'subjcard__meta', meta));
          tile.appendChild(body);
          tile.addEventListener('click', function () { global.Forms.subject(s2); });
          grid.appendChild(tile);
        });
        gb.appendChild(grid);
        gc.appendChild(gb);
        frag.insertBefore(gc, c);
      }

      /* RAW GPA SCORE weights */
      var wc = card(T('raw_gpa_title'), 'chart');
      var wb = el('div', 'card__body');
      var s2 = global.Store.settings();
      var wrow = el('div', 'frow frow--3');
      [
        ['test', T('cat_test_full')],
        ['homework', T('cat_homework_full')],
        ['project', T('cat_project_full')],
        ['essay', T('cat_essay_full') || (ZH() ? '论文 / 写作' : 'Essay')],
        ['daily', T('raw_gpa_daily')],
        ['mid', T('term_mid')],
        ['final', T('term_final')]
      ].forEach(function (p) {
        var f = global.UI.field({
          label: p[1] + ' %', type: 'number',
          value: (s2.weights || {})[p[0]] || 0, min: 0, max: 100
        });
        f._input.addEventListener('change', function () {
          var w = Object.assign({}, global.Store.settings().weights || {});
          /* Held to 0-100: min/max on the field do not stop typing. */
          var wv = Number(f._input.value);
          w[p[0]] = isFinite(wv) ? Math.min(100, Math.max(0, wv)) : 0;
          f._input.value = w[p[0]];
          global.Store.setSettings({ weights: w });
          global.App.refresh();
        });
        wrow.appendChild(f);
      });
      wb.appendChild(wrow);

      var dr = el('div', 'frow frow--1');
      dr.style.marginTop = '10px';
      /* This is the daily *score*, not its weight — the six fields above
         already carry the weight. Both were labelled "Daily work %", so the
         card offered two identical-looking numbers that changed different
         things. */
      var df = global.UI.field({
        label: T('raw_gpa_daily_score') + ' %', type: 'number',
        value: s2.dailyScore === undefined ? 100 : s2.dailyScore, min: 0, max: 100
      });
      df._input.addEventListener('change', function () {
        var raw = String(df._input.value).trim(), v = Number(raw);
        /* Blank means the default 100 (Number('') is 0); a typed value is a
           percentage, so 1000 can no longer lift the term mark past 100. */
        v = raw === '' || !isFinite(v) ? 100 : Math.min(100, Math.max(0, v));
        df._input.value = v;
        global.Store.setSettings({ dailyScore: v });
        global.App.refresh();
      });
      dr.appendChild(df);
      wb.appendChild(dr);

      var note = el('p', '', ZH()
        ? '以上七项构成学期总评（RAW GPA SCORE），默认 15 / 10 / 0 / 0 / 5 / 30 / 40，合计 100；也可在「成绩」页为单个科目单独设置权重。日常表现分默认 100%。'
        : 'These seven weights build the term mark (RAW GPA SCORE). Defaults are 15 / 10 / 0 / 0 / 5 / 30 / 40, totalling 100; you can also override weights per subject on the Grades page. Daily performance starts at 100%.');
      note.style.fontSize = '12.5px';
      note.style.color = 'var(--text-faint)';
      note.style.marginTop = '8px';
      wb.appendChild(note);
      wb.appendChild(global.Views.gpaDisclaimer());
      wc.appendChild(wb);
      frag.appendChild(wc);
      return frag;
    }
  });

  Tools.register({
    id: 'attendance', group: 'records', icon: 'check', accent: '#0f9d8f',
    title: { en: 'Attendance', zh: '出勤记录' },
    desc: { en: 'Present, late, absent by subject', zh: '按科目记录出勤情况' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = card(T('attendance'), 'check');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '14px';

      var today = U.today();
      var lessons = global.Store.lessonsFor(today).filter(function (l) { return l.subjectId; });
      var todayCard = el('div');
      var tl = el('div', 'section-title', T('today'));
      todayCard.appendChild(tl);
      var list = el('div', 'kv');
      if (!lessons.length) {
        var e = el('p', '', ZH() ? '今天没有课程安排。' : 'No lessons scheduled today.');
        e.style.color = 'var(--text-faint)';
        e.style.fontSize = '13px';
        list.appendChild(e);
      }
      var subjCounts = {};
      lessons.forEach(function (l) { subjCounts[l.subjectId] = (subjCounts[l.subjectId] || 0) + 1; });
      lessons.forEach(function (l) {
        var r = el('div', 'kv__row');
        var pid = (l.period && l.period.id) || '';
        var periodTag = subjCounts[l.subjectId] > 1 && l.period ? (' · P' + l.period.index) : '';
        r.appendChild(el('span', 'kv__k', global.Store.subjectName(l.subjectId) + periodTag));
        var seg = el('div', 'btn-group');
        seg.style.marginLeft = 'auto';
        var existing = global.Store.all('attendance').filter(function (a) {
          if (a.date !== today || a.subjectId !== l.subjectId) return false;
          return pid ? (a.periodId ? a.periodId === pid : subjCounts[l.subjectId] === 1) : true;
        })[0];
        [['present', 'attendance_present'], ['late', 'attendance_late'], ['absent', 'attendance_absent'], ['excused', 'attendance_excused']].forEach(function (o) {
          var btn = el('button', null, T(o[1]));
          btn.type = 'button';
          if (existing && existing.status === o[0]) btn.classList.add('is-active');
          btn.addEventListener('click', function () {
            if (existing) global.Store.patch('attendance', existing.id, { status: o[0], periodId: pid || existing.periodId || '' });
            else global.Store.add('attendance', { date: today, subjectId: l.subjectId, periodId: pid, status: o[0] });
            global.App.refresh();
          });
          seg.appendChild(btn);
        });
        r.appendChild(seg);
        list.appendChild(r);
      });
      todayCard.appendChild(list);
      b.appendChild(todayCard);

      var all = global.Store.all('attendance');
      if (all.length) {
        var bySubj = {};
        all.forEach(function (a) {
          var k = a.subjectId || '__none__';
          bySubj[k] = bySubj[k] || { present: 0, late: 0, absent: 0, excused: 0, total: 0 };
          bySubj[k][a.status] = (bySubj[k][a.status] || 0) + 1;
          bySubj[k].total++;
        });
        b.appendChild(el('div', 'section-title', T('grades_by_subject')));
        var kv = el('div', 'kv');
        Object.keys(bySubj).forEach(function (k) {
          var v = bySubj[k];
          var rate = (v.present + v.late) / v.total * 100;
          var r = el('div', 'kv__row');
          var dot = el('span', 'task__dot');
          dot.style.background = k === '__none__' ? 'var(--text-faint)' : global.Store.subjectColor(k);
          r.appendChild(dot);
          r.appendChild(el('span', '', k === '__none__' ? T('unassigned') : global.Store.subjectName(k)));
          var bar = global.UI.bar(rate);
          bar.style.maxWidth = '150px';
          bar.style.marginLeft = 'auto';
          r.appendChild(bar);
          r.appendChild(el('span', 'kv__v', U.round(rate, 1) + '%'));
          kv.appendChild(r);
        });
        b.appendChild(kv);
      }
      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  Tools.register({
    id: 'reading', group: 'records', icon: 'book', accent: '#e8590c',
    title: { en: 'Reading log', zh: '阅读记录' },
    desc: { en: 'Track books, pages and time', zh: '记录书目、页数与时长' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = card(T('reading'), 'book');
      var h = c.querySelector('.card__head');
      var add = el('button', 'btn btn--sm btn--primary');
      add.type = 'button';
      add.textContent = '+ ' + T('add');
      add.addEventListener('click', function () { addEntry(); });
      h.appendChild(add);

      var b = el('div', 'card__body');
      var list = global.Store.all('reading').slice().sort(function (a, x) { return (x.date || '') < (a.date || '') ? -1 : 1; });
      var totalPages = 0, totalMin = 0;
      list.forEach(function (r) { totalPages += Number(r.pages) || 0; totalMin += Number(r.minutes) || 0; });

      var tiles = el('div', 'grid3');
      [['tile', T('reading'), list.length + ''],
       ['tile', ZH() ? '总页数' : 'Pages read', String(totalPages)],
       ['tile', T('focus_total'), U.fmtMinutes(totalMin)]].forEach(function (p) {
        var t = el('div', 'tile');
        t.appendChild(el('div', 'tile__label', p[1]));
        t.appendChild(el('div', 'tile__value', p[2]));
        tiles.appendChild(t);
      });
      b.appendChild(tiles);

      if (!list.length) {
        b.appendChild(global.UI.empty(T('empty'), T('add'), addEntry));
      } else {
        var kv = el('div', 'kv');
        list.forEach(function (r) {
          var row = el('div', 'kv__row');
          row.appendChild(el('span', 'kv__k', U.formatDateShort(r.date, global.Store.settings().lang)));
          var mid = el('span');
          mid.style.flex = '1 1 auto';
          mid.textContent = r.title + (r.author ? ' — ' + r.author : '');
          row.appendChild(mid);
          if (r.pages) row.appendChild(el('span', 'chip chip--outline', T('unit_pp', { n: r.pages })));
          if (r.minutes) row.appendChild(el('span', 'chip chip--outline', U.fmtMinutes(r.minutes)));
          var del = el('button', 'iconbtn');
          del.type = 'button';
          del.appendChild(global.UI.icon('trash', 14));
          del.addEventListener('click', function () { global.Store.remove('reading', r.id); global.App.refresh(); });
          row.appendChild(del);
          kv.appendChild(row);
        });
        b.appendChild(kv);
      }
      c.appendChild(b);
      frag.appendChild(c);

      function addEntry() {
        var form = el('div', 'formgrid');
        var fT = global.UI.field({ label: T('title'), name: 'title', autofocus: true, wide: true });
        var fA = global.UI.field({ label: ZH() ? '作者' : 'Author', name: 'author' });
        var fD = global.UI.field({ label: T('date'), name: 'date', type: 'date', value: U.today() });
        var fP = global.UI.field({ label: ZH() ? '页数' : 'Pages', name: 'pages', type: 'number', value: 20, min: 0 });
        var fM = global.UI.field({ label: ZH() ? '时长 (分钟)' : 'Minutes', name: 'minutes', type: 'number', value: 30, min: 0 });
        var fN = global.UI.field({ label: T('note'), name: 'note', wide: true });
        form.appendChild(fT);
        form.appendChild(global.UI.row([fA, fD]));
        form.appendChild(global.UI.row([fP, fM]));
        form.appendChild(fN);
        global.UI.dialog({
          title: T('reading'), body: form, size: 'sm',
          actions: [{ label: T('cancel') }, {
            label: T('save'), primary: true, onClick: function () {
              var v = global.UI.readFields(form);
              var title = String(v.title || '').trim();
              if (!title) return false;
              global.Store.add('reading', {
                title: title, author: String(v.author || '').trim(), date: v.date || U.today(),
                /* Whole, non-negative numbers: -20 pages lowered the totals. */
                pages: Math.max(0, Math.round(Number(v.pages)) || 0), minutes: Math.max(0, Math.round(Number(v.minutes)) || 0), note: String(v.note || '').trim()
              });
              global.App.refresh();
              return true;
            }
          }]
        });
      }
      return frag;
    }
  });

  Tools.register({
    id: 'budget', group: 'records', icon: 'star', accent: '#5c940d',
    title: { en: 'Pocket money', zh: '零花钱记账' },
    desc: { en: 'Track allowance and spending', zh: '记录零花钱收入与支出' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = card(T('budget'), 'star');
      var h = c.querySelector('.card__head');
      var add = el('button', 'btn btn--sm btn--primary');
      add.type = 'button';
      add.textContent = '+ ' + T('add');
      add.addEventListener('click', function () { addEntry(); });
      h.appendChild(add);

      var b = el('div', 'card__body');
      var list = global.Store.all('budget').slice().sort(function (a, x) { return (x.date || '') < (a.date || '') ? -1 : 1; });
      var income = 0, spend = 0;
      list.forEach(function (r) { if (r.amount > 0) income += r.amount; else spend += -r.amount; });

      var CAT_NAMES = {
        food: ZH() ? '餐饮' : 'Food',
        transport: ZH() ? '交通' : 'Transport',
        books: ZH() ? '学习用品' : 'Books',
        clothes: ZH() ? '服饰' : 'Clothes',
        fun: ZH() ? '娱乐' : 'Fun',
        other: ZH() ? '其他' : 'Other'
      };
      var bal = income - spend;
      var tiles = el('div', 'grid3');
      [['tile tile--ok', ZH() ? '收入' : 'Income', '\u00A5' + U.round(income, 2)],
       ['tile tile--danger', ZH() ? '支出' : 'Spent', '\u00A5' + U.round(spend, 2)],
       ['tile tile--accent', ZH() ? '结余' : 'Balance', (bal < 0 ? '\u2212' : '') + '\u00A5' + U.round(Math.abs(bal), 2)]].forEach(function (p) {
        var t = el('div', p[0]);
        t.appendChild(el('div', 'tile__label', p[1]));
        t.appendChild(el('div', 'tile__value', p[2]));
        tiles.appendChild(t);
      });
      b.appendChild(tiles);

      var cat = {};
      list.forEach(function (r) { if (r.amount < 0) cat[r.category || 'other'] = (cat[r.category || 'other'] || 0) + (-r.amount); });
      if (Object.keys(cat).length) {
        b.appendChild(el('div', 'section-title', ZH() ? '支出分类' : 'Spending by category'));
        var kv = el('div', 'kv');
        var catKeys = Object.keys(cat).sort(function (a, x) { return cat[x] - cat[a]; });
        var maxCat = cat[catKeys[0]] || 1;
        catKeys.forEach(function (k) {
          var r = el('div', 'kv__row');
          r.appendChild(el('span', '', CAT_NAMES[k] || k));
          var bar = global.UI.bar(cat[k] / maxCat * 100);   // scaled to the largest category
          bar.style.maxWidth = '160px';
          bar.style.marginLeft = 'auto';
          r.appendChild(bar);
          r.appendChild(el('span', 'kv__v', '\u00A5' + U.round(cat[k], 2)));
          kv.appendChild(r);
        });
        b.appendChild(kv);
      }

      if (!list.length) b.appendChild(global.UI.empty(T('empty'), T('add'), addEntry));
      else {
        b.appendChild(el('div', 'section-title', T('fin_recent')));
        var rk = el('div', 'kv');
        list.slice(0, 25).forEach(function (r) {
          var row = el('div', 'kv__row');
          row.appendChild(el('span', 'kv__k', U.formatDateShort(r.date, global.Store.settings().lang)));
          var nm = el('span', '', r.note || CAT_NAMES[r.category] || r.category || '—');
          nm.style.flex = '1 1 auto';
          nm.style.minWidth = '0';
          row.appendChild(nm);
          var v = el('span', 'kv__v');
          v.textContent = (r.amount > 0 ? '+' : '\u2212') + '\u00A5' + U.round(Math.abs(r.amount), 2);
          v.style.color = r.amount > 0 ? 'var(--ok)' : 'var(--danger)';
          row.appendChild(v);
          var del = el('button', 'iconbtn');
          del.type = 'button';
          del.appendChild(global.UI.icon('trash', 14));
          del.addEventListener('click', function () { global.Store.remove('budget', r.id); global.App.refresh(); });
          row.appendChild(del);
          rk.appendChild(row);
        });
        b.appendChild(rk);
      }
      c.appendChild(b);
      frag.appendChild(c);

      function addEntry() {
        var form = el('div', 'formgrid');
        var fType = global.UI.field({
          label: ZH() ? '类型' : 'Type', name: 'type', type: 'select',
          options: [{ value: 'in', label: ZH() ? '收入' : 'Money in' }, { value: 'out', label: ZH() ? '支出' : 'Money out' }]
        });
        var fAmt = global.UI.field({ label: ZH() ? '金额' : 'Amount', name: 'amount', type: 'number', step: '0.01', min: 0, value: 10 });
        var fCat = global.UI.field({
          label: ZH() ? '分类' : 'Category', name: 'category', type: 'select',
          options: ['food', 'transport', 'books', 'clothes', 'fun', 'other'].map(function (k) { return { value: k, label: CAT_NAMES[k] || k }; })
        });
        var fD = global.UI.field({ label: T('date'), name: 'date', type: 'date', value: U.today() });
        var fN = global.UI.field({ label: T('note'), name: 'note', wide: true });
        form.appendChild(global.UI.row([fType, fAmt]));
        form.appendChild(global.UI.row([fCat, fD]));
        form.appendChild(fN);
        global.UI.dialog({
          title: T('budget'), body: form, size: 'sm',
          actions: [{ label: T('cancel') }, {
            label: T('save'), primary: true, onClick: function () {
              var v = global.UI.readFields(form);
              var amt = Math.abs(Number(v.amount) || 0);
              if (!amt) return false;
              global.Store.add('budget', {
                amount: v.type === 'in' ? amt : -amt,
                category: v.category, date: v.date || U.today(), note: v.note
              });
              global.App.refresh();
              return true;
            }
          }]
        });
      }
      return frag;
    }
  });

  Tools.register({
    id: 'report', group: 'records', icon: 'chart', accent: '#8b5cf6',
    title: { en: 'Report card', zh: '成绩单' },
    desc: { en: 'One-page summary of your term', zh: '一页式学期成绩汇总' },
    render: function () {
      var frag = document.createDocumentFragment();
      var s = global.Store.settings();
      var done = global.Store.all('homework').filter(function (h) { return h.status === 'done'; });
      /* Same defaults as the Grades page (views.js), so the columns agree with it. */
      var examMethod = s.examMethod || 'points';
      var res = global.CALC.compute(done, { cutoff: s.cutoff, method: s.method, examMethod: examMethod });
      if (global.Views && global.Views.letterValueNotice) {
        var lvNote = global.Views.letterValueNotice(done);
        if (lvNote) frag.appendChild(lvNote);
      }

      var c = card(T('report'), 'chart');
      var note = el('div', 'card__note');
      note.appendChild(global.UI.icon('warn', 15));
      var noteText = (global.Views && global.Views.cutoffNote)
        ? global.Views.cutoffNote(false)
        : T('fin_note_title', { date: U.formatDateLong(s.cutoff || global.CALC.CUTOFF_DEFAULT, s.lang) });
      note.appendChild(el('span', '', noteText));
      c.appendChild(note);

      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '16px';

      var head = el('div', 'hstack');
      var hd = el('div');
      hd.appendChild(el('div', '', global.Store.settings().lang === 'zh' ? 'S-Planner' + SEP(' · ') + '成绩单' : 'S-Planner' + global.I18N.colon(' — ') + 'Report card'));
      hd.firstChild.style.fontSize = '17px';
      hd.firstChild.style.fontWeight = '700';
      hd.appendChild(el('div', 'subjrow__meta', U.formatDateLong(U.today(), s.lang)));
      head.appendChild(hd);
      head.appendChild(el('div', 'spacer'));
      var printBtn = el('button', 'btn btn--sm');
      printBtn.type = 'button';
      printBtn.textContent = T('print');
      printBtn.addEventListener('click', function () { window.print(); });
      head.appendChild(printBtn);
      b.appendChild(head);
      b.appendChild(global.Views.gpaDisclaimer());

      var table = el('table', 'tt');
      table.style.minWidth = '0';
      var thead = el('thead');
      var hr = el('tr');
      [T('subject'), T('grades_hw_avg'), T('grades_test_avg'), T('grades_exam_avg'), T('grades_number_avg'), T('fin_letter')].forEach(function (x) {
        hr.appendChild(el('th', '', x));
      });
      thead.appendChild(hr);
      table.appendChild(thead);
      var tbody = el('tbody');

      var subs = global.Store.all('subjects').filter(function (x) { return res.bySubject[x.id]; });
      subs.forEach(function (subj) {
        var g = res.bySubject[subj.id];
        /* categoryOf, as compute() does: "Homework " and unknown categories count as homework. */
        function ofCat(cat) {
          return done.filter(function (h) { return h.subjectId === subj.id && global.CALC.categoryOf(h) === cat; });
        }
        var copts = { cutoff: s.cutoff, method: s.method, examMethod: examMethod };
        var hw = global.CALC.compute(ofCat('homework'), copts);
        var ts = global.CALC.compute(ofCat('test'), copts);
        var ex = global.CALC.compute(ofCat('exam'), copts);
        var tr = el('tr');
        var td0 = el('td');
        td0.style.padding = '9px 12px';
        td0.style.fontWeight = '650';
        td0.textContent = global.Store.subjectName(subj.id);
        tr.appendChild(td0);
        [hw.total.numberAverage, ts.total.numberAverage].forEach(function (v) {
          var td = el('td');
          td.style.padding = '9px 12px';
          td.style.fontFamily = 'var(--mono)';
          td.textContent = v === null ? '—' : U.round(v, 2);
          tr.appendChild(td);
        });
        var tde = el('td');
        tde.style.padding = '9px 12px';
        tde.style.fontFamily = 'var(--mono)';
        tde.textContent = ex.examLetterAverage || '—';
        tr.appendChild(tde);
        var tdn = el('td');
        tdn.style.padding = '9px 12px';
        tdn.style.fontFamily = 'var(--mono)';
        tdn.textContent = g.numberAverage === null ? '—' : U.round(g.numberAverage, 2);
        tr.appendChild(tdn);
        var tdl = el('td');
        tdl.style.padding = '9px 12px';
        tdl.appendChild(global.UI.letterBadge(g.letterAverage));
        tr.appendChild(tdl);
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      /* Six columns do not fit a 390px phone. Scroll the table itself so the
         card never pushes the page sideways and no column is silently cut. */
      var tableWrap = el('div', 'tablewrap');
      tableWrap.appendChild(table);
      b.appendChild(tableWrap);

      var overall = el('div', 'banner');
      overall.style.justifyContent = 'space-between';
      overall.style.flexWrap = 'wrap';
      overall.style.fontSize = '14px';
      overall.appendChild(el('span', '', T('grades_total')));
      var right = el('span');
      right.style.display = 'flex';
      right.style.alignItems = 'center';
      right.style.gap = '10px';
      right.appendChild(el('b', '', res.total.numberAverage === null ? '—' : U.round(res.total.numberAverage, 2) + ' / 100'));
      if (res.total.letterAverage) right.appendChild(global.UI.letterBadge(res.total.letterAverage, { large: true }));
      if (res.total.gpa !== null) right.appendChild(el('span', '', 'GPA ' + U.round(res.total.gpa, 2)));
      overall.appendChild(right);
      b.appendChild(overall);

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ---- GPA calculator (SHSID grade, subject and level catalogue) ---- */
  Tools.register({
    id: 'gpacalc', group: 'records', icon: 'chart', accent: '#8b5cf6',
    title: { en: 'GPA Calculator', zh: 'GPA 计算器' },
    desc: {
      en: 'SHSID weighted GPA for Grades 7–12, with real course levels',
      zh: '上中国际 7–12 年级加权 GPA，按真实班型计算'
    },
    render: function (ctx) {
      return global.SHSIDGPA.renderTool(ctx, { card: card, el: el, T: T, U: U });
    }
  });

  /* ================================================================== */
  /* UTILITY — Update centre                                             */
  /* ================================================================== */
  /* The app is a thin client around a published site, so a new version is
     delivered by publishing, not by reinstalling. That only helps if the
     user can SEE which build they are on and force the swap. This tool is
     that missing surface: it names the running build, asks the server what
     it is serving, lists what changed, and installs it in one tap.

     It is deliberately explicit that installing never touches records —
     that fear is the main reason someone would refuse to press the button. */
  Tools.register({
    id: 'update', group: 'utility', icon: 'download', accent: '#3b82f6',
    title: { en: 'Update', zh: '更新' },
    desc: { en: 'Check for a new version and install it', zh: '检查新版本并安装' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = card(T('update'), 'download');
      var head = c.querySelector('.card__head');
      var state = { busy: false, res: null };

      var relBtn = el('button', 'btn btn--sm btn--soft');
      relBtn.type = 'button';
      relBtn.appendChild(global.UI.icon('flag', 14));
      relBtn.appendChild(document.createTextNode(T('changelog')));
      relBtn.addEventListener('click', function () { global.App.go('changelog'); });
      head.appendChild(relBtn);

      var preview = el('button', 'btn btn--sm btn--ghost');
      preview.type = 'button';
      preview.appendChild(global.UI.icon('sparkle', 14));
      preview.appendChild(document.createTextNode(global.I18N.getLang() === 'zh' ? '预览 ' + global.APP_VERSION : 'Preview ' + global.APP_VERSION));
      preview.addEventListener('click', function () {
        var release = (global.RELEASES || [])[0] || {};
        var lang = global.I18N.getLang();
        var body = el('div', 'formgrid');
        var notes = (release.notes || {})[lang] || (release.notes || {}).en || [];
        (Array.isArray(notes) ? notes : [notes]).forEach(function (line) { body.appendChild(el('p', '', line)); });
        global.UI.dialog({ title: global.APP_VERSION, body: body, actions: [{ label: T('close'), primary: true }] });
      });
      head.appendChild(preview);

      var checkBtn = el('button', 'btn btn--sm');
      checkBtn.type = 'button';
      checkBtn.appendChild(global.UI.icon('refresh', 14));
      checkBtn.appendChild(document.createTextNode(T('upd_check')));
      head.appendChild(checkBtn);

      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = 'var(--s4)';

      /* ---- the headline: which build is this, right now? ---- */
      var hero = el('div', 'rawresult');
      var big = el('div', 'rawresult__num');
      var bigText = document.createTextNode(String(global.APP_BUILD || '\u2014'));
      big.appendChild(bigText);
      hero.appendChild(big);
      var status = el('div', 'upd__row');
      hero.appendChild(status);
      var meta = el('div', 'rawresult__meta');
      var origin = el('div');
      origin.style.fontSize = '11.5px';
      origin.style.color = 'var(--text-faint)';
      origin.style.wordBreak = 'break-all';
      origin.textContent = String(global.location.origin || '');
      meta.appendChild(origin);
      hero.appendChild(meta);
      b.appendChild(hero);

      var verLine = el('div', 'upd__ver');
      verLine.textContent = T('v_test') + ' ' + (global.APP_VERSION || '') + SEP('  \u00b7  ') + T('upd_current');
      b.appendChild(verLine);

      /* ---- actions ---- */
      var actions = el('div', 'hstack');
      var installBtn = el('button', 'btn btn--primary');
      installBtn.type = 'button';
      installBtn.appendChild(global.UI.icon('download', 15));
      installBtn.appendChild(document.createTextNode(T('upd_install')));
      installBtn.disabled = true;

      var forceBtn = el('button', 'btn');
      forceBtn.type = 'button';
      forceBtn.appendChild(global.UI.icon('refresh', 15));
      forceBtn.appendChild(document.createTextNode(T('upd_force')));
      forceBtn.addEventListener('click', function () {
        global.UI.toast(T('upd_reloading'), 'ok');
        global.Update.install();
      });

      actions.appendChild(installBtn);
      actions.appendChild(forceBtn);
      b.appendChild(actions);

      /* ---- changelog ---- */
      var notesTitle = el('div', 'section-title', T('upd_whats_new'));
      var notesBox = el('div');
      b.appendChild(notesTitle);
      b.appendChild(notesBox);

      /* ---- the promise ---- */
      var safe = el('div', 'banner banner--ok');
      safe.style.alignItems = 'flex-start';
      safe.appendChild(global.UI.icon('shield', 16));
      var safeText = el('span');
      safeText.textContent = T('upd_data_safe');
      safe.appendChild(safeText);
      b.appendChild(safe);

      var hint = el('p');
      hint.style.fontSize = '12.5px';
      hint.style.color = 'var(--text-faint)';
      hint.style.margin = '0';
      hint.textContent = T('upd_hint');
      b.appendChild(hint);

      c.appendChild(b);
      frag.appendChild(c);

      /* ---- rendering ---- */
      function chip(text, kind) {
        var s = el('span', 'chip chip--' + (kind || 'accent'));
        s.textContent = text;
        return s;
      }

      function paint() {
        status.textContent = '';
        notesBox.textContent = '';
        if (state.busy) {
          status.appendChild(chip(T('upd_checking')));
          return;
        }
        var r = state.res;
        if (!r) {
          status.appendChild(chip(T('upd_unknown'), 'warn'));
          notesBox.appendChild(el('p', 'dlg__text', T('upd_press_check')));
          return;
        }
        if (!r.ok) {
          status.appendChild(chip(r.reason === 'offline' ? T('upd_offline') : T('upd_cannot_check'), 'warn'));
          notesBox.appendChild(el('p', 'dlg__text', T('upd_press_check')));
          return;
        }
        if (!r.behind) {
          status.appendChild(chip(T('upd_uptodate'), 'ok'));
          notesBox.appendChild(el('p', 'dlg__text', T('upd_uptodate_body')));
          var curRel = (global.RELEASES && global.RELEASES[0]) || null;
          var curLang = global.Store && global.Store.settings ? global.Store.settings().lang : 'en';
          var curNotes = curRel && curRel.notes ? (curRel.notes[curLang] || curRel.notes.en || []) : [];
          if (curNotes.length) {
            var curUl = el('ul', 'upd__log');
            curNotes.forEach(function (item) { curUl.appendChild(el('li', '', String(item))); });
            notesBox.appendChild(curUl);
          }
          return;
        }
        status.appendChild(chip(T('upd_available') + ' \u2192 ' + r.latest, 'warn'));
        installBtn.disabled = false;
        if (r.notes && r.notes.length) {
          var ul = el('ul', 'upd__log');
          r.notes.forEach(function (n) { ul.appendChild(el('li', '', String(n))); });
          notesBox.appendChild(ul);
        } else {
          notesBox.appendChild(el('p', 'dlg__text', T('upd_no_notes')));
        }
        if (r.published) {
          var p = el('p');
          p.style.fontSize = '12px';
          p.style.color = 'var(--text-faint)';
          p.style.marginTop = '6px';
          p.textContent = T('upd_published') + ': ' + r.published;
          notesBox.appendChild(p);
        }
      }

      function runCheck() {
        state.busy = true;
        checkBtn.disabled = true;
        paint();
        global.Update.check().then(function (r) {
          state.busy = false;
          state.res = r;
          checkBtn.disabled = false;
          paint();
          if (r.ok && !r.behind) global.UI.toast(T('upd_uptodate') + ' \u2014 ' + r.current, 'ok');
          else if (!r.ok) global.UI.toast(T('upd_cannot_check'), 'warn');
        });
      }

      checkBtn.addEventListener('click', runCheck);

      installBtn.addEventListener('click', function () {
        global.UI.toast(T('upd_reloading'), 'ok');
        global.Update.install();
      });

      paint();
      /* Ask straight away: opening the tool *is* the request to check. */
      runCheck();

      return frag;
    }
  });

  Tools.register({
    id: 'printhub', group: 'records', icon: 'print', accent: '#5c6a80',
    title: { en: 'Print & export', zh: '打印与导出' },
    desc: { en: 'Timetable, homework, calendar files', zh: '课程表、作业、日历文件' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = card(T('print'), 'print');
      var b = el('div', 'card__body');
      var grid = el('div', 'grid2');

      function action(icon, title, desc, fn) {
        var t = el('button', 'toolcard');
        t.type = 'button';
        var ic = el('div', 'toolcard__icon');
        ic.appendChild(global.UI.icon(icon, 18));
        t.appendChild(ic);
        t.appendChild(el('div', 'toolcard__name', title));
        t.appendChild(el('div', 'toolcard__desc', desc));
        t.addEventListener('click', fn);
        return t;
      }

      grid.appendChild(action('print', T('print_timetable'), T('timetable_full'), function () {
        printTimetable();
      }));
      grid.appendChild(action('print', T('print'), T('homework'), function () {
        printHomework();
      }));
      grid.appendChild(action('download', T('data_export_ics'), T('cal_events'), function () {
        exportIcs();
      }));
      grid.appendChild(action('download', T('fin_export_csv'), T('fin_title'), function () {
        exportCsv();
      }));
      grid.appendChild(action('download', T('data_download'), ZH() ? '完整备份文件' : 'Full backup file', function () {
        global.Data.download();
      }));
      grid.appendChild(action('print', T('report'), T('grades'), function () {
        global.App.go('tool', 'report');
      }));

      b.appendChild(grid);
      c.appendChild(b);
      frag.appendChild(c);

      function printTimetable() {
        var s = global.Store.settings();
        var periods = global.Store.all('periods').slice().sort(function (a, x) { return a.index - x.index; });
        var days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].slice(0, s.showWeekends ? 7 : 5);
        var esc = U.escapeHtml;
        var html = '<html><head><title>' + esc(T('print_timetable')) + '</title><style>' +
          'body{font-family:system-ui,sans-serif;padding:24px;color:#111}' +
          'h1{font-size:20px;margin:0 0 14px}table{border-collapse:collapse;width:100%}' +
          'th,td{border:1px solid #bbb;padding:7px 9px;font-size:12px;vertical-align:top}' +
          'th{background:#f1f4f9;text-align:left}.p{font-weight:700;white-space:nowrap}' +
          'small{color:#666;display:block;font-size:10px}</style></head><body>';
        html += '<h1>' + esc(T('print_timetable')) + ' — ' + esc(U.formatDateLong(U.today(), s.lang)) + '</h1>';
        var monday = U.weekStartKey(U.today(), true);
        var weeks = s.rotation || global.Store.hasRotationWeeks() ? [monday, U.addDays(monday, 7)] : [monday];
        weeks.forEach(function (start) {
          if (weeks.length > 1) html += '<h2>' + esc(T('week')) + ' ' + esc(global.Store.weekFor(start)) + '</h2>';
          html += '<table><tr><th></th>';
          var byDay = days.map(function (day, index) {
            html += '<th>' + esc(T('day_' + day)) + '</th>';
            return global.Store.lessonsFor(U.addDays(start, index));
          });
          html += '</tr>';
          periods.forEach(function (p) {
            html += '<tr><td class="p">' + esc(T('period')) + ' ' + esc(p.index) + '<small>' + esc(p.start || '') + '–' + esc(p.end || '') + '</small></td>';
            byDay.forEach(function (lessons) {
              var lesson = lessons.find(function (entry) { return entry.period.id === p.id; });
              html += '<td>' + (lesson && lesson.subjectId ? esc(global.Store.subjectName(lesson.subjectId)) +
                (lesson.room ? '<small>' + esc(lesson.room) + '</small>' : '') : '') + '</td>';
            });
            html += '</tr>';
          });
          html += '</table>';
        });
        html += '</body></html>';
        openPrint(html);
      }

      function printHomework() {
        var list = global.Store.all('homework').filter(function (h) { return h.status !== 'done'; });
        list.sort(function (a, b) { return (a.dueDate || '9999') < (b.dueDate || '9999') ? -1 : 1; });
        var esc = U.escapeHtml;
        var html = '<html><head><title>' + esc(T('homework')) + '</title><style>' +
          'body{font-family:system-ui,sans-serif;padding:24px;color:#111}h1{font-size:20px}' +
          'table{border-collapse:collapse;width:100%}th,td{border:1px solid #bbb;padding:6px 9px;font-size:12px}' +
          'th{background:#f1f4f9;text-align:left}</style></head><body>';
        html += '<h1>' + esc(T('homework')) + ' — ' + esc(U.formatDateLong(U.today(), global.Store.settings().lang)) + '</h1><table>';
        html += '<tr><th>' + esc(T('title')) + '</th><th>' + esc(T('subject')) + '</th><th>' + esc(T('hw_category')) + '</th><th>' + esc(T('hw_due')) + '</th><th>' + esc(T('hw_priority')) + '</th></tr>';
        list.forEach(function (h) {
          html += '<tr><td>' + esc(h.title) + '</td><td>' + esc(global.Store.subjectName(h.subjectId) || '') +
            '</td><td>' + esc(global.Forms.catLabel(h.category)) + '</td><td>' + esc(h.dueDate || '') +
            '</td><td>' + esc(global.Forms.priorityLabel(h.priority)) + '</td></tr>';
        });
        html += '</table></body></html>';
        openPrint(html);
      }

      function openPrint(html) {
        var w = window.open('', '_blank');
        if (!w) {
          U.download('sams-planner-print.html', html, 'text/html');
          global.UI.toast(T('toast_saved'), 'ok');
          return;
        }
        w.document.write(html);
        w.document.close();
        setTimeout(function () { try { w.print(); } catch (e) {} }, 400);
      }

      function exportIcs() {
        var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sams Planner//EN', 'CALSCALE:GREGORIAN'];
        function dt(key, time) {
          return key.replace(/-/g, '') + (time ? 'T' + time.replace(':', '') + '00' : '');
        }
        global.Store.all('events').forEach(function (e) {
          lines.push('BEGIN:VEVENT');
          lines.push('UID:' + e.id + '@sams-planner');
          lines.push('SUMMARY:' + String(e.title || '').replace(/[\n,;]/g, ' '));
          if (e.startTime) {
            lines.push('DTSTART:' + dt(e.date, e.startTime));
            lines.push('DTEND:' + dt(e.endDate || e.date, e.endTime || e.startTime));
          } else {
            lines.push('DTSTART;VALUE=DATE:' + dt(e.date));
            lines.push('DTEND;VALUE=DATE:' + dt(U.addDays(e.endDate || e.date, 1)));
          }
          if (e.location) lines.push('LOCATION:' + String(e.location).replace(/[\n,;]/g, ' '));
          if (e.note) lines.push('DESCRIPTION:' + String(e.note).replace(/[\n]/g, '\\n'));
          lines.push('END:VEVENT');
        });
        global.Store.all('homework').forEach(function (h) {
          if (!h.dueDate) return;
          lines.push('BEGIN:VEVENT');
          lines.push('UID:' + h.id + '@sams-planner');
          lines.push('SUMMARY:' + String(h.title || '').replace(/[\n,;]/g, ' ') + ' (' + global.Forms.catLabel(h.category) + ')');
          lines.push('DTSTART;VALUE=DATE:' + dt(h.dueDate));
          lines.push('DTEND;VALUE=DATE:' + dt(U.addDays(h.dueDate, 1)));
          lines.push('END:VEVENT');
        });
        lines.push('END:VCALENDAR');
        U.download('sams-planner-' + U.today() + '.ics', lines.join('\r\n'), 'text/calendar;charset=utf-8');
        global.UI.toast(T('toast_saved'), 'ok');
      }

      function exportCsv() {
        var rows = [['Title', 'Subject', 'Category', 'Priority', 'Assigned', 'Due', 'Finished', 'Status', 'Score', 'Max', 'Percent', 'Letter', 'Tags', 'Labels', 'Estimate(min)']];
        global.Store.all('homework').forEach(function (h) {
          var pct = global.CALC.percentOf(h.score);
          rows.push([
            h.title, global.Store.subjectName(h.subjectId) || '', h.category, h.priority || '',
            h.assignedDate || '', h.dueDate || '', h.completedAt || '', h.status,
            h.score && h.score.value !== undefined ? h.score.value : (h.score && h.score.letter) || '',
            h.score && h.score.max !== undefined ? h.score.max : '',
            pct === null ? '' : U.round(pct, 2),
            global.CALC.letterOfScore(h.score, h.category) || '',
            (h.tags || []).join(' '), (h.labels || []).join(' '), h.estMinutes || ''
          ]);
        });
        var csv = rows.map(function (r) {
          return r.map(function (c) {
            var s = String(c === undefined || c === null ? '' : c);
            return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
          }).join(',');
        }).join('\r\n');
        U.download('sams-planner-homework-' + U.today() + '.csv', '\uFEFF' + csv, 'text/csv;charset=utf-8');
        global.UI.toast(T('toast_saved'), 'ok');
      }

      return frag;
    }
  });

  /* ================================================================== */
  /* LEARNING                                                            */
  /* ================================================================== */

  Tools.register({
    id: 'notes', group: 'learn', icon: 'note', accent: '#0b7285',
    title: { en: 'Class notes', zh: '课堂笔记' },
    desc: { en: 'Searchable notes by subject', zh: '按科目记录并可搜索的笔记' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = card(T('notes'), 'note');
      var h = c.querySelector('.card__head');

      var q = document.createElement('input');
      q.className = 'input';
      q.placeholder = T('search');
      q.style.maxWidth = '190px';
      h.appendChild(q);

      var add = el('button', 'btn btn--sm btn--primary');
      add.type = 'button';
      add.textContent = '+ ' + T('notes_new');
      add.addEventListener('click', function () { openEditor(null); });
      h.appendChild(add);

      var b = el('div', 'card__body');
      var listWrap = el('div', 'grid2');
      b.appendChild(listWrap);

      function renderList() {
        listWrap.innerHTML = '';
        var filter = q.value.toLowerCase();
        var notes = global.Store.all('notes').filter(function (n) {
          if (!filter) return true;
          return (n.title + ' ' + n.body).toLowerCase().indexOf(filter) >= 0;
        }).sort(function (a, x) { return (x.updatedAt || '') < (a.updatedAt || '') ? -1 : 1; });

        if (!notes.length) {
          listWrap.appendChild(global.UI.empty(T('notes_empty'), T('notes_new'), function () { openEditor(null); }));
          return;
        }
        notes.forEach(function (n) {
          var t = el('div', 'card');
          t.style.cursor = 'pointer';
          var th = el('div', 'card__head');
          var tt = el('div', 'card__title');
          var dot = el('span', 'task__dot');
          dot.style.background = n.subjectId ? global.Store.subjectColor(n.subjectId) : 'var(--text-faint)';
          tt.appendChild(dot);
          tt.appendChild(document.createTextNode(n.title || '—'));
          th.appendChild(tt);
          t.appendChild(th);
          var tb = el('div', 'card__body');
          var p = el('p', '', (n.body || '').slice(0, 220) + ((n.body || '').length > 220 ? '…' : ''));
          p.style.fontSize = '13px';
          p.style.color = 'var(--text-dim)';
          p.style.whiteSpace = 'pre-wrap';
          tb.appendChild(p);
          var meta = el('div', 'subjrow__meta');
          meta.style.marginTop = '8px';
          meta.textContent = (n.subjectId ? global.Store.subjectName(n.subjectId) : T('unassigned')) + SEP(' · ') +
            U.formatDateShort(n.date || U.today(), global.Store.settings().lang);
          tb.appendChild(meta);
          t.appendChild(tb);
          t.addEventListener('click', function () { openEditor(n); });
          listWrap.appendChild(t);
        });
      }

      function openEditor(note) {
        var isNew = !note;
        var form = el('div', 'formgrid');
        var subjects = global.Store.activeSubjects();
        var fT = global.UI.field({ label: T('title'), name: 'title', value: note ? note.title : '', autofocus: true, wide: true });
        var fS = global.UI.field({
          label: T('subject'), name: 'subjectId', type: 'select', value: note ? note.subjectId : '',
          options: [{ value: '', label: '— ' + T('unassigned') + ' —' }].concat(
            subjects.map(function (x) { return { value: x.id, label: global.Store.subjectName(x.id) }; }))
        });
        var fD = global.UI.field({ label: T('date'), name: 'date', type: 'date', value: note ? note.date : U.today() });
        var fB = global.UI.field({ label: T('note'), name: 'body', type: 'textarea', rows: 12, value: note ? note.body : '', wide: true });
        form.appendChild(fT);
        form.appendChild(global.UI.row([fS, fD]));
        form.appendChild(fB);

        var acts = [{ label: T('cancel') }];
        if (note) {
          acts.push({
            label: T('delete'), kind: 'ghost', onClick: function () {
              global.Store.remove('notes', note.id);
              global.App.refresh();
              return true;
            }
          });
        }
        acts.push({
          label: T('save'), primary: true, onClick: function () {
            var v = global.UI.readFields(form);
            if (!v.title && !v.body) return false;
            var payload = {
              title: v.title || (v.body || '').slice(0, 40),
              subjectId: v.subjectId, date: v.date || U.today(),
              body: v.body || '', updatedAt: new Date().toISOString()
            };
            if (isNew) global.Store.add('notes', payload);
            else { Object.keys(payload).forEach(function (k) { note[k] = payload[k]; }); global.Store.put('notes', note); }
            renderList();
            global.UI.toast(T('toast_saved'), 'ok');
            return true;
          }
        });
        global.UI.dialog({ title: isNew ? T('notes_new') : T('edit'), body: form, size: 'lg', actions: acts });
      }

      q.addEventListener('input', U.debounce(renderList, 220));
      renderList();
      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  Tools.register({
    id: 'flashcards', group: 'learn', icon: 'cards', accent: '#8b5cf6',
    title: { en: 'Flashcards', zh: '记忆卡' },
    desc: { en: 'Spaced-repetition revision cards', zh: '间隔重复复习卡片' },
    render: function () {
      var frag = document.createDocumentFragment();
      var st = global.__flash || (global.__flash = { queue: null, idx: 0, flipped: false, subjectId: '' });

      var c = card(T('flashcards'), 'cards');
      var h = c.querySelector('.card__head');

      var subjSel = document.createElement('select');
      subjSel.className = 'input';
      subjSel.style.maxWidth = '170px';
      subjSel.appendChild(new Option(T('all'), ''));
      global.Store.activeSubjects().forEach(function (x) {
        var o = new Option(global.Store.subjectName(x.id), x.id);
        if (st.subjectId === x.id) o.selected = true;
        subjSel.appendChild(o);
      });
      subjSel.addEventListener('change', function () { st.subjectId = subjSel.value; st.queue = null; st.idx = 0; global.App.refresh(); });
      h.appendChild(subjSel);

      var add = el('button', 'btn btn--sm btn--primary');
      add.type = 'button';
      add.textContent = '+ ' + T('flash_new');
      add.addEventListener('click', function () { openEditor(null); });
      h.appendChild(add);

      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '14px';

      var all = global.Store.all('flashcards').filter(function (x) {
        return !st.subjectId || x.subjectId === st.subjectId;
      });
      var due = all.filter(function (x) { return !x.due || x.due <= U.today(); });

      /* A new day starts a new queue; cards added or falling due since the
         queue was built join at the end. Graded cards leave the queue in
         grade(), so the session ends at "All caught up". */
      if (st.day !== U.today()) { st.queue = null; st.idx = 0; st.day = U.today(); }
      if (!st.queue) st.queue = due.map(function (x) { return x.id; });
      st.queue = st.queue.filter(function (id) {
        var cardObj = global.Store.get('flashcards', id);
        return cardObj && (!st.subjectId || cardObj.subjectId === st.subjectId);
      });
      due.forEach(function (x) { if (st.queue.indexOf(x.id) < 0) st.queue.push(x.id); });

      var tiles = el('div', 'grid3');
      [['tile', T('flashcards'), String(all.length)],
       ['tile', T('flash_due'), String(due.length)],
       ['tile tile--ok', T('flash_stats'), String(all.filter(function (x) { return (x.box || 0) >= 4; }).length)]].forEach(function (p) {
        var t = el('div', p[0]);
        t.appendChild(el('div', 'tile__label', p[1]));
        t.appendChild(el('div', 'tile__value', p[2]));
        tiles.appendChild(t);
      });
      b.appendChild(tiles);

      if (!all.length) {
        if (global.I18N.skin()) b.appendChild(global.UI.empty(T('gn_no_cards'), T('flash_new'), function () { openEditor(null); }, T('flash_empty')));
        else b.appendChild(global.UI.empty(T('flash_empty'), T('flash_new'), function () { openEditor(null); }));
      } else if (!st.queue.length) {
        b.appendChild(global.UI.empty(global.I18N.skin() ? T('gn_no_cards_due') : (ZH() ? '今天的卡片都复习完了 🎉' : 'All caught up for today 🎉'), T('pomodoro_reset'), function () {
          st.queue = all.map(function (x) { return x.id; });
          st.idx = 0;
          global.App.refresh();
        }));
      } else {
        if (st.idx >= st.queue.length) st.idx = 0;
        var current = global.Store.get('flashcards', st.queue[st.idx]);
        var cardWrap = el('div', 'flash' + (st.flipped ? ' is-flipped' : ''));
        var inner = el('div', 'flash__inner');
        var front = el('div', 'flash__face');
        front.textContent = current.front;
        var back = el('div', 'flash__face flash__face--back');
        back.textContent = current.back;
        inner.appendChild(front);
        inner.appendChild(back);
        cardWrap.appendChild(inner);
        cardWrap.addEventListener('click', function () {
          st.flipped = !st.flipped;
          cardWrap.classList.toggle('is-flipped', st.flipped);
          gradeRow.style.display = st.flipped ? 'flex' : 'none';
        });
        b.appendChild(cardWrap);

        var progress = el('div');
        progress.style.display = 'flex';
        progress.style.flexWrap = 'wrap';
        progress.style.alignItems = 'center';
        progress.style.gap = '10px';
        progress.appendChild(el('span', 'subjrow__meta', (st.idx + 1) + ' / ' + st.queue.length));
        var bar = global.UI.bar((st.idx) / st.queue.length * 100);
        progress.appendChild(bar);
        if (current.subjectId) progress.appendChild(el('span', 'chip chip--outline', global.Store.subjectName(current.subjectId)));
        progress.appendChild(el('span', 'chip', T('flash_box', { n: (current.box || 0) + 1 })));
        b.appendChild(progress);

        var gradeRow = el('div', 'hstack');
        gradeRow.style.display = st.flipped ? 'flex' : 'none';
        gradeRow.style.justifyContent = 'center';
        [['again', 'flash_again', 0], ['hard', 'flash_hard', 1], ['good', 'flash_good', 2], ['easy', 'flash_easy', 3]].forEach(function (g) {
          var btn = el('button', 'btn' + (g[2] >= 2 ? ' btn--primary' : ''));
          btn.type = 'button';
          btn.textContent = T(g[1]);
          btn.addEventListener('click', function () { grade(current, g[2]); });
          gradeRow.appendChild(btn);
        });
        b.appendChild(gradeRow);

        var editRow = el('div', 'hstack');
        editRow.style.justifyContent = 'center';
        var eb = el('button', 'btn btn--sm btn--ghost', T('edit'));
        eb.type = 'button';
        eb.addEventListener('click', function () { openEditor(current); });
        editRow.appendChild(eb);
        var db = el('button', 'btn btn--sm btn--ghost', T('delete'));
        db.type = 'button';
        db.addEventListener('click', function () {
          global.Store.remove('flashcards', current.id);
          st.queue.splice(st.idx, 1);
          st.flipped = false;
          global.App.refresh();
        });
        editRow.appendChild(db);
        b.appendChild(editRow);

        function grade(cd, level) {
          /* Number(): a synced "3" + 1 used to make "31". */
          var box = Number(cd.box) || 0;
          var intervals = [0, 1, 3, 7, 16, 35];
          if (level === 0) box = 0;
          else if (level === 1) box = Math.max(0, box);
          else if (level === 2) box = box + 1;
          else box = box + 2;
          box = U.clamp(box, 0, intervals.length - 1);
          global.Store.patch('flashcards', cd.id, {
            box: box,
            due: U.addDays(U.today(), intervals[box]),
            lastReviewed: U.today(),
            reviews: (cd.reviews || 0) + 1
          });
          /* Done with this card for the session, unless it is due again today
             ("Again"), in which case it comes back at the end of the queue. */
          var at = st.queue.indexOf(cd.id);
          if (at >= 0) st.queue.splice(at, 1);
          if (intervals[box] === 0) st.queue.push(cd.id);
          st.idx = at >= 0 ? at : st.idx;
          st.flipped = false;
          global.App.refresh();
        }
      }

      function openEditor(cd) {
        var isNew = !cd;
        var form = el('div', 'formgrid');
        var subjects = global.Store.activeSubjects();
        var fS = global.UI.field({
          label: T('subject'), name: 'subjectId', type: 'select', value: cd ? cd.subjectId : '',
          options: [{ value: '', label: '— ' + T('unassigned') + ' —' }].concat(
            subjects.map(function (x) { return { value: x.id, label: global.Store.subjectName(x.id) }; }))
        });
        var fF = global.UI.field({ label: T('flash_front'), name: 'front', type: 'textarea', rows: 3, value: cd ? cd.front : '', autofocus: true, wide: true });
        var fB = global.UI.field({ label: T('flash_back'), name: 'back', type: 'textarea', rows: 3, value: cd ? cd.back : '', wide: true });
        form.appendChild(fS);
        form.appendChild(fF);
        form.appendChild(fB);
        var bulk = el('p', '', ZH() ? '小提示：正面和背面都可以一次输入多张卡，用 --- 分隔。' : 'Tip: paste several cards at once — separate them with ---.');
        bulk.style.fontSize = '12.5px';
        bulk.style.color = 'var(--text-faint)';
        form.appendChild(bulk);

        global.UI.dialog({
          title: isNew ? T('flash_new') : T('edit'),
          body: form, size: 'md',
          actions: [{ label: T('cancel') }, {
            label: T('save'), primary: true, onClick: function () {
              var v = global.UI.readFields(form);
              var frontTxt = String(v.front || '').trim();
              var backTxt = String(v.back || '').trim();
              if (!frontTxt || !backTxt) {
                global.UI.toast(ZH() ? '请同时填写正面和背面内容' : 'Enter both front and back text', 'warn');
                return false;
              }
              var fronts = frontTxt.split(/\n?---\n?/).map(function (s) { return s.trim(); }).filter(Boolean);
              var backs = backTxt.split(/\n?---\n?/).map(function (s) { return s.trim(); }).filter(Boolean);
              if (isNew && (fronts.length > 1 || backs.length > 1)) {
                /* Unequal lists made cards with a blank side, and a missing
                   --- shifts every later pair; ask for matching lists. */
                if (fronts.length !== backs.length) {
                  global.UI.toast(T('flash_bulk_mismatch', { a: fronts.length, b: backs.length }), 'error');
                  return false;
                }
                var n = Math.max(fronts.length, backs.length);
                for (var i = 0; i < n; i++) {
                  global.Store.add('flashcards', {
                    subjectId: v.subjectId, front: fronts[i] || '', back: backs[i] || '',
                    box: 0, due: U.today(), reviews: 0
                  });
                }
              } else if (isNew) {
                global.Store.add('flashcards', { subjectId: v.subjectId, front: frontTxt, back: backTxt, box: 0, due: U.today(), reviews: 0 });
              } else {
                global.Store.patch('flashcards', cd.id, { subjectId: v.subjectId, front: frontTxt, back: backTxt });
              }
              st.queue = null;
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

  Tools.register({
    id: 'vocab', group: 'learn', icon: 'cards', accent: '#d6336c',
    title: { en: 'Vocabulary builder', zh: '词汇本' },
    desc: { en: 'Word, meaning and example', zh: '单词、释义与例句' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = card(T('vocab'), 'cards');
      var h = c.querySelector('.card__head');
      var q = document.createElement('input');
      q.className = 'input';
      q.placeholder = T('search');
      q.style.maxWidth = '170px';
      h.appendChild(q);
      var add = el('button', 'btn btn--sm btn--primary');
      add.type = 'button';
      add.textContent = '+ ' + T('add');
      add.addEventListener('click', function () { openEditor(null); });
      h.appendChild(add);

      var b = el('div', 'card__body');
      var table = el('div', 'kv');
      b.appendChild(table);

      function renderList() {
        table.innerHTML = '';
        var filter = q.value.toLowerCase();
        var words = global.Store.all('vocab').filter(function (w) {
          if (!filter) return true;
          return (w.word + ' ' + w.meaning).toLowerCase().indexOf(filter) >= 0;
        }).sort(function (a, x) { return (a.word || '') < (x.word || '') ? -1 : 1; });
        if (!words.length) {
          table.appendChild(global.UI.empty(T('empty'), T('add'), function () { openEditor(null); }));
          return;
        }
        words.forEach(function (w) {
          var r = el('div', 'kv__row');
          r.style.cursor = 'pointer';
          var wd = el('span');
          wd.style.fontWeight = '700';
          wd.style.minWidth = '110px';
          wd.textContent = w.word;
          r.appendChild(wd);
          var mm = el('span');
          mm.style.flex = '1 1 120px';
          mm.style.minWidth = '0';
          mm.style.color = 'var(--text-dim)';
          mm.textContent = w.meaning;
          r.appendChild(mm);
          if (w.subjectId) {
            var dot = el('span', 'task__dot');
            dot.style.background = global.Store.subjectColor(w.subjectId);
            r.appendChild(dot);
          }
          var sp = el('button', 'iconbtn');
          sp.type = 'button';
          sp.title = 'Speak';
          sp.appendChild(global.UI.icon('bell', 14));
          sp.addEventListener('click', function (e) {
            e.stopPropagation();
            if (global.speechSynthesis && typeof global.SpeechSynthesisUtterance !== 'undefined') {
              var u2 = new global.SpeechSynthesisUtterance(w.word);
              u2.lang = 'en-GB';
              global.speechSynthesis.speak(u2);
            }
          });
          r.appendChild(sp);
          r.addEventListener('click', function () { openEditor(w); });
          table.appendChild(r);
        });
      }

      function openEditor(w) {
        var isNew = !w;
        var form = el('div', 'formgrid');
        var subjects = global.Store.activeSubjects();
        var fW = global.UI.field({ label: ZH() ? '单词' : 'Word', name: 'word', value: w ? w.word : '', autofocus: true });
        var fM = global.UI.field({ label: ZH() ? '释义' : 'Meaning', name: 'meaning', value: w ? w.meaning : '' });
        var fS = global.UI.field({
          label: T('subject'), name: 'subjectId', type: 'select', value: w ? w.subjectId : '',
          options: [{ value: '', label: '— ' + T('unassigned') + ' —' }].concat(
            subjects.map(function (x) { return { value: x.id, label: global.Store.subjectName(x.id) }; }))
        });
        var fE = global.UI.field({ label: ZH() ? '例句' : 'Example', name: 'example', type: 'textarea', value: w ? w.example : '', wide: true });
        form.appendChild(global.UI.row([fW, fM]));
        form.appendChild(fS);
        form.appendChild(fE);

        var acts = [{ label: T('cancel') }];
        if (w) acts.push({ label: T('delete'), kind: 'ghost', onClick: function () { global.Store.remove('vocab', w.id); renderList(); return true; } });
        acts.push({
          label: T('save'), primary: true, onClick: function () {
            var v = global.UI.readFields(form);
            var wTxt = String(v.word || '').trim();
            if (!wTxt) return false;
            var payload = { word: wTxt, meaning: String(v.meaning || '').trim(), example: String(v.example || '').trim(), subjectId: v.subjectId };
            if (isNew) { payload.added = U.today(); global.Store.add('vocab', payload); }
            else global.Store.patch('vocab', w.id, payload);
            renderList();
            return true;
          }
        });
        global.UI.dialog({ title: isNew ? T('add') : T('edit'), body: form, size: 'md', actions: acts });
      }

      q.addEventListener('input', U.debounce(renderList, 200));
      renderList();
      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ---- Formula sheet ---- */
  var FORMULAS = [
    { g: { en: 'Algebra', zh: '代数' }, items: [
      ['(a+b)\u00B2', 'a\u00B2 + 2ab + b\u00B2'],
      ['(a\u2212b)\u00B2', 'a\u00B2 \u2212 2ab + b\u00B2'],
      ['a\u00B2 \u2212 b\u00B2', '(a+b)(a\u2212b)'],
      ['Quadratic', 'x = (\u2212b \u00B1 \u221A(b\u00B2\u22124ac)) / 2a'],
      ['Discriminant', '\u0394 = b\u00B2 \u2212 4ac'],
      ['Log product', 'log(ab) = log a + log b'],
      ['Log power', 'log(a\u207F) = n log a'],
      ['AP nth term', 'a\u2099 = a + (n\u22121)d'],
      ['AP sum', 'S\u2099 = n/2 (2a + (n\u22121)d)'],
      ['GP nth term', 'a\u2099 = ar\u207F\u207B\u00B9'],
      ['GP sum (r ≠ 1)', 'S\u2099 = a(1\u2212r\u207F)/(1\u2212r)']
    ] },
    { g: { en: 'Geometry', zh: '几何' }, items: [
      ['Circle area', '\u03C0r\u00B2'],
      ['Circumference', '2\u03C0r'],
      ['Arc length', 'r\u03B8'],
      ['Sector area', '\u00BDr\u00B2\u03B8'],
      ['Sphere volume', '4/3 \u03C0r\u00B3'],
      ['Sphere surface', '4\u03C0r\u00B2'],
      ['Cylinder volume', '\u03C0r\u00B2h'],
      ['Cone volume', '\u2153\u03C0r\u00B2h'],
      ['Triangle area', '\u00BDab sin C'],
      ['Sine rule', 'a/sin A = b/sin B'],
      ['Cosine rule', 'a\u00B2 = b\u00B2 + c\u00B2 \u2212 2bc cos A']
    ] },
    { g: { en: 'Physics', zh: '物理' }, items: [
      ['Speed', 'v = d / t'],
      ['Acceleration', 'a = \u0394v / \u0394t'],
      ['Newton II', 'F = ma'],
      ['Weight', 'W = mg'],
      ['Kinetic energy', 'E\u2096 = \u00BDmv\u00B2'],
      ['GPE', 'E\u209A = mgh'],
      ['Work', 'W = Fd cos\u03B8'],
      ['Power', 'P = W / t'],
      ['Density', '\u03C1 = m / V'],
      ['Pressure', 'P = F / A'],
      ['Ohm', 'V = IR'],
      ['Electrical power', 'P = VI = I\u00B2R'],
      ['Wave speed', 'v = f\u03BB'],
      ['Moment', 'M = Fd'],
      ['Efficiency', '\u03B7 = useful / total \u00D7 100%']
    ] },
    { g: { en: 'Chemistry', zh: '化学' }, items: [
      ['Moles', 'n = m / M'],
      ['Concentration', 'c = n / V'],
      ['Ideal gas', 'pV = nRT'],
      ['Ideal gas (0 °C, 1 atm)', '1 mol ≈ 22.4 L'],
      ['% yield', 'actual / theoretical \u00D7 100'],
      ['Avogadro', '6.022 \u00D7 10\u00B2\u00B3 mol\u207B\u00B9']
    ] },
    { g: { en: 'Statistics', zh: '统计' }, items: [
      ['Mean', '\u03A3x / n'],
      ['Variance', '\u03A3(x\u2212x\u0304)\u00B2 / n'],
      ['Standard deviation', '\u221A variance'],
      ['z-score', '(x \u2212 \u03BC) / \u03C3'],
      ['Equally likely outcomes', 'P = favourable / total']
    ] }
  ];

  Tools.register({
    id: 'formulas', group: 'learn', icon: 'note', accent: '#2b8a3e',
    title: { en: 'Formula sheet', zh: '公式速查' },
    desc: { en: 'Algebra, geometry, physics, chemistry + custom formulas', zh: '代数、几何、物理、化学及自定义公式' },
    render: function () {
      var frag = document.createDocumentFragment();
      var wrap = el('div', 'stack');

      /* Top bar: search + "+ Add custom formula" (dash chat: "formula page能自己加公式嘛") */
      var topBar = el('div', 'hstack');
      topBar.style.flexWrap = 'wrap';
      var qIn = document.createElement('input');
      qIn.className = 'input';
      qIn.style.flex = '1 1 200px';
      qIn.placeholder = ZH() ? '搜索公式名称或表达式…' : 'Search formula name or expression…';
      topBar.appendChild(qIn);

      var addBtn = el('button', 'btn btn--sm btn--primary', ZH() ? '+ 添加自定义公式' : '+ Add formula');
      addBtn.type = 'button';
      addBtn.addEventListener('click', function () { editFormula(null); });
      topBar.appendChild(addBtn);
      wrap.appendChild(topBar);

      var listHost = el('div', 'stack');
      wrap.appendChild(listHost);

      function editFormula(existing) {
        var isNew = !existing;
        var form = el('div', 'formgrid');
        var fName = global.UI.field({ label: ZH() ? '公式名称' : 'Name', name: 'name', value: existing ? existing.name : '', placeholder: ZH() ? '例如：洛伦兹力 / 二项式定理' : 'e.g. Lorentz Force / Binomial Theorem', wide: true });
        var fCat = global.UI.field({ label: ZH() ? '科目 / 分类' : 'Subject / Category', name: 'category', value: existing ? existing.category : (ZH() ? '自定义' : 'Custom') });
        var fExpr = global.UI.field({ label: ZH() ? '公式表达式' : 'Formula', name: 'expr', value: existing ? existing.expr : '', placeholder: 'F = qvB sin θ', wide: true });
        var fNote = global.UI.field({ label: ZH() ? '备注（可选）' : 'Notes (optional)', name: 'note', value: existing ? (existing.note || '') : '', wide: true });
        form.appendChild(fName);
        form.appendChild(fCat);
        form.appendChild(fExpr);
        form.appendChild(fNote);
        var acts = [{ label: T('cancel') }];
        if (!isNew) {
          acts.push({
            label: T('delete'), kind: 'danger', apart: true, onClick: function () {
              global.Store.remove('formulas', existing.id);
              drawFormulas();
              return true;
            }
          });
        }
        acts.push({
          label: T('save'), primary: true, onClick: function () {
            var v = global.UI.readFields(form);
            if (!String(v.name || '').trim() || !String(v.expr || '').trim()) {
              global.UI.toast(ZH() ? '请填写公式名称和表达式' : 'Enter both name and formula', 'warn');
              return false;
            }
            var payload = {
              name: String(v.name).trim(),
              category: String(v.category || (ZH() ? '自定义' : 'Custom')).trim(),
              expr: String(v.expr).trim(),
              note: String(v.note || '').trim()
            };
            if (isNew) global.Store.add('formulas', payload);
            else global.Store.patch('formulas', existing.id, payload);
            global.UI.toast(T('toast_saved'), 'ok');
            drawFormulas();
            return true;
          }
        });
        global.UI.dialog({
          title: isNew ? (ZH() ? '添加自定义公式' : 'Add Custom Formula') : (ZH() ? '编辑公式' : 'Edit Formula'),
          body: form, size: 'sm', actions: acts
        });
      }

      function drawFormulas() {
        listHost.innerHTML = '';
        var ql = String(qIn.value || '').trim().toLowerCase();
        /* User Custom Formulas card (synced across devices) */
        var custom = global.Store.all('formulas').filter(function (f) {
          if (!ql) return true;
          return [f.name, f.expr, f.category, f.note].join(' ').toLowerCase().indexOf(ql) >= 0;
        });
        if (custom.length) {
          var cc = card(ZH() ? '我的自定义公式 (' + custom.length + ')' : 'My Custom Formulas (' + custom.length + ')', 'star');
          var cb = el('div', 'card__body');
          var ckv = el('div', 'kv');
          custom.forEach(function (f) {
            var r = el('div', 'kv__row');
            var k = el('span', 'kv__k');
            k.style.minWidth = '130px';
            k.style.fontWeight = '600';
            k.textContent = f.name + (f.category ? ' (' + f.category + ')' : '');
            r.appendChild(k);
            var v = el('span', 'kv__v');
            v.style.fontFamily = 'var(--mono)';
            v.style.fontSize = '13.5px';
            v.textContent = f.expr + (f.note ? '  — ' + f.note : '');
            r.appendChild(v);
            var eb = el('button', 'btn btn--xs btn--ghost', T('edit'));
            eb.type = 'button';
            eb.addEventListener('click', function () { editFormula(f); });
            r.appendChild(eb);
            ckv.appendChild(r);
          });
          cb.appendChild(ckv);
          cc.appendChild(cb);
          listHost.appendChild(cc);
        }

        FORMULAS.forEach(function (sec) {
          var matched = sec.items.filter(function (it) {
            if (!ql) return true;
            return (Tools.label(sec.g) + ' ' + it[0] + ' ' + it[1]).toLowerCase().indexOf(ql) >= 0;
          });
          if (!matched.length) return;
          var c = card(Tools.label(sec.g), 'note');
          var b = el('div', 'card__body');
          var kv = el('div', 'kv');
          matched.forEach(function (it) {
            var r = el('div', 'kv__row');
            var k = el('span', 'kv__k');
            k.style.minWidth = '130px';
            k.style.fontWeight = '600';
            k.textContent = it[0];
            r.appendChild(k);
            var v = el('span', 'kv__v');
            v.style.fontFamily = 'var(--mono)';
            v.style.fontSize = '13.5px';
            v.textContent = it[1];
            r.appendChild(v);
            kv.appendChild(r);
          });
          b.appendChild(kv);
          c.appendChild(b);
          listHost.appendChild(c);
        });
      }

      qIn.addEventListener('input', U.debounce(drawFormulas, 150));
      drawFormulas();
      frag.appendChild(wrap);
      return frag;
    }
  });

  /* ---- Periodic table ---- */
  var ELEMENTS_RAW = '1,H,Hydrogen,1.008,nonmetal;2,He,Helium,4.0026,noble;3,Li,Lithium,6.94,alkali;4,Be,Beryllium,9.0122,alkaline;5,B,Boron,10.81,metalloid;6,C,Carbon,12.011,nonmetal;7,N,Nitrogen,14.007,nonmetal;8,O,Oxygen,15.999,nonmetal;9,F,Fluorine,18.998,halogen;10,Ne,Neon,20.180,noble;11,Na,Sodium,22.990,alkali;12,Mg,Magnesium,24.305,alkaline;13,Al,Aluminium,26.982,post;14,Si,Silicon,28.085,metalloid;15,P,Phosphorus,30.974,nonmetal;16,S,Sulfur,32.06,nonmetal;17,Cl,Chlorine,35.45,halogen;18,Ar,Argon,39.948,noble;19,K,Potassium,39.098,alkali;20,Ca,Calcium,40.078,alkaline;21,Sc,Scandium,44.956,transition;22,Ti,Titanium,47.867,transition;23,V,Vanadium,50.942,transition;24,Cr,Chromium,51.996,transition;25,Mn,Manganese,54.938,transition;26,Fe,Iron,55.845,transition;27,Co,Cobalt,58.933,transition;28,Ni,Nickel,58.693,transition;29,Cu,Copper,63.546,transition;30,Zn,Zinc,65.38,transition;31,Ga,Gallium,69.723,post;32,Ge,Germanium,72.630,metalloid;33,As,Arsenic,74.922,metalloid;34,Se,Selenium,78.971,nonmetal;35,Br,Bromine,79.904,halogen;36,Kr,Krypton,83.798,noble;37,Rb,Rubidium,85.468,alkali;38,Sr,Strontium,87.62,alkaline;39,Y,Yttrium,88.906,transition;40,Zr,Zirconium,91.224,transition;41,Nb,Niobium,92.906,transition;42,Mo,Molybdenum,95.95,transition;43,Tc,Technetium,98,transition;44,Ru,Ruthenium,101.07,transition;45,Rh,Rhodium,102.91,transition;46,Pd,Palladium,106.42,transition;47,Ag,Silver,107.87,transition;48,Cd,Cadmium,112.41,transition;49,In,Indium,114.82,post;50,Sn,Tin,118.71,post;51,Sb,Antimony,121.76,metalloid;52,Te,Tellurium,127.60,metalloid;53,I,Iodine,126.90,halogen;54,Xe,Xenon,131.29,noble;55,Cs,Caesium,132.91,alkali;56,Ba,Barium,137.33,alkaline;57,La,Lanthanum,138.91,lanthanide;58,Ce,Cerium,140.12,lanthanide;59,Pr,Praseodymium,140.91,lanthanide;60,Nd,Neodymium,144.24,lanthanide;61,Pm,Promethium,145,lanthanide;62,Sm,Samarium,150.36,lanthanide;63,Eu,Europium,151.96,lanthanide;64,Gd,Gadolinium,157.25,lanthanide;65,Tb,Terbium,158.93,lanthanide;66,Dy,Dysprosium,162.50,lanthanide;67,Ho,Holmium,164.93,lanthanide;68,Er,Erbium,167.26,lanthanide;69,Tm,Thulium,168.93,lanthanide;70,Yb,Ytterbium,173.05,lanthanide;71,Lu,Lutetium,174.97,lanthanide;72,Hf,Hafnium,178.49,transition;73,Ta,Tantalum,180.95,transition;74,W,Tungsten,183.84,transition;75,Re,Rhenium,186.21,transition;76,Os,Osmium,190.23,transition;77,Ir,Iridium,192.22,transition;78,Pt,Platinum,195.08,transition;79,Au,Gold,196.97,transition;80,Hg,Mercury,200.59,transition;81,Tl,Thallium,204.38,post;82,Pb,Lead,207.2,post;83,Bi,Bismuth,208.98,post;84,Po,Polonium,209,post;85,At,Astatine,210,halogen;86,Rn,Radon,222,noble;87,Fr,Francium,223,alkali;88,Ra,Radium,226,alkaline;89,Ac,Actinium,227,actinide;90,Th,Thorium,232.04,actinide;91,Pa,Protactinium,231.04,actinide;92,U,Uranium,238.03,actinide;93,Np,Neptunium,237,actinide;94,Pu,Plutonium,244,actinide;95,Am,Americium,243,actinide;96,Cm,Curium,247,actinide;97,Bk,Berkelium,247,actinide;98,Cf,Californium,251,actinide;99,Es,Einsteinium,252,actinide;100,Fm,Fermium,257,actinide;101,Md,Mendelevium,258,actinide;102,No,Nobelium,259,actinide;103,Lr,Lawrencium,266,actinide;104,Rf,Rutherfordium,267,transition;105,Db,Dubnium,268,transition;106,Sg,Seaborgium,269,transition;107,Bh,Bohrium,270,transition;108,Hs,Hassium,269,transition;109,Mt,Meitnerium,278,transition;110,Ds,Darmstadtium,281,transition;111,Rg,Roentgenium,282,transition;112,Cn,Copernicium,285,transition;113,Nh,Nihonium,286,post;114,Fl,Flerovium,289,post;115,Mc,Moscovium,290,post;116,Lv,Livermorium,293,post;117,Ts,Tennessine,294,halogen;118,Og,Oganesson,294,noble';

  var ELEMENTS = ELEMENTS_RAW.split(';').map(function (s) {
    var p = s.split(',');
    return { z: +p[0], sym: p[1], name: p[2], mass: +p[3], cat: p[4] };
  });

  var CAT_COLORS = {
    alkali: '#e8590c', alkaline: '#d98324', transition: '#3b82f6', post: '#0f9d8f',
    metalloid: '#5c940d', nonmetal: '#2b8a3e', halogen: '#9c36b5', noble: '#8b5cf6',
    lanthanide: '#d6336c', actinide: '#0b7285'
  };

  Tools.register({
    id: 'elements', group: 'learn', icon: 'grid', accent: '#0b7285',
    title: { en: 'Periodic table', zh: '元素周期表' },
    desc: { en: 'All 118 elements, searchable', zh: '全部 118 种元素速查' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = card(T('elements'), 'grid');
      var h = c.querySelector('.card__head');
      var q = document.createElement('input');
      q.className = 'input';
      q.placeholder = T('search');
      q.style.maxWidth = '200px';
      h.appendChild(q);
      var b = el('div', 'card__body periodic');
      q.setAttribute('aria-label', T('elements'));
      var help = el('div', 'periodic__help', ZH() ? '横向滑动查看完整周期表' + SEP(' · ') + '点击元素查看详情' : 'Scroll horizontally to explore' + SEP(' · ') + 'select an element for details');
      b.appendChild(help);
      var scroller = el('div', 'periodic__scroll');
      scroller.tabIndex = 0;
      scroller.setAttribute('role', 'region');
      scroller.setAttribute('aria-label', T('elements'));
      var grid = el('div', 'periodic__grid');
      scroller.appendChild(grid);
      b.appendChild(scroller);
      var count = el('div', 'periodic__count');
      count.setAttribute('aria-live', 'polite');
      b.appendChild(count);

      function position(e) {
        if (e.z === 1) return { group: 1, period: 1 };
        if (e.z === 2) return { group: 18, period: 1 };
        if (e.z <= 10) return { group: e.z <= 4 ? e.z - 2 : e.z + 8, period: 2 };
        if (e.z <= 18) return { group: e.z <= 12 ? e.z - 10 : e.z, period: 3 };
        if (e.z <= 36) return { group: e.z - 18, period: 4 };
        if (e.z <= 54) return { group: e.z - 36, period: 5 };
        if (e.z <= 56) return { group: e.z - 54, period: 6 };
        if (e.z <= 71) return { group: e.z - 54, period: 9 };
        if (e.z <= 86) return { group: e.z - 68, period: 6 };
        if (e.z <= 88) return { group: e.z - 86, period: 7 };
        if (e.z <= 103) return { group: e.z - 86, period: 10 };
        return { group: e.z - 100, period: 7 };
      }
      for (var g = 1; g <= 18; g++) {
        var gh = el('div', 'periodic__group', String(g));
        gh.style.gridColumn = String(g + 1); gh.style.gridRow = '1';
        grid.appendChild(gh);
      }
      for (var p = 1; p <= 7; p++) {
        var ph = el('div', 'periodic__period', String(p));
        ph.style.gridColumn = '1'; ph.style.gridRow = String(p + 1);
        grid.appendChild(ph);
      }
      [[6, '57–71'], [7, '89–103']].forEach(function (s) {
        var marker = el('div', 'periodic__marker');
        marker.style.gridColumn = '4'; marker.style.gridRow = String(s[0] + 1);
        marker.appendChild(el('span', '', s[1]));
        marker.appendChild(el('small', '', s[0] === 6 ? 'La–Lu' : 'Ac–Lr'));
        grid.appendChild(marker);
      });
      [[9, '57–71'], [10, '89–103']].forEach(function (s) {
        var label = el('div', 'periodic__period periodic__period--series', s[1]);
        label.style.gridColumn = '1'; label.style.gridRow = String(s[0] + 1);
        grid.appendChild(label);
      });
      ELEMENTS.forEach(function (e) {
        var pos = position(e);
        var cell = el('button', 'periodic__element');
        cell.type = 'button';
        cell.dataset.z = String(e.z);
        cell.dataset.category = e.cat;
        cell.style.gridColumn = String(pos.group + 1);
        cell.style.gridRow = String(pos.period + 1);
        cell.style.setProperty('--element-color', CAT_COLORS[e.cat] || 'var(--accent)');
        cell.setAttribute('aria-label', e.z + ' ' + e.name + ' ' + e.sym);
        cell.appendChild(el('span', 'periodic__number', String(e.z)));
        cell.appendChild(el('strong', 'periodic__symbol', e.sym));
        cell.appendChild(el('span', 'periodic__name', e.name));
        cell.appendChild(el('span', 'periodic__mass', String(e.mass)));
        cell.addEventListener('click', function () { show(e); });
        grid.appendChild(cell);
      });
      function renderList() {
        var filter = q.value.trim().toLowerCase();
        var matches = 0;
        grid.querySelectorAll('.periodic__element').forEach(function (cell) {
          var e = ELEMENTS[Number(cell.dataset.z) - 1];
          var match = !filter || (e.name + ' ' + e.sym + ' ' + e.z).toLowerCase().indexOf(filter) >= 0;
          cell.classList.toggle('is-dimmed', !match);
          cell.classList.toggle('is-match', !!filter && match);
          cell.setAttribute('aria-pressed', filter && match ? 'true' : 'false');
          if (match) matches++;
        });
        count.textContent = ZH() ? matches + ' / 118 种元素' : matches + ' / 118 elements';
      }

      /* Accurate Orbital Notation & Valence Box Diagram for all 118 elements (incl. all 20 quantum exceptions) */
      var AUFBAU = [
        ['1s', 2, 1], ['2s', 2, 1], ['2p', 6, 3], ['3s', 2, 1], ['3p', 6, 3],
        ['4s', 2, 1], ['3d', 10, 5], ['4p', 6, 3], ['5s', 2, 1], ['4d', 10, 5],
        ['5p', 6, 3], ['6s', 2, 1], ['4f', 14, 7], ['5d', 10, 5], ['6p', 6, 3],
        ['7s', 2, 1], ['5f', 14, 7], ['6d', 10, 5], ['7p', 6, 3]
      ];
      var ORB_EXCEPTIONS = {
        24: { '4s': 1, '3d': 5 }, 29: { '4s': 1, '3d': 10 },
        41: { '5s': 1, '4d': 4 }, 42: { '5s': 1, '4d': 5 }, 44: { '5s': 1, '4d': 7 },
        45: { '5s': 1, '4d': 8 }, 46: { '5s': 0, '4d': 10 }, 47: { '5s': 1, '4d': 10 },
        57: { '4f': 0, '5d': 1 }, 58: { '4f': 1, '5d': 1 }, 64: { '4f': 7, '5d': 1 },
        78: { '6s': 1, '5d': 9 }, 79: { '6s': 1, '5d': 10 },
        89: { '5f': 0, '6d': 1 }, 90: { '5f': 0, '6d': 2 }, 91: { '5f': 2, '6d': 1 },
        92: { '5f': 3, '6d': 1 }, 93: { '5f': 4, '6d': 1 }, 96: { '5f': 7, '6d': 1 },
        103: { '6d': 0, '7p': 1 }
      };
      var NOBLES = [[86, 'Rn'], [54, 'Xe'], [36, 'Kr'], [18, 'Ar'], [10, 'Ne'], [2, 'He']];
      var SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
      function toSup(n) { return String(n).replace(/\d/g, function (d) { return SUP[d] || d; }); }

      function orbitalConfig(z) {
        var counts = {};
        var rem = z;
        for (var i = 0; i < AUFBAU.length && rem > 0; i++) {
          var take = Math.min(rem, AUFBAU[i][1]);
          counts[AUFBAU[i][0]] = take;
          rem -= take;
        }
        var ex = ORB_EXCEPTIONS[z];
        if (ex) {
          Object.keys(ex).forEach(function (k) {
            if (ex[k] === 0) delete counts[k];
            else counts[k] = ex[k];
          });
        }
        var fullParts = [], shells = {};
        AUFBAU.forEach(function (sub) {
          var n = counts[sub[0]] || 0;
          if (!n) return;
          fullParts.push({ sub: sub[0], count: n, boxes: sub[2] });
          var sh = Number(sub[0][0]);
          shells[sh] = (shells[sh] || 0) + n;
        });
        var nobleSym = '', nobleZ = 0;
        for (var j = 0; j < NOBLES.length; j++) {
          if (z > NOBLES[j][0]) { nobleZ = NOBLES[j][0]; nobleSym = NOBLES[j][1]; break; }
        }
        var valence = [];
        if (nobleZ > 0) {
          var nc = orbitalConfig(nobleZ);
          var nMap = {};
          nc.parts.forEach(function (p) { nMap[p.sub] = p.count; });
          fullParts.forEach(function (p) {
            if (nMap[p.sub] !== p.count) valence.push(p);
          });
        } else {
          valence = fullParts.slice();
        }
        var fullStr = fullParts.map(function (p) { return p.sub + toSup(p.count); }).join(' ');
        var shortStr = nobleSym
          ? '[' + nobleSym + '] ' + valence.map(function (p) { return p.sub + toSup(p.count); }).join(' ')
          : fullStr;
        var shellList = Object.keys(shells).sort(function (a, b) { return +a - +b; }).map(function (k) { return shells[k]; }).join(', ');
        return { parts: fullParts, valence: valence, full: fullStr, shorthand: shortStr, shells: shellList };
      }

      function show(e) {
        var orb = orbitalConfig(e.z);
        var wrap = el('div', 'stack');
        var body = el('div', 'kv');
        [['Atomic number', e.z], ['Symbol', e.sym], ['Name', e.name], ['Atomic mass', e.mass + ' u'],
         ['Category', e.cat], ['Protons / electrons', e.z], ['Neutrons (rounded)', Math.round(e.mass) - e.z],
         [ZH() ? '电子层分布' : 'Electron shells', orb.shells]].forEach(function (p) {
          var r = el('div', 'kv__row');
          r.appendChild(el('span', 'kv__k', p[0]));
          r.appendChild(el('span', 'kv__v', String(p[1])));
          body.appendChild(r);
        });
        wrap.appendChild(body);

        /* Orbital Notation panel (dash chat: "periodic table可以放orbital notation") */
        var orbBox = el('div', 'pt-orbitals');
        orbBox.appendChild(el('div', 'section-title', ZH() ? '电子轨道排布 (Orbital Notation)' : 'Orbital Notation'));
        var oKv = el('div', 'kv');
        [
          [ZH() ? '简写式' : 'Noble gas', orb.shorthand],
          [ZH() ? '完整排布' : 'Full config', orb.full]
        ].forEach(function (pair) {
          var r = el('div', 'kv__row');
          r.appendChild(el('span', 'kv__k', pair[0]));
          var v = el('span', 'kv__v', pair[1]);
          v.style.fontFamily = 'var(--mono)';
          v.style.fontSize = '12.5px';
          r.appendChild(v);
          oKv.appendChild(r);
        });
        orbBox.appendChild(oKv);

        /* Valence Orbital Box Diagram (Hund's rule: ↑ then ↑↓) */
        var boxesWrap = el('div', 'pt-orb-boxes');
        orb.valence.forEach(function (sub) {
          var subCol = el('div', 'pt-orb-sub');
          var row = el('div', 'pt-orb-row');
          for (var bi = 0; bi < sub.boxes; bi++) {
            var up = bi < sub.count;
            var dn = (bi + sub.boxes) < sub.count;
            row.appendChild(el('span', 'pt-orb-box', up && dn ? '↑↓' : up ? '↑' : ''));
          }
          subCol.appendChild(row);
          subCol.appendChild(el('span', 'pt-orb-lbl', sub.sub + toSup(sub.count)));
          boxesWrap.appendChild(subCol);
        });
        orbBox.appendChild(boxesWrap);
        wrap.appendChild(orbBox);

        global.UI.dialog({
          title: e.z + SEP(' · ') + e.name + ' (' + e.sym + ')',
          body: wrap, size: 'md',
          actions: [{ label: T('close') }]
        });
      }

      q.addEventListener('input', U.debounce(renderList, 180));
      renderList();
      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  Tools.register({
    id: 'cite', group: 'learn', icon: 'note', accent: '#5c6a80',
    title: { en: 'Citation maker', zh: '引用生成器' },
    desc: { en: 'MLA, APA and Harvard references', zh: 'MLA、APA、Harvard 引用格式' },
    render: function () {
      var frag = document.createDocumentFragment();
      var st = global.__cite || (global.__cite = { style: 'mla', type: 'book', author: '', title: '', container: '', year: '', publisher: '', url: '', accessed: U.today(), pages: '' });

      var c = card(T('cite'), 'note');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '13px';

      var seg = el('div', 'segmented');
      seg.style.maxWidth = '300px';
      [['mla', 'MLA'], ['apa', 'APA'], ['harvard', 'Harvard']].forEach(function (o) {
        var btn = el('button', null, o[1]);
        btn.type = 'button';
        if (st.style === o[0]) btn.classList.add('is-active');
        btn.addEventListener('click', function () { st.style = o[0]; global.App.refresh(); });
        seg.appendChild(btn);
      });
      b.appendChild(seg);

      var typeSeg = el('div', 'segmented');
      typeSeg.style.maxWidth = '400px';
      [['book', ZH() ? '书籍' : 'Book'], ['web', ZH() ? '网页' : 'Website'], ['journal', ZH() ? '期刊' : 'Journal']].forEach(function (o) {
        var btn = el('button', null, o[1]);
        btn.type = 'button';
        if (st.type === o[0]) btn.classList.add('is-active');
        btn.addEventListener('click', function () { st.type = o[0]; global.App.refresh(); });
        typeSeg.appendChild(btn);
      });
      b.appendChild(typeSeg);

      var form = el('div', 'formgrid');
      function f(label, key, ph) {
        var x = global.UI.field({ label: label, value: st[key], placeholder: ph });
        x._input.addEventListener('input', function () { st[key] = x._input.value; render(); });
        return x;
      }
      form.appendChild(f(ZH() ? '作者' : 'Author', 'author', 'Smith, John'));
      form.appendChild(f(ZH() ? '标题' : 'Title', 'title', ''));
      if (st.type === 'book') {
        form.appendChild(global.UI.row([f(ZH() ? '出版社' : 'Publisher', 'publisher'), f(ZH() ? '年份' : 'Year', 'year')]));
      } else if (st.type === 'journal') {
        form.appendChild(global.UI.row([f(ZH() ? '期刊名' : 'Journal', 'container'), f(ZH() ? '页码' : 'Pages', 'pages')]));
        form.appendChild(global.UI.row([f(ZH() ? '卷' : 'Volume', 'volume'), f(ZH() ? '期' : 'Issue', 'issue')]));
        form.appendChild(global.UI.row([f(ZH() ? '年份' : 'Year', 'year'), f('DOI / URL', 'journalUrl')]));
      } else {
        form.appendChild(global.UI.row([f(ZH() ? '网站' : 'Website', 'container'), f(ZH() ? '年份' : 'Year', 'year')]));
        form.appendChild(f('URL', 'url'));
        form.appendChild(f(ZH() ? '访问日期' : 'Accessed', 'accessed', 'YYYY-MM-DD'));
      }
      b.appendChild(form);

      b.appendChild(el('p', 'note', ZH() ? '生成纯文本初稿。请按指定格式核对作者写法、大小写和斜体。'
        : 'Plain-text draft. Check author names, capitalization and italics against the required style.'));

      var out = el('div', 'banner');
      out.style.display = 'block';
      out.style.fontFamily = 'var(--mono)';
      out.style.fontSize = '13px';
      out.style.whiteSpace = 'pre-wrap';
      b.appendChild(out);

      var copyBtn = el('button', 'btn btn--sm');
      copyBtn.type = 'button';
      copyBtn.textContent = T('copy');
      copyBtn.addEventListener('click', function () {
        var txt = out.textContent;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(
            function () { global.UI.toast(T('toast_copied'), 'ok'); },
            function () { global.UI.toast(txt, 'ok'); }
          );
        } else global.UI.toast(txt, 'ok');
      });
      b.appendChild(copyBtn);

      function render() {
        var author = st.author.trim(), title = st.title.trim();
        copyBtn.disabled = !title;
        if (!title) {
          out.textContent = ZH() ? '请输入标题以预览引用。' : 'Enter a title to preview the reference.';
          return;
        }
        function sentence(value) {
          return value && (/[.!?]$/.test(value) ? value : value + '.');
        }
        var book = st.type === 'book', web = st.type === 'web';
        var year = st.year.trim(), venue = book ? st.publisher : st.container;
        var volume = st.volume || '', issue = st.issue || '', pages = st.pages || '';
        var url = web ? st.url : (!book ? st.journalUrl : '');
        if (url && /^10\.\d{4,9}\//.test(url)) url = 'https://doi.org/' + url;
        var parts;
        if (st.style === 'mla') {
          var details = [venue, !book && !web && volume && 'vol. ' + volume,
            !book && !web && issue && 'no. ' + issue, year, !book && !web && pages && 'pp. ' + pages, url];
          parts = [sentence(author), book ? sentence(title) : '“' + sentence(title) + '”',
            sentence(details.filter(Boolean).join(', ')), web && st.accessed && sentence('Accessed ' + st.accessed)];
        } else {
          var date = '(' + (year || 'n.d.') + ')';
          var journal = [venue, volume + (issue ? '(' + issue + ')' : ''), pages].filter(Boolean).join(', ');
          if (st.style === 'apa') {
            parts = [author || sentence(title), sentence(date), author && sentence(title), sentence(book || web ? venue : journal), url];
          } else {
            parts = [author || title, date, author && sentence(book || web ? title : '‘' + title + '’'),
              sentence(book || web ? venue : journal), url && (web ? 'Available at: ' : '') + url,
              web && st.accessed && '(Accessed: ' + st.accessed + ').'];
          }
        }
        out.textContent = parts.filter(Boolean).join(' ');
      }
      render();

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  Tools.register({
    id: 'wordcount', group: 'learn', icon: 'note', accent: '#3b82f6',
    title: { en: 'Essay tool', zh: '写作助手' },
    desc: { en: 'Word count and reading time', zh: '字数统计与阅读时长' },
    render: function () {
      var frag = document.createDocumentFragment();
      var st = global.__wc || (global.__wc = { text: '' });
      var c = card(T('wordcount'), 'note');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '13px';

      var ta = document.createElement('textarea');
      ta.className = 'input';
      ta.rows = 12;
      ta.placeholder = ZH() ? '在这里粘贴或输入你的文章…' : 'Paste or type your essay here…';
      ta.value = st.text;
      b.appendChild(ta);

      var out = el('div', 'grid4');
      b.appendChild(out);

      function run() {
        st.text = ta.value;
        var text = st.text;
        var words = typeof Intl.Segmenter === 'function'
          ? Array.from(new Intl.Segmenter(global.I18N.getLang(), { granularity: 'word' }).segment(text)).filter(function (item) { return item.isWordLike; }).length
          : (text.match(/[\u4e00-\u9fff]|[^\s\u4e00-\u9fff.,!?。！？]+/g) || []).length;
        var chars = Array.from(text).length;
        var charsNoSpace = Array.from(text.replace(/\s/g, '')).length;
        var sentences = (text.match(/[.!?。！？]+/g) || []).length || (words ? 1 : 0);
        var paragraphs = text.split(/\n\s*\n/).filter(function (s) { return s.trim(); }).length;
        var readMin = words / 200;
        var speakMin = words / 130;

        out.innerHTML = '';
        function tile(l, v, m) {
          var t = el('div', 'tile');
          t.appendChild(el('div', 'tile__label', l));
          t.appendChild(el('div', 'tile__value', v));
          if (m) t.appendChild(el('div', 'tile__meta', m));
          return t;
        }
        out.appendChild(tile(ZH() ? '词数' : 'Words', String(words)));
        out.appendChild(tile(ZH() ? '字符' : 'Characters', String(chars), charsNoSpace + ' ' + (ZH() ? '不含空格' : 'no spaces')));
        out.appendChild(tile(ZH() ? '句数' : 'Sentences', String(sentences), paragraphs + ' ' + (ZH() ? '段' : 'paragraphs')));
        out.appendChild(tile(ZH() ? '阅读时长' : 'Reading time', U.round(readMin, 1) + ' min', (ZH() ? '朗读 ' : 'aloud ') + U.round(speakMin, 1) + ' min'));
      }
      ta.addEventListener('input', U.debounce(run, 220));
      run();

      var actions = el('div', 'hstack');
      if (global.AI && global.AI.available && global.AI.available()) {
        var aiBtn = el('button', 'btn btn--sm btn--soft');
        aiBtn.type = 'button';
        aiBtn.textContent = T('ai') + ' — ' + (ZH() ? '检查语法' : 'check grammar');
        aiBtn.addEventListener('click', function () {
          if (!st.text.trim()) { global.UI.toast(T('empty'), 'error'); return; }
          global.App.go('tool', 'ai');
          setTimeout(function () {
            var box = document.getElementById('ai-input');
            if (box) { box.value = (ZH() ? '检查这段英文的语法：\n\n' : 'Check the grammar in this piece of writing:\n\n') + st.text.slice(0, 3000); box.focus(); }
          }, 260);
        });
        actions.appendChild(aiBtn);
      }
      var cp = el('button', 'btn btn--sm');
      cp.type = 'button';
      cp.textContent = T('copy');
      cp.addEventListener('click', function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(st.text).then(
            function () { global.UI.toast(T('toast_copied'), 'ok'); },
            function () { global.UI.toast(T('toast_failed'), 'error'); }
          );
        }
      });
      actions.appendChild(cp);
      b.appendChild(actions);

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  Tools.register({
    id: 'quizgen', group: 'learn', icon: 'sparkle', accent: '#8b5cf6',
    title: { en: 'Practice question maker', zh: '练习题生成' },
    desc: { en: 'Generate practice questions with an answer key', zh: '生成练习题并查看答案' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = card(T('quizgen'), 'sparkle');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '13px';

      var useAI = global.AI && global.AI.available();
      var form = el('div', 'formgrid');
      var fTopic = useAI ? global.UI.field({ label: ZH() ? '主题' : 'Topic', value: '', placeholder: ZH() ? '例如：一元二次方程' : 'e.g. quadratic equations', wide: true }) : global.UI.field({
        label: ZH() ? '主题' : 'Topic', type: 'select', options: [
          { value: 'arithmetic', label: ZH() ? '四则运算' : 'Arithmetic' },
          { value: 'linear', label: ZH() ? '一元一次方程' : 'Linear equations' },
          { value: 'quadratic', label: ZH() ? '一元二次方程' : 'Quadratic equations' }
        ]
      });
      var fCount = global.UI.field({ label: ZH() ? '题数' : 'Questions', type: 'number', value: 5, min: 1, max: 20 });
      fCount._input.required = true;
      var fLevel = global.UI.field({
        label: ZH() ? '难度' : 'Level', type: 'select',
        options: [
          { value: '', label: ZH() ? '默认' : 'Default' },
          { value: 'foundation', label: ZH() ? '基础' : 'Foundation' },
          { value: 'intermediate', label: ZH() ? '进阶' : 'Intermediate' },
          { value: 'exam', label: ZH() ? '考试难度' : 'Exam level' }
        ]
      });
      form.appendChild(fTopic);
      form.appendChild(global.UI.row([fCount, fLevel]));
      b.appendChild(form);

      var out = el('div');
      out.style.whiteSpace = 'pre-wrap';
      out.style.fontSize = '14px';
      out.style.lineHeight = '1.6';
      b.appendChild(out);

      var go = el('button', 'btn btn--primary');
      go.type = 'button';
      var generateLabel = ZH() ? '生成练习题' : 'Generate questions';
      go.textContent = generateLabel;
      go.addEventListener('click', function () {
        var topic = fTopic._input.value.trim();
        var count = Number(fCount._input.value);
        if (!topic) { global.UI.toast(ZH() ? '请输入主题' : 'Enter a topic', 'error'); return; }
        if (!Number.isInteger(count) || count < 1 || count > 20) { fCount._input.reportValidity(); return; }
        var level = fLevel._input.value;
        out.textContent = '';
        if (!useAI) {
          var questions = el('ol'), answers = el('ol');
          var bound = level === 'exam' ? 30 : (level === 'intermediate' ? 15 : 7);
          for (var i = 0; i < count; i++) {
            var a = 1 + Math.floor(Math.random() * bound), b = 1 + Math.floor(Math.random() * bound);
            var q, answer;
            if (topic === 'quadratic') {
              q = 'x² − ' + (a + b) + 'x + ' + (a * b) + ' = 0';
              answer = a === b ? 'x = ' + a : 'x ∈ {' + Math.min(a, b) + ', ' + Math.max(a, b) + '}';
            } else if (topic === 'linear') {
              q = a + 'x + ' + b + ' = ' + (a * b + b);
              answer = 'x = ' + b;
            } else {
              q = a + ' × ' + b + ' = ?';
              answer = String(a * b);
            }
            questions.appendChild(el('li', '', q));
            answers.appendChild(el('li', '', answer));
          }
          out.appendChild(questions);
          var key = el('details');
          key.appendChild(el('summary', '', ZH() ? '参考答案' : 'Answer key'));
          key.appendChild(answers);
          out.appendChild(key);
          return;
        }
        go.disabled = true;
        go.textContent = T('ai_thinking');
        global.AI.quiz(topic, count, level)
          .then(function (text) { out.textContent = text; })
          .catch(function (e) { out.textContent = (e && e.message) || 'Error'; })
          .then(function () { go.disabled = false; go.textContent = generateLabel; });
      });
      b.appendChild(go);

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ================================================================== */
  /* AI                                                                  */
  /* ================================================================== */
  function aiUnavailable() {
    var d = el('div', 'banner banner--warn');
    d.appendChild(global.UI.icon('warn', 16));
    d.appendChild(el('span', '', T('ai_signin')));
    return d;
  }

  Tools.register({
    id: 'ai', group: 'ai', icon: 'sparkle', accent: '#8b5cf6',
    title: { en: 'AI study helper', zh: 'AI 学习助手' },
    desc: { en: 'Explain, summarise, plan and quiz', zh: '讲解、总结、计划与出题' },
    render: function () {
      var st = global.__ai || (global.__ai = { messages: [], conversationId: null, busy: false });
      var frag = document.createDocumentFragment();
      var c = card(T('ai'), 'sparkle');
      var h = c.querySelector('.card__head');
      var clear = el('button', 'btn btn--sm btn--ghost', T('ai_clear'));
      clear.type = 'button';
      clear.addEventListener('click', function () {
        st.messages = [];
        st.conversationId = null;
        global.App.refresh();
      });
      h.appendChild(clear);

      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '13px';

      if (!(global.AI && global.AI.available())) b.appendChild(aiUnavailable());

      var hint = el('p', '', T('ai_hint'));
      hint.style.fontSize = '12.5px';
      hint.style.color = 'var(--text-faint)';
      b.appendChild(hint);

      var log = el('div');
      log.style.display = 'flex';
      log.style.flexDirection = 'column';
      log.style.gap = '10px';
      log.style.maxHeight = '440px';
      log.style.overflowY = 'auto';
      log.style.padding = '4px 2px';
      b.appendChild(log);

      function bubble(role, text) {
        var d = el('div');
        d.style.padding = '10px 13px';
        d.style.borderRadius = '13px';
        d.style.fontSize = '14px';
        d.style.lineHeight = '1.6';
        d.style.whiteSpace = 'pre-wrap';
        d.style.maxWidth = '92%';
        if (role === 'user') {
          d.style.background = 'var(--accent)';
          d.style.color = '#fff';
          d.style.alignSelf = 'flex-end';
          d.style.borderBottomRightRadius = '5px';
        } else {
          d.style.background = 'var(--surface-2)';
          d.style.border = '1px solid var(--border)';
          d.style.alignSelf = 'flex-start';
          d.style.borderBottomLeftRadius = '5px';
        }
        d.textContent = text;
        log.appendChild(d);
        log.scrollTop = log.scrollHeight;
        return d;
      }

      if (!st.messages.length) {
        var sug = el('div', 'chips');
        ['ai_suggest_1', 'ai_suggest_2', 'ai_suggest_3', 'ai_suggest_4'].forEach(function (k) {
          sug.appendChild(global.UI.chip(T(k), { kind: 'outline', onClick: function () { send(T(k)); } }));
        });
        log.appendChild(sug);
      } else {
        st.messages.forEach(function (m) { bubble(m.role, m.content); });
      }

      var row = el('div', 'hstack');
      var ta = document.createElement('textarea');
      ta.id = 'ai-input';
      ta.className = 'input';
      ta.rows = 2;
      ta.placeholder = T('ai_placeholder');
      ta.style.flex = '1 1 260px';
      ta.addEventListener('keydown', function (e) {
        if (e.isComposing || e.keyCode === 229) return;
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(ta.value); }
      });
      row.appendChild(ta);

      var go = el('button', 'btn btn--primary');
      go.type = 'button';
      go.textContent = T('ai_ask');
      go.disabled = !(global.AI && global.AI.available());
      go.addEventListener('click', function () { send(ta.value); });
      row.appendChild(go);
      b.appendChild(row);

      var ctxRow = el('div', 'hstack');
      ctxRow.appendChild(global.UI.chip(T('ai_context'), {
        kind: 'outline',
        onClick: function () {
          var ctx = global.AI.workloadContext();
          ta.value = (ZH() ? '这是我目前的作业情况：\n' : 'Here is my current workload:\n') + ctx + (ZH() ? '\n\n请帮我制定今晚的复习计划。' : '\n\nPlease build me a plan for tonight.');
          ta.focus();
        }
      }));
      b.appendChild(ctxRow);

      function send(text) {
        text = String(text || '').trim();
        if (!text || st.busy || !(global.AI && global.AI.available())) return;
        if (!st.conversationId) st.conversationId = global.AI.newConversationId();
        ta.value = '';
        st.messages.push({ role: 'user', content: text });
        bubble('user', text);
        var target = bubble('assistant', '');
        st.busy = true;
        go.disabled = true;
        go.textContent = T('ai_thinking');

        /* Bounded context so the model always sees the recent thread. */
        var context = st.messages.slice(-12);
        global.AI.chat(context, {
          conversationId: st.conversationId,
          onDelta: function (chunk) {
            target.textContent += chunk;
            log.scrollTop = log.scrollHeight;
          }
        }).then(function (full) {
          st.messages.push({ role: 'assistant', content: full });
          st.messages = st.messages.slice(-24);
        }).catch(function (e) {
          target.textContent = (ZH() ? '出错了：' : 'Error: ') + ((e && (e.error && e.error.message || e.message)) || 'unknown');
          target.style.color = 'var(--danger)';
        }).then(function () {
          st.busy = false;
          go.disabled = !(global.AI && global.AI.available());
          go.textContent = T('ai_ask');
          log.scrollTop = log.scrollHeight;
        });
      }

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  Tools.register({
    id: 'summarize', group: 'ai', icon: 'sparkle', accent: '#0f9d8f',
    title: { en: 'Note summariser', zh: '笔记总结' },
    desc: { en: 'Turn notes into a revision sheet', zh: '把笔记变成复习提纲' },
    render: function () {
      var frag = document.createDocumentFragment();
      var st = global.__summ || (global.__summ = { text: '' });
      var c = card(T('summarize'), 'sparkle');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '13px';

      if (!(global.AI && global.AI.available())) b.appendChild(aiUnavailable());

      var sel = document.createElement('select');
      sel.className = 'input';
      sel.appendChild(new Option(ZH() ? '从我的笔记中选择…' : 'Pick one of my notes…', ''));
      global.Store.all('notes').forEach(function (n) {
        sel.appendChild(new Option(n.title, n.id));
      });
      sel.addEventListener('change', function () {
        var n = global.Store.get('notes', sel.value);
        if (n) { ta.value = n.body || ''; }
      });
      b.appendChild(sel);

      var ta = document.createElement('textarea');
      ta.className = 'input';
      ta.rows = 9;
      ta.placeholder = ZH() ? '粘贴要总结的笔记…' : 'Paste the notes to summarise…';
      ta.value = st.text;
      ta.addEventListener('input', function () { st.text = ta.value; });
      b.appendChild(ta);

      var go = el('button', 'btn btn--primary');
      go.type = 'button';
      go.textContent = T('ai_ask');
      go.disabled = !(global.AI && global.AI.available());
      var out = el('div');
      out.style.whiteSpace = 'pre-wrap';
      out.style.fontSize = '14px';
      out.style.lineHeight = '1.6';
      b.appendChild(go);
      b.appendChild(out);

      go.addEventListener('click', function () {
        var text = ta.value.trim();
        if (!text) { global.UI.toast(T('empty'), 'error'); return; }
        out.textContent = '';
        go.disabled = true;
        go.textContent = T('ai_thinking');
        global.AI.summarize(text)
          .then(function (r) { out.textContent = r; })
          .catch(function (e) { out.textContent = (e && e.message) || 'Error'; })
          .then(function () { go.disabled = !(global.AI && global.AI.available()); go.textContent = T('ai_ask'); });
      });

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ================================================================== */
  /* UTILITIES                                                           */
  /* ================================================================== */
  Tools.register({
    id: 'picker', group: 'utility', icon: 'star', accent: '#e8590c',
    title: { en: 'Random picker', zh: '随机抽取' },
    desc: { en: 'Pick names or make groups', zh: '随机点名与分组' },
    render: function () {
      var frag = document.createDocumentFragment();
      var st = global.__picker || (global.__picker = { names: '', count: 1, groups: 2 });
      var c = card(T('picker'), 'star');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '13px';

      var ta = document.createElement('textarea');
      ta.className = 'input';
      ta.rows = 6;
      ta.placeholder = ZH() ? '每行一个名字' : 'One name per line';
      ta.value = st.names;
      ta.addEventListener('input', function () { st.names = ta.value; });
      b.appendChild(ta);

      var out = el('div', 'tile tile--accent');
      var ov = el('div', 'tile__value');
      out.appendChild(el('div', 'tile__label', T('calc_result')));
      out.appendChild(ov);
      b.appendChild(out);

      var row = el('div', 'hstack');
      var go = el('button', 'btn btn--primary', ZH() ? '抽取' : 'Pick');
      go.type = 'button';
      var grp = el('button', 'btn', ZH() ? '随机分组' : 'Make groups');
      grp.type = 'button';
      row.appendChild(go);
      row.appendChild(grp);
      b.appendChild(row);

      function names() {
        return st.names.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
      }

      go.addEventListener('click', function () {
        var n = names();
        if (!n.length) { global.UI.toast(T('empty'), 'error'); return; }
        ov.style.flexDirection = '';
        ov.style.alignItems = '';
        ov.style.gap = '';
        ov.textContent = n[Math.floor(Math.random() * n.length)];
        if (navigator.vibrate) { try { navigator.vibrate(20); } catch (e) {} }
      });

      grp.addEventListener('click', function () {
        var n = names();
        if (n.length < 2) { global.UI.toast(T('empty'), 'error'); return; }
        var shuffled = n.slice();
        for (var i = shuffled.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var tmp = shuffled[i]; shuffled[i] = shuffled[j]; shuffled[j] = tmp;
        }
        var k = U.clamp(Math.round(st.groups) || 2, 2, shuffled.length);
        var buckets = [];
        for (var g = 0; g < k; g++) buckets.push([]);
        shuffled.forEach(function (nm, idx) { buckets[idx % k].push(nm); });
        ov.innerHTML = '';
        ov.style.flexDirection = 'column';
        ov.style.alignItems = 'flex-start';
        ov.style.gap = '6px';
        buckets.forEach(function (bk, i) {
          var line = el('div');
          line.style.fontSize = '14px';
          line.style.fontWeight = '600';
          line.textContent = (ZH() ? '第 ' : 'Group ') + (i + 1) + ': ' + bk.join(', ');
          ov.appendChild(line);
        });
      });

      var gField = global.UI.field({ label: ZH() ? '分组数' : 'Groups', type: 'number', value: st.groups, min: 2, max: 12 });
      gField._input.addEventListener('input', function () { st.groups = Number(gField._input.value) || 2; });
      b.appendChild(gField);

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  Tools.register({
    id: 'dice', group: 'utility', icon: 'grid', accent: '#5c940d',
    title: { en: 'Dice & random', zh: '骰子与随机数' },
    desc: { en: 'Dice rolls, coins and number ranges', zh: '掷骰、抛硬币与随机数' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = card(T('dice'), 'grid');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '13px';

      var out = el('div', 'tile tile--accent');
      var ov = el('div', 'tile__value');
      ov.style.fontSize = '40px';
      ov.textContent = '\u2014';
      out.appendChild(el('div', 'tile__label', T('calc_result')));
      out.appendChild(ov);
      b.appendChild(out);

      var grid = el('div', 'calctools');
      [['\uD83C\uDFB2 d6', 1, 6], ['\uD83C\uDFB2 d20', 1, 20], ['\uD83C\uDFB2 2d6', 2, 6], ['\uD83E\uDE99 ' + T('dice_coin'), 0, 1, 'coin']].forEach(function (d) {
        var btn = el('button', 'calctool');
        btn.type = 'button';
        btn.appendChild(el('div', 'calctool__name', d[0]));
        btn.addEventListener('click', function () {
          if (d[3] === 'coin') {
            ov.textContent = Math.random() < 0.5 ? T('dice_heads') : T('dice_tails');
            return;
          }
          var total = 0, rolls = [];
          for (var i = 0; i < d[1]; i++) {
            var r = Math.floor(Math.random() * d[2]) + 1;
            rolls.push(r);
            total += r;
          }
          ov.textContent = String(total) + (rolls.length > 1 ? '  (' + rolls.join(' + ') + ')' : '');
        });
        grid.appendChild(btn);
      });
      b.appendChild(grid);

      var row = el('div', 'hstack');
      var minF = global.UI.field({ label: T('dice_min'), type: 'number', value: 1 });
      var maxF = global.UI.field({ label: T('dice_max'), type: 'number', value: 100 });
      row.appendChild(minF);
      row.appendChild(maxF);
      var goBtn = el('button', 'btn btn--primary', ZH() ? '生成' : 'Generate');
      goBtn.type = 'button';
      goBtn.style.alignSelf = 'flex-end';
      goBtn.addEventListener('click', function () {
        /* Only an empty or non-numeric field falls back to the default: 0 is a valid bound. */
        function bound(input, dflt) {
          var raw = String(input.value).trim(), n = Number(raw);
          return raw === '' || !isFinite(n) ? dflt : n;
        }
        var lo = bound(minF._input, 1), hi = bound(maxF._input, 100);
        if (hi < lo) { var t = lo; lo = hi; hi = t; }
        var a = Math.ceil(lo), b2 = Math.floor(hi);
        /* 1.5 to 1.7 holds no whole number; it used to answer 1 or 2. */
        if (b2 < a) { ov.textContent = '\u2014'; return; }
        ov.textContent = String(Math.floor(Math.random() * (b2 - a + 1)) + a);
      });
      row.appendChild(goBtn);
      b.appendChild(row);

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  Tools.register({
    id: 'scratch', group: 'utility', icon: 'note', accent: '#8c99ad',
    title: { en: 'Scratchpad', zh: '随手记' },
    desc: { en: 'A quick note', zh: '便签' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = card(T('scratch'), 'note');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '10px';

      var ta = document.createElement('textarea');
      ta.className = 'input';
      ta.rows = 14;
      ta.placeholder = ZH() ? '随手记点什么…（自动保存并同步）' : 'Jot something down… (saved and synced automatically)';
      ta.value = global.Store.settings().scratch || '';
      ta.addEventListener('input', U.debounce(function () {
        global.Store.setSettings({ scratch: ta.value });
      }, 400));
      ta.addEventListener('blur', function () {
        global.Store.setSettings({ scratch: ta.value });
      });
      b.appendChild(ta);

      var meta = el('div', 'subjrow__meta');
      meta.textContent = (ZH() ? '自动保存' : 'Autosaved') + SEP(' · ') + T('sync_hint');
      b.appendChild(meta);

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  global.__learnToolsLoaded = true;
})(window);
