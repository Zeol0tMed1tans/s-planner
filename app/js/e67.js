/* S-Planner — the reversible 67 easter egg.
 *
 * This is intentionally a display filter, not a data migration: the original
 * text nodes are retained in memory and restored verbatim by the stop key.
 * V8.1.17: full madness mode — bouncing rainbow 67s rain over the screen
 * while the text itself plays along (short labels become variants, numbers
 * become 67). The STOP key is huge, top-most, and one tap away.
 */
(function (global) {
  'use strict';

  var active = false;
  var observer = null;
  var saved = [];
  var stopButton = null;
  var flyers = [];
  var flyerTimer = null;

  function settings() {
    var s = global.Store && global.Store.settings ? global.Store.settings() : {};
    return s.e67 && typeof s.e67 === 'object' ? s.e67 : {};
  }
  function save(patch) {
    var next = Object.assign({}, settings(), patch);
    global.Store.setSettings({ e67: next });
  }

  var VARIANTS = [
    '67', 'six seven', 'SIXSEVEN', 'SIX七', '6️⃣7️⃣', '6·7',
    '六七', 'SixSeven', '6-7', 'SIX SEVEN', 'sixseven', '67!!!'
  ];

  function variant(seed) {
    var h = 0;
    for (var i = 0; i < seed.length; i++) h = ((h << 5) - h + seed.charCodeAt(i)) | 0;
    return VARIANTS[Math.abs(h) % VARIANTS.length];
  }

  /* Short labels swap wholesale; longer sentences keep their grammar and
     just lose every digit to 67 ("3 due today" -> "67 due today"). */
  function replaceText(value) {
    var lead = /^\s*/.exec(value)[0];
    var trail = /\s*$/.exec(value)[0];
    var core = value.slice(lead.length, value.length - trail.length);
    if (!core) return value;
    if (core.length <= 18) return lead + variant(core) + trail;
    return lead + core.replace(/[0-9]+/g, '67') + trail;
  }

  function skipNode(node) {
    var n = node.parentNode;
    while (n) {
      if (n.nodeType === 1) {
        if (n.nodeName === 'SCRIPT' || n.nodeName === 'STYLE' || n.nodeName === 'NOSCRIPT') return true;
        if (n.classList && (n.classList.contains('e67-stop') || n.classList.contains('e67-trigger') || n.classList.contains('e67-fly'))) return true;
        if (n.isContentEditable || n.getAttribute && n.getAttribute('aria-live') === 'off') return true;
      }
      n = n.parentNode;
    }
    return false;
  }

  function transform(node) {
    if (!node || node.nodeType !== 3) return;
    if (node.__e67Saved || skipNode(node)) return;
    var original = node.nodeValue;
    if (!original || !original.trim()) return;
    node.__e67Saved = true;
    saved.push({ node: node, value: original });
    node.nodeValue = replaceText(original);
  }

  function sweep(root) {
    if (!root) return;
    if (root.nodeType === 3) { transform(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.classList && root.classList.contains('e67-fly')) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) { return skipNode(node) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; }
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(transform);
  }

  /* ---- dimensional glass numbers and real split choreography --------- */
  var FLY_TEXTS = ['67!!!', '67', 'six seven!!', 'SIXSEVEN', 'SIX七', '6️⃣7️⃣', '六七', '67!!!', '6·7', 'SIX SEVEN!'];
  function updateStopLabel() {
    if (!stopButton) return;
    var zh = global.I18N && global.I18N.getLang && global.I18N.getLang() === 'zh';
    stopButton.textContent = (zh ? '停止 67' : 'STOP 67') + ' · ' + flyers.length;
    stopButton.setAttribute('aria-label', stopButton.textContent);
  }
  function makeFlyer(origin) {
    origin = origin || {};
    var el = document.createElement('div');
    el.className = 'e67-fly' + (origin.child ? ' e67-child' : '');
    var size = origin.child ? 22 + Math.floor(Math.random() * 18) : 18 + Math.floor(Math.random() * 34);
    var hue = Math.floor(Math.random() * 360);
    var label = FLY_TEXTS[Math.floor(Math.random() * FLY_TEXTS.length)];
    el.setAttribute('data-shape', Math.random() > .55 ? 'pill' : 'orb');
    el.style.setProperty('--e67-hue', hue);
    el.innerHTML = '<span class="e67-fly__halo" aria-hidden="true"></span><span class="e67-fly__label">' + label + '</span><span class="e67-fly__shine" aria-hidden="true"></span>';
    el.style.left = (origin.x === undefined ? 2 + Math.random() * 88 : origin.x) + 'vw';
    el.style.top = (origin.y === undefined ? 6 + Math.random() * 82 : origin.y) + 'vh';
    el.style.fontSize = size + 'px';
    el.style.setProperty('--e67-dx', (Math.random() * 140 - 70).toFixed(0) + 'px');
    el.style.setProperty('--e67-r', (Math.random() * 54 - 27).toFixed(0) + 'deg');
    el.style.animationDuration = (1.4 + Math.random() * 1.8).toFixed(2) + 's';
    el.style.animationDelay = (Math.random() * 0.7).toFixed(2) + 's';
    if (origin.child) {
      el.style.setProperty('--e67-from-x', (origin.fromX - origin.x) + 'vw');
      el.style.setProperty('--e67-from-y', (origin.fromY - origin.y) + 'vh');
      setTimeout(function () { el.classList.remove('e67-child'); }, 650);
    }
    el.style.pointerEvents = 'auto';
    el.style.cursor = 'pointer';
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', '67 — tap to split into two');
    el.addEventListener('click', function (ev) { ev.stopPropagation(); splitFlyer(el); });
    document.body.appendChild(el);
    flyers.push(el); updateStopLabel();
    return el;
  }
  function splitFlyer(el) {
    if (flyers.indexOf(el) < 0) return;
    if (flyers.length >= 80) {
      el.classList.remove('is-capped'); void el.offsetWidth; el.classList.add('is-capped');
      return;
    }
    var x = parseFloat(el.style.left) || 40, y = parseFloat(el.style.top) || 40;
    var burst = document.createElement('div');
    burst.className = 'e67-burst'; burst.setAttribute('aria-hidden', 'true');
    burst.style.left = x + 'vw'; burst.style.top = y + 'vh';
    burst.innerHTML = '<i></i><b>6</b><span>+</span><b>7</b>';
    document.body.appendChild(burst);
    setTimeout(function () { burst.remove(); }, 520);
    el.classList.add('is-splitting');
    setTimeout(function () {
      var idx = flyers.indexOf(el); if (idx >= 0) flyers.splice(idx, 1);
      el.remove(); updateStopLabel();
    }, 170);
    var count = Math.min(2, 80 - flyers.length + 1);
    for (var k = 0; k < count; k++) {
      var tx = Math.max(3, Math.min(90, x + (k === 0 ? -9 : 9)));
      var ty = Math.max(5, Math.min(86, y + (k === 0 ? 7 : -7)));
      makeFlyer({ x: tx, y: ty, fromX: x, fromY: y, child: true });
    }
  }
  function rainFlyers() {
    for (var i = 0; i < 16; i++) makeFlyer();
    flyerTimer = setInterval(function () {
      if (flyers.length > 70) return;
      makeFlyer();
      makeFlyer();
    }, 900);
  }
  function clearFlyers() {
    if (flyerTimer) { clearInterval(flyerTimer); flyerTimer = null; }
    flyers.forEach(function (f) { if (f.parentNode) f.parentNode.removeChild(f); });
    flyers = [];
    updateStopLabel();
  }

  /* ---- the unmistakable STOP ---------------------------------------- */
  function showStop() {
    if (stopButton) return;
    stopButton = document.createElement('button');
    stopButton.type = 'button';
    stopButton.className = 'e67-stop';
    stopButton.setAttribute('data-e67-ignore', '');
    stopButton.textContent = global.I18N && global.I18N.getLang && global.I18N.getLang() === 'zh' ? '停止 67' : 'STOP 67';
    stopButton.setAttribute('aria-label', stopButton.textContent);
    stopButton.addEventListener('click', function () { stop(); });
    document.body.appendChild(stopButton);
  }

  function start() {
    if (active) return;
    active = true;
    saved = [];
    document.body.classList.add('egg67');
    showStop();
    sweep(document.body);
    rainFlyers();
    observer = new MutationObserver(function (mutations) {
      mutations.forEach(function (m) {
        if (m.type === 'characterData') transform(m.target);
        else if (m.addedNodes) m.addedNodes.forEach(sweep);
      });
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true, characterDataOldValue: false });
    save({ active: true });
  }

  function stop() {
    if (!active) return;
    active = false;
    if (observer) { try { observer.disconnect(); } catch (e) {} observer = null; }
    for (var i = saved.length - 1; i >= 0; i--) {
      try {
        saved[i].node.nodeValue = saved[i].value;
        delete saved[i].node.__e67Saved;
      } catch (e) { /* a node the renderer already removed */ }
    }
    saved = [];
    clearFlyers();
    document.body.classList.remove('egg67');
    if (stopButton) { stopButton.remove(); stopButton = null; }
    save({ active: false });
  }

  function ask(host) {
    var T = global.I18N.t;
    var lang = global.I18N.getLang();
    /* Deliberately casual — it is an easter egg, not a terms-of-service. */
    var message = lang === 'zh'
      ? '好吧，你发现了。点确定之后，整个世界都会变成 67：屏幕上会跳满彩虹色的 67！！！，文字里的数字全部叛变成 67，各种 six seven、SIXSEVEN、SIX七 随机出没。你的课程、作业、笔记和成绩全都原封不动——这只是个玩笑。想结束时，点屏幕顶部那个巨大的红色「停止 67」，一切立刻还原。另外，点屏幕上任何一个漂浮的 67，它会立刻分裂成两个——越点越疯狂（最多 80 个，放心点不坏）。'
      : 'Okay, you found it. Hit confirm and the whole app goes 67: rainbow 67s bounce across the screen, every number turns into 67, and six seven / SIXSEVEN / SIX七 take over. Your courses, homework, notes and grades stay exactly as they were — this is just a joke. Done laughing? Tap the huge red STOP 67 at the top and everything snaps back. And tap any floating 67 to split it into two — the more you tap, the crazier it gets (capped at 80, nothing can break).';
    return global.UI.dialog({
      title: T('e67_title'),
      subtitle: global.I18N.skin() ? '67' : '67 👀',
      body: '<p class="dlg__text">' + global.UI.escapeHtml(message) + '</p>',
      size: 'sm',
      actions: [
        { label: T('cancel'), value: 'cancel' },
        { label: T('e67_delete_icon'), value: 'hide', kind: 'danger' },
        { label: T('e67_confirm'), value: 'confirm', primary: true }
      ]
    }).then(function (answer) {
      if (answer === 'confirm') {
        start();
      } else if (answer === 'hide') {
        save({ buttonHidden: true });
      }
      return answer;
    });
  }

  function installTrigger(host) {
    if (!host || settings().buttonHidden) return;
    var old = host.querySelector('.e67-trigger');
    if (old) old.remove();
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'e67-trigger';
    b.innerHTML = '<span class="e67-trigger__coin" aria-hidden="true"><span class="e67-trigger__front">67</span><span class="e67-trigger__back">67</span></span>';
    b.title = global.I18N.t('e67_title');
    b.setAttribute('aria-label', global.I18N.t('e67_title'));
    b.addEventListener('click', function () { ask(host); });
    host.appendChild(b);
  }

  function init() {
    if (settings().active) start();
    global.Store.on(function (evt) {
      if (!evt || evt.type !== 'settings') return;
      if (settings().active && !active) start();
      else if (!settings().active && active) stop();
    });
  }

  global.E67 = {
    init: init,
    start: start,
    stop: stop,
    installTrigger: installTrigger,
    isActive: function () { return active; },
    replaceText: replaceText
  };
})(window);
