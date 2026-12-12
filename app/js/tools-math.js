/* S-Planner — Maths tools (fx-999 class) */
(function (global) {
  'use strict';
  /* SEP(a): a separator built in JS; a comma in the GNOME skin. */
  var SEP = function (a) { return global.I18N.sep(a); };

  var Tools = global.Tools;
  var SC = global.SCICALC;
  var U = global.U;
  var T = function (k, v) { return global.I18N.t(k, v); };
  var ZH = function () { return global.I18N.getLang() === 'zh'; };
  var el = Tools.el;

  function card(title, icon) { return global.Views.card(title, icon); }

  function numInput(opts) {
    var f = global.UI.field(opts);
    return f;
  }

  /* ================================================================== */
  /* Scientific calculator                                               */
  /* ================================================================== */
  var CALC_STATE = {
    expr: '',
    result: '',
    error: '',
    shift: false,
    alpha: false,
    ans: 0,
    M: 0,
    history: [],
    dp: null,
    fraction: false,
    mode: 'normal'
  };

  var KEYPAD = [
    [
      { id: 'shift', label: 'SHIFT', cls: 'ckey--shift', action: 'shift' },
      { id: 'alpha', label: 'ALPHA', cls: 'ckey--alpha', action: 'alpha' },
      { id: 'mode', label: 'MODE', cls: 'ckey--mode', action: 'mode' },
      { id: 'ac', label: 'AC', cls: 'ckey--ac', action: 'ac' },
      { id: 'del', label: 'DEL', cls: 'ckey--del', action: 'del' },
      { id: 'sd', label: 'S\u21D4D', cls: 'ckey--fn', action: 'sd' }
    ],
    [
      { label: 'x\u00B2', shift: 'x\u00B3', alpha: 'x', ins: '\u00B2', shiftIns: '\u00B3', alphaIns: 'x' },
      { label: 'x\u02B8', shift: '\u02B8\u221Ax', ins: '^', shiftIns: '^(1/' },
      { label: '\u221A', shift: '\u221B', ins: '\u221A', shiftIns: '\u221B' },
      { label: 'log', shift: '10\u02E3', ins: 'log(', shiftIns: '10^(' },
      { label: 'ln', shift: 'e\u02E3', ins: 'ln(', shiftIns: 'exp(' },
      { label: '1/x', ins: '^(-1)' }
    ],
    [
      { label: 'sin', shift: 'sin\u207B\u00B9', ins: 'sin(', shiftIns: 'asin(' },
      { label: 'cos', shift: 'cos\u207B\u00B9', ins: 'cos(', shiftIns: 'acos(' },
      { label: 'tan', shift: 'tan\u207B\u00B9', ins: 'tan(', shiftIns: 'atan(' },
      { label: 'sinh', shift: 'sinh\u207B\u00B9', ins: 'sinh(', shiftIns: 'asinh(' },
      { label: 'cosh', ins: 'cosh(' },
      { label: 'tanh', ins: 'tanh(' }
    ],
    [
      { label: '\u03C0', shift: 'e', ins: '\u03C0', shiftIns: 'e' },
      { label: '\u222B', shift: '\u03A3', ins: '\u222B(', shiftIns: '\u03A3(' },
      { label: 'abs', ins: 'abs(' },
      { label: 'nCr', shift: 'nPr', ins: 'nCr(', shiftIns: 'nPr(' },
      { label: '!', ins: '!' },
      { label: '%', ins: '%' }
    ],
    [
      { label: '(', ins: '(' },
      { label: ')', ins: ')' },
      { label: ',', ins: ',' },
      { label: 'M+', action: 'mplus' },
      { label: 'STO', action: 'sto' },
      { label: 'RCL', action: 'rcl' }
    ],
    [
      { label: '7', cls: 'ckey--num', ins: '7' },
      { label: '8', cls: 'ckey--num', ins: '8' },
      { label: '9', cls: 'ckey--num', ins: '9' },
      { label: '\u00F7', cls: 'ckey--op', ins: '/' },
      { label: 'Ans', ins: 'Ans' },
      { label: 'M', ins: 'M' }
    ],
    [
      { label: '4', cls: 'ckey--num', ins: '4' },
      { label: '5', cls: 'ckey--num', ins: '5' },
      { label: '6', cls: 'ckey--num', ins: '6' },
      { label: '\u00D7', cls: 'ckey--op', ins: '*' },
      { label: 'gcd', ins: 'gcd(' },
      { label: 'lcm', ins: 'lcm(' }
    ],
    [
      { label: '1', cls: 'ckey--num', ins: '1' },
      { label: '2', cls: 'ckey--num', ins: '2' },
      { label: '3', cls: 'ckey--num', ins: '3' },
      { label: '\u2212', cls: 'ckey--op', ins: '-' },
      { label: 'mod', ins: 'mod(' },
      { label: 'round', ins: 'round(' }
    ],
    [
      { label: '0', cls: 'ckey--num', ins: '0' },
      { label: '.', cls: 'ckey--num', ins: '.' },
      { label: '\u00D710\u02E3', ins: '\u00D710^' },
      { label: '+', cls: 'ckey--op', ins: '+' },
      { label: '(-)', ins: '-' },
      { label: '=', cls: 'ckey--eq', action: 'eq' }
    ]
  ];

  Tools.register({
    id: 'calc', group: 'math', icon: 'calc', accent: '#3b82f6',
    title: { en: 'Scientific calculator', zh: '科学计算器' },
    desc: { en: 'fx-999 class: Σ, ∫, fractions, memory', zh: 'fx-999 级：求和、积分、分数、存储器' },
    render: function () {
      var st = CALC_STATE;
      st.mode = 'normal';
      var frag = document.createDocumentFragment();
      var wrap = el('div', 'calcwrap');

      /* ---- the calculator ---- */
      var calc = el('div', 'calc');
      var screen = el('div', 'calc__screen');
      /* A non-focusable display left keyboard events targeted at <body>, so
         global number shortcuts could navigate away mid-calculation. */
      screen.tabIndex = 0;
      screen.setAttribute('role', 'textbox');
      screen.setAttribute('aria-label', ZH() ? '计算器表达式输入' : 'Calculator expression input');
      screen.addEventListener('pointerdown', function () { screen.focus(); });
      var status = el('div', 'calc__status');
      var exprLine = el('div', 'calc__expr');
      var resultLine = el('div', 'calc__result');
      var subLine = el('div', 'calc__sub');
      screen.appendChild(status);
      screen.appendChild(exprLine);
      screen.appendChild(resultLine);
      screen.appendChild(subLine);
      calc.appendChild(screen);

      var keys = el('div', 'calc__keys');
      calc.appendChild(keys);
      wrap.appendChild(calc);

      /* ---- side panel ---- */
      var side = el('div', 'stack');
      var modeCard = card(T('calc_modes'), 'calc');
      var mb = el('div', 'card__body');
      var modeGrid = el('div', 'calctools');
      var MODES = [
        ['normal', T('calc_sci'), 'calc'],
        ['solver', T('calc_quad'), 'target'],
        ['ftable', T('calc_table'), 'chart'],
        ['basen', T('calc_base'), 'grid'],
        ['complex', T('calc_complex'), 'calc'],
        ['stats', T('stats'), 'chart'],
        ['units', T('units'), 'grid'],
        ['percent', T('calc_percent'), 'chart']
      ];
      MODES.forEach(function (m) {
        var b = el('button', 'calctool' + (st.mode === m[0] ? ' is-active' : ''));
        b.type = 'button';
        b.appendChild(el('div', 'calctool__name', m[1]));
        b.addEventListener('click', function () {
          st.mode = m[0];
          if (m[0] === 'normal') { global.App.refresh(); return; }
          var target = m[0] === 'solver' ? 'solver' : m[0] === 'ftable' ? 'ftable' : m[0] === 'basen' ? 'basen'
            : m[0] === 'complex' ? 'complex' : m[0] === 'stats' ? 'stats' : m[0] === 'units' ? 'units' : 'percent';
          global.App.go('tool', target);
        });
        modeGrid.appendChild(b);
      });
      mb.appendChild(modeGrid);
      modeCard.appendChild(mb);
      side.appendChild(modeCard);

      var histCard = card(T('calc_history'), 'clock');
      var hh = histCard.querySelector('.card__head');
      var clr = el('button', 'btn btn--sm btn--ghost', T('clear'));
      clr.type = 'button';
      clr.addEventListener('click', function () { st.history = []; render(); });
      hh.appendChild(clr);
      var hb = el('div', 'card__body card__body--flush calchist');
      histCard.appendChild(hb);
      side.appendChild(histCard);
      wrap.appendChild(side);

      /* ---- rendering ---- */
      function renderStatus() {
        status.innerHTML = '';
        function tag(txt, on) {
          var s = el('span', on ? 'on' : '', txt);
          status.appendChild(s);
        }
        if (st.shift) tag('SHIFT', true);
        if (st.alpha) tag('ALPHA', true);
        tag(SC.angleMode);
        if (st.dp !== null) tag('FIX ' + st.dp);
        tag('M:' + SC.format(st.M));
      }

      function renderKeys() {
        keys.innerHTML = '';
        KEYPAD.forEach(function (row) {
          row.forEach(function (k) {
            var b = el('button', 'ckey ' + (k.cls || 'ckey--fn'));
            b.type = 'button';
            var primary = (st.shift && k.shift) ? k.shift : (st.alpha && k.alpha) ? k.alpha : k.label;
            b.appendChild(document.createTextNode(primary));
            if (k.shift && !st.shift && !st.alpha) {
              var sm = el('small', '', k.shift);
              b.appendChild(sm);
            } else if (k.alpha && !st.shift && !st.alpha) {
              var am = el('small', '', k.alpha);
              b.appendChild(am);
            }
            if ((st.shift && k.shift) || (st.alpha && k.alpha)) b.classList.add('is-armed');
            b.addEventListener('click', function () { press(k); });
            keys.appendChild(b);
          });
        });
      }

      function render() {
        renderStatus();
        renderKeys();
        exprLine.textContent = st.expr || '';
        exprLine.scrollTop = exprLine.scrollHeight;
        if (st.error) {
          resultLine.textContent = st.error;
          resultLine.classList.add('is-error');
          subLine.textContent = '';
        } else {
          resultLine.classList.remove('is-error');
          resultLine.textContent = st.result === '' ? '0' : st.result;
          subLine.textContent = st.sub || '';
        }
        hb.innerHTML = '';
        if (!st.history.length) {
          var e = el('div');
          e.style.padding = '14px';
          e.style.color = 'var(--text-faint)';
          e.style.fontSize = '13px';
          e.textContent = T('empty');
          hb.appendChild(e);
        }
        st.history.slice(0, 40).forEach(function (h) {
          var it = el('div', 'calchist__item');
          it.appendChild(el('div', 'calchist__expr', h.expr));
          it.appendChild(el('div', 'calchist__val', h.value));
          it.addEventListener('click', function () {
            st.expr = h.expr;
            st.error = '';
            st.result = h.value;
            render();
          });
          hb.appendChild(it);
        });
      }

      /* ---- live preview ---- */
      function preview() {
        st.error = '';
        if (!st.expr.trim()) { st.result = ''; st.sub = ''; return; }
        var r = SC.tryEvaluate(st.expr, { Ans: st.ans, M: st.M });
        if (r.ok) {
          st.result = SC.format(r.value, { dp: st.dp });
          var parts = [];
          if (!st.fraction) {
            var fr = SC.toFraction(r.value);
            if (fr && fr.d !== 1 && Math.abs(fr.n / fr.d - r.value) < 1e-9) parts.push(fr.n + '/' + fr.d);
            var sf = SC.surdForm(r.value);
            var ss = sf ? SC.surdString(sf) : null;
            if (ss && ss !== String(r.value)) parts.push(ss);
          }
          st.sub = parts.join(SEP('  ·  '));
        } else {
          st.result = '';
          st.sub = '';
        }
      }

      function press(k) {
        var shifted = st.shift;
        if (k.action === 'shift') { st.shift = !st.shift; st.alpha = false; render(); return; }
        if (k.action === 'alpha') { st.alpha = !st.alpha; st.shift = false; render(); return; }
        if (k.action === 'mode') { cycleMode(); render(); return; }
        if (k.action === 'ac') { st.expr = ''; st.result = ''; st.error = ''; st.sub = ''; render(); return; }
        if (k.action === 'del') { st.expr = st.expr.slice(0, -1); preview(); render(); return; }
        if (k.action === 'sd') { toggleSD(); return; }
        if (k.action === 'eq') { evaluate(); return; }
        if (k.action === 'mplus') {
          var cur = SC.tryEvaluate(st.expr || '0', { Ans: st.ans, M: st.M });
          if (cur.ok) { st.M += cur.value; global.UI.toast('M = ' + SC.format(st.M), 'ok'); }
          st.shift = false;
          render();
          return;
        }
        if (k.action === 'sto') {
          var v = SC.tryEvaluate(st.expr || 'Ans', { Ans: st.ans, M: st.M });
          if (v.ok) { st.M = v.value; global.UI.toast('M \u2190 ' + SC.format(v.value), 'ok'); }
          st.shift = false;
          render();
          return;
        }
        if (k.action === 'rcl') { st.expr += 'M'; preview(); render(); return; }

        var alphaOn = st.alpha;
        var ins = shifted && k.shiftIns ? k.shiftIns : (alphaOn && k.alphaIns ? k.alphaIns : k.ins);
        if (ins) st.expr += ins;
        st.shift = false;
        st.alpha = false;
        preview();
        render();
      }

      function cycleMode() {
        var order = ['DEG', 'RAD', 'GRA'];
        SC.angleMode = order[(order.indexOf(SC.angleMode) + 1) % 3];
        preview();
      }

      function toggleSD() {
        if (!st.expr.trim()) {
          st.dp = st.dp === null ? 3 : st.dp === 3 ? 5 : st.dp === 5 ? 9 : null;
          render();
          return;
        }
        var r = SC.tryEvaluate(st.expr, { Ans: st.ans, M: st.M });
        if (!r.ok) return;
        /* The decimal shown after S\u21D4D is rounded to 9 places; keep the exact
           value so pressing S\u21D4D again still finds the fraction / \u03C0 / \u221A form. */
        var val = (st.sdExpr && st.expr === st.sdExpr) ? st.sdValue : r.value;
        function toDecimal() {
          st.expr = SC.format(val);
          st.sdExpr = st.expr;
          st.sdValue = val;
          st.fraction = false;
        }
        /* Whether the exact form is on screen is read from the expression itself,
           not from a flag that AC and typing leave stale. */
        var fr = SC.toFraction(val);
        if (fr && fr.d !== 1) {
          var fs = fr.n + '/' + fr.d;
          if (st.expr.replace(/\s/g, '') !== fs) {
            st.expr = fs;
            st.fraction = true;
          } else {
            toDecimal();
          }
        } else {
          var sf = SC.surdForm(val);
          var ss = sf ? SC.surdString(sf) : null;
          if (ss && st.expr.replace(/\s/g, '') === ss) {
            toDecimal();   // showing the \u03C0 / \u221A form: back to the decimal
          } else if (ss) {
            st.expr = ss;
            st.fraction = true;
          } else {
            st.fraction = false;
            global.UI.toast(T('calc_deg_conv') + ' \u2014 ' + SC.format(val), 'ok');
          }
        }
        preview();
        render();
      }

      function evaluate() {
        if (!st.expr.trim()) return;
        var r = SC.tryEvaluate(st.expr, { Ans: st.ans, M: st.M });
        if (!r.ok) {
          st.error = r.error === 'Math ERROR' ? T('calc_error') : T('calc_syntax');
          st.result = '';
          render();
          return;
        }
        st.error = '';
        var shown = SC.format(r.value, { dp: st.dp });
        st.history.unshift({ expr: st.expr, value: shown, raw: r.value });
        st.history = st.history.slice(0, 60);
        st.ans = r.value;
        st.result = shown;
        st.expr = '';
        st.sub = '';
        render();
      }

      /* keyboard support on desktop */
      if (global.__calcKeyHandler) {
        document.removeEventListener('keydown', global.__calcKeyHandler);
        global.__calcKeyHandler = null;
      }
      function onKey(e) {
        if (!document.body.contains(calc)) {
          document.removeEventListener('keydown', onKey);
          if (global.__calcKeyHandler === onKey) global.__calcKeyHandler = null;
          return;
        }
        if (e.target && /input|textarea|select/i.test(e.target.tagName)) return;
        if (e.key === 'Enter') { e.preventDefault(); evaluate(); return; }
        if (e.key === 'Backspace') { e.preventDefault(); st.expr = st.expr.slice(0, -1); preview(); render(); return; }
        if (e.key === 'Escape') { st.expr = ''; preview(); render(); return; }
        if (/^[0-9+\-*/().,%^!xX]$/.test(e.key)) {
          e.preventDefault();
          st.expr += e.key === '×' ? '*' : e.key === '÷' ? '/' : e.key;
          preview();
          render();
        }
      }
      global.__calcKeyHandler = onKey;
      document.addEventListener('keydown', onKey);

      preview();
      render();
      frag.appendChild(wrap);
      return frag;
    }
  });

  /* ================================================================== */
  /* Equation solver                                                     */
  /* ================================================================== */
  Tools.register({
    id: 'solver', group: 'math', icon: 'target', accent: '#8b5cf6',
    title: { en: 'Equation solver', zh: '方程求解' },
    desc: { en: 'Quadratic, cubic and simultaneous', zh: '二次、三次与联立方程' },
    render: function () {
      var frag = document.createDocumentFragment();
      var st = global.__solver || (global.__solver = { kind: 'quad', a: 1, b: -5, c: 6, d: 0, size: 2, A: [[2, 1], [1, -1]], B: [5, 1] });

      var c = card(T('solver'), 'target');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '14px';

      var seg = el('div', 'segmented');
      [['quad', T('calc_quad')], ['cubic', global.I18N.getLang() === 'zh' ? '三次方程' : 'Cubic'], ['simul', T('calc_simul')]].forEach(function (m) {
        var btn = el('button', null, m[1]);
        btn.type = 'button';
        if (st.kind === m[0]) btn.classList.add('is-active');
        btn.addEventListener('click', function () { st.kind = m[0]; global.App.refresh(); });
        seg.appendChild(btn);
      });
      b.appendChild(seg);

      var out = el('div', 'kv');
      var inputs = el('div', 'formgrid');

      function numField(label, key, value) {
        var f = global.UI.field({ label: label, type: 'number', step: 'any', value: value });
        f._input.addEventListener('input', function () {
          st[key] = Number(f._input.value);
          solve();
        });
        return f;
      }

      if (st.kind === 'quad' || st.kind === 'cubic') {
        /* NB: must not be called `row` — the helper function row(k,v) below is
           hoisted into this same scope and would be clobbered. */
        var coeffRow = el('div', 'frow frow--3');
        coeffRow.appendChild(numField('a', 'a', st.a));
        coeffRow.appendChild(numField('b', 'b', st.b));
        coeffRow.appendChild(numField('c', 'c', st.c));
        inputs.appendChild(coeffRow);
        if (st.kind === 'cubic') inputs.appendChild(global.UI.row([numField('d', 'd', st.d)]));
      } else {
        var sizeSeg = el('div', 'segmented');
        sizeSeg.style.maxWidth = '200px';
        [2, 3].forEach(function (n) {
          var btn = el('button', null, n + ' \u00D7 ' + n);
          btn.type = 'button';
          if (st.size === n) btn.classList.add('is-active');
          btn.addEventListener('click', function () { st.size = n; ensureMatrix(); global.App.refresh(); });
          sizeSeg.appendChild(btn);
        });
        inputs.appendChild(sizeSeg);
        ensureMatrix();
        for (var i = 0; i < st.size; i++) {
          var r = el('div', 'hstack simul-row');
          for (var j = 0; j < st.size; j++) {
            (function (ii, jj) {
              var term = el('span', 'simul-term');
              var inp = document.createElement('input');
              inp.type = 'number';
              inp.className = 'input';
              inp.step = 'any';
              inp.value = st.A[ii][jj];
              inp.addEventListener('input', function () {
                var nv = Number(inp.value);
                st.A[ii][jj] = inp.value === '' || !isFinite(nv) ? 0 : nv;
                solve();
              });
              term.appendChild(inp);
              var xl = el('span', 'simul-var', 'x' + (jj + 1) + (jj < st.size - 1 ? ' +' : ''));
              term.appendChild(xl);
              r.appendChild(term);
            })(i, j);
          }
          var rhs = el('span', 'simul-term simul-rhs');
          var eq = el('span', 'simul-var', '=');
          rhs.appendChild(eq);
          (function (ii) {
            var inp = document.createElement('input');
            inp.type = 'number';
            inp.className = 'input';
            inp.step = 'any';
            inp.value = st.B[ii];
            inp.addEventListener('input', function () {
              var nv = Number(inp.value);
              st.B[ii] = inp.value === '' || !isFinite(nv) ? 0 : nv;
              solve();
            });
            rhs.appendChild(inp);
          })(i);
          r.appendChild(rhs);
          inputs.appendChild(r);
        }
      }

      function ensureMatrix() {
        if (!st.A || st.A.length !== st.size) {
          st.A = [];
          st.B = [];
          for (var i = 0; i < st.size; i++) {
            st.A.push([]);
            for (var j = 0; j < st.size; j++) st.A[i].push(i === j ? 1 : 0);
            st.B.push(0);
          }
        }
      }

      function row(k, v) {
        var r = el('div', 'solverrow');
        r.appendChild(el('span', '', k));
        r.appendChild(el('b', '', v));
        out.appendChild(r);
      }

      function solve() {
        out.innerHTML = '';
        if (st.kind === 'quad') {
          var res = SC.solveQuadratic(st.a, st.b, st.c);
          if (res.disc !== null) row(T('calc_disc'), SC.format(res.disc, { dp: 4 }));
          if (res.type === 'none') row(T('calc_roots'), '\u2014');
          else if (res.type === 'complex') {
            var strs = SC.quadraticRootsString(res);
            row(T('calc_x1'), strs[0]);
            row(T('calc_x2'), strs[1]);
          } else if (res.type === 'linear') {
            row('x', SC.format(res.roots[0], { dp: 6 }));
          } else if (res.type === 'double') {
            row(T('calc_x1'), SC.format(res.roots[0], { dp: 6 }) + (ZH() ? ' (重根)' : ' (double)'));
          } else {
            row(T('calc_x1'), SC.format(res.roots[0], { dp: 6 }));
            row(T('calc_x2'), SC.format(res.roots[1], { dp: 6 }));
          }
          if (res.vertex) {
            row(T('calc_vertex'), '(' + SC.format(res.vertex.x, { dp: 4 }) + ', ' + SC.format(res.vertex.y, { dp: 4 }) + ')');
          }
        } else if (st.kind === 'cubic') {
          var r2 = SC.solveCubic(st.a, st.b, st.c, st.d);
          r2.roots.forEach(function (x, i) { row('x' + (i + 1), SC.format(x, { dp: 6 })); });
          (r2.complex || []).forEach(function (cx, i) {
            row(T('calc_complex') + ' ' + (i + 1), SC.cx.fmt(cx));
          });
          if (!r2.roots.length && !(r2.complex || []).length) row(T('calc_roots'), '\u2014');
        } else {
          ensureMatrix();
          var lin = SC.solveLinear(st.A, st.B);
          if (lin.singular) row(T('calc_roots'), ZH() ? '无唯一解（系数矩阵奇异）' : 'No unique solution (singular matrix)');
          else lin.solution.forEach(function (x, i) {
            row('x' + (i + 1), SC.format(x, { dp: 6 }));
          });
        }
      }

      b.appendChild(inputs);
      b.appendChild(out);
      solve();
      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ================================================================== */
  /* Function table                                                      */
  /* ================================================================== */
  Tools.register({
    id: 'ftable', group: 'math', icon: 'chart', accent: '#0f9d8f',
    title: { en: 'Function table', zh: '函数数表' },
    desc: { en: 'Generate f(x) across a range', zh: '生成 f(x) 在区间上的取值' },
    render: function () {
      var frag = document.createDocumentFragment();
      var st = global.__ftable || (global.__ftable = { expr: 'x\u00B2', start: -3, end: 3, step: 1 });

      var c = card(T('calc_table'), 'chart');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '13px';
      var hint = el('p', '', T('calc_table_hint'));
      hint.style.fontSize = '12.5px';
      hint.style.color = 'var(--text-faint)';
      b.appendChild(hint);

      var form = el('div', 'formgrid');
      var fExpr = global.UI.field({ label: 'f(x) =', value: st.expr, wide: true });
      var fStart = global.UI.field({ label: T('calc_start'), type: 'number', step: 'any', value: st.start });
      var fEnd = global.UI.field({ label: T('calc_end'), type: 'number', step: 'any', value: st.end });
      var fStep = global.UI.field({ label: T('calc_step'), type: 'number', step: 'any', value: st.step });
      form.appendChild(fExpr);
      form.appendChild(global.UI.row([fStart, fEnd, fStep], 'frow--3'));

      var out = el('div', 'ttwrap');
      form.appendChild(out);
      b.appendChild(form);

      function run() {
        st.expr = fExpr._input.value;
        var s0 = fStart._input.value.trim(), s1 = fEnd._input.value.trim(), s2 = fStep._input.value.trim();
        st.start = s0 === '' ? 0 : Number(s0);
        st.end = s1 === '' ? 0 : Number(s1);
        st.step = s2 === '' ? 1 : Number(s2);
        out.innerHTML = '';
        if (!isFinite(st.start) || !isFinite(st.end) || !isFinite(st.step) || st.step === 0) {
          out.appendChild(global.UI.empty(T('empty')));
          return;
        }
        var table = el('table', 'tt');
        table.style.minWidth = '0';
        var thead = el('thead');
        var hr = el('tr');
        hr.appendChild(el('th', '', 'x'));
        hr.appendChild(el('th', '', 'f(x)'));
        thead.appendChild(hr);
        table.appendChild(thead);
        var tbody = el('tbody');
        var count = 0;
        var span = (st.end - st.start) / st.step;
        var n = span >= -1e-9 ? Math.floor(span + 1e-9) + 1 : 0;
        if (n > 200) n = 200;
        for (var i = 0; i < n; i++) {
          var x = st.start + i * st.step;
          if (Math.abs(x) < 1e-12 * Math.max(1, Math.abs(st.step))) x = 0;
          var r = SC.tryEvaluate(st.expr, { x: x, X: x });
          var tr = el('tr');
          var td1 = el('td');
          td1.style.padding = '6px 12px';
          td1.style.fontFamily = 'var(--mono)';
          td1.textContent = SC.format(x);
          var td2 = el('td');
          td2.style.padding = '6px 12px';
          td2.style.fontFamily = 'var(--mono)';
          td2.style.fontWeight = '600';
          td2.textContent = r.ok ? SC.format(r.value) : '\u2014';
          if (!r.ok) td2.style.color = 'var(--text-faint)';
          tr.appendChild(td1); tr.appendChild(td2);
          tbody.appendChild(tr);
          count++;
        }
        table.appendChild(tbody);
        out.appendChild(table);
        if (!count) out.appendChild(global.UI.empty(T('empty')));
      }

      [fExpr, fStart, fEnd, fStep].forEach(function (f) {
        f._input.addEventListener('input', global.U.debounce(run, 220));
      });
      run();
      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ================================================================== */
  /* Base-N                                                              */
  /* ================================================================== */
  Tools.register({
    id: 'basen', group: 'math', icon: 'grid', accent: '#e8590c',
    title: { en: 'Base converter', zh: '进制转换' },
    desc: { en: 'Decimal, hex, binary, octal', zh: '十进制、十六进制、二进制、八进制' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = card(T('calc_base'), 'grid');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '12px';

      var value = 255;
      var rows = [['DEC', 10], ['HEX', 16], ['BIN', 2], ['OCT', 8]];
      var inputs = {};

      rows.forEach(function (r) {
        var f = global.UI.field({ label: r[0], value: SC.toBase(value, r[1]) });
        f._input.style.fontFamily = 'var(--mono)';
        f._input.addEventListener('input', function () {
          var raw = String(f._input.value || '').trim();
          if (!raw) {
            rows.forEach(function (r2) { if (r2[1] !== r[1]) inputs[r2[1]].value = ''; });
            bitRow.textContent = '—';
            return;
          }
          try {
            var v = SC.parseBase(raw, r[1]);
            value = v;
            rows.forEach(function (r2) {
              inputs[r2[1]].removeAttribute('aria-invalid');
              if (r2[1] !== r[1]) inputs[r2[1]].value = SC.toBase(v, r2[1]);
            });
            bitRow.textContent = bits(v);
          } catch (e) {
            f._input.setAttribute('aria-invalid', String(f._input.value !== ''));
            rows.forEach(function (other) { if (other[1] !== r[1]) inputs[other[1]].value = ''; });
            bitRow.textContent = f._input.value ? T('calc_error') : '—';
            value = null;
          }
        });
        inputs[r[1]] = f._input;
        b.appendChild(f);
      });

      var bitRow = el('div', 'banner');
      bitRow.style.fontFamily = 'var(--mono)';
      bitRow.style.letterSpacing = '.06em';
      bitRow.style.wordBreak = 'break-all';
      b.appendChild(bitRow);

      function bits(v) {
        var n = Math.trunc(Math.abs(v));
        var s = n.toString(2);
        while (s.length % 4) s = '0' + s;
        var out = '';
        for (var i = 0; i < s.length; i += 4) {
          if (i) out += ' ';
          out += s.slice(i, i + 4);
        }
        return (v < 0 ? '-' : '') + out;
      }
      bitRow.textContent = bits(value);

      var ops = el('div', 'hstack');
      [['AND', function (a, b2) { return a & b2; }], ['OR', function (a, b2) { return a | b2; }],
       ['XOR', function (a, b2) { return a ^ b2; }], ['<<', function (a, b2) { return a << b2; }],
       ['>>', function (a, b2) { return a >> b2; }]].forEach(function (op) {
        ops.appendChild(global.UI.chip(op[0], {
          kind: 'outline',
          onClick: function () {
            global.UI.dialog({
              title: op[0],
              size: 'sm',
              body: (function () {
                var fBase = global.UI.field({
                  label: ZH() ? '输入进制' : 'Base', type: 'select', value: '10',
                  options: [{ value: '10', label: 'DEC' }, { value: '16', label: 'HEX' }, { value: '2', label: 'BIN' }, { value: '8', label: 'OCT' }]
                });
                var f1 = global.UI.field({ label: 'a', value: String(value) });
                var f2 = global.UI.field({ label: 'b', value: '1' });
                var d = el('div', 'formgrid');
                d.appendChild(fBase);
                d.appendChild(global.UI.row([f1, f2]));
                return d;
              })(),
              actions: [{ label: T('cancel') }, {
                label: T('ok'), primary: true, onClick: function (body) {
                  var base = Number(body.querySelector('select').value) || 10;
                  var inps = body.querySelectorAll('input');
                  try {
                    var a = Math.trunc(SC.parseBase(inps[0].value, base));
                    var b2 = Math.trunc(SC.parseBase(inps[1].value, base));
                    value = op[1](a, b2);
                    rows.forEach(function (r) { inputs[r[1]].value = SC.toBase(value, r[1]); });
                    bitRow.textContent = bits(value);
                    return true;
                  } catch (e) {
                    global.UI.toast(T('calc_syntax'), 'error');
                    return false;
                  }
                }
              }]
            });
          }
        }));
      });
      b.appendChild(ops);

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ================================================================== */
  /* Complex numbers                                                     */
  /* ================================================================== */
  Tools.register({
    id: 'complex', group: 'math', icon: 'calc', accent: '#9c36b5',
    title: { en: 'Complex numbers', zh: '复数运算' },
    desc: { en: 'Add, multiply, modulus and argument', zh: '加减乘除、模与辐角' },
    render: function () {
      var frag = document.createDocumentFragment();
      var st = global.__cx || (global.__cx = { a: { re: 3, im: 4 }, b: { re: 1, im: -2 }, op: 'mul' });

      var c = card(T('calc_complex'), 'calc');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '14px';

      function pair(label, key) {
        var f1 = global.UI.field({ label: label + ' real', type: 'number', step: 'any', value: st[key].re });
        var f2 = global.UI.field({ label: label + ' imaginary', type: 'number', step: 'any', value: st[key].im });
        f1._input.addEventListener('input', function () { st[key].re = Number(f1._input.value); run(); });
        f2._input.addEventListener('input', function () { st[key].im = Number(f2._input.value); run(); });
        return global.UI.row([f1, f2]);
      }
      b.appendChild(pair('z\u2081', 'a'));

      var seg = el('div', 'segmented');
      seg.style.maxWidth = '340px';
      [['add', '+'], ['sub', '\u2212'], ['mul', '\u00D7'], ['div', '\u00F7']].forEach(function (o) {
        var btn = el('button', null, o[1]);
        btn.type = 'button';
        if (st.op === o[0]) btn.classList.add('is-active');
        btn.addEventListener('click', function () {
          st.op = o[0];
          Array.prototype.forEach.call(seg.children, function (x) { x.classList.remove('is-active'); });
          btn.classList.add('is-active');
          run();
        });
        seg.appendChild(btn);
      });
      b.appendChild(seg);
      b.appendChild(pair('z\u2082', 'b'));

      var out = el('div', 'kv');
      b.appendChild(out);

      function row(k, v) {
        var r = el('div', 'solverrow');
        r.appendChild(el('span', '', k));
        r.appendChild(el('b', '', v));
        out.appendChild(r);
      }

      function run() {
        out.innerHTML = '';
        var A = st.a, B = st.b;
        var res;
        if (st.op === 'add') res = SC.cx.add(A, B);
        else if (st.op === 'sub') res = SC.cx.sub(A, B);
        else if (st.op === 'mul') res = SC.cx.mul(A, B);
        else {
          try { res = SC.cx.div(A, B); }
          catch (e) { row(T('calc_error'), '\u2014'); return; }
        }
        var unitSuffix = SC.angleMode === 'RAD' ? ' rad' : SC.angleMode === 'GRA' ? ' grad' : '\u00B0';
        row('z\u2081 ' + ({ add: '+', sub: '\u2212', mul: '\u00D7', div: '\u00F7' }[st.op]) + ' z\u2082', SC.cx.fmt(res));
        row('|z\u2081|', SC.format(SC.cx.abs(A), { dp: 6 }));
        row('arg(z\u2081)', SC.format(SC.fromRad(SC.cx.arg(A)), { dp: 4 }) + unitSuffix);
        row('|z\u2082|', SC.format(SC.cx.abs(B), { dp: 6 }));
        row('arg(z\u2082)', SC.format(SC.fromRad(SC.cx.arg(B)), { dp: 4 }) + unitSuffix);
        row('conj(z\u2081)', SC.cx.fmt({ re: A.re, im: -A.im }));
      }
      run();

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ================================================================== */
  /* Statistics                                                          */
  /* ================================================================== */
  Tools.register({
    id: 'stats', group: 'math', icon: 'chart', accent: '#0b7285',
    title: { en: 'Statistics', zh: '统计计算' },
    desc: { en: 'Mean, SD, quartiles and regression', zh: '均值、标准差、四分位与回归' },
    render: function () {
      var frag = document.createDocumentFragment();
      var st = global.__stats || (global.__stats = { x: '2,4,4,4,5,5,7,9', y: '', twoVar: false });

      var c = card(T('stats'), 'chart');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '13px';

      var fX = global.UI.field({ label: 'x \u2014 comma separated', value: st.x, wide: true });
      b.appendChild(fX);

      var two = el('label', 'switchrow');
      var tx = el('div', 'switchrow__text');
      tx.appendChild(el('div', 'switchrow__title', '2-variable (regression)'));
      two.appendChild(tx);
      var sw = el('button', 'switch' + (st.twoVar ? ' is-on' : ''));
      sw.type = 'button'; sw.setAttribute('role', 'switch'); sw.setAttribute('aria-label', '2-variable regression');
      sw.setAttribute('aria-checked', st.twoVar ? 'true' : 'false');
      two.appendChild(sw);
      b.appendChild(two);

      var fY = global.UI.field({ label: 'y \u2014 comma separated', value: st.y, wide: true });
      fY.style.display = st.twoVar ? '' : 'none';
      b.appendChild(fY);

      sw.addEventListener('click', function () {
        st.twoVar = !st.twoVar;
        sw.classList.toggle('is-on', st.twoVar);
        sw.setAttribute('aria-checked', st.twoVar ? 'true' : 'false');
        fY.style.display = st.twoVar ? '' : 'none';
        run();
      });

      var out = el('div', 'kv');
      b.appendChild(out);

      function parse(s) {
        return String(s).split(/[,\s;]+/).filter(function (t) { return t.trim() !== ''; })
          .map(Number);
      }

      function row(k, v) {
        var r = el('div', 'solverrow');
        r.appendChild(el('span', '', k));
        r.appendChild(el('b', '', v));
        out.appendChild(r);
      }

      function run() {
        st.x = fX._input.value;
        st.y = fY._input.value;
        out.innerHTML = '';
        var xs = parse(st.x), ys = parse(st.y);
        if (!xs.every(Number.isFinite) || (st.twoVar && (!ys.every(Number.isFinite) || xs.length !== ys.length))) {
          out.textContent = global.I18N.getLang() === 'zh' ? '请输入有效数字，回归分析的两列须逐项配对。'
            : 'Use finite numbers and enter one y value for each x in regression.';
          return;
        }
        var r = SC.stat(xs, st.twoVar ? ys : null);
        if (!r) { out.appendChild(global.UI.empty(T('empty'))); return; }
        row('n', r.n);
        if (r.meanY !== undefined) {
          row('x\u0304', SC.format(r.meanX, { dp: 6 }));
          row('y\u0304', SC.format(r.meanY, { dp: 6 }));
          row('\u03C3x', SC.format(r.sdX, { dp: 6 }));
          row('\u03C3y', SC.format(r.sdY, { dp: 6 }));
          row('r', Number.isFinite(r.r) ? SC.format(r.r, { dp: 6 }) : '—');
          row('y = ax + b', Number.isFinite(r.b) ? 'a=' + SC.format(r.b, { dp: 6 }) + ', b=' + SC.format(r.a, { dp: 6 }) : '—');
        } else {
          row('\u03A3x', SC.format(r.sum, { dp: 6 }));
          row('\u03A3x\u00B2', SC.format(r.sumSq, { dp: 6 }));
          row('x\u0304', SC.format(r.mean, { dp: 6 }));
          row('\u03C3x', SC.format(r.sd, { dp: 6 }));
          row('sx', r.n > 1 ? SC.format(r.sampleSd, { dp: 6 }) : '—');
          row('min', SC.format(r.min));
          row('Q\u2081', SC.format(r.q1, { dp: 4 }));
          row('median', SC.format(r.median, { dp: 4 }));
          row('Q\u2083', SC.format(r.q3, { dp: 4 }));
          row('max', SC.format(r.max));
          row('range', SC.format(r.max - r.min));
        }
      }

      [fX, fY].forEach(function (f) {
        f._input.addEventListener('input', global.U.debounce(run, 250));
      });
      run();

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ================================================================== */
  /* Unit converter                                                      */
  /* ================================================================== */
  var UNITS = {
    length: { name: { en: 'Length', zh: '长度' }, base: 'm', units: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.344, yd: 0.9144, ft: 0.3048, in: 0.0254, nmi: 1852 } },
    mass: { name: { en: 'Mass', zh: '质量' }, base: 'kg', units: { kg: 1, g: 0.001, mg: 0.000001, t: 1000, lb: 0.45359237, oz: 0.028349523125, st: 6.35029318 } },
    area: { name: { en: 'Area', zh: '面积' }, base: 'm\u00B2', units: { 'm\u00B2': 1, 'km\u00B2': 1e6, 'cm\u00B2': 1e-4, ha: 10000, acre: 4046.8564224, 'ft\u00B2': 0.09290304 } },
    volume: { name: { en: 'Volume', zh: '体积' }, base: 'L', units: { L: 1, mL: 0.001, 'm\u00B3': 1000, 'cm\u00B3': 0.001, gal: 3.785411784, qt: 0.946352946, pt: 0.473176473, cup: 0.2365882365, 'fl oz': 0.0295735295625 } },
    speed: { name: { en: 'Speed', zh: '速度' }, base: 'm/s', units: { 'm/s': 1, 'km/h': 1 / 3.6, mph: 0.44704, knot: 1852 / 3600, 'ft/s': 0.3048 } },
    time: { name: { en: 'Time', zh: '时间' }, base: 's', units: { s: 1, min: 60, h: 3600, day: 86400, week: 604800 } },
    energy: { name: { en: 'Energy', zh: '能量' }, base: 'J', units: { J: 1, kJ: 1000, cal: 4.184, kcal: 4184, Wh: 3600, kWh: 3.6e6, eV: 1.602176634e-19 } },
    pressure: { name: { en: 'Pressure', zh: '压强' }, base: 'Pa', units: { Pa: 1, kPa: 1000, bar: 100000, atm: 101325, psi: 6894.757293168, mmHg: 133.322387415 } },
    data: { name: { en: 'Data', zh: '数据' }, base: 'B', units: { B: 1, KB: 1000, MB: 1e6, GB: 1e9, TB: 1e12, KiB: 1024, MiB: 1048576, GiB: 1073741824, TiB: 1099511627776, bit: 0.125 } },
    angle: { name: { en: 'Angle', zh: '角度' }, base: 'deg', units: { deg: 1, rad: 57.29577951308232, grad: 0.9, turn: 360 } }
  };

  function convertTemp(v, from, to) {
    var c;
    if (from === 'C') c = v;
    else if (from === 'F') c = (v - 32) * 5 / 9;
    else c = v - 273.15;
    if (to === 'C') return c;
    if (to === 'F') return c * 9 / 5 + 32;
    return c + 273.15;
  }

  Tools.register({
    id: 'units', group: 'math', icon: 'grid', accent: '#2b8a3e',
    title: { en: 'Unit converter', zh: '单位换算' },
    desc: { en: 'Length, mass, energy, data and more', zh: '长度、质量、能量、数据等' },
    render: function () {
      var frag = document.createDocumentFragment();
      var st = global.__units || (global.__units = { cat: 'length', from: 'm', to: 'km', value: 1 });

      var c = card(T('units'), 'grid');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '13px';

      var catSel = document.createElement('select');
      catSel.className = 'input';
      Object.keys(UNITS).forEach(function (k) {
        var o = new Option(Tools.label(UNITS[k].name), k);
        if (st.cat === k) o.selected = true;
        catSel.appendChild(o);
      });
      var tempOpt = new Option(global.I18N.getLang() === 'zh' ? '温度' : 'Temperature', 'temp');
      if (st.cat === 'temp') tempOpt.selected = true;
      catSel.appendChild(tempOpt);
      catSel.addEventListener('change', function () {
        st.cat = catSel.value;
        var keys = st.cat === 'temp' ? ['C', 'F', 'K'] : Object.keys(UNITS[st.cat].units);
        st.from = keys[0];
        st.to = keys[1] || keys[0];
        global.App.refresh();
      });
      b.appendChild(catSel);

      var keys = st.cat === 'temp' ? ['C', 'F', 'K'] : Object.keys(UNITS[st.cat].units);
      var row = el('div', 'frow frow--3');
      var vField = global.UI.field({ label: 'Value', type: 'number', step: 'any', value: st.value });
      var fSel = global.UI.field({ label: 'From', type: 'select', value: st.from, options: keys.map(function (k) { return { value: k, label: k }; }) });
      var tSel = global.UI.field({ label: 'To', type: 'select', value: st.to, options: keys.map(function (k) { return { value: k, label: k }; }) });
      row.appendChild(vField); row.appendChild(fSel); row.appendChild(tSel);
      b.appendChild(row);

      var out = el('div', 'tile tile--accent');
      var ov = el('div', 'tile__value');
      out.appendChild(el('div', 'tile__label', T('calc_result')));
      out.appendChild(ov);
      b.appendChild(out);

      var all = el('div', 'kv');
      b.appendChild(all);

      function run() {
        st.value = Number(vField._input.value) || 0;
        st.from = fSel._input.value;
        st.to = tSel._input.value;
        var res;
        if (st.cat === 'temp') res = convertTemp(st.value, st.from, st.to);
        else res = st.value * UNITS[st.cat].units[st.from] / UNITS[st.cat].units[st.to];
        ov.innerHTML = '';
        ov.appendChild(document.createTextNode(SC.format(res, { dp: 6 })));
        ov.appendChild(el('small', '', st.to));

        all.innerHTML = '';
        keys.forEach(function (k) {
          var v = st.cat === 'temp' ? convertTemp(st.value, st.from, k)
            : st.value * UNITS[st.cat].units[st.from] / UNITS[st.cat].units[k];
          var r = el('div', 'solverrow');
          r.appendChild(el('span', '', k));
          r.appendChild(el('b', '', SC.format(v, { dp: 6 })));
          all.appendChild(r);
        });
      }
      [vField._input, fSel._input, tSel._input].forEach(function (i) {
        i.addEventListener('input', run);
        i.addEventListener('change', run);
      });
      run();

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ================================================================== */
  /* Percent & ratio                                                     */
  /* ================================================================== */
  Tools.register({
    id: 'percent', group: 'math', icon: 'chart', accent: '#d98324',
    title: { en: 'Percent & ratio', zh: '百分比与比例' },
    desc: { en: 'Percentage change, ratio and proportion', zh: '百分比变化、比例与配比' },
    render: function () {
      var frag = document.createDocumentFragment();
      var wrap = el('div', 'stack');

      /* percent change */
      var c1 = card(T('calc_percent'), 'chart');
      var b1 = el('div', 'card__body');
      b1.style.display = 'flex';
      b1.style.flexDirection = 'column';
      b1.style.gap = '12px';
      var r1 = el('div', 'frow frow--3');
      var fA = global.UI.field({ label: 'From', type: 'number', step: 'any', value: 80 });
      var fB = global.UI.field({ label: 'To', type: 'number', step: 'any', value: 92 });
      var fP = global.UI.field({ label: 'Percent (%)', type: 'number', step: 'any', value: 15 });
      r1.appendChild(fA); r1.appendChild(fB); r1.appendChild(fP);
      b1.appendChild(r1);
      var o1 = el('div', 'kv');
      b1.appendChild(o1);

      function runPct() {
        o1.innerHTML = '';
        var a = Number(fA._input.value), b2 = Number(fB._input.value), p = Number(fP._input.value);
        function row(k, v) {
          var r = el('div', 'solverrow');
          r.appendChild(el('span', '', k));
          r.appendChild(el('b', '', v));
          o1.appendChild(r);
        }
        row('Change', a ? SC.format((b2 - a) / Math.abs(a) * 100, { dp: 4 }) + '%' : '\u2014');
        row('b is % of a', a ? SC.format(b2 / a * 100, { dp: 4 }) + '%' : '\u2014');
        row('a + p%', SC.format(a * (1 + p / 100), { dp: 6 }));
        row('a \u2212 p%', SC.format(a * (1 - p / 100), { dp: 6 }));
        row('a is p% of', p ? SC.format(a / (p / 100), { dp: 6 }) : '\u2014');
      }
      [fA, fB, fP].forEach(function (f) { f._input.addEventListener('input', runPct); });
      runPct();
      c1.appendChild(b1);
      wrap.appendChild(c1);

      /* ratio / proportion */
      var c2 = card(global.I18N.getLang() === 'zh' ? '比例求解' : 'Proportion solver', 'grid');
      var b2 = el('div', 'card__body');
      b2.style.display = 'flex';
      b2.style.flexDirection = 'column';
      b2.style.gap = '12px';
      var hint = el('p', '', global.I18N.getLang() === 'zh' ? 'a : b = c : x — 求未知量' : 'a : b = c : x — solve for the unknown');
      hint.style.fontSize = '12.5px';
      hint.style.color = 'var(--text-faint)';
      b2.appendChild(hint);
      var r2 = el('div', 'frow frow--3');
      var f1 = global.UI.field({ label: 'a', type: 'number', step: 'any', value: 3 });
      var f2 = global.UI.field({ label: 'b', type: 'number', step: 'any', value: 4 });
      var f3 = global.UI.field({ label: 'c', type: 'number', step: 'any', value: 9 });
      r2.appendChild(f1); r2.appendChild(f2); r2.appendChild(f3);
      b2.appendChild(r2);
      var o2 = el('div', 'tile tile--accent');
      var ov2 = el('div', 'tile__value');
      o2.appendChild(el('div', 'tile__label', 'x'));
      o2.appendChild(ov2);
      b2.appendChild(o2);

      function runRatio() {
        var a = Number(f1._input.value), b3 = Number(f2._input.value), c = Number(f3._input.value);
        if (!a) { ov2.textContent = '\u2014'; return; }
        var x = c * b3 / a;
        ov2.innerHTML = '';
        ov2.appendChild(document.createTextNode(SC.format(x, { dp: 6 })));
        var fr = SC.toFraction(x);
        if (fr && fr.d !== 1) ov2.appendChild(el('small', '', fr.n + '/' + fr.d));
      }
      [f1, f2, f3].forEach(function (f) { f._input.addEventListener('input', runRatio); });
      runRatio();
      c2.appendChild(b2);
      wrap.appendChild(c2);

      frag.appendChild(wrap);
      return frag;
    }
  });

  global.__mathToolsLoaded = true;
})(window);
