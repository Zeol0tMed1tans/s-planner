/* S-Planner — shared forms */
(function (global) {
  'use strict';
  /* SEP(a): a separator built in JS; a comma in the GNOME skin. */
  var SEP = function (a) { return global.I18N.sep(a); };

  var Forms = {};
  var T = function (k, v) { return global.I18N.t(k, v); };
  /* G(original, skin): copy built inline, worded for the GNOME skin. */
  var G = function (a, b) { return global.I18N.g(a, b); };
  var ZH = function () { return global.I18N.getLang() === 'zh'; };

  /* Small element helper — this file builds a lot of DOM by hand. */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  var CATS = ['homework', 'test', 'project', 'exam'];
  var PRIORITIES = ['ui', 'i', 'u', 'normal', 'low'];

  Forms.CATS = CATS;
  Forms.PRIORITIES = PRIORITIES;

  Forms.catLabel = function (c) {
    if (c === 'test') return T('cat_test');
    if (c === 'project') return T('cat_project');
    if (c === 'exam') return T('cat_exam');
    return T('cat_homework');
  };
  Forms.catLabelFull = function (c) {
    if (c === 'test') return T('cat_test_full');
    if (c === 'project') return T('cat_project_full');
    if (c === 'exam') return T('cat_exam_full');
    return T('cat_homework_full');
  };
  /* Which exam bucket a record belongs to. */
  Forms.EXAM_TERMS = ['mid', 'final'];
  Forms.termLabel = function (t) {
    if (t === 'mid') return T('term_mid');
    if (t === 'final') return T('term_final');
    return T('term_none');
  };
  Forms.priorityLabel = function (p) {
    return T('pr_' + (p || 'normal'));
  };
  Forms.priorityClass = function (p) { return 'pr-' + (p || 'normal'); };

  /* ------------------------------------------------------------------ */
  /* Chip input                                                          */
  /* ------------------------------------------------------------------ */
  Forms.chipInput = function (opts) {
    var values = (opts.values || []).slice();
    var wrap = document.createElement('div');
    wrap.className = 'chips';
    wrap.style.marginBottom = '6px';

    var input = document.createElement('input');
    input.className = 'input';
    input.style.marginTop = '6px';
    input.placeholder = opts.placeholder || '';
    input.type = 'text';

    function render() {
      Array.prototype.slice.call(wrap.querySelectorAll('.chip')).forEach(function (c) { c.remove(); });
      values.forEach(function (v, i) {
        var c = global.UI.chip(v, {
          color: opts.colored ? global.U.colorFor(v) : null,
          onRemove: function () { values.splice(i, 1); render(); }
        });
        wrap.appendChild(c);
      });
    }

    function commit() {
      var v = input.value.trim().replace(/,$/, '');
      if (!v) return;
      v.split(',').map(function (s) { return s.trim(); }).filter(Boolean).forEach(function (s) {
        if (values.indexOf(s) < 0) values.push(s);
      });
      input.value = '';
      render();
    }

    input.addEventListener('keydown', function (e) {
      /* The Enter that commits an IME candidate (Safari reports it as a
         plain Enter) belongs to the IME, not to the chip list. */
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); commit(); }
      else if (e.key === 'Backspace' && !input.value && values.length) { values.pop(); render(); }
    });
    input.addEventListener('blur', commit);

    var container = document.createElement('div');
    container.appendChild(wrap);

    if (opts.suggestions && opts.suggestions.length) {
      var sug = document.createElement('div');
      sug.className = 'chips';
      sug.style.marginBottom = '2px';
      opts.suggestions.slice(0, 10).forEach(function (s) {
        if (values.indexOf(s) >= 0) return;
        var c = global.UI.chip(G('+ ' + s, s), {
          kind: 'outline',
          onClick: function () {
            if (values.indexOf(s) < 0) values.push(s);
            render();
            input.focus();
          }
        });
        sug.appendChild(c);
      });
      if (sug.children.length) container.appendChild(sug);
    }

    container.appendChild(input);
    render();
    container._getValues = function () { commit(); return values.slice(); };
    container._input = input;
    return container;
  };

  /* ------------------------------------------------------------------ */
  /* Smart due-date suggestion from the master timetable                 */
  /* ------------------------------------------------------------------ */
  Forms.suggestDueDate = function (subjectId, fromKey) {
    if (!subjectId) return global.U.addDays(fromKey, 1);
    // Look ahead up to 21 days for the next lesson of this subject.
    for (var i = 1; i <= 21; i++) {
      var day = global.U.addDays(fromKey, i);
      var lessons = global.Store.lessonsFor(day);
      for (var j = 0; j < lessons.length; j++) {
        if (lessons[j].subjectId === subjectId) return day;
      }
    }
    return global.U.addDays(fromKey, 1);
  };

  Forms.lessonsOn = function (dayKey, subjectId) {
    return global.Store.lessonsFor(dayKey).filter(function (l) { return l.subjectId === subjectId; });
  };

  /* A delete syncs to every paired device and changes averages, so it is
     never a single tap. */
  Forms.confirmDelete = function (name, run) {
    return global.UI.confirm({
      title: T('delete'),
      message: T('confirm_delete_item', { name: String(name || '').trim() || '\u2014' }),
      confirmText: T('delete'), danger: true
    }).then(function (yes) { if (yes) run(); return yes; });
  };

  /* Save an edit form by patching only the fields the form owns. Replacing
     the whole record with the copy taken when the dialog opened reverted a
     status, score or completion that arrived by sync in the meantime. If the
     record was deleted elsewhere, ask before bringing it back. Returns false
     when the dialog has to stay open (the question is pending). */
  function saveEdit(collection, copy, payload, close) {
    if (global.Store.get(collection, copy.id)) {
      global.Store.patch(collection, copy.id, payload);
      return true;
    }
    global.UI.confirm({
      title: T('edit'),
      message: T('edit_record_gone'),
      confirmText: T('save')
    }).then(function (yes) {
      if (!yes) return;
      Object.keys(payload).forEach(function (k) { copy[k] = payload[k]; });
      delete copy._del;
      global.Store.put(collection, copy);
      close(null);
      global.App.refresh();
      global.UI.toast(T('toast_saved'), 'ok');
    });
    return false;
  }

  /* ------------------------------------------------------------------ */
  /* Homework / task form                                                */
  /* ------------------------------------------------------------------ */
  Forms.homework = function (existing, defaults) {
    defaults = defaults || {};
    var isNew = !existing;
    var h = existing ? global.U.deepClone(existing) : {
      title: '',
      desc: '',
      subjectId: defaults.subjectId || '',
      category: defaults.category || 'homework',
      assignedDate: defaults.assignedDate || global.U.today(),
      dueDate: defaults.dueDate || '',
      dueTime: defaults.dueTime || '',
      priority: defaults.priority || 'normal',
      tags: [],
      labels: [],
      estMinutes: global.Store.settings().defaultEstimate || 30,
      subtasks: [],
      status: 'todo'
    };

    var form = document.createElement('div');
    form.className = 'formgrid';

    var subjects = global.Store.activeSubjects();
    var subjectOpts = [{ value: '', label: G('— ' + T('unassigned') + ' —', T('gn_none')) }].concat(
      subjects.map(function (s) { return { value: s.id, label: global.Store.subjectName(s.id) }; })
    );

    var fTitle = global.UI.field({
      label: T('hw_title'), name: 'title', value: h.title, autofocus: true,
      placeholder: T('hw_title_ph'), wide: true
    });

    var fSubject = global.UI.field({
      label: T('subject'), name: 'subjectId', type: 'select', options: subjectOpts, value: h.subjectId
    });

    /* category segmented control */
    var catWrap = document.createElement('div');
    catWrap.className = 'field field--wide';
    var catLab = document.createElement('span');
    catLab.className = 'field__label';
    catLab.textContent = T('hw_category');
    catWrap.appendChild(catLab);
    var catSeg = document.createElement('div');
    catSeg.className = 'segmented segmented--chips';
    var catValue = h.category;
    CATS.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = Forms.catLabel(c);
      if (c === catValue) b.classList.add('is-active');
      b.addEventListener('click', function () {
        catValue = c;
        Array.prototype.forEach.call(catSeg.children, function (x) { x.classList.remove('is-active'); });
        b.classList.add('is-active');
        syncCategory();
      });
      catSeg.appendChild(b);
    });
    catWrap.appendChild(catSeg);
    var catHint = document.createElement('span');
    catHint.className = 'field__hint';
    catWrap.appendChild(catHint);

    /* exam bucket — only meaningful for the exam category */
    var termWrap = document.createElement('div');
    termWrap.className = 'field field--wide';
    var termLab = document.createElement('span');
    termLab.className = 'field__label';
    termLab.textContent = T('hw_term');
    termWrap.appendChild(termLab);
    var termSeg = document.createElement('div');
    termSeg.className = 'segmented';
    var termValue = h.term || '';
    [''].concat(Forms.EXAM_TERMS).forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = Forms.termLabel(t);
      if (t === termValue) b.classList.add('is-active');
      b.addEventListener('click', function () {
        termValue = t;
        Array.prototype.forEach.call(termSeg.children, function (x) { x.classList.remove('is-active'); });
        b.classList.add('is-active');
      });
      termSeg.appendChild(b);
    });
    termWrap.appendChild(termSeg);
    var termHint = document.createElement('span');
    termHint.className = 'field__hint';
    termHint.textContent = T('hw_term_hint');
    termWrap.appendChild(termHint);

    function syncCategory() {
      catHint.textContent = Forms.catLabelFull(catValue);
      termWrap.style.display = catValue === 'exam' ? '' : 'none';
      if (catValue === 'exam') catHint.textContent = T('fin_letter_only_hint');
    }
    syncCategory();

    var fDue = global.UI.field({
      label: T('hw_due'), name: 'dueDate', type: 'date', value: h.dueDate
    });
    var fAssigned = global.UI.field({
      label: T('hw_assigned'), name: 'assignedDate', type: 'date', value: h.assignedDate
    });

    /* due-date quick picks */
    var quick = document.createElement('div');
    quick.className = 'chips';
    quick.style.marginTop = '7px';
    [['today', 0], ['tomorrow', 1], ['+2', 2], ['+3', 3], ['+7', 7]].forEach(function (p) {
      var label = p[0] === 'today' ? T('today') : p[0] === 'tomorrow' ? T('tomorrow') : p[0];
      quick.appendChild(global.UI.chip(label, {
        kind: 'outline',
        onClick: function () {
          fDue._input.value = global.U.addDays(global.U.today(), p[1]);
          fDue._input.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }));
    });
    var smart = global.UI.chip(T('hw_from_class'), {
      kind: 'accent',
      onClick: function () {
        var sid = fSubject._input.value;
        var base = fAssigned._input.value || global.U.today();
        fDue._input.value = Forms.suggestDueDate(sid, base);
        var ls = Forms.lessonsOn(fDue._input.value, sid);
        if (ls.length && ls[0].start) dueTime.value = ls[0].start;
      }
    });
    quick.appendChild(smart);
    fDue.appendChild(quick);

    var dueTime = document.createElement('input');
    dueTime.type = 'time';
    dueTime.className = 'input';
    dueTime.value = h.dueTime || '';
    dueTime.name = 'dueTime';
    var dueTimeField = document.createElement('label');
    dueTimeField.className = 'field';
    var dtl = document.createElement('span');
    dtl.className = 'field__label';
    dtl.textContent = T('hw_due_time');
    dueTimeField.appendChild(dtl);
    dueTimeField.appendChild(dueTime);
    dueTimeField._input = dueTime;

    /* Automatic deadline: the next time this subject is actually taught. */
    var autoDueWrap = document.createElement('label');
    autoDueWrap.className = 'field field--wide hwauto';
    var autoDue = document.createElement('input');
    autoDue.type = 'checkbox';
    autoDue.checked = !!global.Store.settings().autoDueNextLesson;
    var autoDueText = document.createElement('span');
    autoDueText.textContent = global.I18N.getLang() === 'zh' ? '自动设为下一次上课时间' : 'Set the deadline to the next lesson automatically';
    autoDueWrap.appendChild(autoDue); autoDueWrap.appendChild(autoDueText);
    autoDue.addEventListener('change', function () {
      global.Store.setSettings({ autoDueNextLesson: autoDue.checked });
      if (autoDue.checked) applyAutoDue();
    });
    function applyAutoDue() {
      if (!autoDue.checked) return;
      var sid = fSubject._input.value;
      var base = fAssigned._input.value || global.U.today();
      var next = Forms.suggestDueDate(sid, base);
      if (!next) return;
      fDue._input.value = next;
      fDue._input.dispatchEvent(new Event('change', { bubbles: true }));
      var ls = Forms.lessonsOn(next, sid);
      dueTime.value = ls.length && ls[0].start ? ls[0].start : '';
    }
    fSubject._input.addEventListener('change', applyAutoDue);
    fAssigned._input.addEventListener('change', applyAutoDue);
    /* NOT nested inside dueTimeField: that column is half the dialog, so the
       sentence wrapped into a tall narrow card and left the row looking
       half-empty. It is a setting that applies to the whole row, so it sits
       under it at full width (see the form assembly below). */

    /* priority */
    var priWrap = document.createElement('div');
    priWrap.className = 'field field--wide';
    var priLab = document.createElement('span');
    priLab.className = 'field__label';
    priLab.textContent = T('hw_priority');
    priWrap.appendChild(priLab);
    var priSeg = document.createElement('div');
    priSeg.className = 'segmented segmented--chips';
    var priValue = h.priority;
    PRIORITIES.forEach(function (p) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = Forms.priorityLabel(p);
      if (p === priValue) b.classList.add('is-active');
      b.addEventListener('click', function () {
        priValue = p;
        Array.prototype.forEach.call(priSeg.children, function (x) { x.classList.remove('is-active'); });
        b.classList.add('is-active');
      });
      priSeg.appendChild(b);
    });
    priWrap.appendChild(priSeg);

    var fEst = global.UI.field({
      label: T('hw_est'), name: 'estMinutes', type: 'number', value: h.estMinutes, min: 0, step: 5,
      hint: '(' + T('hw_est_unit') + ')', wide: true
    });
    var fDesc = global.UI.field({
      label: T('hw_desc'), name: 'desc', type: 'textarea', value: h.desc,
      placeholder: T('hw_desc_ph'), wide: true
    });

    var tagInput = Forms.chipInput({
      values: h.tags, placeholder: T('hw_add_tag'),
      suggestions: global.Store.recentTags(10)
    });
    var tagField = document.createElement('div');
    tagField.className = 'field field--wide';
    var tl = document.createElement('span');
    tl.className = 'field__label';
    tl.textContent = T('hw_tags');
    tagField.appendChild(tl);
    tagField.appendChild(tagInput);

    var labInput = Forms.chipInput({
      values: h.labels, placeholder: T('hw_add_label'), colored: true,
      suggestions: global.Store.allLabels().slice(0, 8)
    });
    var labField = document.createElement('div');
    labField.className = 'field field--wide';
    var ll = document.createElement('span');
    ll.className = 'field__label';
    ll.textContent = T('hw_labels');
    labField.appendChild(ll);
    labField.appendChild(labInput);

    /* subtasks */
    var subWrap = document.createElement('div');
    subWrap.className = 'field field--wide';
    var sl = document.createElement('span');
    sl.className = 'field__label';
    sl.textContent = T('hw_subtasks');
    subWrap.appendChild(sl);
    var subList = document.createElement('div');
    subList.style.display = 'flex';
    subList.style.flexDirection = 'column';
    subList.style.gap = '5px';
    var subs = (h.subtasks || []).slice();

    function renderSubs() {
      subList.innerHTML = '';
      subs.forEach(function (s, i) {
        var row = document.createElement('div');
        row.style.display = 'flex';
        row.style.alignItems = 'center';
        row.style.gap = '8px';
        var cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = !!s.done;
        cb.addEventListener('change', function () { subs[i].done = cb.checked; });
        var tx = document.createElement('span');
        tx.style.flex = '1 1 auto';
        tx.style.fontSize = '13.5px';
        tx.textContent = s.text;
        if (s.done) tx.style.textDecoration = 'line-through';
        var rm = document.createElement('button');
        rm.type = 'button';
        rm.className = 'iconbtn';
        rm.appendChild(global.UI.icon('trash', 15));
        rm.addEventListener('click', function () { subs.splice(i, 1); renderSubs(); });
        row.appendChild(cb); row.appendChild(tx); row.appendChild(rm);
        subList.appendChild(row);
      });
    }
    renderSubs();

    var subIn = document.createElement('input');
    subIn.className = 'input';
    subIn.placeholder = T('hw_add_subtask');
    subIn.addEventListener('keydown', function (e) {
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === 'Enter' && subIn.value.trim()) {
        e.preventDefault();
        subs.push({ id: global.U.uid('st'), text: subIn.value.trim(), done: false });
        subIn.value = '';
        renderSubs();
      }
    });
    subWrap.appendChild(subList);
    subWrap.appendChild(subIn);

    form.appendChild(fTitle);
    form.appendChild(global.UI.row([fSubject, dueTimeField]));
    form.appendChild(autoDueWrap);
    form.appendChild(catWrap);
    form.appendChild(termWrap);
    form.appendChild(global.UI.row([fAssigned, fDue]));
    form.appendChild(priWrap);
    form.appendChild(fEst);
    form.appendChild(fDesc);
    form.appendChild(tagField);
    form.appendChild(labField);
    form.appendChild(subWrap);

    return global.UI.dialog({
      title: isNew ? T('homework_new') : T('edit'),
      body: form,
      size: 'md',
      actions: [
        isNew ? null : {
          label: T('delete'), kind: 'ghost', onClick: function (body, close) {
            Forms.confirmDelete(h.title, function () {
              global.Store.remove('homework', h.id);
              close(null);
              global.App.refresh();
              global.UI.toast(T('toast_deleted'), 'ok');
            });
            return false;
          }
        },
        { label: T('cancel') },
        {
          label: T('save'), primary: true, value: 'save', onClick: function (body, close) {
            var v = global.UI.readFields(form);
            if (!v.title || !v.title.trim()) {
              global.UI.toast(G(T('hw_title') + ' — ' + T('required'), T('gn_title_required')), 'error');
              fTitle._input.focus();
              return false;
            }
            var payload = {
              title: v.title.trim(),
              desc: v.desc || '',
              subjectId: v.subjectId || '',
              category: catValue,
              term: catValue === 'exam' ? termValue : '',
              assignedDate: v.assignedDate || global.U.today(),
              dueDate: v.dueDate || '',
              dueTime: dueTime.value || '',
              priority: priValue,
              estMinutes: Number(v.estMinutes) || 0,
              tags: tagInput._getValues(),
              labels: labInput._getValues(),
              subtasks: subs
            };
            if (isNew) {
              payload.status = 'todo';
              payload.createdAt = new Date().toISOString();
              global.Store.add('homework', payload);
            } else if (!saveEdit('homework', h, payload, close)) {
              return false;
            }
            global.App.refresh();
            global.UI.toast(T('toast_saved'), 'ok');
            return true;
          }
        }
      ].filter(Boolean)
    });
  };

  /* ------------------------------------------------------------------ */
  /* Event form                                                          */
  /* ------------------------------------------------------------------ */
  var EVENT_TYPES = ['quiz', 'test', 'exam', 'event', 'meeting', 'holiday', 'deadline', 'other'];

  Forms.event = function (existing, defaults) {
    defaults = defaults || {};
    var isNew = !existing;
    var e = existing ? global.U.deepClone(existing) : {
      title: '',
      type: defaults.type || 'event',
      date: defaults.date || global.U.today(),
      endDate: '',
      allDay: true,
      startTime: '',
      endTime: '',
      location: '',
      subjectId: defaults.subjectId || '',
      color: '',
      repeat: 'none',
      note: ''
    };

    var form = document.createElement('div');
    form.className = 'formgrid';

    var fTitle = global.UI.field({
      label: T('title'), name: 'title', value: e.title, autofocus: true, wide: true,
      placeholder: T('cal_new_event')
    });

    var typeWrap = document.createElement('div');
    typeWrap.className = 'field field--wide';
    var tyLab = document.createElement('span');
    tyLab.className = 'field__label';
    tyLab.textContent = T('cal_event_type');
    typeWrap.appendChild(tyLab);
    var tySeg = document.createElement('div');
    tySeg.className = 'segmented segmented--chips';
    var typeValue = e.type;
    EVENT_TYPES.forEach(function (ty) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = T('ev_' + ty);
      if (ty === typeValue) b.classList.add('is-active');
      b.addEventListener('click', function () {
        typeValue = ty;
        Array.prototype.forEach.call(tySeg.children, function (x) { x.classList.remove('is-active'); });
        b.classList.add('is-active');
      });
      tySeg.appendChild(b);
    });
    typeWrap.appendChild(tySeg);

    var fDate = global.UI.field({ label: T('cal_start'), name: 'date', type: 'date', value: e.date });
    var fEnd = global.UI.field({ label: T('cal_end'), name: 'endDate', type: 'date', value: e.endDate });

    var fStart = global.UI.field({ label: T('time'), name: 'startTime', type: 'time', value: e.startTime });
    var fEndT = global.UI.field({ label: '', name: 'endTime', type: 'time', value: e.endTime });

    var subjects = global.Store.activeSubjects();
    var fSubject = global.UI.field({
      label: T('subject'), name: 'subjectId', type: 'select', value: e.subjectId,
      options: [{ value: '', label: G('— ' + T('none') + ' —', T('gn_none')) }].concat(
        subjects.map(function (s) { return { value: s.id, label: global.Store.subjectName(s.id) }; }))
    });

    var fRepeat = global.UI.field({
      label: T('cal_repeat'), name: 'repeat', type: 'select', value: e.repeat || 'none',
      options: [
        { value: 'none', label: T('cal_rep_none') },
        { value: 'daily', label: T('cal_rep_daily') },
        { value: 'weekly', label: T('cal_rep_weekly') },
        { value: 'monthly', label: T('cal_rep_monthly') }
      ]
    });

    var fLoc = global.UI.field({ label: T('cal_location'), name: 'location', value: e.location });
    var fNote = global.UI.field({ label: T('notes'), name: 'note', type: 'textarea', value: e.note, wide: true });

    form.appendChild(fTitle);
    form.appendChild(typeWrap);
    form.appendChild(global.UI.row([fDate, fEnd]));
    form.appendChild(global.UI.row([fStart, fEndT]));
    form.appendChild(global.UI.row([fSubject, fRepeat]));
    form.appendChild(fLoc);
    form.appendChild(fNote);

    return global.UI.dialog({
      title: isNew ? T('cal_new_event') : T('edit'),
      body: form,
      size: 'md',
      actions: [
        isNew ? null : {
          label: T('delete'), kind: 'ghost', onClick: function (body, close) {
            Forms.confirmDelete(e.title, function () {
              global.Store.remove('events', e.id);
              close(null);
              global.App.refresh();
              global.UI.toast(T('toast_deleted'), 'ok');
            });
            return false;
          }
        },
        { label: T('cancel') },
        {
          label: T('save'), primary: true, onClick: function (body, close) {
            var v = global.UI.readFields(form);
            if (!v.title || !v.title.trim()) {
              global.UI.toast(G(T('title') + ' — ' + T('required'), T('gn_title_required')), 'error');
              return false;
            }
            if (v.endDate && v.endDate < (v.date || global.U.today())) {
              global.UI.toast(T('ev_end_before_start'), 'error');
              return false;
            }
            var payload = {
              title: v.title.trim(),
              type: typeValue,
              date: v.date || global.U.today(),
              endDate: v.endDate || '',
              startTime: fStart._input.value || '',
              endTime: fEndT._input.value || '',
              allDay: !(fStart._input.value),
              location: v.location || '',
              subjectId: v.subjectId || '',
              repeat: v.repeat || 'none',
              note: v.note || ''
            };
            if (isNew) global.Store.add('events', payload);
            else if (!saveEdit('events', e, payload, close)) return false;
            global.App.refresh();
            global.UI.toast(T('toast_saved'), 'ok');
            return true;
          }
        }
      ].filter(Boolean)
    });
  };

  /* ------------------------------------------------------------------ */
  /* Subject form                                                        */
  /* ------------------------------------------------------------------ */
  /* Shrink a picture the user picked, in the browser, before it is stored.
   *
   * A subject record is synced, so a 4 MB phone photo would be antisocial: it
   * would travel to the other device and sit in the relay. Downscale to 1200px
   * on the long edge and step the JPEG quality down until it is comfortably
   * under 260 KB. The canvas is primed white so a PNG with transparency does
   * not turn into a black rectangle.
   */
  Forms.shrinkImage = function (file, cb, opt) {
    if (!file || !/^image\//.test(file.type || '')) { cb(new Error('type')); return; }
    var reader = new FileReader();
    reader.onerror = function () { cb(new Error('read')); };
    reader.onload = function () {
      var img = new Image();
      img.onerror = function () { cb(new Error('decode')); };
      img.onload = function () {
        try {
          /* The long edge and the byte budget are per-call: a subject card is
             small, a full-page backdrop wants more pixels but must still fit
             inside one synced settings record. */
          var MAX = (opt && opt.max) || 1200;
          var BUDGET = (opt && opt.budget) || 260000;
          var w = img.naturalWidth || img.width;
          var h = img.naturalHeight || img.height;
          if (!w || !h) { cb(new Error('empty')); return; }
          var scale = Math.min(1, MAX / Math.max(w, h));
          var cw = Math.max(1, Math.round(w * scale));
          var ch = Math.max(1, Math.round(h * scale));
          var canvas = document.createElement('canvas');
          canvas.width = cw;
          canvas.height = ch;
          var g = canvas.getContext('2d');
          g.fillStyle = '#ffffff';
          g.fillRect(0, 0, cw, ch);
          if (g.imageSmoothingQuality) g.imageSmoothingQuality = 'high';
          g.drawImage(img, 0, 0, cw, ch);
          var q = (opt && opt.q) || 0.82, out = '';
          for (var i = 0; i < 8; i++) {
            out = canvas.toDataURL('image/jpeg', q);
            if (out.length < BUDGET) break;
            q -= 0.1;
            if (q < 0.3) q = 0.3;
          }
          cb(null, out);
        } catch (e) { cb(e); }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  Forms.subject = function (existing) {
    var isNew = !existing;
    var s = existing ? global.U.deepClone(existing) : {
      name: '', nameZh: '', code: '', teacher: '', room: '', color: '', credits: '', archived: false
    };

    var form = document.createElement('div');
    form.className = 'formgrid';

    var fName = global.UI.field({ label: T('subject_name'), name: 'name', value: s.name, autofocus: true, wide: true });
    var fNameZh = global.UI.field({ label: T('subject_name') + ' (中文)', name: 'nameZh', value: s.nameZh });
    var fCode = global.UI.field({ label: T('subject_code'), name: 'code', value: s.code, placeholder: 'e.g. PHY' });
    var fTeacher = global.UI.field({ label: T('subject_teacher'), name: 'teacher', value: s.teacher });
    var fRoom = global.UI.field({ label: T('subject_room'), name: 'room', value: s.room });
    var fCredits = global.UI.field({ label: T('subject_credits'), name: 'credits', type: 'number', value: s.credits, min: 0, step: 0.5 });
    var folioSubject = existing ? global.Store.get('folio_subject', 'ps_' + s.id) : null;
    var fNotes = global.UI.field({
      label: ZH() ? '在 Notes 中显示' : 'Show in Notes', name: 'notesVisibility', type: 'select', wide: true,
      value: folioSubject && folioSubject.notesHidden ? 'hidden' : 'shown',
      options: [
        { value: 'shown', label: ZH() ? '显示科目与原有笔记' : 'Show subject and original notes' },
        { value: 'hidden', label: ZH() ? '隐藏页面（不删除任何内容）' : 'Hide page (delete nothing)' }
      ]
    });

    var colorWrap = document.createElement('div');
    colorWrap.className = 'field field--wide';
    var cl = document.createElement('span');
    cl.className = 'field__label';
    cl.textContent = T('color');
    colorWrap.appendChild(cl);
    var colorValue = global.U.normHex(s.color) || global.U.colorFor(s.name || 'x');
    /* A colour saved before white and black were barred would otherwise make
       this form impossible to save. Fall back instead of trapping the user. */
    if (!global.U.colorAllowed(colorValue)) colorValue = global.U.colorFor(s.name || 'x');

    /* ---- presets ---- */
    var picker = el('div', 'colorpick');
    var swatchEls = [];
    global.U.PALETTE.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.dataset.color = c;
      b.title = c;
      b.setAttribute('aria-label', c);
      b.style.background = c;
      b.addEventListener('click', function () { applyColor(c); });
      swatchEls.push(b);
      picker.appendChild(b);
    });
    colorWrap.appendChild(picker);

    /* ---- custom colour ---- */
    var toggle = el('button', 'colormix__toggle');
    toggle.type = 'button';
    toggle.appendChild(global.UI.icon('sparkle', 15));
    toggle.appendChild(document.createTextNode(T('color_custom')));
    colorWrap.appendChild(toggle);

    var panel = el('div', 'colormix');
    panel.hidden = true;

    var preview = el('span', 'colormix__preview');
    preview.setAttribute('aria-hidden', 'true');

    /* The OS colour wheel. On Android this is the native picker — the full
       hue/saturation field with RGB and hex entry — and on the desktop it is
       the platform colour dialog. The sliders below are not redundant: a WebView
       that refuses to open the native picker must not leave the user with no
       way to choose a colour at all. */
    var wheelWrap = el('span', 'colormix__wheelwrap');
    wheelWrap.title = T('color_wheel');
    var wheel = document.createElement('input');
    wheel.type = 'color';
    wheel.className = 'colormix__wheel';
    wheel.setAttribute('aria-label', T('color_wheel'));
    wheelWrap.appendChild(wheel);

    var hexIn = document.createElement('input');
    hexIn.type = 'text';
    hexIn.className = 'input colormix__hex';
    hexIn.spellcheck = false;
    hexIn.maxLength = 7;
    hexIn.setAttribute('aria-label', T('color_hex'));

    var head = el('div', 'colormix__head');
    head.appendChild(preview);
    head.appendChild(wheelWrap);
    head.appendChild(hexIn);
    panel.appendChild(head);

    var sliders = {};
    [['r', 'R'], ['g', 'G'], ['b', 'B']].forEach(function (pair) {
      var row = el('div', 'colormix__row');
      row.appendChild(el('span', 'colormix__k', pair[1]));
      var range = document.createElement('input');
      range.type = 'range';
      range.min = '0';
      range.max = '255';
      range.step = '1';
      range.className = 'colormix__range colormix__range--' + pair[0];
      range.setAttribute('aria-label', pair[1]);
      var out = el('span', 'colormix__v', '0');
      range.addEventListener('input', function () {
        var rgb = global.U.hexToRgb(colorValue) || { r: 0, g: 0, b: 0 };
        rgb[pair[0]] = Number(range.value);
        applyColor(global.U.rgbToHex(rgb.r, rgb.g, rgb.b), pair[0]);
      });
      row.appendChild(range);
      row.appendChild(out);
      sliders[pair[0]] = { range: range, out: out };
      panel.appendChild(row);
    });

    var blocked = el('div', 'colormix__warn');
    blocked.appendChild(global.UI.icon('warn', 14));
    blocked.appendChild(el('span', '', T('color_no_bw')));
    panel.appendChild(blocked);

    colorWrap.appendChild(panel);

    toggle.addEventListener('click', function () {
      panel.hidden = !panel.hidden;
      toggle.classList.toggle('is-open', !panel.hidden);
    });
    wheel.addEventListener('input', function () { applyColor(wheel.value, 'wheel'); });
    hexIn.addEventListener('input', function () {
      var n = global.U.normHex(hexIn.value);
      if (n) applyColor(n, 'hex');
    });

    /* The single writer for the colour. `src` names the control the user is
       currently moving; it is skipped when writing back so that a slider being
       dragged is not fought, and a half-typed hex value is not rewritten under
       the caret. */
    function applyColor(hex, src) {
      var n = global.U.normHex(hex);
      if (!n) return;
      colorValue = n;
      var rgb = global.U.hexToRgb(n);
      var ok = global.U.colorAllowed(n);

      swatchEls.forEach(function (b) { b.classList.toggle('is-active', b.dataset.color === n); });
      preview.style.background = n;
      if (src !== 'hex') hexIn.value = n;
      if (src !== 'wheel') wheel.value = n;
      ['r', 'g', 'b'].forEach(function (k) {
        if (src !== k) sliders[k].range.value = rgb[k];
        sliders[k].out.textContent = String(rgb[k]);
      });
      blocked.hidden = ok;
      colorWrap.classList.toggle('is-blocked', !ok);
    }

    applyColor(colorValue);

    /* ---- artwork (optional) ----
       A picture the user attaches to a subject, shown behind it where there is
       room. The focal point matters: a character portrait cropped to the
       middle is a portrait of a collar, so the user drags the marker onto the
       face and that is where object-position keeps the frame. */
    var artWrap = el('div', 'field field--wide artfield');
    artWrap.appendChild(el('span', 'field__label', T('subject_art')));

    var frame = el('div', 'artframe');
    var artImg = document.createElement('img');
    artImg.className = 'artframe__img';
    artImg.alt = '';
    var artEmpty = el('div', 'artframe__empty', T('subject_art_empty'));
    var cross = el('div', 'artframe__cross');
    frame.appendChild(artEmpty);
    frame.appendChild(artImg);
    frame.appendChild(cross);

    var art = typeof s.art === 'string' ? s.art : '';
    var focus = (s.artFocus && typeof s.artFocus.x === 'number' && typeof s.artFocus.y === 'number')
      ? { x: s.artFocus.x, y: s.artFocus.y }
      : { x: 50, y: 34 };

    function paintArt() {
      if (art) {
        artImg.src = art;
        artImg.hidden = false;
        artEmpty.hidden = true;
        cross.hidden = false;
        artImg.style.objectPosition = focus.x + '% ' + focus.y + '%';
        cross.style.left = focus.x + '%';
        cross.style.top = focus.y + '%';
        frame.style.cursor = 'crosshair';
      } else {
        artImg.hidden = true;
        artImg.removeAttribute('src');
        artEmpty.hidden = false;
        cross.hidden = true;
        frame.style.cursor = 'default';
      }
    }

    function focusFrom(e) {
      var r = frame.getBoundingClientRect();
      if (!r.width || !r.height) return;
      focus.x = Math.max(0, Math.min(100, Math.round((e.clientX - r.left) / r.width * 100)));
      focus.y = Math.max(0, Math.min(100, Math.round((e.clientY - r.top) / r.height * 100)));
      paintArt();
    }
    frame.addEventListener('pointerdown', function (e) {
      if (!art) return;
      try { frame.setPointerCapture(e.pointerId); } catch (err) { /* older WebView */ }
      focusFrom(e);
      e.preventDefault();
    });
    frame.addEventListener('pointermove', function (e) {
      if (!art || !e.buttons) return;
      focusFrom(e);
      e.preventDefault();
    });

    var fileIn = document.createElement('input');
    fileIn.type = 'file';
    fileIn.accept = 'image/*';
    fileIn.hidden = true;
    fileIn.addEventListener('change', function () {
      var f = fileIn.files && fileIn.files[0];
      if (!f) return;
      artEmpty.textContent = T('subject_art_reading');
      Forms.shrinkImage(f, function (err, data) {
        artEmpty.textContent = T('subject_art_empty');
        if (err || !data) { global.UI.toast(T('subject_art_failed'), 'error'); return; }
        art = data;
        paintArt();
        global.UI.toast(T('subject_art_saved'), 'ok');
      });
      fileIn.value = '';
    });

    var artRow = el('div', 'artrow');
    var addArt = el('button', 'btn btn--sm');
    addArt.type = 'button';
    addArt.appendChild(global.UI.icon('plus', 14));
    addArt.appendChild(document.createTextNode(T('subject_art_add')));
    addArt.addEventListener('click', function () { fileIn.click(); });
    artRow.appendChild(addArt);

    var rmArt = el('button', 'btn btn--sm btn--ghost');
    rmArt.type = 'button';
    rmArt.textContent = T('subject_art_remove');
    rmArt.addEventListener('click', function () {
      art = '';
      paintArt();
    });
    artRow.appendChild(rmArt);
    artRow.appendChild(fileIn);
    artWrap.appendChild(frame);
    artWrap.appendChild(artRow);
    artWrap.appendChild(el('div', 'arthint', T('subject_art_note')));
    paintArt();

    form.appendChild(fName);
    form.appendChild(global.UI.row([fNameZh, fCode]));
    form.appendChild(global.UI.row([fTeacher, fRoom]));
    form.appendChild(global.UI.row([fCredits]));
    form.appendChild(fNotes);
    form.appendChild(colorWrap);
    form.appendChild(artWrap);

    return global.UI.dialog({
      title: isNew ? T('subject_new') : T('edit'),
      body: form,
      size: 'md',
      actions: [
        isNew ? null : {
          label: T('delete'), kind: 'ghost', onClick: function (body, close) {
            var subjLabel = global.Store.subjectName(s.id) || s.name;
            global.UI.confirm({
              title: T('delete'),
              message: T('confirm_delete_subject', { name: subjLabel }),
              confirmText: T('delete'), danger: true
            }).then(function (yes) {
              if (!yes) return;
              try { global.Store.snapshot('pre-subject-delete'); } catch (e) {}
              global.Store.deleteSubject(s.id);
              close(null);
              global.App.refresh();
              global.UI.toast(T('toast_deleted'), 'ok');
            });
            return false;
          }
        },
        { label: T('cancel') },
        {
          label: T('save'), primary: true, onClick: function () {
            var v = global.UI.readFields(form);
            if (!v.name || !v.name.trim()) {
              global.UI.toast(G(T('subject_name') + ' — ' + T('required'), T('gn_subject_required')), 'error');
              return false;
            }
            /* V8.1.26 — never create a second card for a name that already
               exists. The duplicate repair handles history; this guard stops
               a new duplicate at the moment it would be written. */
            var nameKey = v.name.trim().toLowerCase();
            var aliasKey = String(v.nameZh || '').trim();
            var clash = global.Store.all('subjects').some(function (other) {
              if (!other || (s && other.id === s.id)) return false;
              if (String(other.name || '').trim().toLowerCase() === nameKey) return true;
              if (aliasKey && String(other.nameZh || '').trim() === aliasKey) return true;
              if (String(other.nameZh || '').trim().toLowerCase() === nameKey) return true;
              return false;
            });
            if (clash) {
              global.UI.toast(T('subject_duplicate'), 'error');
              return false;
            }
            /* Last line of defence. The picker warns as you drag, but a hex
               value typed by hand or a native wheel that ignores the rule must
               still not be able to store white or black. */
            if (!global.U.colorAllowed(colorValue)) {
              global.UI.toast(T('color_blocked'), 'error');
              panel.hidden = false;
              toggle.classList.add('is-open');
              return false;
            }
            var payload = {
              name: v.name.trim(), nameZh: v.nameZh || '', code: v.code || '',
              teacher: v.teacher || '', room: v.room || '', color: colorValue,
              credits: v.credits === '' ? '' : Number(v.credits),
              art: art,
              artFocus: { x: focus.x, y: focus.y }
            };
            var duplicate = global.Store.findSubjectDuplicate(payload, isNew ? '' : s.id);
            if (duplicate) {
              global.UI.toast(ZH()
                ? '已有同名且课程代码相同的科目。请编辑现有科目；若是不同班级，请为它们设置不同课程代码。'
                : 'A subject with this name and course code already exists. Edit it instead, or give separate sections different course codes.', 'error');
              return false;
            }
            var savedSubject;
            if (isNew) {
              var added = global.Store.addSubject(payload);
              if (!added.ok) {
                global.UI.toast(ZH()
                  ? '无法新建科目：已有相同名称和课程代码的科目，请复用现有科目或填写不同课程代码。'
                  : 'Subject not created: the same name and course code already exist. Reuse that subject or enter a distinct course code.', 'error');
                return false;
              }
              savedSubject = added.subject;
            } else {
              var current = global.Store.get('subjects', s.id);
              if (!current) {
                global.UI.toast(ZH() ? '此科目已在另一台设备删除，请刷新后重试。' : 'This subject was deleted on another device. Refresh and try again.', 'error');
                return false;
              }
              var conflicts = [];
              var patch = {};
              function comparable(value) { return JSON.stringify(value === undefined ? null : value); }
              Object.keys(payload).forEach(function (key) {
                if (comparable(payload[key]) === comparable(s[key])) return;
                if (comparable(current[key]) !== comparable(s[key]) && comparable(current[key]) !== comparable(payload[key])) conflicts.push(key);
                else patch[key] = payload[key];
              });
              if (conflicts.length) {
                global.UI.toast(ZH()
                  ? '另一台设备同时修改了 ' + conflicts.join('、') + '。你的更改未覆盖对方数据；请重新打开科目再修改。'
                  : 'Another device changed ' + conflicts.join(', ') + ' while this form was open. Nothing was overwritten; reopen the subject and try again.', 'error');
                return false;
              }
              var prevInfo = { teacher: current.teacher || '', room: current.room || '' };
              savedSubject = Object.keys(patch).length ? global.Store.patch('subjects', s.id, patch) : current;
              /* The subject card is the source of truth: propagate only safe
                 teacher/room edits and retain lesson-specific overrides. */
              var n = global.Store.syncLessonsWithSubject(savedSubject.id, prevInfo, {
                teacher: savedSubject.teacher, room: savedSubject.room
              });
              if (n > 0) global.UI.toast(T('subject_synced_lessons', { n: n }), 'ok');
            }
            if (savedSubject && global.FolioHost && global.FolioHost.setSubjectNotesHidden) {
              global.FolioHost.setSubjectNotesHidden(savedSubject.id, v.notesVisibility === 'hidden');
            }
            global.App.refresh();
            global.UI.toast(T('toast_saved'), 'ok');
            return true;
          }
        }
      ].filter(Boolean)
    });
  };

  /* ------------------------------------------------------------------ */
  /* Score form                                                          */
  /* ------------------------------------------------------------------ */
  Forms.score = function (item) {
    if (!item) return Promise.resolve(null);
    var isExam = item.category === 'exam';
    var score = item.score || {};

    var form = document.createElement('div');
    form.className = 'formgrid';

    var preview = document.createElement('div');
    preview.className = 'banner';
    preview.style.justifyContent = 'space-between';

    var valueInput, maxInput, letterInput;

    /* Midterm / final exams accept a letter grade OR a numeric score — the
       user picks which to enter. The record remembers its mode: a number
       stays a number, a letter stays a letter. */
    var examMode = 'letter';
    if (isExam && score.value !== undefined && score.value !== null && !global.CALC.isLetter(score.letter)) examMode = 'number';
    var examToggleWrap = null, examLetterPane = null, examNumberPane = null;

    function setExamMode(mode) {
      examMode = mode;
      if (examToggleWrap) {
        var idx = 0;
        examToggleWrap.querySelectorAll('.chip').forEach(function (el) {
          var on = (idx === 0) === (mode === 'letter');
          el.classList.toggle('chip--solid', on);
          el.classList.toggle('chip--outline', !on);
          idx++;
        });
      }
      if (examLetterPane) examLetterPane.style.display = mode === 'letter' ? '' : 'none';
      if (examNumberPane) examNumberPane.style.display = mode === 'number' ? '' : 'none';
      update();
    }

    if (isExam) {
      var letterField = global.UI.field({
        label: T('fin_letter'), name: 'letter', type: 'select',
        value: global.CALC.isLetter(score.letter) ? score.letter : 'A',
        options: global.CALC.LETTERS.map(function (l) { return { value: l, label: l }; })
      });
      letterInput = letterField._input;
      examLetterPane = document.createElement('div');
      examLetterPane.appendChild(letterField);

      var fValueE = global.UI.field({
        label: T('fin_score'), name: 'value', type: 'number', step: 'any', min: 0,
        value: score.value !== undefined && score.value !== null ? score.value : '',
        placeholder: '93'
      });
      var fMaxE = global.UI.field({
        label: T('fin_max'), name: 'max', type: 'number', step: 'any', min: 0.01,
        value: score.max !== undefined && score.max !== null ? score.max : 100,
        placeholder: '100'
      });
      valueInput = fValueE._input;
      maxInput = fMaxE._input;
      examNumberPane = document.createElement('div');
      examNumberPane.appendChild(global.UI.row([fValueE, fMaxE]));

      examToggleWrap = document.createElement('div');
      examToggleWrap.className = 'chips';
      [['letter', 'fin_mode_letter'], ['number', 'fin_mode_number']].forEach(function (o) {
        examToggleWrap.appendChild(global.UI.chip(T(o[1]), {
          kind: examMode === o[0] ? 'solid' : 'outline',
          onClick: function () { setExamMode(o[0]); }
        }));
      });

      var note = document.createElement('p');
      note.className = 'dlg__text';
      note.textContent = T('fin_exam_modes_hint');
      form.appendChild(note);
      form.appendChild(examToggleWrap);
      form.appendChild(examLetterPane);
      form.appendChild(examNumberPane);

      letterInput.addEventListener('change', update);
      valueInput.addEventListener('input', update);
      maxInput.addEventListener('input', update);
      setExamMode(examMode);
    } else {
      var fValue = global.UI.field({
        label: T('fin_score'), name: 'value', type: 'number', step: 'any', min: 0,
        value: score.value !== undefined && score.value !== null ? score.value : '',
        placeholder: '18'
      });
      var fMax = global.UI.field({
        label: T('fin_max'), name: 'max', type: 'number', step: 'any', min: 0.01,
        value: score.max !== undefined && score.max !== null ? score.max : 100,
        placeholder: '100'
      });
      valueInput = fValue._input;
      maxInput = fMax._input;
      form.appendChild(global.UI.row([fValue, fMax]));

      var presets = document.createElement('div');
      presets.className = 'chips';
      [10, 20, 30, 40, 50, 100, 110].forEach(function (m) {
        presets.appendChild(global.UI.chip('/' + m, {
          kind: 'outline',
          onClick: function () { maxInput.value = m; update(); }
        }));
      });
      form.appendChild(presets);

      /* Optional letter override: "auto" follows the number; a picked letter
         is displayed on the record while the numeric average stays honest. */
      var overrideField = global.UI.field({
        label: T('fin_letter_override'), name: 'letterOverride', type: 'select',
        value: global.CALC.isLetter(score.letter) ? score.letter : '',
        options: [{ value: '', label: T('fin_letter_auto') }].concat(global.CALC.LETTERS.map(function (l) { return { value: l, label: l }; }))
      });
      letterInput = overrideField._input;
      form.appendChild(overrideField);

      valueInput.addEventListener('input', update);
      maxInput.addEventListener('input', update);
    }
    if (letterInput) letterInput.addEventListener('change', update);

    form.appendChild(preview);

    function update() {
      preview.innerHTML = '';
      var span = document.createElement('span');
      if (isExam && examMode === 'letter') {
        var L = letterInput.value;
        span.textContent = L + SEP('  ·  ') + global.CALC.MID[L] + '%' + SEP('  ·  ') + global.CALC.POINTS[L].toFixed(1) + ' pts';
        preview.appendChild(span);
        preview.appendChild(global.UI.letterBadge(L));
      } else {
        var v = Number(valueInput.value), m = Number(maxInput.value);
        if (isNaN(v) || isNaN(m) || m <= 0) {
          span.textContent = T('fin_enter_score');
          preview.appendChild(span);
        } else {
          var pct = v / m * 100;
          var override = (!isExam && letterInput && global.CALC.isLetter(letterInput.value)) ? letterInput.value : null;
          var L2 = override || global.CALC.letterOf(pct);
          span.textContent = global.U.round(pct, 2) + '%';
          preview.appendChild(span);
          preview.appendChild(global.UI.letterBadge(L2));
        }
      }
    }
    update();

    return global.UI.dialog({
      title: G(T('fin_enter_score') + SEP(' · ') + item.title, T('gn_enter_score')),
      subtitle: G(undefined, item.title),
      body: form,
      size: 'sm',
      actions: [
        { label: T('cancel') },
        {
          label: T('save'), primary: true, onClick: function () {
            var newScore;
            if (isExam && examMode === 'letter') {
              newScore = { letter: letterInput.value, enteredAt: new Date().toISOString() };
            } else {
              /* Number('') is 0: an empty box must not be saved as 0 %. */
              if (String(valueInput.value).trim() === '') {
                global.UI.toast(T('fin_enter_score'), 'error');
                try { valueInput.focus(); } catch (e) {}
                return false;
              }
              var v = Number(valueInput.value), m = Number(maxInput.value);
              if (isNaN(v) || v < 0 || isNaN(m) || m <= 0) {
                global.UI.toast(T('calc_error'), 'error');
                return false;
              }
              newScore = { value: v, max: m, enteredAt: new Date().toISOString() };
              /* Non-exam records may carry an explicit letter badge; exams in
                 number mode keep the letter derived from the number. */
              if (!isExam && global.CALC.isLetter(letterInput && letterInput.value)) {
                newScore.letter = letterInput.value;
              }
            }
            global.Store.patch('homework', item.id, { score: newScore });
            global.App.refresh();
            global.UI.toast(T('fin_score_saved'), 'ok');
            return true;
          }
        }
      ]
    });
  };

  /* ------------------------------------------------------------------ */
  /* Finish / reopen a task                                              */
  /* ------------------------------------------------------------------ */
  Forms.finish = function (item) {
    var when = global.U.today();
    var form = document.createElement('div');
    form.className = 'formgrid';
    var fDate = global.UI.field({ label: T('hw_done_on'), name: 'completedAt', type: 'date', value: when });
    var hint = document.createElement('p');
    hint.className = 'dlg__text';
    hint.textContent = item.category === 'exam'
      ? T('fin_letter_only_hint')
      : T('fin_enter_score');
    form.appendChild(hint);
    form.appendChild(fDate);

    return global.UI.dialog({
      title: T('hw_mark_done'),
      body: form,
      size: 'sm',
      actions: [
        { label: T('cancel') },
        {
          label: T('done'), primary: true, onClick: function () {
            var v = global.UI.readFields(form);
            global.Store.patch('homework', item.id, {
              status: 'done',
              completedAt: v.completedAt || global.U.today()
            });
            global.App.refresh();
            var updated = global.Store.get('homework', item.id);
            setTimeout(function () { Forms.score(updated); }, 320);
            return true;
          }
        }
      ]
    });
  };

  Forms.toggleDone = function (item) {
    if (item.status === 'done') {
      global.Store.patch('homework', item.id, { status: 'todo', completedAt: '' });
      global.App.refresh();
      global.UI.toast(T('toast_saved'), 'ok', {
        label: T('undo'),
        onClick: function () {
          global.Store.patch('homework', item.id, { status: 'done', completedAt: item.completedAt });
          global.App.refresh();
        }
      });
    } else {
      global.Store.patch('homework', item.id, { status: 'done', completedAt: global.U.today() });
      global.App.refresh();
      var updated = global.Store.get('homework', item.id);
      global.UI.toast(T('toast_saved'), 'ok', {
        label: T('fin_enter_score'),
        onClick: function () { Forms.score(updated); }
      });
    }
  };

  global.Forms = Forms;
})(window);
