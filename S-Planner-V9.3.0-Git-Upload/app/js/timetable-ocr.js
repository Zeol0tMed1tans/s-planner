/* S-Planner — on-device OCR for photographed and scanned timetables.
 * The worker, WebAssembly engine and Chinese/English models are bundled with
 * the app. No image or recognised text is sent to an OCR service.
 * OCR always produces review candidates, never writes directly to the Store. */
(function (global) {
  'use strict';
  var enginePromise = null;

  function loadEngine(progress) {
    if (enginePromise) return enginePromise;
    enginePromise = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = 'js/vendor/tesseract/tesseract.min.js';
      s.onload = function () { resolve(global.Tesseract); };
      s.onerror = function () { reject(new Error('The offline recognition engine could not load.')); };
      document.head.appendChild(s);
    }).then(function (Tesseract) {
      var base = new URL('js/vendor/tesseract/', document.baseURI).href;
      return Tesseract.createWorker('chi_sim+eng', 1, {
        workerPath: base + 'worker.min.js',
        /* A directory, not a file: tesseract.js then picks the SIMD or the
           baseline LSTM core for this device (older iOS has no WASM SIMD). */
        corePath: base.replace(/\/$/, ''),
        langPath: base + 'lang',
        workerBlobURL: false,
        cacheMethod: 'none',
        gzip: true,
        logger: function (m) { if (progress) progress(m); }
      });
    }).catch(function (e) { enginePromise = null; throw e; });
    return enginePromise;
  }

  function canvasOf(width, height) {
    var c = document.createElement('canvas'); c.width = width; c.height = height; return c;
  }

  function imageFromFile(file) {
    if (global.createImageBitmap) {
      return createImageBitmap(file, { imageOrientation: 'from-image' }).catch(function () { return createImageBitmap(file); });
    }
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file), image = new Image();
      image.onload = function () { URL.revokeObjectURL(url); resolve(image); };
      image.onerror = function () { URL.revokeObjectURL(url); reject(new Error('This image could not be opened.')); };
      image.src = url;
    });
  }

  /* WebAssembly fast path (js/core-wasm.js). Returns null when the module is
     not loaded, so every caller falls back to the JavaScript loops below. */
  function fast(op, img, a, b) {
    var core = global.SPCore;
    if (!core || !core.ready) return null;
    try {
      if (op === 'prepare') return core.prepare(img) != null;
      if (op === 'deskew') return core.deskew(img);
      var pairs = op === 'hrules' ? core.hrules(img) : core.vrules(img, a, b);
      var out = [];
      for (var k = 0; k < pairs.length; k += 2) out.push({ pos: (pairs[k] + pairs[k + 1]) / 2, start: pairs[k], end: pairs[k + 1] });
      return out;
    } catch (e) {
      core.ready = false;
      return op === 'prepare' ? false : null;
    }
  }

  /* Pixel loops of prepare(), on raw RGBA. build-tools/rust/sp-core/src/lib.rs
     is a bit-identical port; keep the two in step. */
  function preparePixels(d, w, h) {
    var n = w * h;
    var gray = new Float32Array(n), mean = 0, darkBg = 0, i, p;
    for (i = 0, p = 0; p < n; p++, i += 4) {
      var g = d[i] * .299 + d[i + 1] * .587 + d[i + 2] * .114;
      gray[p] = g; mean += g;
      if (g < 110) darkBg++;
    }
    mean /= Math.max(1, n);
    /* Auto-invert dark-mode timetable screenshots (dark UI surface with light text) */
    if (mean < 115 && darkBg / Math.max(1, n) > 0.58) {
      for (p = 0; p < n; p++) gray[p] = 255 - gray[p];
    }
    /* O(N) 2D integral image for local background estimation (eliminates shadows & colored cell tints) */
    var iw = w + 1, integ = new Float64Array(iw * (h + 1));
    for (var y = 0; y < h; y++) {
      var rowSum = 0, rowOff = (y + 1) * iw, prevOff = y * iw, gOff = y * w;
      for (var x = 0; x < w; x++) {
        rowSum += gray[gOff + x];
        integ[rowOff + x + 1] = integ[prevOff + x + 1] + rowSum;
      }
    }
    var rad = Math.max(18, Math.min(44, Math.round(Math.min(w, h) * 0.026)));
    var norm = new Float32Array(n);
    for (var yy = 0; yy < h; yy++) {
      var y0 = Math.max(0, yy - rad), y1 = Math.min(h, yy + rad + 1);
      var off0 = y0 * iw, off1 = y1 * iw, dy = y1 - y0, gRow = yy * w;
      for (var xx = 0; xx < w; xx++) {
        var x0 = Math.max(0, xx - rad), x1 = Math.min(w, xx + rad + 1);
        var localMean = (integ[off1 + x1] - integ[off0 + x1] - integ[off1 + x0] + integ[off0 + x0]) / ((x1 - x0) * dy);
        /* Gentle white-paper lift + stroke contrast boost preserving anti-aliased Chinese strokes */
        var val = (gray[gRow + xx] / Math.max(28, localMean)) * 246;
        val = val >= 232 ? 255 : Math.max(0, Math.min(255, (val - 188) * 1.48 + 205));
        norm[gRow + xx] = val;
      }
    }
    /* Gentle 3x3 unsharp mask to sharpen slightly soft phone photos without creating noise specks */
    for (var sy = 0; sy < h; sy++) {
      var row = sy * w, up = Math.max(0, sy - 1) * w, dn = Math.min(h - 1, sy + 1) * w;
      for (var sx = 0; sx < w; sx++) {
        var idx = row + sx, v0 = norm[idx];
        var v = v0;
        if (v0 < 248 && sx > 0 && sx < w - 1) {
          var blur = (norm[up + sx] + norm[dn + sx] + norm[idx - 1] + norm[idx + 1] + v0 * 4) * 0.125;
          v = Math.max(0, Math.min(255, v0 + (v0 - blur) * 0.55));
        }
        var o = idx * 4;
        d[o] = d[o + 1] = d[o + 2] = v;
      }
    }
  }

  function deskewAngle(src, sw, sh) {
    var darkPts = [];
    for (var y = Math.floor(sh * .06); y < sh * .94; y += 2) {
      for (var x = Math.floor(sw * .06); x < sw * .94; x += 2) {
        if (src[(y * sw + x) * 4] < 165) darkPts.push(x - sw * .5, y - sh * .5);
      }
    }
    if (darkPts.length < 160) return 0;
    var bins = new Int32Array(sh + 8);
    function scoreAngle(deg) {
      bins.fill(0);
      var r = deg * Math.PI / 180, s = Math.sin(r), co = Math.cos(r), half = sh * .5;
      for (var i = 0; i < darkPts.length; i += 2) {
        var ry = Math.round(darkPts[i] * s + darkPts[i + 1] * co + half);
        if (ry >= 0 && ry < sh) bins[ry]++;
      }
      var sum2 = 0;
      for (var j = 0; j < sh; j++) { var v = bins[j]; sum2 += v * v; }
      return sum2;
    }
    var zeroScore = scoreAngle(0), bestDeg = 0, bestScore = zeroScore;
    for (var d = -4.5; d <= 4.501; d += 0.75) {
      var sc = scoreAngle(d);
      if (sc > bestScore) { bestScore = sc; bestDeg = d; }
    }
    for (var f = bestDeg - 0.5; f <= bestDeg + 0.501; f += 0.25) {
      var sf = scoreAngle(f);
      if (sf > bestScore) { bestScore = sf; bestDeg = f; }
    }
    return (Math.abs(bestDeg) >= 0.45 && bestScore > zeroScore * 1.06) ? bestDeg : 0;
  }


  /* V9.0 Horizon OCR Pipeline:
     1. Smart upscaling + auto dark-mode inversion (dark screenshots -> crisp black-on-white).
     2. O(N) 2D integral-image local illumination normalization (erases phone shadows,
        glare gradients, and pastel colored timetable cells cleanly!).
     3. Gentle 3x3 unsharp-mask glyph sharpening for crisp CJK/Latin strokes.
     4. Fine auto-deskew (-4.5deg..+4.5deg) to straighten tilted camera photos before grid detection. */
  function estimateDeskewAngle(c) {
    var sw = Math.min(360, c.width), scale = sw / Math.max(1, c.width);
    var sh = Math.max(32, Math.round(c.height * scale));
    var tmp = canvasOf(sw, sh), tctx = tmp.getContext('2d', { willReadFrequently: true });
    tctx.fillStyle = '#fff'; tctx.fillRect(0, 0, sw, sh);
    tctx.drawImage(c, 0, 0, sw, sh);
    var img = tctx.getImageData(0, 0, sw, sh);
    var deg = fast('deskew', img);
    return deg == null ? deskewAngle(img.data, sw, sh) : deg;
  }

  function deskew(source) {
    var deg = estimateDeskewAngle(source);
    if (!deg) return source;
    var c = canvasOf(source.width, source.height), ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.translate(c.width / 2, c.height / 2);
    ctx.rotate(deg * Math.PI / 180);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source, -source.width / 2, -source.height / 2);
    c.__deskewDeg = deg;
    return c;
  }

  function prepare(source) {
    var sw = source.width || source.naturalWidth, sh = source.height || source.naturalHeight;
    if (!sw || !sh) throw new Error('The image is empty.');
    var scale = Math.min(2400 / Math.max(sw, sh), Math.sqrt(5000000 / (sw * sh)), 2200 / Math.min(sw, sh));
    scale = Math.max(0.25, Math.min(scale, 2.5));
    var w = Math.round(sw * scale), h = Math.round(sh * scale);
    var c = canvasOf(w, h);
    var ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(source, 0, 0, w, h);
    var image = ctx.getImageData(0, 0, w, h);
    if (!fast('prepare', image)) preparePixels(image.data, w, h);
    ctx.putImageData(image, 0, 0);
    if (source.close) source.close();
    return deskew(c);
  }

  function rotate(source, degrees) {
    if (!degrees) return source;
    var sideways = degrees % 180 !== 0;
    var c = canvasOf(sideways ? source.height : source.width, sideways ? source.width : source.height);
    var ctx = c.getContext('2d'); ctx.translate(c.width / 2, c.height / 2); ctx.rotate(degrees * Math.PI / 180);
    ctx.drawImage(source, -source.width / 2, -source.height / 2); return c;
  }

  /* Detect actual printed horizontal rules with exact thickness spans so rule erasure
     never clips neighbouring Chinese glyph strokes. */
  function horizontalRules(c) {
    var ctx = c.getContext('2d'), w = c.width, h = c.height;
    var img = ctx.getImageData(0, 0, w, h), data = img.data, spans = fast('hrules', img), active = null;
    if (!spans) { spans = [];
    for (var y = 0; y < h; y++) {
      var dark = 0;
      for (var x = Math.floor(w * .08); x < w * .95; x += 2) {
        if (data[(y * w + x) * 4] < 185) dark++;
      }
      var isRule = dark / Math.ceil(w * .87 / 2) > .60;
      if (isRule && active == null) active = y;
      if (!isRule && active != null) { spans.push({ pos: (active + y - 1) / 2, start: active, end: y - 1 }); active = null; }
    }
    if (active != null) spans.push({ pos: (active + h - 1) / 2, start: active, end: h - 1 });
    }
    var filtered = spans.filter(function (s, i, all) { return !i || s.pos - all[i - 1].pos > 3; });
    var found = filtered.map(function (s) { return s.pos; });
    found.spans = filtered;
    return found;
  }

  function verticalRules(c, hLines) {
    var ctx = c.getContext('2d'), w = c.width, h = c.height;
    var img = ctx.getImageData(0, 0, w, h), data = img.data, spans = null, active = null;
    /* With fewer than two horizontal rules there is no table band to scan:
       a single rule would make the band one row tall, lying on the rule itself. */
    var banded = hLines && hLines.length >= 2 && hLines[hLines.length - 1] - hLines[0] >= 20;
    var top = banded ? Math.max(0, Math.floor(hLines[0])) : Math.floor(h * .08);
    var bottom = banded ? Math.min(h, Math.ceil(hLines[hLines.length - 1])) : Math.floor(h * .95);
    spans = fast('vrules', img, top, bottom);
    if (!spans) { spans = [];
    for (var x = 0; x < w; x++) {
      var dark = 0, total = 0;
      for (var y = top; y < bottom; y += 2) { total++; if (data[(y * w + x) * 4] < 192) dark++; }
      var isRule = total && dark / total > .46;
      if (isRule && active == null) active = x;
      if (!isRule && active != null) { spans.push({ pos: (active + x - 1) / 2, start: active, end: x - 1 }); active = null; }
    }
    if (active != null) spans.push({ pos: (active + w - 1) / 2, start: active, end: w - 1 });
    }
    var filtered = spans.filter(function (s, i, all) { return !i || s.pos - all[i - 1].pos > 3; });
    var found = filtered.map(function (s) { return s.pos; });
    found.spans = filtered;
    return found;
  }

  function withoutPrintedRules(c, hLines, vLines) {
    var clean = canvasOf(c.width, c.height), ctx = clean.getContext('2d');
    ctx.drawImage(c, 0, 0); ctx.fillStyle = '#fff';
    /* Erase only exact measured rule thickness (+1px margin) instead of 7px chunks,
       so Chinese strokes near grid lines stay intact! */
    var hSpans = hLines && hLines.spans ? hLines.spans : (hLines || []).map(function (y) { return { start: Math.floor(y) - 1, end: Math.ceil(y) + 1 }; });
    var vSpans = vLines && vLines.spans ? vLines.spans : (vLines || []).map(function (x) { return { start: Math.floor(x) - 1, end: Math.ceil(x) + 1 }; });
    hSpans.forEach(function (sp) {
      var top = Math.max(0, sp.start - 1), thick = Math.min(7, Math.max(2, sp.end - sp.start + 3));
      ctx.fillRect(0, top, clean.width, thick);
    });
    vSpans.forEach(function (sp) {
      var left = Math.max(0, sp.start - 1), thick = Math.min(7, Math.max(2, sp.end - sp.start + 3));
      ctx.fillRect(left, 0, thick, clean.height);
    });
    return clean;
  }

  function repairOcrToken(s) {
    var t = String(s || '').replace(/[|｜]/g, ' ').trim();
    /* Repair OCR digit confusions inside time tokens like O8:30, 8;15, 1O.05-10.50 */
    if (/^[0-9OoIl]{1,2}[:：;.,][0-9OoIl]{2}(?:\s*[-–—~至]\s*[0-9OoIl]{1,2}[:：;.,][0-9OoIl]{2})?$/.test(t)) {
      t = t.replace(/[Oo]/g, '0').replace(/[Il]/g, '1').replace(/[：;]/g, ':');
    }
    return t;
  }

  function itemsFromTsv(tsv, width, height, vLines) {
    var lines = String(tsv || '').split(/\r?\n/), words = [];
    lines.slice(1).forEach(function (line) {
      var p = line.split('\t'); if (p.length < 12 || p[0] !== '5') return;
      var text = repairOcrToken(p.slice(11).join('\t').trim()), confidence = Number(p[10]);
      if (!text || !isFinite(confidence) || confidence < 0) return;
      var left = Number(p[6]), top = Number(p[7]), w = Number(p[8]), h = Number(p[9]);
      words.push({ s: text, x: left, y: top + h * .78, w: w, h: h, confidence: confidence, line: p.slice(1, 5).join('/') });
    });
    var groups = {};
    words.forEach(function (word) { (groups[word.line] || (groups[word.line] = [])).push(word); });
    var items = [], rules = vLines || [];
    Object.keys(groups).forEach(function (key) {
      var sorted = groups[key].sort(function (a, b) { return a.x - b.x; }), segments = [], current = [], previous = null;
      sorted.forEach(function (word) {
        var crossedRule = previous && rules.some(function (x) { return x > previous.x + previous.w - 2 && x < word.x + 2; });
        var farApart = previous && word.x - previous.x - previous.w > Math.max(word.h * 1.5, 34);
        if (previous && (crossedRule || farApart)) { segments.push(current); current = []; }
        current.push(word); previous = word;
      });
      if (current.length) segments.push(current);
      segments.forEach(function (segment) {
        if (!segment.length) return;
        var left = Math.min.apply(null, segment.map(function (i) { return i.x; }));
        var right = Math.max.apply(null, segment.map(function (i) { return i.x + i.w; }));
        var confidence = segment.reduce(function (n, i) { return n + i.confidence; }, 0) / segment.length;
        items.push({
          s: segment.map(function (i) { return i.s; }).join(' ').replace(/\s+/g, ' ').trim(),
          x: left, y: segment.reduce(function (n, i) { return n + i.y; }, 0) / segment.length,
          w: right - left, h: Math.max.apply(null, segment.map(function (i) { return i.h; })),
          confidence: confidence, line: key
        });
      });
    });
    items.sort(function (a, b) { return a.y - b.y || a.x - b.x; });
    return { width: width, height: height, items: items.filter(function (i) { return i.s; }), ocr: true };
  }

  function recoverAlternatingWeeks(rows) {
    /* The school's blue circular 单/双 stamps are frequently read as 图/围/固/国/早/甲
       and 园/四/又/欢. Only apply these OCR-specific substitutions inside a genuine
       two-course cell, and leave every recovered week explicitly reviewable. */
    function marker(row) {
      var source = row.source || '';
      if (/\(\s*#\s*\)/.test(source)) return 'A';
      if (/\(\s*&\s*\)/.test(source)) return 'B';
      if (/(?:^|\s)(?:园|四|又|欢)(?:\s*[)\]])?(?=\s|$)/.test(source)) return 'B';
      if (/(?:^|\s)(?:围|图|固|国|早|甲)(?:\s*[)\]])?(?=\s|$)/.test(source)) return 'A';
      return '';
    }
    function cleanMarker(value) {
      return String(value || '').replace(/(?:\s|^)(?:园|四|又|欢|围|图|固|国|早|甲)(?:\s*[)\]])?\s*$/, '').trim();
    }
    rows.forEach(function (row, index) {
      if (index >= rows.length) return;
      var pair = rows.filter(function (r) { return r.day === row.day && r.periodIndex === row.periodIndex; });
      if (pair.length !== 2 || pair[0] !== row) return;
      var first = pair[0].week !== 'all' ? pair[0].week : marker(pair[0]);
      var second = pair[1].week !== 'all' ? pair[1].week : marker(pair[1]);
      if (!first && !second) return;
      if (!first) first = second === 'A' ? 'B' : 'A';
      if (!second) second = first === 'A' ? 'B' : 'A';
      if (first === second) return;
      pair[0].week = first; pair[1].week = second;
      pair.forEach(function (r) {
        r.subject = cleanMarker(r.subject); r.subjectEn = cleanMarker(r.subjectEn);
        r.note = (r.note ? r.note + ' · ' : '') + 'A/B week recovered from the paired cell; compare with the original.';
      });
    });
  }

  function confidenceFor(rows, page) {
    recoverAlternatingWeeks(rows);
    // Repeated bilingual lessons provide a second reading of a damaged translation.
    var labels = new Map();
    rows.forEach(function (row) {
      if (row.week === 'all' && row.subjectEn && row.subjectEn !== row.teacher) {
        var votes = labels.get(row.subject) || new Map();
        votes.set(row.subjectEn, (votes.get(row.subjectEn) || 0) + 1);
        labels.set(row.subject, votes);
      }
    });
    rows.forEach(function (row) {
      var votes = labels.get(row.subject);
      if (!votes) return;
      var ordered = Array.from(votes).sort(function (a, b) { return b[1] - a[1]; });
      if (ordered.length > 1 && ordered[0][1] === ordered[1][1]) return;
      if (!row.subjectEn || row.source.includes(ordered[0][0]) || row.week !== 'all') {
        if (row.teacher && row.teacher.startsWith(ordered[0][0])) {
          var peer = rows.find(function (other) {
            return other.subject === row.subject && other.teacher && !other.teacher.includes(ordered[0][0]) &&
              /[\u4e00-\u9fff]{2,}|[A-Za-z]{3,}/.test(other.teacher);
          });
          row.teacher = peer ? peer.teacher : '';
        }
        row.subjectEn = ordered[0][0];
      }
    });
    var low = [];
    page.items.forEach(function (i) { if (i.confidence < 72) low.push(i.s); });
    rows.forEach(function (r) {
      r.parseMethod = 'ocr-layout'; r.confidence = page.confidence;
      r.reviewRequired = true; r.confirmed = false;
      var relevant = low.filter(function (text) { return (r.source || '').indexOf(text) >= 0; });
      if (relevant.length) r.note = (r.note ? r.note + ' · ' : '') + 'Low-confidence text: ' + relevant.slice(0, 6).join(' ');
    });
    return rows;
  }

  async function runPass(worker, readingCanvas, canvas, hLines, vLines, psm) {
    await worker.setParameters({ tessedit_pageseg_mode: String(psm), preserve_interword_spaces: '1' });
    var out = await worker.recognize(readingCanvas, { rotateAuto: false, rotateRadians: 0 }, {
      text: true, tsv: true, blocks: false, hocr: false, box: false, unlv: false,
      osd: false, pdf: false, imageColor: false, imageGrey: false, imageBinary: false,
      debug: false, layoutBlocks: false
    });
    var page = itemsFromTsv(out.data.tsv, canvas.width, canvas.height, vLines);
    page.hLines = hLines; page.vLines = vLines; page.confidence = out.data.confidence || 0;
    page.text = out.data.text || ''; page.preview = canvas; page.readingPreview = readingCanvas;
    page.psm = psm;
    page.rows = confidenceFor(global.TimetableParse.parsePages([page]), page);
    return page;
  }

  async function readColumns(worker, page, canvas) {
    var bounds = page.vLines, rules = page.hLines;
    if (bounds.length < 6 || bounds.length > 9 || rules.length < 4) return page;
    // Keep the detected header and period labels. Read one printed column at
    // a time so the recognizer cannot join names across neighboring cells.
    var start = bounds.length - 6;
    var top = Math.floor(rules[1]);
    var columnsMatch = bounds.slice(start, -1).every(function (x, day) {
      return page.items.some(function (word) {
        return word.y < top && word.x >= x && word.x < bounds[start + day + 1] &&
          global.TimetableParse.dayOf(word.s) === day;
      });
    });
    if (!columnsMatch) return page;
    var cols = [];
    for (var j = start; j < bounds.length - 1; j++) {
      var x = Math.ceil(bounds[j]) + 2, w = Math.floor(bounds[j + 1]) - x - 1;
      if (w < 40) return page;
      var crop = canvasOf(w, canvas.height - top);
      crop.getContext('2d').drawImage(canvas, -x, -top);
      var out = await worker.recognize(crop, {}, { tsv: true, text: true });
      var words = itemsFromTsv(out.data.tsv, w, crop.height, []).items;
      words.forEach(function (word) { word.x += x; word.y += top; cols.push(word); });
    }
    var candidate = Object.assign({}, page, { items: page.items.filter(function (item) {
      return item.y < top || item.x < bounds[start];
    }).concat(cols) });
    candidate.rows = confidenceFor(global.TimetableParse.parsePages([candidate]), candidate);
    function slot(row) { return row.day + ':' + row.periodIndex; }
    var counts = new Map();
    candidate.rows.forEach(function (row) { counts.set(slot(row), (counts.get(slot(row)) || 0) + 1); });
    return page.rows.every(function (row) {
      var key = slot(row), remaining = counts.get(key) || 0;
      counts.set(key, remaining - 1);
      return remaining > 0;
    }) ? candidate : page;
  }

  function passQuality(page) {
    var days = {};
    page.items.forEach(function (i) { var d = global.TimetableParse.dayOf(i.s); if (d >= 0) days[d] = true; });
    return page.rows.length * 24 + page.confidence + Object.keys(days).length * 70;
  }

  async function recogniseCanvas(canvas, progress, probe) {
    if (idleTimer) { clearTimeout(idleTimer); idleTimer = null; }
    try {
      var worker = await loadEngine(progress);
      var hLines = horizontalRules(canvas), vLines = verticalRules(canvas, hLines);
      var readingCanvas = withoutPrintedRules(canvas, hLines, vLines);
      var page = await runPass(worker, readingCanvas, canvas, hLines, vLines, 11);
      /* Adaptive PSM 6 fallback when dense/shaded timetables yield low confidence or sparse cells */
      var expectedMin = hLines.length >= 4 && vLines.length >= 4 ? Math.max(4, Math.floor((hLines.length - 1) * 1.5)) : 4;
      if (!probe && (page.confidence < 66 || page.rows.length < expectedMin)) {
        if (progress) progress({ status: 'refining dense table layout', progress: 0.78 });
        var alt = await runPass(worker, readingCanvas, canvas, hLines, vLines, 6);
        if (passQuality(alt) > passQuality(page)) page = alt;
      }
      if (!probe && page.rows.length && page.vLines.length >= 6) {
        await worker.setParameters({ tessedit_pageseg_mode: '6' });
        page = await readColumns(worker, page, readingCanvas);
      }
      return page;
    } finally {
      releaseLater();
    }
  }

  function orientationQuality(page) {
    var days = {}, times = 0;
    page.items.forEach(function (i) {
      var day = global.TimetableParse.dayOf(i.s);
      if (day >= 0) days[day] = true;
      if (/^\d{1,2}[:.]\d{2}/.test(i.s)) times++;
    });
    var dayCount = Object.keys(days).length;
    /* The weekday header, time column and printed rules are structural anchors.
       A sideways page can produce more nonsense "cells" than an upright one;
       row count therefore must never decide which way up the document is. */
    page.dayCount = dayCount; page.timeCount = times;
    page.orientationScore = dayCount * 150 + times * 100 + Math.min(page.hLines.length, 50) * 8 + page.confidence + Math.min(page.rows.length, 50);
    page.orientationReliable = dayCount >= 3 && times >= 2 && page.hLines.length >= 3;
    return page.orientationScore;
  }

  /* Which way do the text lines run? Printed text makes the row profile of
     dark pixels alternate sharply (line, gap, line), while the column profile
     stays smooth; on a sideways page it is the other way round. Comparing the
     two profiles' contrast costs one pass over a ~360 px thumbnail and orders
     the rotations so the right one is usually tried first. It only orders the
     search: every orientation is still reachable. */
  function profileContrast(c) {
    var sw = Math.min(360, c.width), sh = Math.max(16, Math.round(c.height * sw / Math.max(1, c.width)));
    var t = canvasOf(sw, sh), ctx = t.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, sw, sh); ctx.drawImage(c, 0, 0, sw, sh);
    var d = ctx.getImageData(0, 0, sw, sh).data, rows = new Float64Array(sh), cols = new Float64Array(sw);
    for (var y = 0; y < sh; y++) for (var x = 0; x < sw; x++) {
      if (d[(y * sw + x) * 4] < 150) { rows[y]++; cols[x]++; }
    }
    function contrast(p) {
      var n = p.length, mean = 0, diff = 0, k;
      for (k = 0; k < n; k++) mean += p[k];
      mean /= Math.max(1, n);
      if (!mean) return 0;
      for (k = 1; k < n; k++) diff += Math.abs(p[k] - p[k - 1]);
      return diff / (n * mean);
    }
    return { rows: contrast(rows), cols: contrast(cols) };
  }

  function scaled(c, k) {
    var o = canvasOf(Math.round(c.width * k), Math.round(c.height * k)), ctx = o.getContext('2d');
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(c, 0, 0, o.width, o.height);
    return o;
  }

  /* The worker holds the eng+chi_sim models and its WASM heap (tens of MB).
     Free it a minute after the last recognition. */
  var idleTimer = null;
  function releaseLater() {
    if (idleTimer) clearTimeout(idleTimer);
    idleTimer = setTimeout(function () { idleTimer = null; global.TimetableOCR.close(); }, 60000);
  }

  async function recognize(file, progress) {
    if (idleTimer) { clearTimeout(idleTimer); idleTimer = null; }
    try { return await recognizeOnce(file, progress); } finally { releaseLater(); }
  }

  async function recognizeOnce(file, progress) {
    if (progress) progress({ status: 'enhancing image contrast & alignment', progress: 0.12 });
    if (global.SPCore) await global.SPCore.load();
    var source = await imageFromFile(file), base = prepare(source);
    var pc = profileContrast(base);
    var sideways = pc.cols > pc.rows * 1.15;
    var order = sideways ? [90, 270, 0, 180] : [0, 180, 90, 270];
    /* The first guess runs at full resolution. If it is not a convincing
       timetable, the remaining orientations are only PROBED at half size
       (about a quarter of the work each), and just the winning probe is read
       again at full size. Worst case: 2 full reads + 3 probes, instead of
       4 full reads with a PSM 6 retry each (8). */
    var best = await recogniseCanvas(order[0] ? rotate(base, order[0]) : base, progress);
    best.angle = order[0];
    orientationQuality(best);
    if (!best.orientationReliable) {
      var probeScale = Math.min(base.width, base.height) >= 1400 ? 0.5 : 1;
      var top = null;
      for (var i = 1; i < order.length; i++) {
        if (progress) progress({ status: 'checking orientation', progress: .25 + .15 * i });
        var view = rotate(base, order[i]);
        var probe = await recogniseCanvas(probeScale < 1 ? scaled(view, probeScale) : view, progress, true);
        probe.angle = order[i]; probe.view = view;
        orientationQuality(probe);
        if (!top || probe.orientationScore > top.orientationScore) top = probe;
        if (probe.orientationReliable) break;
      }
      /* Compare like with like: the full-size first read is scored against the
         probe re-read at full size, never against the probe itself. */
      if (top && top.orientationScore > best.orientationScore * (probeScale < 1 ? 0.75 : 1)) {
        var full = probeScale < 1 ? await recogniseCanvas(top.view, progress) : top;
        full.angle = top.angle;
        orientationQuality(full);
        if (full.orientationScore > best.orientationScore) best = full;
      }
    }
    if (!best.rows.length) {
      var e = new Error('No reliable timetable cells were found. Try a sharper, upright photo, or use the editable grid.'); e.noGrid = true; throw e;
    }
    return best;
  }

  global.TimetableOCR = {
    /* Pure pixel kernels, exported for build-tools/test-wasm.mjs. */
    kernels: { preparePixels: preparePixels, deskewAngle: deskewAngle },
    recognize: recognize,
    recogniseCanvas: recogniseCanvas,
    prepare: prepare,
    deskew: deskew,
    itemsFromTsv: itemsFromTsv,
    horizontalRules: horizontalRules,
    verticalRules: verticalRules,
    withoutPrintedRules: withoutPrintedRules,
    repairOcrToken: repairOcrToken,
    close: function () {
      if (idleTimer) { clearTimeout(idleTimer); idleTimer = null; }
      var p = enginePromise;
      enginePromise = null;
      return p ? p.then(function (w) { return w.terminate(); }, function () {}) : Promise.resolve();
    },
    profileContrast: profileContrast
  };
})(window);
