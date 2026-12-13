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

  var CATS = ['homework', 'test', 'project', 'essay', 'exam'];
  var PRIORITIES = ['ui', 'i', 'u', 'normal', 'low'];

  Forms.CATS = CATS;
  Forms.PRIORITIES = PRIORITIES;

  Forms.customCategories = function () {
    var s = global.Store && global.Store.settings ? global.Store.settings() : {};
    return Array.isArray(s.customCategories) ? s.customCategories.filter(function (x) { return x && x.id && x.label; }) : [];
  };
  Forms.allCats = function () {
    return CATS.concat(Forms.customCategories().map(function (x) { return x.id; }));
  };
  Forms.addCustomCategory = function (label) {
    var clean = String(label || '').trim().slice(0, 32);
    if (!clean) return null;
    var existing = Forms.customCategories();
    for (var i = 0; i < existing.length; i++) {
      if (existing[i].label.toLowerCase() === clean.toLowerCase()) return existing[i];
    }
    var id = 'custom:' + clean.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 24) + '_' + Math.random().toString(36).slice(2, 5);
    var rec = { id: id, label: clean, weightGroup: 'homework' };
    global.Store.setSettings({ customCategories: existing.concat([rec]) });
    return rec;
  };
  Forms.catLabel = function (c) {
    if (c === 'test') return T('cat_test');
    if (c === 'project') return T('cat_project');
    if (c === 'essay') return T('cat_essay');
    if (c === 'exam') return T('cat_exam');
    if (c === 'homework' || !c) return T('cat_homework');
    var list = Forms.customCategories();
    for (var i = 0; i < list.length; i++) if (list[i].id === c) return list[i].label;
    return String(c).replace(/^custom:/, '');
  };
  Forms.catLabelFull = function (c) {
    if (c === 'test') return T('cat_test_full');
    if (c === 'project') return T('cat_project_full');
    if (c === 'essay') return T('cat_essay_full');
    if (c === 'exam') return T('cat_exam_full');
    if (c === 'homework' || !c) return T('cat_homework_full');
    return Forms.catLabel(c);
  };

  /* Sync a homework marked as 'correction' into Mistake Log automatically (idempotent by homeworkId). */
  Forms.syncCorrectionToMistake = function (hw) {
    if (!hw || !hw.id || !global.Store) return null;
    var all = global.Store.all('mistakes');
    var found = null;
    for (var i = 0; i < all.length; i++) {
      if (all[i] && all[i].homeworkId === hw.id) { found = all[i]; break; }
    }
    if (found) {
      global.Store.patch('mistakes', found.id, {
        subjectId: hw.subjectId || found.subjectId || '',
        homeworkTitle: hw.title || found.homeworkTitle || '',
        topic: hw.title || found.topic || ''
      });
      return found;
    }
    return global.Store.add('mistakes', {
      subjectId: hw.subjectId || '',
      homeworkId: hw.id,
      homeworkTitle: hw.title || '',
      topic: hw.title || (ZH() ? '作业订正' : 'Homework correction'),
      wrong: hw.desc || '',
      right: '',
      why: ZH() ? '来自作业订正' : 'From homework correction',
      date: global.U.today(),
      mastered: false
    });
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
    container._peekValues = function () {
      var list = values.slice();
      var pending = input.value.trim();
      if (pending) {
        pending.split(',').forEach(function (part) {
          var v = part.trim();
          if (v && list.indexOf(v) < 0) list.push(v);
        });
      }
      return list;
    };
    container._input = input;
    return container;
  };

  /* ------------------------------------------------------------------ */
  /* Smart due-date suggestion from the master timetable                 */
  /* ------------------------------------------------------------------ */
  Forms.suggestDueDate = function (subjectId, fromKey) {
    if (!subjectId) return global.U.nextSchoolDay ? global.U.nextSchoolDay(fromKey) : global.U.addDays(fromKey, 1);
    // Look ahead up to 28 days for the next non-holiday lesson of this subject.
    for (var i = 1; i <= 28; i++) {
      var day = global.U.addDays(fromKey, i);
      if (global.U.isHoliday && global.U.isHoliday(day)) continue;
      var lessons = global.Store.lessonsFor(day);
      for (var j = 0; j < lessons.length; j++) {
        if (lessons[j].subjectId === subjectId) return day;
      }
    }
    return global.U.nextSchoolDay ? global.U.nextSchoolDay(fromKey) : global.U.addDays(fromKey, 1);
  };

  /* Subjects in the order a student is most likely to want them: the lesson
     on now (or the one that just ended), then the rest of today's lessons,
     then the subjects used most recently for tasks. Used by the subject
     picker so the right answer is usually the first chip. */
  Forms.subjectOrder = function () {
    var out = [];
    function push(id) { if (id && out.indexOf(id) < 0 && global.Store.subjectById(id)) out.push(id); }
    var today = global.U.today();
    var now = new Date();
    var mins = now.getHours() * 60 + now.getMinutes();
    function toMin(t) { var m = /^(\d{1,2}):(\d{2})/.exec(t || ''); return m ? (+m[1]) * 60 + (+m[2]) : null; }
    var lessons = global.Store.lessonsFor(today);
    /* the lesson running now, else the last one that ended, comes first */
    var current = null, last = null;
    lessons.forEach(function (l) {
      var a = toMin(l.start), b = toMin(l.end);
      if (a === null) return;
      if (a <= mins && (b === null || mins <= b)) current = l;
      else if (b !== null && b < mins) last = l;
    });
    if (current) push(current.subjectId);
    if (last) push(last.subjectId);
    lessons.forEach(function (l) { push(l.subjectId); });
    global.Store.all('homework').slice()
      .sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); })
      .slice(0, 60)
      .forEach(function (h) { push(h.subjectId); });
    global.Store.activeSubjects().forEach(function (sub) { push(sub.id); });
    return out;
  };

  /* The subject a new task most likely belongs to: the lesson running now,
     or one that ended in the last half hour (homework is usually set at the
     end of class). Returns { id, reason } or null. Nothing is guessed in a
     free period, so the field stays empty rather than wrong. */
  Forms.likelySubject = function () {
    var now = new Date();
    var mins = now.getHours() * 60 + now.getMinutes();
    function toMin(t) { var m = /^(\d{1,2}):(\d{2})/.exec(t || ''); return m ? (+m[1]) * 60 + (+m[2]) : null; }
    var best = null;
    global.Store.lessonsFor(global.U.today()).forEach(function (l) {
      if (!l.subjectId || !global.Store.subjectById(l.subjectId)) return;
      var a = toMin(l.start), b = toMin(l.end);
      if (a === null) return;
      if (a <= mins && (b === null || mins <= b)) best = { id: l.subjectId, reason: T('subj_why_now'), rank: 2 };
      else if (b !== null && b < mins && mins - b <= 30 && (!best || best.rank < 2)) best = { id: l.subjectId, reason: T('subj_why_last'), rank: 1 };
    });
    return best ? { id: best.id, reason: best.reason } : null;
  };

  /* Delete without asking first, then offer Undo. Bringing the record back
     re-adds it with a new revision, so the restore reaches paired devices
     the same way the delete did. */
  Forms.deleteWithUndo = function (collection, id, message) {
    var rec = global.Store.get(collection, id);
    if (!rec) return;
    var copy = global.U.deepClone(rec);
    global.Store.remove(collection, id);
    global.App.refresh();
    global.UI.toast(message, 'ok', {
      label: T('undo'), undo: true, onClick: function () {
        delete copy._del;
        global.Store.add(collection, copy);
        global.App.refresh();
        global.UI.toast(T('toast_restored'), 'ok');
      }
    });
  };

  /* Earlier titles worth reusing: the same subject first, newest first, no
     duplicates. Typing "work" offers "Worksheet 4" when that was used before. */
  Forms.titleSuggestions = function (subjectId, query, limit) {
    var q = String(query || '').toLowerCase().trim();
    var seen = {}, out = [];
    var rows = global.Store.all('homework').slice()
      .sort(function (a, b) {
        var sa = a.subjectId === subjectId ? 1 : 0, sb = b.subjectId === subjectId ? 1 : 0;
        if (sa !== sb) return sb - sa;
        return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
      });
    for (var i = 0; i < rows.length && out.length < (limit || 4); i++) {
      var t = String(rows[i].title || '').trim();
      var k = t.toLowerCase();
      if (!t || seen[k] || k === q) continue;
      if (q && k.indexOf(q) < 0) continue;
      if (!q && subjectId && rows[i].subjectId !== subjectId) continue;
      seen[k] = true;
      out.push(t);
    }
    return out;
  };

  /* A subject whose name or code appears in what was typed ("phy hw 3"),
     so the picker can pre-select it. Only a single clear match counts. */
  Forms.guessSubject = function (text) {
    var t = ' ' + String(text || '').toLowerCase() + ' ';
    if (t.trim().length < 2) return '';
    var hits = global.Store.activeSubjects().filter(function (sub) {
      return [sub.name, sub.nameZh, sub.code].some(function (n) {
        n = String(n || '').toLowerCase().trim();
        if (!n) return false;
        if (/[一-鿿]/.test(n)) return t.indexOf(n) >= 0;
        return new RegExp('[^a-z0-9]' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[^a-z0-9]').test(t);
      });
    });
    return hits.length === 1 ? hits[0].id : '';
  };

  /* Canonical priority mapper across Homework ('ui','i','u','normal','low')
     and To-Do ('high','normal','low') schemas so adapters never mismatch. */
  Forms.normalizePriority = function (p, targetKind) {
    var key = String(p || '').toLowerCase();
    if (targetKind === 'homework') {
      if (key === 'ui' || key === 'high' || key === 'urgent') return 'ui';
      if (key === 'i') return 'i';
      if (key === 'u') return 'u';
      if (key === 'low') return 'low';
      return 'normal';
    }
    if (key === 'ui' || key === 'i' || key === 'u' || key === 'high' || key === 'urgent') return 'high';
    if (key === 'low') return 'low';
    return 'normal';
  };

  /* 1-Line Smart Quick-Add parser: extracts subject, due date, duration,
     priority and category from natural shorthand like "Phy ws3 tmw 40m !! #hw". */
  Forms.parseQuickLine = function (rawText) {
    var raw = String(rawText || '').trim();
    var rest = raw;
    var zh = global.I18N && global.I18N.getLang && global.I18N.getLang() === 'zh';
    var badges = [];
    var subjectId = '';
    var dueDate = '';
    var estMinutes = 0;
    var priority = '';
    var hwPriority = '';
    var category = '';

    var strip = function (re) {
      var matched = null;
      rest = rest.replace(re, function () {
        if (!matched) matched = Array.prototype.slice.call(arguments);
        return ' ';
      });
      return matched;
    };

    // 1. Category tags mapped to built-in Forms.CATS (including essay)
    var catMap = {
      exam: 'exam', test: 'test', quiz: 'test', project: 'project',
      proj: 'project', essay: 'essay', paper: 'essay', hw: 'homework', homework: 'homework',
      reading: 'homework', read: 'homework', lab: 'homework', worksheet: 'homework',
      '考试': 'exam', '大考': 'exam', '测验': 'test', '小测': 'test',
      '项目': 'project', '论文': 'essay', '作文': 'essay', '作业': 'homework', '阅读': 'homework'
    };
    var catMatch = strip(/(?:^|\s)#(exam|test|quiz|project|proj|essay|paper|hw|homework|reading|read|lab|worksheet|考试|大考|测验|小测|项目|论文|作文|作业|阅读)(?=\s|$)/i);
    if (catMatch) {
      category = catMap[catMatch[1].toLowerCase()] || 'homework';
      badges.push({ kind: 'category', value: category, label: Forms.catLabel(category) });
    }

    // 2. Priority markers (!!, !high, !urgent, !low) -> To-Do ('high'/'low') & Homework ('ui'/'low')
    var prioMatch = strip(/(?:^|\s)(!!|!high|!urgent|!重要|!紧急|!low)(?=\s|$)/i);
    if (prioMatch) {
      var pm = prioMatch[1].toLowerCase();
      var rawP = pm === '!low' ? 'low' : 'high';
      priority = Forms.normalizePriority(rawP, 'todo');
      hwPriority = Forms.normalizePriority(rawP, 'homework');
      badges.push({
        kind: 'priority',
        value: priority,
        label: priority === 'high' ? (zh ? '高优先级' : 'High priority') : (zh ? '低优先级' : 'Low priority')
      });
    }

    // 3. Duration (40m, 45min, 1.5h, 2hr, or space-less Chinese 40分钟 / 1.5小时)
    var durNum = 0, durIsHour = false;
    rest = rest.replace(/(^|\s|[^\x00-\x7f])(\d+(?:\.\d+)?)\s*(小时|分钟|分)(?=\s|$|[^\x00-\x7f])/, function (full, pre, n, unit) {
      if (!durNum) {
        durNum = parseFloat(n);
        durIsHour = unit === '小时';
        return pre + ' ';
      }
      return full;
    });
    if (!durNum) {
      rest = rest.replace(/(^|\s|[^\x00-\x7f])(\d+(?:\.\d+)?)\s*(h|hr|hrs|hour|hours|m|min|mins|minute|minutes)(?=\s|$|[^\x00-\x7f])/i, function (full, pre, n, unit) {
        if (!durNum) {
          durNum = parseFloat(n);
          durIsHour = /^h/i.test(unit);
          return pre + ' ';
        }
        return full;
      });
    }
    if (!isNaN(durNum) && durNum > 0) {
      estMinutes = Math.max(5, Math.min(480, Math.round(durNum * (durIsHour ? 60 : 1))));
      badges.push({
        kind: 'estMinutes',
        value: estMinutes,
        label: estMinutes >= 60 && estMinutes % 60 === 0
          ? (estMinutes / 60) + (zh ? ' 小时' : 'h')
          : estMinutes + (zh ? ' 分钟' : 'm')
      });
    }

    // 4. Due date (ISO YYYY-MM-DD, +Nd, today/tmw/tomorrow, space-less Chinese 今天/明天/后天, weekdays)
    var baseDay = U.today();
    var isoMatch = strip(/(?:^|\s)(\d{4}-\d{2}-\d{2})(?=\s|$)/);
    if (isoMatch && U.isValidDateKey && U.isValidDateKey(isoMatch[1])) {
      dueDate = isoMatch[1];
    }
    if (!dueDate) {
      var plusMatch = strip(/(?:^|\s)\+(\d{1,3})d?(?=\s|$)/i);
      if (plusMatch) dueDate = U.addDays(baseDay, Math.min(365, parseInt(plusMatch[1], 10)));
    }
    if (!dueDate) {
      var zhRel = strip(/(今天|今日|今晚|明天|明日|后天)/);
      if (zhRel) {
        var zrk = zhRel[1];
        var zOff = (zrk === '今天' || zrk === '今日' || zrk === '今晚') ? 0 : (zrk === '后天' ? 2 : 1);
        dueDate = U.addDays(baseDay, zOff);
      }
    }
    if (!dueDate) {
      var relMatch = strip(/(?:^|\s)(today|tod|tonight|tmw|tmrw|tomorrow)(?=\s|$)/i);
      if (relMatch) {
        var rk = relMatch[1].toLowerCase();
        var off = (rk === 'today' || rk === 'tod' || rk === 'tonight') ? 0 : 1;
        dueDate = U.addDays(baseDay, off);
      }
    }
    if (!dueDate) {
      var wdMatch = strip(/(?:^|\s)(?:(next)\s+)?(mon|monday|tue|tues|tuesday|wed|wednesday|thu|thur|thurs|thursday|fri|friday|sat|saturday|sun|sunday)(?=\s|$)/i);
      if (wdMatch) {
        var wdMap = {
          mon: 0, monday: 0, tue: 1, tues: 1, tuesday: 1,
          wed: 2, wednesday: 2, thu: 3, thur: 3, thurs: 3, thursday: 3,
          fri: 4, friday: 4, sat: 5, saturday: 5, sun: 6, sunday: 6
        };
        var targetDow = wdMap[wdMatch[2].toLowerCase()];
        var curDow = U.mondayIndex(baseDay);
        var delta = (targetDow - curDow + 7) % 7;
        if (delta === 0 || wdMatch[1]) delta += 7;
        dueDate = U.addDays(baseDay, delta);
      }
    }
    if (dueDate) {
      var dDiff = U.diffDays(baseDay, dueDate);
      var shortFmt = U.formatDateShort ? U.formatDateShort(dueDate, zh ? 'zh' : 'en') : dueDate;
      var dueLabel = dDiff === 0 ? (zh ? '今天' : 'Today')
        : dDiff === 1 ? (zh ? '明天' : 'Tomorrow')
        : dDiff === 2 ? (zh ? '后天' : shortFmt)
        : shortFmt;
      badges.push({ kind: 'dueDate', value: dueDate, label: dueLabel });
    }

    // 5. Subject detection (try existing guessSubject first, then common subject aliases)
    subjectId = Forms.guessSubject(raw);
    if (!subjectId && global.Store && global.Store.activeSubjects) {
      var aliasMap = {
        phy: ['phy', 'phys', 'physics', '物理'],
        chem: ['chem', 'chemistry', '化学'],
        bio: ['bio', 'biology', '生物'],
        math: ['math', 'maths', 'calc', 'calculus', 'alg', 'algebra', 'geom', 'geometry', '数学'],
        eng: ['eng', 'english', 'lit', 'ela', '英语', '英文'],
        hist: ['hist', 'history', 'apush', '历史'],
        geo: ['geo', 'geog', 'geography', '地理'],
        econ: ['econ', 'economics', '经济'],
        cs: ['cs', 'comp', 'compsci', 'coding', '信息', '计算机'],
        chi: ['chi', 'chinese', 'cn', '语文', '中文'],
        art: ['art', 'studio', '美术', '艺术'],
        mus: ['mus', 'music', '音乐']
      };
      var subjects = global.Store.activeSubjects();
      var lowerRest = ' ' + rest.toLowerCase() + ' ';
      var aliasKeys = Object.keys(aliasMap);
      for (var i = 0; i < aliasKeys.length && !subjectId; i++) {
        var terms = aliasMap[aliasKeys[i]];
        var matchedText = terms.some(function (term) {
          if (/[一-鿿]/.test(term)) return lowerRest.indexOf(term) >= 0;
          return new RegExp('[^a-z0-9]' + term + '[^a-z0-9]').test(lowerRest);
        });
        if (!matchedText) continue;
        var cand = subjects.filter(function (s) {
          var hay = ((s.name || '') + ' ' + (s.nameZh || '') + ' ' + (s.code || '')).toLowerCase();
          return terms.some(function (t) { return hay.indexOf(t) >= 0; });
        });
        if (cand.length === 1) subjectId = cand[0].id;
      }
    }
    if (subjectId && global.Store && global.Store.subjectById) {
      var subObj = global.Store.subjectById(subjectId);
      if (subObj) {
        var subLabel = global.Store.subjectName ? global.Store.subjectName(subjectId) : (subObj.name || '');
        if (subLabel) badges.unshift({ kind: 'subject', value: subjectId, label: subLabel });
      }
    }

    var cleaned = rest.replace(/\s+/g, ' ').trim();
    return {
      raw: raw,
      title: cleaned || raw,
      subjectId: subjectId,
      dueDate: dueDate,
      estMinutes: estMinutes,
      category: category,
      priority: priority,
      hwPriority: hwPriority,
      badges: badges
    };
  };

  /* Unsaved form contents survive a closed dialog, a reload or a killed tab.
     Kept on this device only (not synced) and for one day. */
  var DRAFT_KEY = 'sp.draft.';
  Forms.saveDraft = function (kind, obj) {
    try {
      if (!obj) { localStorage.removeItem(DRAFT_KEY + kind); return; }
      localStorage.setItem(DRAFT_KEY + kind, JSON.stringify({ at: Date.now(), v: obj }));
    } catch (e) {}
  };
  Forms.loadDraft = function (kind) {
    try {
      var d = JSON.parse(localStorage.getItem(DRAFT_KEY + kind) || 'null');
      if (!d || !d.v || Date.now() - d.at > 864e5) return null;
      return d.v;
    } catch (e) { return null; }
  };

  /* Title field with tap-to-fill suggestions underneath. A subject named in
     the title ("phy ws 3") is picked for the person, but only while the
     subject is empty or was itself chosen by the app (canGuess). */
  Forms.titleWithSuggestions = function (field, getSubject, onPickSubject, canGuess) {
    var input = field._input;
    var box = el('div', 'sugrow');
    box.setAttribute('aria-label', T('sug_recent'));
    field.appendChild(box);
    var guessed = false;
    function paint() {
      box.innerHTML = '';
      Forms.titleSuggestions(getSubject(), input.value, 4).forEach(function (t) {
        var b = el('button', 'sug', t);
        b.type = 'button';
        /* pointerdown keeps the keyboard up on Android while the tap lands */
        b.addEventListener('pointerdown', function (e) { e.preventDefault(); });
        b.addEventListener('click', function () {
          input.value = t;
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.focus();
        });
        box.appendChild(b);
      });
      box.hidden = !box.children.length;
    }
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('enterkeyhint', 'done');
    input.addEventListener('input', function () {
      paint();
      if (canGuess ? canGuess() : (!getSubject() || guessed)) {
        var g = Forms.guessSubject(input.value);
        if (g && g !== getSubject()) { guessed = true; onPickSubject(g); }
      }
    });
    return { repaint: paint };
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
      title: defaults.title || '',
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
    /* A new task picks up where an unsaved one was left. */
    var draft = isNew && !defaults.noDraft ? Forms.loadDraft('homework') : null;
    if (draft && draft.title) {
      ['title', 'desc', 'subjectId', 'category', 'dueDate', 'dueTime', 'priority', 'estMinutes', 'tags', 'labels', 'subtasks']
        .forEach(function (k) { if (draft[k] !== undefined && !(k in defaults && defaults[k])) h[k] = draft[k]; });
    } else draft = null;
    /* No subject yet: take the lesson on now (or just ended), and say so. */
    var likely = isNew && !h.subjectId && !defaults.noGuess ? Forms.likelySubject() : null;
    if (likely) h.subjectId = likely.id;

    var form = document.createElement('div');
    form.className = 'formgrid hwform';

    var subjects = global.Store.activeSubjects();
    var subjectOpts = subjects.map(function (s) { return { value: s.id, label: global.Store.subjectName(s.id) }; });

    var fTitle = global.UI.field({
      label: T('hw_title'), name: 'title', value: h.title, autofocus: true,
      placeholder: T('hw_title_ph'), wide: true
    });

    var titleSug;
    var fSubject = global.UI.subjectPicker({
      label: T('subject'), name: 'subjectId', options: subjectOpts, value: h.subjectId,
      order: Forms.subjectOrder(), reason: likely ? likely.reason : '',
      onPick: function () { if (titleSug) titleSug.repaint(); }
    });
    titleSug = Forms.titleWithSuggestions(fTitle,
      function () { return fSubject._input.value; },
      function (id) { fSubject.setValue(id, T('subj_why_title')); },
      isNew ? fSubject.isAuto : function () { return false; });

    /* category segmented control (built-in + Essay + user custom categories) */
    var catWrap = document.createElement('div');
    catWrap.className = 'field field--wide';
    var catLab = document.createElement('span');
    catLab.className = 'field__label';
    catLab.textContent = T('hw_category');
    catWrap.appendChild(catLab);
    var catSeg = document.createElement('div');
    catSeg.className = 'segmented segmented--chips';
    var catValue = h.category || 'homework';
    function renderCatSeg() {
      catSeg.innerHTML = '';
      var list = Forms.allCats();
      if (catValue && list.indexOf(catValue) < 0) list.push(catValue);
      list.forEach(function (c) {
        var b = document.createElement('button');
        b.type = 'button';
        b.textContent = Forms.catLabel(c);
        if (c === catValue) b.classList.add('is-active');
        b.addEventListener('click', function () {
          catValue = c;
          renderCatSeg();
          syncCategory();
        });
        catSeg.appendChild(b);
      });
      var addCatBtn = document.createElement('button');
      addCatBtn.type = 'button';
      addCatBtn.className = 'segmented__add';
      addCatBtn.textContent = ZH() ? '+ 自定义' : '+ Custom';
      addCatBtn.addEventListener('click', function () {
        var inp = document.createElement('input');
        inp.className = 'input';
        inp.placeholder = ZH() ? '例如：实验报告 / 演讲 / Lab' : 'e.g. Lab Report, Speech, Reading';
        global.UI.dialog({
          title: ZH() ? '新建作业分类' : 'New Homework Category',
          body: inp,
          size: 'sm',
          actions: [
            { label: T('cancel') },
            {
              label: T('add'), primary: true, onClick: function () {
                var rec = Forms.addCustomCategory(inp.value);
                if (!rec) return false;
                catValue = rec.id;
                renderCatSeg();
                syncCategory();
                return true;
              }
            }
          ]
        });
        setTimeout(function () { try { inp.focus(); } catch (e) {} }, 60);
      });
      catSeg.appendChild(addCatBtn);
    }
    renderCatSeg();
    catWrap.appendChild(catSeg);
    var catHint = document.createElement('span');
    catHint.className = 'field__hint';
    catWrap.appendChild(catHint);

    /* Status selector: To do | Correction (auto-syncs to Mistake Log) | Done (with editable completion date) */
    var statusWrap = document.createElement('div');
    statusWrap.className = 'field field--wide';
    var statusLab = document.createElement('span');
    statusLab.className = 'field__label';
    statusLab.textContent = ZH() ? '状态与订正' : 'Status';
    statusWrap.appendChild(statusLab);
    var statusSeg = document.createElement('div');
    statusSeg.className = 'segmented segmented--chips';
    var statusValue = h.status || 'todo';
    var fCompleted = global.UI.field({
      label: T('hw_done_on'), name: 'completedAt', type: 'date',
      value: h.completedAt || (statusValue === 'done' ? global.U.today() : ''),
      wide: true
    });
    var compQuick = el('div', 'chips');
    compQuick.style.marginTop = '6px';
    [
      [ZH() ? '今天' : 'Today', function () { return global.U.today(); }],
      [ZH() ? '昨天' : 'Yesterday', function () { return global.U.addDays(global.U.today(), -1); }],
      [ZH() ? '按截止日期' : 'Due date', function () { return fDue._input.value || h.dueDate || global.U.today(); }]
    ].forEach(function (pair) {
      compQuick.appendChild(global.UI.chip(pair[0], {
        kind: 'outline',
        onClick: function () { fCompleted._input.value = pair[1](); }
      }));
    });
    fCompleted.appendChild(compQuick);
    function syncStatusUI() {
      fCompleted.style.display = statusValue === 'done' ? '' : 'none';
      if (statusValue === 'done' && !fCompleted._input.value) fCompleted._input.value = h.completedAt || global.U.today();
    }
    [
      ['todo', ZH() ? '待完成' : 'To do'],
      ['correction', ZH() ? '需订正 → 错题本' : 'Correction → Mistake Log'],
      ['done', T('hw_completed')]
    ].forEach(function (pair) {
      var sb = document.createElement('button');
      sb.type = 'button';
      sb.textContent = pair[1];
      if (statusValue === pair[0]) sb.classList.add('is-active');
      sb.addEventListener('click', function () {
        statusValue = pair[0];
        Array.prototype.forEach.call(statusSeg.children, function (x) { x.classList.remove('is-active'); });
        sb.classList.add('is-active');
        syncStatusUI();
      });
      statusSeg.appendChild(sb);
    });
    statusWrap.appendChild(statusSeg);
    syncStatusUI();

    /* Homework File Attachments (local IndexedDB + synced when paired) */
    var attachWrap = document.createElement('div');
    attachWrap.className = 'field field--wide';
    var attLab = document.createElement('span');
    attLab.className = 'field__label';
    attLab.textContent = ZH() ? '作业附件 (PDF / 图片 / 文档)' : 'Attachments (PDF / image / doc)';
    attachWrap.appendChild(attLab);
    var attIds = Array.isArray(h.attachments) ? h.attachments.slice() : [];
    var attList = el('div', 'hw-attlist');
    function renderAttachments() {
      attList.innerHTML = '';
      attIds.forEach(function (fid, idx) {
        var fRec = global.Store.get('hwFiles', fid);
        var chip = el('div', 'hw-attchip');
        var nameBtn = el('button', 'hw-attchip__name', (fRec ? fRec.name : fid));
        nameBtn.type = 'button';
        nameBtn.addEventListener('click', function () {
          if (fRec && global.Store.files) {
            global.Store.files.open(fRec).then(function (ok) {
              if (!ok) global.UI.toast(ZH() ? '文件仅存于原设备，开启云同步后可跨设备下载' : 'File not downloaded on this device yet', 'warn');
            });
          }
        });
        var rmBtn = el('button', 'iconbtn', '×');
        rmBtn.type = 'button';
        rmBtn.setAttribute('aria-label', T('delete'));
        rmBtn.addEventListener('click', function () {
          attIds.splice(idx, 1);
          renderAttachments();
        });
        chip.appendChild(nameBtn);
        chip.appendChild(rmBtn);
        attList.appendChild(chip);
      });
    }
    renderAttachments();
    var attFileIn = document.createElement('input');
    attFileIn.type = 'file';
    attFileIn.multiple = true;
    attFileIn.style.display = 'none';
    var attPickBtn = el('button', 'btn btn--sm btn--soft', ZH() ? '+ 附上文件' : '+ Attach file');
    attPickBtn.type = 'button';
    attPickBtn.addEventListener('click', function () { attFileIn.click(); });
    attFileIn.addEventListener('change', function () {
      var files = Array.prototype.slice.call(attFileIn.files || []);
      attFileIn.value = '';
      if (!files.length || !global.Store.files) return;
      attPickBtn.disabled = true;
      Promise.all(files.map(function (fl) {
        return global.Store.files.put(fl, {
          subjectId: fSubject._input.value || h.subjectId || '',
          homeworkId: h.id || ''
        }).then(function (savedFile) {
          if (savedFile && savedFile.id && attIds.indexOf(savedFile.id) < 0) attIds.push(savedFile.id);
        });
      })).then(function () {
        attPickBtn.disabled = false;
        renderAttachments();
        global.UI.toast(ZH() ? '已添加附件，并归档到「文件整理」' : 'Attached & indexed in File Organizer', 'ok');
      }).catch(function () {
        attPickBtn.disabled = false;
        global.UI.toast(T('toast_failed'), 'error');
      });
    });
    attachWrap.appendChild(attList);
    attachWrap.appendChild(attPickBtn);
    attachWrap.appendChild(attFileIn);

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
    quick.insertBefore(smart, quick.firstChild);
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
    if (likely && !h.dueDate) applyAutoDue();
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

    /* What a task needs (title, subject, due date, kind) comes first; the rest
       waits behind "More details" so the form fits a phone screen. */
    form.appendChild(fTitle);
    form.appendChild(fSubject);
    form.appendChild(global.UI.row([fDue, dueTimeField]));
    form.appendChild(autoDueWrap);
    form.appendChild(catWrap);
    form.appendChild(termWrap);
    form.appendChild(statusWrap);
    form.appendChild(fCompleted);
    form.appendChild(attachWrap);
    var more = document.createElement('details');
    more.className = 'field--wide formmore';
    var moreSum = document.createElement('summary');
    moreSum.textContent = T('hw_more');
    more.appendChild(moreSum);
    var moreBody = document.createElement('div');
    moreBody.className = 'formgrid formmore__body';
    [fAssigned, priWrap, fEst, fDesc, tagField, labField, subWrap].forEach(function (n) { moreBody.appendChild(n); });
    more.appendChild(moreBody);
    if (h.desc || (h.tags || []).length || (h.labels || []).length || (h.subtasks || []).length ||
        (h.priority && h.priority !== 'normal')) more.open = true;
    form.appendChild(more);

    /* Unsaved input is kept as a draft until Save. */
    var discarding = false, saved = false, dirty = false;
    function draftNow() {
      if (!isNew || discarding || saved) return;
      var v = global.UI.readFields(form);
      if (!v.title || !v.title.trim()) { Forms.saveDraft('homework', null); return; }
      Forms.saveDraft('homework', {
        title: v.title, desc: v.desc || '', subjectId: v.subjectId || '', category: catValue,
        dueDate: v.dueDate || '', dueTime: dueTime.value || '', priority: priValue,
        estMinutes: Number(v.estMinutes) || 0,
        tags: tagInput._peekValues ? tagInput._peekValues() : tagInput._getValues(),
        labels: labInput._peekValues ? labInput._peekValues() : labInput._getValues(),
        subtasks: subs
      });
    }
    var draftTimer = 0;
    function draftSoon() { clearTimeout(draftTimer); draftTimer = setTimeout(draftNow, 300); }
    function touched(e) {
      if (e.type !== 'click' || (e.target.closest && e.target.closest('button, .chip, input[type="checkbox"]'))) dirty = true;
      draftSoon();
    }
    form.addEventListener('input', touched);
    form.addEventListener('change', touched);
    form.addEventListener('click', touched);
    if (draft) {
      setTimeout(function () {
        global.UI.toast(T('draft_restored'), '', {
          label: T('draft_fresh'), onClick: function () {
            discarding = true;
            clearTimeout(draftTimer);
            Forms.saveDraft('homework', null);
            var top = document.querySelector('.dlg.is-in .dlg__close, .dlg .dlg__close');
            if (top) top.click();
            setTimeout(function () { Forms.homework(null, Object.assign({}, defaults, { noDraft: true })); }, 220);
          }
        });
      }, 250);
    }

    var dlg = global.UI.dialog({
      title: isNew ? T('homework_new') : T('edit'),
      body: form,
      size: 'md',
      /* A new task survives a stray tap as a draft; an edit has no draft, so
         a tap beside it is ignored once something has changed. */
      keepOnBackdrop: function () { return !isNew && dirty; },
      actions: [
        /* Delete sits apart from Cancel and Save and acts at once; Undo in
           the toast brings the task back. */
        isNew ? null : {
          label: T('delete'), kind: 'ghost', apart: true, destructive: true, onClick: function (body, close) {
            close(null);
            Forms.deleteWithUndo('homework', h.id, T('hw_deleted'));
            return false;
          }
        },
        { label: T('cancel') },
        {
          label: isNew ? T('hw_add_btn') : T('save'), primary: true, value: 'save', onClick: function (body, close) {
            var v = global.UI.readFields(form);
            if (!v.title || !v.title.trim()) {
              global.UI.fieldError(fTitle, T('form_title_needed'));
              return false;
            }
            var payload = {
              title: v.title.trim(),
              desc: v.desc || '',
              subjectId: v.subjectId || '',
              category: catValue,
              term: catValue === 'exam' ? termValue : '',
              status: statusValue,
              completedAt: statusValue === 'done' ? (v.completedAt || h.completedAt || global.U.today()) : '',
              assignedDate: v.assignedDate || global.U.today(),
              dueDate: v.dueDate || '',
              dueTime: dueTime.value || '',
              priority: priValue,
              estMinutes: Number(v.estMinutes) || 0,
              tags: tagInput._getValues(),
              labels: labInput._getValues(),
              subtasks: subs,
              attachments: attIds.slice()
            };
            if (isNew) {
              payload.createdAt = new Date().toISOString();
              saved = true;
              clearTimeout(draftTimer);
              var added = global.Store.add('homework', payload);
              attIds.forEach(function (fid) {
                global.Store.patch('hwFiles', fid, { homeworkId: added.id, subjectId: added.subjectId || '' });
              });
              if (payload.status === 'correction') Forms.syncCorrectionToMistake(added);
              Forms.saveDraft('homework', null);
              global.App.refresh();
              Forms.addedToast(added, payload.title);
              return true;
            } else if (!saveEdit('homework', h, payload, close)) {
              return false;
            }
            attIds.forEach(function (fid) {
              global.Store.patch('hwFiles', fid, { homeworkId: h.id, subjectId: payload.subjectId || '' });
            });
            var latestHw = global.Store.get('homework', h.id);
            if (payload.status === 'correction' && latestHw) {
              Forms.syncCorrectionToMistake(latestHw);
              global.UI.toast(ZH() ? '已标记订正并同步到错题本' : 'Marked for Correction & synced to Mistake Log', 'ok');
            }
            /* Keep the to-do this task came from in step with the edit. */
            syncHomeworkToTodo(latestHw, payload);
            global.App.refresh();
            if (payload.status !== 'correction') global.UI.toast(T('toast_saved'), 'ok');
            return true;
          }
        }
      ].filter(Boolean)
    });
    /* Closing a new task without saving keeps what was typed. Say so, and
       offer to throw it away instead. */
    if (isNew) dlg.then(function (v) {
      if (v === 'save' || discarding) return;
      clearTimeout(draftTimer);
      draftNow();
      if (!Forms.loadDraft('homework')) return;
      global.UI.toast(T('draft_kept'), '', {
        label: T('draft_discard'), onClick: function () { Forms.saveDraft('homework', null); }
      });
    });
    return dlg;
  };

  /* After a new task is saved: say what was added and offer Undo. Undo puts
     the task back into the draft, so reopening "New task" brings it back. */
  Forms.addedToast = function (added, title, coll) {
    coll = coll || 'homework';
    global.UI.toast(G(T(coll === 'todos' ? 'todo_added' : 'hw_added'), T('gn_added', { title: title })), 'ok', {
      label: T('undo'), undo: true, onClick: function () {
        var rec = global.Store.get(coll, added.id) || added;
        global.Store.remove(coll, added.id);
        if (coll === 'homework') Forms.saveDraft('homework', {
          title: rec.title, desc: rec.desc || '', subjectId: rec.subjectId || '', category: rec.category,
          dueDate: rec.dueDate || '', dueTime: rec.dueTime || '', priority: rec.priority,
          estMinutes: rec.estMinutes, tags: rec.tags || [], labels: rec.labels || [], subtasks: rec.subtasks || []
        });
        global.App.refresh();
        global.UI.toast(T(coll === 'homework' ? 'hw_undone' : 'todo_undone'), 'ok');
      }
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

    var fStart = global.UI.field({ label: T('ev_time_start'), name: 'startTime', type: 'time', value: e.startTime });
    var fEndT = global.UI.field({ label: T('ev_time_end'), name: 'endTime', type: 'time', value: e.endTime });

    var subjects = global.Store.activeSubjects();
    var fSubject = global.UI.subjectPicker({
      label: T('subject'), name: 'subjectId', value: e.subjectId,
      options: subjects.map(function (s) { return { value: s.id, label: global.Store.subjectName(s.id) }; }),
      order: Forms.subjectOrder()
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

    /* Title, kind, day and time first; the rest folds away like the task
       form's, and opens by itself when an edit already uses it. */
    form.appendChild(fTitle);
    form.appendChild(typeWrap);
    form.appendChild(global.UI.row([fDate, fEnd]));
    form.appendChild(global.UI.row([fStart, fEndT]));
    var more = document.createElement('details');
    more.className = 'field--wide formmore';
    var moreSum = document.createElement('summary');
    moreSum.textContent = T('hw_more');
    more.appendChild(moreSum);
    var moreBody = document.createElement('div');
    moreBody.className = 'formgrid formmore__body';
    [fSubject, fRepeat, fLoc, fNote].forEach(function (n) { moreBody.appendChild(n); });
    more.appendChild(moreBody);
    if (e.subjectId || (e.repeat && e.repeat !== 'none') || e.location || e.note) more.open = true;
    form.appendChild(more);

    var dirty = false;
    form.addEventListener('input', function () { dirty = true; });
    form.addEventListener('change', function () { dirty = true; });
    form.addEventListener('click', function (ev) { if (ev.target.closest && ev.target.closest('.segmented button, .chip')) dirty = true; });

    return global.UI.dialog({
      title: isNew ? T('cal_new_event') : T('edit'),
      body: form,
      size: 'md',
      keepOnBackdrop: function () { return dirty; },
      actions: [
        isNew ? null : {
          label: T('delete'), kind: 'ghost', apart: true, destructive: true, onClick: function (body, close) {
            close(null);
            Forms.deleteWithUndo('events', e.id, T('ev_deleted'));
            return false;
          }
        },
        { label: T('cancel') },
        {
          label: isNew ? T('ev_add_btn') : T('save'), primary: true, onClick: function (body, close) {
            var v = global.UI.readFields(form);
            if (!v.title || !v.title.trim()) {
              global.UI.fieldError(fTitle, T('form_title_needed'));
              return false;
            }
            if (v.endDate && v.endDate < (v.date || global.U.today())) {
              global.UI.fieldError(fEnd, T('ev_end_before_start'));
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
              /* Blank stays blank; a negative or non-number credit is not saved. */
              credits: v.credits === '' || !(Number(v.credits) >= 0) || !isFinite(Number(v.credits)) ? '' : Number(v.credits),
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
        span.textContent = L + SEP('  ·  ') + global.CALC.MID[L] + '%' + SEP('  ·  ') + T('unit_pts', { n: global.CALC.POINTS[L].toFixed(1) });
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

    var fDoneAt = global.UI.field({
      label: ZH() ? '完成日期' : 'Completed date',
      name: 'completedAt',
      type: 'date',
      value: item.completedAt || global.U.today(),
      wide: true
    });
    var qDone = document.createElement('div');
    qDone.className = 'chips';
    qDone.style.marginTop = '6px';
    [
      [T('today'), global.U.today()],
      [T('yesterday'), global.U.addDays(global.U.today(), -1)],
      item.dueDate ? [(ZH() ? '截止日 ' : 'Due ') + item.dueDate, item.dueDate] : null
    ].filter(Boolean).forEach(function (pair) {
      qDone.appendChild(global.UI.chip(pair[0], {
        kind: 'outline',
        onClick: function () { fDoneAt._input.value = pair[1]; }
      }));
    });
    fDoneAt.appendChild(qDone);
    form.appendChild(fDoneAt);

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
            var donePatch = { score: newScore };
            if (fDoneAt && fDoneAt._input && fDoneAt._input.value) donePatch.completedAt = fDoneAt._input.value;
            global.Store.patch('homework', item.id, donePatch);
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
    var when = item.completedAt || global.U.today();
    var form = document.createElement('div');
    form.className = 'formgrid';
    var fDate = global.UI.field({ label: T('hw_done_on'), name: 'completedAt', type: 'date', value: when, wide: true });
    var quickDates = el('div', 'chips');
    quickDates.style.marginTop = '6px';
    [
      [ZH() ? '今天' : 'Today', global.U.today()],
      [ZH() ? '昨天' : 'Yesterday', global.U.addDays(global.U.today(), -1)],
      item.dueDate ? [ZH() ? '按截止日 (' + item.dueDate + ')' : 'Due date (' + item.dueDate + ')', item.dueDate] : null
    ].filter(Boolean).forEach(function (pair) {
      quickDates.appendChild(global.UI.chip(pair[0], {
        kind: 'outline',
        onClick: function () { fDate._input.value = pair[1]; }
      }));
    });
    fDate.appendChild(quickDates);
    var hint = document.createElement('p');
    hint.className = 'dlg__text';
    hint.textContent = ZH()
      ? '默认按勾完当天的日期记录，你也可以修改为实际完成日期，避免日历挤在同一天。'
      : 'Defaults to today when ticked done; pick an earlier date to keep your Calendar uncluttered.';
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
            var doneDay = v.completedAt || global.U.today();
            global.Store.patch('homework', item.id, {
              status: 'done',
              completedAt: doneDay
            });
            syncHomeworkToTodo(item, { status: 'done', completedAt: doneDay });
            global.App.refresh();
            var updated = global.Store.get('homework', item.id);
            setTimeout(function () { Forms.score(updated); }, 280);
            return true;
          }
        }
      ]
    });
  };

  Forms.toggleDone = function (item) {
    if (item.status === 'done') {
      /* item can be the live record, which the patch below clears. */
      var prevAt = item.completedAt || global.U.today();
      global.Store.patch('homework', item.id, { status: 'todo', completedAt: '' });
      syncHomeworkToTodo(item, { status: 'todo', completedAt: '' });
      global.App.refresh();
      global.UI.toast(T('toast_saved'), 'ok', {
        label: T('undo'),
        onClick: function () {
          global.Store.patch('homework', item.id, { status: 'done', completedAt: prevAt });
          syncHomeworkToTodo(item, { status: 'done', completedAt: prevAt });
          global.App.refresh();
        }
      });
    } else {
      global.Store.patch('homework', item.id, { status: 'done', completedAt: global.U.today() });
      syncHomeworkToTodo(item, { status: 'done', completedAt: global.U.today() });
      global.App.refresh();
      var updated = global.Store.get('homework', item.id);
      global.UI.toast(ZH() ? '已完成（默认记在今天）' : 'Marked done (today)', 'ok', {
        label: T('fin_enter_score'),
        onClick: function () { Forms.score(updated); }
      });
    }
  };

  /* ------------------------------------------------------------------ */
  /* To-do form, toggle, and the link between a to-do and its homework   */
  /* ------------------------------------------------------------------ */
  /* Limits keep a pasted essay or a synced record from a broken client
     from swelling the store and every list that shows it. */
  var TODO_TITLE_MAX = 200, TODO_NOTES_MAX = 4000, TODO_STEP_MAX = 200, TODO_STEPS_MAX = 50;
  var TODO_PRIS = ['high', 'normal', 'low'];
  Forms.TODO_PRIS = TODO_PRIS;
  Forms.TODO_TITLE_MAX = TODO_TITLE_MAX;

  Forms.todoPriority = function (p) { return TODO_PRIS.indexOf(p) >= 0 ? p : 'normal'; };
  /* A real calendar day as YYYY-MM-DD, or '' for none or anything else. */
  Forms.todoDay = function (s) {
    s = String(s || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return '';
    return global.U.toKey(global.U.fromKey(s)) === s ? s : '';
  };
  /* Homework has five priorities and a to-do three. Urgent or important
     counts as high. Going back, a homework priority that already reads as
     the to-do's is kept, so "Important" does not turn into "Urgent + Imp". */
  function hwPriorityToTodo(p) {
    return p === 'ui' || p === 'i' || p === 'u' ? 'high' : p === 'low' ? 'low' : 'normal';
  }
  function todoPriorityToHw(p, current) {
    p = Forms.todoPriority(p);
    if (current && hwPriorityToTodo(current) === p) return current;
    return p === 'high' ? 'ui' : p;
  }
  function cleanSteps(list) {
    return (Array.isArray(list) ? list : []).map(function (st) {
      return {
        id: (st && st.id) || global.U.uid('st'),
        text: String((st && st.text) || '').trim().slice(0, TODO_STEP_MAX),
        done: !!(st && st.done)
      };
    }).filter(function (st) { return st.text; }).slice(0, TODO_STEPS_MAX);
  }
  /* The fields a to-do owns, checked and trimmed. */
  function cleanTodo(v) {
    return {
      title: String(v.title || '').trim().slice(0, TODO_TITLE_MAX),
      subjectId: String(v.subjectId || ''),
      priority: Forms.todoPriority(v.priority),
      dueDate: Forms.todoDay(v.dueDate),
      notes: String(v.notes || '').trim().slice(0, TODO_NOTES_MAX),
      pinned: !!v.pinned,
      subtasks: cleanSteps(v.subtasks)
    };
  }

  /* Add a to-do from any quick-add field or the form, with Undo. */
  Forms.addTodo = function (fields) {
    var payload = cleanTodo(fields || {});
    if (!payload.title) return null;
    payload.done = false;
    payload.completedAt = '';
    var added = global.Store.add('todos', payload);
    global.App.refresh();
    Forms.addedToast(added, payload.title, 'todos');
    return added;
  };

  /* The to-do a homework came from. A to-do that has since been moved to a
     different homework is not this one's any more. */
  function linkedTodo(hw) {
    if (!hw || !hw.id) return null;
    var t = hw.sourceTodoId ? global.Store.get('todos', hw.sourceTodoId) : null;
    if (t && (!t.promotedHomeworkId || t.promotedHomeworkId === hw.id)) return t;
    var rows = global.Store.all('todos');
    for (var i = 0; i < rows.length; i++) if (rows[i].promotedHomeworkId === hw.id) return rows[i];
    return null;
  }

  Forms.syncTodoToHomework = function (todo, patch) {
    if (!todo || !todo.promotedHomeworkId || !patch) return;
    var hw = global.Store.get('homework', todo.promotedHomeworkId);
    if (!hw) return;
    var out = {};
    if (patch.title !== undefined) out.title = patch.title;
    if (patch.subjectId !== undefined) out.subjectId = patch.subjectId;
    if (patch.notes !== undefined) out.desc = patch.notes;
    if (patch.dueDate !== undefined) out.dueDate = patch.dueDate;
    if (patch.priority !== undefined) out.priority = todoPriorityToHw(patch.priority, hw.priority);
    if (patch.subtasks !== undefined) out.subtasks = cleanSteps(patch.subtasks);
    if (patch.done !== undefined) {
      out.status = patch.done ? 'done' : 'todo';
      out.completedAt = patch.done ? (patch.completedAt || global.U.today()) : '';
    } else if (patch.completedAt !== undefined) out.completedAt = patch.completedAt;
    global.Store.patch('homework', hw.id, out);
  };

  /* Called after a homework is saved, finished or reopened. The patch holds
     homework field names; only what it carries is copied. */
  function syncHomeworkToTodo(hw, patch) {
    var todo = linkedTodo(hw);
    if (!todo || !patch) return;
    var out = {};
    if (patch.title !== undefined) out.title = String(patch.title || '').trim().slice(0, TODO_TITLE_MAX) || todo.title;
    if (patch.subjectId !== undefined) out.subjectId = patch.subjectId || '';
    if (patch.desc !== undefined) out.notes = String(patch.desc || '').trim().slice(0, TODO_NOTES_MAX);
    if (patch.dueDate !== undefined) out.dueDate = Forms.todoDay(patch.dueDate);
    if (patch.priority !== undefined) out.priority = hwPriorityToTodo(patch.priority);
    if (patch.subtasks !== undefined) out.subtasks = cleanSteps(patch.subtasks);
    if (patch.status !== undefined) {
      out.done = patch.status === 'done';
      out.completedAt = out.done ? (patch.completedAt || global.U.today()) : '';
    } else if (patch.completedAt !== undefined) out.completedAt = patch.completedAt;
    global.Store.patch('todos', todo.id, out);
  }

  Forms.toggleTodo = function (item) {
    var rec = item && item.id ? global.Store.get('todos', item.id) : null;
    if (!rec) return;
    /* Copied before the patch: rec is the live record and changes with it. */
    var prev = { done: !!rec.done, completedAt: rec.completedAt || '' };
    var next = { done: !prev.done, completedAt: prev.done ? '' : global.U.today() };
    global.Store.patch('todos', rec.id, next);
    Forms.syncTodoToHomework(rec, next);
    global.App.refresh();
    global.UI.toast(T('toast_saved'), 'ok', {
      label: T('undo'), undo: true, onClick: function () {
        var cur = global.Store.get('todos', rec.id);
        if (!cur) return;
        global.Store.patch('todos', cur.id, prev);
        Forms.syncTodoToHomework(cur, prev);
        global.App.refresh();
      }
    });
  };

  Forms.promoteTodoToHomework = function (item) {
    var rec = item && item.id ? global.Store.get('todos', item.id) : null;
    if (!rec) return null;
    var existingLink = rec.promotedHomeworkId && global.Store.get('homework', rec.promotedHomeworkId);
    if (existingLink) return existingLink;
    var snapshot = global.U.deepClone(rec);
    var today = global.U.today();
    var due = Forms.todoDay(rec.dueDate) || Forms.suggestDueDate(rec.subjectId || '', today);
    var hw = global.Store.add('homework', {
      title: String(rec.title || '').trim() || T('todo_title'),
      desc: rec.notes || '',
      subjectId: rec.subjectId || '',
      category: 'homework',
      assignedDate: today,
      dueDate: due,
      dueTime: '',
      priority: todoPriorityToHw(rec.priority),
      tags: ['todo'],
      labels: [],
      estMinutes: global.Store.settings().defaultEstimate || 30,
      subtasks: cleanSteps(rec.subtasks),
      sourceTodoId: rec.id,
      status: 'todo',
      createdAt: new Date().toISOString()
    });
    global.Store.remove('todos', rec.id);
    global.App.refresh();
    global.UI.toast(T('todo_promoted'), 'ok', {
      label: T('undo'), undo: true, onClick: function () {
        if (hw && hw.id && global.Store.get('homework', hw.id)) global.Store.remove('homework', hw.id);
        delete snapshot._del;
        if (!global.Store.get('todos', snapshot.id)) global.Store.add('todos', snapshot);
        global.App.refresh();
        global.UI.toast(T('toast_restored'), 'ok');
      }
    });
    return hw;
  };

  Forms.todo = function (existing, defaults) {
    var isNew = !existing;
    var d = Object.assign({
      title: '', subjectId: '', priority: 'normal', dueDate: '', notes: '', pinned: false, subtasks: []
    }, defaults || {}, existing ? global.U.deepClone(existing) : {});
    var subtasks = (Array.isArray(d.subtasks) ? d.subtasks : []).map(function (st) {
      return { id: (st && st.id) || global.U.uid('st'), text: String((st && st.text) || ''), done: !!(st && st.done) };
    });

    var form = document.createElement('div');
    form.className = 'formgrid';

    var fTitle = global.UI.field({
      label: T('hw_title'), name: 'title', value: String(d.title || ''), placeholder: T('todo_quick_placeholder'),
      autofocus: true, wide: true
    });
    fTitle._input.maxLength = TODO_TITLE_MAX;

    var titleSug;
    var fSubject = global.UI.subjectPicker({
      label: T('subject'), name: 'subjectId', value: d.subjectId || '',
      options: global.Store.activeSubjects().map(function (s) { return { value: s.id, label: global.Store.subjectName(s.id) }; }),
      order: Forms.subjectOrder(),
      onPick: function () { if (titleSug) titleSug.repaint(); }
    });
    titleSug = Forms.titleWithSuggestions(fTitle,
      function () { return fSubject._input.value; },
      function (id) { fSubject.setValue(id, T('subj_why_title')); },
      isNew ? fSubject.isAuto : function () { return false; });
    form.appendChild(fTitle);
    form.appendChild(fSubject);

    /* priority, as chips like the homework form */
    var priWrap = document.createElement('div');
    priWrap.className = 'field field--wide';
    var priLab = document.createElement('span');
    priLab.className = 'field__label';
    priLab.textContent = T('todo_priority');
    priWrap.appendChild(priLab);
    var priSeg = document.createElement('div');
    priSeg.className = 'segmented segmented--chips';
    var priValue = Forms.todoPriority(d.priority);
    TODO_PRIS.forEach(function (p) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = T('todo_' + p);
      if (p === priValue) b.classList.add('is-active');
      b.addEventListener('click', function () {
        priValue = p;
        Array.prototype.forEach.call(priSeg.children, function (x) { x.classList.remove('is-active'); });
        b.classList.add('is-active');
      });
      priSeg.appendChild(b);
    });
    priWrap.appendChild(priSeg);
    form.appendChild(priWrap);

    /* due date with the homework form's quick picks */
    var fDue = global.UI.field({ label: T('hw_due'), name: 'dueDate', type: 'date', value: Forms.todoDay(d.dueDate), wide: true });
    var quick = document.createElement('div');
    quick.className = 'chips';
    quick.style.marginTop = '7px';
    [[T('today'), 0], [T('tomorrow'), 1], [T('todo_someday'), null]].forEach(function (p) {
      quick.appendChild(global.UI.chip(p[0], {
        kind: 'outline',
        onClick: function () {
          fDue._input.value = p[1] === null ? '' : global.U.addDays(global.U.today(), p[1]);
          fDue._input.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }));
    });
    fDue.appendChild(quick);
    form.appendChild(fDue);

    var fNotes = global.UI.field({ label: T('todo_notes'), name: 'notes', type: 'textarea', value: String(d.notes || ''), placeholder: T('todo_notes_ph'), wide: true });
    fNotes._input.maxLength = TODO_NOTES_MAX;
    form.appendChild(fNotes);

    var pinWrap = document.createElement('label');
    pinWrap.className = 'todo-pin-row field--wide';
    var pinChk = document.createElement('input');
    pinChk.type = 'checkbox';
    pinChk.checked = !!d.pinned;
    pinWrap.appendChild(pinChk);
    var pinTx = document.createElement('span');
    pinTx.textContent = T('todo_pin');
    pinWrap.appendChild(pinTx);
    form.appendChild(pinWrap);

    /* checklist: each step stays editable in place */
    var subWrap = document.createElement('div');
    subWrap.className = 'field field--wide';
    var subLab = document.createElement('span');
    subLab.className = 'field__label';
    subLab.textContent = T('todo_subtasks');
    subWrap.appendChild(subLab);
    var subList = document.createElement('div');
    subList.className = 'todo-sublist';
    var subInp = document.createElement('input');
    subInp.type = 'text';
    subInp.className = 'input';
    subInp.maxLength = TODO_STEP_MAX;
    subInp.placeholder = T('todo_subtask_ph');
    subInp.setAttribute('aria-label', T('todo_subtask_ph'));
    function renderSubs() {
      subList.innerHTML = '';
      subtasks.forEach(function (st, idx) {
        var r = document.createElement('div');
        r.className = 'todo-subrow';
        var cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = st.done;
        cb.setAttribute('aria-label', T('done'));
        cb.addEventListener('change', function () { st.done = cb.checked; });
        r.appendChild(cb);
        var tx = document.createElement('input');
        tx.type = 'text';
        tx.className = 'input';
        tx.maxLength = TODO_STEP_MAX;
        tx.value = st.text;
        tx.addEventListener('input', function () { st.text = tx.value; });
        r.appendChild(tx);
        var rm = document.createElement('button');
        rm.type = 'button';
        rm.className = 'iconbtn';
        rm.setAttribute('aria-label', T('delete'));
        rm.appendChild(global.UI.icon('trash', 14));
        rm.addEventListener('click', function () { subtasks.splice(idx, 1); renderSubs(); });
        r.appendChild(rm);
        subList.appendChild(r);
      });
      subInp.disabled = subtasks.length >= TODO_STEPS_MAX;
    }
    function addSub() {
      var v = subInp.value.trim();
      if (!v || subtasks.length >= TODO_STEPS_MAX) { subInp.focus(); return; }
      subtasks.push({ id: global.U.uid('st'), text: v, done: false });
      subInp.value = '';
      renderSubs();
      subInp.focus();
    }
    renderSubs();
    subWrap.appendChild(subList);
    var subAddRow = document.createElement('div');
    subAddRow.className = 'todo-subrow';
    subInp.addEventListener('keydown', function (e) {
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === 'Enter' && subInp.value.trim()) { e.preventDefault(); addSub(); }
    });
    var subBtn = document.createElement('button');
    subBtn.type = 'button';
    subBtn.className = 'iconbtn';
    subBtn.setAttribute('aria-label', T('hw_add_subtask'));
    subBtn.appendChild(global.UI.icon('plus', 15));
    subBtn.addEventListener('click', addSub);
    subAddRow.appendChild(subInp);
    subAddRow.appendChild(subBtn);
    subWrap.appendChild(subAddRow);
    form.appendChild(subWrap);

    /* A tap beside the dialog is ignored once something was typed. */
    var dirty = false;
    function touched() { dirty = true; }
    form.addEventListener('input', touched);
    form.addEventListener('change', touched);

    /* Save what the form holds. Returns the saved to-do, null when the form
       has to stay open, or false when the edit waits on a question. */
    var saving = false;
    function commit(close) {
      var v = global.UI.readFields(form);
      if (!String(v.title || '').trim()) {
        global.UI.fieldError(fTitle, T('form_title_needed'));
        return null;
      }
      var payload = cleanTodo({
        title: v.title, subjectId: v.subjectId, priority: priValue, dueDate: v.dueDate,
        notes: v.notes, pinned: pinChk.checked, subtasks: subtasks
      });
      if (isNew) return Forms.addTodo(payload);
      if (!saveEdit('todos', d, payload, close)) return false;
      var rec = global.Store.get('todos', d.id);
      Forms.syncTodoToHomework(rec, payload);
      global.App.refresh();
      global.UI.toast(T('toast_saved'), 'ok');
      return rec;
    }

    var linkedHw = !isNew && d.promotedHomeworkId ? global.Store.get('homework', d.promotedHomeworkId) : null;
    var actions = [
      /* Delete sits apart from Cancel and Save and acts at once; Undo in the
         toast brings the to-do back. */
      isNew ? null : {
        label: T('delete'), kind: 'ghost', apart: true, destructive: true, onClick: function (body, close) {
          close(null);
          Forms.deleteWithUndo('todos', d.id, T('toast_deleted'));
          return false;
        }
      },
      linkedHw ? {
        label: T('homework'), kind: 'ghost', onClick: function (body, close) {
          close(null);
          setTimeout(function () {
            var hw = global.Store.get('homework', linkedHw.id);
            if (hw) Forms.homework(hw);
          }, 220);
          return false;
        }
      } : null,
      /* Moving saves the form first, so nothing typed here is lost. */
      !isNew && !linkedHw && !d.done ? {
        label: T('todo_promote_hw'), kind: 'ghost', onClick: function (body, close) {
          if (saving) return false;
          saving = true;
          var rec = commit(close);
          if (!rec) { saving = false; return false; }
          Forms.promoteTodoToHomework(rec);
          return true;
        }
      } : null,
      { label: T('cancel') },
      {
        label: isNew ? T('todo_add') : T('save'), primary: true, value: 'save', onClick: function (body, close) {
          if (saving) return false;
          saving = true;
          var rec = commit(close);
          if (!rec) { saving = false; return false; }
          return true;
        }
      }
    ].filter(Boolean);

    return global.UI.dialog({
      title: isNew ? T('todo_new') : T('todo_edit'),
      body: form,
      size: 'md',
      keepOnBackdrop: function () { return dirty; },
      actions: actions
    });
  };

  global.Forms = Forms;
})(window);
