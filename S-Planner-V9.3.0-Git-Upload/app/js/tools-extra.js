/* S-Planner — three tools added in V2.0.
 *
 *   graph     a function grapher that uses the calculator's own parser, so a
 *             plotted curve and a calculator answer can never disagree
 *   mistakes  a mistake log — the highest-yield revision object a student has
 *   essay     an essay outliner with a per-paragraph word budget
 */
(function (global) {
  'use strict';

  var Tools = global.Tools;
  var T = function (k, v) { return global.I18N.t(k, v); };
  var U = global.U;
  function ZH() { return global.I18N.getLang() === 'zh'; }
  function L(en, zh) { return ZH() ? zh : en; }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  /* ================================================================== */
  /* 1. Unified Function Grapher & Table (merged per user chat feedback) */
  /* ================================================================== */
  Tools.register({
    id: 'graph', group: 'math', icon: 'chart', accent: '#2447f0',
    title: { en: 'Function grapher & table', zh: '函数画图与值表' },
    desc: { en: 'Plot functions and inspect exact x / f(x) value tables together', zh: '在同一界面绘制函数图像并查看精确函数值表' },
    render: function () {
      var frag = document.createDocumentFragment();

      var c = global.Views.card(L('Function Grapher & Table', '函数画图与值表'), 'chart');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '12px';

      var row = el('div', 'hstack');
      var fExpr = global.UI.field({
        label: L('f(x) =', 'f(x) ='),
        name: 'expr', value: 'sin(x)'
      });
      fExpr.style.flex = '1 1 180px';
      fExpr.style.minWidth = '0';
      row.appendChild(fExpr);

      var fMin = global.UI.field({ label: L('from', '从'), name: 'xmin', type: 'number', value: -10 });
      var fMax = global.UI.field({ label: L('to', '到'), name: 'xmax', type: 'number', value: 10 });
      var fStep = global.UI.field({ label: L('step', '步长'), name: 'step', type: 'number', value: 1, step: 'any' });
      fMin.style.maxWidth = '88px';
      fMax.style.maxWidth = '88px';
      fStep.style.maxWidth = '84px';
      row.appendChild(fMin);
      row.appendChild(fMax);
      row.appendChild(fStep);
      b.appendChild(row);

      var presets = el('div', 'hstack');
      [['sin(x)', 'sin'], ['x^2', 'x²'], ['1/x', '1/x'], ['e^x', 'eˣ'], ['ln(x)', 'ln'], ['abs(x)', '|x|'], ['sqrt(x)', '√x']].forEach(function (p) {
        var chip = el('button', 'chip chip--btn', p[1]);
        chip.type = 'button';
        chip.addEventListener('click', function () {
          fExpr._input.value = p[0];
          draw();
        });
        presets.appendChild(chip);
      });
      b.appendChild(presets);

      var canvas = document.createElement('canvas');
      canvas.className = 'gcanvas';
      canvas.style.width = '100%';
      canvas.style.height = '320px';
      canvas.style.display = 'block';
      canvas.style.borderRadius = '12px';
      b.appendChild(canvas);

      var status = el('div', 'banner');
      b.appendChild(status);

      var zoomRow = el('div', 'hstack');
      [['\u2212', 1.6], ['+', 1 / 1.6]].forEach(function (z) {
        var btn = el('button', 'btn btn--sm', z[0]);
        btn.type = 'button';
        btn.addEventListener('click', function () {
          var a = numOr(fMin._input.value, -10);
          var m = numOr(fMax._input.value, 10);
          var mid = (a + m) / 2, half = (m - a) / 2 * z[1];
          fMin._input.value = U.round(mid - half, 2);
          fMax._input.value = U.round(mid + half, 2);
          draw();
        });
        zoomRow.appendChild(btn);
      });
      var reset = el('button', 'btn btn--sm btn--soft', L('Reset', '重置'));
      reset.type = 'button';
      reset.addEventListener('click', function () {
        fMin._input.value = -10; fMax._input.value = 10; draw();
      });
      zoomRow.appendChild(reset);
      zoomRow.appendChild(el('div', 'spacer'));
      var read = el('span', 'chip chip--outline', '');
      zoomRow.appendChild(read);
      b.appendChild(zoomRow);

      /* Synchronized Value Table right below the plot */
      var tblHeadRow = el('div', 'hstack');
      tblHeadRow.style.justifyContent = 'space-between';
      tblHeadRow.appendChild(el('div', 'section-title', L('Value table (x, f(x))', '函数值表 (x, f(x))')));
      var copyCsvBtn = el('button', 'btn btn--xs btn--soft', L('Copy CSV', '复制 CSV'));
      copyCsvBtn.type = 'button';
      tblHeadRow.appendChild(copyCsvBtn);
      b.appendChild(tblHeadRow);

      var tblWrap = el('div', 'ftablewrap');
      tblWrap.style.maxHeight = '260px';
      tblWrap.style.overflow = 'auto';
      var tbl = el('table', 'datatable');
      tbl.style.width = '100%';
      tblWrap.appendChild(tbl);
      b.appendChild(tblWrap);
      var lastCsv = '';
      copyCsvBtn.addEventListener('click', function () {
        if (!lastCsv) return;
        try { navigator.clipboard.writeText(lastCsv); } catch (e) {}
        global.UI.toast(L('Table copied', '已复制函数值表'), 'ok');
      });

      c.appendChild(b);
      frag.appendChild(c);

      function css(name, fallback) {
        try {
          var v = getComputedStyle(document.documentElement).getPropertyValue(name);
          return (v || '').trim() || fallback;
        } catch (e) { return fallback; }
      }

      /* 0 is a valid bound; only an empty or non-numeric field uses the default. */
      function numOr(v, dflt) {
        var raw = String(v === undefined || v === null ? '' : v).trim(), n = Number(raw);
        return raw === '' || !isFinite(n) ? dflt : n;
      }

      /* Plot in radians whatever the calculator's DEG/RAD/GRA setting is:
         x is a real-number axis, and sin(x) on [-10, 10] in degrees is a
         nearly straight line. */
      function evalRad(ast, scope) {
        var SC = global.SCICALC, mode = SC.angleMode;
        SC.angleMode = 'RAD';
        try { return SC.evaluate(ast, scope); }
        finally { SC.angleMode = mode; }
      }

      function draw() {
        var src = String(fExpr._input.value || '').trim();
        var xmin = numOr(fMin._input.value, -10);
        var xmax = numOr(fMax._input.value, 10);
        if (xmax <= xmin) { xmax = xmin + 1; fMax._input.value = xmax; }

        var ast = null, err = '';
        try { ast = global.SCICALC.compile(src); }
        catch (e) { err = e.message || String(e); }

        var dpr = global.devicePixelRatio || 1;
        var w = canvas.clientWidth || 640;
        var h = 320;
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        var ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        var ink = css('--text', '#14161a');
        var faint = css('--border', 'rgba(20,22,26,.10)');
        var accent = css('--accent', '#2447f0');

        var N = 640, pts = [], ymin = Infinity, ymax = -Infinity;
        if (ast) {
          for (var i = 0; i < N; i++) {
            var x = xmin + (xmax - xmin) * i / (N - 1);
            var y = null;
            try {
              var v = evalRad(ast, { x: x });
              if (typeof v === 'number' && isFinite(v)) y = v;
            } catch (e) { y = null; }
            pts.push({ x: x, y: y });
            if (y !== null) { if (y < ymin) ymin = y; if (y > ymax) ymax = y; }
          }
        }

        if (!isFinite(ymin) || !isFinite(ymax)) { ymin = -1; ymax = 1; }
        if (ymax - ymin < 1e-9) { ymin -= 1; ymax += 1; }
        var pad = (ymax - ymin) * 0.12;
        ymin -= pad; ymax += pad;
        /* Keep an absurd spike from flattening the whole curve. */
        var cap = 1e6;
        if (ymin < -cap) ymin = -cap;
        if (ymax > cap) ymax = cap;

        function sx(x) { return (x - xmin) / (xmax - xmin) * w; }
        function sy(y) { return h - (y - ymin) / (ymax - ymin) * h; }

        ctx.lineWidth = 1;
        ctx.strokeStyle = faint;
        for (var g = 0; g <= 8; g++) {
          var gx = Math.round(w * g / 8) + 0.5;
          ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
          var gy = Math.round(h * g / 8) + 0.5;
          ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
        }

        ctx.strokeStyle = ink;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 1.4;
        if (xmin <= 0 && xmax >= 0) {
          ctx.beginPath(); ctx.moveTo(sx(0), 0); ctx.lineTo(sx(0), h); ctx.stroke();
        }
        if (ymin <= 0 && ymax >= 0) {
          ctx.beginPath(); ctx.moveTo(0, sy(0)); ctx.lineTo(w, sy(0)); ctx.stroke();
        }
        ctx.globalAlpha = 1;

        if (ast) {
          ctx.strokeStyle = accent;
          ctx.lineWidth = 2.2;
          ctx.lineJoin = 'round';
          ctx.beginPath();
          var started = false, prevY = null;
          var jump = (ymax - ymin) * 4;
          var signJump = (ymax - ymin) * 0.45;
          for (var p = 0; p < pts.length; p++) {
            var pt = pts[p];
            var poleBreak = prevY !== null && pt.y !== null && ((prevY * pt.y < 0 && Math.abs(pt.y - prevY) > signJump) || Math.abs(pt.y - prevY) > jump);
            if (pt.y === null || poleBreak) {
              started = false;
            }
            if (pt.y !== null) {
              var X = sx(pt.x), Y = sy(pt.y);
              if (!started) { ctx.moveTo(X, Y); started = true; }
              else ctx.lineTo(X, Y);
            }
            prevY = pt.y;
          }
          ctx.stroke();
        }

        if (err) {
          status.className = 'banner banner--warn';
          status.textContent = L('Cannot plot: ', '无法绘制：') + err;
          read.textContent = '';
          tbl.innerHTML = '';
          lastCsv = '';
        } else {
          status.className = 'banner banner--ok';
          status.textContent = L('f(x) = ', 'f(x) = ') + src + global.I18N.sep('   ·   ') + 'x \u2208 [' + U.round(xmin, 2) + ', ' + U.round(xmax, 2) + ']';
          var probe = null;
          try { probe = evalRad(ast, { x: 1 }); } catch (e) { probe = null; }
          read.textContent = (probe === null || !isFinite(probe)) ? '' : 'y(1) = ' + U.round(probe, 4);

          /* Update synchronized x / f(x) table */
          var step = Math.abs(numOr(fStep._input.value, 1));
          if (!step || step <= 0) step = 1;
          var maxRows = 120;
          if ((xmax - xmin) / step > maxRows) step = (xmax - xmin) / maxRows;
          tbl.innerHTML = '<thead><tr><th>x</th><th>f(x)</th></tr></thead><tbody></tbody>';
          var tb = tbl.querySelector('tbody');
          var csvLines = ['x,f(x)'];
          for (var xi = 0; xi <= maxRows; xi++) {
            var xv = xmin + xi * step;
            if (xv > xmax + 1e-9) break;
            var rx = U.round(xv, 4);
            var yv = null;
            try {
              var ev = evalRad(ast, { x: xv });
              if (typeof ev === 'number' && isFinite(ev)) yv = U.round(ev, 5);
            } catch (e) { yv = null; }
            var tr = document.createElement('tr');
            tr.innerHTML = '<td>' + rx + '</td><td>' + (yv === null ? '—' : yv) + '</td>';
            tb.appendChild(tr);
            csvLines.push(rx + ',' + (yv === null ? '' : yv));
          }
          lastCsv = csvLines.join('\n');
        }
      }

      fExpr._input.addEventListener('input', draw);
      fMin._input.addEventListener('change', draw);
      fMax._input.addEventListener('change', draw);
      fStep._input.addEventListener('change', draw);
      if (global.__graphResizeHandler) global.removeEventListener('resize', global.__graphResizeHandler);
      global.__graphResizeHandler = U.debounce(function () {
        if (!document.contains(canvas)) {
          global.removeEventListener('resize', global.__graphResizeHandler);
          global.__graphResizeHandler = null;
          return;
        }
        draw();
      }, 120);
      global.addEventListener('resize', global.__graphResizeHandler);
      setTimeout(draw, 0);
      return frag;
    }
  });

  /* ================================================================== */
  /* 2. Mistake log                                                      */
  /* ================================================================== */
  Tools.register({
    id: 'mistakes', group: 'learn', icon: 'flag', accent: '#c2410c',
    title: { en: 'Mistake log', zh: '错题本' },
    desc: { en: 'Every mistake and its fix', zh: '错题与订正' },
    render: function (ctx) {
      var frag = document.createDocumentFragment();
      var filter = ctx.mistakeFilter || 'open';
      var subFilter = ctx.mistakeSubFilter || '';
      var hwFilter = ctx.mistakeHwFilter || '';

      var c = global.Views.card(L('Add a mistake', '记录一道错题'), 'flag');
      var b = el('div', 'card__body');
      var form = el('div', 'formgrid');

      var subjects = global.Store.activeSubjects();
      var allHw = global.Store.all('homework').slice().sort(function (a, b2) {
        return String(b2.dueDate || b2.createdAt || '').localeCompare(String(a.dueDate || a.createdAt || ''));
      });
      var fSub = global.UI.field({
        label: T('subject'), name: 'subjectId', type: 'select',
        options: [{ value: '', label: L('No subject', '未分类') }].concat(
          subjects.map(function (x) { return { value: x.id, label: global.Store.subjectName(x.id) }; }))
      });
      var fHw = global.UI.field({
        label: L('Homework / Source', '关联作业（可选）'), name: 'homeworkId', type: 'select',
        options: [{ value: '', label: L('— No specific homework —', '— 不关联具体作业 —') }].concat(
          allHw.slice(0, 80).map(function (h) {
            var sn = h.subjectId ? global.Store.subjectName(h.subjectId) + ' · ' : '';
            return { value: h.id, label: sn + h.title };
          }))
      });
      fHw._input.addEventListener('change', function () {
        var picked = global.Store.get('homework', fHw._input.value);
        if (picked && picked.subjectId && !fSub._input.value) fSub._input.value = picked.subjectId;
      });
      var fTopic = global.UI.field({ label: L('Topic', '考点'), name: 'topic', placeholder: L('e.g. completing the square', '例如：配方法'), wide: true });
      var fWrong = global.UI.field({ label: L('What went wrong', '错在哪'), name: 'wrong', type: 'textarea', rows: 2 });
      var fFix = global.UI.field({ label: L('The fix', '正确的做法'), name: 'fix', type: 'textarea', rows: 2 });

      form.appendChild(global.UI.row([fSub, fHw]));
      form.appendChild(fTopic);
      form.appendChild(fWrong);
      form.appendChild(fFix);
      b.appendChild(form);

      var actions = el('div', 'hstack');
      actions.style.marginTop = '12px';
      var save = el('button', 'btn btn--primary', L('Save mistake', '保存'));
      save.type = 'button';
      save.addEventListener('click', function () {
        var v = global.UI.readFields(form);
        if (!String(v.topic || '').trim() && !String(v.wrong || '').trim()) {
          global.UI.toast(L('Give it a topic first', '先写一个考点'), 'warn');
          return;
        }
        var linkedHw = v.homeworkId ? global.Store.get('homework', v.homeworkId) : null;
        global.Store.add('mistakes', {
          subjectId: v.subjectId || (linkedHw ? linkedHw.subjectId : '') || '',
          homeworkId: v.homeworkId || '',
          homeworkTitle: linkedHw ? linkedHw.title : '',
          topic: String(v.topic || '').trim(),
          wrong: String(v.wrong || '').trim(), fix: String(v.fix || '').trim(),
          date: U.today(), reviewed: false
        });
        [fSub, fHw, fTopic, fWrong, fFix].forEach(function (f) {
          if (!f || !f._input) return;
          f._input.value = '';
        });
        global.App.refresh();
      });
      actions.appendChild(save);
      b.appendChild(actions);
      c.appendChild(b);
      frag.appendChild(c);

      /* ---- list ---- */
      var all = global.Store.all('mistakes').slice().sort(function (x, y) {
        return String(y.date).localeCompare(String(x.date));
      });
      var open = all.filter(function (m) { return !m.reviewed; });

      var stat = el('div', 'bento');
      [[L('Logged', '已记录'), all.length], [L('Still shaky', '还没掌握'), open.length], [L('Fixed', '已掌握'), all.length - open.length]].forEach(function (s) {
        var t = el('div', 'tile bento__w4');
        t.appendChild(el('div', 'tile__label', s[0]));
        t.appendChild(el('div', 'tile__value', String(s[1])));
        stat.appendChild(t);
      });
      frag.appendChild(stat);

      var lc = global.Views.card(L('Your mistakes', '错题列表'), 'book');
      var lh = lc.querySelector('.card__head');
      var filterSubSel = document.createElement('select');
      filterSubSel.className = 'input';
      filterSubSel.style.maxWidth = '140px';
      filterSubSel.appendChild(new Option(L('All subjects', '全部科目'), ''));
      subjects.forEach(function (x) {
        var o = new Option(global.Store.subjectName(x.id), x.id);
        if (subFilter === x.id) o.selected = true;
        filterSubSel.appendChild(o);
      });
      filterSubSel.addEventListener('change', function () { ctx.mistakeSubFilter = filterSubSel.value; global.App.refresh(); });
      lh.appendChild(filterSubSel);

      var filterHwSel = document.createElement('select');
      filterHwSel.className = 'input';
      filterHwSel.style.maxWidth = '155px';
      filterHwSel.appendChild(new Option(L('All homework', '全部作业'), ''));
      var seenHwIds = {};
      all.forEach(function (m) {
        if (!m.homeworkId || seenHwIds[m.homeworkId]) return;
        seenHwIds[m.homeworkId] = 1;
        var hRec = global.Store.get('homework', m.homeworkId);
        var o = new Option((hRec && hRec.title) || m.homeworkTitle || m.homeworkId, m.homeworkId);
        if (hwFilter === m.homeworkId) o.selected = true;
        filterHwSel.appendChild(o);
      });
      filterHwSel.addEventListener('change', function () { ctx.mistakeHwFilter = filterHwSel.value; global.App.refresh(); });
      lh.appendChild(filterHwSel);

      var seg = el('div', 'btn-group');
      [['open', L('Still shaky', '未掌握')], ['all', L('All', '全部')]].forEach(function (o) {
        var btn = el('button', null, o[1]);
        btn.type = 'button';
        if (filter === o[0]) btn.classList.add('is-active');
        btn.addEventListener('click', function () { ctx.mistakeFilter = o[0]; global.App.refresh(); });
        seg.appendChild(btn);
      });
      lh.appendChild(seg);

      var lb = el('div', 'card__body card__body--flush');
      var list = (filter === 'open' ? open : all).filter(function (m) {
        if (subFilter && m.subjectId !== subFilter) return false;
        if (hwFilter && m.homeworkId !== hwFilter) return false;
        return true;
      });
      if (!list.length) {
        lb.appendChild(global.UI.empty(L('Nothing logged yet. Every mistake you write down is one you stop repeating.', '还没有记录。写下一道错题，就少错一次。')));
      } else {
        list.forEach(function (m) {
          var row = el('div', 'mkrow');
          var dot = el('span', 'mkrow__dot');
          dot.style.background = m.subjectId ? global.Store.subjectColor(m.subjectId) : 'var(--text-faint)';
          row.appendChild(dot);

          var main = el('div', 'mkrow__main');
          main.appendChild(el('div', 'mkrow__topic', m.topic || L('Untitled', '未命名')));
          var meta = el('div', 'mkrow__meta');
          if (m.subjectId) meta.appendChild(el('span', 'chip chip--outline', global.Store.subjectName(m.subjectId)));
          var linkedHw = m.homeworkId ? global.Store.get('homework', m.homeworkId) : null;
          if (linkedHw || m.homeworkTitle) {
            var hwChip = el('button', 'chip chip--btn', '📘 ' + ((linkedHw && linkedHw.title) || m.homeworkTitle));
            hwChip.type = 'button';
            hwChip.addEventListener('click', function () {
              if (linkedHw) global.Forms.homework(linkedHw);
            });
            meta.appendChild(hwChip);
          }
          meta.appendChild(el('span', '', U.formatDateShort(m.date, global.Store.settings().lang)));
          main.appendChild(meta);
          if (m.wrong) main.appendChild(el('div', 'mkrow__wrong', m.wrong));
          if (m.fix) main.appendChild(el('div', 'mkrow__fix', m.fix));
          row.appendChild(main);

          var toggle = el('button', 'btn btn--sm' + (m.reviewed ? ' btn--soft' : ''), m.reviewed ? L('Fixed', '已掌握') : L('Mark fixed', '标记掌握'));
          toggle.type = 'button';
          toggle.addEventListener('click', function () {
            global.Store.patch('mistakes', m.id, { reviewed: !m.reviewed });
            global.App.refresh();
          });
          row.appendChild(toggle);

          var del = el('button', 'iconbtn');
          del.type = 'button';
          del.setAttribute('aria-label', T('delete'));
          del.appendChild(global.UI.icon('trash', 15));
          del.addEventListener('click', function () {
            global.UI.confirm({ message: T('delete') + '?', danger: true }).then(function (okv) {
              if (!okv) return;
              global.Store.remove('mistakes', m.id);
              global.App.refresh();
            });
          });
          row.appendChild(del);
          lb.appendChild(row);
        });
      }
      lc.appendChild(lb);
      frag.appendChild(lc);
      return frag;
    }
  });

  /* ================================================================== */
  /* 3. Essay outliner                                                   */
  /* ================================================================== */
  Tools.register({
    id: 'essay', group: 'learn', icon: 'note', accent: '#0f766e',
    title: { en: 'Essay outliner', zh: '作文提纲' },
    desc: { en: 'Thesis, evidence and a word budget per paragraph', zh: '论点、论据，以及每段该写多少字' },
    render: function () {
      var frag = document.createDocumentFragment();

      var c = global.Views.card(L('New outline', '新建提纲'), 'note');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '12px';

      var form = el('div', 'formgrid');
      var fTitle = global.UI.field({ label: L('Title', '题目'), name: 'title', placeholder: L('e.g. Was the Cold War inevitable?', '例如：冷战是否不可避免？') });
      var fThesis = global.UI.field({ label: L('Thesis', '中心论点'), name: 'thesis', placeholder: L('One sentence you can defend', '一句话，你能站得住的观点'), wide: true });
      var fWords = global.UI.field({ label: L('Word target', '目标字数'), name: 'words', type: 'number', value: 800, min: 100, step: 50 });
      var fParas = global.UI.field({ label: L('Paragraphs', '段落数'), name: 'paras', type: 'number', value: 4, min: 2, max: 8, step: 1 });
      form.appendChild(fTitle);
      form.appendChild(fThesis);
      form.appendChild(global.UI.row([fWords, fParas]));
      b.appendChild(form);

      var budget = el('div', 'banner');
      b.appendChild(budget);

      var blocks = el('div', 'essayblocks');
      b.appendChild(blocks);

      var saveRow = el('div', 'hstack');
      var save = el('button', 'btn btn--primary', L('Save outline', '保存提纲'));
      save.type = 'button';
      saveRow.appendChild(save);
      saveRow.appendChild(el('div', 'spacer'));
      b.appendChild(saveRow);

      c.appendChild(b);
      frag.appendChild(c);

      var rows = [];

      function budgetFor(i, n, total) {
        /* For 2 paragraphs split 50/50; for 3+ reserve ~15% each for intro/conclusion. */
        if (n <= 1) return total;
        if (n === 2) return i === 0 ? Math.round(total * 0.5) : total - Math.round(total * 0.5);
        var body = Math.max(0, n - 2);
        var intro = Math.round(total * 0.15);
        var conclusion = Math.round(total * 0.15);
        var each = body ? Math.round((total - intro - conclusion) / body) : 0;
        if (i === 0) return intro;
        if (i === n - 1) return conclusion;
        return each;
      }

      function updateBudgets() {
        var total = Math.max(100, Number(fWords._input.value) || 800);
        var n = rows.length;
        rows.forEach(function (r, i) {
          if (r.budgetEl) r.budgetEl.textContent = '\u2248 ' + budgetFor(i, n, total) + ' ' + L('words', '字');
        });
      }

      function rebuild() {
        var prev = rows.map(function (r) {
          return { claim: r.claim.value, ev: r.ev.value, link: r.link.value };
        });
        var total = Math.max(100, Number(fWords._input.value) || 800);
        var n = Math.max(2, Math.min(8, Math.round(Number(fParas._input.value)) || 4));
        blocks.innerHTML = '';
        rows = [];
        for (var i = 0; i < n; i++) {
          var block = el('div', 'eblock');
          var head = el('div', 'eblock__head');
          var kind = i === 0 ? L('Introduction', '开头') : (i === n - 1 ? L('Conclusion', '结尾') : L('Body', '主体') + ' ' + i);
          head.appendChild(el('span', 'eblock__no', String(i + 1)));
          head.appendChild(el('span', 'eblock__kind', kind));
          var budgetEl = el('span', 'eblock__budget', '\u2248 ' + budgetFor(i, n, total) + ' ' + L('words', '字'));
          head.appendChild(budgetEl);
          block.appendChild(head);

          var savedRow = prev[i] || {};
          var claim = el('textarea', 'input eblock__claim');
          claim.rows = 2;
          claim.placeholder = L('Claim — what this paragraph proves', '分论点——这一段要证明什么');
          claim.value = savedRow.claim || '';
          block.appendChild(claim);

          var ev = el('textarea', 'input eblock__ev');
          ev.rows = 2;
          ev.placeholder = L('Evidence — quote, figure, event', '论据——引文、数据、事件');
          ev.value = savedRow.ev || '';
          block.appendChild(ev);

          var link = el('textarea', 'input eblock__link');
          link.rows = 1;
          link.placeholder = L('Link back to the thesis', '回扣中心论点');
          link.value = savedRow.link || '';
          block.appendChild(link);

          blocks.appendChild(block);
          rows.push({ claim: claim, ev: ev, link: link, budgetEl: budgetEl });
        }
        budget.className = 'banner banner--ok';
        budget.textContent = L('Every paragraph has a budget. Write to the number, not to the page.',
          '每一段都有字数预算。按数字写，不要凭感觉写。');
      }

      fWords._input.addEventListener('input', updateBudgets);
      fParas._input.addEventListener('change', rebuild);
      rebuild();

      save.addEventListener('click', function () {
        var v = global.UI.readFields(form);
        if (!String(v.title || '').trim()) {
          global.UI.toast(L('Give the essay a title', '先写一个题目'), 'warn');
          return;
        }
        var paras = rows.map(function (r, i) {
          return { claim: r.claim.value, evidence: r.ev.value, link: r.link.value, budget: budgetFor(i, rows.length, Number(v.words) || 800) };
        });
        global.Store.add('essays', {
          title: String(v.title || '').trim(),
          thesis: String(v.thesis || '').trim(),
          words: Number(v.words) || 800,
          paragraphs: paras,
          date: U.today()
        });
        global.App.refresh();
      });

      /* ---- saved outlines ---- */
      var saved = global.Store.all('essays').slice().sort(function (x, y) { return String(y.date).localeCompare(String(x.date)); });
      if (saved.length) {
        var sc = global.Views.card(L('Saved outlines', '已保存的提纲'), 'book');
        var sb = el('div', 'card__body card__body--flush');
        saved.forEach(function (e2) {
          var row = el('div', 'mkrow');
          var main = el('div', 'mkrow__main');
          main.appendChild(el('div', 'mkrow__topic', e2.title));
          var meta = el('div', 'mkrow__meta');
          meta.appendChild(el('span', 'chip chip--outline', String(e2.words) + ' ' + L('words', '字')));
          meta.appendChild(el('span', '', String((e2.paragraphs || []).length) + ' ' + L('paragraphs', '段')));
          meta.appendChild(el('span', '', U.formatDateShort(e2.date, global.Store.settings().lang)));
          main.appendChild(meta);
          if (e2.thesis) main.appendChild(el('div', 'mkrow__wrong', e2.thesis));
          row.appendChild(main);

          var del = el('button', 'iconbtn');
          del.type = 'button';
          del.setAttribute('aria-label', T('delete'));
          del.appendChild(global.UI.icon('trash', 15));
          del.addEventListener('click', function () {
            global.UI.confirm({ message: T('delete') + '?', danger: true }).then(function (okv) {
              if (!okv) return;
              global.Store.remove('essays', e2.id);
              global.App.refresh();
            });
          });
          row.appendChild(del);
          sb.appendChild(row);
        });
        sc.appendChild(sb);
        frag.appendChild(sc);
      }

      return frag;
    }
  });

})(window);


