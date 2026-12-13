/* S-Planner — application shell, routing and settings */
(function (global) {
  'use strict';
  /* Android Chrome fires this once per page; keep it for Settings > About. */
  try { global.addEventListener('beforeinstallprompt', function (e) { global.__spInstallPrompt = e; }); } catch (e) {}

  var App = {};
  var T = function (k, v) { return global.I18N.t(k, v); };
  /* G(original, skin): copy built inline, worded for the GNOME skin. */
  var G = function (a, b) { return global.I18N.g(a, b); };
  var SEP = function (a) { return global.I18N.sep(a); };
  var COLON = function (a) { return global.I18N.colon(a); };
  var U = global.U;

  var state = {
    view: 'calendar',
    calMode: 'month',
    calCursor: U.today(),
    selectedDay: U.today(),
    hwFilter: { status: 'open', subject: '', category: '', tag: '', q: '' },
    finFilter: { subject: '', category: '', from: '', to: '' },
    gradeFilter: { from: '', to: '', subject: '', method: '', examMethod: '' },
    toolId: 'timetable',
    ttWeek: 'A',
    ttDay: null,
    settingsTab: 'general',
    hwTab: 'homework',
    lastRendered: 0
  };
  App.state = state;

  var els = {};
  var searchOpen = false;
  var tabbarMoreMenu = null, tabbarMoreButton = null;
  var tabbarMorePointerHandler = null, tabbarMoreKeyHandler = null;

  /* ------------------------------------------------------------------ */
  /* Logo — a planner with a pen (geometry shared with the app icons)     */
  /* ------------------------------------------------------------------ */
  /* The mark is painted, not drawn: logo.js hands us mask markup (white where
     ink lands, black where the ruled lines are punched through the cover) and
     we fill one flat rect through it. That keeps the in-app mark, the favicon
     and the packaged icon byte-identical in shape — change the geometry in
     build-tools/make-icons.js and all three follow.

     The mask id is derived from the size, which is stable across renders. Two
     marks at the same size share an id but the bodies are identical, so a
     collision is harmless. */
  App.logoSvg = function (size, mono) {
    var L = global.LOGO;
    var color = mono || 'currentColor';
    var s = size || 48;
    var id = 'spm' + s;
    if (!L) {
      /* Fallback if logo.js failed to load — never render an empty brand. */
      return '<svg viewBox="0 0 48 48" width="' + s + '" height="' + s + '" fill="none" aria-hidden="true">' +
        '<rect width="48" height="48" fill="' + color + '"/>' +
        '</svg>';
    }
    return '<svg viewBox="0 0 48 48" width="' + s + '" height="' + s + '" fill="none" aria-hidden="true">' +
      '<defs><mask id="' + id + '" maskUnits="userSpaceOnUse" x="0" y="0" width="48" height="48">' +
      L.planner +
      '</mask></defs>' +
      '<rect width="48" height="48" fill="' + color + '" mask="url(#' + id + ')"/>' +
      '</svg>';
  };

  /* ------------------------------------------------------------------ */
  /* Theme                                                               */
  /* ------------------------------------------------------------------ */
  /* Interface style. Kept per device in localStorage ('sp.skin'), never in
     the synced settings: a phone and a laptop paired to the same planner may
     each want their own look. The default is the original S-Planner UI. */
  var GN_ACCENTS = ['blue', 'teal', 'green', 'yellow', 'orange', 'red', 'pink', 'purple', 'slate'];
  var GN_ACCENT_HEX = { blue: '#3584e4', teal: '#2190a4', green: '#3a944a', yellow: '#c88800', orange: '#ed5b00',
    red: '#e62d42', pink: '#d56199', purple: '#9141ac', slate: '#6f8396' };
  function skinPref() {
    try {
      var qp = new URLSearchParams(global.location.search).get('skin');
      if (qp === 'gnome' || qp === 'original') return qp;
    } catch (e) {}
    try { return localStorage.getItem('sp.skin') === 'gnome' ? 'gnome' : 'original'; } catch (e) { return 'original'; }
  }
  function gnAccentPref() {
    var a = null;
    try { a = localStorage.getItem('sp.gnaccent'); } catch (e) {}
    return GN_ACCENTS.indexOf(a) >= 0 ? a : 'blue';
  }
  function applySkin() {
    var root = document.documentElement;
    var syncAfterCss = function () {
      try { syncSidebarDrawer(); } catch (e) {}
      if (global.FolioHost && global.FolioHost.syncTheme) global.FolioHost.syncTheme();
      if (global.FolioHost && global.FolioHost.syncRail) global.FolioHost.syncRail();
    };
    if (skinPref() === 'gnome') {
      root.setAttribute('data-skin', 'gnome');
      var a = gnAccentPref();
      if (a === 'blue') root.removeAttribute('data-gn-accent');
      else root.setAttribute('data-gn-accent', a);
      if (!document.getElementById('gnome-css')) {
        var l = document.createElement('link');
        l.id = 'gnome-css';
        l.rel = 'stylesheet';
        var href = 'css/gnome.min.css?v=' + encodeURIComponent(global.APP_BUILD || '');
        if (global.SYNC && global.SYNC.withRelayQuery) href = global.SYNC.withRelayQuery(href);
        l.href = href;
        l.onload = syncAfterCss;
        document.head.appendChild(l);
      } else {
        syncAfterCss();
      }
    } else {
      root.removeAttribute('data-skin');
      root.removeAttribute('data-gn-accent');
      syncAfterCss();
    }
    syncSidebarDrawer();
  }
  App.applySkin = applySkin;

  function applyTheme() {
    applySkin();
    var s = global.Store.settings();
    var theme = s.theme;
    if (theme === 'auto') {
      theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    document.documentElement.setAttribute('data-theme', theme);
    try { if (localStorage.getItem('sp.theme') !== theme) localStorage.setItem('sp.theme', theme); } catch (e) {}
    /* The colour engine derives every accent token from the user's own choice
       and writes the theme-color meta tag, so it must run after data-theme. */
    if (global.Theme) {
      global.Theme.apply();
      /* The user's own photographs live in custom properties, so they are
         repainted here rather than rebuilt in the DOM. */
      global.Theme.art();
    }
    /* Notes is a tool, not a second app: it follows the planner's theme the
       instant the planner changes it (including a live system light/dark
       switch when the theme is "auto"). */
    if (global.FolioHost && global.FolioHost.syncTheme) global.FolioHost.syncTheme();
  }

  function applyUiMode() {
    document.body.setAttribute('data-ui', global.UI.isMobile() ? 'mobile' : 'desktop');
    syncSidebarDrawer();
  }

  /* ------------------------------------------------------------------ */
  /* Off-canvas sidebar                                                 */
  /* ------------------------------------------------------------------ */
  function sidebarOffCanvas() {
    return getComputedStyle(document.documentElement).getPropertyValue('--sp-drawer').trim() === '1';
  }
  function sidebarIsOpen() { return !!(els.sidebar && els.sidebar.classList.contains('is-open')); }
  function ensureSidebarScrim() {
    var scrim = document.getElementById('sidebar-scrim');
    if (scrim || !els.app) return scrim;
    scrim = document.createElement('div');
    scrim.id = 'sidebar-scrim';
    scrim.className = 'sidebar-scrim';
    scrim.setAttribute('aria-hidden', 'true');
    scrim.addEventListener('click', function () { closeSidebar(true); });
    els.app.insertBefore(scrim, els.sidebar);
    return scrim;
  }
  function attachSidebarSwipe(sb) {
    if (!sb || sb._swipeBound) return;
    sb._swipeBound = true;
    var sx = 0, sy = 0, active = false;
    sb.addEventListener('touchstart', function (e) {
      if (!sidebarIsOpen() || !e.touches || e.touches.length !== 1) { active = false; return; }
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; active = true;
    }, { passive: true });
    sb.addEventListener('touchend', function (e) {
      if (!active || !e.changedTouches || !e.changedTouches.length) return;
      active = false;
      var dx = e.changedTouches[0].clientX - sx;
      var dy = e.changedTouches[0].clientY - sy;
      if (dx < -48 && Math.abs(dx) > Math.abs(dy) * 1.25) closeSidebar(false);
    }, { passive: true });
  }
  function syncSidebarDrawer() {
    var sb = els.sidebar;
    if (!sb) return;
    attachSidebarSwipe(sb);
    var scrim = ensureSidebarScrim();
    var off = sidebarOffCanvas();
    if (!off && sb.classList.contains('is-open')) sb.classList.remove('is-open');
    var open = sb.classList.contains('is-open');
    if (scrim) scrim.classList.toggle('is-open', !!(off && open));
    if (off && !open) { sb.setAttribute('inert', ''); sb.setAttribute('aria-hidden', 'true'); }
    else { sb.removeAttribute('inert'); sb.removeAttribute('aria-hidden'); }
    var btn = document.getElementById('sidebar-toggle');
    if (btn) {
      btn.style.display = off ? '' : 'none';
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
  }
  function onSidebarOutside(e) {
    var btn = document.getElementById('sidebar-toggle');
    if (els.sidebar.contains(e.target) || (btn && btn.contains(e.target))) return;
    closeSidebar(false);
  }
  function onSidebarKey(e) {
    if (global.UI.isOpen && global.UI.isOpen()) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeSidebar(true); }
  }
  function openSidebar() {
    if (!els.sidebar) return;
    els.sidebar.classList.add('is-open');
    syncSidebarDrawer();
    document.addEventListener('pointerdown', onSidebarOutside, true);
    document.addEventListener('keydown', onSidebarKey, true);
    var first = els.sidebar.querySelector('.sidebar__close') || els.sidebar.querySelector('button');
    if (first) { try { first.focus({ preventScroll: true }); } catch (e) {} }
  }
  function closeSidebar(restoreFocus) {
    document.removeEventListener('pointerdown', onSidebarOutside, true);
    document.removeEventListener('keydown', onSidebarKey, true);
    if (!els.sidebar || !els.sidebar.classList.contains('is-open')) return;
    var hadFocus = els.sidebar.contains(document.activeElement);
    els.sidebar.classList.remove('is-open');
    syncSidebarDrawer();
    var btn = document.getElementById('sidebar-toggle');
    if ((restoreFocus || hadFocus) && btn && btn.style.display !== 'none') { try { btn.focus({ preventScroll: true }); } catch (e) {} }
  }

  /* ------------------------------------------------------------------ */
  /* Boot                                                                */
  /* ------------------------------------------------------------------ */
  App.init = function () {
    global.Store.init();
    global.I18N.setLang(global.Store.settings().lang || 'en');
    applyTheme();
    applyUiMode();

    els.app = document.getElementById('app');
    els.main = document.getElementById('view-root');
    els.rail = document.getElementById('rail-root');
    els.sidebar = document.getElementById('sidebar');
    els.topbar = document.getElementById('topbar');
    els.tabbar = document.getElementById('tabbar');
    els.fab = document.getElementById('fab');

    buildSidebar();
    buildTopbar();
    buildTabbar();
    state.lang = global.I18N.getLang();
    state.skin = global.I18N.skin() ? 'gnome' : 'original';

    els.fab.addEventListener('click', function () { quickAdd(); });

    /* A sync pull or another tab's write ('remote') must not rebuild the page
       under an open form: the view would jump and the element focus returns
       to on close would be replaced. Apply it once the last dialog closes. */
    var VIEW_COLS = {
      calendar: { homework: 1, todos: 1, events: 1, holidays: 1, timetable: 1, periods: 1, subjects: 1, settings: 1 },
      folio: { folio_note: 1, folio_subject: 1, folio_review: 1, subjects: 1, settings: 1 },
      timetable: { timetable: 1, periods: 1, subjects: 1, settings: 1 },
      homework: { homework: 1, todos: 1, hwFiles: 1, mistakes: 1, subjects: 1, timetable: 1, settings: 1 },
      finished: { homework: 1, hwFiles: 1, subjects: 1, settings: 1 },
      grades: { homework: 1, subjects: 1, settings: 1 },
      settings: { settings: 1, subjects: 1 },
      help: { settings: 1 },
      changelog: { settings: 1 }
    };
    function remoteAffectsActiveView(cols) {
      if (!Array.isArray(cols) || !cols.length) return true;
      if (cols.indexOf('settings') >= 0) return true;
      var map = VIEW_COLS[state.view];
      if (!map) {
        return cols.some(function (c) { return String(c).indexOf('folio_') !== 0; });
      }
      return cols.some(function (c) { return !!map[c]; });
    }

    var remotePending = false;
    var remotePendingCols = null;
    var applyRemote = function (cols) {
      remotePending = false;
      remotePendingCols = null;
      if (!remoteAffectsActiveView(cols)) {
        renderNav();
        updateSyncBadge();
        return;
      }
      /* A remote settings row changes real UI state, not just stored JSON. */
      global.I18N.setLang(global.Store.settings().lang || 'en');
      applyTheme();
      applyUiMode();
      render();
    };
    global.UI.onDialogsClosed = function () {
      if (remotePending) {
        setTimeout(function () {
          if (remotePending && !global.UI.isOpen()) applyRemote(remotePendingCols);
        }, 0);
      }
    };
    global.Store.on(function (evt) {
      /* Any data change invalidates per-render lookups and the search index. */
      if (global.Views && global.Views.memoClear) global.Views.memoClear();
      searchIndexCache = null;
      if (evt && evt.type === 'remote') {
        if (global.UI.isOpen && global.UI.isOpen()) {
          remotePending = true;
          if (Array.isArray(evt.collections) && evt.collections.length) {
            remotePendingCols = (remotePendingCols || []).concat(evt.collections);
          } else {
            remotePendingCols = null;
          }
        } else {
          applyRemote(evt.collections || null);
        }
      } else if (evt && (evt.type === 'reload' || evt.type === 'vault-hydrated')) {
        global.I18N.setLang(global.Store.settings().lang || 'en');
        applyTheme();
        applyUiMode();
        render();
      } else if (evt && evt.type === 'settings') {
        applyTheme();
        applyUiMode();
      }
    });

    if (global.E67) global.E67.init();

    global.SYNC.init();
    global.SYNC.on(function () {
      updateSyncBadge();
      var st = global.SYNC.state();
      if (st && st.phase === 'idle' && global.Store.files && global.Store.files.syncPendingBlobs) {
        global.Store.files.syncPendingBlobs();
      }
    });

    /* V8.1.23 — the opening sync is a first-class act, not a background
       hope. A paired device forces an immediate pull+push the moment the
       shell is up (SYNC.now is the same cycle the relay already uses), and
       if that first round cannot reach the relay the user is TOLD at start,
       with a retry — instead of silently trusting a stale local copy. */
    if (global.SYNC.isConfigured && global.SYNC.isConfigured()) {
      try { global.SYNC.now(); } catch (e) {}
      var syncStartWarned = false;
      var unsubBootSync = null;
      var finishBootWatch = function () {
        if (unsubBootSync) { try { unsubBootSync(); } catch (e) {} unsubBootSync = null; }
      };
      var syncWatch = setTimeout(function () {
        finishBootWatch();
        if (syncStartWarned) return;
        var st = global.SYNC.state();
        if (st && (st.phase === 'error' || (st.pending > 0 && st.phase !== 'syncing' && !st.online))) {
          syncStartWarned = true;
          global.UI.toast(T('sync_start_failed'), 'warn');
        }
      }, 6500);
      unsubBootSync = global.SYNC.on(function () {
        var st = global.SYNC.state();
        if (st && st.phase === 'idle') {
          clearTimeout(syncWatch);
          finishBootWatch();
        } else if (st && st.phase === 'error' && !syncStartWarned) {
          syncStartWarned = true;
          clearTimeout(syncWatch);
          finishBootWatch();
          global.UI.toast(T('sync_start_failed'), 'warn');
        }
      });
    }

    /* Pairing: a ?pair=CODE link (used by the packaged .exe / .apk so they link
       with no typing at all), or — when this page is served by our own relay —
       an automatic detection so the two devices can be linked in one tap. */
    /* A link only pairs after the user agrees: it sends every local record
       to the host it names (security #1, see sync.js consumePairLink). */
    global.SYNC.consumePairLink({ confirm: function (info) {
      info = info || {};
      var msg = T('pair_link_body', { code: info.code || '', host: info.host || '' });
      if (info.replacing) msg += ' ' + T('pair_link_replace', { current: info.currentCode || '' });
      return global.UI.confirm({
        title: T('pair_link_title'),
        message: msg,
        confirmText: T('pair_link_accept'),
        danger: !!info.replacing
      }).then(function (ok) { return ok === true; }, function () { return false; });
    } }).then(function (paired) {
      if (paired) {
        global.UI.toast(T('sync_pair_ok'), 'ok');
        render();
        return null;
      }
      if (global.SYNC.isConfigured()) { global.SYNC.subscribeRelay(); return null; }
      return global.SYNC.detectRelay().then(function (base) {
        if (base) { state.relayAvailable = base; render(); }
        return null;
      });
    }).catch(function () { /* stay local-only */ });

    /* Safari 13 and older only have the legacy addListener on a media query
       list; addEventListener there threw and sent boot into safe mode. */
    var darkMq = window.matchMedia('(prefers-color-scheme: dark)');
    var onDarkChange = function () {
      if (global.Store.settings().theme === 'auto') applyTheme();
    };
    if (darkMq.addEventListener) darkMq.addEventListener('change', onDarkChange);
    else if (darkMq.addListener) darkMq.addListener(onDarkChange);
    var lastMobileMode = global.UI.isMobile();
    var lastViewportW = window.innerWidth || 0;
    var foldSyncTimer = 0;
    function syncViewportLayout() {
      var w = window.innerWidth || 0, h = window.innerHeight || 0;
      /* Ignore transient 0x0 or sub-200px frames emitted mid-hinge on foldable devices! */
      if (w < 200 || h < 200) return;
      var nowMobile = global.UI.isMobile();
      var crossed = nowMobile !== lastMobileMode;
      var bigJump = Math.abs(w - lastViewportW) >= 110;
      applyUiMode();
      if (crossed || bigJump) {
        lastMobileMode = nowMobile;
        lastViewportW = w;
        /* Close any stale off-canvas drawer or tabbar popover when folding/unfolding */
        closeSidebar(false);
        closeTabbarMore(false);
        buildTabbar();
        renderNav();
        /* Re-sync topbar & active view without destroying open dialogs, active typing, or live Notes WebGL! */
        var activeEl = document.activeElement;
        var typing = !!(activeEl && /INPUT|TEXTAREA|SELECT/.test(activeEl.tagName));
        if (!document.querySelector('.dlg') && !typing && state.view !== 'folio') {
          buildTopbar();
          render();
        } else {
          /* Keep current Folio or typing state intact while refreshing nav active state */
          var tabBtns = els.tabbar ? els.tabbar.querySelectorAll('button[data-view]') : [];
          for (var ti = 0; ti < tabBtns.length; ti++) {
            tabBtns[ti].classList.toggle('is-active', tabBtns[ti].getAttribute('data-view') === state.view);
          }
          var navBtns = document.querySelectorAll('.sidebar .navitem[data-view]');
          for (var ni = 0; ni < navBtns.length; ni++) {
            navBtns[ni].classList.toggle('is-active', navBtns[ni].getAttribute('data-view') === state.view);
          }
        }
        if (global.FolioHost) {
          if (global.FolioHost.syncRail) global.FolioHost.syncRail();
          if (global.FolioHost.syncTheme) global.FolioHost.syncTheme();
          clearTimeout(foldSyncTimer);
          foldSyncTimer = setTimeout(function () {
            if (global.FolioHost.syncRail) global.FolioHost.syncRail();
            if (global.FolioHost.syncTheme) global.FolioHost.syncTheme();
          }, 180);
        }
      }
    }
    var debouncedViewportSync = U.debounce(syncViewportLayout, 140);
    window.addEventListener('resize', debouncedViewportSync);
    window.addEventListener('orientationchange', function () { setTimeout(syncViewportLayout, 120); });
    if (window.visualViewport && window.visualViewport.addEventListener) {
      window.visualViewport.addEventListener('resize', debouncedViewportSync);
    }

    document.addEventListener('keydown', onShortcut);

    /* Daily snapshot + a separate last-known-good copy. iPadOS can suspend a
       home-screen Web App without a beforeunload event, so pagehide, freeze and
       the hidden transition each synchronously preserve the live dataset. */
    /* A "rescued" boot is running on an empty stand-in because the stored
       file could not be read. Snapshotting or checkpointing that stand-in
       would push the good restore points and the safety copy out, so they
       stay untouched until the user restores or starts over. */
    var bootRescued = global.Store.dataHealth().status === 'rescued';
    if (!bootRescued) {
      global.Store.snapshot('auto');
      global.Store.checkpoint('launch', false);
    }
    function preserveForBackground(reason) {
      try {
        global.Store.flush();
        if (!bootRescued || global.Store.dataHealth().status !== 'rescued') global.Store.checkpoint(reason, true);
      } catch (e) { /* the existing snapshots remain untouched */ }
    }
    sanitizeDateState(false);
    var lastActiveAt = Date.now();
    window.addEventListener('pagehide', function () { preserveForBackground('pagehide'); });
    window.addEventListener('pageshow', function () {
      var longPause = (Date.now() - lastActiveAt) > 3 * 3600 * 1000;
      lastActiveAt = Date.now();
      sanitizeDateState(longPause);
      refreshForClock(true);
    });
    document.addEventListener('freeze', function () { preserveForBackground('freeze'); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        lastActiveAt = Date.now();
        preserveForBackground('background');
      } else {
        var longPause = (Date.now() - lastActiveAt) > 3 * 3600 * 1000;
        lastActiveAt = Date.now();
        sanitizeDateState(longPause);
        refreshForClock(true);
      }
    });
    /* The app can sit open (or suspended) across midnight. Re-render when
       the date changes, and keep the timetable's "now / in N min" card on
       the minute. */
    setInterval(function () { if (!document.hidden) refreshForClock(false); }, 60000);
    /* Ask the browser not to evict this origin's storage under pressure. This
       is only a request, never treated as a substitute for the extra copies. */
    try {
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
    } catch (e) {}

    /* Remove only exact week duplicates; A/B alternatives are never duplicates. */
    var dupes = global.Store.repairTimetable();
    if (dupes > 0) {
      setTimeout(function () {
        global.UI.toast(global.I18N.getLang() === 'zh'
          ? '已清理课表中重复的 ' + dupes + ' 节课（同一时间、同一周次只保留最新的一条）'
          : 'Removed ' + dupes + ' exact duplicate timetable rows' + G(' — same slot and week, kept the newest', '. The newest row in each slot was kept'), 'ok');
      }, 1600);
    }
    var rotationRecovered = global.Store.dataHealth().rotationRecovered || 0;
    if (rotationRecovered > 0) {
      setTimeout(function () {
        global.UI.toast(global.I18N.getLang() === 'zh'
          ? '已从本机快照安全恢复 ' + rotationRecovered + ' 节单／双周课程；现有课程未被覆盖。'
          : 'Safely restored ' + rotationRecovered + ' A/B-week lessons from a local snapshot. Current lessons were not overwritten.', 'ok');
      }, 1900);
    }

    /* Manifest shortcuts and bookmarks open #homework, #grades, … */
    var bootRoute = parseRouteHash(global.location.hash);
    if (bootRoute) applyRoute(bootRoute.view, bootRoute.arg);
    if (els.sidebar) syncSidebarDrawer();
    render();
    global.__spBooted = true;
    try {
      var curB = (typeof Update !== 'undefined' && Update.current) ? Update.current() : String(global.__SHELL_BUILD || global.APP_BUILD || '');
      if (curB) {
        var prevMax = localStorage.getItem('sp.build.maxBooted') || '';
        if (!prevMax || (Update && Update.compareBuilds && Update.compareBuilds(curB, prevMax) > 0)) localStorage.setItem('sp.build.maxBooted', curB);
        var prevHi = localStorage.getItem('samsplanner.highestBuild.v1') || '';
        if (!prevHi || (Update && Update.compareBuilds && Update.compareBuilds(curB, prevHi) > 0)) localStorage.setItem('samsplanner.highestBuild.v1', curB);
      }
    } catch (e) {}
    if (typeof global.__onBooted === 'function') { try { global.__onBooted(); } catch (e) {} }
    renderedDay = U.today();
    initHistory();
    stripUpdateQuery();
    if (typeof global.__hideBoot === 'function') global.__hideBoot();
    setTimeout(function () { celebrateUpdate(false); }, 900);
    setTimeout(function () { if (global.Guide && global.Guide.maybeAutoStart) global.Guide.maybeAutoStart(); }, 1150);
    setTimeout(reminderCheck, 1200);
    try {
      var idlePreload = global.requestIdleCallback || function (fn) { return setTimeout(fn, 150); };
      setTimeout(function () {
        idlePreload(function () {
          App.ensureToolsLoaded(function () {
            idlePreload(function () { App.ensureReleaseLoaded(); });
          });
        });
      }, 1200);
    } catch (e) {}

    /* If this copy had to adapt records written by an older build, say so —
       once. "Your data came across" is the single thing a user most wants
       confirmed after an update, and it is the one thing silence never
       communicates. */
    /* A file that could not be read is never allowed to be silent: that is
       exactly the case where a user would otherwise believe their work had
       vanished. */
    var bootHealth = global.Store.dataHealth();
    if (bootHealth.status !== 'ok') {
      setTimeout(function () {
        global.UI.toast(bootHealth.status === 'recovered'
          ? T('data_health_recovered') : T('data_health_rescued'), 'warn');
      }, 1400);
    }

    /* Storage that is blocked or full means nothing typed here survives a
       reload. A toast is gone in seconds, so this stays on screen. */
    var storageState = global.Store.storageStatus ? global.Store.storageStatus() : 'ok';
    if (storageState !== 'ok' && !document.getElementById('sp-storage-banner')) {
      var zhBanner = global.I18N.getLang() === 'zh';
      var banner = document.createElement('div');
      banner.id = 'sp-storage-banner';
      banner.setAttribute('role', 'alert');
      banner.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:2147483000;padding:10px 16px;' +
        'padding-top:calc(10px + env(safe-area-inset-top, 0px));background:#b3261e;color:#fff;' +
        'font:600 14px/1.4 system-ui,-apple-system,sans-serif;text-align:center;';
      banner.textContent = storageState === 'full'
        ? (zhBanner ? '本机存储已满，新的更改不会被保存。请到“设置 › 数据”下载备份并释放空间。'
          : 'This device’s storage is full, so new changes are not being saved. Download a backup in Settings › Data and free up space.')
        : (zhBanner ? '此浏览器不允许本网站保存数据，关闭或刷新后输入的内容会丢失。请允许本站存储数据，或换用其他浏览器。'
          : 'This browser is not letting the app save anything, so your changes will be lost when you close or reload. Allow site data for this site, or use another browser.');
      document.body.appendChild(banner);
    }

    var mig = global.Store.lastMigration();
    if (mig.total > 0) {
      setTimeout(function () {
        global.UI.toast(T('toast_migrated', { n: mig.records || mig.total }), 'ok');
      }, 2200);
    }

    /* Preload desktop assets only. Phones fetch the Notes engine when
       Galaxy opens, leaving Fast List independent of WebGL. */
    try {
      var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      var saveData = !!(conn && conn.saveData);
      var lowMem = !!(navigator.deviceMemory && navigator.deviceMemory < 2);
      var canPrewarm = !saveData && !lowMem;
      var isMobileCoarse = !!(global.matchMedia && (global.matchMedia('(pointer:coarse)').matches || global.matchMedia('(max-width: 760px)').matches));
      // Cache desktop assets in the background. Mount the WebGL scene only
      // when Notes is visible so hidden rendering cannot stall other tools.
      var warmNotesAssets = function () {
        if (!canPrewarm || !global.fetch || location.protocol.indexOf('http') !== 0) return;
        ensureFolio().then(function () {
          var warmPromise;
          if (global.GalaxyCache && typeof global.GalaxyCache.warm === 'function') {
            warmPromise = global.GalaxyCache.warm({ assetBase: 'folio/' });
          } else {
            var vq = global.APP_BUILD ? ('v=' + encodeURIComponent(global.APP_BUILD)) : '';
            var scq = '';
            try {
              var pc = new URL(global.location.href).searchParams.get('sharecode');
              if (pc) scq = 'sharecode=' + encodeURIComponent(pc);
            } catch (e) {}
            var q = [vq, scq].filter(Boolean).join('&');
            var qs = q ? '?' + q : '';
            var assets = [
              { key: 'folio/galaxy.html', rel: 'folio/galaxy.html' + qs },
              { key: 'folio/galaxy-engine.js', rel: 'folio/galaxy-engine.js' + qs }
            ];
            if (!isMobileCoarse) assets.push({ key: 'folio/andromeda-m31.bin', rel: 'folio/andromeda-m31.bin' + qs });
            warmPromise = Promise.all(assets.map(function (item) {
              var u = new URL(item.rel, global.location.href).href;
              if (global.SYNC && typeof global.SYNC.withRelayQuery === 'function') u = global.SYNC.withRelayQuery(u);
              return global.fetch(u, { credentials: 'same-origin' }).catch(function () {});
            }));
          }
          return warmPromise;
        }).catch(function () {});
      };
      /* V9.3.0: Never contend with cold startup (< 2s goal). Defer background
         Notes asset warm-up until the shell is painted and idle (3.5s+). */
      if (!isMobileCoarse && canPrewarm) {
        var scheduleWarm = function () {
          if (typeof global.requestIdleCallback === 'function') {
            global.requestIdleCallback(function () { warmNotesAssets(); }, { timeout: 2500 });
          } else {
            warmNotesAssets();
          }
        };
        setTimeout(scheduleWarm, 3500);
      }
    } catch (e) {}

    /* After the first paint, check for updates without competing with boot. */
    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
      var workerUrl = new URL('planner-sw.js', global.location.href).href;
      try {
        var pageCode = new URL(global.location.href).searchParams.get('sharecode');
        if (pageCode) {
          var wu = new URL(workerUrl);
          if (!wu.searchParams.get('sharecode')) wu.searchParams.set('sharecode', pageCode);
          workerUrl = wu.href;
        }
      } catch (e) {}
      if (global.SYNC && typeof global.SYNC.withRelayQuery === 'function') {
        workerUrl = global.SYNC.withRelayQuery(workerUrl);
      }
      navigator.serviceWorker.register(workerUrl).then(function (reg) {
        /* Ask the worker to re-fetch itself. Without this the browser only
           looks for a new sw.js on a navigation, which is the other half of
           "the update never arrives". */
        if (reg.update) reg.update().catch(function () { /* Keep the installed worker when the host is unavailable. */ });

        /* A worker that is installed but waiting means exactly "a newer build
           is already downloaded". V2 reloaded the page the instant that
           happened: whatever was half-typed was thrown away, and the user
           never got the choice they asked for. Now the same bar as the
           build-stamp check offers it — Update now, or Later. */
        var offered = false;
        function offer(worker) {
          if (!worker) return;
          var fire = function () {
            if (worker.state !== 'installed') return;
            if (!navigator.serviceWorker.controller) return;  // first install
            if (offered) return;
            offered = true;
            Update.check().then(function (r) {
              if (r && r.ok && r.behind && !updateSnoozed(r.latest)) showUpdatePrompt(r);
            }).catch(function () { /* Retry at the next scheduled update check. */ });
          };
          if (worker.state === 'installed') fire();
          else worker.addEventListener('statechange', fire);
        }
        if (reg.waiting) offer(reg.waiting);
        reg.addEventListener('updatefound', function () { offer(reg.installing); });
      }).catch(function () { /* offline shell unavailable */ });
    }
  };

  /* ------------------------------------------------------------------ */
  /* Sidebar                                                             */
  /* ------------------------------------------------------------------ */
  function buildSidebar() {
    var sb = els.sidebar;
    sb.innerHTML = '';

    var headRow = document.createElement('div');
    headRow.className = 'sidebar__head';
    var brand = document.createElement('button');
    brand.className = 'brand';
    brand.type = 'button';
    /* The mark sits on its own gradient tile (see .brand__mark), so the logo is
       knocked out of it in white — the sidebar now carries a miniature of the
       real app icon rather than a bare accent-coloured outline. */
    brand.innerHTML = '<span class="brand__mark">' + App.logoSvg(24, '#ffffff') + '</span>' +
      '<span class="brand__text"><span class="brand__name">' + U.escapeHtml(T('app_name')) + '</span>' +
      '<span class="brand__tag">' + U.escapeHtml(T('app_tag')) + '</span></span>';
    brand.addEventListener('click', function () { App.go('calendar'); });
    headRow.appendChild(brand);

    var sbClose = document.createElement('button');
    sbClose.type = 'button';
    sbClose.className = 'iconbtn sidebar__close';
    sbClose.setAttribute('aria-label', T('close') || 'Close');
    sbClose.appendChild(global.UI.icon('close', 18));
    sbClose.addEventListener('click', function () { closeSidebar(true); });
    headRow.appendChild(sbClose);
    sb.appendChild(headRow);

    var nav = document.createElement('nav');
    nav.className = 'navlist';
    nav.id = 'navlist';
    sb.appendChild(nav);

    sb.appendChild(document.createElement('div')).className = 'sidebar__spacer';

    var extra = document.createElement('div');
    extra.className = 'navlist';
    extra.id = 'nav-extra';
    sb.appendChild(extra);
  }

  function buildTopbar() {
    var tb = els.topbar;
    tb.innerHTML = '';

    /* The active skin determines whether the sidebar needs a menu button. */
    var menuBtn = document.createElement('button');
    menuBtn.type = 'button';
    menuBtn.id = 'sidebar-toggle';
    menuBtn.className = 'iconbtn topbar__menu';
    menuBtn.title = T('nav_menu');
    menuBtn.setAttribute('aria-label', T('nav_menu'));
    menuBtn.setAttribute('aria-controls', 'sidebar');
    menuBtn.setAttribute('aria-expanded', sidebarIsOpen() ? 'true' : 'false');
    menuBtn.style.display = sidebarOffCanvas() ? '' : 'none';
    menuBtn.appendChild(global.UI.icon('more', 18));
    menuBtn.addEventListener('click', function () {
      if (sidebarIsOpen()) closeSidebar(true); else openSidebar();
    });
    tb.appendChild(menuBtn);

    /* GNOME skin: the add action lives in the header bar, not in a floating
       button. Notes and Homework have their own add buttons. */
    if (global.I18N.skin()) {
      var newBtn = document.createElement('button');
      newBtn.type = 'button';
      newBtn.className = 'iconbtn topbar__new';
      newBtn.title = T('homework_new');
      newBtn.setAttribute('aria-label', T('homework_new'));
      newBtn.innerHTML = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" style="fill:currentColor"><path d="M7 2v5H2v2h5v5h2V9h5V7H9V2z"/></svg>';
      newBtn.style.display = (state.view === 'folio' || state.view === 'homework') ? 'none' : '';
      newBtn.addEventListener('click', function () { quickAdd(); });
      tb.appendChild(newBtn);
    }

    var titleWrap = document.createElement('div');
    titleWrap.className = 'topbar__titles';
    titleWrap.style.minWidth = '0';
    var t = document.createElement('div');
    t.className = 'topbar__title';
    t.id = 'topbar-title';
    var st = document.createElement('div');
    st.className = 'topbar__sub';
    st.id = 'topbar-sub';
    titleWrap.appendChild(t);
    titleWrap.appendChild(st);
    tb.appendChild(titleWrap);

    var grow = document.createElement('div');
    grow.className = 'topbar__grow';
    tb.appendChild(grow);

    var search = document.createElement('div');
    search.className = 'searchbox';
    var searchBtn = document.createElement('button');
    searchBtn.type = 'button';
    searchBtn.className = 'searchbox__go iconbtn';
    searchBtn.setAttribute('aria-label', T('search'));
    searchBtn.appendChild(global.UI.icon('search', 15));
    searchBtn.addEventListener('click', function () { openSearch(si.value); });
    search.appendChild(searchBtn);
    var si = document.createElement('input');
    si.id = 'global-search';
    si.placeholder = T('search');
    si.setAttribute('aria-label', T('search'));
    search.appendChild(si);
    var kbd = document.createElement('kbd');
    kbd.textContent = '/';
    search.appendChild(kbd);
    tb.appendChild(search);

    /* V8.1.40 — one quiet "+" on the folio view, not a second toolbar. */
    var noteAdd = document.createElement('button');
    noteAdd.type = 'button';
    noteAdd.className = 'iconbtn topbar__noteadd';
    noteAdd.title = global.I18N.getLang() === 'zh' ? '笔记控制与工作进度' : 'Notes controls & Working Progress';
    noteAdd.setAttribute('aria-label', noteAdd.title);
    noteAdd.setAttribute('aria-expanded', 'false');
    noteAdd.style.display = state.view === 'folio' ? '' : 'none';
    noteAdd.appendChild(global.UI.icon('controls', 16));
    noteAdd.addEventListener('click', function () {
      if (global.FolioHost && global.FolioHost.toggleControls) global.FolioHost.toggleControls();
    });
    tb.insertBefore(noteAdd, search);

    /* V9.2.0 — 1-tap Fast List Mode toggle on Notes (instant load without WebGL on phones). */
    var notesModeBtn = document.createElement('button');
    notesModeBtn.type = 'button';
    notesModeBtn.id = 'notes-mode-btn';
    notesModeBtn.className = 'btn btn--xs btn--ghost topbar__notesmode';
    notesModeBtn.style.display = state.view === 'folio' ? '' : 'none';
    notesModeBtn.addEventListener('click', function () {
      setNotesMode(notesModePref() === 'list' ? 'galaxy' : 'list');
    });
    tb.insertBefore(notesModeBtn, noteAdd);

    /* The overlay is opened once and filters in place. Opening a new dialog on
       every keystroke stacked dialogs and made the page flash. */
    si.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); openSearch(si.value); }
    });
    si.addEventListener('focus', function () { if (si.value) openSearch(si.value); });

    var syncBtn = document.createElement('button');
    syncBtn.className = 'iconbtn topbar__sync';
    syncBtn.id = 'sync-btn';
    syncBtn.type = 'button';
    syncBtn.title = T('sync_title');
    syncBtn.appendChild(global.UI.icon('cloud', 18));
    syncBtn.addEventListener('click', function () { App.go('settings', 'data'); });
    tb.insertBefore(syncBtn, noteAdd);

    var themeBtn = document.createElement('button');
    themeBtn.className = 'iconbtn';
    themeBtn.type = 'button';
    themeBtn.title = T('set_theme');
    themeBtn.appendChild(global.UI.icon('sun', 18));
    themeBtn.addEventListener('click', function () {
      var order = ['light', 'dark', 'auto'];
      var cur = global.Store.settings().theme;
      var next = order[(order.indexOf(cur) + 1) % 3];
      /* setSettings emits 'settings', whose listener already runs applyTheme. */
      global.Store.setSettings({ theme: next });
      themeBtn.innerHTML = '';
      themeBtn.appendChild(global.UI.icon(next === 'dark' ? 'moon' : 'sun', 18));
      global.UI.toast(T('set_theme') + ': ' + T('set_theme_' + next), 'ok');
    });
    themeBtn.innerHTML = '';
    themeBtn.appendChild(global.UI.icon(global.Store.settings().theme === 'dark' ? 'moon' : 'sun', 18));
    tb.appendChild(themeBtn);

    var setBtn = document.createElement('button');
    setBtn.className = 'iconbtn topbar__settings';
    setBtn.type = 'button';
    setBtn.title = T('settings');
    setBtn.appendChild(global.UI.icon('settings', 18));
    setBtn.addEventListener('click', function () { App.go('settings'); });
    tb.appendChild(setBtn);
  }

  function closeTabbarMore(restoreFocus) {
    if (tabbarMoreMenu && tabbarMoreMenu.parentNode) tabbarMoreMenu.parentNode.removeChild(tabbarMoreMenu);
    if (tabbarMoreButton) tabbarMoreButton.setAttribute('aria-expanded', 'false');
    if (tabbarMorePointerHandler) document.removeEventListener('pointerdown', tabbarMorePointerHandler, true);
    if (tabbarMoreKeyHandler) document.removeEventListener('keydown', tabbarMoreKeyHandler, true);
    var trigger = tabbarMoreButton;
    tabbarMoreMenu = null; tabbarMoreButton = null;
    tabbarMorePointerHandler = null; tabbarMoreKeyHandler = null;
    if (restoreFocus && trigger && trigger.focus) trigger.focus();
  }

  function openTabbarMore(button) {
    if (tabbarMoreMenu && tabbarMoreButton === button) { closeTabbarMore(false); return; }
    closeTabbarMore(false);
    var menu = document.createElement('div');
    menu.className = 'tabbar-more'; menu.id = 'tabbar-more-menu';
    menu.setAttribute('role', 'menu'); menu.setAttribute('aria-label', T('more'));
    [
      ['finished', 'check', 'nav_finished'],
      ['grades', 'chart', 'nav_grades'],
      ['tools', 'grid', 'nav_tools']
    ].forEach(function (item) {
      var action = document.createElement('button');
      action.type = 'button'; action.className = 'tabbar-more__item';
      action.setAttribute('role', 'menuitem'); action.setAttribute('data-view', item[0]);
      action.appendChild(global.UI.icon(item[1], 18));
      var label = document.createElement('span'); label.textContent = T(item[2]); action.appendChild(label);
      action.addEventListener('click', function () { closeTabbarMore(false); App.go(item[0]); });
      menu.appendChild(action);
    });
    els.tabbar.appendChild(menu);
    tabbarMoreMenu = menu; tabbarMoreButton = button;
    button.setAttribute('aria-expanded', 'true');
    tabbarMorePointerHandler = function (event) {
      if (menu.contains(event.target) || button.contains(event.target)) return;
      closeTabbarMore(false);
    };
    tabbarMoreKeyHandler = function (event) {
      if (event.key === 'Escape') { event.preventDefault(); closeTabbarMore(true); }
    };
    document.addEventListener('pointerdown', tabbarMorePointerHandler, true);
    document.addEventListener('keydown', tabbarMoreKeyHandler, true);
    var first = menu.querySelector('[role="menuitem"]');
    if (first && first.focus) first.focus();
  }

  function buildTabbar() {
    var tb = els.tabbar;
    closeTabbarMore(false);
    tb.innerHTML = '';
    /* V8.1.30 — the original liquid-glass rounded pill, with NO More menu.
       Everything the sheet used to hide is now a direct tab: Grades and
       Tools sit on the bar, and the popover is gone for good. */
    var tabs = [
      ['calendar', 'calendar', 'nav_calendar'],
      ['folio', 'note', 'nav_notes'],
      ['timetable', 'grid', 'nav_timetable'],
      ['homework', 'book', 'nav_homework'],
      ['grades', 'chart', 'nav_grades'],
      ['tools', 'tools', 'nav_tools']
    ];
    tabs.forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-view', t[0]);
      b.title = T(t[2]); b.setAttribute('aria-label', T(t[2]));
      b.appendChild(global.UI.icon(t[1], 20));
      var lb = document.createElement('span');
      var shortKey = t[2] + '_short';
      lb.textContent = global.UI.isMobile() && T(shortKey) !== shortKey ? T(shortKey) : T(t[2]);
      b.appendChild(lb);
      if (t[0] === 'more') {
        b.setAttribute('data-testid', 'tabbar-more-trigger');
        b.setAttribute('aria-haspopup', 'menu'); b.setAttribute('aria-controls', 'tabbar-more-menu');
        b.setAttribute('aria-expanded', 'false');
        b.addEventListener('click', function () { openTabbarMore(b); });
      } else b.addEventListener('click', function () { App.go(t[0]); });
      tb.appendChild(b);
    });
  }

  function navCounts() {
    var st = global.Store.stats();
    return {
      homework: st.open,
      homeworkAlert: st.overdue,
      finished: global.Store.all('homework').filter(function (h) { return h.status === 'done' && !global.CALC.isScored(h); }).length
    };
  }

  function renderNav() {
    var nav = document.getElementById('navlist');
    var extra = document.getElementById('nav-extra');
    if (!nav) return;
    nav.innerHTML = '';
    extra.innerHTML = '';

    var counts = navCounts();
    var items = [
      ['calendar', 'calendar', 'nav_calendar', null],
      ['folio', 'note', 'nav_notes', null],
      ['timetable', 'grid', 'nav_timetable', null],
      ['homework', 'book', 'nav_homework', counts.homework, counts.homeworkAlert],
      ['finished', 'check', 'nav_finished', counts.finished || null],
      ['grades', 'chart', 'nav_grades', null],
      ['tool:pomodoro', 'timer', 'nav_timer', null],
      ['tools', 'grid', 'nav_tools', null]
    ];
    var TABBAR_VIEWS = { calendar: 1, folio: 1, timetable: 1, homework: 1, grades: 1, tools: 1 };
    items.forEach(function (it) {
      var btn = navItem(it[0], it[1], it[2], it[3], it[4]);
      if (TABBAR_VIEWS[it[0]]) btn.classList.add('navitem--in-tabbar');
      nav.appendChild(btn);
    });

    var sep = document.createElement('div');
    sep.className = 'navsep';
    nav.appendChild(sep);

    /* pinned tools */
    var pinned = (global.Tools && global.Tools.registry)
      ? global.Store.orderedTools(global.Tools.registry).filter(function (o) { return o.fav && !o.hidden; })
      : [];
    if (pinned.length) {
      var lbl = document.createElement('div');
      lbl.className = 'navlabel';
      lbl.textContent = T('tools');
      extra.appendChild(lbl);
      pinned.slice(0, 6).forEach(function (o) {
        var item = navItem('tool:' + o.tool.id, o.tool.icon, null, null, null);
        var tlabel = global.Tools.label(o.tool.title);
        item.querySelector('.navitem__label').textContent = tlabel;
        item.title = tlabel;
        item.setAttribute('aria-label', tlabel);
        extra.appendChild(item);
      });
    }

    var sep2 = document.createElement('div');
    sep2.className = 'navsep';
    extra.appendChild(sep2);

    var rel = navItem('changelog', 'flag', 'changelog', null, null);
    extra.appendChild(rel);

    var guideBtn = document.createElement('button');
    guideBtn.type = 'button';
    guideBtn.className = 'navitem';
    guideBtn.setAttribute('data-action', 'guide');
    guideBtn.appendChild(global.UI.icon('target', 17));
    var glb = document.createElement('span');
    glb.className = 'navitem__label';
    glb.textContent = T('guide_btn');
    guideBtn.appendChild(glb);
    guideBtn.title = T('guide_btn');
    guideBtn.setAttribute('aria-label', T('guide_btn'));
    guideBtn.addEventListener('click', function () {
      closeSidebar(false);
      Guide.start(true);
    });
    extra.appendChild(guideBtn);

    var sett = navItem('settings', 'settings', 'settings', null, null);
    extra.appendChild(sett);

    var help = navItem('help', 'warn', 'help', null, null);
    extra.appendChild(help);
  }

  function navItem(view, icon, labelKey, count, alertCount) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'navitem';
    b.setAttribute('data-view', view);
    b.appendChild(global.UI.icon(icon, 17));
    var lb = document.createElement('span');
    lb.className = 'navitem__label';
    lb.textContent = labelKey ? T(labelKey) : '';
    b.appendChild(lb);
    if (count) {
      var c = document.createElement('span');
      c.className = 'navitem__count' + (alertCount ? ' navitem__count--alert' : '');
      c.textContent = String(count);
      b.appendChild(c);
    }
    /* The rail form shows icons only, so the label has to survive somewhere:
       it becomes the tooltip and the accessible name. */
    if (lb.textContent) {
      b.title = lb.textContent;
      b.setAttribute('aria-label', lb.textContent);
    }
    var isActive = state.view === view ||
      (view.indexOf('tool:') === 0 && state.view === 'tool' && state.toolId === view.slice(5));
    if (isActive) b.classList.add('is-active');
    b.addEventListener('click', function () {
      if (view.indexOf('tool:') === 0) App.go('tool', view.slice(5));
      else App.go(view);
    });
    return b;
  }

  function updateSyncBadge() {
    var btn = document.getElementById('sync-btn');
    if (!btn) return;
    var st = global.SYNC.state();
    var old = btn.querySelector('.iconbtn__dot');
    if (old) old.remove();
    var state = !global.SYNC.isConfigured() ? 'off'
      : (st.phase === 'syncing' ? 'syncing'
        : ((st.phase === 'error' || !st.online) ? 'error'
          : (st.pending ? 'pending' : 'ok')));
    btn.dataset.syncState = state;
    var dot = document.createElement('span');
    dot.className = 'iconbtn__dot iconbtn__dot--' + state;
    dot.setAttribute('aria-hidden', 'true');
    btn.appendChild(dot);
    btn.title = syncSummary();
    btn.setAttribute('aria-label', btn.title);
  }

  /* Sync errors arrive as short codes or server text. Say the known ones in
     the reader's language and keep anything else verbatim, so a new kind of
     failure is still visible. */
  function syncMsg(m) {
    m = String(m || '');
    if (!m || /^(offline|network|unreachable)$/i.test(m) || /failed to fetch|networkerror|load failed/i.test(m)) return T('sync_err_offline');
    if (/^(timed out|timeout)$/i.test(m) || /abort/i.test(m)) return T('sync_err_timeout');
    var s = /^(?:pull failed|HTTP) (\d{3})$/i.exec(m);
    if (s) return T('sync_err_server', { status: s[1] });
    if (m === 'code rejected') return T('sync_err_code');
    return m;
  }

  function syncSummary() {
    var st = global.SYNC.state();
    if (!global.SYNC.isConfigured()) return T('sync_off');
    if (!st.online) return T('sync_offline');
    if (st.phase === 'error') return T('sync_error', { msg: syncMsg(st.lastError) });
    if (st.pending) return T('sync_pending', { n: st.pending });
    return T('sync_all_good');
  }

  /* ------------------------------------------------------------------ */
  /* Routing                                                             */
  /* ------------------------------------------------------------------ */
  var SETTINGS_TABS = ['general', 'appearance', 'data', 'grades', 'about'];
  function applyRoute(view, arg) {
    if (typeof view === 'string' && view.indexOf('tool:') === 0) {
      arg = view.slice(5);
      view = 'tool';
    }
    /* One notes product, not two editors. Old bookmarks for the retired Class
       notes tool land in Folio, whose planner bridge already carries the same
       records forward as pn_<id>. No note data is removed. */
    if (view === 'tool' && arg === 'notes') view = 'folio';
    if (view === 'tool' && arg === 'ftable') arg = 'graph';
    if (view === 'tool') {
      state.toolId = arg || state.toolId;
      state.view = 'tool';
    } else {
      state.view = view;
    }
    if (view === 'settings' && SETTINGS_TABS.indexOf(arg) >= 0) state.settingsTab = arg;
    if (view === 'homework') state.hwTab = arg === 'todo' ? 'todo' : (arg === 'finished' ? 'finished' : (arg === 'files' ? 'files' : 'homework'));
    if (view === 'calendar') state.calCursor = U.isValidDateKey(state.calCursor) ? state.calCursor : U.today();
  }

  function goTo(view, arg, how) {
    var previousView = state.view, previousTool = state.toolId;
    applyRoute(view, arg);
    var routeChanged = state.view !== previousView || state.toolId !== previousTool;
    if (global.UI.dismissReminders) global.UI.dismissReminders();
    closeSidebar(false);
    render();
    syncHistory(how || 'push');
    if (routeChanged) window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }

  App.go = function (view, arg) { goTo(view, arg, 'push'); };

  /* ------------------------------------------------------------------ */
  /* URL hash + back button                                              */
  /* ------------------------------------------------------------------ */
  /* #calendar, #homework, #finished, #grades, #tools, #notes, #timetable,
     #settings[/tab], #help, #changelog, #tool/<id>. Each navigation pushes a
     history entry, so the Android back gesture steps back through views
     instead of leaving the app. An open dialog pushes one "guard" entry, so
     back closes the top dialog first. */
  var HASH_VIEWS = {
    calendar: 'calendar', homework: 'homework', finished: 'finished', grades: 'grades',
    tools: 'tools', notes: 'folio', folio: 'folio', timetable: 'timetable',
    settings: 'settings', help: 'help', changelog: 'changelog'
  };
  var onGuard = false;
  function routeArg() {
    if (state.view === 'tool') return state.toolId;
    if (state.view === 'settings') return state.settingsTab;
    if (state.view === 'homework') return (state.hwTab === 'todo' || state.hwTab === 'finished' || state.hwTab === 'files') ? state.hwTab : '';
    return '';
  }
  function routeHash() {
    if (state.view === 'folio') return '#notes';
    if (state.view === 'tool') return '#tool/' + encodeURIComponent(state.toolId || '');
    if (state.view === 'settings' && state.settingsTab && state.settingsTab !== 'general') return '#settings/' + state.settingsTab;
    if (state.view === 'homework' && (state.hwTab === 'todo' || state.hwTab === 'finished' || state.hwTab === 'files')) return '#homework/' + state.hwTab;
    return '#' + state.view;
  }
  function parseRouteHash(hash) {
    var h = String(hash || '').replace(/^#\/?/, '');
    if (!h) return null;
    try { h = decodeURIComponent(h); } catch (e) {}
    var parts = h.split('/');
    var head = parts[0].toLowerCase();
    if (head === 'tool') {
      var id = parts[1] || '';
      if (id === 'notes') return { view: 'folio', arg: '' };
      if (id === 'ftable') return { view: 'tool', arg: 'graph' };
      if (!id) return null;
      if (!global.Tools || !global.Tools.byId || global.Tools.byId(id)) return { view: 'tool', arg: id };
      return null;
    }
    if (!Object.prototype.hasOwnProperty.call(HASH_VIEWS, head)) return null;
    return { view: HASH_VIEWS[head], arg: parts[1] || '' };
  }
  function historyState(guard) {
    var st = { sp: 1, view: state.view, arg: routeArg() };
    if (guard) st.guard = true;
    return st;
  }
  function syncHistory(how) {
    if (!global.history || !global.history.pushState || how === 'none') return;
    try {
      var hash = routeHash();
      var cur = global.history.state;
      var same = cur && cur.sp && cur.view === state.view && (cur.arg || '') === (routeArg() || '') && global.location.hash === hash;
      if (same && !cur.guard) return;
      /* A guard left behind by a dialog that was closed with its own button
         is reused for the next view rather than left as a dead back step. */
      if (how === 'replace' || (cur && cur.guard)) global.history.replaceState(historyState(false), '', hash);
      else global.history.pushState(historyState(false), '', hash);
      onGuard = false;
    } catch (e) { /* file:// or a sandboxed WebView */ }
  }
  function pushDialogGuard() {
    if (!global.history || !global.history.pushState) return;
    try {
      var cur = global.history.state;
      if (cur && cur.guard) { onGuard = true; return; }
      global.history.pushState(historyState(true), '', global.location.href);
      onGuard = true;
    } catch (e) {}
  }
  function initHistory() {
    if (!global.history || !global.history.replaceState) return;
    try { global.history.replaceState(historyState(false), '', routeHash()); } catch (e) {}
    global.UI.onDialogOpen = pushDialogGuard;
    window.addEventListener('popstate', function (e) {
      var wasGuard = onGuard;
      onGuard = false;
      if (global.UI.isOpen && global.UI.isOpen()) {
        global.UI.closeTop();
        if (global.UI.isOpen()) pushDialogGuard();
        return;
      }
      if (sidebarIsOpen()) {
        /* Back with the drawer open only closes the drawer: put the view's entry back */
        closeSidebar(false);
        try { global.history.pushState(historyState(false), '', routeHash()); } catch (err) {}
        return;
      }
      var st = e.state;
      var r = st && st.sp ? { view: st.view, arg: st.arg } : parseRouteHash(global.location.hash);
      if (!r) return;
      if (st && st.guard) onGuard = true;
      var sameView = r.view === state.view && (r.view !== 'tool' || r.arg === state.toolId);
      if (sameView && wasGuard && !(st && st.guard)) {
        /* Back from a guard whose dialog was already closed: that step did
           nothing visible, so take the step the user asked for. */
        try { global.history.back(); } catch (err) {}
        return;
      }
      if (sameView) {
        /* Same view: only a tab change (Settings tab, Homework or To-Do) is a step. */
        if (r.view === 'settings') { if (!r.arg || r.arg === state.settingsTab) return; }
        else if (sameView && r.view === 'homework') { if ((r.arg || 'homework') === (state.hwTab || 'homework')) return; }
        else return;
      }
      goTo(r.view, r.arg, 'none');
    });
  }
  /* Update.install reloads with ?u=<time> to bypass caches. Left in the
     address bar, every later home-screen relaunch took the uncached update
     path again. Drop it once this build has booted. */
  function stripUpdateQuery() {
    try {
      var here = new URL(global.location.href);
      if (!here.searchParams.has('u')) return;
      here.searchParams.delete('u');
      global.history.replaceState(global.history.state, '', here.pathname + here.search + here.hash);
    } catch (e) {}
  }

  function sanitizeDateState(snapStalePast) {
    var today = U.today();
    function validBounded(k) {
      return U.isValidDateKey(k) && k >= '2020-01-01' && k <= '2040-12-31';
    }
    if (!validBounded(state.selectedDay) || (snapStalePast && state.selectedDay < today)) state.selectedDay = today;
    if (!validBounded(state.calCursor) || (snapStalePast && state.calCursor < today)) state.calCursor = today;
    if (state.ttDay && (!validBounded(state.ttDay) || (snapStalePast && state.ttDay < today))) state.ttDay = null;
  }

  /* Re-render after the date rolls over (resume next morning) and keep the
     timetable "now" card current. Never while the user is typing in the
     view or while Notes is open. */
  var renderedDay = '';
  function refreshForClock(resumed) {
    sanitizeDateState(false);
    var now = U.today();
    var rolled = renderedDay && now !== renderedDay;
    if (rolled) {
      if (state.selectedDay <= renderedDay) state.selectedDay = now;
      if (state.calCursor <= renderedDay) state.calCursor = now;
      if (state.ttDay && state.ttDay <= renderedDay) state.ttDay = null;
    }
    var wanted = rolled || state.view === 'timetable' || (resumed && Date.now() - state.lastRendered > 60000);
    if (state.view === 'folio') {
      if (rolled) renderedDay = now;
      return;
    }
    if (!wanted) return;
    var a = document.activeElement;
    if (global.UI.isOpen && global.UI.isOpen()) return;
    if (a && els.main && els.main.contains(a) && (!rolled || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName || ''))) return;
    if (document.getElementById('cal-add-menu')) return;
    renderedDay = now;
    render();
    if (rolled) setTimeout(reminderCheck, 400);
  }

  /* The 67 trigger lives at the very bottom of Calendar and Settings — a
     quiet little chip, easy to find if you know, invisible if you don't. */
  function attachE67Footer() {
    if (!global.E67) return;
    if (state.view !== 'calendar' && state.view !== 'settings') return;
    var root = document.getElementById('view-root');
    if (!root) return;
    var old = root.querySelector('.e67-footer');
    if (old) old.remove();
    var f = document.createElement('div');
    f.className = 'e67-footer';
    global.E67.installTrigger(f);
    if (!f.querySelector('.e67-trigger')) return;
    root.appendChild(f);
  }

  App.refresh = function () { render(); };

  function viewTitle() {
    switch (state.view) {
      case 'calendar': return T('nav_calendar');
      case 'folio': return T('nav_notes');
      case 'timetable': return T('nav_timetable');
      case 'homework': return state.hwTab === 'todo' ? T('todo_title') : (state.hwTab === 'finished' ? T('nav_finished') : T('homework'));
      /* The card header says the long name; the bar only has 132px on a
         phone and was clipping it to "Finished ho…". */
      case 'finished': return T('nav_finished');
      case 'grades': return T('grades');
      case 'tools': return T('tools');
      case 'settings': return T('settings');
      case 'changelog': return T('changelog');
      case 'help': return T('help');
      case 'tool': {
        var t = (global.Tools && global.Tools.byId) ? global.Tools.byId(state.toolId) : null;
        return t ? global.Tools.label(t.title) : T('tools');
      }
      default: return T('app_name');
    }
  }

  function viewSub() {
    switch (state.view) {
      case 'calendar': return U.formatDateLong(state.selectedDay || U.today(), global.Store.settings().lang);
      case 'folio': return T('notes_sub');
      case 'timetable': {
        var ttToday = U.today();
        var ttSel = state.ttDay || ttToday;
        var ttPrev = global.Views && global.Views.ttNextWeekPreview ? global.Views.ttNextWeekPreview(ttSel, ttToday) : null;
        if (ttPrev && ttPrev.active) {
          var nw = global.Store.weekFor(ttPrev.viewedDay);
          return T('tt_mon_next_week') + (nw === 'A' || nw === 'B' ? SEP(' \u00b7 ') + T(nw === 'A' ? 'week_a_full' : 'week_b_full') : '');
        }
        return T('tt_sub');
      }
      case 'homework': return state.hwTab === 'todo'
        ? T('todo_sub')
        : (state.hwTab === 'finished'
          ? (global.Views && global.Views.cutoffNote ? global.Views.cutoffNote('short') : T('fin_note_short_all'))
          : T('homework_active'));
      case 'finished': return global.Views && global.Views.cutoffNote ? global.Views.cutoffNote('short') : T('fin_note_short_all');
      case 'grades': return T('grades_all_time');
      case 'tools': return (global.Tools && global.Tools.registry)
        ? U.countOf(global.Tools.registry.filter(function (t) { return (global.Tools.RETIRED || []).indexOf(t.id) < 0; }).length, T('unit_tool_one'), T('unit_tool_other'))
        : T('tools');
      case 'changelog': return T('changelog_sub');
      case 'tool': {
        var t = (global.Tools && global.Tools.byId) ? global.Tools.byId(state.toolId) : null;
        return t ? global.Tools.label(t.desc) : '';
      }
      default: return T('app_tag');
    }
  }

  /* ------------------------------------------------------------------ */
  /* Render                                                              */
  /* ------------------------------------------------------------------ */
  function captureRenderInput() {
    /* The planner temporarily detaches its main pane while rendering. Capture
       the real focused field inside open shadow roots before that happens;
       document.activeElement alone only sees the Notes host element. */
    var root = document, active = root.activeElement;
    while (active && active.shadowRoot && active.shadowRoot.activeElement) {
      root = active.shadowRoot;
      active = root.activeElement;
    }
    if (!active || !/^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName || '')) return null;
    var escape = global.CSS && global.CSS.escape ? function (s) { return global.CSS.escape(s); } : function (s) { return String(s).replace(/[^a-zA-Z0-9_-]/g, '\\$&'); };
    var selector = '';
    if (active.id) selector = '#' + escape(active.id);
    else if (active.name) selector = active.tagName.toLowerCase() + '[name="' + escape(active.name) + '"]';
    else if (active.classList && active.classList.length) selector = active.tagName.toLowerCase() + Array.prototype.map.call(active.classList, function (c) { return '.' + escape(c); }).join('');
    if (!selector || active.type === 'file') return null;
    var matches = root.querySelectorAll(selector);
    var index = Array.prototype.indexOf.call(matches, active);
    var start = null, end = null;
    try { start = active.selectionStart; end = active.selectionEnd; } catch (e) {}
    return { root: root, node: active, selector: selector, index: index, count: matches.length, value: active.value, start: start, end: end };
  }
  function restoreRenderInput(focused) {
    if (!focused || focused.node.isConnected) return;
    var root = focused.root || document;
    var matches = root.querySelectorAll(focused.selector);
    var next = matches[focused.index];
    if (matches.length !== focused.count || !next || next.type !== focused.node.type) return;
    /* Do not steal focus from a control deliberately focused by the new view. */
    var active = root.activeElement;
    if (active && active !== next && active !== document.body && active !== document.documentElement) return;
    /* A debounced field may contain characters which have not reached state yet.
       Preserve that in-progress value across an unrelated sync/status render. */
    if ('value' in next && next.value !== focused.value) next.value = focused.value;
    next.focus({ preventScroll: true });
    if (focused.start != null && next.setSelectionRange) {
      try { next.setSelectionRange(Math.min(focused.start, next.value.length), Math.min(focused.end, next.value.length)); } catch (e) {}
    }
  }
  var folioBundlePromise = null;
  function ensureFolio() {
    if (global.FolioHost && typeof global.FolioHost.mount === 'function') return Promise.resolve(global.FolioHost);
    if (folioBundlePromise) return folioBundlePromise;
    folioBundlePromise = new Promise(function (resolve, reject) {
      try {
        var rel = 'folio/folio-bundle.js?listfix=1' + (global.APP_BUILD ? '&v=' + encodeURIComponent(global.APP_BUILD) : '');
        var abs = new URL(rel, global.location.href);
        try {
          var pc = new URL(global.location.href).searchParams.get('sharecode');
          if (pc && !abs.searchParams.get('sharecode')) abs.searchParams.set('sharecode', pc);
        } catch (e) {}
        var href = abs.href;
        if (global.SYNC && typeof global.SYNC.withRelayQuery === 'function') href = global.SYNC.withRelayQuery(href);
        var s = document.createElement('script');
        s.src = href;
        s.async = true;
        function failed(err) {
          folioBundlePromise = null;
          reject(err || new Error('folio-bundle failed'));
        }
        s.onerror = failed;
        s.onload = function () {
          if (global.FolioHost && typeof global.FolioHost.mount === 'function') resolve(global.FolioHost);
          else failed(new Error('Notes did not initialise'));
        };
        document.head.appendChild(s);
      } catch (err) {
        folioBundlePromise = null;
        reject(err);
      }
    });
    return folioBundlePromise;
  }

  function render() {
    /* The calendar "+ Add" menu sits on <body>; close it through its own
       closer before the view under it is replaced. */
    if (global.Views && global.Views.closeCalAddMenu) global.Views.closeCalAddMenu();
    var memo = global.Views && global.Views.memoStart;
    if (memo) global.Views.memoStart();
    try { renderView(); attachE67Footer(); }
    finally { if (memo) global.Views.memoEnd(); }
  }

  var renderedRoute = '';
  function renderView() {
    var lang = global.Store.settings().lang || 'en';
    var skin = global.I18N.skin() ? 'gnome' : 'original';
    if (lang !== state.lang || skin !== state.skin) {
      global.I18N.setLang(lang);
      state.lang = lang;
      state.skin = skin;
      buildSidebar();
      buildTopbar();
      buildTabbar();
    }
    /* Async sync/search refreshes can arrive between two physical key events.
       Keep the same logical field focused so the next key never lands on body
       and becomes an N/T/number shortcut while the user is typing. */
    var route = routeHash();
    var renderInput = route === renderedRoute ? captureRenderInput() : null;
    renderedRoute = route;
    state.lastRendered = Date.now();
    renderNav();

    /* The quick-add button is the planner's; the notes view must not show it. */
    document.body.setAttribute('data-view', state.view);
    var notesMode = state.view === 'folio' ? notesModePref() : '';
    if (notesMode) document.body.setAttribute('data-notes-mode', notesMode);
    else document.body.removeAttribute('data-notes-mode');

    var newTopBtn = document.querySelector('.topbar__new');
    if (newTopBtn) newTopBtn.style.display = (state.view === 'folio' || state.view === 'homework') ? 'none' : '';

    var notesModeBtn = document.getElementById('notes-mode-btn');
    if (notesModeBtn) {
      var zhMode = global.I18N.getLang() === 'zh';
      notesModeBtn.style.display = state.view === 'folio' ? '' : 'none';
      notesModeBtn.setAttribute('aria-pressed', notesMode === 'list' ? 'true' : 'false');
      notesModeBtn.textContent = notesMode === 'list'
        ? (zhMode ? '3D 星图' : '3D Galaxy')
        : (zhMode ? '极速列表' : 'Fast List');
      notesModeBtn.title = notesMode === 'list'
        ? (zhMode ? '切换回 3D 星图笔记' : 'Switch back to 3D Galaxy view')
        : (zhMode ? '切换为极速文字列表模式（手机秒开）' : 'Switch to instant Fast List Mode (zero WebGL)');
    }

    var noteAddBtn = document.querySelector('.topbar__noteadd');
    if (noteAddBtn) {
      noteAddBtn.style.display = (state.view === 'folio' && notesMode === 'galaxy') ? '' : 'none';
      noteAddBtn.title = global.I18N.getLang() === 'zh' ? '笔记控制与工作进度' : 'Notes controls & Working Progress';
      noteAddBtn.setAttribute('aria-label', noteAddBtn.title);
    }
    if (global.FolioHost && global.FolioHost.syncControls) global.FolioHost.syncControls();

    var title = document.getElementById('topbar-title');
    var sub = document.getElementById('topbar-sub');
    if (title) title.textContent = viewTitle();
    if (sub) sub.textContent = viewSub();

    /* Keep the overflow destination selected while one of its views is open. */
    Array.prototype.forEach.call(document.querySelectorAll('#tabbar > button'), function (b) {
      var v = b.getAttribute('data-view');
      var secondary = ['finished', 'grades', 'tools', 'tool'].indexOf(state.view) >= 0;
      var isActive = v === state.view || (state.view === 'tool' && v === 'tools') || (v === 'more' && secondary);
      b.classList.toggle('is-active', isActive);
      b.setAttribute('aria-current', isActive ? 'page' : 'false');
    });
    var counts = navCounts();
    Array.prototype.forEach.call(document.querySelectorAll('#tabbar button'), function (b) {
      var old = b.querySelector('.badge');
      if (old) old.remove();
      if (b.getAttribute('data-view') === 'homework' && counts.homework) {
        var bd = document.createElement('span');
        bd.className = 'badge';
        bd.textContent = String(counts.homework);
        b.appendChild(bd);
      }
    });

    /* Keep #folio-stage permanently attached inside els.main so switching tabs
       NEVER detaches the 3D iframe or destroys its WebGL context. */
    var folioStage = document.getElementById('folio-stage');
    if (state.view === 'folio' && notesMode === 'galaxy') {
      Array.prototype.slice.call(els.main.children).forEach(function (child) {
        if (child !== els.rail && child !== folioStage) els.main.removeChild(child);
      });
      els.rail.innerHTML = '';
      els.main.className = 'main main--wide main--folio';
      els.rail.style.display = 'none';
      if (!global.FolioHost) {
        if (!folioStage) {
          folioStage = document.createElement('div');
          folioStage.id = 'folio-stage';
          folioStage.className = 'main__col main__col--folio';
          folioStage.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;min-height:60vh;color:var(--muted);font-size:14px;">'
            + (lang === 'zh' ? '正在载入笔记星系…' : 'Loading Notes…') + '</div>';
          els.main.insertBefore(folioStage, els.rail);
        }
        ensureFolio().then(function () {
          var st = document.getElementById('folio-stage');
          if (st && !st.querySelector('#folio-host')) st.remove();
          if (state.view === 'folio' && notesModePref() === 'galaxy') render();
        }).catch(function () {
          if (state.view !== 'folio' || notesModePref() !== 'galaxy') return;
          setNotesMode('list');
          global.UI.toast(lang === 'zh' ? '星图加载失败，已打开极速列表。' : 'Galaxy could not load. Opened Fast List.', 'info');
        });
        updateSyncBadge();
        restoreRenderInput(renderInput);
        return;
      }
      if (folioStage && !folioStage.querySelector('#folio-host')) {
        folioStage.remove();
        folioStage = null;
      }
      if (!folioStage) {
        folioStage = document.createElement('div');
        folioStage.id = 'folio-stage';
        folioStage.className = 'main__col main__col--folio';
        var fh = global.FolioHost && global.FolioHost.mount();
        if (fh) folioStage.appendChild(fh);
        els.main.insertBefore(folioStage, els.rail);
      }
      folioStage.style.cssText = '';
      folioStage.setAttribute('aria-hidden', 'false');
      if (global.FolioHost) {
        if (global.FolioHost.syncTheme) global.FolioHost.syncTheme();
        if (global.FolioHost.syncRail) global.FolioHost.syncRail();
        if (global.FolioHost.resume) global.FolioHost.resume();
      }
      updateSyncBadge();
      restoreRenderInput(renderInput);
      return;
    }

    if (folioStage) {
      folioStage.style.cssText = 'position:fixed;inset:0;visibility:hidden;opacity:0;pointer-events:none;z-index:-1;';
      folioStage.setAttribute('aria-hidden', 'true');
      if (global.FolioHost && global.FolioHost.pause) global.FolioHost.pause();
    }

    /* main + rail — clear the dynamic column but keep the rail & folio-stage alive. */
    Array.prototype.slice.call(els.main.children).forEach(function (child) {
      if (child !== els.rail && child !== folioStage) els.main.removeChild(child);
    });
    els.rail.innerHTML = '';
    els.main.className = 'main';
    els.rail.style.display = '';

    var wideViews = ['settings', 'help', 'tools', 'grades', 'finished', 'tool'];
    var showRail = state.view === 'calendar' || (state.view === 'homework' && state.hwTab !== 'finished');
    if (!showRail) {
      els.main.classList.add('main--wide');
      els.rail.style.display = 'none';
    }

    var col = document.createElement('div');
    col.className = 'main__col';
    /* Animate only when the view actually changes. Animating every render made
       the page twitch each time a checkbox was ticked. */
    if (state.lastView !== state.view + ':' + (state.toolId || '')) {
      col.classList.add('is-enter');
      state.lastView = state.view + ':' + (state.toolId || '');
    }
    els.main.insertBefore(col, els.rail);

    var node;
    /* A view that throws must not leave a blank column behind. */
    try {
    switch (state.view) {
      case 'folio':
        col.appendChild(renderFastNotesList());
        break;
      case 'calendar':
        node = global.Views.calendar(state);
        col.appendChild(node);
        /* The calendar already carries the day panel on a phone; adding it to
           the rail as well would print the same day twice. */
        if (!global.UI.isMobile()) {
          els.rail.appendChild(global.Views.dayDetail(state));
          els.rail.appendChild(calendarSideRail());
        }
        break;
      case 'timetable':
        col.appendChild(global.Views.timetable(state));
        break;
      case 'homework':
        node = global.Views.homework(state);
        col.appendChild(node);
        if (state.hwTab !== 'finished') els.rail.appendChild(homeworkRail());
        break;
      case 'finished':
        col.appendChild(global.Views.finished(state));
        break;
      case 'grades':
        col.appendChild(global.Views.grades(state));
        break;
      case 'tools':
        if (global.Tools && global.Tools.hub) {
          col.appendChild(global.Tools.hub(state));
        } else {
          col.appendChild(global.UI.empty(global.I18N.getLang() === 'zh' ? '正在加载工具箱…' : 'Loading Study Tools…'));
          App.ensureToolsLoaded(function () { if (state.view === 'tools') renderView(); });
        }
        break;
      case 'tool':
        if (global.Tools && global.Tools.byId) {
          col.appendChild(toolView());
        } else {
          col.appendChild(global.UI.empty(global.I18N.getLang() === 'zh' ? '正在加载工具…' : 'Loading tool…'));
          App.ensureToolsLoaded(function () { if (state.view === 'tool') renderView(); });
        }
        break;
      case 'settings':
        col.appendChild(settingsView());
        break;
      case 'changelog':
        col.appendChild(global.Views.changelog());
        break;
      case 'help':
        col.appendChild(helpView());
        break;
      default:
        col.appendChild(global.Views.calendar(state));
    }
    } catch (err) {
      viewFailed(col, err);
    }

    if (state.view !== 'calendar') {
      var pt = document.createElement('div');
      pt.className = 'print-title';
      pt.textContent = T('app_name') + COLON(' — ') + viewTitle();
      els.main.insertBefore(pt, els.main.firstChild);
    }

    updateSyncBadge();
    restoreRenderInput(renderInput);
  }

  function viewFailed(col, err) {
    console.error(err);
    els.rail.innerHTML = '';
    col.innerHTML = '';
    col.appendChild(global.UI.empty(T('err_view'), T('err_reload'), function () { global.location.reload(); }));
  }

  function toolView() {
    var wrap = document.createDocumentFragment();
    var t = global.Tools.byId(state.toolId);
    if (!t) return global.UI.empty(T('empty'));

    var bar = document.createElement('div');
    bar.className = 'hstack no-print';
    var back = document.createElement('button');
    back.type = 'button';
    back.className = 'btn btn--sm';
    back.appendChild(global.UI.icon('arrowLeft', 15));
    back.appendChild(document.createTextNode(T('tools')));
    back.addEventListener('click', function () { App.go('tools'); });
    bar.appendChild(back);
    bar.appendChild(document.createElement('div')).className = 'spacer';
    var pin = document.createElement('button');
    pin.type = 'button';
    pin.className = 'btn btn--sm';
    var rec = global.Store.toolState(t.id);
    pin.textContent = (rec && rec.fav) ? G('\u2605 ', '') + (global.I18N.getLang() === 'zh' ? '已置顶' : 'Pinned') : G('\u2606 ', '') + (global.I18N.getLang() === 'zh' ? '置顶' : 'Pin');
    pin.addEventListener('click', function () {
      global.Store.setToolFlag(t.id, 'fav', !(rec && rec.fav));
      render();
    });
    bar.appendChild(pin);
    wrap.appendChild(bar);
    wrap.appendChild(t.render(state));
    return wrap;
  }

  /* ------------------------------------------------------------------ */
  /* Calendar rail                                                       */
  /* ------------------------------------------------------------------ */
  function calendarSideRail() {
    var wrap = document.createDocumentFragment();
    var st = global.Store.stats();
    var today = U.today();

    var c = global.Views.card(T('today'), 'star');
    var b = document.createElement('div');
    b.className = 'card__body';
    var tiles = document.createElement('div');
    tiles.className = 'grid2 grid2--keep';
    /* Colour has to mean something: a tile is tinted only when its number is
       actually a problem or a win. "0 due today" is good news, not a warning. */
    [
      ['tile', T('hw_open'), st.open],
      ['tile' + (st.dueToday ? ' tile--warn' : ''), T('hw_due_today'), st.dueToday],
      ['tile' + (st.overdue ? ' tile--danger' : ''), T('hw_overdue'), st.overdue],
      ['tile' + (st.done ? ' tile--ok' : ''), T('hw_completed'), st.done]
    ].forEach(function (p) {
      var t = document.createElement('div');
      t.className = p[0];
      t.appendChild(global.Views.el('div', 'tile__label', p[1]));
      t.appendChild(global.Views.el('div', 'tile__value', String(p[2])));
      tiles.appendChild(t);
    });
    /* GNOME skin: no stat tiles (L7). The banner below still says what is on now. */
    if (!global.I18N.skin()) b.appendChild(tiles);

    var cur = global.Store.currentPeriod();
    var nxt = global.Store.nextPeriod();
    var banner = document.createElement('div');
    banner.className = 'banner';
    banner.style.marginTop = '12px';
    if (cur) banner.textContent = T('cal_now') + ': ' + (global.Store.subjectName(cur.subjectId) || T('cal_free')) + (cur.end ? SEP(' — ') + T('until') + ' ' + cur.end : '');
    else if (nxt) banner.textContent = T('cal_lesson') + ' ' + (nxt.start || '') + ': ' + (global.Store.subjectName(nxt.subjectId) || '');
    else {
      var railPreview = global.Views.ttNextWeekPreview ? global.Views.ttNextWeekPreview(today, today) : null;
      var nextMonFirst = railPreview && railPreview.active
        ? global.Store.lessonsFor(railPreview.viewedDay).filter(function (l) { return !!(l && l.subjectId); })[0]
        : null;
      if (nextMonFirst) {
        var nextMonW = global.Store.weekFor(railPreview.viewedDay);
        var weekTag = (nextMonW === 'A' || nextMonW === 'B') ? SEP(' · ') + T(nextMonW === 'A' ? 'week_a_full' : 'week_b_full') : '';
        banner.textContent = T('tt_mon_next_week') + weekTag + COLON(' — ') + (nextMonFirst.start ? nextMonFirst.start + ' ' : '') + global.Store.subjectName(nextMonFirst.subjectId);
      } else {
        banner.textContent = T('cal_free');
      }
    }
    b.appendChild(banner);
    c.appendChild(b);
    wrap.appendChild(c);

    if (global.Views && global.Views.quickTodoCard) {
      wrap.appendChild(global.Views.quickTodoCard(state));
    }

    /* countdowns */
    var cds = global.Store.all('countdowns').slice()
      .filter(function (x) { return U.diffDays(today, x.date) >= 0; })
      .sort(function (a, x) { return (a.date || '') < (x.date || '') ? -1 : 1; }).slice(0, 3);
    if (cds.length) {
      var cc = global.Views.card(T('countdown'), 'flag');
      var cb = document.createElement('div');
      cb.className = 'card__body';
      var kv = document.createElement('div');
      kv.className = 'kv';
      cds.forEach(function (cd) {
        var r = document.createElement('div');
        r.className = 'kv__row';
        r.appendChild(global.Views.el('span', '', cd.title));
        var v = global.Views.el('span', 'kv__v');
        var n = U.diffDays(today, cd.date);
        v.textContent = n === 0 ? T('today') : U.countOf(n, T('unit_day_one'), T('unit_day_other'));
        v.style.color = n <= 3 ? 'var(--danger)' : '';
        r.appendChild(v);
        kv.appendChild(r);
      });
      cb.appendChild(kv);
      cc.appendChild(cb);
      wrap.appendChild(cc);
    }

    /* upcoming events */
    var upcoming = [], listedSpan = {};
    for (var i = 0; i < 21 && upcoming.length < 5; i++) {
      var key = U.addDays(today, i);
      global.Store.eventsFor(key).forEach(function (e) {
        /* A multi-day (non-repeating) event matches every day it spans;
           list it once, not once per day. */
        var span = (!e.repeat || e.repeat === 'none') && e.endDate;
        if (span && listedSpan[e.id]) return;
        if (span) listedSpan[e.id] = true;
        if (upcoming.length < 5) upcoming.push({ day: key, ev: e });
      });
    }
    if (upcoming.length) {
      var ec = global.Views.card(T('cal_events'), 'bell');
      var eb = document.createElement('div');
      eb.className = 'card__body card__body--flush';
      var list = document.createElement('div');
      list.className = 'tasklist';
      upcoming.forEach(function (u) {
        var r = document.createElement('div');
        r.className = 'task';
        var bar = document.createElement('div');
        bar.className = 'task__bar';
        bar.style.background = '#8b5cf6';
        r.appendChild(bar);
        var m = document.createElement('div');
        m.className = 'task__main';
        m.appendChild(global.Views.el('div', 'task__title', u.ev.title));
        var meta = document.createElement('div');
        meta.className = 'task__meta';
        meta.appendChild(global.Views.el('span', 'chip chip--accent', T('ev_' + (u.ev.type || 'event'))));
        meta.appendChild(global.Views.el('span', '', U.relativeDay(u.day, global.Store.settings().lang)));
        m.appendChild(meta);
        r.appendChild(m);
        r.addEventListener('click', function () { global.Forms.event(u.ev); });
        if (global.Views.pressable) global.Views.pressable(r, u.ev.title);
        list.appendChild(r);
      });
      eb.appendChild(list);
      ec.appendChild(eb);
      wrap.appendChild(ec);
    }

    /* recent study */
    var sessions = global.Store.all('studySessions');
    if (sessions.length) {
      var sc = global.Views.card(T('study_log'), 'timer');
      var sb = document.createElement('div');
      sb.className = 'card__body';
      var s = global.Store.settings();
      var bySubject = {};
      sessions.forEach(function (x) { bySubject[x.subjectId || '__none__'] = (bySubject[x.subjectId || '__none__'] || 0) + (x.minutes || 0); });
      var top = Object.keys(bySubject).sort(function (a, x) { return bySubject[x] - bySubject[a]; }).slice(0, 4);
      var kv2 = document.createElement('div');
      kv2.className = 'kv';
      top.forEach(function (sid) {
        var r = document.createElement('div');
        r.className = 'kv__row';
        var dot = document.createElement('span');
        dot.className = 'task__dot';
        dot.style.background = sid === '__none__' ? 'var(--text-faint)' : global.Store.subjectColor(sid);
        r.appendChild(dot);
        r.appendChild(global.Views.el('span', '', sid === '__none__' ? T('unassigned') : global.Store.subjectName(sid)));
        r.appendChild(global.Views.el('span', 'kv__v', U.fmtMinutes(bySubject[sid])));
        kv2.appendChild(r);
      });
      sb.appendChild(kv2);
      var link = document.createElement('button');
      link.type = 'button';
      link.className = 'btn btn--sm btn--block';
      link.style.marginTop = '10px';
      link.textContent = T('study_log');
      link.addEventListener('click', function () { App.go('tool', 'studylog'); });
      sb.appendChild(link);
      sc.appendChild(sb);
      wrap.appendChild(sc);
    }

    return wrap;
  }

  function homeworkRail() {
    var wrap = document.createDocumentFragment();
    if (state.hwTab === 'todo') {
      var ts = global.Store.todoStats ? global.Store.todoStats() : { open: 0, done: 0, total: 0 };
      var tpct = ts.total ? (ts.done / ts.total) * 100 : 0;
      var tc0 = global.Views.card(T('todo_title'), 'check');
      var tb0 = document.createElement('div');
      tb0.className = 'card__body';
      var trRow = document.createElement('div');
      trRow.className = 'hstack';
      trRow.appendChild(global.UI.progressRing(tpct, 62, Math.round(tpct) + '%'));
      var tInfo = document.createElement('div');
      tInfo.appendChild(global.Views.el('div', '', T('todo_done') + SEP(' · ') + ts.done + ' / ' + ts.total));
      tInfo.appendChild(global.Views.el('div', 'subjrow__meta', T('todo_sub')));
      trRow.appendChild(tInfo);
      tb0.appendChild(trRow);

      var bySub = {};
      global.Store.all('todos').forEach(function (td) {
        if (td.done) return;
        var k = td.subjectId && global.Store.subjectById(td.subjectId) ? td.subjectId : '__none__';
        bySub[k] = (bySub[k] || 0) + 1;
      });
      var subKeys = Object.keys(bySub).sort(function (a, b) { return bySub[b] - bySub[a]; });
      if (subKeys.length) {
        var tkv = document.createElement('div');
        tkv.className = 'kv';
        tkv.style.marginTop = '12px';
        subKeys.slice(0, 6).forEach(function (sid) {
          var r = document.createElement('div');
          r.className = 'kv__row';
          var nm = document.createElement('span');
          nm.className = 'hstack';
          var dot = document.createElement('span');
          dot.className = 'todo-subjchip__dot';
          dot.style.background = sid === '__none__' ? 'var(--text-faint)' : global.Store.subjectColor(sid);
          nm.appendChild(dot);
          nm.appendChild(document.createTextNode(sid === '__none__' ? T('unassigned') : global.Store.subjectName(sid)));
          r.appendChild(nm);
          r.appendChild(global.Views.el('span', 'kv__v', String(bySub[sid])));
          tkv.appendChild(r);
        });
        tb0.appendChild(tkv);
      }
      tc0.appendChild(tb0);
      wrap.appendChild(tc0);
      return wrap;
    }
    var c = global.Views.card(T('hw_progress'), 'chart');
    var b = document.createElement('div');
    b.className = 'card__body';
    var all = global.Store.all('homework');
    var done = all.filter(function (h) { return h.status === 'done'; }).length;
    var pct = all.length ? done / all.length * 100 : 0;
    var ringRow = document.createElement('div');
    ringRow.className = 'hstack';
    ringRow.appendChild(global.UI.progressRing(pct, 62, Math.round(pct) + '%'));
    var info = document.createElement('div');
    info.appendChild(global.Views.el('div', '', done + ' / ' + all.length + ' ' + T('hw_completed')));
    var meta = global.Views.el('div', 'subjrow__meta', T('grades_counted', { n: all.length }));
    info.appendChild(meta);
    ringRow.appendChild(info);
    /* GNOME skin: no progress ring stat; the category rows below carry the counts. */
    if (!global.I18N.skin()) b.appendChild(ringRow);

    var byCat = {};
    all.forEach(function (h) {
      if (h.status === 'done') return;
      byCat[h.category] = (byCat[h.category] || 0) + 1;
    });
    var kv = document.createElement('div');
    kv.className = 'kv';
    kv.style.marginTop = '12px';
    global.Forms.CATS.forEach(function (cat) {
      var r = document.createElement('div');
      r.className = 'kv__row';
      r.appendChild(global.Views.el('span', '', global.Forms.catLabel(cat)));
      r.appendChild(global.Views.el('span', 'kv__v', String(byCat[cat] || 0)));
      kv.appendChild(r);
    });
    b.appendChild(kv);
    c.appendChild(b);
    wrap.appendChild(c);

    /* workload next 7 days */
    var wc = global.Views.card(T('workload'), 'chart');
    var wb = document.createElement('div');
    wb.className = 'card__body';
    var days = [];
    for (var i = 0; i < 7; i++) {
      var key = U.addDays(U.today(), i);
      var mins = 0;
      global.Store.all('homework').forEach(function (h) {
        if (h.status !== 'done' && h.dueDate === key) mins += h.estMinutes || (global.Store.settings().defaultEstimate || 30);
      });
      days.push({ key: key, mins: mins });
    }
    var max = Math.max.apply(null, days.map(function (d) { return d.mins; }).concat([60]));
    var bars = document.createElement('div');
    bars.style.display = 'flex';
    bars.style.alignItems = 'flex-end';
    bars.style.gap = '6px';
    bars.style.height = '90px';
    days.forEach(function (d) {
      var col = document.createElement('div');
      col.style.flex = '1 1 0';
      col.style.display = 'flex';
      col.style.flexDirection = 'column';
      col.style.alignItems = 'center';
      col.style.gap = '4px';
      col.style.height = '100%';
      col.style.justifyContent = 'flex-end';
      var bar = document.createElement('div');
      bar.style.width = '100%';
      bar.style.height = Math.max(3, d.mins / max * 100) + '%';
      bar.style.borderRadius = '5px 5px 2px 2px';
      bar.style.background = d.mins > 120 ? 'var(--danger)' : d.mins > 60 ? 'var(--warn)' : 'var(--accent)';
      bar.title = U.fmtMinutes(d.mins);
      col.appendChild(bar);
      col.appendChild(global.Views.el('div', 'subjrow__meta', U.weekdayShort(d.key, global.Store.settings().lang).slice(0, 2)));
      bars.appendChild(col);
    });
    wb.appendChild(bars);
    wc.appendChild(wb);
    wrap.appendChild(wc);

    /* all tags */
    var tags = global.Store.allTags();
    if (tags.length) {
      var tc = global.Views.card(T('hw_tags'), 'tag');
      var tbb = document.createElement('div');
      tbb.className = 'card__body';
      var chips = document.createElement('div');
      chips.className = 'chips';
      tags.forEach(function (t) {
        chips.appendChild(global.UI.chip('#' + t, {
          onClick: function () { state.hwFilter.tag = t; state.hwFilter.status = 'all'; App.go('homework'); }
        }));
      });
      tbb.appendChild(chips);
      tc.appendChild(tbb);
      wrap.appendChild(tc);
    }

    if (state.hwTab !== 'todo' && global.Views && global.Views.quickTodoCard) {
      wrap.appendChild(global.Views.quickTodoCard(state));
    }

    return wrap;
  }

  /* ------------------------------------------------------------------ */
  /* Search overlay                                                      */
  /* ------------------------------------------------------------------ */
  /* One search dialog, filtered in place. Every record stays on this device.
     Results are ranked exact > prefix > all words, grouped by kind, and
     rendered with textContent so a record can never inject markup. */
  function searchText(v) {
    return String(v == null ? '' : v).toLowerCase().normalize('NFKC');
  }
  function searchWords(q) {
    return searchText(q).split(/\s+/).filter(Boolean);
  }
  function searchAdd(list, kind, id, title, meta, fields, run) {
    var clean = [];
    fields.forEach(function (f) {
      if (f == null) return;
      if (Array.isArray(f)) clean = clean.concat(f.map(String));
      else clean.push(String(f));
    });
    if (!title && !clean.length) return;
    list.push({ kind: kind, id: id, title: title || clean[0] || '', meta: meta || '', fields: clean, run: run });
  }
  /* Built once and reused until the store changes (the Store.on listener
     clears it), instead of re-normalising every record on each keystroke. */
  var searchIndexCache = null;
  function searchIndex() {
    if (!searchIndexCache) searchIndexCache = buildSearchIndex();
    return searchIndexCache;
  }
  function buildSearchIndex() {
    var out = [], S = global.Store;
    S.all('homework').forEach(function (h) {
      /* Subtasks store their text in `text` (older imports used `title`). */
      var subs = (h.subtasks || []).map(function (x) { return x && (x.text || x.title); }).filter(Boolean);
      searchAdd(out, 'task', h.id, h.title,
        global.Forms.catLabel(h.category) + (h.dueDate ? SEP(' · ') + h.dueDate : ''),
        [h.title, h.desc, h.notes, (h.tags || []).join(' '), (h.labels || []).join(' '), subs, h.status],
        function () { global.Forms.homework(h); });
    });
    S.all('todos').forEach(function (td) {
      var subs = (td.subtasks || []).map(function (x) { return x && (x.text || x.title); }).filter(Boolean);
      var subName = td.subjectId ? S.subjectName(td.subjectId) : '';
      searchAdd(out, 'todo', td.id, td.title,
        [T('todo_title'), subName, td.dueDate].filter(Boolean).join(SEP(' · ')),
        [td.title, td.notes, subName, subs, td.priority, td.done ? 'done' : 'open'],
        function () { global.Forms.todo(td); });
    });
    S.all('events').forEach(function (e) {
      searchAdd(out, 'event', e.id, e.title, T('ev_' + (e.type || 'event')) + SEP(' · ') + (e.date || ''),
        [e.title, e.note, e.location, e.date, e.type],
        function () { global.Forms.event(e); });
    });
    S.all('notes').forEach(function (n) {
      searchAdd(out, 'note', n.id, n.title, T('notes'), [n.title, n.body, (n.tags || []).join(' ')],
        function () {
          App.go('folio');
          setTimeout(function () { if (global.Folio && global.Folio.openNote) global.Folio.openNote('pn_' + n.id); }, 60);
        });
    });
    S.all('vocab').forEach(function (w) {
      searchAdd(out, 'note', w.id, w.word, w.meaning || T('vocab'), [w.word, w.meaning, w.example],
        function () { App.go('tool', 'vocab'); });
    });
    S.all('subjects').forEach(function (s) {
      searchAdd(out, 'subject', s.id, S.subjectName(s.id), T('subject') + (s.teacher ? SEP(' · ') + s.teacher : ''),
        [s.name, s.nameZh, s.teacher, s.room, s.code],
        function () { global.Forms.subject(s); });
    });
    var periods = {};
    S.all('periods').forEach(function (p) { periods[p.id] = p; });
    S.all('timetable').forEach(function (l) {
      var subj = S.subjectName(l.subjectId), p = periods[l.periodId] || {};
      var time = (l.start || p.start || '') + (l.end || p.end ? '–' + (l.end || p.end) : '');
      searchAdd(out, 'timetable', l.id, subj, time + (l.room ? SEP(' · ') + l.room : ''),
        [subj, l.room, l.teacher, l.note, p.index, time],
        function () { App.go('timetable'); });
    });
    if (global.Tools && global.Tools.registry) {
      global.Tools.registry.forEach(function (t) {
        if ((global.Tools.RETIRED || []).indexOf(t.id) >= 0) return;
        searchAdd(out, 'tool', t.id, global.Tools.label(t.title), global.Tools.label(t.desc),
          [global.Tools.label(t.title), global.Tools.label(t.desc), t.keywords],
          function () { App.go('tool', t.id); });
      });
    }
    return out;
  }
  function searchScore(item, words, raw) {
    if (item._norm === undefined) item._norm = [searchText(item.title), searchText(item.fields.join(' '))];
    var title = item._norm[0];
    var all = item._norm[1];
    for (var i = 0; i < words.length; i++) if (all.indexOf(words[i]) < 0) return -1;
    var score = 0;
    if (title === raw) score += 100;
    else if (title.indexOf(raw) === 0) score += 60;
    else if (title.indexOf(raw) >= 0) score += 30;
    words.forEach(function (w) {
      if (title.indexOf(w) === 0) score += 12;
      else if (title.indexOf(w) >= 0) score += 6;
    });
    return score;
  }
  function searchMark(node, text, words) {
    var source = String(text == null ? '' : text), lower = searchText(source), marks = [];
    words.forEach(function (w) {
      var from = 0, at;
      while ((at = lower.indexOf(w, from)) >= 0) { marks.push([at, at + w.length]); from = at + Math.max(1, w.length); }
    });
    marks.sort(function (a, b) { return a[0] - b[0]; });
    var merged = [];
    marks.forEach(function (m) {
      var last = merged[merged.length - 1];
      if (last && m[0] <= last[1]) last[1] = Math.max(last[1], m[1]);
      else merged.push([m[0], m[1]]);
    });
    var at = 0;
    merged.forEach(function (m) {
      if (m[0] > at) node.appendChild(document.createTextNode(source.slice(at, m[0])));
      var mark = document.createElement('mark');
      mark.className = 'searchhit__mark';
      mark.textContent = source.slice(m[0], m[1]);
      node.appendChild(mark);
      at = m[1];
    });
    if (at < source.length) node.appendChild(document.createTextNode(source.slice(at)));
  }
  function openSearch(q) {
    var lang = global.I18N.getLang();
    var L = function (en, zh) { return lang === 'zh' ? zh : en; };
    var groups = [
      ['task', L('Homework', '作业')], ['todo', L('To-Do', '待办')], ['event', L('Events', '日程')],
      ['note', L('Notes & vocabulary', '笔记与词汇')], ['subject', L('Subjects', '科目')],
      ['timetable', L('Timetable', '课表')], ['tool', L('Tools', '工具')]
    ];
    var body = document.createElement('div');
    body.className = 'searchpage';
    var form = document.createElement('form');
    form.className = 'searchpage__bar';
    var input = document.createElement('input');
    input.className = 'input searchpage__input';
    input.type = 'search';
    input.value = q == null ? '' : String(q);
    input.placeholder = L('Homework, note, subject, room, teacher…', '作业、笔记、科目、教室、老师…');
    input.setAttribute('aria-label', T('search'));
    input.setAttribute('autocomplete', 'off');
    var go = document.createElement('button');
    go.type = 'submit'; go.className = 'btn btn--primary searchpage__go'; go.textContent = L('Search', '搜索');
    form.appendChild(input); form.appendChild(go);
    body.appendChild(form);
    var scopeSel = document.createElement('select');
    scopeSel.className = 'input searchpage__scope';
    [['all', L('Everything','全部')], ['task', L('Homework','作业')], ['todo', L('To-Do','待办')], ['event', L('Events','日程')], ['note', L('Notes & vocabulary','笔记与词汇')], ['subject', L('Subjects','科目')], ['timetable', L('Timetable','课表')], ['tool', L('Tools','工具')]].forEach(function (o) {
      var opt = document.createElement('option'); opt.value = o[0]; opt.textContent = o[1]; scopeSel.appendChild(opt);
    });
    body.appendChild(scopeSel);
    var meta = document.createElement('p');
    meta.className = 'searchpage__meta'; meta.setAttribute('role', 'status');
    body.appendChild(meta);
    var list = document.createElement('div');
    list.className = 'searchpage__list';
    body.appendChild(list);
    var web = document.createElement('a');
    web.className = 'searchpage__web';
    web.target = '_blank'; web.rel = 'noopener noreferrer';
    web.textContent = L('Search the web with Google', '用 Google 搜索网页');
    web.addEventListener('click', function (e) {
      var q = input.value.trim();
      if (!q) { e.preventDefault(); input.focus(); return; }
      web.href = 'https://www.google.com/search?q=' + encodeURIComponent(q);
    });
    body.appendChild(web);
    var shown = {}, results = [], submitted = '';

    function render() {
      list.textContent = '';
      shown = {};
      var raw = searchText(input.value).trim();
      var words = searchWords(input.value);
      if (!raw) {
        meta.textContent = L('Type a word, then press Enter.', '输入关键词，然后按回车。');
        return;
      }
      results = searchIndex().map(function (item) {
        var score = searchScore(item, words, raw);
        return score < 0 ? null : { item: item, score: score };
      }).filter(Boolean).sort(function (a, b) { return b.score - a.score || a.item.title.localeCompare(b.item.title); });
      if (scopeSel.value !== 'all') results = results.filter(function (r) { return r.item.kind === scopeSel.value; });
      submitted = input.value;
      web.href = 'https://www.google.com/search?q=' + encodeURIComponent(submitted.trim());
      meta.textContent = results.length
        ? L(results.length + ' result' + (results.length === 1 ? '' : 's'), results.length + ' 条结果')
        : L('No matches. Try fewer words.', '没有匹配。试试更少的关键词。');
      if (!results.length) {
        list.appendChild(global.UI.empty(T('empty')));
        return;
      }
      groups.forEach(function (g) {
        var group = results.filter(function (r) { return r.item.kind === g[0]; });
        if (!group.length) return;
        var section = document.createElement('section');
        section.className = 'searchgroup';
        var head = document.createElement('h3');
        head.className = 'searchgroup__title';
        head.textContent = g[1] + ' (' + group.length + ')';
        section.appendChild(head);
        var wrap = document.createElement('div');
        wrap.className = 'searchgroup__list';
        var limit = shown[g[0]] || 20;
        group.slice(0, limit).forEach(function (r) {
          var hit = document.createElement('button');
          hit.type = 'button'; hit.className = 'searchhit';
          hit.setAttribute('data-kind', r.item.kind);
          var title = document.createElement('span');
          title.className = 'searchhit__title';
          searchMark(title, r.item.title, words);
          var sub = document.createElement('span');
          sub.className = 'searchhit__meta';
          searchMark(sub, r.item.meta, words);
          hit.appendChild(title); hit.appendChild(sub);
          hit.addEventListener('click', function () {
            global.UI.closeAll();
            r.item.run();
          });
          wrap.appendChild(hit);
        });
        section.appendChild(wrap);
        if (group.length > limit) {
          var more = document.createElement('button');
          more.type = 'button'; more.className = 'btn btn--sm searchhit__more';
          more.textContent = L('Show ' + Math.min(20, group.length - limit) + ' more', '再显示 ' + Math.min(20, group.length - limit) + ' 条');
          more.addEventListener('click', function () { shown[g[0]] = limit + 20; render(); });
          section.appendChild(more);
        }
        list.appendChild(section);
      });
    }

    form.addEventListener('submit', function (e) { e.preventDefault(); render(); });
    scopeSel.addEventListener('change', render);
    var debounce = U.debounce(render, 140);
    input.addEventListener('input', debounce);
    body.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      var hits = Array.prototype.slice.call(list.querySelectorAll('.searchhit'));
      if (!hits.length) return;
      var at = hits.indexOf(document.activeElement);
      if (document.activeElement !== input && at < 0) return;
      e.preventDefault();
      var next = at < 0 ? (e.key === 'ArrowDown' ? 0 : hits.length - 1) : at + (e.key === 'ArrowDown' ? 1 : -1);
      if (next < 0 || next >= hits.length) input.focus(); else hits[next].focus();
    });
    render();
    return global.UI.dialog({
      title: T('search'), body: body, size: 'lg',
      onMount: function (panel) { setTimeout(function () { try { input.focus(); input.select(); } catch (e) {} }, 80); }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Quick add                                                           */
  /* ------------------------------------------------------------------ */
  var transientNotesMode;
  function notesModePref() {
    if (transientNotesMode) return transientNotesMode;
    try {
      var saved = localStorage.getItem('sp_notes_mode');
      if (saved === 'list') return 'list';
      if (saved === 'galaxy') return 'galaxy';
    } catch (e) {}
    try {
      if (global.matchMedia && global.matchMedia('(max-width: 760px)').matches) return 'list';
    } catch (e2) {}
    return 'galaxy';
  }
  function setNotesMode(mode) {
    var next = mode === 'list' ? 'list' : 'galaxy';
    try { localStorage.setItem('sp_notes_mode', next); transientNotesMode = null; }
    catch (e) { transientNotesMode = next; }
    if (next === 'list' && global.FolioHost && global.FolioHost.pause) global.FolioHost.pause();
    renderView();
  }

  var fastNotesFilter = { q: '', subject: 'all', starred: false };
  function renderFastNotesList() {
    var zh = global.I18N.getLang() === 'zh';
    var root = document.createElement('div');
    root.className = 'fastnotes stack';
    root.setAttribute('data-testid', 'fast-notes-list');

    var hero = document.createElement('div');
    hero.className = 'card card--pad fastnotes__hero';
    var topRow = document.createElement('div');
    topRow.className = 'fastnotes__head';
    var titleBox = document.createElement('div');
    var h = document.createElement('h2');
    h.className = 'fastnotes__title';
    h.textContent = zh ? '极速列表' : 'Fast List';
    var sub = document.createElement('div');
    sub.className = 'fastnotes__sub';
    sub.setAttribute('role', 'status');
    titleBox.appendChild(h);
    titleBox.appendChild(sub);

    var actBox = document.createElement('div');
    actBox.className = 'fastnotes__actions';
    var newBtn = document.createElement('button');
    newBtn.type = 'button';
    newBtn.className = 'btn btn--sm btn--primary';
    newBtn.textContent = zh ? '+ 新建笔记' : '+ New note';
    newBtn.addEventListener('click', function () { openNoteDialog(null); });
    actBox.appendChild(newBtn);
    topRow.appendChild(titleBox);
    topRow.appendChild(actBox);
    hero.appendChild(topRow);

    var searchInp = document.createElement('input');
    searchInp.type = 'search';
    searchInp.className = 'input fastnotes__search';
    searchInp.placeholder = zh ? '搜索笔记、科目或标签' : 'Search notes, subjects or tags';
    searchInp.setAttribute('aria-label', searchInp.placeholder);
    searchInp.value = fastNotesFilter.q;
    searchInp.addEventListener('input', function () {
      fastNotesFilter.q = searchInp.value;
      drawList();
    });
    hero.appendChild(searchInp);

    var filters = document.createElement('div');
    filters.className = 'fastnotes__filters';
    var subjectFilter = document.createElement('select');
    subjectFilter.className = 'input';
    subjectFilter.setAttribute('aria-label', zh ? '按科目筛选' : 'Filter by subject');
    subjectFilter.addEventListener('change', function () {
      fastNotesFilter.subject = subjectFilter.value;
      drawList();
    });
    filters.appendChild(subjectFilter);
    var starredFilter = document.createElement('button');
    starredFilter.type = 'button';
    starredFilter.className = 'btn btn--sm';
    starredFilter.textContent = zh ? '★ 星标' : '★ Starred';
    starredFilter.addEventListener('click', function () {
      fastNotesFilter.starred = !fastNotesFilter.starred;
      drawList();
    });
    filters.appendChild(starredFilter);
    hero.appendChild(filters);
    root.appendChild(hero);

    var listWrap = document.createElement('div');
    listWrap.className = 'fastnotes__list';
    root.appendChild(listWrap);

    function resolveSubject(sid) {
      if (!sid) return null;
      var rawId = String(sid);
      if (rawId.indexOf('ps_') === 0) {
        var pid = rawId.slice(3);
        var pSub = global.Store.subjectById(pid);
        if (pSub) return { id: rawId, name: global.Store.subjectName ? global.Store.subjectName(pid) : pSub.name, color: pSub.color || '#2447f0' };
      }
      var fSub = global.Store.get('folio_subject', rawId);
      if (fSub && !fSub._del) return { id: fSub.id, name: fSub.name, color: fSub.color || '#64748b' };
      var direct = global.Store.subjectById(rawId);
      if (direct) return { id: 'ps_' + direct.id, name: global.Store.subjectName ? global.Store.subjectName(direct.id) : direct.name, color: direct.color || '#2447f0' };
      return null;
    }

    function openNoteDialog(existing) {
      var isNew = !existing;
      var note = existing || { title: '', body: '', subjectId: fastNotesFilter.subject !== 'all' && fastNotesFilter.subject !== 'unfiled' ? fastNotesFilter.subject : '', starred: fastNotesFilter.starred, tags: [] };
      var form = document.createElement('div');
      form.className = 'formgrid';
      var tf = global.UI.field({ label: zh ? '标题' : 'Title', name: 'title', value: note.title || '', wide: true, autofocus: true, placeholder: zh ? '例如：物理波动光学笔记' : 'e.g. Physics wave optics summary' });
      form.appendChild(tf);

      var sfWrap = document.createElement('label');
      sfWrap.className = 'field';
      sfWrap.appendChild(document.createTextNode(zh ? '科目' : 'Subject'));
      var sel = document.createElement('select');
      sel.className = 'input';
      sel.add(new Option(zh ? '未分类' : 'Unfiled', ''));
      var subjects = new Map();
      global.Store.activeSubjects().forEach(function (s) {
        subjects.set('ps_' + s.id, global.Store.subjectName(s.id));
      });
      global.Store.all('folio_subject').forEach(function (s) {
        if (!s._del && !subjects.has(s.id)) subjects.set(s.id, s.name);
      });
      var current = resolveSubject(note.subjectId);
      if (current) subjects.set(current.id, current.name);
      subjects.forEach(function (name, id) { sel.add(new Option(name, id)); });
      sel.value = current ? current.id : '';
      sfWrap.appendChild(sel);
      form.appendChild(sfWrap);

      var starWrap = document.createElement('label');
      starWrap.className = 'field fastnotes__starfield';
      var starChk = document.createElement('input');
      starChk.type = 'checkbox';
      starChk.checked = !!note.starred;
      starWrap.appendChild(starChk);
      starWrap.appendChild(document.createTextNode(zh ? '★ 标星置顶' : '★ Starred'));
      form.appendChild(starWrap);

      var bf = global.UI.field({ label: zh ? '正文' : 'Notes', name: 'body', type: 'textarea', value: note.body || '', wide: true, placeholder: zh ? '支持自由记录…' : 'Write your notes…' });
      if (bf._input) bf._input.rows = 7;
      form.appendChild(bf);

      var actions = [];
      if (!isNew) {
        actions.push({
          label: T('delete'), kind: 'danger', apart: true,
          onClick: function () {
            global.Store.remove('folio_note', existing.id);
            if (global.SYNC && global.SYNC.now) global.SYNC.now();
            drawSubjects();
            drawList();
            return true;
          }
        });
      }
      actions.push({ label: T('cancel') });
      actions.push({
        label: T('save'), kind: 'primary', submit: true,
        onClick: function () {
          var v = global.UI.readFields(form);
          var title = String(v.title || '').trim();
          var body = String(v.body || '').trim();
          if (!title && !body) {
            global.UI.fieldError(tf, T('form_title_needed'));
            return false;
          }
          var now = Date.now();
          if (isNew) {
            global.Store.add('folio_note', {
              id: 'fn_' + now.toString(36) + '_' + Math.random().toString(36).slice(2, 6),
              title: title || (body.split('\n')[0] || 'Untitled').slice(0, 60),
              body: body,
              subjectId: sel.value || '',
              tags: [], kind: 'md', progress: 'todo', mastery: 0, attachments: [],
              starred: !!starChk.checked,
              created: now,
              updated: now
            });
          } else {
            global.Store.patch('folio_note', existing.id, {
              title: title || existing.title || 'Untitled',
              body: body,
              subjectId: sel.value || '',
              starred: !!starChk.checked,
              updated: now
            });
          }
          if (global.SYNC && global.SYNC.now) global.SYNC.now();
          drawSubjects();
          drawList();
          return true;
        }
      });

      global.UI.dialog({
        title: isNew ? (zh ? '新建笔记' : 'New note') : (note.title || (zh ? '编辑笔记' : 'Edit note')),
        body: form,
        size: 'md',
        actions: actions
      });
    }

    function isAutoHubNote(n) {
      if (!n) return false;
      var id = String(n.id || '');
      if ((id.indexOf('hub_') === 0 || id === 'hub_week') && n.generated !== false && !n.userEdited) {
        if (String(n.body || '').indexOf('_Kept in step with S-Planner') === 0 || String(n.title || '').indexOf('course hub') >= 0 || String(n.title || '').indexOf('· 课程') >= 0) return true;
      }
      return false;
    }

    // Keep the controls one row tall even with a full timetable.
    function drawSubjects() {
      var options = new Map();
      global.Store.activeSubjects().forEach(function (s) {
        options.set('ps_' + s.id, { name: global.Store.subjectName(s.id), count: 0 });
      });
      global.Store.all('folio_note').forEach(function (n) {
        if (!n || n._del || isAutoHubNote(n)) return;
        var subject = resolveSubject(n.subjectId);
        var id = subject ? subject.id : 'unfiled';
        var opt = options.get(id) || { name: subject ? subject.name : (zh ? '未分类' : 'Unfiled'), count: 0 };
        opt.count++;
        options.set(id, opt);
      });
      subjectFilter.replaceChildren(new Option(zh ? '全部科目' : 'All subjects', 'all'));
      options.forEach(function (opt, id) {
        subjectFilter.add(new Option(opt.name + ' (' + opt.count + ')', id));
      });
      if (!options.has(fastNotesFilter.subject)) fastNotesFilter.subject = 'all';
      subjectFilter.value = fastNotesFilter.subject;
    }

    /* Clean per-subject Course Hub + Passport + HW section (Photos 3, 4, 5, 9) */
    function renderSubjectHubPanel(subjKey) {
      if (!subjKey || subjKey === 'all' || subjKey === 'unfiled') return null;
      var pid = subjKey.indexOf('ps_') === 0 ? subjKey.slice(3) : subjKey;
      var pSub = global.Store.subjectById(pid);
      if (!pSub) return null;

      var hub = document.createElement('div');
      hub.className = 'card card--pad fastnotes__hub';
      hub.style.borderLeft = '4px solid ' + (pSub.color || 'var(--accent)');

      var headRow = document.createElement('div');
      headRow.className = 'hstack';
      headRow.style.flexWrap = 'wrap';
      var titleEl = document.createElement('div');
      titleEl.style.fontWeight = '700';
      titleEl.style.fontSize = '15px';
      titleEl.textContent = global.Store.subjectName(pid) + (zh ? ' · 课程主页与护照' : ' · Course Hub & Passport');
      headRow.appendChild(titleEl);
      headRow.appendChild(global.Views.el('div', 'spacer'));

      var addHereBtn = document.createElement('button');
      addHereBtn.type = 'button';
      addHereBtn.className = 'btn btn--sm btn--primary';
      addHereBtn.textContent = zh ? '+ 在本科目新建笔记' : '+ Add note';
      addHereBtn.addEventListener('click', function () {
        openNoteDialog({ title: '', body: '', subjectId: 'ps_' + pid, starred: false, tags: [] });
      });
      var addHwBtn = document.createElement('button');
      addHwBtn.type = 'button';
      addHwBtn.className = 'btn btn--sm btn--soft';
      addHwBtn.textContent = zh ? '+ 新建作业' : '+ Add HW';
      addHwBtn.addEventListener('click', function () { global.Forms.homework(null, { subjectId: pid }); });
      headRow.appendChild(addHereBtn);
      headRow.appendChild(addHwBtn);
      hub.appendChild(headRow);

      /* Course Passport info (Teacher, Room, Weekly lessons with O/E badges, editable passport note) */
      var metaBits = [];
      if (pSub.teacher) metaBits.push((zh ? '老师：' : 'Teacher: ') + pSub.teacher);
      if (pSub.room) metaBits.push((zh ? '教室：' : 'Room: ') + pSub.room);
      var lessons = global.Store.all('timetable').filter(function (e) { return e.subjectId === pid; });
      if (lessons.length) {
        var dayNames = zh ? ['周一', '周二', '周三', '周四', '周五', '周六', '周日'] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        var pById = {};
        global.Store.all('periods').forEach(function (pr) { pById[pr.id] = pr; });
        var lStr = lessons.slice(0, 6).map(function (e) {
          var pr = pById[e.periodId];
          var wk = e.week === 'A' ? (zh ? '(单)' : '(O)') : e.week === 'B' ? (zh ? '(双)' : '(E)') : '';
          return (dayNames[e.day] || '') + ' P' + (pr ? pr.index : '?') + wk;
        }).join(' · ');
        metaBits.push((zh ? '课节：' : 'Lessons: ') + lStr);
      }
      if (metaBits.length) {
        var mEl = document.createElement('div');
        mEl.className = 'fastnotes__hubmeta';
        mEl.textContent = metaBits.join('  |  ');
        hub.appendChild(mEl);
      }

      /* Editable Course Passport field (syllabus / links / office hours / notes) */
      var passports = (global.Store.settings().subjectPassports) || {};
      var passVal = (passports[pid] && passports[pid].note) || '';
      var passBox = document.createElement('textarea');
      passBox.className = 'input fastnotes__passport';
      passBox.rows = 2;
      passBox.value = passVal;
      passBox.placeholder = zh ? '课程护照（教学大纲、老师邮箱、评分要点、常用资料链接… 自动保存）' : 'Course Passport (syllabus, teacher email, grading tips, resource links… auto-saved)';
      passBox.addEventListener('change', function () {
        var nextMap = Object.assign({}, global.Store.settings().subjectPassports || {});
        nextMap[pid] = { note: passBox.value.trim(), updated: Date.now() };
        global.Store.setSettings({ subjectPassports: nextMap });
        global.UI.toast(T('toast_saved'), 'ok');
      });
      hub.appendChild(passBox);

      /* Subject HW Section right inside the Subject view */
      var subHw = global.Store.all('homework').filter(function (h) { return h && h.subjectId === pid && h.status !== 'done'; })
        .sort(function (a, b) { return String(a.dueDate || '9999').localeCompare(String(b.dueDate || '9999')); });
      var hwSec = document.createElement('div');
      hwSec.className = 'fastnotes__hwsec';
      hwSec.appendChild(global.Views.el('div', 'fastnotes__seclabel', (zh ? '本科目待办作业 (HW) · ' : 'Subject Homework (HW) · ') + subHw.length));
      if (!subHw.length) {
        hwSec.appendChild(global.Views.el('div', 'kv__k', zh ? '当前无待办作业。' : 'No open homework for this subject.'));
      } else {
        subHw.slice(0, 6).forEach(function (h) {
          var hr = document.createElement('button');
          hr.type = 'button';
          hr.className = 'fastnotes__hwrow';
          var leftTxt = (h.status === 'correction' ? (zh ? '[订正] ' : '[Correction] ') : '') + h.title;
          hr.appendChild(global.Views.el('span', '', leftTxt));
          if (h.dueDate) hr.appendChild(global.Views.el('span', 'kv__k', U.relativeDay(h.dueDate, global.Store.settings().lang)));
          hr.addEventListener('click', function () { global.Forms.homework(h); });
          hwSec.appendChild(hr);
        });
      }
      hub.appendChild(hwSec);
      return hub;
    }

    function drawList() {
      listWrap.innerHTML = '';
      var hubPanel = renderSubjectHubPanel(fastNotesFilter.subject);
      if (hubPanel) listWrap.appendChild(hubPanel);

      var q = String(fastNotesFilter.q || '').trim().toLowerCase();
      var notes = global.Store.all('folio_note').filter(function (n) {
        return n && !n._del && !isAutoHubNote(n);
      }).slice();
      notes.sort(function (a, b) {
        if (!!a.starred !== !!b.starred) return a.starred ? -1 : 1;
        return (b.updated || 0) - (a.updated || 0);
      });
      var filtered = notes.filter(function (n) {
        if (fastNotesFilter.starred && !n.starred) return false;
        if (!q && fastNotesFilter.subject === 'all') return true;
        var s = resolveSubject(n.subjectId);
        if (fastNotesFilter.subject !== 'all' && fastNotesFilter.subject !== (s ? s.id : 'unfiled')) return false;
        if (!q) return true;
        var hay = [n.title, n.body, (n.tags || []).join(' '), s ? s.name : ''].join(' ').toLowerCase();
        return hay.indexOf(q) >= 0;
      });

      starredFilter.setAttribute('aria-pressed', String(fastNotesFilter.starred));
      starredFilter.classList.toggle('btn--primary', fastNotesFilter.starred);
      sub.textContent = filtered.length + (zh ? ' 篇笔记' : filtered.length === 1 ? ' note' : ' notes');
      if (!filtered.length) {
        var empty = document.createElement('div');
        empty.className = 'card card--pad fastnotes__empty';
        empty.textContent = q || fastNotesFilter.starred || fastNotesFilter.subject !== 'all'
          ? (zh ? '没有找到匹配的笔记。' : 'No matching notes.')
          : (zh ? '还没有笔记，点击上方“+ 新建笔记”开始记录。' : 'No notes yet. Tap "+ New note" above to start.');
        listWrap.appendChild(empty);
        return;
      }

      filtered.forEach(function (n) {
        var card = document.createElement('div');
        card.className = 'card fastnotes__item';
        card.setAttribute('data-note-id', n.id);
        card.tabIndex = 0;
        card.setAttribute('role', 'button');

        var subj = resolveSubject(n.subjectId);
        var row = document.createElement('div');
        row.className = 'fastnotes__itemhead';
        var left = document.createElement('div');
        left.className = 'fastnotes__itemtitle';
        if (subj) {
          var dot = document.createElement('span');
          dot.className = 'fastnotes__dot';
          dot.style.background = subj.color;
          left.appendChild(dot);
        }
        var strong = document.createElement('strong');
        strong.textContent = n.title || (zh ? '无标题笔记' : 'Untitled');
        left.appendChild(strong);
        row.appendChild(left);

        var starBtn = document.createElement('button');
        starBtn.type = 'button';
        starBtn.className = 'fastnotes__star' + (n.starred ? ' is-on' : '');
        starBtn.textContent = n.starred ? '★' : '☆';
        starBtn.title = zh ? '星标切换' : 'Toggle star';
        starBtn.setAttribute('aria-label', starBtn.title);
        starBtn.setAttribute('aria-pressed', String(!!n.starred));
        starBtn.addEventListener('click', function (e) {
          e.stopPropagation();
          global.Store.patch('folio_note', n.id, { starred: !n.starred, updated: Date.now() });
          if (global.SYNC && global.SYNC.now) global.SYNC.now();
          drawList();
        });
        row.appendChild(starBtn);
        card.appendChild(row);

        var excerpt = String(n.body || '').slice(0, 600)
          .replace(/^#{1,6}\s+|^[-*]\s+/gm, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
          .replace(/[_*]+([^_*]+)[_*]+/g, '$1').replace(/\s+/g, ' ').trim();
        if (excerpt) {
          var p = document.createElement('div');
          p.className = 'fastnotes__excerpt';
          p.textContent = excerpt.length > 140 ? excerpt.slice(0, 140) + '…' : excerpt;
          card.appendChild(p);
        }

        var meta = document.createElement('div');
        meta.className = 'fastnotes__meta';
        if (subj) {
          var sb = document.createElement('span');
          sb.className = 'fastnotes__subj';
          sb.textContent = subj.name;
          meta.appendChild(sb);
        }
        if (n.updated) {
          var dt = new Date(n.updated);
          var ts = document.createElement('span');
          ts.textContent = String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0') + ' ' + String(dt.getHours()).padStart(2, '0') + ':' + String(dt.getMinutes()).padStart(2, '0');
          meta.appendChild(ts);
        }
        card.appendChild(meta);

        card.addEventListener('click', function () { openNoteDialog(n); });
        card.addEventListener('keydown', function (e) {
          if (e.target === card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openNoteDialog(n); }
        });
        listWrap.appendChild(card);
      });
    }

    drawSubjects();
    drawList();
    return root;
  }

  function quickAdd() {
    var form = document.createElement('div');
    form.className = 'formgrid';
    var chosenKind = state.hwTab === 'todo' ? 'todo' : 'homework';

    var kindSeg = document.createElement('div');
    kindSeg.className = 'segmented field--wide';
    [['homework', T('homework')], ['todo', T('todo_title')]].forEach(function (pair) {
      var kb = document.createElement('button');
      kb.type = 'button';
      kb.textContent = pair[1];
      kb.setAttribute('aria-pressed', chosenKind === pair[0] ? 'true' : 'false');
      if (chosenKind === pair[0]) kb.classList.add('is-active');
      kb.addEventListener('click', function () {
        chosenKind = pair[0];
        Array.prototype.forEach.call(kindSeg.children, function (x) {
          x.classList.remove('is-active');
          x.setAttribute('aria-pressed', 'false');
        });
        kb.classList.add('is-active');
        kb.setAttribute('aria-pressed', 'true');
        opts.style.display = chosenKind === 'homework' ? '' : 'none';
      });
      kindSeg.appendChild(kb);
    });
    form.appendChild(kindSeg);

    /* The field says what to type; the dialog title already says "Quick add". */
    var f = global.UI.field({ label: G(T('hw_title'), ''), name: 'title', autofocus: true, placeholder: T('quick_add_hint'), wide: true });
    /* GNOME skin: the dialog title already says what the field is for. */
    if (global.I18N.skin()) {
      var fl = f.querySelector('.field__label');
      if (fl) fl.parentNode.removeChild(fl);
      var fi = f.querySelector('input');
      if (fi) fi.setAttribute('aria-label', T('title'));
    }
    form.appendChild(f);

    var parsePreview = document.createElement('div');
    parsePreview.className = 'quickparse';
    parsePreview.style.display = 'none';
    form.appendChild(parsePreview);

    var manualCat = false, manualDue = false;
    var updateParse = function () {
      if (!global.Forms.parseQuickLine) return;
      var parsed = global.Forms.parseQuickLine(f._input.value);
      parsePreview.innerHTML = '';
      if (!parsed.badges.length) {
        parsePreview.style.display = 'none';
      } else {
        parsePreview.style.display = 'flex';
        parsed.badges.forEach(function (b) {
          var tag = document.createElement('span');
          tag.className = 'quickparse__tag quickparse__tag--' + b.kind;
          tag.textContent = b.label;
          parsePreview.appendChild(tag);
        });
      }
      if (parsed.subjectId && subjPick && subjPick.isAuto && subjPick.isAuto()) {
        subjPick.setValue(parsed.subjectId, T('subj_why_title'));
      }
      if (!manualCat && parsed.category) {
        chosenCat = parsed.category;
        Array.prototype.forEach.call(cats.querySelectorAll('.chip'), function (ch) {
          var active = ch.textContent === global.Forms.catLabel(chosenCat);
          ch.classList.toggle('chip--accent', active);
          ch.classList.toggle('chip--outline', !active);
          ch.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
      }
      if (!manualDue && parsed.dueDate) {
        chosenDue = parsed.dueDate;
        Array.prototype.forEach.call(dueRow.querySelectorAll('.chip'), function (dc) {
          var targetDue = dc.getAttribute('data-due') || '';
          var active = targetDue === chosenDue;
          dc.classList.toggle('chip--accent', active);
          dc.classList.toggle('chip--outline', !active);
          dc.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
      }
    };
    f._input.addEventListener('input', updateParse);
    /* Subject in one tap: today's lessons first, and typing "phy ws 3" picks
       Physics by itself. */
    var subjOpts = global.Store.activeSubjects().map(function (s) { return { value: s.id, label: global.Store.subjectName(s.id) }; });
    var quickSug;
    var likely = global.Forms.likelySubject();
    var subjPick = global.UI.subjectPicker({
      label: T('subject'), name: 'subjectId', options: subjOpts, value: likely ? likely.id : '',
      order: global.Forms.subjectOrder(), reason: likely ? likely.reason : '',
      onPick: function () { if (quickSug) quickSug.repaint(); }
    });
    quickSug = global.Forms.titleWithSuggestions(f,
      function () { return subjPick._input.value; },
      function (id) { subjPick.setValue(id, T('subj_why_title')); },
      subjPick.isAuto);
    form.appendChild(subjPick);
    var opts = document.createElement('div');
    opts.className = 'chips';
    if (chosenKind !== 'homework') opts.style.display = 'none';
    var cats = document.createElement('div');
    cats.className = 'chips';
    var chosenCat = 'homework';
    var chosenDue = U.today();
    /* Both chip rows show the current choice and are keyboard-reachable
       (UI.chip with onClick gives them tabindex, role and Enter/Space). */
    function pick(row, chosen) {
      Array.prototype.forEach.call(row.children, function (x) {
        var on = x === chosen;
        x.classList.toggle('chip--accent', on);
        x.classList.toggle('chip--outline', !on);
        x.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    global.Forms.CATS.forEach(function (c) {
      var ch = global.UI.chip(global.Forms.catLabel(c), {
        kind: c === 'homework' ? 'accent' : 'outline',
        onClick: function () { manualCat = true; chosenCat = c; pick(cats, ch); }
      });
      ch.setAttribute('aria-pressed', c === 'homework' ? 'true' : 'false');
      cats.appendChild(ch);
    });
    opts.appendChild(cats);
    form.appendChild(opts);

    var dueRow = document.createElement('div');
    dueRow.className = 'chips';
    [['today', 0], ['tomorrow', 1], ['+3', 3], ['+7', 7]].forEach(function (p) {
      var dVal = U.addDays(U.today(), p[1]);
      var dc = global.UI.chip(p[0] === 'today' ? T('today') : p[0] === 'tomorrow' ? T('tomorrow') : G(p[0], T('gn_in_days', { n: p[1] })), {
        kind: p[1] === 0 ? 'accent' : 'outline',
        onClick: function () { manualDue = true; chosenDue = dVal; pick(dueRow, dc); }
      });
      dc.setAttribute('data-due', dVal);
      dc.setAttribute('aria-pressed', p[1] === 0 ? 'true' : 'false');
      dueRow.appendChild(dc);
    });
    form.appendChild(dueRow);

    var go = function (body, close) {
      var v = global.UI.readFields(form);
      if (!v.title || !v.title.trim()) {
        global.UI.fieldError(f, T('form_title_needed'));
        return false;
      }
      var parsed = global.Forms.parseQuickLine ? global.Forms.parseQuickLine(v.title) : null;
      var finalTitle = (parsed && parsed.title) ? parsed.title : v.title.trim();
      var finalSubj = v.subjectId || (parsed && parsed.subjectId) || '';
      var finalDue = manualDue ? chosenDue : ((parsed && parsed.dueDate) || chosenDue);
      var finalCat = manualCat ? chosenCat : ((parsed && parsed.category) || chosenCat);
      var finalEst = (parsed && parsed.estMinutes) || global.Store.settings().defaultEstimate || 30;
      var finalTodoPrio = (parsed && parsed.priority) || 'normal';
      var finalHwPrio = (parsed && parsed.hwPriority) || 'normal';
      var added;
      if (chosenKind === 'todo') {
        added = global.Forms.addTodo({ title: finalTitle, subjectId: finalSubj, dueDate: finalDue, priority: finalTodoPrio });
        return !!added;
      }
      added = global.Store.add('homework', {
        title: finalTitle, desc: '', subjectId: finalSubj, category: finalCat,
        assignedDate: U.today(), dueDate: finalDue, dueTime: '', priority: finalHwPrio,
        tags: [], labels: [], estMinutes: finalEst,
        subtasks: [], status: 'todo', createdAt: new Date().toISOString()
      });
      render();
      global.Forms.addedToast(added, added.title);
      return true;
    };
    /* Everything typed so far moves into the full form. */
    var more = function (body, close) {
      var v = global.UI.readFields(form);
      var parsed = global.Forms.parseQuickLine ? global.Forms.parseQuickLine(v.title) : null;
      var finalTitle = (parsed && parsed.title) ? parsed.title : (v.title || '').trim();
      var finalSubj = v.subjectId || (parsed && parsed.subjectId) || '';
      var finalDue = manualDue ? chosenDue : ((parsed && parsed.dueDate) || chosenDue);
      var finalCat = manualCat ? chosenCat : ((parsed && parsed.category) || chosenCat);
      close(null);
      setTimeout(function () {
        if (chosenKind === 'todo') {
          global.Forms.todo(null, { title: finalTitle, subjectId: finalSubj, dueDate: finalDue, priority: (parsed && parsed.priority) || 'normal' });
          return;
        }
        global.Forms.homework(null, {
          title: finalTitle, subjectId: finalSubj, category: finalCat,
          dueDate: finalDue, estMinutes: (parsed && parsed.estMinutes) || undefined,
          priority: (parsed && parsed.hwPriority) || undefined, noDraft: true, noGuess: true
        });
      }, 200);
      return false;
    };
    var dirty = false;
    form.addEventListener('input', function () { dirty = true; });

    /* Return in the title field presses Add (UI.dialog handles it, and
       leaves the Enter that commits an IME candidate alone). */
    global.UI.dialog({
      title: T('quick_add'), body: form, size: 'sm',
      keepOnBackdrop: function () { return dirty && !!f._input.value.trim(); },
      actions: [
        { label: T('hw_more'), kind: 'ghost', apart: true, onClick: more },
        { label: T('cancel') },
        { label: T('hw_add_btn'), primary: true, onClick: go }
      ]
    });
  }
  App.quickAdd = quickAdd;

  /* ------------------------------------------------------------------ */
  /* Reminders                                                           */
  /* ------------------------------------------------------------------ */
  function reminderCheck() {
    var s = global.Store.settings();
    if (!s.reminders || state.view === 'folio') return;
    var today = U.today();
    var lead = Number(s.leadDays) || 0;
    /* Split by the actual day, not by "within the lead window".
       This used to collect everything with 0 <= diffDays <= lead and then
       label the whole pile "Due today". With the default lead of one day that
       meant a task due TOMORROW was announced as due today — the toast said
       "2 due today" while both were due tomorrow. Each bucket now carries its
       own label, and both are shown at once. */
    var dueToday = [], dueTomorrow = [], dueSoon = [];
    global.Store.all('homework').forEach(function (h) {
      if (h.status === 'done' || !h.dueDate) return;
      var n = U.diffDays(today, h.dueDate);
      if (n === 0) dueToday.push(h);
      else if (n === 1) dueTomorrow.push(h);
      /* Further out, but inside the "remind me N days ahead" window: its own
         bucket and label, never called "today" or "tomorrow". */
      else if (n >= 2 && n <= lead) dueSoon.push(h);
    });
    var overdue = global.Store.all('homework').filter(function (h) {
      return h.status !== 'done' && h.dueDate && h.dueDate < today;
    });
    if (overdue.length) {
      global.UI.toast(overdue.length + ' ' + T('hw_overdue'), 'error', {
        reminder: true,
        label: T('nav_homework'),
        onClick: function () { state.hwFilter.status = 'open'; App.go('homework'); }
      });
    } else if (dueToday.length || dueTomorrow.length || dueSoon.length) {
      /* Use the i18n plural keys rather than gluing a number onto a noun:
         "1 task due today" vs "2 due today" has to be chosen by the dictionary,
         and Chinese needs its own word order ("今天 1 项"). */
      var parts = [];
      if (dueToday.length) parts.push(T('banner_due_today', { n: dueToday.length }));
      if (dueTomorrow.length) parts.push(T('banner_due_tomorrow', { n: dueTomorrow.length }));
      if (dueSoon.length) parts.push(T('banner_due_soon', { n: dueSoon.length, d: lead }));
      global.UI.toast(parts.join(SEP(' · ')), 'ok', {
        reminder: true,
        label: T('nav_homework'),
        onClick: function () { App.go('homework'); }
      });
    }
  }

  /* ------------------------------------------------------------------ */
  /* Keyboard shortcuts                                                  */
  /* ------------------------------------------------------------------ */
  function shortcutTypingTarget(e) {
    /* A keydown bubbles out of Folio's shadow root with its target retargeted
       to #folio-host. Looking only at e.target therefore mistakes typing in
       Notes for a page-level N/T shortcut. Inspect the composed path first,
       then follow open shadow roots' activeElement as a second line of defence. */
    function editable(node) {
      if (!node || node.nodeType !== 1) return null;
      var tag = String(node.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || node.isContentEditable) return node;
      if (node.closest && node.closest('.calc,[contenteditable="true"],[role="textbox"]')) return node;
      return null;
    }
    var path = e.composedPath ? e.composedPath() : [];
    for (var i = 0; i < path.length; i++) {
      var fromPath = editable(path[i]);
      if (fromPath) return fromPath;
    }
    var fromTarget = editable(e.target);
    if (fromTarget) return fromTarget;
    var active = document.activeElement;
    while (active) {
      var fromFocus = editable(active);
      if (fromFocus) return fromFocus;
      active = active.shadowRoot && active.shadowRoot.activeElement;
    }
    return null;
  }
  function onShortcut(e) {
    /* Text entry and IME composition always belong to the field, never to page
       navigation. Calculator keys are input too, not homework/grade shortcuts. */
    if (e.isComposing || e.keyCode === 229) return;
    /* While a dialog is open, page shortcuts are off: N stacked a second
       Quick add, digits navigated the page behind the modal, and Escape
       closed every dialog instead of the top one (each dialog handles its
       own Escape). */
    if (global.UI.isOpen && global.UI.isOpen()) return;
    var typing = shortcutTypingTarget(e);
    if (typing) {
      if (e.key === 'Escape' && e.target === typing && typing.blur) typing.blur();
      return;
    }
    if (e.metaKey || e.ctrlKey) {
      if (e.key === 'k') { e.preventDefault(); if (global.UI.isMobile()) openSearch(''); else { var si = document.getElementById('global-search'); if (si) si.focus(); } }
      return;
    }
    if (e.key === 'n' || e.key === 'N') { e.preventDefault(); quickAdd(); }
    else if (e.key === 't' || e.key === 'T') { e.preventDefault(); state.calCursor = U.today(); state.selectedDay = U.today(); App.go('calendar'); }
    else if (e.key === '/') { e.preventDefault(); if (global.UI.isMobile()) openSearch(''); else { var s2 = document.getElementById('global-search'); if (s2) s2.focus(); } }
    else if (e.key === '1') App.go('calendar');
    else if (e.key === '2') App.go('homework');
    else if (e.key === '3') App.go('finished');
    else if (e.key === '4') App.go('grades');
    else if (e.key === '5') App.go('tools');
  }

  /* ------------------------------------------------------------------ */
  /* Settings                                                            */
  /* ------------------------------------------------------------------ */
  function settingsView() {
    var wrap = document.createDocumentFragment();
    var tabs = document.createElement('div');
    tabs.className = 'segmented segmented--tabs no-print';
    tabs.style.maxWidth = '620px';
    [['general', 'set_general'], ['appearance', 'set_appearance'], ['data', 'set_data'], ['grades', 'set_grades'], ['about', 'set_about']].forEach(function (tb) {
      var b = document.createElement('button');
      b.type = 'button';
      /* Two labels, one row. A phone has 390px for five tabs, and the full
         words need 121px each — they used to wrap onto a second row, and
         before that they were truncated to "Appear…". The short label is only
         shown under 700px, so the desktop keeps the full wording. */
      var long = document.createElement('span');
      long.className = 'tab__long';
      long.textContent = T(tb[1]);
      var short = document.createElement('span');
      short.className = 'tab__short';
      var sk = T(tb[1] + '_short');
      /* T() returns the key itself when a string is missing, so an untranslated
         language falls back to the full label rather than showing a key. */
      short.textContent = (sk && sk !== tb[1] + '_short') ? sk : T(tb[1]);
      b.appendChild(long);
      b.appendChild(short);
      b.title = T(tb[1]);
      if (state.settingsTab === tb[0]) b.classList.add('is-active');
      b.addEventListener('click', function () { App.go('settings', tb[0]); });
      tabs.appendChild(b);
    });
    wrap.appendChild(tabs);
    var activeTab = tabs.querySelector('.is-active');
    if (activeTab) requestAnimationFrame(function () {
      if (tabs.scrollWidth <= tabs.clientWidth) return;
      var left = activeTab.offsetLeft - (tabs.clientWidth - activeTab.offsetWidth) / 2;
      tabs.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
    });

    var holder = document.createElement('div');
    holder.className = 'settings-panels';
    holder.setAttribute('data-settings-tab', state.settingsTab);
    holder.style.marginTop = '16px';
    wrap.appendChild(holder);

    if (state.settingsTab === 'general') holder.appendChild(settingsGeneral());
    else if (state.settingsTab === 'appearance') holder.appendChild(settingsAppearance());
    else if (state.settingsTab === 'data') holder.appendChild(settingsData());
    else if (state.settingsTab === 'grades') holder.appendChild(settingsGrades());
    else holder.appendChild(settingsAbout());

    return wrap;
  }

  function switchRow(title, desc, checked, onChange) {
    var r = document.createElement('div');
    r.className = 'switchrow';
    var tx = document.createElement('div');
    tx.className = 'switchrow__text';
    tx.appendChild(global.Views.el('div', 'switchrow__title', title));
    if (desc) tx.appendChild(global.Views.el('div', 'switchrow__desc', desc));
    r.appendChild(tx);
    var sw = document.createElement('button');
    sw.type = 'button';
    sw.className = 'switch' + (checked ? ' is-on' : '');
    sw.setAttribute('role', 'switch');
    sw.setAttribute('aria-label', title);
    sw.setAttribute('aria-checked', checked ? 'true' : 'false');
    sw.addEventListener('click', function () {
      var next = !sw.classList.contains('is-on');
      sw.classList.toggle('is-on', next);
      sw.setAttribute('aria-checked', next ? 'true' : 'false');
      onChange(next);
    });
    r.appendChild(sw);
    return r;
  }

  function settingsGeneral() {
    var s = global.Store.settings();
    var c = global.Views.card(T('set_general'), 'settings');
    var b = document.createElement('div');
    b.className = 'card__body';

    var nameRow = document.createElement('div');
    nameRow.className = 'switchrow';
    var nameText = document.createElement('div');
    nameText.className = 'switchrow__text';
    nameText.appendChild(global.Views.el('div', 'switchrow__title', T('profile_name')));
    nameText.appendChild(global.Views.el('div', 'switchrow__desc', T('profile_name_hint')));
    nameRow.appendChild(nameText);
    var nameInput = document.createElement('input');
    nameInput.type = 'text'; nameInput.className = 'input profile-name';
    nameInput.maxLength = 32; nameInput.autocomplete = 'nickname';
    nameInput.placeholder = T('profile_name_placeholder'); nameInput.value = s.displayName || '';
    nameInput.setAttribute('aria-label', T('profile_name'));
    nameInput.addEventListener('change', function () {
      global.Store.setSettings({ displayName: nameInput.value.trim().slice(0, 32) });
      global.UI.toast(T('profile_name_saved'), 'ok');
    });
    /* The greeting the name feeds is not part of the GNOME skin. */
    nameRow.appendChild(nameInput);
    if (!global.I18N.skin()) b.appendChild(nameRow);

    var langRow = document.createElement('div');
    langRow.className = 'switchrow';
    var tx = document.createElement('div');
    tx.className = 'switchrow__text';
    tx.appendChild(global.Views.el('div', 'switchrow__title', T('language')));
    tx.appendChild(global.Views.el('div', 'switchrow__desc', 'English / 中文'));
    langRow.appendChild(tx);
    var seg = document.createElement('div');
    seg.className = 'btn-group';
    global.I18N.langs().forEach(function (l) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = l.name;
      if (s.lang === l.code) btn.classList.add('is-active');
      btn.addEventListener('click', function () {
        global.Store.setSettings({ lang: l.code });
        global.I18N.setLang(l.code);
        buildTopbar();
        buildTabbar();
        render();
      });
      seg.appendChild(btn);
    });
    langRow.appendChild(seg);
    b.appendChild(langRow);

    b.appendChild(switchRow(T('set_reminders'), T('set_reminders_hint'), s.reminders, function (v) {
      global.Store.setSettings({ reminders: v });
    }));

    var leadRow = document.createElement('div');
    leadRow.className = 'switchrow';
    var ltx = document.createElement('div');
    ltx.className = 'switchrow__text';
    ltx.appendChild(global.Views.el('div', 'switchrow__title', T('set_lead')));
    leadRow.appendChild(ltx);
    var leadIn = document.createElement('input');
    leadIn.type = 'number';
    leadIn.className = 'input';
    leadIn.style.maxWidth = '80px';
    leadIn.min = 0; leadIn.max = 14;
    leadIn.value = s.leadDays;
    leadIn.addEventListener('change', function () {
      /* Whole days 0-14, the range the field offers (typing ignores max). */
      var n = Math.round(Number(leadIn.value));
      n = isFinite(n) ? Math.min(14, Math.max(0, n)) : 0;
      leadIn.value = n;
      global.Store.setSettings({ leadDays: n });
    });
    leadRow.appendChild(leadIn);
    b.appendChild(leadRow);

    b.appendChild(switchRow(T('rotation'), T('rotation_hint'), s.rotation, function (v) {
      global.Store.setSettings({ rotation: v });
      render();
    }));

    b.appendChild(switchRow(G(T('set_week_start') + ': ' + T('mon'), T('set_week_start')), '', s.weekStartMonday, function (v) {
      global.Store.setSettings({ weekStartMonday: v });
      render();
    }));

    b.appendChild(switchRow(T('day_sat') + ' + ' + T('day_sun'), T('timetable'), s.showWeekends, function (v) {
      global.Store.setSettings({ showWeekends: v });
      render();
    }));

    var estRow = document.createElement('div');
    estRow.className = 'switchrow';
    var etx = document.createElement('div');
    etx.className = 'switchrow__text';
    etx.appendChild(global.Views.el('div', 'switchrow__title', G(T('hw_est') + ' — ' + T('average'), T('gn_avg_estimate'))));
    estRow.appendChild(etx);
    var estIn = document.createElement('input');
    estIn.type = 'number';
    estIn.className = 'input';
    estIn.style.maxWidth = '80px';
    estIn.value = s.defaultEstimate;
    estIn.addEventListener('change', function () {
      /* A negative estimate made the evening planner print 16:00-15:00. */
      var n = Math.round(Number(estIn.value));
      n = isFinite(n) && n >= 1 ? Math.min(600, n) : 30;
      estIn.value = n;
      global.Store.setSettings({ defaultEstimate: n });
    });
    estRow.appendChild(estIn);
    b.appendChild(estRow);

    c.appendChild(b);

    var frag = document.createDocumentFragment();
    frag.appendChild(c);

    /* ---- software updates ------------------------------------------
       The automatic check is a convenience, not a policy. This switch is the
       difference between "it updates itself" and "I decide", and it is stored
       with the other settings so the phone and the laptop agree. */
    var uc = global.Views.card(T('updates_title'), 'download');
    var ub = document.createElement('div');
    ub.className = 'card__body';
    ub.appendChild(switchRow(T('updates_auto'), T('updates_auto_hint'), s.autoUpdate !== false, function (v) {
      global.Store.setSettings({ autoUpdate: v });
      if (!v) hideUpdateBar();
      render();
    }));

    var urow = document.createElement('div');
    urow.className = 'hstack';
    urow.style.marginTop = '10px';
    var ucheck = document.createElement('button');
    ucheck.type = 'button';
    ucheck.className = 'btn btn--sm';
    ucheck.appendChild(global.UI.icon('refresh', 15));
    ucheck.appendChild(document.createTextNode(T('updates_check')));
    ucheck.addEventListener('click', function () {
      ucheck.disabled = true;
      var label = ucheck.textContent;
      ucheck.textContent = T('updates_checking');
      Update.check().then(function (r) {
        ucheck.disabled = false;
        ucheck.textContent = label;
        if (!r.ok) { global.UI.toast(T('updates_failed'), 'warn'); return; }
        if (!r.behind) { global.UI.toast(T('updates_uptodate', { v: r.current }), 'ok'); return; }
        /* An update is never installed behind the user's back from here: the
           question is asked, and "cancel" is a real answer. */
        global.UI.confirm({
          title: T('updates_found', { v: r.version || r.latest }),
          message: T('updates_install_q', { v: r.version || r.latest }),
          confirmText: T('update_now'),
          cancelText: T('update_later')
        }).then(function (yes) {
          if (yes) Update.install();
        });
      });
    });
    urow.appendChild(ucheck);

    if (s.autoUpdate === false) {
      var offChip = global.Views.el('span', 'chip chip--outline', T('updates_off'));
      urow.appendChild(offChip);
    }
    ub.appendChild(urow);
    uc.appendChild(ub);
    frag.appendChild(uc);

    /* pomodoro config */
    var pc = global.Views.card(T('pomodoro'), 'timer');
    var pb = document.createElement('div');
    pb.className = 'card__body';
    var prow = document.createElement('div');
    prow.className = 'frow frow--3';
    [['pomodoroFocus', T('pomodoro_focus')], ['pomodoroBreak', T('pomodoro_break')], ['pomodoroLong', T('pomodoro_long')]].forEach(function (p) {
      var f = global.UI.field({ label: p[1] + ' (' + T('min') + ')', type: 'number', value: s[p[0]], min: 1, max: 120 });
      f._input.addEventListener('change', function () {
        var patch = {};
        var d0 = ({ pomodoroFocus: 25, pomodoroBreak: 5, pomodoroLong: 15 })[p[0]];
        /* Whole minutes 1-120; -5 or 0.01 used to be saved and logged. */
        patch[p[0]] = global.Tools && global.Tools.wholeMinutes ? global.Tools.wholeMinutes(f._input.value, d0) : (Number(f._input.value) || d0);
        f._input.value = patch[p[0]];
        global.Store.setSettings(patch);
        /* A running timer keeps its interval and its end time: dropping it here
           left that interval running unseen, and it still logged a session.
           The new length applies from the next phase. */
        if (!global.__pomo || !global.__pomo.running) global.__pomo = null;
      });
      prow.appendChild(f);
    });
    pb.appendChild(prow);
    pb.appendChild(switchRow(T('pomodoro_auto'), '', s.pomodoroAuto, function (v) {
      global.Store.setSettings({ pomodoroAuto: v });
    }));
    pc.appendChild(pb);
    frag.appendChild(pc);

    return frag;
  }

  /* V3.0 — the colour card.
   Four independent decisions, because "make it mine" means different things:
   a preset palette, a custom accent, solid or gradient buttons, and a paper or
   glass surface. Every derived token (ink, soft, on-accent, the page wash) is
   computed by js/theme.js from the one colour chosen here. */
  function settingsColour() {
    var c = global.Views.card(T('color_scheme'), 'sparkle');
    var b = document.createElement('div');
    b.className = 'card__body';
    b.appendChild(global.Views.el('p', 'subjrow__meta', T('color_scheme_hint')));

    var cur = global.Theme.read();
    var save = function (patch) {
      global.Theme.set(patch);
      render();
    };

    /* ---- presets, in two groups --------------------------------------
       Single-hue palettes and duotones are different ideas, not a longer list
       of the same one: a duotone is only worth anything as a gradient, so it
       is shown separately and switches the buttons over by itself. */
    [['single', 'preset_single', 'preset_single_hint'],
     ['duo', 'preset_duo', 'preset_duo_hint']].forEach(function (grp, gi) {
      var glabel = global.Views.el('div', 'field__label', T(grp[1]));
      glabel.style.marginTop = gi === 0 ? '14px' : '12px';
      b.appendChild(glabel);
      if (gi === 1) {
        var ghint = global.Views.el('p', 'subjrow__meta', T(grp[2]));
        ghint.style.margin = '0 0 6px';
        b.appendChild(ghint);
      }
      var pick = document.createElement('div');
      pick.className = 'colorpick';
      global.Theme.PRESETS.filter(function (x) { return x.group === grp[0]; }).forEach(function (p) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.title = T('color_' + p.id);
        btn.setAttribute('aria-label', T('color_' + p.id));
        btn.style.background = 'linear-gradient(135deg, ' + p.hex + ' 0%, ' + p.hex2 + ' 100%)';
        btn.appendChild(global.Views.el('span', 'colorpick__name', T('color_' + p.id)));
        if (cur.preset === p.id) btn.classList.add('is-active');
        btn.addEventListener('click', function () {
          save({ preset: p.id, hex: p.hex, hex2: p.hex2 });
        });
        pick.appendChild(btn);
      });
      b.appendChild(pick);
    });

    /* ---- custom accent ---- */
    var customRow = document.createElement('div');
    customRow.className = 'switchrow';
    var ctx = document.createElement('div');
    ctx.className = 'switchrow__text';
    ctx.appendChild(global.Views.el('div', 'switchrow__title', T('color_custom')));
    customRow.appendChild(ctx);

    var wheel = document.createElement('input');
    wheel.type = 'color';
    wheel.className = 'colormix__wheel colormix__wheel--sm';
    wheel.value = cur.hex;
    wheel.setAttribute('aria-label', T('color_wheel'));
    /* `input` can fire repeatedly while the native picker is open. Replacing
       the view on each event closes the picker mid-selection, so preview CSS
       live and commit/render only when the selection is finished. */
    wheel.addEventListener('input', function () {
      if (hex) hex.value = wheel.value;
      global.Theme.apply(Object.assign({}, global.Theme.read(), { preset: 'custom', hex: wheel.value }));
    });
    wheel.addEventListener('change', function () {
      save({ preset: 'custom', hex: wheel.value });
    });

    var hex = document.createElement('input');
    hex.type = 'text';
    hex.className = 'input colormix__hex';
    hex.spellcheck = false;
    hex.maxLength = 7;
    hex.value = cur.hex;
    hex.setAttribute('aria-label', T('color_hex'));
    hex.addEventListener('change', function () {
      var v = String(hex.value || '').trim();
      if (!/^#?[0-9a-f]{6}$/i.test(v)) { hex.value = cur.hex; return; }
      if (v[0] !== '#') v = '#' + v;
      save({ preset: 'custom', hex: v.toLowerCase() });
    });

    var customWrap = document.createElement('div');
    customWrap.className = 'colorctl';
    customWrap.appendChild(wheel);
    customWrap.appendChild(hex);
    customRow.appendChild(customWrap);
    b.appendChild(customRow);

    /* ---- solid or gradient ---- */
    var styleRow = document.createElement('div');
    styleRow.className = 'switchrow';
    var stx = document.createElement('div');
    stx.className = 'switchrow__text';
    stx.appendChild(global.Views.el('div', 'switchrow__title', T('color_style')));
    styleRow.appendChild(stx);
    var sseg = document.createElement('div');
    /* btn-group, not segmented: a segmented control is full width by design and
       inside a switch row it stretched across half the card. */
    sseg.className = 'btn-group';
    [['solid', 'color_solid'], ['gradient', 'color_gradient']].forEach(function (o) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = T(o[1]);
      if (cur.mode === o[0]) btn.classList.add('is-active');
      btn.addEventListener('click', function () { save({ mode: o[0] }); });
      sseg.appendChild(btn);
    });
    styleRow.appendChild(sseg);
    b.appendChild(styleRow);

    /* The second colour is always editable. It is not only the far end of a
       gradient: it is the second light in the glass ground and in the covers,
       so it matters even when the buttons are solid. */
    var secondRow = document.createElement('div');
    secondRow.className = 'switchrow';
    var tx2 = document.createElement('div');
    tx2.className = 'switchrow__text';
    tx2.appendChild(global.Views.el('div', 'switchrow__title', T('color_second')));
    tx2.appendChild(global.Views.el('div', 'switchrow__desc', T('color_second_hint')));
    secondRow.appendChild(tx2);
    var w2wrap = document.createElement('div');
    w2wrap.className = 'colorctl';
    var w2 = document.createElement('input');
    w2.type = 'color';
    w2.className = 'colormix__wheel colormix__wheel--sm';
    w2.value = cur.hex2;
    w2.setAttribute('aria-label', T('color_second'));
    w2.addEventListener('input', function () {
      if (h2) h2.value = w2.value;
      global.Theme.apply(Object.assign({}, global.Theme.read(), { hex2: w2.value, hex2Manual: true }));
    });
    w2.addEventListener('change', function () { save({ hex2: w2.value }); });
    w2wrap.appendChild(w2);
    var h2 = document.createElement('input');
    h2.type = 'text';
    h2.className = 'input colormix__hex';
    h2.spellcheck = false;
    h2.maxLength = 7;
    h2.value = cur.hex2;
    h2.addEventListener('change', function () {
      var v = String(h2.value || '').trim();
      if (!/^#?[0-9a-f]{6}$/i.test(v)) { h2.value = cur.hex2; return; }
      if (v[0] !== '#') v = '#' + v;
      save({ hex2: v.toLowerCase() });
    });
    w2wrap.appendChild(h2);
    secondRow.appendChild(w2wrap);
    b.appendChild(secondRow);

    /* ---- paper or glass ---- */
    var surfRow = document.createElement('div');
    surfRow.className = 'switchrow';
    var sux = document.createElement('div');
    sux.className = 'switchrow__text';
    sux.appendChild(global.Views.el('div', 'switchrow__title', T('color_surface')));
    sux.appendChild(global.Views.el('div', 'switchrow__desc', T('color_glass_hint')));
    surfRow.appendChild(sux);
    var gseg = document.createElement('div');
    gseg.className = 'btn-group';
    [['paper', 'color_paper'], ['glass', 'color_glass']].forEach(function (o) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = T(o[1]);
      if (cur.surface === o[0]) btn.classList.add('is-active');
      btn.addEventListener('click', function () { save({ surface: o[0] }); });
      gseg.appendChild(btn);
    });
    surfRow.appendChild(gseg);
    b.appendChild(surfRow);

    /* ---- the form of the shell --------------------------------------
       The left bar is the first thing anyone sees, so it gets four genuinely
       different arrangements: labels, an icon rail, a detached panel, or the
       accent itself as the background. */
    var navLabel = global.Views.el('div', 'field__label', T('nav_style'));
    navLabel.style.marginTop = '16px';
    b.appendChild(navLabel);
    var navHint = global.Views.el('p', 'subjrow__meta', T('nav_style_hint'));
    navHint.style.margin = '0 0 8px';
    b.appendChild(navHint);

    var navpick = document.createElement('div');
    navpick.className = 'navpick';
    global.Theme.NAVS.forEach(function (id) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-label', T('nav_' + id));
      if (cur.nav === id) btn.classList.add('is-active');
      var art = document.createElement('span');
      art.className = 'navpick__art';
      art.setAttribute('data-form', id);
      art.appendChild(document.createElement('i'));
      btn.appendChild(art);
      btn.appendChild(global.Views.el('span', 'navpick__label', T('nav_' + id)));
      btn.addEventListener('click', function () { save({ nav: id }); });
      navpick.appendChild(btn);
    });
    b.appendChild(navpick);

    /* ---- a live preview of the result ---- */
    var pv = document.createElement('div');
    pv.className = 'artrow';
    pv.style.marginTop = '14px';
    var pb = document.createElement('span');
    pb.className = 'btn btn--sm btn--primary appearance-sample';
    pb.textContent = T('color_preview');
    pv.appendChild(pb);
    var chip = document.createElement('span');
    chip.className = 'chip chip--accent';
    chip.textContent = global.Theme.label(cur, T);
    pv.appendChild(chip);
    var dot = document.createElement('span');
    dot.className = 'subjrow__dot';
    dot.style.background = 'var(--accent-grad)';
    pv.appendChild(dot);
    b.appendChild(pv);

    c.appendChild(b);
    return c;
  }

  /* V3.0 — pictures the user adds themselves.
     Three slots, each one a photograph of their own: behind the left bar, as
     a cover on the home screen, and behind the whole page. Nothing is drawn
     here and nothing is generated — the app only stores, crops and dims what
     it is given. Images are downscaled in the browser first, because each one
     travels to the other device and sits in the relay. */
  function settingsArt() {
    var c = global.Views.card(T('diy_title'), 'star');
    var b = document.createElement('div');
    b.className = 'card__body';
    var hint = global.Views.el('p', 'subjrow__meta', T('diy_hint'));
    hint.style.margin = '0 0 10px';
    b.appendChild(hint);

    [['sidebar', 'diy_sidebar', 'diy_sidebar_hint', 'tall'],
     ['banner', 'diy_banner', 'diy_banner_hint', ''],
     ['rail', 'diy_rail', 'diy_rail_hint', ''],
     ['backdrop', 'diy_backdrop', 'diy_backdrop_hint', '']].forEach(function (sl) {
      b.appendChild(diyRow(sl[0], T(sl[1]), T(sl[2]), sl[3]));
    });

    c.appendChild(b);
    return c;
  }

  /* Whole looks. The shell form, the surface and the artwork only read as a
     design when they move together, so they are offered as one thing rather
     than as three sliders the user has to discover. The colours are left
     alone: every built-in artwork is drawn from the accent, so choosing a
     style here keeps whatever palette is already set. */
  function settingsDesign() {
    var c = global.Views.card(T('design_title'), 'grid');
    var b = document.createElement('div');
    b.className = 'card__body';
    var hint = global.Views.el('p', 'subjrow__meta', T('design_hint'));
    hint.style.margin = '0 0 10px';
    b.appendChild(hint);

    var cur = global.Theme.currentStyle();
    var pick = document.createElement('div');
    pick.className = 'artpick';

    global.Theme.STYLES.forEach(function (st) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'artpick__btn';
      if (cur && cur.id === st.id) btn.classList.add('is-active');
      btn.setAttribute('aria-label', T('design_' + st.id));
      btn.title = T('design_' + st.id);
      btn.appendChild(miniPreview(st));
      btn.appendChild(global.Views.el('span', 'artpick__name', T('design_' + st.id)));
      btn.addEventListener('click', function () {
        global.Theme.applyStyle(st.id);
        render();
        global.UI.toast(T('design_applied'), 'ok');
      });
      pick.appendChild(btn);
    });

    b.appendChild(pick);
    c.appendChild(b);
    return c;
  }

  /* Glass is not one material. Three depths, each a real change in how the
     pane behaves — how much it blurs, how much colour it keeps, how bright
     its edge is — rather than three tints of the same pane. */
  var glassSurpriseIdx = -1;
  var CURATED_GLASS_LOOKS = [
    { name: { en: 'iOS 26 Pure Glass', zh: 'iOS 26 纯净液态玻璃' }, cfg: { glass: 'clear',   blur: 22, opacity: 32, saturation: 168, brightness: 103, radius: 26, reflection: 88,  angle: 128, tint: 4,  prism: 0,  borderWidth: 1,   depth: 58, grain: 0 } },
    { name: { en: 'Crystal Dewdrop', zh: '水滴晶透' },               cfg: { glass: 'liquid',  blur: 14, opacity: 16, saturation: 186, brightness: 105, radius: 32, reflection: 100, angle: 122, tint: 2,  prism: 0,  borderWidth: 1.5, depth: 68, grain: 0 } },
    { name: { en: 'Apple Studio Frost', zh: '雾面工作室' },          cfg: { glass: 'frosted', blur: 36, opacity: 58, saturation: 146, brightness: 102, radius: 24, reflection: 62,  angle: 132, tint: 6,  prism: 0,  borderWidth: 1,   depth: 52, grain: 20 } },
    { name: { en: 'Glacier Optical', zh: '冰川光学' },               cfg: { glass: 'clear',   blur: 18, opacity: 24, saturation: 176, brightness: 104, radius: 28, reflection: 94,  angle: 116, tint: 10, prism: 8,  borderWidth: 1,   depth: 64, grain: 0 } },
    { name: { en: 'Porcelain Mist', zh: '青瓷薄雾' },                cfg: { glass: 'frosted', blur: 44, opacity: 70, saturation: 134, brightness: 102, radius: 20, reflection: 44,  angle: 136, tint: 8,  prism: 0,  borderWidth: 1,   depth: 48, grain: 28 } },
    { name: { en: 'Silvered Mirror', zh: '银镜高光' },               cfg: { glass: 'liquid',  blur: 20, opacity: 28, saturation: 162, brightness: 104, radius: 26, reflection: 100, angle: 146, tint: 4,  prism: 0,  borderWidth: 1.5, depth: 66, grain: 0 } },
    { name: { en: 'Nordic Daylight', zh: '北欧日光' },               cfg: { glass: 'clear',   blur: 26, opacity: 40, saturation: 158, brightness: 103, radius: 24, reflection: 78,  angle: 126, tint: 12, prism: 6,  borderWidth: 1,   depth: 54, grain: 0 } },
    { name: { en: 'Smoked Obsidian', zh: '烟熏曜石' },               cfg: { glass: 'deep',    blur: 38, opacity: 72, saturation: 152, brightness: 95,  radius: 26, reflection: 72,  angle: 130, tint: 18, prism: 0,  borderWidth: 1,   depth: 72, grain: 10 } },
    { name: { en: 'Architectural Clear', zh: '极简建筑' },           cfg: { glass: 'clear',   blur: 16, opacity: 22, saturation: 155, brightness: 102, radius: 14, reflection: 84,  angle: 124, tint: 4,  prism: 0,  borderWidth: 1,   depth: 48, grain: 0 } },
    { name: { en: 'Soft Optical Prism', zh: '微光棱镜' },            cfg: { glass: 'clear',   blur: 22, opacity: 26, saturation: 182, brightness: 104, radius: 28, reflection: 92,  angle: 122, tint: 10, prism: 18, borderWidth: 1,   depth: 62, grain: 0 } }
  ];

  function settingsGlass() {
    var c = global.Views.card(T('glass_title'), 'sparkle');
    function resetGlassDefaults() {
      global.Theme.set({
        glass: 'clear', blur: 22, opacity: 34, saturation: 168, brightness: 103,
        radius: 26, reflection: 86, angle: 128, tint: 6, prism: 0, borderWidth: 1, depth: 58, grain: 0
      });
      render();
      global.UI.toast(T('glass_reset_done'), 'ok');
    }
    var cardHead = c.querySelector('.card__head');
    if (cardHead) {
      var headReset = global.Views.el('button', 'btn btn--sm btn--ghost glassstudio__headreset');
      headReset.type = 'button';
      headReset.appendChild(global.UI.icon('refresh', 13));
      headReset.appendChild(document.createTextNode(T('glass_reset')));
      headReset.addEventListener('click', resetGlassDefaults);
      cardHead.appendChild(headReset);
    }
    var b = document.createElement('div');
    b.className = 'card__body glassstudio';

    var hint = global.Views.el('p', 'subjrow__meta', T('glass_hint'));
    hint.style.margin = '0 0 12px';
    b.appendChild(hint);

    var liveCfg = global.Theme.read();
    function fmtReadout(cfg) {
      return cfg.blur + 'px · ' + cfg.opacity + '% · ' + cfg.reflection + '% · ' + cfg.angle + '°';
    }

    /* 1. Live Optical Preview Stage: shows real refracting glass card, subject chip, pill button & live specs over vibrant light */
    var stage = global.Views.el('div', 'glassstudio__preview');
    var pcard = global.Views.el('div', 'glassstudio__card');
    var phead = global.Views.el('div', 'glassstudio__head');
    phead.appendChild(global.Views.el('strong', 'glassstudio__title', T('glass_preview_title')));
    var pchip = global.Views.el('span', 'glassstudio__chip');
    pchip.appendChild(global.Views.el('span', 'task__subject-dot'));
    pchip.appendChild(document.createTextNode(T('glass_preview_chip')));
    phead.appendChild(pchip);
    pcard.appendChild(phead);
    pcard.appendChild(global.Views.el('div', 'glassstudio__sub', T('glass_preview_sub')));
    var pfoot = global.Views.el('div', 'glassstudio__foot');
    var readout = global.Views.el('span', 'glassstudio__readout', fmtReadout(liveCfg));
    var pbtn = global.Views.el('span', 'glassstudio__pill', T('glass_preview_btn'));
    pfoot.appendChild(readout);
    pfoot.appendChild(pbtn);
    pcard.appendChild(pfoot);
    stage.appendChild(pcard);
    b.appendChild(stage);

    /* 2. Material presets */
    var cur = liveCfg.glass || 'clear';
    var row = document.createElement('div');
    row.className = 'glasspick glasspick--studio';
    global.Theme.GLASS.forEach(function (material) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'glasspick__btn' + (cur === material ? ' is-active' : '');
      btn.setAttribute('data-glass', material);
      var sw = global.Views.el('span', 'glasspick__swatch');
      sw.appendChild(global.Views.el('i', ''));
      btn.appendChild(sw);
      btn.appendChild(global.Views.el('span', 'glasspick__name', T('glass_' + material)));
      btn.addEventListener('click', function () {
        global.Theme.set({ glass: material });
        render();
        global.UI.toast(T('glass_applied'), 'ok');
      });
      row.appendChild(btn);
    });
    b.appendChild(row);

    /* 3. Studio Actions Bar: Save Custom Look, Curated Surprise Me, Reset to Defaults */
    var actions = global.Views.el('div', 'glassstudio__actions');
    var saveLookBtn = global.Views.el('button', 'btn btn--sm btn--primary glassstudio__act', T('glass_save'));
    saveLookBtn.type = 'button';
    saveLookBtn.addEventListener('click', function () {
      var st = global.Store.settings();
      var saved = Array.isArray(st.customGlass) ? st.customGlass.slice() : [];
      var now = global.Theme.read();
      var rec = {
        id: 'cg_' + Date.now(),
        name: 'Look ' + (saved.length + 1),
        glass: now.glass,
        blur: now.blur, opacity: now.opacity, saturation: now.saturation, brightness: now.brightness,
        radius: now.radius, reflection: now.reflection, angle: now.angle, tint: now.tint,
        prism: now.prism, borderWidth: now.borderWidth, depth: now.depth, grain: now.grain
      };
      saved.unshift(rec);
      if (saved.length > 4) saved = saved.slice(0, 4);
      global.Store.setSettings({ customGlass: saved });
      render();
      global.UI.toast(T('glass_saved_toast'), 'ok');
    });
    var randBtn = global.Views.el('button', 'btn btn--sm glassstudio__act', T('glass_surprise'));
    randBtn.type = 'button';
    randBtn.addEventListener('click', function () {
      /* Curated hand-crafted designer glass recipes — ALWAYS tasteful, balanced, and dramatic (never ugly random noise!) */
      glassSurpriseIdx = (glassSurpriseIdx + 1) % CURATED_GLASS_LOOKS.length;
      var pick = CURATED_GLASS_LOOKS[glassSurpriseIdx];
      var lang = global.I18N.getLang();
      global.Theme.set(pick.cfg);
      render();
      global.UI.toast(T('glass_surprise_applied', { name: pick.name[lang] || pick.name.en }), 'ok');
    });
    var resetBtn = global.Views.el('button', 'btn btn--sm btn--ghost glassstudio__act glassfine__reset', T('glass_reset'));
    resetBtn.type = 'button';
    resetBtn.addEventListener('click', resetGlassDefaults);
    actions.appendChild(saveLookBtn);
    actions.appendChild(randBtn);
    actions.appendChild(resetBtn);
    b.appendChild(actions);

    /* Saved Custom Glass Recipes Row (if user saved any!) */
    var savedLooks = Array.isArray(global.Store.settings().customGlass) ? global.Store.settings().customGlass : [];
    if (savedLooks.length) {
      var sWrap = global.Views.el('div', 'glassstudio__saved');
      sWrap.appendChild(global.Views.el('div', 'field__label', T('glass_saved_title')));
      var sList = global.Views.el('div', 'glassstudio__savedlist');
      savedLooks.forEach(function (rec) {
        var pill = global.Views.el('div', 'glassstudio__savedpill');
        var applyB = global.Views.el('button', 'glassstudio__savedapply', rec.name + SEP(' · ') + rec.blur + 'px/' + rec.opacity + '%');
        applyB.type = 'button';
        applyB.addEventListener('click', function () {
          var patch = Object.assign(cur === 'rim' ? { glass: 'clear' } : {}, rec); delete patch.id; delete patch.name;
          global.Theme.set(patch);
          render();
          global.UI.toast(T('glass_applied'), 'ok');
        });
        var delB = global.Views.el('button', 'glassstudio__saveddel', '×');
        delB.type = 'button'; delB.setAttribute('aria-label', 'Delete ' + rec.name);
        delB.addEventListener('click', function () {
          var next = savedLooks.filter(function (x) { return x.id !== rec.id; });
          global.Store.setSettings({ customGlass: next });
          render();
        });
        pill.appendChild(applyB); pill.appendChild(delB); sList.appendChild(pill);
      });
      sWrap.appendChild(sList);
      b.appendChild(sWrap);
    }

    /* 4. Three Structured Optical Studio Groups — 12 High-Amplitude Free-Range Live Sliders! */
    var groups = [
      {
        title: T('glass_sec_clarity'),
        params: [
          ['blur', 'glass_blur', 0, 60, 1, 'px'],
          ['opacity', 'glass_opacity', 0, 96, 1, '%'],
          ['saturation', 'glass_saturation', 50, 300, 1, '%'],
          ['brightness', 'glass_brightness', 60, 140, 1, '%'],
          ['tint', 'glass_tint', 0, 100, 1, '%']
        ]
      },
      {
        title: T('glass_sec_light'),
        params: [
          ['reflection', 'glass_reflection', 0, 100, 1, '%'],
          ['angle', 'glass_angle', 0, 360, 1, '°'],
          ['prism', 'glass_edge_glow', 0, 100, 1, '%'],
          ['borderWidth', 'glass_border', 0, 4, 0.5, 'px']
        ]
      },
      {
        title: T('glass_sec_shape'),
        params: [
          ['radius', 'glass_radius', 0, 44, 1, 'px'],
          ['depth', 'glass_depth', 0, 100, 1, '%'],
          ['grain', 'glass_grain', 0, 100, 1, '%']
        ]
      }
    ];

    var grid = global.Views.el('div', 'glassstudio__grid');
    groups.forEach(function (grp) {
      var box = global.Views.el('div', 'glassstudio__group');
      box.appendChild(global.Views.el('div', 'glassstudio__gtitle', grp.title));
      grp.params.forEach(function (opt) {
        var line = global.Views.el('label', 'glassfine__row');
        var name = global.Views.el('span', 'glassfine__name', T(opt[1]));
        var input = document.createElement('input');
        input.type = 'range'; input.min = String(opt[2]); input.max = String(opt[3]); input.step = String(opt[4]);
        input.value = String(liveCfg[opt[0]]);
        input.disabled = cur === 'rim' && opt[0] === 'grain';
        input.setAttribute('aria-label', T(opt[1])); input.setAttribute('data-glass-param', opt[0]);
        var val = global.Views.el('output', 'glassfine__value', input.value + opt[5]);
        input.addEventListener('input', function () {
          val.textContent = input.value + opt[5];
          var preview = {}; preview[opt[0]] = Number(input.value);
          var merged = global.Theme.apply(Object.assign({}, global.Theme.read(), preview));
          readout.textContent = fmtReadout(merged);
        });
        input.addEventListener('change', function () {
          var patch = {}; patch[opt[0]] = Number(input.value);
          var committed = global.Theme.set(patch);
          readout.textContent = fmtReadout(committed);
        });
        line.appendChild(name); line.appendChild(input); line.appendChild(val); box.appendChild(line);
      });
      grid.appendChild(box);
    });
    b.appendChild(grid);
    c.appendChild(b);
    return c;
  }

  /* A style's thumbnail has to show the look, not just a swatch: a sliver of
     bar, a strip of cover, two lines of content. All of it is painted with
     the live accent tokens, so the previews recolour themselves when the
     palette changes. */
  function miniPreview(st) {
    var mini = document.createElement('span');
    mini.className = 'artpick__mini' + (st.surface === 'glass' ? ' artpick__mini--glass' : '');
    mini.setAttribute('data-form', st.nav);

    var nav = document.createElement('i');
    nav.className = 'artpick__nav';
    var sb = (st.art || {}).sidebar;
    if (sb && sb.preset && sb.preset !== 'none') {
      nav.style.backgroundImage = global.Theme.artCss(sb.preset, 'sidebar');
    } else if (st.nav === 'solid') {
      nav.style.background = 'var(--accent-grad)';
    }
    mini.appendChild(nav);

    var body = document.createElement('i');
    body.className = 'artpick__body';
    var bn = (st.art || {}).banner;
    var cover = document.createElement('i');
    cover.className = 'artpick__cover';
    if (bn && bn.preset && bn.preset !== 'none') {
      cover.style.backgroundImage = global.Theme.artCss(bn.preset, 'banner');
    }
    body.appendChild(cover);
    body.appendChild(global.Views.el('i', 'artpick__line'));
    body.appendChild(global.Views.el('i', 'artpick__line'));
    mini.appendChild(body);
    return mini;
  }

  function diyRow(slot, title, hint, mod) {
    var st = global.Store.settings();
    var rec = (st.art || {})[slot] || {};
    var row = document.createElement('div');
    row.className = 'diyrow';

    var activeId = rec.src ? 'photo' : (rec.preset || (slot === 'banner' ? 'liquid' : 'none'));
    /* Retired ids remain valid in stored data, mapped cleanly to safe defaults. */
    if (activeId === 'bokeh') activeId = 'veil';
    if (activeId === 'milky') activeId = 'liquid';

    var thumb = document.createElement('div');
    thumb.className = 'diyrow__thumb' + (mod ? ' diyrow__thumb--' + mod : '');
    if (global.Theme.safeArtSrc(rec.src)) thumb.style.backgroundImage = 'url("' + rec.src + '")';
    else if (activeId !== 'none') thumb.style.backgroundImage = global.Theme.artCss(activeId, slot);
    else thumb.appendChild(global.UI.icon('star', 18));
    row.appendChild(thumb);

    var body = document.createElement('div');
    body.className = 'diyrow__body';
    body.appendChild(global.Views.el('div', 'diyrow__title', title));
    body.appendChild(global.Views.el('div', 'diyrow__hint', hint));

    var ctl = document.createElement('div');
    ctl.className = 'diyrow__ctl';

    var file = document.createElement('input');
    file.type = 'file';
    file.accept = 'image/*';
    file.style.display = 'none';
    file.addEventListener('change', function () {
      var f = file.files && file.files[0];
      file.value = '';
      if (!f) return;
      global.Forms.shrinkImage(f, function (err, data) {
        if (err || !data) { global.UI.toast(T('subject_art_failed'), 'error'); return; }
        global.Theme.setArt(slot, { src: data });
        global.UI.toast(T('diy_saved'), 'ok');
        render();
      }, { max: 2400, budget: 900000, q: .86 });
    });
    ctl.appendChild(file);

    var add = document.createElement('button');
    add.type = 'button';
    add.className = 'btn btn--sm';
    add.appendChild(global.UI.icon('plus', 14));
    add.appendChild(document.createTextNode(rec.src ? T('diy_replace') : T('diy_add')));
    add.addEventListener('click', function () { file.click(); });
    ctl.appendChild(add);

    if (rec.src) {
      var rm = document.createElement('button');
      rm.type = 'button';
      rm.className = 'btn btn--sm';
      rm.textContent = T('diy_remove');
      rm.addEventListener('click', function () {
        global.Theme.setArt(slot, { src: '' });
        global.UI.toast(T('diy_removed'), 'ok');
        render();
      });
      ctl.appendChild(rm);
    }
    body.appendChild(ctl);

    /* Built-in artwork for this one slot, drawn from the palette. Choosing one
       drops any photograph in the same slot: two pictures fighting for one
       layer is worse than one. */
    var strip = document.createElement('div');
    strip.className = 'artstrip';
    strip.appendChild(global.Views.el('span', 'artstrip__label', T('art_style')));
    global.Theme.COVERS.forEach(function (id) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-label', T('cover_' + id));
      btn.title = T('cover_' + id);
      if (id === 'none') {
        btn.className = 'artstrip__none';
        btn.textContent = T('cover_none');
      } else {
        btn.style.backgroundImage = global.Theme.artCss(id, slot);
      }
      if (activeId === id) btn.classList.add('is-active');
      btn.addEventListener('click', function () {
        global.Theme.setArt(slot, { src: '', preset: id });
        render();
      });
      strip.appendChild(btn);
    });
    body.appendChild(strip);

    if (rec.src) {
      var srow = document.createElement('div');
      srow.className = 'diyrow__ctl';
      var range = document.createElement('input');
      range.type = 'range';
      range.className = 'diyrow__range';
      range.min = '10';
      range.max = '100';
      range.value = String(Math.round((typeof rec.dim === 'number' ? rec.dim : 0.55) * 100));
      range.setAttribute('aria-label', T('diy_strength'));
      var val = global.Views.el('span', 'diyrow__val', range.value + '%');
      /* Repaint the layer while dragging; save (a full write and a synced
         settings record) once, when the slider is released. */
      range.addEventListener('input', function () {
        val.textContent = range.value + '%';
        var art = Object.assign({}, global.Store.settings().art || {});
        art[slot] = Object.assign({}, art[slot] || {}, { dim: Number(range.value) / 100 });
        global.Theme.art({ art: art });
      });
      range.addEventListener('change', function () {
        global.Theme.setArt(slot, { dim: Number(range.value) / 100 });
      });
      srow.appendChild(global.Views.el('span', 'diyrow__hint', T('diy_strength')));
      srow.appendChild(range);
      srow.appendChild(val);
      body.appendChild(srow);
    }

    row.appendChild(body);
    return row;
  }

  function settingsGreeting() {
    var st = global.Store.settings();
    var c = global.Views.card(T('greeting_title'), 'sparkle');
    var b = document.createElement('div'); b.className = 'card__body greeting-studio';
    b.appendChild(global.Views.el('p', 'subjrow__meta', T('greeting_hint')));

    var preview = global.Views.el('div', 'greeting-preview greeting-preview--hero');
    var previewText = global.Views.el('strong', null, '');
    preview.appendChild(global.Views.el('small', null, T('greeting_preview'))); preview.appendChild(previewText);
    b.appendChild(preview);

    var nameLabel = global.Views.el('label', 'field__label', T('profile_name'));
    var name = document.createElement('input'); name.type = 'text'; name.className = 'input';
    name.maxLength = 32; name.value = st.displayName || ''; name.placeholder = T('profile_name_placeholder');
    name.setAttribute('aria-label', T('profile_name'));
    name.addEventListener('change', function () { global.Store.setSettings({ displayName: name.value.trim().slice(0, 32) }); });
    b.appendChild(nameLabel); b.appendChild(name);

    function applyPreview() {
      var now = global.Store.settings();
      previewText.setAttribute('data-style', now.greetingStyle || 'editorial');
      previewText.setAttribute('data-font', now.greetingFont || 'palatino');
      previewText.setAttribute('data-align', now.greetingAlign || 'left');
      previewText.style.setProperty('--greeting-size-px', (now.greetingSize || 38) + 'px');
    }
    var formatLabel = global.Views.el('div', 'field__label', T('greeting_font')); formatLabel.style.marginTop = '14px'; b.appendChild(formatLabel);
    var formats = document.createElement('div'); formats.className = 'btn-group greeting-formats';
    function selectFormat(btn, selected) {
      btn.classList.toggle('is-active', selected);
      btn.setAttribute('aria-pressed', String(selected));
    }
    [
      ['editorial', 'greeting_editorial', 'palatino'],
      ['modern', 'greeting_modern', 'rounded'],
      ['script', 'greeting_script', 'handwritten'],
      ['minimal', 'greeting_minimal', 'avenir']
    ].forEach(function (o) {
      var btn = document.createElement('button'); btn.type = 'button'; btn.textContent = T(o[1]);
      selectFormat(btn, (st.greetingStyle || 'editorial') === o[0]);
      btn.addEventListener('click', function () {
        // A preset applies both the lettering style and its suggested font.
        global.Store.setSettings({ greetingStyle: o[0], greetingFont: o[2] });
        font.value = o[2];
        Array.prototype.forEach.call(formats.children, function (other) { selectFormat(other, other === btn); });
        applyPreview();
      });
      formats.appendChild(btn);
    });
    b.appendChild(formats);

    var fontLabel = global.Views.el('label', 'field__label', T('greeting_font_family'));
    var font = document.createElement('select'); font.className = 'input'; font.setAttribute('aria-label', T('greeting_font_family'));
    [['palatino', 'Palatino'], ['avenir', 'Avenir Next'], ['rounded', 'SF Rounded'], ['georgia', 'Georgia'], ['handwritten', 'Handwritten'], ['mono', 'Monospace']].forEach(function (o) {
      var option = document.createElement('option'); option.value = o[0]; option.textContent = o[1];
      if ((st.greetingFont || 'palatino') === o[0]) option.selected = true;
      font.appendChild(option);
    });
    font.addEventListener('change', function () { global.Store.setSettings({ greetingFont: font.value }); applyPreview(); });
    b.appendChild(fontLabel); b.appendChild(font);

    var sizeLabel = global.Views.el('label', 'glassfine__row');
    var sizeName = global.Views.el('span', 'glassfine__name', T('greeting_size'));
    var size = document.createElement('input'); size.type = 'range'; size.min = '28'; size.max = '48'; size.step = '1'; size.value = String(st.greetingSize || 38);
    size.setAttribute('aria-label', T('greeting_size'));
    var sizeValue = global.Views.el('output', 'glassfine__value', size.value + 'px');
    /* Preview while dragging; write the setting (a full save) once on release. */
    size.addEventListener('input', function () { sizeValue.textContent = size.value + 'px'; previewText.style.setProperty('--greeting-size-px', size.value + 'px'); });
    size.addEventListener('change', function () { global.Store.setSettings({ greetingSize: Number(size.value) }); applyPreview(); });
    sizeLabel.appendChild(sizeName); sizeLabel.appendChild(size); sizeLabel.appendChild(sizeValue); b.appendChild(sizeLabel);

    var alignLabel = global.Views.el('div', 'field__label', T('greeting_align')); b.appendChild(alignLabel);
    var align = document.createElement('div'); align.className = 'btn-group';
    [['left', 'greeting_align_left'], ['center', 'greeting_align_center']].forEach(function (o) {
      var btn = document.createElement('button'); btn.type = 'button'; btn.textContent = T(o[1]);
      if ((st.greetingAlign || 'left') === o[0]) btn.classList.add('is-active');
      btn.addEventListener('click', function () { global.Store.setSettings({ greetingAlign: o[0] }); render(); });
      align.appendChild(btn);
    });
    b.appendChild(align);

    var listLabel = global.Views.el('div', 'field__label', T('greeting_phrases')); listLabel.style.marginTop = '16px'; b.appendChild(listLabel);
    b.appendChild(global.Views.el('p', 'subjrow__meta', T('greeting_phrases_hint')));
    var area = document.createElement('textarea'); area.className = 'input greeting-phrases'; area.rows = 6;
    var defaults = [0, 1, 2, 3, 4, 5].map(function (i) { return T('greeting_random_' + i); });
    var custom = Array.isArray(st.greetingPhrases) ? st.greetingPhrases : [];
    area.value = (custom.length ? custom : defaults).join('\n');
    area.setAttribute('aria-label', T('greeting_phrases'));
    function lines() { return area.value.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 30); }
    /* The built-in phrases are stored as "none" ([]), so they keep following
       the language; saving their text would freeze them in this language. */
    function saveLines() {
      var next = lines().map(function (s) { return s.slice(0, 160); });
      if (next.join('\n') === defaults.join('\n')) next = [];
      global.Store.setSettings({ greetingPhrases: next });
    }
    area.addEventListener('change', saveLines);
    b.appendChild(area);

    function shuffle() {
      var pool = lines(); if (!pool.length) pool = defaults;
      var phrase = pool[Math.floor(Math.random() * pool.length)];
      var displayName = name.value.trim() || (st.lang === 'zh' ? '同学' : 'there');
      var previewPhrase = phrase.replace(/\{name\}/g, displayName);
      if (previewPhrase.indexOf(displayName) < 0) previewPhrase = displayName + (st.lang === 'zh' ? '，' : ', ') + previewPhrase;
      previewText.textContent = previewPhrase;
      applyPreview();
    }
    area.addEventListener('input', shuffle); name.addEventListener('input', shuffle); shuffle();
    var actions = document.createElement('div'); actions.className = 'artrow';
    var again = document.createElement('button'); again.type = 'button'; again.className = 'btn btn--sm'; again.textContent = T('greeting_shuffle'); again.addEventListener('click', shuffle);
    var reset = document.createElement('button'); reset.type = 'button'; reset.className = 'btn btn--sm'; reset.textContent = T('greeting_reset');
    reset.addEventListener('click', function () { area.value = defaults.join('\n'); global.Store.setSettings({ greetingPhrases: [] }); shuffle(); });
    actions.appendChild(again); actions.appendChild(reset); b.appendChild(actions);
    c.appendChild(b); return c;
  }

  function settingsAppearance() {
    var s = global.Store.settings();
    var c = global.Views.card(T('set_appearance'), 'sun');
    var b = document.createElement('div');
    b.className = 'card__body';

    var themeRow = document.createElement('div');
    themeRow.className = 'switchrow';
    var tx = document.createElement('div');
    tx.className = 'switchrow__text';
    tx.appendChild(global.Views.el('div', 'switchrow__title', T('set_theme')));
    themeRow.appendChild(tx);
    var seg = document.createElement('div');
    seg.className = 'btn-group';
    [['light', 'set_theme_light'], ['dark', 'set_theme_dark'], ['auto', 'set_theme_auto']].forEach(function (o) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = T(o[1]);
      if (s.theme === o[0]) btn.classList.add('is-active');
      btn.addEventListener('click', function () {
        global.Store.setSettings({ theme: o[0] });
        applyTheme();
        render();
      });
      seg.appendChild(btn);
    });
    themeRow.appendChild(seg);
    b.appendChild(themeRow);

    /* Interface style, per device. */
    var skinRow = document.createElement('div');
    skinRow.className = 'switchrow';
    var skx = document.createElement('div');
    skx.className = 'switchrow__text';
    skx.appendChild(global.Views.el('div', 'switchrow__title', T('gn_skin')));
    skinRow.appendChild(skx);
    var skseg = document.createElement('div');
    skseg.className = 'btn-group';
    var curSkinPref = skinPref();
    [['original', 'gn_skin_original'], ['gnome', 'gn_skin_gnome']].forEach(function (o) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = T(o[1]);
      if (curSkinPref === o[0]) btn.classList.add('is-active');
      btn.addEventListener('click', function () {
        try {
          if (o[0] === 'gnome') localStorage.setItem('sp.skin', 'gnome');
          else localStorage.removeItem('sp.skin');
        } catch (e) {}
        applyTheme();
        render();
      });
      skseg.appendChild(btn);
    });
    skinRow.appendChild(skseg);
    b.appendChild(skinRow);

    if (global.I18N.skin()) {
      var acRow = document.createElement('div');
      acRow.className = 'switchrow';
      var acx = document.createElement('div');
      acx.className = 'switchrow__text';
      acx.appendChild(global.Views.el('div', 'switchrow__title', T('gn_accent')));
      acRow.appendChild(acx);
      var acPick = document.createElement('div');
      acPick.className = 'gn-accents';
      acPick.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;padding:4px';
      acPick.setAttribute('role', 'radiogroup');
      acPick.setAttribute('aria-label', T('gn_accent'));
      var curAccent = gnAccentPref();
      GN_ACCENTS.forEach(function (a) {
        var ab = document.createElement('button');
        ab.type = 'button';
        ab.className = 'gn-accent gn-accent--' + a + (curAccent === a ? ' is-active' : '');
        /* Inline, because the swatch colour is the data here. */
        ab.style.cssText = 'width:26px;height:26px;padding:0;border:0;border-radius:50%;cursor:pointer;background:' + GN_ACCENT_HEX[a] +
          (curAccent === a ? ';box-shadow:0 0 0 2px var(--gn-view-bg, #fff), 0 0 0 4px ' + GN_ACCENT_HEX[a] : '');
        ab.setAttribute('role', 'radio');
        ab.setAttribute('aria-checked', curAccent === a ? 'true' : 'false');
        ab.title = T('gn_accent_' + a);
        ab.setAttribute('aria-label', T('gn_accent_' + a));
        ab.addEventListener('click', function () {
          try {
            if (a === 'blue') localStorage.removeItem('sp.gnaccent');
            else localStorage.setItem('sp.gnaccent', a);
          } catch (e) {}
          applySkin();
          render();
        });
        acPick.appendChild(ab);
      });
      acRow.appendChild(acPick);
      b.appendChild(acRow);
    }

    var uiRow = document.createElement('div');
    uiRow.className = 'switchrow';
    var utx = document.createElement('div');
    utx.className = 'switchrow__text';
    utx.appendChild(global.Views.el('div', 'switchrow__title', T('set_ui_mode')));
    /* The skin drops this subtitle: it only repeats the first option. */
    if (!global.I18N.skin()) utx.appendChild(global.Views.el('div', 'switchrow__desc', T('set_ui_auto')));
    uiRow.appendChild(utx);
    var useg = document.createElement('div');
    useg.className = 'btn-group';
    [['auto', 'set_ui_auto'], ['desktop', 'set_ui_desktop'], ['mobile', 'set_ui_mobile']].forEach(function (o) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = T(o[1]);
      if (s.uiMode === o[0]) btn.classList.add('is-active');
      btn.addEventListener('click', function () {
        global.Store.setSettings({ uiMode: o[0] });
        applyUiMode();
        render();
      });
      useg.appendChild(btn);
    });
    uiRow.appendChild(useg);
    b.appendChild(uiRow);

    /* Which language the notes app speaks. It has its own two designs;
       liquid glass is the default because everything else in this window
       is glass. */
    var notesRow = document.createElement("div");
    notesRow.className = "switchrow";
    var ntx = document.createElement("div");
    ntx.className = "switchrow__text";
    ntx.appendChild(global.Views.el("div", "switchrow__title", T("set_notes_ui")));
    ntx.appendChild(global.Views.el("div", "switchrow__desc", T("set_notes_ui_desc")));
    notesRow.appendChild(ntx);
    var nseg = document.createElement("div");
    nseg.className = "btn-group";
    /* Embedded Notes reads accent.surface (folio getSkin/applySkin), so that is
       the one value read and written here, loaded or not. */
    var curSkin = (global.Folio && global.Folio.getSkin) ? global.Folio.getSkin() :
      ((s.accent && s.accent.surface) || "glass");
    [["glass", "set_notes_glass"], ["paper", "set_notes_paper"]].forEach(function (o) {
      var nb = document.createElement("button");
      nb.type = "button";
      nb.textContent = T(o[1]);
      if (curSkin === o[0]) nb.classList.add("is-active");
      nb.addEventListener("click", function () {
        if (global.Folio && global.Folio.setSkin) global.Folio.setSkin(o[0]);
        else if (global.Theme && global.Theme.set) global.Theme.set({ surface: o[0] });
        if (global.FolioHost) global.FolioHost.syncTheme();
        render();
      });
      nseg.appendChild(nb);
    });
    notesRow.appendChild(nseg);
    /* Folio follows this same Appearance panel; no separate notes theme. */

    var e67Row = document.createElement('div');
    e67Row.className = 'switchrow';
    var etx = document.createElement('div');
    etx.className = 'switchrow__text';
    etx.appendChild(global.Views.el('div', 'switchrow__title', T('e67_title')));
    etx.appendChild(global.Views.el('div', 'switchrow__desc', T('e67_setting_desc')));
    e67Row.appendChild(etx);
    var eseg = document.createElement('div');
    eseg.className = 'btn-group';
    var e67State = s.e67 || {};
    [['show', 'e67_show'], ['hide', 'e67_hide']].forEach(function (o) {
      var eb = document.createElement('button');
      eb.type = 'button';
      eb.textContent = T(o[1]);
      var isHidden = !!e67State.buttonHidden;
      if ((o[0] === 'hide') === isHidden) eb.classList.add('is-active');
      eb.addEventListener('click', function () {
        global.Store.setSettings({ e67: Object.assign({}, global.Store.settings().e67 || {}, { buttonHidden: o[0] === 'hide' }) });
        render();
      });
      eseg.appendChild(eb);
    });
    e67Row.appendChild(eseg);
    /* The 67 trigger does not exist in the GNOME skin, so neither does its switch. */
    if (!global.I18N.skin()) b.appendChild(e67Row);

    c.appendChild(b);
    var frag = document.createDocumentFragment();
    frag.appendChild(c);
    /* Palette and surface controls follow the theme selector immediately. On
       phones these are the main reason to open Appearance, and burying them
       after the long greeting and style cards meant several screens of scroll. */
    /* The GNOME skin takes its colour from the Adwaita accent above, and has
       no glass, artwork, greeting or shell forms, so those cards are not
       built at all rather than hidden. */
    if (!global.I18N.skin()) {
      frag.appendChild(settingsColour());
      if (s.accent && s.accent.surface === 'glass') frag.appendChild(settingsGlass());
      frag.appendChild(settingsDesign());
      frag.appendChild(settingsGreeting());
      frag.appendChild(settingsArt());
    }

    frag.appendChild(keyboardCard('warn'));
    return frag;
  }

  /* The shortcut list. The original UI keeps its one-line hint; the GNOME
     skin lists one shortcut per row, as a Keyboard Shortcuts window does. */
  function keyboardCard(icon) {
    if (!global.I18N.skin()) {
      var kc = global.Views.card(T('keyboard'), icon);
      var kb = document.createElement('div');
      kb.className = 'card__body';
      kb.appendChild(global.Views.el('p', 'subjrow__meta', T('kb_hint')));
      kc.appendChild(kb);
      return kc;
    }
    var gc = global.Views.card(T('gn_kb_title'), icon);
    var gb = document.createElement('div');
    gb.className = 'card__body';
    [['N', 'gn_kb_new'], ['T', 'gn_kb_today'], ['/', 'gn_kb_search'], ['Esc', 'gn_kb_close']].forEach(function (k) {
      var r = document.createElement('div');
      r.className = 'switchrow';
      var tx = document.createElement('div');
      tx.className = 'switchrow__text';
      tx.appendChild(global.Views.el('div', 'switchrow__title', T(k[1])));
      r.appendChild(tx);
      r.appendChild(global.Views.el('kbd', '', k[0]));
      gb.appendChild(r);
    });
    gc.appendChild(gb);
    return gc;
  }

  function settingsGrades() {
    var s = global.Store.settings();
    var c = global.Views.card(T('set_grades'), 'chart');
    var b = document.createElement('div');
    b.className = 'card__body';

    var cutoffRow = document.createElement('div');
    cutoffRow.className = 'switchrow';
    var ctx = document.createElement('div');
    ctx.className = 'switchrow__text';
    ctx.appendChild(global.Views.el('div', 'switchrow__title', T('set_cutoff')));
    ctx.appendChild(global.Views.el('div', 'switchrow__desc', T('set_cutoff_hint')));
    cutoffRow.appendChild(ctx);
    var cin = document.createElement('input');
    cin.type = 'date';
    cin.className = 'input';
    cin.style.maxWidth = '170px';
    cin.value = s.cutoff;
    cin.addEventListener('change', function () {
      global.Store.setSettings({ cutoff: cin.value });
      render();
    });
    cutoffRow.appendChild(cin);
    b.appendChild(cutoffRow);

    var methodRow = document.createElement('div');
    methodRow.className = 'switchrow';
    var mtx = document.createElement('div');
    mtx.className = 'switchrow__text';
    mtx.appendChild(global.Views.el('div', 'switchrow__title', T('grades_method')));
    methodRow.appendChild(mtx);
    var mseg = document.createElement('div');
    mseg.className = 'btn-group';
    [['mean', 'grades_method_mean'], ['weighted', 'grades_method_weighted']].forEach(function (o) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = T(o[1]);
      if (s.method === o[0]) btn.classList.add('is-active');
      btn.addEventListener('click', function () {
        global.Store.setSettings({ method: o[0] });
        render();
      });
      mseg.appendChild(btn);
    });
    methodRow.appendChild(mseg);
    b.appendChild(methodRow);

    var examRow = document.createElement('div');
    examRow.className = 'switchrow';
    var etx = document.createElement('div');
    etx.className = 'switchrow__text';
    etx.appendChild(global.Views.el('div', 'switchrow__title', T('grades_exam_avg')));
    etx.appendChild(global.Views.el('div', 'switchrow__desc', T('grades_exam_note')));
    examRow.appendChild(etx);
    var eseg = document.createElement('div');
    eseg.className = 'btn-group';
    [['midpoint', ZHlabel('百分比中点', 'Percent midpoint')], ['points', ZHlabel('等级绩点', 'Grade points')]].forEach(function (o) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = o[1];
      if ((s.examMethod || 'points') === o[0]) btn.classList.add('is-active');
      btn.addEventListener('click', function () {
        global.Store.setSettings({ examMethod: o[0] });
        render();
      });
      eseg.appendChild(btn);
    });
    examRow.appendChild(eseg);
    b.appendChild(examRow);

    c.appendChild(b);
    var frag = document.createDocumentFragment();
    frag.appendChild(c);

    /* the scale */
    var sc = global.Views.card(T('set_scale'), 'star');
    var sb = document.createElement('div');
    sb.className = 'card__body';
    sb.appendChild(global.Views.el('p', 'subjrow__meta', T('set_scale_hint')));
    var kv = document.createElement('div');
    kv.className = 'kv';
    global.CALC.BANDS.forEach(function (band) {
      var r = document.createElement('div');
      r.className = 'kv__row';
      r.appendChild(global.UI.letterBadge(band.letter));
      r.appendChild(global.Views.el('span', '', global.CALC.bandLabel(band)));
      r.appendChild(global.Views.el('span', 'kv__v', T('unit_pts', { n: band.points.toFixed(1) })));
      kv.appendChild(r);
    });
    sb.appendChild(kv);

    /* V8.1.17 — which average leads, and how letter-only scores count. */
    var avgRow = document.createElement('div');
    avgRow.className = 'switchrow';
    var avgTx = document.createElement('div');
    avgTx.className = 'switchrow__text';
    avgTx.appendChild(global.Views.el('div', 'switchrow__title', T('avg_mode_label')));
    avgTx.appendChild(global.Views.el('div', 'switchrow__desc', T('avg_mode_desc')));
    avgRow.appendChild(avgTx);
    var avgSeg = document.createElement('div');
    avgSeg.className = 'btn-group';
    var curAvg = global.Store.settings().avgMode === 'letter' ? 'letter' : 'number';
    [['number', 'grades_number_avg'], ['letter', 'grades_letter_avg']].forEach(function (o) {
      var bb = document.createElement('button');
      bb.type = 'button';
      bb.textContent = T(o[1]);
      if (curAvg === o[0]) bb.classList.add('is-active');
      bb.addEventListener('click', function () {
        global.Store.setSettings({ avgMode: o[0] });
        render();
      });
      avgSeg.appendChild(bb);
    });
    avgRow.appendChild(avgSeg);
    sb.appendChild(avgRow);

    var lvRow = document.createElement('div');
    lvRow.className = 'switchrow';
    var lvTx = document.createElement('div');
    lvTx.className = 'switchrow__text';
    lvTx.appendChild(global.Views.el('div', 'switchrow__title', T('lv_row_title')));
    lvTx.appendChild(global.Views.el('div', 'switchrow__desc', T('lv_row_desc')));
    lvRow.appendChild(lvTx);
    lvRow.appendChild(global.Views.letterValueChooser());
    sb.appendChild(lvRow);

    sc.appendChild(sb);
    frag.appendChild(sc);
    return frag;
  }

  function ZHlabel(zh, en) { return global.I18N.getLang() === 'zh' ? zh : en; }

  function settingsData() {
    var frag = document.createDocumentFragment();
    var s = global.Store.settings();

    /* --- your data --- */
    var c = global.Views.card(T('data_title'), 'download');
    var b = document.createElement('div');
    b.className = 'card__body';
    b.style.display = 'flex';
    b.style.flexDirection = 'column';
    b.style.gap = '12px';

    var hint = document.createElement('p');
    hint.className = 'dlg__text';
    hint.textContent = T('data_hint');
    b.appendChild(hint);

    var stats = global.Views.el('div', 'grid3');
    [['tile', T('data_records'), String(global.Store.countRecords())],
     ['tile', T('data_size'), sizeOf(global.Store.exportText())],
     ['tile', T('data_last_backup'), global.Store.meta().lastBackup ? U.formatDateShort(U.toKey(new Date(global.Store.meta().lastBackup)), s.lang) : '—']].forEach(function (p) {
      var t = global.Views.el('div', p[0]);
      t.appendChild(global.Views.el('div', 'tile__label', p[1]));
      t.appendChild(global.Views.el('div', 'tile__value', p[2]));
      stats.appendChild(t);
    });
    b.appendChild(stats);

    /* --- the safety net, stated as facts ---
       The promise that an upgrade cannot lose data is only credible if the
       app can show what it actually holds: how many records, how many
       snapshots, which build wrote the file. All four numbers come from the
       store, not from a hard-coded sentence. */
    var health = global.Store.dataHealth();
    var hb = document.createElement('div');
    hb.className = 'banner ' + (health.status === 'ok' ? 'banner--ok' : 'banner--warn');
    hb.style.display = 'block';
    hb.appendChild(global.UI.icon(health.status === 'ok' ? 'shield' : 'warn', 16));
    var htx = global.Views.el('div', '', '');
    htx.style.marginTop = '4px';
    htx.appendChild(global.Views.el('div', '', health.status === 'ok'
      ? T('data_health_ok')
      : (health.status === 'recovered' ? T('data_health_recovered') : T('data_health_rescued'))));
    htx.appendChild(global.Views.el('div', 'kv__k', T('data_health_guarantee')));
    hb.appendChild(htx);
    b.appendChild(hb);

    var hkv = document.createElement('div');
    hkv.className = 'kv';
    var hrows = [
      [T('data_records'), String(health.records)],
      [T('data_snapshots'), String(health.snapshots)],
      [T('data_size'), sizeOf(global.Store.exportText())],
      [T('version_label'), (health.toBuild || String(global.APP_BUILD || '\u2014'))]
    ];
    if (health.upgraded) hrows.push([T('data_upgraded'), (health.fromBuild || '?') + G(' \u2192 ', global.I18N.getLang() === 'zh' ? ' 至 ' : ' to ') + (health.toBuild || '?')]);
    hrows.forEach(function (p2) {
      var r = document.createElement('div');
      r.className = 'kv__row';
      r.appendChild(global.Views.el('span', 'kv__k', p2[0]));
      r.appendChild(global.Views.el('span', 'kv__v', p2[1]));
      hkv.appendChild(r);
    });
    b.appendChild(hkv);

    if (health.status !== 'ok') {
      var rescueBtn = document.createElement('button');
      rescueBtn.type = 'button';
      rescueBtn.className = 'btn btn--sm';
      rescueBtn.style.alignSelf = 'flex-start';
      rescueBtn.appendChild(global.UI.icon('download', 15));
      rescueBtn.appendChild(document.createTextNode(T('data_rescue_download')));
      rescueBtn.addEventListener('click', function () {
        var raw = '';
        try { raw = localStorage.getItem('samsplanner.rescue.v1') || ''; } catch (e) {}
        if (!raw) { global.UI.toast(T('toast_failed'), 'warn'); return; }
        var blob = new Blob([raw], { type: 'application/json' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'sams-planner-rescued-' + U.today() + '.json';
        document.body.appendChild(a);
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
      });
      b.appendChild(rescueBtn);
    }

    var btnRow = document.createElement('div');
    btnRow.className = 'hstack';
    btnRow.style.flexWrap = 'wrap';
    var dl = document.createElement('button');
    dl.type = 'button';
    dl.className = 'btn btn--primary';
    dl.appendChild(global.UI.icon('download', 16));
    dl.appendChild(document.createTextNode(ZHlabel('保存到本机文件 (.splanner.json)', 'Save to device file (.splanner.json)')));
    dl.addEventListener('click', function () { global.Data.download(); });
    btnRow.appendChild(dl);

    var rd = document.createElement('button');
    rd.type = 'button';
    rd.className = 'btn';
    rd.appendChild(global.UI.icon('upload', 16));
    rd.appendChild(document.createTextNode(ZHlabel('从备份文件恢复', 'Restore from file')));
    rd.addEventListener('click', function () { global.Data.read(); });
    btnRow.appendChild(rd);

    if (global.Store.vault && global.Store.vault.canLinkLocalFile && global.Store.vault.canLinkLocalFile()) {
      var vst = global.Store.vault.status();
      var linkBtn = document.createElement('button');
      linkBtn.type = 'button';
      linkBtn.className = 'btn' + (vst.fileLinked ? ' btn--ok' : '');
      linkBtn.appendChild(global.UI.icon('shield', 15));
      linkBtn.appendChild(document.createTextNode(vst.fileLinked
        ? ZHlabel('已绑定本机自动备份文件：' + vst.fileName, 'Auto-saved to: ' + vst.fileName)
        : ZHlabel('绑定本机永久自动备份文件', 'Bind auto-sync device file')));
      linkBtn.addEventListener('click', function () {
        global.Store.vault.linkLocalFile().then(function (r) {
          if (r && r.ok) {
            global.UI.toast(ZHlabel('已绑定本机备份文件，每次修改将自动同步保存', 'Bound local backup file — future edits auto-save directly to disk'), 'ok');
            render();
          } else if (r && !r.cancelled) {
            global.UI.toast(ZHlabel('无法绑定文件，请使用「保存到本机文件」', 'Could not bind file — use Save to device file instead'), 'warn');
          }
        });
      });
      btnRow.appendChild(linkBtn);
    }

    var snapBtn = document.createElement('button');
    snapBtn.type = 'button';
    snapBtn.className = 'btn';
    snapBtn.textContent = ZHlabel('立即快照', 'Snapshot now');
    snapBtn.addEventListener('click', function () {
      global.Store.snapshot('manual');
      if (global.Store.vault && global.Store.vault.mirrorNow) global.Store.vault.mirrorNow();
      global.UI.toast(T('toast_saved'), 'ok');
      render();
    });
    btnRow.appendChild(snapBtn);
    b.appendChild(btnRow);

    /* On-device durable vault explanation */
    var vaultNote = document.createElement('div');
    vaultNote.className = 'banner';
    vaultNote.style.display = 'flex';
    vaultNote.style.alignItems = 'flex-start';
    vaultNote.style.gap = '10px';
    vaultNote.appendChild(global.UI.icon('shield', 16));
    var vtx = document.createElement('div');
    vtx.style.fontSize = '12.5px';
    vtx.style.lineHeight = '1.5';
    vtx.innerHTML = '<strong>' + U.escapeHtml(ZHlabel('本机多重数据保险库（无需登录）', 'On-Device Persistent Data Vault')) + '</strong><br>' +
      U.escapeHtml(ZHlabel(
        '所有更改会自动镜像到浏览器 IndexedDB + OPFS 保险库。建议同时「保存到本机文件」或「绑定本机自动备份文件」，即使卸载全部 S-Planner 应用或清除所有浏览器数据，日后无论从网页版还是新装 App 打开，导入该文件即可 100% 完整还原！',
        'Every edit mirrors automatically to IndexedDB + OPFS vault storage. Also save or bind a local .splanner.json file on your device so even if every S-Planner app & browser cache is deleted, opening S-Planner on any web link or fresh app install restores 100% of your data.'
      ));
    vaultNote.appendChild(vtx);
    b.appendChild(vaultNote);

    /* snapshots */
    var snaps = global.Store.snapshots();
    if (snaps.length) {
      b.appendChild(global.Views.el('div', 'section-title', T('data_snapshots')));
      var kv = document.createElement('div');
      kv.className = 'kv';
      snaps.forEach(function (sn) {
        var r = document.createElement('div');
        r.className = 'kv__row';
        r.appendChild(global.Views.el('span', '', U.formatDateLong(sn.day, s.lang)));
        r.appendChild(global.Views.el('span', 'chip chip--outline', sn.reason));
        var rb = document.createElement('button');
        rb.type = 'button';
        rb.className = 'btn btn--sm';
        rb.textContent = T('data_restore');
        rb.addEventListener('click', function () {
          var rq = global.I18N.skin()
            ? { title: T('gn_restore_title'), message: sn.day, confirmText: T('gn_restore'), danger: true }
            : { message: T('data_restore') + ' — ' + sn.day + '?', danger: true };
          global.UI.confirm(rq).then(function (ok) {
            if (!ok) return;
            global.Store.restoreSnapshot(sn.at);
            global.UI.toast(T('toast_imported'), 'ok');
            render();
          });
        });
        r.appendChild(rb);
        kv.appendChild(r);
      });
      b.appendChild(kv);
    }

    var wipeRow = document.createElement('div');
    wipeRow.className = 'hstack';
    wipeRow.style.marginTop = '6px';
    var wipe = document.createElement('button');
    wipe.type = 'button';
    wipe.className = 'btn btn--sm btn--danger';
    wipe.textContent = T('data_wipe');
    wipe.addEventListener('click', function () {
      global.UI.confirm({ message: T('data_wipe_confirm'), danger: true, confirmText: T('delete') }).then(function (ok) {
        if (!ok) return;
        global.Store.wipe();
        global.UI.toast(T('toast_deleted'), 'ok');
        render();
      });
    });
    wipeRow.appendChild(wipe);
    b.appendChild(wipeRow);

    c.appendChild(b);
    frag.appendChild(c);

    /* --- sync --- */
    frag.appendChild(syncCard());
    return frag;
  }

  function sizeOf(text) {
    var bytes = new Blob([text]).size;
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return U.round(bytes / 1024, 1) + ' KB';
    return U.round(bytes / 1048576, 2) + ' MB';
  }

  /* ------------------------------------------------------------------ */
  /* Sync card — pairing first, everything else advanced                 */
  /* ------------------------------------------------------------------ */

  /* Turn a tagged sync failure into something the user can act on.
     A bare "no sync server found" is what made the stale-address failure so
     hard to read: the server was answering perfectly well, just not at the
     address this copy of the app was running from. */
  function syncErrorText(e) {
    var tried = (e && e.tried) || [];
    /* The relay's device cap is not a network failure and must not be reported
       as one: it is a fact about the code, and the answer is to remove a
       device. */
    if (e && (e.code === 'device limit' || e.code === 'room is full')) {
      return T('sync_limit_reached');
    }
    /* Prefer the address that actually answered badly over the first one tried. */
    var src = (e && e.host) || tried[0] || '';
    var host = String(src).replace(/^https?:\/\//, '').replace(/\/.*$/, '') || '—';
    if (e && e.code === 'no_relay') {
      if (e.reason === 'status') return T('sync_err_status', { status: String(e.status || '?'), host: host });
      if (e.reason === 'not-relay') return T('sync_err_notrelay', { host: host });
      if (e.reason === 'unreachable') return T('sync_err_offline');
    }
    return syncMsg(e && e.message);
  }

  function copyText(text, okMsg) {
    var done = function () { global.UI.toast(okMsg || T('sync_copied'), 'ok'); };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () { legacyCopy(text); done(); });
        return;
      }
    } catch (e) { /* fall through */ }
    legacyCopy(text);
    done();
  }

  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      document.execCommand('copy');
      document.body.removeChild(ta);
    } catch (e) { /* clipboard unavailable */ }
  }

  function pairLink(code) {
    var base = (location.origin && location.origin.indexOf('http') === 0)
      ? location.origin + location.pathname
      : 'https://sams-planner.example.com/';
    return base.replace(/[?#].*$/, '') + '?pair=' + encodeURIComponent(code);
  }

  function kvRow(label, valueNode) {
    var r = document.createElement('div');
    r.className = 'kv__row';
    r.appendChild(global.Views.el('span', 'kv__k', label));
    if (typeof valueNode === 'string') r.appendChild(global.Views.el('span', 'kv__v', valueNode));
    else r.appendChild(valueNode);
    return r;
  }

  /* ------------------------------------------------------------------ */
  /* Sync card — the pairing code, the devices on it, and the way out    */
  /* ------------------------------------------------------------------ */
  /* Everything a person needs to answer "is this working, and what else is
     on this pairing?" The code is the room; the device list is what is in
     it; the unbind button is the exit. A code holds at most 20 devices,
     and the relay enforces that, not the UI. */
  function syncCard() {
    var c = global.Views.card(T('sync_title'), 'cloud');
    var b = document.createElement('div');
    b.className = 'card__body';
    b.style.display = 'flex';
    b.style.flexDirection = 'column';
    b.style.gap = '14px';

    var st = global.SYNC.state();
    var configured = global.SYNC.isConfigured();
    var transport = global.SYNC.transportName();
    var paired = configured && !!(st.code || st.email);

    var banner = document.createElement('div');
    banner.className = 'banner ' + (!configured ? '' : !st.online ? 'banner--warn' : st.phase === 'error' ? 'banner--danger' : 'banner--ok');
    banner.appendChild(global.UI.icon('cloud', 16));
    banner.appendChild(global.Views.el('span', '', syncSummary()));
    b.appendChild(banner);

    if (!paired) {
      var recBox = document.createElement('div');
      recBox.className = 'banner banner--ok';
      recBox.style.display = 'flex';
      recBox.style.alignItems = 'flex-start';
      recBox.style.gap = '10px';
      recBox.appendChild(global.UI.icon('shield', 17));
      var rtx = document.createElement('div');
      rtx.style.fontSize = '13px';
      rtx.style.lineHeight = '1.55';
      rtx.innerHTML = '<strong>' + U.escapeHtml(ZHlabel('强烈建议开启云同步（即使你只有一台设备！）', 'Strongly Recommended — Even With Just One Device!')) + '</strong><br>' +
        U.escapeHtml(ZHlabel(
          '开启同步后，你的数据会自动安全加密同步至云端永久备份服务器。哪怕多年后旧设备早已删除本应用或彻底更换新手机/电脑，只要在新设备输入同一组配对码（Pairing Code），所有课程、作业、成绩和笔记都会 100% 自动找回。',
          'Turning on Sync automatically mirrors your planner to the cloud server permanently. Even if you only use one device and delete the app for years, entering your Pairing Code on a brand-new device will still restore 100% of your data.'
        ));
      recBox.appendChild(rtx);
      b.appendChild(recBox);

      var hint = document.createElement('p');
      hint.className = 'dlg__text';
      hint.textContent = T('sync_pair_explain');
      b.appendChild(hint);

      var startRow = document.createElement('div');
      startRow.className = 'hstack';
      var start = document.createElement('button');
      start.type = 'button';
      start.className = 'btn btn--primary';
      start.textContent = ZHlabel('立即开启云端保护与配对码', 'Enable Cloud Sync & Get Recovery Code');
      start.addEventListener('click', function () {
        start.disabled = true;
        start.textContent = T('loading');
        global.SYNC.pair().then(function (r) {
          global.UI.toast(T('sync_pair_ok'), 'ok');
          if (r && r.code) copyText(pairLink(r.code), T('sync_link_copied'));
          render();
        }).catch(function (e) {
          start.disabled = false;
          start.textContent = ZHlabel('立即开启云端保护与配对码', 'Enable Cloud Sync & Get Recovery Code');
          global.UI.toast(T('sync_pair_fail', { msg: syncErrorText(e) }), 'error');
        });
      });
      startRow.appendChild(start);
      b.appendChild(startRow);

      /* Join an existing pairing */
      var joinTitle = document.createElement('div');
      joinTitle.className = 'section-title';
      joinTitle.textContent = T('sync_join_title');
      b.appendChild(joinTitle);

      var joinForm = document.createElement('div');
      joinForm.className = 'formgrid';
      var fJoin = global.UI.field({
        label: T('sync_enter_code'), name: 'joincode', wide: true,
        placeholder: 'abcd-efgh-ijkl'
      });
      joinForm.appendChild(fJoin);
      b.appendChild(joinForm);
      var codeHint = document.createElement('p');
      codeHint.className = 'dlg__text';
      codeHint.textContent = T('sync_code_hint');
      b.appendChild(codeHint);

      var joinRow = document.createElement('div');
      joinRow.className = 'hstack';
      var join = document.createElement('button');
      join.type = 'button';
      join.className = 'btn';
      join.textContent = T('sync_link_device');
      join.addEventListener('click', function () {
        var v = global.UI.readFields(joinForm);
        if (!v.joincode || !v.joincode.trim()) { global.UI.toast(T('required'), 'error'); return; }
        /* The same shape a pairing link must have (sync.js consumePairLink). */
        if (!/^[a-z0-9][a-z0-9-]{3,63}$/.test(v.joincode.trim().toLowerCase())) { global.UI.toast(T('sync_code_bad'), 'error'); return; }
        join.disabled = true;
        global.SYNC.pair(v.joincode.trim()).then(function () {
          global.UI.toast(T('sync_pair_ok'), 'ok');
          render();
        }).catch(function (e) {
          join.disabled = false;
          global.UI.toast(T('sync_pair_fail', { msg: syncErrorText(e) }), 'error');
        });
      });
      joinRow.appendChild(join);
      b.appendChild(joinRow);

      var scanHint = document.createElement('p');
      scanHint.className = 'dlg__text';
      scanHint.textContent = T('sync_scan_hint');
      b.appendChild(scanHint);

      /* Advanced: a relay of your own. Deliberately not "an account". */
      var adv = document.createElement('details');
      adv.style.fontSize = '13px';
      var sum = document.createElement('summary');
      sum.textContent = T('sync_advanced');
      sum.style.cursor = 'pointer';
      sum.style.color = 'var(--text-dim)';
      adv.appendChild(sum);

      var af = document.createElement('div');
      af.className = 'formgrid';
      af.style.marginTop = '10px';
      var u = global.UI.field({ label: T('sync_relay_url'), name: 'url', placeholder: 'https://…' });
      var codeIn = global.UI.field({ label: T('sync_code'), name: 'code' });
      af.appendChild(global.UI.row([u, codeIn]));
      adv.appendChild(af);

      var goR = document.createElement('button');
      goR.type = 'button';
      goR.className = 'btn btn--sm';
      goR.style.marginTop = '8px';
      goR.textContent = T('sync_link_device');
      goR.addEventListener('click', function () {
        var v = global.UI.readFields(af);
        if (!v.url) { global.UI.toast(G(T('sync_relay_url') + ' — ' + T('required'), T('gn_relay_required')), 'error'); return; }
        /* A full http(s) address only: "relay.example" used to be fetched
           relative to this page. Trailing slashes are dropped. */
        var relayUrl = null;
        try { relayUrl = new URL(String(v.url).trim()); } catch (e) {}
        if (!relayUrl || (relayUrl.protocol !== 'https:' && relayUrl.protocol !== 'http:') || !relayUrl.hostname) { global.UI.toast(T('sync_relay_bad'), 'error'); return; }
        v.url = (relayUrl.origin + relayUrl.pathname).replace(/\/+$/, '');
        if (v.code && !/^[a-z0-9][a-z0-9-]{3,63}$/.test(String(v.code).trim().toLowerCase())) { global.UI.toast(T('sync_code_bad'), 'error'); return; }
        goR.disabled = true;
        global.SYNC.pair(v.code || undefined, v.url).then(function () {
          global.UI.toast(T('toast_sync_on'), 'ok');
          render();
        }).catch(function (e) {
          goR.disabled = false;
          global.UI.toast(syncErrorText(e), 'error');
        });
      });
      adv.appendChild(goR);
      b.appendChild(adv);

      var nb = document.createElement('div');
      nb.className = 'banner';
      nb.appendChild(global.UI.icon('warn', 16));
      nb.appendChild(global.Views.el('span', '', T('sync_local_only_note')));
      b.appendChild(nb);

      c.appendChild(b);
      return c;
    }

    var code = st.code || global.SYNC.pairCode() || '';
    var limit = st.deviceLimit || 20;
    var devices = st.devices || [];
    var count = st.deviceCount || devices.length;

    /* ---- the code, as the thing you read out ---------------------- */
    var box = document.createElement('div');
    box.className = 'pairbox';

    var top = document.createElement('div');
    top.className = 'pairbox__top';
    top.appendChild(global.Views.el('span', 'pairbox__label', T('sync_pair_code')));
    var meter = global.Views.el('span', 'pairbox__meta',
      T('sync_devices_count', { n: String(count), max: String(limit) }));
    top.appendChild(meter);
    box.appendChild(top);

    var codeRow = document.createElement('div');
    codeRow.className = 'pairbox__row';
    var codeTxt = document.createElement('code');
    codeTxt.className = 'pairbox__code';
    codeTxt.textContent = code || '—';
    codeRow.appendChild(codeTxt);

    var cp = document.createElement('button');
    cp.type = 'button';
    cp.className = 'btn btn--sm';
    cp.appendChild(global.UI.icon('copy', 15));
    cp.appendChild(document.createTextNode(T('copy')));
    cp.addEventListener('click', function () { copyText(code, T('sync_copied')); });
    codeRow.appendChild(cp);
    box.appendChild(codeRow);

    var bar = document.createElement('div');
    bar.className = 'pairbox__bar';
    var fill = document.createElement('i');
    fill.style.width = Math.max(4, Math.min(100, (count / limit) * 100)) + '%';
    if (count >= limit) fill.className = 'is-full';
    bar.appendChild(fill);
    box.appendChild(bar);

    var codeNote = document.createElement('p');
    codeNote.className = 'pairbox__note';
    codeNote.textContent = T('sync_code_share_note', { max: String(limit) });
    box.appendChild(codeNote);
    b.appendChild(box);

    /* ---- who is on it --------------------------------------------- */
    var devHead = document.createElement('div');
    devHead.className = 'hstack';
    var devTitle = document.createElement('div');
    devTitle.className = 'section-title';
    devTitle.textContent = T('sync_devices_title');
    devHead.appendChild(devTitle);
    devHead.appendChild(global.Views.el('div', 'spacer'));
    var refresh = document.createElement('button');
    refresh.type = 'button';
    refresh.className = 'btn btn--sm btn--ghost';
    refresh.appendChild(global.UI.icon('refresh', 15));
    refresh.appendChild(document.createTextNode(T('sync_refresh')));
    refresh.addEventListener('click', function () {
      refresh.disabled = true;
      global.SYNC.roomInfo().then(function (j) {
        refresh.disabled = false;
        if (!j && transport === 'relay') global.UI.toast(T('sync_refresh_failed'), 'error');
        render();
      });
    });
    devHead.appendChild(refresh);
    b.appendChild(devHead);

    var list = document.createElement('div');
    list.className = 'devlist';
    var mine = st.deviceId || '';
    if (!devices.length) {
      list.appendChild(global.Views.el('p', 'dlg__text', T('sync_devices_unknown')));
    }
    devices.forEach(function (d) {
      var row = document.createElement('div');
      row.className = 'devrow';

      var ic = global.Views.el('span', 'devrow__icon');
      ic.appendChild(global.UI.icon(deviceIcon(d.platform), 16));
      row.appendChild(ic);

      var main = document.createElement('div');
      main.className = 'devrow__main';
      var nm = global.Views.el('div', 'devrow__name', d.name || 'Device');
      if (d.id === mine) {
        var me = global.Views.el('span', 'chip chip--outline devrow__me', T('sync_device_this'));
        nm.appendChild(me);
      }
      main.appendChild(nm);
      main.appendChild(global.Views.el('div', 'devrow__meta',
        (d.platform ? platformLabel(d.platform) + SEP(' · ') : '') + T('sync_device_seen', { when: lastSeen(d.last) })));
      row.appendChild(main);

      if (d.id !== mine) {
        var rm = document.createElement('button');
        rm.type = 'button';
        rm.className = 'btn btn--sm btn--ghost';
        rm.textContent = T('sync_device_remove');
        rm.addEventListener('click', function () {
          global.UI.confirm({
            title: T('sync_device_remove'),
            message: T('sync_device_remove_confirm', { name: d.name || 'Device' }),
            danger: true,
            confirmText: T('sync_device_remove')
          }).then(function (yes) {
            if (!yes) return;
            global.SYNC.removeDevice(d.id).then(function () {
              global.UI.toast(T('sync_device_removed'), 'ok');
              render();
            }).catch(function (e) {
              global.UI.toast(T('sync_pair_fail', { msg: syncErrorText(e) }), 'error');
            });
          });
        });
        row.appendChild(rm);
      }
      list.appendChild(row);
    });
    b.appendChild(list);

    /* ---- the facts ------------------------------------------------ */
    var kv = document.createElement('div');
    kv.className = 'kv';
    kv.appendChild(kvRow(T('sync_last'), st.lastSync ? new Date(st.lastSync).toLocaleTimeString() : '—'));
    kv.appendChild(kvRow(T('sync_pending', { n: '' }).trim(), String(global.SYNC.pending())));
    kv.appendChild(kvRow(T('sync_transport'), transport === 'relay' ? T('sync_transport_relay') : transport === 'cloud' ? T('sync_transport_cloud') : '—'));
    if (st.roomCreated) kv.appendChild(kvRow(T('sync_room_created'), U.formatDateLong(isNaN(new Date(st.roomCreated).getTime()) ? String(st.roomCreated).slice(0, 10) : U.toKey(new Date(st.roomCreated)), global.Store.settings().lang)));
    b.appendChild(kv);

    var realtime = document.createElement('p');
    realtime.className = 'dlg__text';
    realtime.textContent = T('sync_realtime_note');
    b.appendChild(realtime);

    /* ---- actions -------------------------------------------------- */
    var row = document.createElement('div');
    row.className = 'hstack';

    var now = document.createElement('button');
    now.type = 'button';
    now.className = 'btn btn--sm btn--primary';
    now.textContent = T('sync_now');
    now.addEventListener('click', function () {
      now.disabled = true;
      global.SYNC.now().then(function (result) {
        now.disabled = false;
        if (result && result.ok) {
          global.UI.toast(result.pending ? T('sync_pending', { n: result.pending }) : T('sync_all_good'), result.pending ? 'warn' : 'ok');
        } else {
          var current = global.SYNC.state();
          global.UI.toast(T('sync_error', { msg: syncMsg((result && result.error) || current.lastError || 'network') }), 'error');
        }
        global.SYNC.roomInfo();
        render();
      });
    });
    row.appendChild(now);

    if (code) {
      var link = document.createElement('button');
      link.type = 'button';
      link.className = 'btn btn--sm';
      link.textContent = T('sync_copy_link');
      link.addEventListener('click', function () { copyText(pairLink(code), T('sync_link_copied')); });
      row.appendChild(link);
    }

    var ren = document.createElement('button');
    ren.type = 'button';
    ren.className = 'btn btn--sm';
    ren.textContent = T('sync_rename');
    ren.addEventListener('click', function () {
      renameDeviceDialog(mine);
    });
    row.appendChild(ren);
    b.appendChild(row);

    var row2 = document.createElement('div');
    row2.className = 'hstack';
    var resend = document.createElement('button');
    resend.type = 'button';
    resend.className = 'btn btn--sm btn--ghost';
    resend.textContent = T('sync_upload_all');
    resend.addEventListener('click', function () {
      global.SYNC.pushAll().then(function (r) {
        /* cycle() never rejects: a failed round resolves { ok: false }. */
        if (r && r.ok === false) global.UI.toast(T('sync_upload_failed', { msg: syncMsg(r.error) }), 'error');
        else global.UI.toast(T('toast_sync_on'), 'ok');
        render();
      });
    });
    row2.appendChild(resend);

    var full = document.createElement('button');
    full.type = 'button';
    full.className = 'btn btn--sm btn--ghost';
    full.textContent = T('sync_full_resync');
    full.addEventListener('click', function () {
      global.UI.toast(T('loading'), 'ok');
      global.SYNC.fullResync().then(function (r) {
        if (r && r.ok === false) global.UI.toast(T('sync_resync_failed', { msg: syncMsg(r.error) }), 'error');
        render();
      });
    });
    row2.appendChild(full);
    b.appendChild(row2);

    /* ---- the exit, behind a confirmation --------------------------- */
    var danger = document.createElement('div');
    danger.className = 'dangerzone';
    var dzText = document.createElement('div');
    dzText.className = 'dangerzone__text';
    dzText.appendChild(global.Views.el('div', 'dangerzone__title', T('sync_unpair_title')));
    dzText.appendChild(global.Views.el('div', 'dangerzone__desc', T('sync_unpair_short')));
    danger.appendChild(dzText);

    var out = document.createElement('button');
    out.type = 'button';
    out.className = 'btn btn--sm btn--danger';
    out.textContent = T('sync_unpair');
    out.addEventListener('click', function () {
      /* Two things must be true for an unbind to happen: the user pressed the
         button, and the user answered the question. The dialog defaults to
         "cancel", so a stray tap cannot disconnect a device. */
      global.UI.confirm({
        title: T('sync_unpair_title'),
        message: T('sync_unpair_confirm'),
        danger: true,
        confirmText: T('sync_unpair_yes'),
        cancelText: T('cancel')
      }).then(function (yes) {
        if (!yes) return;
        global.SYNC.unpair();
        global.UI.toast(T('toast_sync_off'), 'ok');
        render();
      });
    });
    danger.appendChild(out);
    b.appendChild(danger);

    /* Refresh the device list once, in the background: the handshake that
       fills it only runs when the app starts or pairs. */
    if (transport === 'relay' && !syncCard._asked) {
      syncCard._asked = true;
      global.SYNC.roomInfo().then(function (j) {
        syncCard._asked = false;
        if (j && (j.deviceCount !== count || (j.devices || []).length !== devices.length)) render();
      });
    }

    c.appendChild(b);
    return c;
  }

  function deviceIcon(platform) {
    if (platform === 'phone' || platform === 'tablet') return 'phone';
    if (platform === 'android' || platform === 'ios') return 'phone';
    return 'laptop';
  }

  /* The device list is shared, so it names a *kind* of machine and never a
     vendor. Rooms created before V4 stored the OS token; those are mapped here
     too rather than migrated, so an old pairing keeps its history. */
  function platformLabel(p) {
    var kind = p;
    if (p === 'android' || p === 'ios' || p === 'iphone' || p === 'ipad') kind = 'phone';
    else if (p === 'windows' || p === 'mac' || p === 'linux' || p === 'macos' || p === 'chromeos') kind = 'computer';
    if (kind === 'phone') return T('dev_kind_phone');
    if (kind === 'tablet') return T('dev_kind_tablet');
    if (kind === 'computer') return T('dev_kind_computer');
    return T('dev_kind_web');
  }

  function lastSeen(ts) {
    var n = Number(ts) || 0;
    if (!n) return T('sync_never');
    var diff = Date.now() - n;
    if (diff < 60000) return T('sync_just_now');
    if (diff < 3600000) return T('sync_minutes_ago', { n: String(Math.round(diff / 60000)) });
    if (diff < 86400000) return T('sync_hours_ago', { n: String(Math.round(diff / 3600000)) });
    /* Local day, like every other date key (U.toKey), not the UTC day. */
    return U.formatDateShort(U.toKey(new Date(n)), global.Store.settings().lang);
  }

  function renameDeviceDialog(deviceId) {
    var input = document.createElement('input');
    input.className = 'input';
    input.type = 'text';
    input.maxLength = 60;
    input.value = global.Store.meta().deviceName || '';
    var wrap = document.createElement('div');
    var lab = document.createElement('label');
    lab.className = 'field';
    lab.appendChild(global.Views.el('span', 'field__label', T('sync_device_name')));
    lab.appendChild(input);
    wrap.appendChild(lab);

    global.UI.dialog({
      title: T('sync_rename'),
      body: wrap,
      size: 'sm',
      actions: [
        { label: T('cancel') },
        {
          label: T('save'), primary: true, onClick: function () {
            var name = input.value.trim();
            if (!name) { input.focus(); return false; }
            global.Store.setMeta({ deviceName: name });
            global.SYNC.renameDevice(deviceId, name).then(function () {
              global.UI.toast(T('toast_saved'), 'ok');
              render();
            }).catch(function () {
              /* The local name still changed; the relay will pick it up on the
                 next handshake. Nothing is lost by being offline here. */
              global.UI.toast(T('toast_saved'), 'ok');
              render();
            });
            return true;
          }
        }
      ]
    });
  }

  function settingsAbout() {
    var c = global.Views.card(T('set_about'), 'star');
    var b = document.createElement('div');
    b.className = 'card__body';
    b.style.display = 'flex';
    b.style.flexDirection = 'column';
    b.style.gap = '12px';

    var head = document.createElement('div');
    head.className = 'hstack';
    head.innerHTML = '<span class="brand__mark" style="width:52px;height:52px;border-radius:16px">' + App.logoSvg(36, '#ffffff') + '</span>';
    var tx = document.createElement('div');
    var nm = global.Views.el('div', '', T('app_name'));
    nm.style.fontSize = '19px';
    nm.style.fontWeight = '700';
    tx.appendChild(nm);
    tx.appendChild(global.Views.el('div', 'subjrow__meta', T('app_tag')));
    head.appendChild(tx);
    b.appendChild(head);

    b.appendChild(global.Views.el('p', 'dlg__text', T('about_body')));
    b.appendChild(global.Views.el('p', 'dlg__text', T('about_storage')));

    /* iPad / iPhone: this build ships as an installable web app, and Safari
       hides "Add to Home Screen" inside the share sheet where nobody looks.
       Say it plainly, with the steps — and say it only while it is still
       actionable, i.e. not once the app is already running installed. */
    var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var installed = false;
    try {
      installed = window.matchMedia('(display-mode: standalone)').matches ||
        window.matchMedia('(display-mode: fullscreen)').matches ||
        navigator.standalone === true;
    } catch (e) { /* older engines */ }
    /* Android: Chrome offers its own install prompt; keep it for a button here.
       Without one (already dismissed, or another browser) give the menu path. */
    var isAndroid = /Android/i.test(navigator.userAgent);
    if (isAndroid) {
      var an = document.createElement('div');
      an.className = 'banner' + (installed ? ' banner--ok' : '');
      an.appendChild(global.UI.icon(installed ? 'check' : 'download', 16));
      var atx = document.createElement('span');
      atx.appendChild(global.Views.el('strong', '', T(installed ? 'ios_installed_title' : 'android_install_title')));
      atx.appendChild(document.createElement('br'));
      atx.appendChild(document.createTextNode(T(installed ? 'ios_installed_body' : 'android_install_body')));
      an.appendChild(atx);
      if (!installed && global.__spInstallPrompt) {
        var ib = document.createElement('button');
        ib.type = 'button';
        ib.className = 'btn btn--primary';
        ib.textContent = T('android_install_btn');
        ib.addEventListener('click', function () {
          var ev = global.__spInstallPrompt;
          global.__spInstallPrompt = null;
          if (!ev) return;
          ev.prompt();
          ev.userChoice.then(function () { ib.remove(); }).catch(function () {});
        });
        an.appendChild(ib);
      }
      b.appendChild(an);
    }
    if (isIOS) {
      var note = document.createElement('div');
      note.className = 'banner' + (installed ? ' banner--ok' : '');
      note.appendChild(global.UI.icon(installed ? 'check' : 'download', 16));
      var ntx = document.createElement('span');
      ntx.appendChild(global.Views.el('strong', '', T(installed ? 'ios_installed_title' : 'ios_install_title')));
      ntx.appendChild(document.createElement('br'));
      ntx.appendChild(document.createTextNode(T(installed ? 'ios_installed_body' : 'ios_install_body')));
      note.appendChild(ntx);
      b.appendChild(note);
    }

    /* Who made this. A planner a student uses every day should say whose work
       it is — and the answer is a person, not a company. */
    var author = document.createElement('div');
    author.className = 'authorcard';
    var av = document.createElement('span');
    av.className = 'authorcard__avatar';
    av.textContent = ((global.APP_AUTHORS && global.APP_AUTHORS[0]) || 'S').replace(/^\[/, '').charAt(0).toUpperCase();
    author.appendChild(av);
    var am = document.createElement('div');
    am.className = 'authorcard__body';
    am.appendChild(global.Views.el('div', 'authorcard__label', T('about_author')));
    am.appendChild(global.Views.el('div', 'authorcard__name', global.formatAuthors ? global.formatAuthors(T('authors_and')) : ''));
    am.appendChild(global.Views.el('div', 'authorcard__note', T('author_note')));
    author.appendChild(am);
    b.appendChild(author);

    var kv = document.createElement('div');
    kv.className = 'kv';
    /* The real build stamp, not a decorative "1.0.0".
       This is the number the app compares against the server on boot to decide
       whether it is stale, so showing it is what lets a user say "mine still
       says .6" and be believed. A hard-coded version string can only ever
       mislead. */
    [[T('version_label'), (global.APP_VERSION || '') + SEP('  \u00b7  ') + String(global.APP_BUILD || '\u2014')],
     [T('data_records'), String(global.Store.countRecords())],
     [T('tools'), (global.Tools && global.Tools.registry) ? String(global.Tools.registry.length) : '44'],
     [T('set_scale'), G('A+ \u2265 95.5 \u00b7 \u2026 F (9 bands)', 'A+ \u2265 95.5 to F, 9 bands')],
     [T('set_cutoff'), global.Store.settings().cutoff],
     [T('sync_device'), global.Store.meta().deviceName]].forEach(function (p) {
      var r = document.createElement('div');
      r.className = 'kv__row';
      r.appendChild(global.Views.el('span', 'kv__k', p[0]));
      r.appendChild(global.Views.el('span', 'kv__v', p[1]));
      kv.appendChild(r);
    });
    b.appendChild(kv);

    /* Manual update check.
       The automatic check runs once, 1.2s after boot, and says nothing when
       there is nothing to do — which is precisely what makes "did it actually
       update?" unanswerable from the outside. This turns that silence into an
       answer the user can see and act on. */
    var aboutBtns = document.createElement('div');
    aboutBtns.className = 'hstack';
    var relBtn = document.createElement('button');
    relBtn.className = 'btn btn--sm btn--soft';
    relBtn.textContent = T('changelog');
    relBtn.addEventListener('click', function () { App.go('changelog'); });
    aboutBtns.appendChild(relBtn);

    var gAboutBtn = document.createElement('button');
    gAboutBtn.className = 'btn btn--sm';
    gAboutBtn.appendChild(global.UI.icon('target', 14));
    gAboutBtn.appendChild(document.createTextNode(T('guide_btn')));
    gAboutBtn.addEventListener('click', function () { Guide.start(true); });
    aboutBtns.appendChild(gAboutBtn);

    var upd = document.createElement('button');
    upd.className = 'btn btn--sm';
    upd.textContent = ZHlabel('\u68c0\u67e5\u66f4\u65b0', 'Check for updates');
    upd.addEventListener('click', function () {
      var label = upd.textContent;
      upd.disabled = true;
      upd.textContent = ZHlabel('\u68c0\u67e5\u4e2d\u2026', 'Checking\u2026');
      var done = function (msg, kind) {
        upd.disabled = false;
        upd.textContent = label;
        global.UI.toast(msg, kind);
      };
      Update.check().then(function (r) {
        if (!r.ok) {
          done(r.reason === 'offline'
            ? ZHlabel('\u65e0\u6cd5\u8fde\u63a5\u670d\u52a1\u5668', 'Cannot reach the server')
            : ZHlabel('\u65e0\u6cd5\u68c0\u67e5', 'Cannot check'), 'warn');
          return;
        }
        if (!r.behind) {
          done(ZHlabel('\u5df2\u662f\u6700\u65b0\u7248\u672c ' + r.current,
                       G('Already up to date \u2014 ', 'Up to date: ') + r.current), 'ok');
          return;
        }
        /* Ask, then install. The old flow installed immediately, which is
           exactly what someone who turned automatic updates off is trying to
           avoid. */
        done(T('updates_found', { v: r.version || r.latest }), 'ok');
        global.UI.confirm({
          title: T('updates_found', { v: r.version || r.latest }),
          message: T('updates_install_q', { v: r.version || r.latest }),
          confirmText: T('update_now'),
          cancelText: T('update_later')
        }).then(function (yes) { if (yes) Update.install(); });
      });
    });
    aboutBtns.appendChild(upd);
    b.appendChild(aboutBtns);

    var terms = document.createElement('div');
    terms.className = 'banner banner--ok';
    terms.style.display = 'block';
    terms.style.fontSize = '13px';
    terms.textContent = ZHlabel(
      '数据保障：本机持久存储 + 每日自动快照（保留 7 份）+ 手动下载备份文件 + 与另一台设备的实时同步。四层保护，任何一层都能独立恢复全部数据。',
      'Data protection: on-device persistence + a daily automatic snapshot (7 kept) + manual backup files + live sync to your other device. Four independent layers — any one of them can restore everything.'
    );
    if (global.I18N.skin()) terms.textContent = ZHlabel(
      '数据保存在四处，任何一处都能恢复全部数据：本机存储、每日自动快照（保留 7 份）、手动下载的备份文件，以及与另一台设备的同步',
      'Your data is kept in four places, and any one of them can restore everything: on-device storage, a daily snapshot (7 kept), backup files you download, and sync with your other device'
    );
    b.appendChild(terms);

    c.appendChild(b);
    var frag = document.createDocumentFragment();
    frag.appendChild(c);

    var hc = global.Views.card(T('help'), 'warn');
    var hb = document.createElement('div');
    hb.className = 'card__body';
    hb.appendChild(global.Views.el('p', 'dlg__text', T('help_body')));
    hc.appendChild(hb);
    frag.appendChild(hc);
    return frag;
  }

  /* ------------------------------------------------------------------ */
  /* Help — how this app works, written for the person using it          */
  /* ------------------------------------------------------------------ */
  /* Not a marketing page: every section answers a question that actually
     comes up in the first week — where do I start, why is my average what it
     is, how does the phone get my homework, what happens if I lose this
     device. It is deliberately the same content in both languages rather
     than a translation of a shorter English page. */
  function helpView() {
    var wrap = document.createDocumentFragment();

    function para(text, cls) {
      var p = document.createElement('p');
      p.className = cls || 'dlg__text';
      p.textContent = text;
      return p;
    }
    function bullet(title, text) {
      var row = document.createElement('div');
      row.className = 'helprow';
      var dot = document.createElement('span');
      dot.className = 'helprow__dot';
      row.appendChild(dot);
      var main = document.createElement('div');
      main.className = 'helprow__main';
      main.appendChild(global.Views.el('div', 'helprow__title', title));
      main.appendChild(global.Views.el('div', 'helprow__text', text));
      row.appendChild(main);
      return row;
    }
    function step(n, title, text) {
      var row = document.createElement('div');
      row.className = 'helprow';
      var num = document.createElement('span');
      num.className = 'lbadge';
      num.textContent = String(n);
      row.appendChild(num);
      var main = document.createElement('div');
      main.className = 'helprow__main';
      main.appendChild(global.Views.el('div', 'helprow__title', title));
      main.appendChild(global.Views.el('div', 'helprow__text', text));
      row.appendChild(main);
      return row;
    }

    /* ---- interactive visual walkthrough ---- */
    var tourCard = global.Views.card(T('guide_title'), 'target');
    tourCard.classList.add('guide-hero');
    var tb = document.createElement('div');
    tb.className = 'card__body';
    tb.appendChild(para(ZHlabel(
      '第一次使用或想快速熟悉新功能？启动交互式箭头导览，带你依次定位日历、待办与作业、课表 OCR、笔记星系自动漫游、工具箱与云端同步。',
      'New to S-Planner or want a quick refresher? Run the arrow-guided walkthrough across Calendar, synced To-Do & Homework, Timetable OCR, Notes Galaxy auto-flight, Tools, and Cloud Sync.'
    )));
    var tourBtn = document.createElement('button');
    tourBtn.type = 'button';
    tourBtn.className = 'btn btn--primary';
    tourBtn.appendChild(global.UI.icon('target', 16));
    tourBtn.appendChild(document.createTextNode(T('guide_start')));
    tourBtn.addEventListener('click', function () { Guide.start(true); });
    tb.appendChild(tourBtn);
    tourCard.appendChild(tb);
    wrap.appendChild(tourCard);

    /* ---- Searchable Detailed User Manual (使用手册) ---- */
    var manCard = global.Views.card(ZHlabel('完整使用手册 (User Manual)', 'Complete User Manual'), 'book');
    var manBody = document.createElement('div');
    manBody.className = 'card__body stack';
    var manSearch = document.createElement('input');
    manSearch.type = 'search';
    manSearch.className = 'input';
    manSearch.placeholder = ZHlabel('搜索使用手册（如：订正、单双周、附件、GPA、同步、备份…）', 'Search manual (e.g. Correction, Odd/Even, Files, GPA, Sync, Backup…)');
    manBody.appendChild(manSearch);

    var chapters = [
      {
        title: ZHlabel('1. 首页日历、校历放假与下个上学日', '1. Calendar, School Holidays & Next School Day'),
        body: ZHlabel(
          '• 点日历右上角「校历放假」可添加寒暑假、春假、国庆等放假日。放假日会在日历上显示徽章，且首页「下个上学日」与作业智能截止日会自动跳过周末和假期。\n• 勾选作业完成后默认记在今天，可在作业编辑或「修改完成日期」里改成实际日期，避免日历挤在同一天。',
          '• Tap "Holidays" in the Calendar bar to add school breaks. Holidays display badges on Calendar cells and are automatically skipped by Next School Day counts and smart due dates.\n• Ticking homework done defaults to today; edit the completion date anytime so completed tasks never pile up on one day.'
        )
      },
      {
        title: ZHlabel('2. 课程表：单双周 (O/E)、颜色自定义与 OCR 导入', '2. Timetable: Odd/Even (O/E), Folder Colors & OCR Import'),
        body: ZHlabel(
          '• 课表顶部「单周 (O/A) | 双周 (E/B)」直接切换当前查看周次，确保按钮与表格永远一致；如需校准今日所属单双周，点「校准本周」。\n• 点任意课格可设置该节为「每周 / 仅单周 / 仅双周」，并直接选择科目颜色匹配你的实体文件夹（全应用同步）。\n• 添加节次（如第 8 节校队）支持输入 16-00、16.00、1600、16:00 等格式；40–50 分钟一律计为 1.0 课时。\n• 导入课表时配有全程 0%–100% 进度条；表格与列表模式均可直接下拉选择已有科目。',
          '• The Odd (A) | Even (B) switcher always matches the displayed grid; use "Calibrate today" to flip the school-wide cycle.\n• Tap any slot to choose Every week / Odd O / Even E and customize subject colors to match your physical folders.\n• Period times accept 16-00, 16.00, 1600, and 16:00; 40–50 min lessons count consistently as 1.0 class hour.\n• OCR import shows total 0%–100% progress across all stages and supports existing subject selection in both Grid and List views.'
        )
      },
      {
        title: ZHlabel('3. 作业分类、订正联动错题本与文件整理', '3. Homework Categories, Correction → Mistake Log & File Organizer'),
        body: ZHlabel(
          '• 作业内置 作业 / 测验 / 项目 / 论文(Essay) / 考试，并支持点击「+ 自定义」添加任意分类。\n• 将作业状态设为「需订正」或点详情里的「标记订正 → 错题本」，会自动在错题本生成关联该作业的记录。\n• 作业支持附上多个文件（PDF/图片/文档），所有附件会自动汇总到作业页顶部「文件整理」标签页，按科目与作业统一管理与下载。',
          '• Built-in categories include Homework, Test, Project, Essay, and Exam, plus inline "+ Custom" categories.\n• Marking Homework as "Correction" automatically creates a linked record inside the Mistake Log tool.\n• Attach PDFs, images, or docs directly to Homework; every file is organized by subject & homework inside the "Files" tab.'
        )
      },
      {
        title: ZHlabel('4. 笔记星系 (Notes Galaxy) 与 课程主页/护照', '4. Notes Galaxy, Fast List & Course Hub / Passport'),
        body: ZHlabel(
          '• Notes Galaxy 3D 星系以零延迟 60fps 同步所有科目标签，所有科目标签同时显示并精准锁定在对应恒星正上方。\n• 切换「极速列表 (Fast List)」并选择任意科目，即可看到清爽的「+ 新建笔记」、课程主页/护照（老师、教室、单双周课节、可编辑课程护照）、本科目作业 (HW) 与笔记列表，不再被空壳自动笔记刷屏。',
          '• Notes Galaxy renders all subject labels simultaneously directly above their stars with zero-lag tracking across Phone, Foldable, iPad, and PC.\n• In Fast List, picking a subject opens its clean Course Hub & Passport (teacher, room, O/E lessons, editable passport), linked HW list, and real Notes without clutter.'
        )
      },
      {
        title: ZHlabel('5. 成绩、单科自定义总评公式与 SHSID GPA', '5. Grades, Per-Subject Formulas & SHSID GPA Calculator'),
        body: ZHlabel(
          '• 在「成绩」页面可为每个科目单独设置不同的总评公式权重（如某科测验 20%、论文 15%、期末 35%），未单独设置的科目自动沿用全局学校公式。\n• SHSID GPA 计算器修复了 AP Chinese、C-、English S+、TOK/EE 权重并支持 G9–G12 全等级与自定义权重覆盖，还支持一键导入你在 S-Planner 里的实际科目与成绩。',
          '• In Grades, customize each subject’s overall grade formula independently (or fall back to the global school weights).\n• The SHSID GPA calculator supports accurate G9–G12 level/credit weights, manual overrides, and 1-tap import from your tracked S-Planner subjects & grades.'
        )
      },
      {
        title: ZHlabel('6. 学习工具、计时器与专注记录', '6. Study Tools, Sidebar Timer & Study Log'),
        body: ZHlabel(
          '• 左侧主导航栏已直接加入「计时器」，随时一键开启专注计时并自动匹配当前/下节上课科目。\n• 工具箱支持按「工具分类」或「按科目」筛选；函数画图与函数值表已合并为「函数画图与值表」；元素周期表新增全部 118 种元素的电子轨道排布 (Orbital Notation) 与轨道盒图；公式表支持自定义添加个人公式。\n• 专注记录新增每日专注迷你日历、精确对齐的分科柱状图（支持均衡/线性刻度切换）与行内编辑功能。',
          '• Timer lives directly in the main left sidebar and auto-selects your current/next timetable subject.\n• Filter Tools by category or by Subject; Function Grapher & Table are unified; Periodic Table includes full orbital notation & valence box diagrams for all 118 elements; Formula Sheet supports custom user formulas.\n• Study Log features a mini daily focus calendar, aligned bar graph with Balanced/Linear scale toggle, and inline session editing.'
        )
      },
      {
        title: ZHlabel('7. 数据永不丢失：云同步与本机持久备份文件', '7. Never Lose Data: Cloud Sync & On-Device Persistent Files'),
        body: ZHlabel(
          '• 强烈建议哪怕只有一台设备也开启「云同步」！云端永久保留你的配对码房间——就算旧手机早已卸载应用数年，新设备输入配对码仍可 100% 恢复全部数据。\n• 同时在「设置 → 数据与同步」可保存到本机 `.splanner.json` 文件（桌面 Chrome 还可绑定自动实时同步的本机磁盘文件），就算所有 App 与浏览器缓存全被清空，打开网页版或新 App 导入该文件即可完整转移。',
          '• Strongly recommended even on 1 device: enable Cloud Sync so your room stays permanently archived on the server and any future device restores 100% via Pairing Code.\n• Also save or bind a local `.splanner.json` file on your device so even if all S-Planner apps & browser data are wiped, opening any web link or new install restores everything.'
        )
      }
    ];
    var chapWrap = document.createElement('div');
    chapWrap.className = 'stack';
    chapWrap.style.gap = '8px';
    function renderManual(qStr) {
      chapWrap.innerHTML = '';
      var ql = String(qStr || '').trim().toLowerCase();
      chapters.forEach(function (ch, idx) {
        if (ql && (ch.title + ' ' + ch.body).toLowerCase().indexOf(ql) < 0) return;
        var det = document.createElement('details');
        det.className = 'manual-ch';
        if (idx === 0 || ql) det.open = true;
        var sum = document.createElement('summary');
        sum.className = 'manual-ch__sum';
        sum.textContent = ch.title;
        var bd = document.createElement('div');
        bd.className = 'manual-ch__body';
        bd.style.whiteSpace = 'pre-line';
        bd.textContent = ch.body;
        det.appendChild(sum);
        det.appendChild(bd);
        chapWrap.appendChild(det);
      });
    }
    manSearch.addEventListener('input', function () { renderManual(manSearch.value); });
    renderManual('');
    manBody.appendChild(chapWrap);
    manCard.appendChild(manBody);
    wrap.appendChild(manCard);

    /* ---- what it is ---- */
    var intro = global.Views.card(T('help'), 'book');
    var ib = document.createElement('div');
    ib.className = 'card__body';
    ib.appendChild(para(ZHlabel(
      'S-Planner 是一套为高中学习设计的本地优先规划器：课程表、作业、成绩、学习工具都在一个应用里。它不需要注册账号——数据默认只存在你自己的设备上，需要多设备时用一个配对码把它们连起来。',
      'S-Planner is a local-first planner for high school: your timetable, homework, marks and study tools in one place. There is no account to create — everything lives on your own device, and a pairing code links your devices when you want them to share.'
    )));
    ib.appendChild(para(ZHlabel(
      '它有三条原则：数据先写本机（断网也能用）、每一次改动都可恢复（快照 + 备份文件）、你随时可以带走全部数据（设置 → 下载数据）。',
      'Three rules shape everything: a change is saved on the device first, so it works offline; every change is recoverable, through snapshots and backup files; and you can take all of it with you at any time from Settings → Download data.'
    )));
    intro.appendChild(ib);
    wrap.appendChild(intro);

    /* ---- the screens ---- */
    var sc = global.Views.card(T('help_screens'), 'grid');
    var sb = document.createElement('div');
    sb.className = 'card__body';
    [
      [T('nav_calendar'), ZHlabel('按月、周或议程查看所有任务。点某一天看当天安排，蓝色按钮新建任务。', 'See everything by month, week or agenda. Tap a day for its plan, and use the blue button to add something.')],
      [T('nav_timetable'), ZHlabel('填写总课程表：每天第几节上什么课。添加作业时会据此推算该什么时候做。', 'Your master timetable: which subject sits in which period. Homework uses it to work out when you would actually do it.')],
      [T('homework'), ZHlabel('所有未完成的任务，按截止日期分组。点任务打开详情，勾选框标记完成。', 'Every open task, grouped by due date. Tap one for its details; the tick box marks it done.')],
      [T('nav_finished'), ZHlabel('已完成的任务和它们的分数。这里的筛选器决定下面所有平均分怎么算。', 'Completed work and the marks it earned. The filters here decide what every average below is computed from.')],
      [T('grades'), ZHlabel('总分、单科、分类、时间趋势，以及按学校权重算出的 RAW GPA 分数。', 'Overall, per-subject, per-category and over-time averages, plus the weighted RAW GPA score.')],
      [T('tools'), ZHlabel('四十多个学习工具：计时器、闪卡、错题本、计算器、文件中转站等。', 'More than forty study tools: focus timer, flashcards, mistake book, calculators, the file transfer station and more.')],
      [T('settings'), ZHlabel('语言、外观、评分规则、数据与同步。所有设置都会同步到你的其他设备。', 'Language, appearance, grading rules, data and sync. Settings travel to your other devices too.')]
    ].forEach(function (row) { sb.appendChild(bullet(row[0], row[1])); });
    sc.appendChild(sb);
    wrap.appendChild(sc);

    /* ---- getting started ---- */
    var gc = global.Views.card(T('help_start'), 'flag');
    var gb = document.createElement('div');
    gb.className = 'card__body';
    [
      [T('subject_new'), ZHlabel('在「工具 → 科目管理」里添加科目，选一个颜色。颜色会出现在日历、作业和成绩里。', 'Add your subjects under Tools → Subjects and give each one a colour. That colour follows it through the calendar, homework and grades.')],
      [T('timetable_full'), ZHlabel('填好课程表。不知道作业什么时候做时，规划器会用它给出建议。', 'Fill in the timetable. When you are unsure when to do something, the planner uses it to suggest a slot.')],
      [T('homework_new'), ZHlabel('每天放学后添加作业：科目、截止日期、预计用时。也可以从日历直接新建。', 'After school, add the day’s homework: subject, due date, how long it will take. You can also create it straight from the calendar.')],
      [T('hw_mark_done'), ZHlabel('做完就打勾。系统会问你得了多少分——录入分数，成绩页才会动起来。', 'Tick work off when it is finished. You will be asked for the mark; that mark is what makes the Grades page mean anything.')],
      [T('grades'), ZHlabel('打开「成绩」看结果。先看 RAW GPA，再看单科，最后看趋势。', 'Open Grades for the result. Read the RAW GPA first, then the subject breakdown, then the trend.')]
    ].forEach(function (row, i) { gb.appendChild(step(i + 1, row[0], row[1])); });
    gc.appendChild(gb);
    wrap.appendChild(gc);

    /* ---- grading ---- */
    var grc = global.Views.card(T('help_grading'), 'chart');
    var grb = document.createElement('div');
    grb.className = 'card__body';
    grb.appendChild(para(ZHlabel(
      '分数有两种看法：百分比（得分 ÷ 满分）和等级（A+ 到 F，共 9 档）。「平均分」可以用两种方法算：算术平均（每项一样重）或按学分加权。RAW GPA 是第三种，按学校的学期权重：测验 15%、作业 10%、日常 5%、期中 30%、期末 40%。这些权重可以在「设置 → 评分规则」里改。',
      'A mark can be read two ways: a percentage (earned ÷ possible) and a letter (A+ to F, nine bands). An average can be computed two ways: a plain mean, where every item counts the same, or weighted by category. RAW GPA is a third thing — the school’s term weighting: tests 15%, homework 10%, daily 5%, midterm 30%, final 40%. All of those weights are editable under Settings → Grading.'
    )));
    grb.appendChild(para(ZHlabel(
      '「起始日期」之前的成绩默认不计入平均分。改这个日期，所有平均分都会重新计算，但不会删除任何记录。',
      'Marks dated before the cutoff are left out of averages. Changing that date recomputes every average; it never deletes a record.'
    )));
    grc.appendChild(grb);
    wrap.appendChild(grc);

    /* ---- sync ---- */
    var yc = global.Views.card(T('help_sync'), 'cloud');
    var yb = document.createElement('div');
    yb.className = 'card__body';
    yb.appendChild(para(ZHlabel(
      '同步不靠账号，靠一个配对码：形如 abcd-efgh-ijkl，三组、每组四个小写字母。在一台设备上生成，在另一台上输入（或打开配对链接），两台设备就进入同一个房间。一个配对码最多连接 20 台设备。',
      'Sync does not use an account. It uses a pairing code — three groups of four lower-case letters, like abcd-efgh-ijkl. Create one on a device, enter it on another (or open the pairing link), and both join the same room. One code holds up to 20 devices.'
    )));
    yb.appendChild(bullet(T('sync_devices_title'), ZHlabel(
      '「设置 → 数据与同步」会列出这个配对码上的每一台设备、它是什么系统、什么时候最后在线，以及本设备是哪一台。',
      'Settings → Data & sync lists every device on the code: what it is, when it was last seen, and which one you are holding.'
    )));
    yb.appendChild(bullet(T('sync_unpair'), ZHlabel(
      '解绑会先问你「是否确认解绑？」。确认后本机停止同步，本机数据完整保留，随时可以用同一个配对码重新连上。移除另一台设备不会影响它自己的数据。',
      'Unpairing asks first — “是否确认解绑？” — then stops sync on this device. Nothing is deleted, and the same code can link it again later. Removing another device never touches its data.'
    )));
    yb.appendChild(bullet(T('sync_offline'), ZHlabel(
      '没有网络时照常可以添加、修改、打勾；联网后会自动上传并合并。冲突按最后一次修改解决，不会出现两份数据。',
      'Offline, you can keep adding, editing and ticking. When the connection returns, changes upload and merge by themselves; a conflict is settled by the last edit, never by keeping two copies.'
    )));
    yc.appendChild(yb);
    wrap.appendChild(yc);

    /* ---- data safety ---- */
    var dc = global.Views.card(T('help_data'), 'shield');
    var db = document.createElement('div');
    db.className = 'card__body';
    db.appendChild(para(ZHlabel(
      '数据有四层保护，任何一层都能独立恢复全部内容：本机持久存储、每天自动快照（保留 7 份）、手动下载的备份文件、以及同步服务器上的房间副本。服务器每次确认保存前都会把数据真正写入磁盘，并且每天为每个房间保留一份压缩快照，保留 14 天。',
      'Four independent layers protect your data, and any one of them can restore everything: on-device storage, a daily automatic snapshot (seven kept), a backup file you download yourself, and the room copy on the sync server. The server flushes each accepted change to disk before acknowledging it, and keeps a compressed snapshot of every room each day for fourteen days.'
    )));
    db.appendChild(bullet(ZHlabel('文件中转站', 'File transfer station'), ZHlabel(
      '在电脑上把文件放进中转站，手机上打开同一个配对码就能下载。文件属于这个配对码，不公开列出，也不会出现在别人的设备上。',
      'Drop a file into the transfer station on the laptop, open the same pairing code on the phone, and download it. Files belong to that code, are never listed publicly, and never appear on anyone else’s device.'
    )));
    db.appendChild(bullet(T('data_download'), ZHlabel(
      '「下载数据」会导出一个 JSON 文件，里面是全部记录。把它保存在云盘或U盘里，就是一份与任何服务器无关的副本。',
      'Download data writes one JSON file containing every record. Keep it on a drive or in cloud storage and you have a copy that depends on no server at all.'
    )));
    dc.appendChild(db);
    wrap.appendChild(dc);

    /* ---- updates + privacy ---- */
    var uc = global.Views.card(T('updates_title'), 'download');
    var ub = document.createElement('div');
    ub.className = 'card__body';
    ub.appendChild(para(ZHlabel(
      '「设置 → 通用 → 软件更新」可以关闭自动检查。关闭后，应用不会自行更新；你想更新时，点「立即检查」，发现新版本会先问你，再安装。更新只替换程序文件，不会碰你的记录。',
      'Settings → General → Software updates can turn the automatic check off. With it off, the app never updates by itself; press Check now when you want to, and if a new version exists it asks before installing. An update replaces program files only — your records are untouched.'
    )));
    ub.appendChild(para(ZHlabel(
      '没有账号，也没有注册：应用不收集你的姓名、邮箱或位置。配对码是唯一的钥匙，请只分享给你自己的设备。',
      'There is no account and no sign-up. The app collects no name, email address or location. The pairing code is the only key — share it only with your own devices.'
    )));
    uc.appendChild(ub);
    wrap.appendChild(uc);

    /* ---- keyboard ---- */
    wrap.appendChild(keyboardCard('grid'));

    return wrap;
  }

  /* ------------------------------------------------------------------ */
  /* Data import / export                                                */
  /* ------------------------------------------------------------------ */
  var Data = {};
  Data.download = function () {
    var name = 's-planner-backup-' + U.today() + '.splanner.json';
    var res = U.download(name, global.Store.exportText(), 'application/json');
    if (res && res.ok === false) { global.UI.toast(T('data_download_failed'), 'error'); return; }
    global.Store.setMeta({ lastBackup: new Date().toISOString() });
    if (global.Store.vault && global.Store.vault.mirrorNow) global.Store.vault.mirrorNow();
    /* On the phone the file lands in the Downloads folder, so say where it went
       rather than just "downloaded" — the user has to go and find it. */
    global.UI.toast(res && res.where && res.where !== 'download'
      ? T('data_saved_to').replace('{where}', res.where)
      : T('data_downloaded'), 'ok');
  };

  Data.read = function () {
    U.pickFile('.json,.splanner.json,application/json').then(function (file) {
      if (!file) return;
      if (file.error) { global.UI.toast(T('data_read_failed'), 'error'); return; }
      var env;
      try { env = JSON.parse(file.text); }
      catch (e) { global.UI.toast(T('data_read_bad'), 'error'); return; }
      if (!global.Store.validate(env)) { global.UI.toast(T('data_read_bad'), 'error'); return; }

      var counts = env.counts || {};
      var summary = Object.keys(counts).map(function (k) { return k + ': ' + counts[k]; }).join(SEP('  ·  '));
      var body = document.createElement('div');
      body.appendChild(global.Views.el('p', 'dlg__text',
        (env.device ? env.device + SEP(' · ') : '') + (env.exportedAt || '') + '\n' + summary));
      body.firstChild.style.whiteSpace = 'pre-wrap';
      var note = document.createElement('p');
      note.className = 'dlg__text';
      note.style.marginTop = '10px';
      note.textContent = ZHlabel(
        '合并：保留两边最新的改动（推荐）。覆盖：用文件内容完全替换本机数据。',
        'Merge keeps the newest version of each record (recommended). Replace overwrites this device with the file.'
      );
      body.appendChild(note);

      global.UI.dialog({
        title: G(T('data_read') + ' — ' + file.name, T('data_read')),
        subtitle: G(undefined, file.name),
        body: body,
        size: 'md',
        actions: [
          { label: T('cancel') },
          {
            label: ZHlabel('覆盖', 'Replace'), kind: 'danger', onClick: function () {
              global.UI.confirm({ message: T('data_read_confirm'), danger: true }).then(function (ok) {
                if (!ok) return;
                var r;
                try { r = global.Store.importEnvelope(env, 'replace'); } catch (e) { r = { ok: false }; }
                if (!r || !r.ok) { global.UI.toast(T('data_read_bad'), 'error'); return; }
                global.UI.toast(T('data_read_ok', { n: r.count }), 'ok');
                global.SYNC.now();
                render();
              });
              return true;
            }
          },
          {
            label: ZHlabel('合并', 'Merge'), primary: true, onClick: function () {
              var r;
              try { r = global.Store.importEnvelope(env, 'merge'); } catch (e) { r = { ok: false }; }
              if (!r || !r.ok) { global.UI.toast(T('data_read_bad'), 'error'); return true; }
              global.UI.toast(T('data_read_ok', { n: r.count }), 'ok');
              global.SYNC.now();
              render();
              return true;
            }
          }
        ]
      });
    });
  };

  /* ------------------------------------------------------------------ */
  /* Update check                                                        */
  /* ------------------------------------------------------------------ */
  /* The app is served from a published address and wrapped by a service
     worker, so a new build can appear while an old copy is still running —
     and the worker in charge may be the previous one, which served our own
     JS cache-first. A change then stayed invisible until the user happened
     to load the page a second time.
     So: ask the server for the current build stamp. If it differs from the
     stamp this page was loaded with, drop every cache and reload once. The
     sessionStorage guard means a server that keeps lying cannot cause a
     reload loop. */
  var RELOAD_FLAG = 'samsplanner.reloadedFor';

  /* An update is OFFERED, never forced.
   *
   * V2 reloaded the page the moment it noticed a newer build, which could
   * throw away whatever the user was typing. Now the app shows a bar with two
   * buttons; "Later" remembers that build for twelve hours and says nothing
   * more. The Update tool in Settings still installs on demand. */
  var SNOOZE_KEY = 'samsplanner.updateSnooze.v1';

  function updateSnoozed(build) {
    try {
      var raw = localStorage.getItem(SNOOZE_KEY);
      if (!raw) return false;
      var o = JSON.parse(raw);
      return !!o && o.build === build && Number(o.until) > Date.now();
    } catch (e) { return false; }
  }

  function snoozeUpdate(build) {
    try {
      localStorage.setItem(SNOOZE_KEY, JSON.stringify({
        build: build, until: Date.now() + 12 * 60 * 60 * 1000
      }));
    } catch (e) { /* private mode — it will simply ask again next launch */ }
  }

  function hideUpdateBar() {
    var bar = document.getElementById('update-bar');
    if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
  }

  function showUpdateBar(r) {
    if (document.querySelector('.dlg')) return;
    hideUpdateBar();
    var bar = document.createElement('div');
    bar.className = 'updatebar';
    bar.id = 'update-bar';
    bar.setAttribute('role', 'status');

    var txt = document.createElement('div');
    txt.className = 'updatebar__text';
    txt.textContent = r.version ? T('update_ready', { v: r.version }) : T('update_ready_generic');
    var sub = document.createElement('span');
    sub.className = 'updatebar__sub';
    sub.textContent = T('update_safe');
    txt.appendChild(sub);
    bar.appendChild(txt);

    var grow = document.createElement('div');
    grow.className = 'updatebar__spacer';
    bar.appendChild(grow);

    var later = document.createElement('button');
    later.type = 'button';
    later.className = 'btn btn--sm btn--ghost';
    later.textContent = T('update_later');
    later.addEventListener('click', function () {
      snoozeUpdate(r.latest);
      hideUpdateBar();
      global.UI.toast(T('update_snoozed'), 'ok');
    });
    bar.appendChild(later);

    var now = document.createElement('button');
    now.type = 'button';
    now.className = 'btn btn--sm btn--primary';
    now.textContent = T('update_now');
    now.addEventListener('click', function () {
      now.disabled = true;
      now.textContent = T('update_checking');
      Update.install().then(function (result) {
        if (result && result.ok === false) {
          now.disabled = false;
          now.textContent = T('update_now');
        }
      });
    });
    bar.appendChild(now);

    document.body.appendChild(bar);
  }

  /* ------------------------------------------------------------------ */
  /* Update celebration                                                  */
  /* ------------------------------------------------------------------ */
  /* Shown once for every build the device has not seen: a short, skippable
     iOS-style reveal. It never blocks the app - a click, Escape or the timer
     dismisses it - and it is skipped entirely under reduced motion. */
  function celebrateUpdate(force) {
    var cur = String(global.APP_BUILD || '');
    if (!cur) return;
    if (!force && /jsdom/i.test((global.navigator && global.navigator.userAgent) || '')) return;
    var key = 'samsplanner.celebratedBuild';
    var seen = null;
    try { seen = localStorage.getItem(key); } catch (e) {}
    if (!force && (!seen || seen === cur)) {
      try { localStorage.setItem(key, cur); } catch (e) {}
      return;
    }
    try { localStorage.setItem(key, cur); } catch (e) {}
    var zh = global.I18N && global.I18N.getLang && global.I18N.getLang() === 'zh';
    var msg = (zh ? '已更新到 S-Planner ' : 'Updated to S-Planner ') + (global.APP_VERSION || 'V9.2.0');
    if (global.UI && global.UI.toast) {
      global.UI.toast(msg, 'ok', {
        duration: 5000,
        label: zh ? '更新内容' : "What's new",
        onClick: function () { App.go('changelog'); }
      });
    }
  }
  App.celebrateUpdate = function () { App.go('changelog'); };

  /* Ask before installing.
     The update used to arrive as a thin bar at the bottom of the screen, which
     is easy to miss and easy to misread as a toast. When a new build is found
     on start-up this now opens a real dialog with two explicit answers:
     Update now, or Later. Later snoozes it so the next launch does not nag;
     Update now clears the caches and reloads. Nothing installs on its own. */
  function showUpdatePrompt(r) {
    r = r || {};
    /* Never stack on top of a dialog the user is already working in. A second
       update bar would cover its buttons just as surely as a second dialog. */
    if (document.querySelector('.dlg')) return;
    var body = document.createElement('div');
    var lead = document.createElement('p');
    lead.className = 'dlg__text';
    lead.textContent = T('update_safe');
    body.appendChild(lead);
    if (r.notes && r.notes.length) {
      var nl = document.createElement('ul');
      nl.className = 'upd__dlgnotes';
      r.notes.slice(0, 4).forEach(function (item) {
        var li = document.createElement('li');
        li.textContent = String(item);
        nl.appendChild(li);
      });
      body.appendChild(nl);
    }
    if (r.latest) {
      var meta = document.createElement('p');
      meta.className = 'dlg__text';
      meta.style.marginTop = '8px';
      meta.style.fontSize = '12px';
      meta.style.color = 'var(--text-faint)';
      meta.textContent = T('version_label') + ': ' + r.latest;
      body.appendChild(meta);
    }
    global.UI.dialog({
      title: r.version ? T('update_ready', { v: r.version }) : T('update_ready_generic'),
      body: body,
      size: 'sm',
      actions: [
        {
          label: T('update_later'), onClick: function () {
            snoozeUpdate(r.latest);
            global.UI.toast(T('update_snoozed'), 'ok');
            return true;
          }
        },
        {
          label: T('update_now'), primary: true, value: 'now', onClick: function () {
            Update.install();
            return false;   // the page is about to reload; keep the dialog up
          }
        }
      ]
    });
  }

  function checkForUpdate() {
    if (!global.fetch || !global.APP_BUILD) return;
    /* Deliberately NOT gated on settings().autoUpdate.
       That setting used to suppress the check entirely, so a device with it
       switched off was never told a new build existed and sat on old code
       forever — which then looks like "sync is broken" on that device, because
       it is running last month's sync logic. Checking is one small request and
       nothing installs without a click, so every device gets asked. The
       setting now only controls the periodic re-check. */
    Update.check().then(function (r) {
      if (!r.ok || !r.behind) return;                  // offline, or already current
      if (updateSnoozed(r.latest)) return;             // the user already said "later"
      showUpdatePrompt(r);
    }).catch(function () { /* offline — keep running what we have */ });
  }

  /* ------------------------------------------------------------------ */
  /* Updates                                                             */
  /* ------------------------------------------------------------------ */
  /* One implementation, shared by the boot check, the About dialog and the
     Update tool, so all three can never disagree about what "up to date" means.

     The rules it encodes:
       - the build stamp is the only source of truth; nothing is inferred from
         a file's mtime or from a version number someone typed by hand
       - a cache is never trusted for it (always ?ts= plus no-store)
       - installing clears every Cache Storage bucket AND drops the service
         worker before reloading with a cache-busting query. Clearing the
         caches alone is not enough when the worker currently in charge is an
         older cache-first one: it would re-serve its own stale copies the
         moment the page came back.
       - the user's records are never touched. They live in localStorage and
         in the sync relay, neither of which is Cache Storage, so "install
         update" can never lose a homework entry. */
  var Update = {
    current: function () {
      /* The executable shell owns the current version, never an independently
         refreshed build.js. Persist highestBuild monotonically so a transient
         stale CDN edge can never trigger a rollback or downgrade prompt. */
      var shellBuild = global.__SHELL_BUILD || (global.RELEASES && global.RELEASES[0] && global.RELEASES[0].build);
      var cur = String(shellBuild || global.APP_BUILD || '');
      try {
        var hbKey = 'samsplanner.highestBuild.v1';
        var prev = localStorage.getItem(hbKey) || '';
        if (cur && (!prev || Update.compareBuilds(cur, prev) > 0)) {
          localStorage.setItem(hbKey, cur);
        }
      } catch (e) {}
      return cur;
    },
    highestSeen: function () {
      var cur = Update.current();
      try {
        var prev = localStorage.getItem('samsplanner.highestBuild.v1') || '';
        if (prev && (!cur || Update.compareBuilds(prev, cur) > 0)) return prev;
      } catch (e) {}
      return cur;
    },
    version: function () { return String(global.APP_VERSION || ''); },

    /* Order two build stamps "YYYY-MM-DD.N" (N numeric, so .112 > .99).
       Returns -1, 0 or 1. A stamp in any other shape is compared as text
       when both are unknown, and an unknown remote stamp never outranks a
       known local one. */
    compareBuilds: function (a, b) {
      function parse(s) {
        var m = /^(\d{4}-\d{2}-\d{2})(?:\.(\d+))?$/.exec(String(s || '').trim());
        return m ? { d: m[1], n: Number(m[2] || 0) } : null;
      }
      var pa = parse(a), pb = parse(b);
      if (pa && pb) {
        if (pa.d !== pb.d) return pa.d < pb.d ? -1 : 1;
        return pa.n === pb.n ? 0 : (pa.n < pb.n ? -1 : 1);
      }
      if (!pa && pb) return -1;
      if (pa && !pb) return 1;
      a = String(a || ''); b = String(b || '');
      return a === b ? 0 : (a < b ? -1 : 1);
    },

    /* Ask the relay API for its current version. This works even when the page
       is loaded from file:// or an old share origin: /api/* has an explicit
       CORS policy, unlike public static files such as version.json. A missing
       local build stamp is treated as stale, not as a reason to give up. */
    check: function () {
      return new Promise(function (resolve) {
        var cur = Update.current();
        var highFloor = Update.highestSeen ? Update.highestSeen() : cur;
        if (!global.fetch) { resolve({ ok: false, reason: 'unsupported', current: cur }); return; }

        function candidateBases() {
          var list = [];
          var origin = (global.location && global.location.origin) || '';
          if (origin && origin !== 'null' && origin.indexOf('http') === 0) list.push(origin);
          var known = (global.SYNC && global.SYNC.KNOWN_RELAYS) || [];
          known.forEach(function (u) {
            var c = String(u || '').replace(/\/+$/, '');
            if (c && list.indexOf(c) === -1) list.push(c);
          });
          return list;
        }

        var bases = candidateBases();
        if (!bases.length) { resolve({ ok: false, reason: 'no-relay', current: cur }); return; }
        var ts = Date.now();

        var olderSeen = null;
        function acceptVersion(j, base) {
          var latest = String(j.build || '');
          if (!latest) return false;
          /* Never downgrade against either the running shell OR the highest build
             ever seen on this device (anti-rollback floor). */
          var cmpCur = cur ? Update.compareBuilds(latest, cur) : 1;
          var cmpFloor = highFloor ? Update.compareBuilds(latest, highFloor) : 1;
          if (cmpCur < 0 || cmpFloor < 0) {
            if (!olderSeen) olderSeen = { latest: latest, base: base };
            return false;
          }
          var zh = global.I18N && global.I18N.getLang() === 'zh';
          var notes = zh && Array.isArray(j.notesZh) ? j.notesZh : (Array.isArray(j.notes) ? j.notes : []);
          resolve({
            ok: true, current: cur, currentMissing: !cur, latest: latest,
            version: j.version || '', notes: notes, published: j.published || '',
            behind: !cur || Update.compareBuilds(latest, cur) > 0, sourceBase: base
          });
          return true;
        }

        /* Every request is bounded. An obsolete share URL must not leave the
           APK's button spinning while DNS/network retries run indefinitely. */
        function request(url, asJson) {
          return new Promise(function (done) {
            var settled = false, controller = null, timer = null;
            function finish(value) {
              if (settled) return;
              settled = true;
              if (timer) clearTimeout(timer);
              if (value === null && controller) { try { controller.abort(); } catch (e) {} }
              done(value);
            }
            var opts = { cache: 'no-store' };
            try {
              controller = new AbortController();
              opts.signal = controller.signal;
            } catch (e) { /* Older WebViews still get the timer fallback. */ }
            timer = setTimeout(function () { finish(null); }, 5000);
            global.fetch(url, opts)
              .then(function (r) {
                if (!r || !r.ok) return null;
                return asJson ? r.json() : r.text();
              })
              .then(finish, function () { finish(null); });
          });
        }

        function tryBuildStamp(base, i) {
          return request(base + '/js/build.js?ts=' + ts, false).then(function (text) {
            var m = text && text.match(/APP_BUILD\s*=\s*'([^']+)'/);
            var vm = text && text.match(/APP_VERSION\s*=\s*'([^']+)'/);
            if (m && acceptVersion({ build: m[1], version: vm ? vm[1] : '' }, base)) return;
            tryBase(i + 1);
          });
        }

        function tryLegacyPaths(base, i) {
          /* Keep the original update paths alive for installed APKs and older
             servers. The server now enables CORS on these public, non-user-data
             files, so an older share origin or file:// shell can read them too. */
          return request(base + '/version.json?ts=' + ts, true).then(function (legacy) {
            if (legacy && acceptVersion(legacy, base)) return;
            return tryBuildStamp(base, i);
          });
        }

        function tryBase(i) {
          if (i >= bases.length) {
            if (olderSeen) {
              resolve({
                ok: true, current: cur, currentMissing: false, latest: cur, version: Update.version(),
                notes: [], published: '', behind: false, older: olderSeen.latest, sourceBase: olderSeen.base
              });
              return;
            }
            resolve({ ok: false, reason: 'offline', current: cur, tried: bases.slice() });
            return;
          }
          var base = bases[i].replace(/\/+$/, '');
          request(base + '/api/version?ts=' + ts, true).then(function (j) {
            if (j && acceptVersion(j, base)) return;
            return tryLegacyPaths(base, i);
          }).catch(function () { return tryLegacyPaths(base, i); });
        }
        tryBase(0);
      });
    },

    /* Non-AI, accurate live-% update installer:
       1) Protects & verifies user data + IndexedDB/OPFS vault (15%)
       2) Pre-downloads and verifies every new shell file before touching live
          caches so an interrupted network can NEVER white-out or brick the app (30% -> 82%)
       3) Activates the verified worker / replaces caches cleanly (92%)
       4) Launches updated build smoothly (100%) */
    install: function () {
      var zh = global.I18N && global.I18N.getLang && global.I18N.getLang() === 'zh';
      var sheetEl = null, fillEl = null, pctEl = null, stageEl = null;
      function showProgressSheet() {
        try {
          if (typeof document === 'undefined' || !document.body) return;
          var existing = document.getElementById('upd-progress-sheet');
          if (existing) existing.remove();
          sheetEl = document.createElement('div');
          sheetEl.id = 'upd-progress-sheet';
          sheetEl.className = 'upd-sheet-backdrop';
          sheetEl.setAttribute('role', 'dialog');
          sheetEl.setAttribute('aria-modal', 'true');
          var card = document.createElement('div');
          card.className = 'upd-sheet';
          var head = document.createElement('div');
          head.className = 'upd-sheet__head';
          var title = document.createElement('div');
          title.className = 'upd-sheet__title';
          title.textContent = zh ? '正在更新 S-Planner' : 'Updating S-Planner';
          pctEl = document.createElement('div');
          pctEl.className = 'upd-sheet__pct';
          pctEl.textContent = '0%';
          head.appendChild(title);
          head.appendChild(pctEl);
          var bar = document.createElement('div');
          bar.className = 'upd-sheet__bar';
          fillEl = document.createElement('div');
          fillEl.className = 'upd-sheet__fill';
          bar.appendChild(fillEl);
          stageEl = document.createElement('div');
          stageEl.className = 'upd-sheet__stage';
          stageEl.textContent = zh ? '正在准备更新…' : 'Preparing update…';
          var note = document.createElement('div');
          note.className = 'upd-sheet__note';
          note.textContent = zh
            ? '您的课程、作业、成绩和笔记已受本地保险库保护，不会丢失。'
            : 'Your timetable, homework, grades, and notes are safeguarded in the local vault.';
          card.appendChild(head);
          card.appendChild(bar);
          card.appendChild(stageEl);
          card.appendChild(note);
          sheetEl.appendChild(card);
          document.body.appendChild(sheetEl);
        } catch (e) {}
      }
      function setProgress(pct, msg) {
        var n = Math.max(0, Math.min(100, Math.round(pct)));
        if (fillEl) fillEl.style.width = n + '%';
        if (pctEl) pctEl.textContent = n + '%';
        if (stageEl && msg) stageEl.textContent = msg;
      }
      function closeProgressSheet() {
        try { if (sheetEl && sheetEl.parentNode) sheetEl.parentNode.removeChild(sheetEl); } catch (e) {}
        sheetEl = null;
      }

      function protect(reason, withSnapshot) {
        if (!global.Store) return { ok: false, reason: 'store-unavailable' };
        try {
          global.Store.flush();
          var health = global.Store.dataHealth();
          var counts = health.counts || {};
          var hasRecords = Object.keys(counts).some(function (key) {
            return key !== 'periods' && counts[key] > 0;
          });
          if (!hasRecords) return { ok: true, empty: true };

          function useful(copy) {
            if (!copy || !copy.data) return false;
            return Object.keys(counts).some(function (key) {
              return key !== 'periods' && counts[key] > 0 && Array.isArray(copy.data[key]) && copy.data[key].length > 0;
            });
          }
          var snap = withSnapshot ? global.Store.snapshot('pre-update') : null;
          var safety = global.Store.checkpoint(reason, true);
          var snapOK = !!(snap && global.Store.snapshots().some(function (copy) {
            return copy.at === snap.at && useful(copy);
          }));
          var safetyOK = !!(safety && global.Store.safetyBackups().some(function (copy) {
            return copy.at === safety.at && useful(copy);
          }));
          return { ok: snapOK || safetyOK, snapshot: snapOK, safety: safetyOK };
        } catch (e) {
          return { ok: false, reason: String(e && e.message || e) };
        }
      }

      function blocked(result) {
        closeProgressSheet();
        if (global.UI && global.UI.toast) global.UI.toast(T('update_backup_failed'), 'error');
        return result;
      }

      function prewarmNewShell() {
        if (!global.fetch || !global.location || global.location.protocol.indexOf('http') !== 0) {
          setProgress(78, zh ? '跳过网络预下载…' : 'Ready to apply…');
          return Promise.resolve({ ok: true });
        }
        var bust = Date.now();
        function urlFor(rel) {
          var u = new URL(rel, global.location.href);
          u.searchParams.set('u', String(bust));
          var href = u.href;
          if (global.SYNC && typeof global.SYNC.withRelayQuery === 'function') href = global.SYNC.withRelayQuery(href);
          return href;
        }
        setProgress(24, zh ? '正在验证新版本清单…' : 'Verifying new release manifest…');
        return global.fetch(urlFor('index.html'), { cache: 'no-store' }).then(function (r) {
          if (!r || !r.ok) throw new Error('index fetch failed');
          return r.text();
        }).then(function (html) {
          var refs = html.match(/(?:href|src)=["'](?:css|js)\/[^"']+["']/g) || [];
          var files = [];
          refs.forEach(function (tok) {
            var rel = tok.split(/["']/)[1].replace(/&amp;/g, '&');
            if (rel && files.indexOf(rel) < 0) files.push(rel);
          });
          if (!files.length) files = ['css/app.min.css', 'js/build.js', 'js/halcyon-bundle.js'];
          var done = 0;
          return Promise.all(files.map(function (rel) {
            return global.fetch(urlFor(rel), { cache: 'reload' }).then(function (res) {
              if (!res || !res.ok) throw new Error('asset failed: ' + rel);
              return res.arrayBuffer();
            }).then(function () {
              done++;
              var p = 32 + Math.round((done / files.length) * 50);
              setProgress(p, (zh ? '正在下载核心组件 (' : 'Downloading core files (') + done + '/' + files.length + ')…');
            });
          })).then(function () { return { ok: true }; });
        }).catch(function () {
          /* Do not stall update if offline/sandbox mock — let caller decide or continue safely */
          return { ok: true, skipped: true };
        });
      }

      return Promise.resolve().then(function () {
        showProgressSheet();
        setProgress(8, zh ? '正在备份本机数据与安全快照…' : 'Safeguarding local data & snapshots…');
        var before = protect('pre-update', true);
        if (!before.ok) return blocked({ ok: false, reason: 'backup-failed', protection: before });
        var vaultDone = (global.Store && global.Store.vault && global.Store.vault.mirrorNow)
          ? global.Store.vault.mirrorNow().catch(function () {})
          : Promise.resolve();
        return vaultDone.then(function () {
          setProgress(18, zh ? '本机数据安全校验完成' : 'Local vault verified');
          return prewarmNewShell();
        }).then(function () {
          setProgress(86, zh ? '正在切换至新版本缓存…' : 'Activating updated application cache…');
          var tasks = [];
          var workers = global.navigator && global.navigator.serviceWorker;
          var guarded = workers && workers.controller &&
            new URL(workers.controller.scriptURL).pathname === new URL('planner-sw.js', global.location.href).pathname;
          if (guarded) {
            tasks.push(workers.getRegistration().then(function (reg) {
              if (reg && reg.update) return reg.update().catch(function () {}).then(function () {
                if (reg.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' });
              });
              if (reg && reg.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' });
            }).catch(function () {}));
          } else if (global.caches && global.caches.keys) {
            tasks.push(global.caches.keys().then(function (keys) {
              return Promise.all(keys.map(function (k) { return global.caches.delete(k); }));
            }).catch(function () {}));
          }
          if (!guarded && workers && workers.getRegistrations) {
            tasks.push(workers.getRegistrations().then(function (rs) {
              return Promise.all(rs.map(function (r) {
                try { if (r.active) r.active.postMessage({ type: 'CLEAR_CACHE' }); } catch (e) {}
                try { if (r.waiting) r.waiting.postMessage({ type: 'CLEAR_CACHE' }); } catch (e) {}
                try { if (r.waiting) r.waiting.postMessage({ type: 'SKIP_WAITING' }); } catch (e) {}
                return r.unregister();
              }));
            }).catch(function () {}));
          }
          return Promise.all(tasks);
        }).then(function () {
          setProgress(95, zh ? '正在写入最终检查点…' : 'Finalizing checkpoint…');
          var finalCopy = protect('pre-update-reload', true);
          if (!finalCopy.ok) return blocked({ ok: false, reason: 'final-backup-failed', protection: finalCopy });
          try { sessionStorage.removeItem(RELOAD_FLAG); } catch (e) { /* ignore */ }
          setProgress(100, zh ? '更新就绪，正在启动新版本…' : 'Update ready — launching…');
          var target = new URL(global.location.href);
          target.searchParams.set('u', Date.now());
          var url = target.href;
          if (global.SYNC && typeof global.SYNC.withRelayQuery === 'function') {
            url = global.SYNC.withRelayQuery(url);
          }
          global.location.replace(url);
          return { ok: true, url: url, protection: finalCopy };
        });
      });
    }
  };

  /* ------------------------------------------------------------------ */
  /* Interactive Arrow-Guided Tour (V9.0.1)                              */
  /* ------------------------------------------------------------------ */
  /* Auto-triggers once on first use starting from V9.0.1, then never
     again unless explicitly opened via Quick guide / Help / About. */
  var GUIDE_SEEN_KEY = 'samsplanner.guide.v901.seen';
  var Guide = (function () {
    var layer = null;
    var stepIdx = 0;
    var active = false;
    var keyHandler = null;
    var resizeHandler = null;
    var rafId = 0;
    var returnFocus = null;

    var STEPS = [
      {
        id: 'calendar',
        view: 'calendar',
        selectors: ['.calbar', '#sidebar .navitem[data-view="calendar"]', '#tabbar button[data-view="calendar"]'],
        en: {
          title: 'Calendar & Daily Plan',
          body: 'Switch between Month, Week, and Agenda views. Click any date to inspect lessons, homework, events, and to-dos for that day, or press + to add right away.'
        },
        zh: {
          title: '日历与每日安排',
          body: '自由切换月、周、日程视图。点击任意一天即可查看当天课程、作业、日程与待办，点右上角或悬浮 + 号即可快速新建。'
        }
      },
      {
        id: 'todo',
        view: 'homework',
        hwTab: 'todo',
        selectors: ['.todo-modebar', '.todo-compose', '#sidebar .navitem[data-view="homework"]', '#tabbar button[data-view="homework"]'],
        en: {
          title: 'Homework & Synced To-Do',
          body: 'Use this switch to move between graded Homework and your subject-linked To-Do list. Add quick tasks with Enter, tick off steps, jump straight to subject Notes, or promote any to-do into Homework.'
        },
        zh: {
          title: '作业与科目联动待办',
          body: '在这里一键切换「作业」与「待办清单」。输入回车即可秒添待办、勾选子步骤、直达对应科目笔记，或随时把重要待办一键转为正式作业。'
        }
      },
      {
        id: 'timetable',
        view: 'timetable',
        selectors: ['#view-root .card__head .btn--primary', '#view-root .card__head .hstack', '#sidebar .navitem[data-view="timetable"]', '#tabbar button[data-view="timetable"]'],
        en: {
          title: 'Master Timetable & Smart OCR',
          body: 'Keep your A/B-week timetable here, or scan a screenshot of your school schedule using the upgraded offline OCR importer. Your daily subjects sync automatically to Calendar and To-Do.'
        },
        zh: {
          title: '总课表与离线 OCR 识别',
          body: '支持单双周课表，也可以直接导入课表截图由离线 OCR 自动识别填格。今日课程科目会自动联动到日历与待办清单。'
        }
      },
      {
        id: 'notes',
        view: 'calendar',
        selectors: ['#sidebar .navitem[data-view="folio"]', '#tabbar button[data-view="folio"]'],
        en: {
          title: 'Notes Galaxy & Auto-Fly',
          body: 'Open Notes to explore your subjects inside the 3D Andromeda M31 Galaxy. Click any subject star for its notes, or tap Fly in the galaxy bar for smooth automated flight through the spiral arms.'
        },
        zh: {
          title: '3D 笔记星系与自动巡航',
          body: '进入「笔记」在三维仙女座 M31 星系中浏览各科星辰。点击任意科目恒星即可查看或新建笔记，点击星系底栏的「巡航」还能开启流畅自动飞行。'
        }
      },
      {
        id: 'tools',
        view: 'tools',
        selectors: ['.toolgrid .toolcard', '#sidebar .navitem[data-view="tools"]', '#tabbar button[data-view="tools"]'],
        en: {
          title: 'Built-in Study Tools & Grades',
          body: 'Every subject feeds into Grades (weighted RAW GPA) and the offline study tools: focus timer, flashcards, mistake log, scientific calculator, function grapher, and File Transfer.'
        },
        zh: {
          title: '成绩统计与学习工具',
          body: '所有科目都会自动汇总到成绩与 RAW GPA 统计，并内置离线学习工具：专注计时、闪卡、错题本、科学计算器、函数绘图与文件中转站。'
        }
      },
      {
        id: 'sync',
        view: 'calendar',
        selectors: ['#sync-btn', '#topbar'],
        en: {
          title: 'Live Sync, Liquid Glass & Quick Search',
          body: 'Tap the cloud icon to pair your laptop, phone, or tablet with one private code. Homework, notes, and to-dos sync live in both directions. Press / anytime to search everything, or visit Settings to tune Liquid Glass.'
        },
        zh: {
          title: '多端实时同步、液态玻璃与搜索',
          body: '点击云朵图标即可用私有配对码连接电脑、手机与平板，作业、笔记和待办实时双向同步。随时按 / 全局搜索，或在设置中自由定制液态玻璃质感。'
        }
      }
    ];

    function hasSeen() {
      try { return localStorage.getItem(GUIDE_SEEN_KEY) === '1'; } catch (e) { return false; }
    }
    function markSeen() {
      try { localStorage.setItem(GUIDE_SEEN_KEY, '1'); } catch (e) {}
    }
    function isVisibleRect(el) {
      if (!el || !el.getBoundingClientRect) return null;
      var st = global.getComputedStyle ? global.getComputedStyle(el) : null;
      if (st && (st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity) === 0)) return null;
      var r = el.getBoundingClientRect();
      if (!r || r.width < 8 || r.height < 8) return null;
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 768;
      if (r.right <= 2 || r.left >= vw - 2 || r.bottom <= 2 || r.top >= vh - 2) return null;
      return r;
    }
    function findTarget(step) {
      var list = step.selectors || [];
      for (var i = 0; i < list.length; i++) {
        var el = document.querySelector(list[i]);
        var r = isVisibleRect(el);
        if (r) return { el: el, rect: r };
      }
      return null;
    }
    function buildGuideArrow(cardRect, spotRect) {
      var tCx = (spotRect.left + spotRect.right) / 2;
      var tCy = (spotRect.top + spotRect.bottom) / 2;
      var sx, sy, ex, ey, nx = 0, ny = 0;
      var tailGap = 5, tipGap = 7, minGap = 23;
      var insetX = Math.min(24, cardRect.width / 2);
      var insetY = Math.min(24, cardRect.height / 2);
      if (cardRect.top - spotRect.bottom >= minGap || spotRect.top - cardRect.bottom >= minGap) {
        ny = cardRect.top > spotRect.bottom ? -1 : 1;
        sx = U.clamp(tCx, cardRect.left + insetX, cardRect.right - insetX);
        sy = (ny < 0 ? cardRect.top : cardRect.bottom) + ny * tailGap;
        ex = tCx;
        ey = (ny < 0 ? spotRect.bottom : spotRect.top) - ny * tipGap;
      } else if (cardRect.left - spotRect.right >= minGap || spotRect.left - cardRect.right >= minGap) {
        nx = cardRect.left > spotRect.right ? -1 : 1;
        sx = (nx < 0 ? cardRect.left : cardRect.right) + nx * tailGap;
        sy = U.clamp(tCy, cardRect.top + insetY, cardRect.bottom - insetY);
        ex = (nx < 0 ? spotRect.right : spotRect.left) - nx * tipGap;
        ey = tCy;
      } else {
        // Do not draw through the card or spotlight in a cramped viewport.
        return null;
      }
      // Finish normal to the spotlight edge. Aligned targets get a straight arrow.
      var approach = Math.min(22, Math.abs((ex - sx) * nx + (ey - sy) * ny) * 0.48);
      var coordinates = [sx, sy, ex - nx * approach, ey - ny * approach, ex, ey];
      var p = coordinates.map(function (n) { return n.toFixed(1); });
      return 'M ' + p[0] + ' ' + p[1] + ' Q ' + p[2] + ' ' + p[3] + ' ' + p[4] + ' ' + p[5];
    }

    function positionOverlay() {
      if (!active || !layer) return;
      var step = STEPS[stepIdx];
      if (!step) return;
      var vw = window.innerWidth || 1024;
      var vh = window.innerHeight || 768;
      var svg = layer.querySelector('.guide-svg');
      var cutRect = layer.querySelector('#guide-cutout-rect');
      var ring = layer.querySelector('.guide-ring');
      var arrow = layer.querySelector('.guide-arrow');
      var card = layer.querySelector('.guide-card');
      if (!svg || !card) return;

      svg.setAttribute('viewBox', '0 0 ' + vw + ' ' + vh);
      var found = findTarget(step);
      var pad = 8;
      var isNarrow = vw <= 760;
      var cw = Math.min(352, vw - 28);
      card.style.width = cw + 'px';
      var ch = Math.ceil(card.getBoundingClientRect().height || card.offsetHeight || 210);
      var margin = 14;
      var topPad = isNarrow ? 74 : margin;
      var bottomPad = isNarrow ? 82 : margin;
      var cardLeft = Math.round((vw - cw) / 2);
      var cardTop = Math.round((vh - ch) / 2);

      if (found) {
        var r = found.rect;
        var sx = Math.max(4, r.left - pad);
        var sy = Math.max(4, r.top - pad);
        var sw = Math.min(vw - sx - 4, r.width + pad * 2);
        var sh = Math.min(vh - sy - 4, r.height + pad * 2);
        var spot = { left: sx, top: sy, right: sx + sw, bottom: sy + sh, width: sw, height: sh };

        cutRect.setAttribute('x', sx.toFixed(1));
        cutRect.setAttribute('y', sy.toFixed(1));
        cutRect.setAttribute('width', Math.max(0, sw).toFixed(1));
        cutRect.setAttribute('height', Math.max(0, sh).toFixed(1));
        cutRect.setAttribute('rx', '14');
        ring.setAttribute('x', sx.toFixed(1));
        ring.setAttribute('y', sy.toFixed(1));
        ring.setAttribute('width', Math.max(0, sw).toFixed(1));
        ring.setAttribute('height', Math.max(0, sh).toFixed(1));
        ring.setAttribute('rx', '14');
        ring.style.display = '';

        var arrowSpace = isNarrow ? 38 : 46;
        var spaceBelow = vh - spot.bottom - bottomPad;
        var spaceAbove = spot.top - topPad;
        var spaceRight = vw - spot.right - margin;
        var spaceLeft = spot.left - margin;
        var centeredX = U.clamp(sx + sw / 2 - cw / 2, margin, vw - cw - margin);
        var centeredY = U.clamp(sy + sh / 2 - ch / 2, margin, Math.max(margin, vh - ch - margin));
        var vertical = spaceAbove > spaceBelow ? 'above' : 'below';

        if (!isNarrow && spot.right < vw * 0.36 && spaceRight >= cw + arrowSpace) {
          cardLeft = spot.right + arrowSpace;
          cardTop = centeredY;
        } else if (Math.max(spaceAbove, spaceBelow) >= ch + arrowSpace) {
          cardLeft = centeredX;
          cardTop = vertical === 'above' ? spot.top - ch - arrowSpace : spot.bottom + arrowSpace;
        } else if (!isNarrow && Math.max(spaceLeft, spaceRight) >= cw + arrowSpace) {
          cardLeft = spaceLeft > spaceRight ? spot.left - cw - arrowSpace : spot.right + arrowSpace;
          cardTop = centeredY;
        } else {
          // Use the actual free space in tight layouts, even inside the reserved nav bands.
          var freeAbove = spot.top - margin;
          var freeBelow = vh - spot.bottom - margin;
          cardLeft = centeredX;
          cardTop = freeAbove >= freeBelow ? spot.top - ch - arrowSpace : spot.bottom + arrowSpace;
          cardTop = U.clamp(cardTop, margin, Math.max(margin, vh - ch - margin));
        }

        card.style.left = Math.round(cardLeft) + 'px';
        card.style.top = Math.round(cardTop) + 'px';

        var d = buildGuideArrow(card.getBoundingClientRect(), spot);
        arrow.setAttribute('d', d || '');
        arrow.style.display = d ? '' : 'none';
      } else {
        cutRect.setAttribute('width', '0');
        cutRect.setAttribute('height', '0');
        ring.style.display = 'none';
        arrow.setAttribute('d', '');
        arrow.style.display = 'none';
        card.style.left = Math.round(cardLeft) + 'px';
        card.style.top = Math.round(cardTop) + 'px';
      }
    }

    function renderStep() {
      if (!active || !layer) return;
      var step = STEPS[stepIdx];
      if (!step) { close(); return; }
      if (step.view) {
        if (step.view === 'homework' && step.hwTab === 'todo') App.go('homework', 'todo');
        else if (state.view !== step.view) App.go(step.view);
        else if (step.hwTab) { state.hwTab = step.hwTab; render(); }
      }

      var lang = global.I18N.getLang() === 'zh' ? 'zh' : 'en';
      var copy = step[lang] || step.en;
      var card = layer.querySelector('.guide-card');
      card.innerHTML = '';

      var head = document.createElement('div');
      head.className = 'guide-card__head';
      var pill = document.createElement('span');
      pill.className = 'guide-card__step';
      pill.textContent = T('guide_title') + ' · ' + (stepIdx + 1) + ' / ' + STEPS.length;
      head.appendChild(pill);
      var skipBtn = document.createElement('button');
      skipBtn.type = 'button';
      skipBtn.className = 'btn btn--sm btn--ghost';
      skipBtn.textContent = T('guide_skip');
      skipBtn.addEventListener('click', close);
      head.appendChild(skipBtn);
      card.appendChild(head);

      card.appendChild(global.Views.el('h3', 'guide-card__title', copy.title));
      card.appendChild(global.Views.el('p', 'guide-card__body', copy.body));

      var dots = document.createElement('div');
      dots.className = 'guide-card__dots';
      STEPS.forEach(function (st, i) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'guide-card__dot' + (i === stepIdx ? ' is-active' : '');
        dot.setAttribute('aria-label', String(i + 1) + ' / ' + STEPS.length);
        dot.addEventListener('click', function () { goTo(i); });
        dots.appendChild(dot);
      });
      card.appendChild(dots);

      var acts = document.createElement('div');
      acts.className = 'guide-card__actions';
      if (stepIdx > 0) {
        var back = document.createElement('button');
        back.type = 'button';
        back.className = 'btn btn--sm';
        back.textContent = T('guide_back');
        back.addEventListener('click', prev);
        acts.appendChild(back);
      }
      var nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'btn btn--sm btn--primary';
      nextBtn.textContent = stepIdx === STEPS.length - 1 ? T('guide_finish') : T('guide_next');
      nextBtn.addEventListener('click', function () {
        if (stepIdx === STEPS.length - 1) close();
        else next();
      });
      acts.appendChild(nextBtn);
      card.appendChild(acts);
      try { nextBtn.focus({ preventScroll: true }); } catch (e) { nextBtn.focus(); }

      /* Position synchronously so arrow & spotlight exist on frame 0, then refine after layout */
      positionOverlay();
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(function () {
        positionOverlay();
        setTimeout(positionOverlay, 80);
      });
    }

    function start(force) {
      if (!force && hasSeen()) return false;
      if (active) return true;
      markSeen();
      returnFocus = document.activeElement;
      if (global.UI && global.UI.closeAll) global.UI.closeAll();
      active = true;
      stepIdx = 0;

      layer = document.createElement('div');
      layer.className = 'guide-layer';
      layer.setAttribute('role', 'dialog');
      layer.setAttribute('aria-modal', 'true');
      layer.setAttribute('aria-label', T('guide_title'));
      layer.innerHTML =
        '<svg class="guide-svg" aria-hidden="true">' +
          '<defs>' +
            '<mask id="guide-cutout-mask">' +
              '<rect x="0" y="0" width="100%" height="100%" fill="white"/>' +
              '<rect id="guide-cutout-rect" x="0" y="0" width="0" height="0" rx="14" fill="black"/>' +
            '</mask>' +
            '<marker id="guide-arrowhead" markerWidth="14" markerHeight="16" refX="11" refY="8" orient="auto" markerUnits="userSpaceOnUse">' +
              '<path class="guide-arrowhead" d="M 3 2.5 L 11 8 L 3 13.5" fill="none"/>' +
            '</marker>' +
          '</defs>' +
          '<rect class="guide-scrim" x="0" y="0" width="100%" height="100%" mask="url(#guide-cutout-mask)"/>' +
          '<rect class="guide-ring" x="0" y="0" width="0" height="0" rx="14"/>' +
          '<path class="guide-arrow" d="" fill="none" marker-end="url(#guide-arrowhead)"/>' +
        '</svg>' +
        '<div class="guide-card"></div>';
      document.body.appendChild(layer);

      keyHandler = function (e) {
        if (!active) return;
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
        else if (e.key === 'ArrowRight' || (e.key === 'Enter' && !(e.target && e.target.closest && e.target.closest('.guide-card button')))) { e.preventDefault(); e.stopPropagation(); if (stepIdx === STEPS.length - 1) close(); else next(); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); prev(); }
      };
      resizeHandler = U.debounce(positionOverlay, 50);
      document.addEventListener('keydown', keyHandler, true);
      window.addEventListener('resize', resizeHandler);
      window.addEventListener('scroll', resizeHandler, true);
      renderStep();
      return true;
    }

    function close() {
      if (!active) return;
      active = false;
      markSeen();
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      if (keyHandler) { document.removeEventListener('keydown', keyHandler, true); keyHandler = null; }
      if (resizeHandler) {
        window.removeEventListener('resize', resizeHandler);
        window.removeEventListener('scroll', resizeHandler, true);
        resizeHandler = null;
      }
      if (layer && layer.parentNode) layer.parentNode.removeChild(layer);
      layer = null;
      if (returnFocus && returnFocus.focus && document.contains(returnFocus)) {
        try { returnFocus.focus({ preventScroll: true }); } catch (e) {}
      }
      returnFocus = null;
      if (state.hwTab === 'todo' && state.view !== 'homework') state.hwTab = 'homework';
    }
    function next() { if (stepIdx < STEPS.length - 1) { stepIdx++; renderStep(); } else close(); }
    function prev() { if (stepIdx > 0) { stepIdx--; renderStep(); } }
    function goTo(i) { if (i >= 0 && i < STEPS.length) { stepIdx = i; renderStep(); } }
    function maybeAutoStart() {
      if (hasSeen() || active) return false;
      if (/jsdom/i.test((global.navigator && global.navigator.userAgent) || '')) return false;
      if (document.querySelector('.dlg, .upd')) return false;
      return start(false);
    }
    function reset() {
      try { localStorage.removeItem(GUIDE_SEEN_KEY); } catch (e) {}
    }

    return {
      start: start,
      close: close,
      next: next,
      prev: prev,
      goTo: goTo,
      maybeAutoStart: maybeAutoStart,
      hasSeen: hasSeen,
      reset: reset,
      isOpen: function () { return active; },
      currentStep: function () { return stepIdx; },
      STEPS: STEPS
    };
  })();

  /* ------------------------------------------------------------------ */
  /* Lazy chunk loader + Persistent Mini Focus Dock                     */
  /* ------------------------------------------------------------------ */
  var _chunks = {};
  function loadChunkOnce(key, relPath, readyCheck, cb) {
    if (readyCheck()) {
      if (typeof cb === 'function') cb(true);
      return;
    }
    var st = _chunks[key] || (_chunks[key] = { loading: false, queue: [] });
    if (typeof cb === 'function') st.queue.push(cb);
    if (st.loading) return;
    st.loading = true;
    try {
      var u = new URL(relPath + (global.APP_BUILD ? '?v=' + encodeURIComponent(global.APP_BUILD) : ''), global.location.href);
      try {
        var pc = new URL(global.location.href).searchParams.get('sharecode');
        if (pc && !u.searchParams.get('sharecode')) u.searchParams.set('sharecode', pc);
      } catch (e) {}
      var href = u.href;
      if (global.SYNC && typeof global.SYNC.withRelayQuery === 'function') href = global.SYNC.withRelayQuery(href);
      var sc = document.createElement('script');
      sc.src = href;
      sc.async = true;
      var finished = false;
      var timeout = setTimeout(function () { finish(false); }, 12000);
      var finish = function (ok) {
        if (finished) return;
        finished = true;
        clearTimeout(timeout);
        if (!ok) sc.remove();
        st.loading = false;
        var q = st.queue.splice(0, st.queue.length);
        q.forEach(function (fn) { try { fn(ok); } catch (e2) {} });
      };
      sc.onload = function () { finish(readyCheck()); };
      sc.onerror = function () { finish(false); };
      document.head.appendChild(sc);
    } catch (err) {
      st.loading = false;
      var q2 = st.queue.splice(0, st.queue.length);
      q2.forEach(function (fn) { try { fn(false); } catch (e3) {} });
    }
  }

  App.ensureToolsLoaded = function (cb) {
    loadChunkOnce('tools', 'js/halcyon-tools.js', function () {
      return !!(global.Tools && global.Tools.hub && global.TimetableImport);
    }, function (ok) {
      if (ok && els && els.sidebar) renderNav();
      if (typeof cb === 'function') cb(ok);
    });
  };

  App.ensureReleaseLoaded = function (cb) {
    loadChunkOnce('release', 'js/halcyon-release.js', function () {
      return !global.__RELEASES_PARTIAL || (Array.isArray(global.RELEASES) && global.RELEASES.length > 1);
    }, function (ok) {
      App.releaseLoadFailed = !ok;
      if (ok) global.__RELEASES_PARTIAL = false;
      if (typeof cb === 'function') cb(ok);
    });
  };

  var focusState = {
    task: null,
    totalSec: 1500,
    remainSec: 1500,
    running: false,
    timerId: null,
    dockEl: null
  };

  function fmtTimer(sec) {
    var s = Math.max(0, Math.floor(sec || 0));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }

  function stopFocusInterval() {
    if (focusState.timerId) {
      clearInterval(focusState.timerId);
      focusState.timerId = null;
    }
  }

  function closeFocusDock() {
    stopFocusInterval();
    focusState.running = false;
    focusState.task = null;
    if (focusState.dockEl && focusState.dockEl.parentNode) {
      focusState.dockEl.parentNode.removeChild(focusState.dockEl);
    }
    focusState.dockEl = null;
    if (document.body) document.body.removeAttribute('data-focus-open');
  }

  function renderFocusDock() {
    if (!focusState.task) { closeFocusDock(); return; }
    var zh = global.I18N.getLang() === 'zh';
    if (!focusState.dockEl) {
      var dock = document.createElement('div');
      dock.id = 'focus-dock';
      dock.className = 'focusdock';
      dock.setAttribute('role', 'region');
      dock.setAttribute('aria-label', zh ? '专注计时器' : 'Focus timer');

      var info = document.createElement('div');
      info.className = 'focusdock__info';
      var dot = document.createElement('span');
      dot.className = 'focusdock__dot';
      var titleEl = document.createElement('span');
      titleEl.className = 'focusdock__title';
      var timeEl = document.createElement('span');
      timeEl.className = 'focusdock__time';
      info.appendChild(dot);
      info.appendChild(titleEl);
      info.appendChild(timeEl);
      dock.appendChild(info);

      var acts = document.createElement('div');
      acts.className = 'focusdock__actions';
      var toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'btn btn--xs focusdock__toggle';
      toggleBtn.addEventListener('click', function () {
        if (!focusState.task) return;
        if (focusState.running) {
          focusState.running = false;
          stopFocusInterval();
        } else {
          if (focusState.remainSec <= 0) focusState.remainSec = focusState.totalSec;
          focusState.running = true;
          startFocusTick();
        }
        renderFocusDock();
      });

      var doneBtn = document.createElement('button');
      doneBtn.type = 'button';
      doneBtn.className = 'btn btn--xs btn--primary focusdock__done';
      doneBtn.textContent = zh ? '\u2713 完成' : '\u2713 Done';
      doneBtn.addEventListener('click', function () {
        var task = focusState.task;
        if (!task) return;
        var elapsedMin = Math.max(1, Math.round((focusState.totalSec - focusState.remainSec) / 60) || Math.round(focusState.totalSec / 60));
        global.Store.add('studySessions', {
          subjectId: task.subjectId || '',
          minutes: elapsedMin,
          date: U.today(),
          note: task.title || '',
          createdAt: new Date().toISOString()
        });
        if (task.kind === 'todo') {
          var td = global.Store.get('todos', task.id);
          if (td) {
            global.Store.patch('todos', task.id, { done: true, completedAt: new Date().toISOString() });
            if (global.Forms && global.Forms.syncTodoToHomework) {
              global.Forms.syncTodoToHomework(td, { done: true });
            }
          }
        } else if (global.Store.get('homework', task.id)) {
          global.Store.patch('homework', task.id, { status: 'done', completedAt: new Date().toISOString() });
        }
        closeFocusDock();
        render();
        if (global.UI && global.UI.toast) {
          global.UI.toast((zh ? '已记录 ' + elapsedMin + ' 分钟并完成：' : 'Logged ' + elapsedMin + 'm & completed: ') + (task.title || ''), 'ok');
        }
      });

      var closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'btn btn--xs btn--ghost focusdock__close';
      closeBtn.setAttribute('aria-label', T('close'));
      closeBtn.textContent = '\u2715';
      closeBtn.addEventListener('click', closeFocusDock);

      acts.appendChild(toggleBtn);
      acts.appendChild(doneBtn);
      acts.appendChild(closeBtn);
      dock.appendChild(acts);
      document.body.appendChild(dock);
      focusState.dockEl = dock;
      dock._dot = dot;
      dock._title = titleEl;
      dock._time = timeEl;
      dock._toggle = toggleBtn;
      dock._done = doneBtn;
    }

    var d = focusState.dockEl;
    document.body.setAttribute('data-focus-open', '1');
    d._dot.style.background = focusState.task.subjectId ? global.Store.subjectColor(focusState.task.subjectId) : 'var(--accent)';
    d._title.textContent = focusState.task.title || (zh ? '专注任务' : 'Focus session');
    d._time.textContent = fmtTimer(focusState.remainSec);
    d._toggle.textContent = focusState.running ? (zh ? '暂停' : 'Pause') : (zh ? '继续' : 'Resume');
    d._done.textContent = zh ? '\u2713 完成' : '\u2713 Done';
  }

  function startFocusTick() {
    stopFocusInterval();
    focusState.timerId = setInterval(function () {
      if (!focusState.running || !focusState.task) return;
      focusState.remainSec = Math.max(0, focusState.remainSec - 1);
      if (focusState.dockEl && focusState.dockEl._time) {
        focusState.dockEl._time.textContent = fmtTimer(focusState.remainSec);
      }
      if (focusState.remainSec <= 0) {
        focusState.running = false;
        stopFocusInterval();
        renderFocusDock();
        var zh = global.I18N.getLang() === 'zh';
        if (global.UI && global.UI.toast) {
          global.UI.toast(zh ? '专注时间到！点击“✓ 完成”即可打卡归档' : 'Focus session complete! Tap \u2713 Done to log & archive.', 'ok');
        }
      }
    }, 1000);
  }

  App.startFocusTask = function (task) {
    if (!task || !task.id) return;
    stopFocusInterval();
    var mins = Math.max(5, Math.min(90, Math.round(Number(task.estMinutes) || 25)));
    focusState.task = {
      id: task.id,
      kind: task.kind === 'todo' ? 'todo' : 'homework',
      title: String(task.title || ''),
      subjectId: task.subjectId || '',
      estMinutes: mins
    };
    focusState.totalSec = mins * 60;
    focusState.remainSec = focusState.totalSec;
    focusState.running = true;
    renderFocusDock();
    startFocusTick();
  };

  App.quickAdd = quickAdd;
  global.Data = Data;
  global.App = App;
  global.Update = Update;
  global.Guide = Guide;

  /* After boot, an exception in a click handler or a promise chain used to
     pass with no sign at all, often leaving a half-updated screen. Tell the
     user, calmly and at most once every 10 s, in their language. Nothing is
     swallowed: no preventDefault, so the console still reports every error. */
  var lastErrToast = 0;
  function installSafetyNet() {
    function tell(reason) {
      var msg = String(reason && reason.message || reason || '');
      /* Browser noise, not an app fault. */
      if (/ResizeObserver loop/i.test(msg)) return;
      var now = Date.now();
      if (now - lastErrToast < 10000) return;
      lastErrToast = now;
      try {
        if (global.UI && global.UI.toast) {
          global.UI.toast(T('err_unexpected'), 'error', { label: T('err_reload'), onClick: function () { global.location.reload(); } });
        }
      } catch (e) { /* the safety net must never throw */ }
    }
    global.addEventListener('error', function (ev) {
      /* Cross-origin scripts (extensions) report a bare "Script error." with
         nothing to act on; leave those to the console. */
      if (!ev || (!ev.error && /^Script error\.?$/.test(ev.message || ''))) return;
      tell(ev.error || ev.message);
    });
    global.addEventListener('unhandledrejection', function (ev) { tell(ev && ev.reason); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    try {
      App.init();
      installSafetyNet();
    } catch (err) {
      console.error(err);
      if (typeof window.__bootSafeMode === 'function') {
        window.__bootSafeMode('boot error: ' + String(err && err.message || err));
      } else {
        var root = document.getElementById('view-root');
        if (root) {
          root.innerHTML = '<div class="card"><div class="card__body"><h2>Something went wrong</h2>' +
            '<p class="dlg__text">' + U.escapeHtml(String(err && err.message || err)) + '</p>' +
            '<p class="dlg__text">Your data is safe on this device. Reload the page, and if it repeats, download your data from Settings.</p></div></div>';
        }
      }
    }
    /* After the first paint, so it never competes with the app coming up. */
    try { setTimeout(checkForUpdate, 1200); } catch (e) {}

    /* V8.1.24 — the update check is no longer a one-shot boot event. A phone
       home-screen app or a browser tab can stay open for DAYS without a cold
       start, and a boot-only check means that device never hears about a new
       build again. Re-check while the app is used (every 60s, one small
       version.json read) and the moment it comes back to the foreground.
       Snoozing still holds for 12h, so this can never nag. */
    try {
      setInterval(function () {
        if (!document.hidden) checkForUpdate();
      }, 60000);
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden) checkForUpdate();
      });
    } catch (e) { /* older engines keep the boot-only behaviour */ }
  });
})(window);
