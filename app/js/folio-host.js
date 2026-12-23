/* ==================================================================
   Folio host — mounts the notes app inside S-Planner
   ==================================================================
   Folio is not a link and not a separate page. Its markup and CSS are
   injected into a shadow root inside the planner's content area, so it
   renders in place, keeps its own design, and cannot leak styles into
   the planner (or be restyled by it).

   This file owns three things:
     1. the mount (once — the shadow tree survives re-renders)
     2. keeping Folio's theme and accent in step with the planner's
     3. mirroring planner subjects, timetable and homework into notes
   ================================================================== */
(function (w) {
  'use strict';

  var F = w.Folio;
  if (!F) return;

  var hostEl = null;
  var overlayEl = null;
  var booted = false;
  var bridged = 0;

  /* ------------------------------------------------------------------
     Mount
     ------------------------------------------------------------------ */
  function ensureOverlay() {
    if (overlayEl && overlayEl.isConnected) return overlayEl;
    overlayEl = w.document.createElement('div');
    overlayEl.id = 'folio-overlay-host';
    overlayEl.setAttribute('aria-hidden', 'false');
    w.document.body.appendChild(overlayEl);

    var sh = overlayEl.attachShadow({ mode: 'open' });
    sh.innerHTML = '<style>' + F.css + '</style><div class="ov"></div>';
    return overlayEl;
  }

  function mount() {
    if (hostEl) { syncTheme(); return hostEl; }

    hostEl = w.document.createElement('div');
    hostEl.className = 'folio-host';
    hostEl.id = 'folio-host';

    var shadow = hostEl.attachShadow({ mode: 'open' });
    shadow.innerHTML = '<style>' + F.css + '</style>' + F.body;

    ensureOverlay();
    var overlayShadow = overlayEl.shadowRoot;
    var ovBox = overlayShadow.querySelector('.ov');

    F.deferBoot = true;
    F.boot({
      root: shadow,
      host: hostEl,
      overlay: ovBox,
      assetBase: 'folio/'
    });
    booted = true;

    syncTheme();
    syncRail();
    applyAccent();

    w.addEventListener('resize', syncRail);

    /* The planner swaps data-theme on <html> when the theme changes; the
       shadow tree does not follow on its own. */
    if (w.MutationObserver) {
      new w.MutationObserver(syncTheme).observe(w.document.documentElement, {
        attributes: true, attributeFilter: ['data-theme', 'data-surface', 'style']
      });
    }

    initUnifiedSync();
    bridge();
    return hostEl;
  }

  /* ------------------------------------------------------------------
     Theme / accent
     ------------------------------------------------------------------ */
  function syncTheme() {
    if (!hostEl) return;
    var html = w.document.documentElement;
    var theme = html.getAttribute('data-theme') || 'light';
    var settings = w.Store && w.Store.settings ? w.Store.settings() : {};
    var skin = settings.accent && settings.accent.surface ? settings.accent.surface : 'glass';

    hostEl.setAttribute('data-theme', theme);
    hostEl.setAttribute('data-skin', skin);
    var app = hostEl.shadowRoot.querySelector('#app');
    if (app) {
      app.setAttribute('data-theme', theme);
      app.setAttribute('data-skin', skin);
    }
    var paper = hostEl.shadowRoot.querySelector('.notes-paper-toggle');
    if (paper) {
      var light = theme === 'light', zh = settings.lang === 'zh';
      paper.textContent = light ? (zh ? '纸张：白色' : 'Paper: white') : (zh ? '纸张：黑色' : 'Paper: black');
      paper.setAttribute('aria-pressed', String(light));
      paper.title = light ? (zh ? '切换黑色纸张' : 'Use black writing paper') : (zh ? '切换白色纸张' : 'Use white writing paper');
    }
    if (overlayEl && overlayEl.shadowRoot) {
      var ovBox = overlayEl.shadowRoot.querySelector('.ov');
      if (ovBox) {
        ovBox.setAttribute('data-theme', theme);
        ovBox.setAttribute('data-skin', skin);
      }
    }
    applyAccent();
  }

  function applyAccent() {
    if (!hostEl) return;
    var cs = w.getComputedStyle(w.document.documentElement);
    var accent = (cs.getPropertyValue('--accent') || '').trim();
    var accent2 = (cs.getPropertyValue('--accent2') || accent).trim();
    var ink = (cs.getPropertyValue('--accent-ink') || accent).trim();
    var blur = (cs.getPropertyValue('--lg-blur') || '16px').trim();
    var sat = (cs.getPropertyValue('--lg-sat') || '1.5').trim();
    var fill = (cs.getPropertyValue('--lg-fill') || '42%').trim();
    var radius = (cs.getPropertyValue('--lg-radius') || '24px').trim();
    var reflect = (cs.getPropertyValue('--lg-reflect') || '0.75').trim();
    var angle = (cs.getPropertyValue('--lg-angle') || '124deg').trim();
    var bright = (cs.getPropertyValue('--lg-bright') || '1.03').trim();
    var tint = (cs.getPropertyValue('--lg-tint-pct') || '9%').trim();
    var prism = (cs.getPropertyValue('--lg-prism') || '0.72').trim();
    var borderW = (cs.getPropertyValue('--lg-border-w') || '1px').trim();
    var depth = (cs.getPropertyValue('--lg-depth') || '0.66').trim();
    var grain = (cs.getPropertyValue('--lg-grain') || '0').trim();
    var cardBg = (cs.getPropertyValue('--lg-card-bg') || '').trim();
    var cardSheen = (cs.getPropertyValue('--lg-card-sheen') || '').trim();
    var cardBorder = (cs.getPropertyValue('--lg-card-border') || '').trim();
    var cardShadow = (cs.getPropertyValue('--lg-card-shadow') || '').trim();
    var cardFilter = (cs.getPropertyValue('--lg-card-filter') || '').trim();
    var taskBg = (cs.getPropertyValue('--lg-task-bg') || '').trim();
    var taskBorder = (cs.getPropertyValue('--lg-task-border') || '').trim();
    var radiusSm = (cs.getPropertyValue('--lg-radius-sm') || '18px').trim();
    var radiusXs = (cs.getPropertyValue('--lg-radius-xs') || '14px').trim();
    var app = hostEl.shadowRoot.querySelector('#app');
    var ov = overlayEl && overlayEl.shadowRoot ? overlayEl.shadowRoot.querySelector('.ov') : null;
    [hostEl, app, ov].forEach(function (node) {
      if (!node) return;
      node.style.setProperty('--ext-accent', accent);
      node.style.setProperty('--ext-accent2', accent2);
      node.style.setProperty('--accent', accent);
      node.style.setProperty('--accent-ink', ink);
      node.style.setProperty('--accent-wash', 'color-mix(in srgb, ' + accent + ' 12%, transparent)');
      node.style.setProperty('--teal', accent2);
      node.style.setProperty('--ext-blur', blur);
      node.style.setProperty('--ext-sat', sat);
      node.style.setProperty('--ext-bright', bright);
      node.style.setProperty('--ext-fill', fill);
      node.style.setProperty('--ext-radius', radius);
      node.style.setProperty('--ext-radius-sm', radiusSm);
      node.style.setProperty('--ext-radius-xs', radiusXs);
      node.style.setProperty('--ext-reflect', reflect);
      node.style.setProperty('--ext-angle', angle);
      node.style.setProperty('--ext-tint', tint);
      node.style.setProperty('--ext-prism', prism);
      node.style.setProperty('--ext-border-w', borderW);
      node.style.setProperty('--ext-depth', depth);
      node.style.setProperty('--ext-grain', grain);
      if (cardBg) node.style.setProperty('--lg-card-bg', cardBg);
      if (cardSheen) node.style.setProperty('--lg-card-sheen', cardSheen);
      if (cardBorder) node.style.setProperty('--lg-card-border', cardBorder);
      if (cardShadow) node.style.setProperty('--lg-card-shadow', cardShadow);
      if (cardFilter) node.style.setProperty('--lg-card-filter', cardFilter);
      if (taskBg) node.style.setProperty('--lg-task-bg', taskBg);
      if (taskBorder) node.style.setProperty('--lg-task-border', taskBorder);
    });
  }

  /* On a phone the planner already has a bottom tab bar; a second one would
     stack on top of it. Folio's rail becomes a strip at the top instead. */
  function syncRail() {
    if (!hostEl) return;
    var app = hostEl.shadowRoot.querySelector('#app');
    if (!app) return;
    app.setAttribute('data-rail', w.innerWidth <= 760 ? 'top' : 'side');
    syncControls();
  }
  function syncControls() {
    var button = w.document.querySelector('.topbar__noteadd');
    var space = hostEl && hostEl.shadowRoot.querySelector('.note-space');
    var open = !!(space && space.classList.contains('is-controls-open'));
    if (button) button.setAttribute('aria-expanded', String(open));
  }
  function toggleControls() {
    if (!hostEl || !hostEl.shadowRoot) return false;
    var space = hostEl.shadowRoot.querySelector('.note-space');
    if (!space) {
      var more = hostEl.shadowRoot.getElementById('navMore');
      if (more) { more.click(); return true; }
      return false;
    }
    var open = space.classList.toggle('is-controls-open');
    var panel = space.querySelector('.notes-controls-panel');
    var scrim = space.querySelector('.notes-controls-scrim');
    if (panel) panel.hidden = !open;
    if (scrim) scrim.hidden = !open;
    syncControls();
    return open;
  }

  /* ------------------------------------------------------------------
     Bridge — planner data into Folio
     ------------------------------------------------------------------ */
  var DAY_EN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  var DAY_ZH = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

  function dayName(i, zh) { return (zh ? DAY_ZH : DAY_EN)[i] || ''; }

  /* A generated note may only point at the mirror that actually belongs to
     this Planner record. In particular, a Notes-owned ID collision must not
     silently file Planner content under a user's unrelated heading. */
  function plannerFolioSubjectId(subject) {
    if (!subject || !subject.id) return '';
    var mirror = F.subject('ps_' + subject.id);
    return mirror && !mirror._del && mirror.owner === 'planner' && mirror.plannerId === subject.id ? mirror.id : '';
  }

  function pad(n) { return n < 10 ? '0' + n : String(n); }

  function fmtDate(d) {
    if (!d) return '';
    var dt = new Date(d + 'T00:00:00');
    if (isNaN(dt)) return d;
    /* The app's language, like every other date in the planner, not the browser's. */
    if (w.U && w.U.formatDateShort) {
      return w.U.formatDateShort(d, w.Store && w.Store.settings ? w.Store.settings().lang : 'en');
    }
    return dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  function daysUntil(d) {
    if (!d) return null;
    var t = new Date(d + 'T00:00:00');
    if (isNaN(t)) return null;
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.round((t - today) / 86400000);
  }

  function bridge() {
    var S = w.Store;
    if (!S) return;

    var zh = (S.settings && S.settings().lang === 'zh');
    var subjects = S.all('subjects').filter(function (s) { return !s.archived; });
    var periods = S.all('periods');
    var tt = S.all('timetable');
    var hw = S.all('homework');
    var pnotes = S.all('notes');

    var periodById = {};
    periods.forEach(function (p) { periodById[p.id] = p; });

    var subjectById = {};
    subjects.forEach(function (s) { subjectById[s.id] = s; });

    /* 1. subjects ----------------------------------------------------
       Always, whatever the import setting says: a subject you recolour in
       the planner has to be that colour in the stars immediately. */
    subjects.forEach(function (s) {
      F.upsertSubject('ps_' + s.id, {
        name: (zh && s.nameZh) ? s.nameZh : (s.name || s.nameZh || 'Subject'),
        color: s.color || (w.U && w.U.colorFor ? w.U.colorFor(s.name || s.nameZh || s.id) : '#2447f0'),
        plannerId: s.id
      });
    });
    consolidateLegacySubjects();

    /* V8.1.22 — prune orphaned mirror subjects. A subject that vanished
       from the planner (deleted, or merged away by the duplicate repair)
       must not linger as a second card in Notes. Only mirrored subjects
       (plannerId set) are pruned; subjects the user created inside Notes
       stay. Their pages fall back to "no subject" instead of vanishing. */
    var liveMirror = {}, prunedAny = false;
    subjects.forEach(function (s) { liveMirror['ps_' + s.id] = true; });
    /* The prune used to filter the records out of the array without a
       tombstone and to re-file their notes without touching them: nothing was
       saved when import was off, and another device's sync brought the subject
       straight back. Tombstone and touch instead, so the change syncs and
       upsertSubject() can still revive a subject the planner restores. An
       empty planner list (Store not loaded yet) never prunes. */
    if (subjects.length && Array.isArray(F.data.subjects)) {
      var pruned = {};
      F.data.subjects.forEach(function (fs) {
        if (!fs || !fs.plannerId || fs._del || liveMirror[fs.id]) return;
        pruned[fs.id] = true;
        fs._del = true; F.touch(fs);
      });
      if (Object.keys(pruned).length) {
        prunedAny = true;
        (F.data.notes || []).forEach(function (n) {
          if (n && !n._del && pruned[n.subjectId]) { n.subjectId = ''; F.touch(n); }
        });
      }
    }
    if (prunedAny) {
      F.save();
      if (F.sync && F.sync.pushSoon) F.sync.pushSoon();
    }

    /* Everything below is the note import, which is optional. Generated
       notes are deliberately not purged when a Planner source is archived,
       deleted or import is disabled: they are historical snapshots, and
       deleting synced user data from a background bridge would be unsafe. */
    if (!F.data.settings.importPlanner) { F.render(); return; }

    /* 2. one hub note per subject ------------------------------------ */
    var perSubject = Object.create(null);
    tt.forEach(function (e) {
      (perSubject[e.subjectId] || (perSubject[e.subjectId] = [])).push(e);
    });
    var knownHubs = new Set(F.data.notes.filter(function (n) { return !n._del; }).map(function (n) { return n.id; }));
    subjects.forEach(function (s) {
      var name = (zh && s.nameZh) ? s.nameZh : (s.name || 'Subject');
      var lessons = (perSubject[s.id] || [])
        .sort(function (a, b) {
          if (a.day !== b.day) return a.day - b.day;
          var pa = periodById[a.periodId], pb = periodById[b.periodId];
          return (pa ? pa.index : 0) - (pb ? pb.index : 0);
        });


      // A planner subject may exist before its first lesson. Preserve any
      // previous hub, but don't generate a new empty course in Notes.
      if (!lessons.length && !knownHubs.has('hub_' + s.id)) return;
      var md = [];
      md.push('_Kept in step with S-Planner. Edit this note and it becomes yours — the planner will stop updating it._');
      md.push('');

      if (s.teacher || s.room) {
        md.push('**' + [s.teacher, s.room].filter(Boolean).join(' · ') + '**');
        md.push('');
      }

      md.push('## Lessons');
      md.push('');
      if (lessons.length) {
        md.push('| Day | Period | Time | Room | Teacher | Week |');
        md.push('| --- | --- | --- | --- | --- | --- |');
        lessons.forEach(function (e) {
          var p = periodById[e.periodId] || {};
          /* The teacher lives on the lesson, not on the subject — leaving it
             out of the table lost the one piece of the timetable a student
             actually looks for. */
          md.push('| ' + dayName(e.day, zh) + ' | ' + (p.index || '') + ' | ' +
            (p.start ? p.start + '–' + p.end : '') + ' | ' + (e.room || '') + ' | ' +
            (e.teacher || s.teacher || '') + ' | ' +
            (e.week && e.week !== 'all' ? e.week : '—') + ' |');
        });
      } else {
        md.push('_No lessons on the timetable yet._');
      }
      md.push('');

      /* V8.1.22 — the notes bridge carries lessons and subjects only.
         Homework and grades belong to the planner's own pages, not to a
         parallel list inside a note. */

      F.upsertGenerated('hub_' + s.id, {
        title: name + (zh ? ' · 课程' : ' — course hub'),
        subjectId: plannerFolioSubjectId(s),
        kind: 'md',
        body: md.join('\n'),
        tags: ['planner']
      });
    });

    /* 3. one note for the week --------------------------------------- */
    var week = [];
    week.push('_Kept in step with S-Planner._');
    week.push('');
    for (var d = 0; d < (S.settings && S.settings().showWeekends ? 7 : 5); d++) {
      var dayLessons = tt.filter(function (e) { return e.day === d; })
        .sort(function (a, b) {
          var pa = periodById[a.periodId], pb = periodById[b.periodId];
          return (pa ? pa.index : 0) - (pb ? pb.index : 0);
        });
      if (!dayLessons.length) continue;
      week.push('## ' + dayName(d, zh));
      week.push('');
      dayLessons.forEach(function (e) {
        var p = periodById[e.periodId] || {};
        var sub = subjectById[e.subjectId];
        var nm = sub ? ((zh && sub.nameZh) ? sub.nameZh : sub.name) : '—';
        week.push('- **' + (p.start || '') + '** ' + nm +
          (e.room ? ' · ' + e.room : '') + (e.teacher ? ' · ' + e.teacher : '') +
          (e.week && e.week !== 'all' ? ' · ' + e.week : ''));
      });
      week.push('');
    }

    var dueSoon = hw.filter(function (h) {
      if (h.status === 'done') return false;
      var n = daysUntil(h.dueDate);
      return n != null && n <= 7;
    }).sort(function (a, b) { return String(a.dueDate).localeCompare(String(b.dueDate)); });

    week.push('## Due this week');
    week.push('');
    if (dueSoon.length) {
      dueSoon.forEach(function (h) {
        var sub = subjectById[h.subjectId];
        week.push('- [ ] ' + h.title + ' — ' +
          (sub ? ((zh && sub.nameZh) ? sub.nameZh : sub.name) : 'General') +
          ' · ' + fmtDate(h.dueDate));
      });
    } else {
      week.push('_Nothing due in the next seven days._');
    }

    F.upsertGenerated('hub_week', {
      title: zh ? '本周' : 'This week',
      subjectId: '',
      kind: 'md',
      body: week.join('\n'),
      tags: ['planner', 'week']
    });

    /* 4. the planner's own notes ------------------------------------- */
    pnotes.forEach(function (n) {
      if (!n || !n.id) return;
      var sub = subjectById[n.subjectId];
      var nm = sub ? ((zh && sub.nameZh) ? sub.nameZh : sub.name) : '';
      F.upsertGenerated('pn_' + n.id, {
        title: (nm ? nm + ' — ' : '') + (n.date || ''),
        subjectId: sub ? plannerFolioSubjectId(sub) : '',
        kind: 'md',
        body: (n.body || '') + '\n\n_Synced from the planner’s own notes._',
        tags: ['planner']
      });
    });

    bridged = Date.now();
    if (F.sync && F.sync.pushSoon) F.sync.pushSoon();
    if (F.render) F.render();
  }

  /* Planner writes are frequent; bridge at most once every few seconds. */
  var bridgeTimer = null;
  function flushBridge() {
    clearTimeout(bridgeTimer);
    bridgeTimer = null;
    bridge();
  }
  function bridgeSoon() {
    clearTimeout(bridgeTimer);
    bridgeTimer = setTimeout(function () {
      try { flushBridge(); } catch (e) { /* a bad record must not break the app */ }
    }, 1200);
  }

  function watch() {
    if (!w.Store || !w.Store.on) return;
    w.Store.on(function (ev) {
      if (ev && ev.type === 'settings') {
        syncTheme(); if (F.render) F.render(); return;
      }
      if (ev && ev.type === 'folio-subject-ownership') {
        syncFromStore(true);
        return;
      }
      if (!ev || !ev.collection) return;
      if (['subjects', 'timetable', 'homework', 'periods', 'notes'].indexOf(ev.collection) < 0) return;
      bridgeSoon();
    });
  }

  /* ------------------------------------------------------------------
     V7 unified sync — one Store, one outbox, one sync cycle
     ------------------------------------------------------------------
     Standalone Folio keeps its original relay implementation. In the planner
     its save hook is adapted into the three folio_* Store collections, so a
     note and a homework edit share the same transaction and one-second poll.
     Content comparison prevents no-op revision bumps; hydration is guarded so
     a remote write can never bounce back as a new local edit. */
  var syncReady = false;
  var hydrating = false;
  var originalSave = null;
  var COLLS = { folio_subject: 'subjects', folio_note: 'notes', folio_review: 'reviews' };

  function plain(rec) {
    var out = {};
    Object.keys(rec || {}).forEach(function (k) {
      if (k !== '_dirty' && k !== '_rev' && k !== '_upd' && k !== '_dev' && k !== '_del') out[k] = rec[k];
    });
    return out;
  }
  function stable(value) {
    if (!value || typeof value !== 'object') return JSON.stringify(value);
    if (Array.isArray(value)) return '[' + value.map(stable).join(',') + ']';
    return '{' + Object.keys(value).sort().map(function (k) {
      return JSON.stringify(k) + ':' + stable(value[k]);
    }).join(',') + '}';
  }
  function sameRecord(a, b) { return stable(plain(a)) === stable(plain(b)); }
  function timeOf(rec) {
    var updated = typeof rec.updated === 'number' ? rec.updated : 0;
    var stamped = rec._upd ? Date.parse(rec._upd) : 0;
    return Math.max(updated || 0, isNaN(stamped) ? 0 : stamped);
  }
  function clone(rec) { return JSON.parse(JSON.stringify(rec)); }

  function syncToStore() {
    if (!syncReady || hydrating || !w.Store) return;
    var S = w.Store;
    Object.keys(COLLS).forEach(function (collection) {
      var local = F.data[COLLS[collection]] || [];
      local.forEach(function (rec) {
        if (!rec || !rec.id) return;
        var current = S.get(collection, rec.id);
        if (rec._del) {
          var deleted = S.tombstones().some(function (t) {
            return t.collection === collection && t.id === rec.id;
          });
          if (current) S.remove(collection, rec.id);
          else if (!deleted) {
            var copy = clone(rec); delete copy._del;
            S.add(collection, copy); S.remove(collection, rec.id);
          }
          return;
        }
        if (!current) { S.add(collection, clone(rec)); return; }
        if (sameRecord(current, rec)) return;
        /* A record already received from another device can be newer than the
           legacy Folio cache. Do not overwrite it during the first mirror. */
        if (timeOf(rec) >= timeOf(current)) S.put(collection, clone(rec));
      });
    });
    S.flush();
  }

  function syncFromStore(notify) {
    if (!syncReady || !w.Store) return false;
    var S = w.Store, changed = false;
    hydrating = true;
    try {
      Object.keys(COLLS).forEach(function (collection) {
        var key = COLLS[collection];
        var before = stable((F.data[key] || []).map(function (r) { return [!!r._del, plain(r)]; }));
        var previous = {};
        (F.data[key] || []).forEach(function (r) { if (r && r.id) previous[r.id] = r; });
        var next = S.all(collection).map(function (r) {
          var out = clone(r); out._dirty = false; out._del = false; return out;
        });
        S.tombstones().forEach(function (t) {
          if (t.collection !== collection || !previous[t.id]) return;
          var out = clone(previous[t.id]);
          out._del = true; out._dirty = false; out._rev = t._rev || out._rev;
          out._upd = t._upd || out._upd; next.push(out);
        });
        F.data[key] = next;
        if (before !== stable(next.map(function (r) { return [!!r._del, plain(r)]; }))) changed = true;
      });
      if (changed && originalSave) originalSave();
    } finally { hydrating = false; }
    if (changed && notify) F.emit('remote');
    return changed;
  }

  function reflectSyncState() {
    if (!w.SYNC) return;
    var st = w.SYNC.state();
    F.sync.status = st.phase === 'error' ? 'error' : st.phase === 'syncing' ? 'syncing' : w.SYNC.isConfigured() ? 'ok' : 'off';
    F.sync.error = st.lastError || '';
    if (st.code) F.cfg.code = st.code;
    F.emit('sync');
  }

  function initUnifiedSync() {
    if (syncReady || !w.Store || !w.SYNC) return;
    syncReady = true;
    originalSave = F.save;
    F.save = function () {
      originalSave();
      if (!hydrating) syncToStore();
    };
    syncToStore();
    syncFromStore(false);

    F.sync.start = function () { reflectSyncState(); };
    F.sync.pushSoon = function () { syncToStore(); return w.SYNC.now(); };
    F.sync.push = F.sync.pushSoon;
    F.sync.pull = function () { syncFromStore(true); return w.SYNC.now(); };
    F.sync.cycle = F.sync.pushSoon;
    F.sync.markAllDirty = function () {
      Object.keys(COLLS).forEach(function (collection) {
        w.Store.all(collection).forEach(function (r) { w.Store.markDirty(collection, r.id); });
      });
    };
    F.sync.bind = function (code) {
      return w.SYNC.pair(code).then(function (result) {
        syncToStore(); reflectSyncState(); return result || { devices: [] };
      });
    };
    F.sync.unbind = function () {
      if (w.SYNC.unpair) w.SYNC.unpair();
      reflectSyncState();
    };
    w.Store.on(function (ev) {
      if (ev && ev.type === 'remote') syncFromStore(true);
      if (ev && ev.type === 'reload') { syncFromStore(false); syncToStore(); }
    });
    w.SYNC.on(reflectSyncState);
    reflectSyncState();
  }

  /* The Planner subject form and Folio subject manager share this single
     visibility field. It never deletes or rewrites a note or review card. */
  function setSubjectNotesHidden(plannerId, hidden) {
    if (!plannerId || !w.Store) return null;
    var id = 'ps_' + plannerId, subject = F.subject(id);
    if (subject && F.setSubjectNotesHidden) F.setSubjectNotesHidden(id, hidden);
    var rec = w.Store.get('folio_subject', id);
    if (rec) {
      if (!!rec.notesHidden !== !!hidden) w.Store.patch('folio_subject', id, { notesHidden: !!hidden });
    } else {
      var planner = w.Store.get('subjects', plannerId) || {};
      w.Store.add('folio_subject', {
        id: id, name: subject ? subject.name : (planner.name || planner.nameZh || 'Subject'),
        color: subject ? subject.color : (planner.color || '#2447f0'), plannerId: plannerId, owner: 'planner',
        notesHidden: !!hidden, created: Date.now(), updated: Date.now()
      });
    }
    if (syncReady) syncToStore();
    if (hostEl && F.render) F.render();
    return w.Store.get('folio_subject', id);
  }

  function normalizedSubjectName(value) {
    return String(value || '').trim().toLowerCase().replace(/\s+/g, ' ');
  }
  function createSubject(name, color, details, scope) {
    var clean = String(name || '').trim().slice(0, 60);
    if (!clean) return null;
    if (scope === 'notes') return F.addSubject(clean, color, null, 'notes');
    var existing = w.Store.all('subjects').filter(function (s) { return normalizedSubjectName(s.name) === normalizedSubjectName(clean); })[0];
    if (existing) return F.subject('ps_' + existing.id);
    var rec = w.Store.add('subjects', Object.assign({ name: clean, color: color || '#2447f0' }, details || {}));
    bridge();
    return F.subject('ps_' + rec.id);
  }
  function updateSubject(id, fields) {
    var subject = F.subject(id);
    if (!subject || subject._del) return null;
    if (!subject.plannerId) return F.updateSubject(id, fields);
    var patch = {};
    ['name', 'color', 'description', 'teacher', 'room', 'code', 'credits'].forEach(function (key) {
      if (fields[key] !== undefined) patch[key] = fields[key];
    });
    w.Store.patch('subjects', subject.plannerId, patch);
    F.upsertSubject(id, Object.assign({}, patch, { plannerId: subject.plannerId }));
    if (syncReady) syncToStore();
    if (hostEl && F.render) F.render();
    return subject;
  }
  function removeSubject(id, scope) {
    var subject = F.subject(id);
    if (!subject || subject._del) return null;
    if (scope === 'notes') {
      F.setSubjectNotesHidden(id, true);
      if (syncReady) syncToStore();
      if (hostEl && F.render) F.render();
      return { subject: subject, scope: 'notes' };
    }
    if (!subject.plannerId) return F.deleteSubject(id);
    w.Store.snapshot('pre-subject-delete');
    w.Store.remove('subjects', subject.plannerId);
    var snapshot = F.deleteSubject(id, { allowPlanner: true });
    if (syncReady) syncToStore();
    if (hostEl && F.render) F.render();
    return snapshot;
  }
  function consolidateLegacySubjects() {
    var changed = false;
    F.data.subjects.filter(function (s) { return s.plannerId && !s._del; }).forEach(function (mirror) {
      F.data.subjects.filter(function (s) {
        return !s._del && !s.plannerId && s.scope !== 'notes' && normalizedSubjectName(s.name) === normalizedSubjectName(mirror.name);
      }).forEach(function (duplicate) {
        F.data.notes.forEach(function (note) {
          if (note.subjectId === duplicate.id) { note.subjectId = mirror.id; F.touch(note); changed = true; }
        });
        duplicate._del = true; F.touch(duplicate); changed = true;
      });
    });
    if (changed) F.save();
  }

  /* ------------------------------------------------------------------
     Public
     ------------------------------------------------------------------ */
  w.FolioHost = {
    mount: function () { return mount(); },
    isMounted: function () { return !!hostEl; },
    bridge: bridge,
    syncTheme: syncTheme,
    syncRail: syncRail,
    syncControls: syncControls,
    toggleControls: toggleControls,
    pause: function () {
      try {
        var f = hostEl && hostEl.shadowRoot && hostEl.shadowRoot.querySelector('iframe.galaxy-frame');
        if (f && f.contentWindow && f.contentWindow.StudyGalaxy && f.contentWindow.StudyGalaxy.pause) {
          f.contentWindow.StudyGalaxy.pause();
        }
      } catch (e) {}
    },
    resume: function () {
      try {
        // A desktop can mount Notes before the user creates a subject.
        // Apply pending planner edits before opening the note subject picker.
        if (bridgeTimer !== null) flushBridge();
        if (syncReady) syncFromStore(true);
        var f = hostEl && hostEl.shadowRoot && hostEl.shadowRoot.querySelector('iframe.galaxy-frame');
        /* The galaxy stage stays mounted (hidden) while Notes shows the list.
           Resuming it there kept a full WebGL loop drawing behind the list. */
        if (f && f.parentNode && f.parentNode.hidden) return;
        /* ...and only while Folio actually shows the galaxy view (not the reader). */
        if (!hostEl.shadowRoot.querySelector('.note-space.is-reference-galaxy')) return;
        /* fresh library data first; repaint() skips it when nothing changed */
        if (w.Folio && w.Folio.refreshGalaxy) w.Folio.refreshGalaxy();
        if (f && f.contentWindow && f.contentWindow.StudyGalaxy && f.contentWindow.StudyGalaxy.resume) {
          f.contentWindow.StudyGalaxy.resume();
        }
      } catch (e) {}
    },
    setSubjectNotesHidden: setSubjectNotesHidden,
    createSubject: createSubject,
    updateSubject: updateSubject,
    removeSubject: removeSubject,
    /* The planner's top bar owns note creation now: one shared button, not a
       second app's own "New" inside a separate rail. */
    newNote: function () {
      if (!hostEl || !hostEl.shadowRoot) return false;
      var b = hostEl.shadowRoot.getElementById('navNew');
      if (!b) return false;
      b.click();
      return true;
    },
    /* Open one subject's notes, e.g. from a to-do. Same contract as the
       other open* calls: false when Folio cannot do it. */
    openSubject: function (id) {
      if (!id || typeof F.selectSubject !== 'function') return false;
      F.selectSubject(id);
      return true;
    },
    openStudy: function () {
      if (!hostEl || !hostEl.shadowRoot) return false;
      var b = hostEl.shadowRoot.getElementById('navStudy');
      if (!b) return false;
      b.click();
      return true;
    },
    /* Called when the user flips the interface in Folio's own settings. */
    refreshSkin: function () {
      syncTheme();
      if (F.applySkin) F.applySkin();
    }
  };

  watch();
})(window);
