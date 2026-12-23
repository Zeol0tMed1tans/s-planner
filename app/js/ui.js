/* S-Planner — UI primitives: dialogs, sheets, toasts, shared components */
(function (global) {
  'use strict';

  var UI = {};
  var T = function (k, v) { return global.I18N.t(k, v); };

  /* ------------------------------------------------------------------ */
  /* Toast                                                               */
  /* ------------------------------------------------------------------ */
  var toastHost = null;
  var liveToasts = [];

  /* How many toasts may be visible at once. On a phone the stack is anchored
     above the tab bar, so three at once cover the content column and the FAB
     button and read as "the UI is broken". Two keeps the newest message plus
     one of context; anything older is dismissed the moment a newer one lands. */
  function toastLimit() {
    return global.UI && global.UI.isMobile && global.UI.isMobile() ? 2 : 3;
  }

  UI.toast = function (message, kind, action) {
    if (!toastHost) {
      toastHost = document.getElementById('toastRoot');
      if (!toastHost) return;
    }

    /* Keep the stack shallow: retire the oldest toasts as a new one arrives so
       a burst (three boot notices, or several rapid actions) can never blanket
       the lower half of a phone screen. */
    var limit = toastLimit();
    while (liveToasts.length >= limit) {
      var oldest = liveToasts.shift();
      if (oldest && oldest.dismiss) oldest.dismiss();
    }

    var el = document.createElement('div');
    el.className = 'toast' + (kind ? ' toast--' + kind : '');
    var span = document.createElement('span');
    span.className = 'toast__msg';
    span.textContent = message;
    el.appendChild(span);
    if (action && action.label) {
      var btn = document.createElement('button');
      btn.className = 'toast__action';
      btn.type = 'button';
      btn.textContent = action.label;
      btn.addEventListener('click', function () {
        dismiss();
        action.onClick && action.onClick();
      });
      el.appendChild(btn);
    }
    if (action && action.reminder) {
      var close = document.createElement('button');
      close.className = 'toast__dismiss';
      close.type = 'button';
      close.setAttribute('aria-label', T('close'));
      close.textContent = '×';
      close.addEventListener('click', dismiss);
      el.appendChild(close);
    }
    toastHost.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('is-in'); });
    var dur = (action && typeof action.duration === 'number') ? action.duration : (action ? 6000 : 2600);
    var timer = action && action.reminder ? null : setTimeout(dismiss, dur);
    function resumeTimer() { if (action && action.reminder) return; clearTimeout(timer); timer = setTimeout(dismiss, action ? 3000 : 1800); }
    el.addEventListener('pointerenter', function (event) { if (event.pointerType !== 'touch') clearTimeout(timer); });
    el.addEventListener('pointerleave', function () { if (!el.contains(document.activeElement)) resumeTimer(); });
    el.addEventListener('focusin', function () { clearTimeout(timer); });
    el.addEventListener('focusout', function (event) { if (!el.contains(event.relatedTarget)) resumeTimer(); });

    var entry = { el: el, dismiss: null, reminder: !!(action && action.reminder) };
    liveToasts.push(entry);
    /* A toast that offers Undo also answers Command-Z (Ctrl+Z elsewhere)
       while it is on screen, as Undo does in a Mac app. */
    if (action && action.undo && btn) pendingUndo = { btn: btn, entry: entry };

    function dismiss() {
      clearTimeout(timer);
      if (pendingUndo && pendingUndo.entry === entry) pendingUndo = null;
      el.classList.remove('is-in');
      var i = liveToasts.indexOf(entry);
      if (i >= 0) liveToasts.splice(i, 1);
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 260);
    }
    entry.dismiss = dismiss;
    return dismiss;
  };

  var pendingUndo = null;
  document.addEventListener('keydown', function (e) {
    if (!pendingUndo || e.defaultPrevented || e.shiftKey || e.altKey) return;
    if (!(e.metaKey || e.ctrlKey) || String(e.key).toLowerCase() !== 'z') return;
    /* In a text field, Command-Z belongs to the field. */
    var a = document.activeElement;
    var tag = a ? String(a.tagName).toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || (a && a.isContentEditable)) return;
    if (openStack.length) return;
    e.preventDefault();
    pendingUndo.btn.click();
  });

  UI.dismissReminders = function () {
    liveToasts.slice().forEach(function (entry) { if (entry.reminder && entry.dismiss) entry.dismiss(); });
  };

  /* ------------------------------------------------------------------ */
  /* Dialog                                                              */
  /* ------------------------------------------------------------------ */
  var modalRoot = null;
  var openStack = [];

  function root() {
    if (!modalRoot) modalRoot = document.getElementById('modalRoot');
    return modalRoot;
  }

  /**
   * opts = { title, subtitle, body (Node|string), actions: [{label, kind, value, primary, onClick}],
   *          size: 'sm'|'md'|'lg', asSheet: bool, onMount(el), closeOnBackdrop,
   *          keepOnBackdrop() -> true to ignore a backdrop tap (unsaved input),
   *          returnKey: false to stop Return from pressing the primary button }
   * An action with apart: true sits on the leading edge, away from Cancel and
   * the primary button (used for Delete and for "More details").
   * resolves with the value of the clicked action (or null when dismissed)
   */
  UI.dialog = function (opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      var r = root();
      if (!r) return resolve(null);

      var backdrop = document.createElement('div');
      backdrop.className = 'scrim';

      var panel = document.createElement('div');
      /* Always centred. A dialog is a decision and should appear in the same
         place on every platform; the bottom-sheet variant anchored it to the
         lower edge on touch layouts, which is why "new task" opened in the
         wrong place. Sheets stay available if a caller asks explicitly. */
      var isSheet = opts.asSheet === true;
      panel.className = 'dlg ' + (isSheet ? 'dlg--sheet' : 'dlg--center') + ' dlg--' + (opts.size || 'md');
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-modal', 'true');

      if (isSheet) {
        var grip = document.createElement('div');
        grip.className = 'dlg__grip';
        panel.appendChild(grip);
      }

      var head = document.createElement('div');
      head.className = 'dlg__head';
      var h = document.createElement('h2');
      h.className = 'dlg__title';
      h.textContent = opts.title || '';
      head.appendChild(h);
      if (opts.subtitle) {
        var sub = document.createElement('p');
        sub.className = 'dlg__sub';
        sub.textContent = opts.subtitle;
        head.appendChild(sub);
      }
      var close = document.createElement('button');
      close.className = 'dlg__close';
      close.type = 'button';
      close.setAttribute('aria-label', T('close'));
      close.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg>';
      head.appendChild(close);
      panel.appendChild(head);

      var body = document.createElement('div');
      body.className = 'dlg__body';
      if (typeof opts.body === 'string') body.innerHTML = opts.body;
      else if (opts.body) body.appendChild(opts.body);
      panel.appendChild(body);

      var actions = document.createElement('div');
      actions.className = 'dlg__actions';
      (opts.actions || []).forEach(function (a) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn' + (a.primary ? ' btn--primary' : '') + (a.kind ? ' btn--' + a.kind : '') +
          (a.apart ? ' dlg__apart' : '') + (a.destructive ? ' dlg__destroy' : '');
        b.textContent = a.label;
        if (a.primary && opts.returnKey !== false) b.setAttribute('aria-keyshortcuts', 'Enter');
        b.addEventListener('click', function () {
          if (a.onClick) {
            var keep = a.onClick(body, closeFn);
            if (keep === false) return;
          }
          closeFn(a.value !== undefined ? a.value : a.label);
        });
        actions.appendChild(b);
      });
      if ((opts.actions || []).length) panel.appendChild(actions);

      var settled = false;
      /* Remember what had focus so keyboard users land back on it, not on
         <body> where the next key would be read as a page shortcut. */
      var opener = document.activeElement;
      function closeFn(value) {
        if (settled) return;
        settled = true;
        var wasTop = openStack[openStack.length - 1] === closeFn;
        openStack = openStack.filter(function (x) { return x !== closeFn; });
        backdrop.classList.remove('is-in');
        panel.classList.remove('is-in');
        setTimeout(function () {
          if (backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
          if (panel.parentNode) panel.parentNode.removeChild(panel);
        }, 240);
        document.removeEventListener('keydown', onKey);
        if (!openStack.length) document.body.classList.remove('is-locked');
        if (wasTop && opener && opener !== document.body && opener.isConnected && opener.focus) {
          try { opener.focus({ preventScroll: true }); } catch (e) {}
        }
        resolve(value === undefined ? null : value);
        if (!openStack.length && typeof UI.onDialogsClosed === 'function') {
          try { UI.onDialogsClosed(); } catch (e) {}
        }
      }

      function focusables() {
        return Array.prototype.filter.call(panel.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'), function (n) {
          return !n.disabled && n.getAttribute('tabindex') !== '-1' && n.type !== 'hidden' &&
            (n.offsetWidth || n.offsetHeight || n.getClientRects().length);
        });
      }

      function onKey(e) {
        if (openStack[openStack.length - 1] !== closeFn) return;
        if (e.key === 'Escape') {
          e.stopPropagation();
          closeFn(null);
        } else if (e.key === 'Tab') {
          /* Keep Tab inside the top dialog (aria-modal promises this). */
          var list = focusables();
          if (!list.length) { e.preventDefault(); return; }
          var first = list[0], last = list[list.length - 1];
          var act = document.activeElement;
          if (!panel.contains(act)) { e.preventDefault(); first.focus(); }
          else if (e.shiftKey && act === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && act === last) { e.preventDefault(); first.focus(); }
        }
      }

      /* Return presses the default (primary) button, as in a Mac sheet, from
         any one-line field. In a text area Return starts a new line, so
         Command-Return (Ctrl+Return) saves from there. A field that uses
         Return itself (tags, subtasks, the subject search) calls
         preventDefault and keeps it. */
      panel.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' || e.defaultPrevented || e.isComposing || e.keyCode === 229) return;
        if (openStack[openStack.length - 1] !== closeFn || opts.returnKey === false) return;
        var t = e.target || {};
        var tag = String(t.tagName || '').toLowerCase();
        if (!(e.metaKey || e.ctrlKey)) {
          if (tag !== 'input') return;
          if (/^(checkbox|radio|button|submit|reset|file|range|color|image)$/i.test(t.type || '')) return;
        }
        var prim = actions.querySelector('.btn--primary:not([disabled])');
        if (!prim) return;
        e.preventDefault();
        prim.click();
      });

      close.addEventListener('click', function () { closeFn(null); });
      if (opts.closeOnBackdrop !== false) {
        backdrop.addEventListener('click', function () {
          /* A stray tap beside a form with unsaved input must not throw it
             away. The buttons flash once so it is clear where to go. */
          if (opts.keepOnBackdrop && opts.keepOnBackdrop()) {
            actions.classList.remove('is-nudge');
            void actions.offsetWidth;
            actions.classList.add('is-nudge');
            setTimeout(function () { actions.classList.remove('is-nudge'); }, 900);
            return;
          }
          closeFn(null);
        });
      }
      panel.addEventListener('click', function (e) { e.stopPropagation(); });

      r.appendChild(backdrop);
      r.appendChild(panel);
      openStack.push(closeFn);
      document.body.classList.add('is-locked');
      document.addEventListener('keydown', onKey);
      if (typeof UI.onDialogOpen === 'function') { try { UI.onDialogOpen(); } catch (e) {} }

      requestAnimationFrame(function () {
        backdrop.classList.add('is-in');
        panel.classList.add('is-in');
      });

      if (opts.onMount) opts.onMount(panel, closeFn);
      /* Return should never land on a destructive default: when the primary
         button deletes, the first focus goes to Cancel instead. */
      var focusTarget = panel.querySelector('[data-autofocus], input:not([type="hidden"]), textarea, select, button.btn--primary:not(.btn--danger)') ||
        actions.querySelector('.btn:not(.btn--danger)');
      if (focusTarget) setTimeout(function () { try { if (!settled && !panel.contains(document.activeElement)) focusTarget.focus(); } catch (e) {} }, 120);
    });
  };

  UI.confirm = function (opts) {
    opts = opts || {};
    return UI.dialog({
      title: opts.title || T('confirm'),
      subtitle: opts.subtitle,
      body: opts.message ? '<p class="dlg__text">' + escapeHtml(opts.message) + '</p>' : '',
      size: 'sm',
      actions: [
        { label: opts.cancelText || T('cancel'), value: false },
        { label: opts.confirmText || T('confirm'), value: true, primary: true, kind: opts.danger ? 'danger' : '' }
      ]
    }).then(function (v) { return v === true; });
  };

  function escapeHtml(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  UI.escapeHtml = escapeHtml;

  /* ------------------------------------------------------------------ */
  /* Field builders — used by every form dialog                          */
  /* ------------------------------------------------------------------ */
  /* A subject field that works as a combo box for both a thumb and a keyboard.
     The likely subjects are one tap away as chips, in an order that does not
     change while the dialog is open. With more subjects than fit, a search
     field filters the rest: focus stays in the field, Up and Down move the
     highlight, Return picks it and Esc closes the list. When the app chooses
     the subject itself (the lesson on now, or a subject named in the title),
     a note under the chips says why, so nothing changes behind your back.
     It replaces the plain <select>, whose native picker covered the form and
     needed a scroll and a second tap for every subject. */
  var pickSeq = 0;
  UI.subjectPicker = function (opts) {
    opts = opts || {};
    var uid = 'subjpick' + (++pickSeq);
    var QUICK = 6;
    var wrap = document.createElement('div');
    wrap.className = 'field field--wide subjpick';
    var lab = document.createElement('span');
    lab.className = 'field__label';
    lab.id = uid + '-label';
    lab.textContent = opts.label || T('subject');
    wrap.appendChild(lab);

    /* readFields() reads this hidden input, so the form needs no change: name
       and value behave exactly like the <select> this replaces. */
    var hidden = document.createElement('input');
    hidden.type = 'hidden';
    hidden.name = opts.name || 'subjectId';
    hidden.value = opts.value || '';
    wrap.appendChild(hidden);
    wrap._input = hidden;

    var all = (opts.options || []).slice();
    function labelOf(v) {
      for (var i = 0; i < all.length; i++) if (all[i].value === v) return all[i].label;
      return '';
    }
    /* Every subject once, the likely ones first. Fixed for the life of the
       dialog so a chip never jumps away from the finger that reaches for it. */
    var ranked = [];
    (opts.order || []).concat(all.map(function (o) { return o.value; })).forEach(function (id) {
      if (id && ranked.indexOf(id) < 0 && labelOf(id)) ranked.push(id);
    });
    var showAll = ranked.length <= QUICK;
    var chosen = labelOf(hidden.value) ? hidden.value : '';
    hidden.value = chosen;
    var auto = !!opts.reason && !!chosen;
    var reason = auto ? opts.reason : '';

    var chips = document.createElement('div');
    chips.className = 'subjpick__chips';
    chips.setAttribute('role', 'group');
    chips.setAttribute('aria-labelledby', lab.id);
    var why = document.createElement('span');
    why.className = 'field__hint subjpick__why';
    why.setAttribute('aria-live', 'polite');
    var search = document.createElement('input');
    search.type = 'text';
    search.className = 'input subjpick__search';
    search.placeholder = T('subj_find');
    search.setAttribute('aria-label', T('subj_find'));
    search.setAttribute('role', 'combobox');
    search.setAttribute('aria-autocomplete', 'list');
    search.setAttribute('aria-expanded', 'false');
    search.setAttribute('aria-controls', uid + '-list');
    search.setAttribute('autocomplete', 'off');
    search.setAttribute('autocapitalize', 'off');
    search.setAttribute('spellcheck', 'false');
    search.setAttribute('enterkeyhint', 'done');
    var list = document.createElement('div');
    list.className = 'subjpick__list';
    list.id = uid + '-list';
    list.setAttribute('role', 'listbox');
    list.setAttribute('aria-labelledby', lab.id);
    list.hidden = true;
    wrap.appendChild(chips);
    wrap.appendChild(why);
    wrap.appendChild(search);
    wrap.appendChild(list);

    var rows = [];      /* option buttons in the open list */
    var active = -1;    /* highlighted row, -1 for none */

    /* how: 'user' (a tap or Return), 'auto' (chosen by the app, with a reason) */
    function set(v, how, because) {
      chosen = labelOf(v) ? v : '';
      hidden.value = chosen;
      auto = how === 'auto' && !!chosen && !!because;
      reason = auto ? because : '';
      hidden.dispatchEvent(new Event('change', { bubbles: true }));
      search.value = '';
      closeList();
      paint();
      if (opts.onPick) opts.onPick(chosen);
    }
    function quickIds() {
      var ids = ranked.slice(0, QUICK);
      /* A subject found by search takes the last slot instead of pushing in
         at the front, so the chips the person already saw stay put. */
      if (chosen && ids.indexOf(chosen) < 0) ids[ids.length - 1] = chosen;
      return ids;
    }
    function paint() {
      chips.innerHTML = '';
      if (!all.length) {
        var none = document.createElement('span');
        none.className = 'subjpick__empty';
        none.textContent = T('subj_none');
        chips.appendChild(none);
        search.hidden = true;
        why.hidden = true;
        return;
      }
      search.hidden = showAll;
      quickIds().forEach(function (id) {
        var on = id === chosen;
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip chip--btn ' + (on ? 'chip--accent subjpick__on' : 'chip--outline');
        b.textContent = labelOf(id);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        /* Tapping the chosen chip again confirms it (the note goes away). */
        b.addEventListener('click', function () { set(id, 'user'); });
        chips.appendChild(b);
      });
      if (chosen) {
        var x = document.createElement('button');
        x.type = 'button';
        x.className = 'subjpick__x';
        x.setAttribute('aria-label', T('subj_clear'));
        x.title = T('subj_clear');
        x.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" fill="none"/></svg>';
        x.addEventListener('click', function (e) { e.stopPropagation(); set('', 'user'); });
        chips.appendChild(x);
      }
      why.textContent = reason;
      why.hidden = !reason;
    }
    function highlight(i) {
      if (active > -1 && rows[active]) rows[active].classList.remove('is-active');
      active = i;
      if (active > -1 && rows[active]) {
        rows[active].classList.add('is-active');
        search.setAttribute('aria-activedescendant', rows[active].id);
        try { rows[active].scrollIntoView({ block: 'nearest' }); } catch (e) {}
      } else search.removeAttribute('aria-activedescendant');
    }
    function closeList() {
      list.hidden = true;
      search.setAttribute('aria-expanded', 'false');
      search.removeAttribute('aria-activedescendant');
      active = -1;
    }
    function addRow(value, text, cls) {
      var r = document.createElement('button');
      r.type = 'button';
      r.tabIndex = -1;
      r.id = uid + '-o' + rows.length;
      r.className = 'subjpick__opt' + (cls ? ' ' + cls : '') + (value === chosen ? ' is-on' : '');
      r.setAttribute('role', 'option');
      r.setAttribute('aria-selected', value === chosen ? 'true' : 'false');
      r.textContent = text;
      /* pointerdown keeps focus (and the phone keyboard) in the search field */
      r.addEventListener('pointerdown', function (e) { e.preventDefault(); });
      r.addEventListener('mousedown', function (e) { e.preventDefault(); });
      r.addEventListener('click', function () { set(value, 'user'); });
      list.appendChild(r);
      rows.push(r);
    }
    function renderList(q) {
      var needle = String(q || '').toLowerCase().trim();
      list.innerHTML = '';
      rows = [];
      active = -1;
      var ids = ranked;
      if (needle) {
        /* names that start with what was typed come before ones that only
           contain it, so "ma" puts Maths ahead of Grammar */
        var starts = [], contains = [];
        ranked.forEach(function (id) {
          var l = labelOf(id).toLowerCase();
          var at = l.indexOf(needle);
          if (at === 0 || (at > 0 && /[\s(\-\/]/.test(l.charAt(at - 1)))) starts.push(id);
          else if (at > 0) contains.push(id);
        });
        ids = starts.concat(contains);
      }
      if (!ids.length) {
        var no = document.createElement('div');
        no.className = 'subjpick__no';
        no.textContent = T('subj_nomatch');
        list.appendChild(no);
      }
      ids.forEach(function (id) { addRow(id, labelOf(id)); });
      if (!needle && chosen) addRow('', T('unassigned'), 'subjpick__none');
      list.hidden = false;
      search.setAttribute('aria-expanded', 'true');
      if (needle && rows.length) highlight(0);
    }
    search.addEventListener('input', function () { renderList(search.value); });
    search.addEventListener('focus', function () { renderList(search.value); });
    search.addEventListener('blur', function () { setTimeout(function () { if (document.activeElement !== search) closeList(); }, 120); });
    search.addEventListener('keydown', function (e) {
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (list.hidden) renderList(search.value);
        if (!rows.length) return;
        var n = e.key === 'ArrowDown' ? active + 1 : active - 1;
        if (n < 0) n = rows.length - 1;
        if (n >= rows.length) n = 0;
        highlight(n);
      } else if (e.key === 'Enter') {
        /* Return picks the highlighted subject. With nothing highlighted it
           is left to the dialog, where it presses the default button. */
        if (!list.hidden && active > -1 && rows[active]) {
          e.preventDefault();
          rows[active].click();
        }
      } else if (e.key === 'Escape') {
        /* The first Esc closes the list, the next one the dialog. */
        if (!list.hidden || search.value) {
          e.preventDefault();
          e.stopPropagation();
          search.value = '';
          closeList();
        }
      } else if (e.key === 'Tab') {
        closeList();
      }
    });

    /* Set by the app rather than the person. With a reason, the note under
       the chips explains the choice until the person picks something. */
    wrap.setValue = function (v, because) { if (v !== chosen || (because || '') !== reason) set(v, 'auto', because); };
    /* True while the app may still choose for the person: nothing is chosen
       yet, or the current choice was the app's own. */
    wrap.isAuto = function () { return !chosen || auto; };
    wrap.refresh = paint;
    paint();
    return wrap;
  };

  /* Show a message under a field and mark it invalid. It says how to fix the
     problem and goes away as soon as the field changes. */
  UI.fieldError = function (field, message) {
    if (!field) return;
    var input = field._input;
    var err = field.querySelector('.field__err');
    if (!message) {
      if (err) err.parentNode.removeChild(err);
      if (input) { input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); }
      field.classList.remove('field--invalid');
      return;
    }
    if (!err) {
      err = document.createElement('span');
      err.className = 'field__err';
      err.id = 'err' + (++pickSeq);
      err.setAttribute('role', 'alert');
      var after = input && input.parentNode === field ? input.nextSibling : null;
      field.insertBefore(err, after);
    }
    err.textContent = message;
    field.classList.add('field--invalid');
    if (input) {
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', err.id);
      var clear = function () {
        input.removeEventListener('input', clear);
        input.removeEventListener('change', clear);
        UI.fieldError(field, '');
      };
      input.addEventListener('input', clear);
      input.addEventListener('change', clear);
      try { input.focus(); } catch (e) {}
    }
  };

  UI.field = function (opts) {
    var wrap = document.createElement('label');
    wrap.className = 'field' + (opts.wide ? ' field--wide' : '') + (opts.className ? ' ' + opts.className : '');
    var lab = document.createElement('span');
    lab.className = 'field__label';
    lab.textContent = opts.label;
    if (opts.hint) {
      var hint = document.createElement('span');
      hint.className = 'field__hint';
      hint.textContent = ' ' + opts.hint;
      lab.appendChild(hint);
    }
    wrap.appendChild(lab);

    var input;
    if (opts.type === 'textarea') {
      input = document.createElement('textarea');
      input.rows = opts.rows || 3;
    } else if (opts.type === 'select') {
      input = document.createElement('select');
      (opts.options || []).forEach(function (o) {
        var op = document.createElement('option');
        op.value = o.value;
        op.textContent = o.label;
        if (o.value === opts.value) op.selected = true;
        input.appendChild(op);
      });
    } else {
      input = document.createElement('input');
      input.type = opts.type || 'text';
      if (opts.min !== undefined) input.min = opts.min;
      if (opts.max !== undefined) input.max = opts.max;
      if (opts.step !== undefined) input.step = opts.step;
      if (opts.placeholder) input.placeholder = opts.placeholder;
    }
    if (opts.value !== undefined && opts.type !== 'select') input.value = opts.value;
    if (opts.name) input.name = opts.name;
    if (opts.autofocus) input.setAttribute('data-autofocus', '1');
    if (opts.required) input.required = true;
    input.className = 'input';
    wrap.appendChild(input);

    if (opts.after) wrap.appendChild(opts.after);
    wrap._input = input;
    return wrap;
  };

  UI.readFields = function (container) {
    var out = {};
    Array.prototype.forEach.call(container.querySelectorAll('.field'), function (f) {
      if (!f._input || !f._input.name) return;
      var v = f._input.value;
      if (f._input.type === 'number') v = v === '' ? '' : Number(v);
      out[f._input.name] = v;
    });
    return out;
  };

  UI.row = function (nodes, className) {
    var d = document.createElement('div');
    d.className = 'frow' + (className ? ' ' + className : '');
    nodes.forEach(function (n) { if (n) d.appendChild(n); });
    return d;
  };

  /* ------------------------------------------------------------------ */
  /* Components                                                          */
  /* ------------------------------------------------------------------ */
  UI.letterClass = function (letter) {
    if (!letter) return 'lg-none';
    return 'lg-' + letter.replace('+', 'p').replace('-', 'm');
  };

  UI.letterBadge = function (letter, opts) {
    opts = opts || {};
    var el = document.createElement('span');
    el.className = 'lbadge ' + UI.letterClass(letter) + (opts.large ? ' lbadge--lg' : '');
    el.textContent = letter || (global.I18N.skin() ? T('gn_none') : '—');
    if (opts.title) el.title = opts.title;
    return el;
  };

  UI.chip = function (text, opts) {
    opts = opts || {};
    var el = document.createElement('span');
    el.className = 'chip' + (opts.kind ? ' chip--' + opts.kind : '');
    if (opts.color) {
      el.style.background = opts.color;
      el.style.color = global.U.contrastText(opts.color);
      el.style.borderColor = 'transparent';
    }
    el.textContent = text;
    if (opts.onClick) {
      el.classList.add('chip--btn');
      el.setAttribute('role', 'button');
      el.tabIndex = 0;
      el.addEventListener('click', opts.onClick);
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); opts.onClick(); } });
    }
    if (opts.onRemove) {
      var x = document.createElement('button');
      x.type = 'button';
      x.className = 'chip__x';
      x.setAttribute('aria-label', T('delete'));
      x.innerHTML = '&times;';
      x.addEventListener('click', function (e) { e.stopPropagation(); opts.onRemove(); });
      el.appendChild(x);
    }
    return el;
  };

  UI.progressRing = function (percent, size, label) {
    size = size || 44;
    var r = (size - 6) / 2;
    var c = 2 * Math.PI * r;
    var pct = global.U.clamp(percent || 0, 0, 100);
    var wrap = document.createElement('div');
    wrap.className = 'ring';
    wrap.style.width = size + 'px';
    wrap.style.height = size + 'px';
    var cls = pct >= 90 ? 'ring--a' : pct >= 80 ? 'ring--b' : pct >= 70 ? 'ring--c' : pct >= 60 ? 'ring--d' : 'ring--f';
    wrap.innerHTML =
      '<svg viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size + '">' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="var(--track)" stroke-width="4"/>' +
      '<circle class="' + cls + '" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="currentColor" stroke-width="4" ' +
      'stroke-linecap="round" stroke-dasharray="' + c + '" stroke-dashoffset="' + (c * (1 - pct / 100)) + '" ' +
      'transform="rotate(-90 ' + size / 2 + ' ' + size / 2 + ')"/>' +
      '</svg>' +
      '<span class="ring__label">' + (label !== undefined ? label : Math.round(pct)) + '</span>';
    return wrap;
  };

  UI.bar = function (percent, color) {
    var d = document.createElement('div');
    d.className = 'bar';
    var i = document.createElement('div');
    i.className = 'bar__fill';
    i.style.width = global.U.clamp(percent || 0, 0, 100) + '%';
    if (color) i.style.background = color;
    d.appendChild(i);
    return d;
  };

  UI.empty = function (text, actionLabel, onAction, desc) {
    var d = document.createElement('div');
    d.className = 'empty';
    d.innerHTML = '<div class="empty__icon" aria-hidden="true">' +
      '<svg viewBox="0 0 48 48" width="40" height="40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
      '<rect x="10" y="8" width="28" height="34" rx="4"/><path d="M17 18h14M17 25h14M17 32h8"/></svg></div>';
    var p = document.createElement('p');
    p.textContent = text;
    d.appendChild(p);
    /* Optional one-line description under the title (GNOME status page). */
    if (desc) {
      var dd = document.createElement('div');
      dd.className = 'empty__desc';
      dd.style.opacity = '.55';
      dd.textContent = desc;
      d.appendChild(dd);
    }
    if (actionLabel) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn btn--primary';
      b.textContent = actionLabel;
      b.addEventListener('click', onAction);
      d.appendChild(b);
    }
    return d;
  };

  UI.icon = function (name, size) {
    var paths = {
      calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',
      book: '<path d="M4 5.5A2.5 2.5 0 016.5 3H19v16H6.5A2.5 2.5 0 004 21.5z"/><path d="M4 5.5v16"/>',
      check: '<path d="M4 12.5l5 5L20 6.5"/>',
      chart: '<path d="M4 20V9M10 20V4M16 20v-7M22 20H2"/>',
      /* V8.1.37 — one clean, unique grid mark for Tools on EVERY platform
         (phone, desktop, iPad), replacing the wrench glyph for good. */
      /* V8.1.38 — Tools gets its own spark mark, not a copy of the Timetable
         grid. A four-point star with a small companion star. */
      tools: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
      plus: '<path d="M12 5v14M5 12h14"/>',
      controls: '<path d="M4 7h10M18 7h2M4 17h3M11 17h9"/><circle cx="16" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
      search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
      /* A cog with real teeth. The previous icon was a circle with eight detached
         spokes, which reads as a sun rather than a gear. */
      settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
      clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
      bell: '<path d="M6 9a6 6 0 1112 0c0 5 2 6 2 6H4s2-1 2-6z"/><path d="M10 19a2 2 0 004 0"/>',
      flag: '<path d="M5 21V4M5 5h11l-1.6 3.5L16 12H5"/>',
      tag: '<path d="M3 12l9-9h7v7l-9 9z"/><circle cx="15.5" cy="8.5" r="1.4"/>',
      download: '<path d="M12 4v11M7 11l5 5 5-5M4 20h16"/>',
      upload: '<path d="M12 20V9M7 13l5-5 5 5M4 4h16"/>',
      cloud: '<path d="M7 18h10a4 4 0 000-8 5.5 5.5 0 00-10.6 1.6A3.5 3.5 0 007 18z"/>',
      /* A two-arrow cycle: "ask again". Distinct at 15px from cloud/download. */
      refresh: '<path d="M20 12a8 8 0 10-2.3 5.6"/><path d="M20 20v-5h-5"/>',
      /* A shield with a tick: used wherever the app promises data is safe. */
      shield: '<path d="M12 3l7.5 3v6c0 4.6-3.1 7.9-7.5 9.4C7.6 19.9 4.5 16.6 4.5 12V6z"/><path d="M9 12.2l2.1 2.1L15.4 10"/>',
      calc: '<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/>',
      timer: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13M9 2h6"/>',
      cards: '<rect x="3" y="7" width="14" height="12" rx="2.5"/><path d="M7 7V5a2 2 0 012-2h9a2 2 0 012 2v10a2 2 0 01-2 2h-2"/>',
      note: '<path d="M6 3h9l5 5v13H6z"/><path d="M15 3v5h5"/>',
      grid: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
      more: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
      sparkle: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
      print: '<path d="M7 9V4h10v5M7 18H5a2 2 0 01-2-2v-4a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2h-2"/><rect x="7" y="14" width="10" height="7" rx="1.5"/>',
      target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
      star: '<path d="M12 4l2.5 5.2 5.5.8-4 3.9 1 5.5-5-2.7-5 2.7 1-5.5-4-3.9 5.5-.8z"/>',
      trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
      edit: '<path d="M4 20h4l10-10-4-4L4 16z"/><path d="M14 6l4 4"/>',
      filter: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
      sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8"/>',
      moon: '<path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z"/>',
      eye: '<path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/>',
      arrowLeft: '<path d="M15 5l-7 7 7 7"/>',
      arrowRight: '<path d="M9 5l7 7-7 7"/>',
      chevronDown: '<path d="M6 9l6 6 6-6"/>',
      close: '<path d="M6 6l12 12M18 6L6 18"/>',
      logout: '<path d="M15 4h3a2 2 0 012 2v12a2 2 0 01-2 2h-3"/><path d="M10 8l-4 4 4 4M6 12h9"/>',
      wifi: '<path d="M2.5 9a15 15 0 0119 0M6 12.5a10 10 0 0112 0M9.5 16a5 5 0 015 0"/><circle cx="12" cy="19.5" r=".8" fill="currentColor"/>',
      /* Devices on a pairing code, and the two things you do with the code. */
      laptop: '<rect x="4" y="4" width="16" height="11" rx="2"/><path d="M2 18.5h20"/>',
      phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.6"/><path d="M10.5 18.5h3"/>',
      copy: '<rect x="9" y="9" width="11" height="11" rx="2.2"/><path d="M15 6.5V5a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2h1.5"/>',
      link: '<path d="M10 13.5a4 4 0 005.7 0l2.8-2.8a4 4 0 10-5.7-5.7l-1.3 1.3"/><path d="M14 10.5a4 4 0 00-5.7 0l-2.8 2.8a4 4 0 105.7 5.7l1.3-1.3"/>',
      warn: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17h.01"/>'
    };
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', size || 18);
    svg.setAttribute('height', size || 18);
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.9');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = paths[name] || paths.grid;
    return svg;
  };

  /* ------------------------------------------------------------------ */
  /* The short-height test exists for landscape phones. An on-screen keyboard
     on a landscape tablet also shrinks the viewport below 500px, so while a
     text field has focus the height result is frozen at its last value;
     otherwise the layout flipped to mobile mid-typing. */
  var lastShortHeight = null;
  function editingText() {
    var a = document.activeElement;
    return !!(a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName || '') || a.isContentEditable));
  }
  UI.isMobile = function () {
    var mode = global.Store ? global.Store.settings().uiMode : 'auto';
    if (mode === 'mobile') return true;
    if (mode === 'desktop') return false;
    if (window.matchMedia('(max-width: 760px)').matches) return true;
    var short = window.matchMedia('(max-height: 499px)').matches;
    if (lastShortHeight === null || !editingText()) lastShortHeight = short;
    return lastShortHeight;
  };

  UI.isTouch = function () {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  };

  UI.closeAll = function () {
    openStack.slice().forEach(function (fn) { fn(null); });
  };

  /* Number of open dialogs; used by page shortcuts and the back button. */
  UI.openCount = function () { return openStack.length; };
  UI.isOpen = function () { return openStack.length > 0; };
  /* Close only the top dialog (the back button does this). */
  UI.closeTop = function () {
    var top = openStack[openStack.length - 1];
    if (top) top(null);
    return !!top;
  };

  global.UI = UI;
})(window);
