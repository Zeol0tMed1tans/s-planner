/* Folio Word-style document workspace. Safe Markdown in, safe Markdown out. */
(function (w) {
  'use strict';
  var F = w.Folio;
  if (!F) return;
  var D = w.document;

  function h(tag, cls, text) {
    var node = D.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }
  function button(label, action, title, fn, cls) {
    var b = h('button', 'word-btn ' + (cls || ''), label);
    b.type = 'button';
    b.title = title;
    b.setAttribute('aria-label', title);
    b.setAttribute('data-action', action);
    b.addEventListener('click', fn);
    return b;
  }
  function selectControl(label, values, current, action, fn) {
    var wrap = h('label', 'word-select');
    wrap.appendChild(h('span', 'word-select__label', label));
    var s = h('select');
    s.setAttribute('aria-label', label);
    s.setAttribute('data-action', action);
    values.forEach(function (v) {
      var o = h('option', null, v[1]); o.value = v[0]; s.appendChild(o);
    });
    s.value = current;
    s.addEventListener('change', function () { fn(s.value); });
    wrap.appendChild(s);
    return wrap;
  }
  function words(text) {
    var m = String(text || '').match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu);
    return m ? m.length : 0;
  }
  function readJSON(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key) || 'null') || fallback; } catch (e) { return fallback; }
  }

  F.wordEditor = function (opts) {
    var existing = opts.existing, defaults = opts.defaults || {};
    var root = h('div', 'word-editor');
    var title = h('input', 'word-title');
    title.type = 'text'; title.placeholder = 'Untitled document';
    title.setAttribute('aria-label', 'Document title');
    title.value = existing ? existing.title : (defaults.title || '');

    var subject = h('select', 'word-subject');
    subject.setAttribute('aria-label', 'Subject');
    var none = h('option', null, 'No subject'); none.value = ''; subject.appendChild(none);
    F.data.subjects.filter(function (s) {
      return !s._del && (!s.notesHidden || (existing && existing.subjectId === s.id));
    }).forEach(function (s) {
      var o = h('option', null, s.name + (s.notesHidden ? ' (hidden)' : ''));
      o.value = s.id; subject.appendChild(o);
    });
    subject.value = (existing && existing.subjectId) || defaults.subjectId ||
      (F.ui.subject !== 'all' ? F.ui.subject : '');

    var tags = h('input', 'word-tags');
    tags.type = 'text'; tags.placeholder = 'Tags: revision, unit-3';
    tags.setAttribute('aria-label', 'Tags, separated by commas');
    tags.value = existing ? (existing.tags || []).join(', ') : (defaults.tags || '');

    var area = h('textarea', 'word-page__input');
    area.setAttribute('aria-label', 'Document body in Markdown');
    area.placeholder = 'Start writing…';
    area.value = existing ? (existing.body || '') : (defaults.body || '');
    area.spellcheck = readJSON('folio.editor.spellcheck', true) !== false;

    /* Friendly is the default writing surface. Markdown remains the portable
       storage format, but it is never something a student has to read. */
    var rich = h('div', 'word-page__rich');
    rich.contentEditable = 'true';
    rich.setAttribute('role', 'textbox');
    rich.setAttribute('aria-multiline', 'true');
    rich.setAttribute('aria-label', 'Document body');
    rich.setAttribute('data-placeholder', 'Start writing…');
    rich.spellcheck = area.spellcheck;
    var editingMode = readJSON('folio.editor.mode', 'friendly') === 'markdown' ? 'markdown' : 'friendly';
    var savedRange = null;

    var font = readJSON('folio.editor.font', 'Aptos');
    var fontSize = Number(readJSON('folio.editor.size', 15)) || 15;
    var zoom = Number(readJSON('folio.editor.zoom', 1)) || 1;
    var history = [], historyAt = -1, historyTimer = null;
    var draftTimer = null, isDirty = false, previewOn = false, findAt = -1;
    var draftKey = 'folio.editor.draft.' + (existing ? existing.id : 'new');
    var d;

    var saveState = h('span', 'word-save-state', 'All changes saved');
    var countState = h('span', null, '0 words');
    var charState = h('span', null, '0 characters');
    var zoomState = h('span', 'word-zoom-state', Math.round(zoom * 100) + '%');
    var matchState = h('span', 'word-match-state', 'No search yet');
    var undoBtn, redoBtn, spellBtn, previewBtn, widthBtn, focusBtn, ribbonBody, collapseBtn, modeBtn, hints, storageState;
    var preview = h('div', 'word-page word-preview');
    preview.hidden = true;

    function friendly() { return editingMode === 'friendly'; }
    function focusBody() { (friendly() ? rich : area).focus(); }
    function bodyValue() { return friendly() ? F.htmlToMarkdown(rich.innerHTML) : area.value; }
    function visibleValue() { return friendly() ? rich.innerText : area.value; }
    function containingIsland(range) {
      var node = range.commonAncestorContainer, element = node.nodeType === 1 ? node : node.parentElement;
      return element && element.closest ? element.closest('.word-embedded') : null;
    }
    function rangeAfterIsland(island) {
      var range = D.createRange();
      if (island && rich.contains(island)) range.setStartAfter(island);
      else { range.selectNodeContents(rich); range.collapse(false); }
      range.collapse(true); return range;
    }
    /* The editor lives inside the host's shadow root. There window.getSelection()
       reports the shadow host in WebKit and Chromium, so every "is the caret in
       the page?" check failed and formatting landed at the end of the note.
       Chromium exposes ShadowRoot.getSelection(); Safari 17+ and Firefox expose
       Selection.getComposedRanges(); Firefox also returns inner nodes directly. */
    function getSel() {
      var root = rich.getRootNode ? rich.getRootNode() : D;
      if (root !== D && typeof root.getSelection === 'function') return root.getSelection();
      var sel = w.getSelection();
      if (!sel || root === D || !sel.rangeCount || typeof sel.getComposedRanges !== 'function') return sel;
      var first = sel.getRangeAt(0);
      if (rich.contains(first.commonAncestorContainer)) return sel;
      var sr = null;
      try { sr = sel.getComposedRanges({ shadowRoots: [root] })[0]; }
      catch (e) { try { sr = sel.getComposedRanges(root)[0]; } catch (e2) {} }
      if (!sr) return sel;
      var range = D.createRange();
      try { range.setStart(sr.startContainer, sr.startOffset); range.setEnd(sr.endContainer, sr.endOffset); }
      catch (e) { return sel; }
      return {
        rangeCount: 1, anchorNode: sr.startContainer,
        getRangeAt: function () { return range; },
        removeAllRanges: function () { sel.removeAllRanges(); },
        addRange: function (r) { sel.addRange(r); },
        toString: function () { return range.toString(); }
      };
    }
    function rememberSelection() {
      var sel = getSel();
      if (!sel || !sel.rangeCount) return;
      var range = sel.getRangeAt(0);
      if (!rich.contains(range.commonAncestorContainer)) return;
      savedRange = containingIsland(range) ? rangeAfterIsland(containingIsland(range)) : range.cloneRange();
    }
    function ensureRichSelection() {
      var sel = getSel(), range = sel && sel.rangeCount ? sel.getRangeAt(0) : null;
      if (!range || !rich.contains(range.commonAncestorContainer) || containingIsland(range)) {
        rich.focus(); range = savedRange || rangeAfterIsland(null);
        if (containingIsland(range)) range = rangeAfterIsland(containingIsland(range));
        sel = getSel(); sel.removeAllRanges(); sel.addRange(range);
      }
    }
    function selectionOffsets() {
      if (!friendly()) return { start: area.selectionStart, end: area.selectionEnd };
      var sel = getSel();
      if (!sel || !sel.rangeCount) return { start: 0, end: 0 };
      var range = sel.getRangeAt(0);
      if (!rich.contains(range.commonAncestorContainer)) return { start: 0, end: 0 };
      var pre = D.createRange(); pre.selectNodeContents(rich); pre.setEnd(range.startContainer, range.startOffset);
      var start = pre.toString().length;
      pre.selectNodeContents(rich); pre.setEnd(range.endContainer, range.endOffset);
      return { start: start, end: pre.toString().length };
    }
    function setSelectionOffsets(start, end) {
      if (!friendly()) { area.selectionStart = start; area.selectionEnd = end == null ? start : end; return; }
      var range = D.createRange(), walker = D.createTreeWalker(rich, w.NodeFilter.SHOW_TEXT);
      var node, at = 0, startNode = null, endNode = null, startAt = 0, endAt = 0;
      while ((node = walker.nextNode())) {
        var next = at + node.nodeValue.length;
        if (!startNode && start <= next) { startNode = node; startAt = Math.max(0, start - at); }
        if (!endNode && end <= next) { endNode = node; endAt = Math.max(0, end - at); break; }
        at = next;
      }
      if (!startNode) { range.selectNodeContents(rich); range.collapse(false); }
      else {
        range.setStart(startNode, Math.min(startAt, startNode.nodeValue.length));
        if (endNode) range.setEnd(endNode, Math.min(endAt, endNode.nodeValue.length)); else range.collapse(false);
      }
      var sel = getSel(); sel.removeAllRanges(); sel.addRange(range);
    }
    function richHtml(markdown) {
      /* Charts, sheets and tables are non-editable visual islands. Their raw
         portable source is carried on the island, so a visual edit cannot
         silently flatten a formula or a chart into plain text. */
      var blocks = [];
      var prepared = String(markdown || '').replace(/```(?:chart|sheet)\n[\s\S]*?```/g, function (block) {
        var token = 'FOLIOVISUALBLOCK' + blocks.length + 'TOKEN'; blocks.push({ token: token, raw: block }); return '\n\n' + token + '\n\n';
      }).replace(/(?:^\|.*\|\s*$\n?){2,}/gm, function (block) {
        var token = 'FOLIOVISUALBLOCK' + blocks.length + 'TOKEN'; blocks.push({ token: token, raw: block.trim() }); return '\n\n' + token + '\n\n';
      });
      var temp = h('div'); temp.innerHTML = F.renderMarkdown(prepared, {}).html;
      blocks.forEach(function (block) {
        var placeholder = Array.from(temp.querySelectorAll('p')).find(function (p) { return p.textContent.trim() === block.token; });
        if (!placeholder) return;
        var island = h('div', 'word-embedded'); island.contentEditable = 'false';
        island.setAttribute('data-folio-block', block.raw);
        island.innerHTML = F.renderMarkdown(block.raw, {}).html;
        placeholder.replaceWith(island);
      });
      return temp.innerHTML;
    }
    function renderRich(markdown) { rich.innerHTML = richHtml(markdown); savedRange = null; }
    function afterRichCommand(immediate) {
      rememberSelection(); markDirty(); updateCounts();
      if (immediate) pushHistory();
      else { clearTimeout(historyTimer); historyTimer = setTimeout(pushHistory, 280); }
    }
    function command(name, value) {
      ensureRichSelection(); D.execCommand(name, false, value == null ? null : value); afterRichCommand(true);
    }
    function insertHTML(html) { command('insertHTML', html); }
    function insertMarkdown(markdown) {
      if (!friendly()) return insertText(markdown);
      var temp = h('div'); temp.innerHTML = richHtml(markdown);
      if (/^(?:```(?:chart|sheet)|\|)/.test(String(markdown).trim())) {
        /* A visual block is a sibling of the current paragraph, never a table
           inside an h2. Direct Range insertion also works after a modal dialog,
           where Chromium sometimes rejects execCommand('insertHTML'). */
        ensureRichSelection();
        var sel = getSel(), range = sel.getRangeAt(0);
        var node = range.startContainer, element = node.nodeType === 1 ? node : node.parentElement;
        var block = element && element.closest ? element.closest('.word-embedded,p,h1,h2,h3,h4,h5,h6,blockquote') : null;
        if (block && rich.contains(block)) {
          while (block.parentNode && block.parentNode !== rich) block = block.parentNode;
          range = D.createRange(); range.setStartAfter(block); range.collapse(true);
        }
        var fragment = D.createDocumentFragment(), inserted = [];
        while (temp.firstChild) { var child = temp.firstChild; inserted.push(child); fragment.appendChild(child); }
        range.deleteContents(); range.insertNode(fragment);
        if (inserted.length) { range.setStartAfter(inserted[inserted.length - 1]); range.collapse(true); }
        sel.removeAllRanges(); sel.addRange(range); savedRange = range.cloneRange(); afterRichCommand(true); return;
      }
      insertHTML(temp.innerHTML);
    }
    function surround(tagName) {
      /* Inline formatting must never wrap an entire h2/list/table in a mark or
         code element. Wrap only the selected text nodes, preserving valid
         document structure and every unselected block. */
      ensureRichSelection();
      var sel = getSel(), range = sel.getRangeAt(0);
      if (range.collapsed) {
        var single = h(tagName, null, 'text'); range.insertNode(single);
        range.selectNodeContents(single); sel.removeAllRanges(); sel.addRange(range); afterRichCommand(true); return;
      }
      var walker = D.createTreeWalker(rich, w.NodeFilter.SHOW_TEXT), textNode, nodes = [];
      while ((textNode = walker.nextNode())) {
        if (range.intersectsNode(textNode) && !(textNode.parentElement && textNode.parentElement.closest('.word-embedded'))) nodes.push(textNode);
      }
      var made = [];
      nodes.forEach(function (node) {
        if (!node.parentNode) return;
        var part = D.createRange(); part.selectNodeContents(node);
        if (node === range.startContainer) part.setStart(node, range.startOffset);
        if (node === range.endContainer) part.setEnd(node, range.endOffset);
        if (part.collapsed) return;
        var inline = h(tagName); inline.appendChild(part.extractContents()); part.insertNode(inline); made.push(inline);
      });
      if (made.length) {
        var selected = D.createRange(); selected.setStartBefore(made[0]); selected.setEndAfter(made[made.length - 1]);
        sel.removeAllRanges(); sel.addRange(selected);
      }
      afterRichCommand(true);
    }
    function snapshot() {
      var sel = selectionOffsets();
      return { value: bodyValue(), start: sel.start, end: sel.end };
    }
    function pushHistory() {
      clearTimeout(historyTimer); historyTimer = null;
      var snap = snapshot();
      if (historyAt >= 0 && history[historyAt] && history[historyAt].value === snap.value) return;
      history = history.slice(0, historyAt + 1);
      history.push(snap);
      if (history.length > 100) history.shift();
      historyAt = history.length - 1;
      updateHistoryButtons();
    }
    function updateHistoryButtons() {
      if (undoBtn) undoBtn.disabled = historyAt <= 0;
      if (redoBtn) redoBtn.disabled = historyAt < 0 || historyAt >= history.length - 1;
    }
    function applySnapshot(snap) {
      if (friendly()) { renderRich(snap.value); rich.focus(); } else { area.value = snap.value; area.focus(); }
      setSelectionOffsets(snap.start, snap.end); markDirty(); updateCounts(); updateHistoryButtons();
    }
    function undo() {
      pushHistory();
      if (historyAt > 0) { historyAt--; applySnapshot(history[historyAt]); }
    }
    function redo() {
      if (historyAt < history.length - 1) { historyAt++; applySnapshot(history[historyAt]); }
    }
    function updateCounts() {
      var count = words(visibleValue().replace(/```[\s\S]*?```/g, ' '));
      countState.textContent = count + (count === 1 ? ' word' : ' words');
      charState.textContent = visibleValue().length + ' characters';
      updateMatches();
    }
    function saveDraft() {
      clearTimeout(draftTimer); draftTimer = null;
      if (!isDirty) return;
      try {
        localStorage.setItem(draftKey, JSON.stringify({
          title: title.value, subjectId: subject.value, tags: tags.value,
          body: bodyValue(), savedAt: Date.now()
        }));
        saveState.textContent = 'Draft saved on this device';
      } catch (e) { saveState.textContent = 'Draft could not be saved'; }
    }
    function markDirty() {
      isDirty = true; saveState.textContent = 'Unsaved changes';
      clearTimeout(draftTimer); draftTimer = setTimeout(saveDraft, 350);
    }
    function setValue(value, start, end, immediate) {
      if (friendly()) renderRich(value); else area.value = value;
      focusBody(); setSelectionOffsets(start == null ? 0 : start, end == null ? (start == null ? 0 : start) : end);
      markDirty(); updateCounts();
      if (immediate) pushHistory();
      else { clearTimeout(historyTimer); historyTimer = setTimeout(pushHistory, 280); }
    }
    function ensureEditing() { if (previewOn) setPreview(false); }
    function wrap(before, after, placeholder) {
      ensureEditing();
      if (friendly()) {
        var richCommands = { '**': 'bold', '*': 'italic', '++': 'underline', '~~': 'strikeThrough' };
        if (before === '==') { surround('mark'); return; }
        if (before === '`') { surround('code'); return; }
        var off = selectionOffsets();
        if (off.start === off.end) {
          var sample = placeholder || 'text'; command('insertText', sample);
          setSelectionOffsets(off.start, off.start + sample.length);
        }
        command(richCommands[before] || 'bold');
        return;
      }
      var start = area.selectionStart, end = area.selectionEnd;
      var selected = area.value.slice(start, end) || placeholder || 'text';
      var value = area.value.slice(0, start) + before + selected + after + area.value.slice(end);
      setValue(value, start + before.length, start + before.length + selected.length, true);
    }
    function insertText(text) {
      ensureEditing();
      if (friendly()) {
        /* Callers pass Markdown for links and media. It becomes real content
           here rather than exposing its notation on the page. */
        if (/\[[^\]]*\]\([^)]*\)|^---$|^\|/m.test(text)) return insertMarkdown(text);
        command('insertText', text); return;
      }
      var start = area.selectionStart, end = area.selectionEnd;
      var value = area.value.slice(0, start) + text + area.value.slice(end);
      setValue(value, start + text.length, start + text.length, true);
    }
    function insertBlock(block) {
      ensureEditing();
      if (friendly()) { insertMarkdown(block); return; }
      var start = area.selectionStart;
      var pre = area.value.slice(0, start);
      var glue = (!pre || /\n\n$/.test(pre)) ? '' : '\n\n';
      insertText(glue + block);
    }
    function setMode(next) {
      var current = bodyValue();
      editingMode = next === 'markdown' ? 'markdown' : 'friendly';
      if (friendly()) renderRich(current); else area.value = current;
      area.hidden = friendly() || previewOn; rich.hidden = !friendly() || previewOn;
      modeBtn.textContent = friendly() ? 'Markdown' : 'Visual writing';
      modeBtn.setAttribute('aria-pressed', friendly() ? 'false' : 'true');
      hints.textContent = friendly()
        ? 'Write naturally. Use the toolbar for headings, lists, highlight, tables and charts — no code or special notation needed.'
        : 'Advanced Markdown mode: **bold**, *italic*, ++underline++, ==highlight==, ## heading, Q:/A: flashcards, [[note links]].';
      storageState.textContent = friendly() ? 'Visual writing · local draft · safe export' : 'Markdown · local draft · safe export';
      try { localStorage.setItem('folio.editor.mode', JSON.stringify(editingMode)); } catch (e) {}
      updateCounts(); focusBody();
    }
    /* V7 visual insert tools. Users edit labelled cells and see the result;
       portable Markdown/CSV is generated only after they press Insert. */
    function csvCell(value) {
      var s = String(value == null ? '' : value).replace(/\r?\n/g, ' ');
      return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }
    function visualGridDialog(kind) {
      var isChart = kind === 'chart', isTable = kind === 'table';
      var rows = isChart ? [['Item', 'Value'], ['Week 1', '12'], ['Week 2', '19'], ['Week 3', '9']]
        : isTable ? [['Column', 'Column'], ['', '']]
        : [['Item', 'Cost'], ['Books', '24'], ['Trips', '18'], ['Total', '=SUM(B2:B3)']];
      var body = h('div', 'visual-insert');
      var bar = h('div', 'visual-insert__bar');
      var type = h('select', 'visual-insert__type');
      type.setAttribute('aria-label', 'Chart type');
      [['bar', 'Bar chart'], ['line', 'Line chart']].forEach(function (v) {
        var o = h('option', null, v[1]); o.value = v[0]; type.appendChild(o);
      });
      if (isChart) { bar.appendChild(h('label', null, 'Chart type')); bar.appendChild(type); }
      var grid = h('div', 'visual-insert__grid');
      grid.setAttribute('role', 'grid'); grid.setAttribute('aria-label', isChart ? 'Chart data' : isTable ? 'Table cells' : 'Spreadsheet cells');
      var preview = h('div', 'visual-insert__preview');
      var previewLabel = h('div', 'visual-insert__preview-label', 'Live preview');
      var previewBox = h('div', 'visual-insert__preview-box');
      preview.appendChild(previewLabel); preview.appendChild(previewBox);
      function dimensions() { return { rows: rows.length, cols: rows.reduce(function (m, r) { return Math.max(m, r.length); }, 0) }; }
      function addRow() { var d = dimensions(); rows.push(new Array(d.cols).fill('')); draw(); }
      function addCol() { rows.forEach(function (r, i) { r.push(isChart && i === 0 ? 'Value' : ''); }); draw(); }
      function removeRow() { if (rows.length > (isChart || isTable ? 2 : 1)) { rows.pop(); draw(); } }
      function removeCol() { var d = dimensions(); if (d.cols > (isChart ? 2 : 1)) { rows.forEach(function (r) { r.pop(); }); draw(); } }
      function csv() { return rows.map(function (r) { return r.map(csvCell).join(','); }).join('\n'); }
      function markdown() {
        var d = dimensions();
        var normalized = rows.map(function (r) {
          var copy = r.slice(); while (copy.length < d.cols) copy.push('');
          return copy.map(function (c) { return String(c).replace(/\|/g, '\\|').replace(/\r?\n/g, ' '); });
        });
        while (normalized.length < 2) normalized.push(new Array(d.cols).fill(''));
        return '| ' + normalized[0].join(' | ') + ' |\n| ' + normalized[0].map(function () { return '---'; }).join(' | ') +
          ' |\n' + normalized.slice(1).map(function (r) { return '| ' + r.join(' | ') + ' |'; }).join('\n');
      }
      function result() { return isTable ? markdown() : '```' + (isChart ? 'chart\ntype: ' + type.value : 'sheet') + '\n' + csv() + '\n```'; }
      function updatePreview() {
        if (isChart) previewBox.innerHTML = F.chartHtml('type: ' + type.value + '\n' + csv()) || '<p>Add at least one numeric row.</p>';
        else if (isTable) previewBox.innerHTML = F.renderMarkdown(markdown(), {}).html;
        else previewBox.innerHTML = F.sheetHtml(csv());
      }
      function draw() {
        var d = dimensions();
        grid.innerHTML = ''; grid.style.gridTemplateColumns = 'repeat(' + d.cols + ', minmax(82px, 1fr))';
        rows.forEach(function (row, ri) {
          while (row.length < d.cols) row.push('');
          row.forEach(function (value, ci) {
            var input = h('input', 'visual-insert__cell');
            input.value = value; input.setAttribute('role', 'gridcell');
            input.setAttribute('aria-label', (ri === 0 ? 'Header' : 'Row ' + ri) + ', column ' + (ci + 1));
            if (isChart && ri > 0 && ci > 0) { input.type = 'number'; input.step = 'any'; }
            input.addEventListener('input', function () { rows[ri][ci] = input.value; updatePreview(); });
            grid.appendChild(input);
          });
        });
        updatePreview();
      }
      function tool(label, action, fn) {
        var b = button(label, action, label, fn, 'word-btn--small'); bar.appendChild(b);
      }
      tool('+ Row', 'visual-add-row', addRow); tool('− Row', 'visual-remove-row', removeRow);
      if (!isChart) { tool('+ Column', 'visual-add-column', addCol); tool('− Column', 'visual-remove-column', removeCol); }
      body.appendChild(bar); body.appendChild(grid); body.appendChild(preview);
      var cancel = button('Cancel', 'visual-cancel', 'Cancel', function () { dialog.close(); });
      var insertBtn = button(isChart ? 'Insert chart' : isTable ? 'Insert table' : 'Insert spreadsheet', 'visual-confirm', 'Insert into the document', function () {
        if (isChart && rows.slice(1).every(function (r) { return !String(r[0] || '').trim() && !String(r[1] || '').trim(); })) { F.toast('Add at least one chart row'); return; }
        insertBlock(result()); dialog.close(); focusBody();
      }, 'word-footer-save');
      var dialog = F.dialog({ title: isChart ? 'Create a chart' : isTable ? 'Create a table' : 'Create a spreadsheet', body: body, foot: [cancel, insertBtn], cls: 'panel--visual-insert' });
      draw();
    }
    function visualLinkDialog(image) {
      var body = h('div', 'visual-link');
      var text = h('input', 'word-title'); text.setAttribute('aria-label', image ? 'Image description' : 'Link text');
      var url = h('input', 'word-title'); url.setAttribute('aria-label', 'Web address'); url.inputMode = 'url'; url.placeholder = 'https://example.com';
      body.appendChild(h('label', null, image ? 'Image description' : 'Text to display')); body.appendChild(text);
      body.appendChild(h('label', null, 'Web address')); body.appendChild(url);
      var insertBtn = button(image ? 'Insert image' : 'Insert link', image ? 'visual-image-confirm' : 'visual-link-confirm', 'Insert into the document', function () {
        var value = url.value.trim();
        if (!/^https?:\/\//i.test(value)) { url.focus(); F.toast('Enter a complete http:// or https:// address'); return; }
        insertText((image ? '![' : '[') + (text.value || (image ? 'image' : value)) + '](' + value + ')'); dialog.close();
      }, 'word-footer-save');
      var dialog = F.dialog({ title: image ? 'Insert an online image' : 'Insert a link', body: body, foot: [button('Cancel', 'visual-link-cancel', 'Cancel', function () { dialog.close(); }), insertBtn], cls: 'panel--visual-link' });
    }
    function selectedLines() {
      var value = area.value;
      var start = value.lastIndexOf('\n', Math.max(0, area.selectionStart - 1)) + 1;
      var endPos = area.selectionEnd;
      var end = value.indexOf('\n', endPos); if (end < 0) end = value.length;
      return { start: start, end: end, text: value.slice(start, end) };
    }
    function prefixLines(prefix) {
      ensureEditing();
      if (friendly()) {
        if (prefix === '- ') command('insertUnorderedList');
        else if (prefix === '1. ') command('insertOrderedList');
        else if (prefix === '- [ ] ') {
          command('insertUnorderedList');
          var sel = getSel(), li = sel.anchorNode && (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement).closest('li');
          if (li && !/^[☐☑✓]/.test(li.textContent)) { li.insertBefore(D.createTextNode('☐ '), li.firstChild); afterRichCommand(true); }
        } else command('formatBlock', 'blockquote');
        return;
      }
      var lines = selectedLines();
      var replaced = lines.text.split('\n').map(function (line) { return prefix + line; }).join('\n');
      setValue(area.value.slice(0, lines.start) + replaced + area.value.slice(lines.end),
        lines.start, lines.start + replaced.length, true);
    }
    function applyStyle(style) {
      ensureEditing();
      if (friendly()) {
        command('formatBlock', style === 'normal' ? 'p' : style === 'quote' ? 'blockquote' : style === '#' ? 'h1' : style === '##' ? 'h2' : 'h3');
        return;
      }
      var lines = selectedLines();
      var replaced;
      if (style === 'normal') replaced = lines.text.replace(/^(#{1,4}\s+|>\s*)/, '');
      else if (style === 'quote') replaced = '> ' + lines.text.replace(/^(#{1,4}\s+|>\s*)/, '');
      else replaced = style + ' ' + lines.text.replace(/^(#{1,4}\s+|>\s*)/, '');
      setValue(area.value.slice(0, lines.start) + replaced + area.value.slice(lines.end),
        lines.start, lines.start + replaced.length, true);
    }
    function indent(outdent) {
      ensureEditing();
      if (friendly()) { command(outdent ? 'outdent' : 'indent'); return; }
      var lines = selectedLines();
      var replaced = lines.text.split('\n').map(function (line) {
        return outdent ? line.replace(/^ {1,2}/, '') : '  ' + line;
      }).join('\n');
      setValue(area.value.slice(0, lines.start) + replaced + area.value.slice(lines.end),
        lines.start, lines.start + replaced.length, true);
    }
    function fontStack() {
      if (font === 'Aptos') return 'Aptos, Calibri, Arial, sans-serif';
      if (font === 'Segoe Print') return '"Segoe Print", "KaiTi", "STKaiti", cursive';
      return font;
    }
    function applyFont() {
      area.style.fontFamily = fontStack();
      area.style.fontSize = Math.round(fontSize * zoom * 10) / 10 + 'px';
      rich.style.fontFamily = fontStack();
      rich.style.fontSize = Math.round((w.innerWidth <= 900 ? Math.max(16, fontSize) : fontSize) * zoom * 10) / 10 + 'px';
      preview.style.fontSize = Math.round(16 * zoom * 10) / 10 + 'px';
      zoomState.textContent = Math.round(zoom * 100) + '%';
    }
    function setPreview(on) {
      previewOn = on;
      page.hidden = on;
      area.hidden = on || friendly(); rich.hidden = on || !friendly(); preview.hidden = !on;
      previewBtn.textContent = on ? 'Write' : 'Read';
      previewBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (on) preview.innerHTML = F.renderMarkdown(bodyValue() || '_Nothing written yet._', {}).html;
      else focusBody();
    }
    function draftNote() {
      return {
        id: existing ? existing.id : 'draft', kind: 'md',
        title: title.value.trim() || 'Untitled', subjectId: subject.value,
        body: bodyValue(), tags: tags.value.split(',').map(function (t) { return t.trim(); }).filter(Boolean),
        updated: Date.now()
      };
    }
    function save() {
      pushHistory(); clearTimeout(draftTimer); draftTimer = null;
      opts.onSave({
        title: title.value.trim() || 'Untitled', subjectId: subject.value,
        body: bodyValue(),
        tags: tags.value.split(',').map(function (t) { return t.trim().replace(/^#/, ''); }).filter(Boolean)
      });
      isDirty = false;
      try { localStorage.removeItem(draftKey); } catch (e) {}
      saveState.textContent = 'All changes saved';
      d.close();
    }

    /* On a phone the page, not three always-visible form fields, comes first.
       Existing documents start with a compact, accessible details row; a new
       note opens its title field automatically. Nothing is hidden on desktop. */
    var metaToggle = h('button', 'word-meta-toggle');
    metaToggle.type = 'button'; metaToggle.setAttribute('data-action', 'toggle-document-details');
    var metaToggleCopy = h('span', 'word-meta-toggle__copy');
    var metaToggleTitle = h('strong', null, 'Document details');
    var metaToggleSub = h('small', null, 'Title, subject and tags');
    metaToggleCopy.appendChild(metaToggleTitle); metaToggleCopy.appendChild(metaToggleSub);
    metaToggle.appendChild(metaToggleCopy); metaToggle.appendChild(h('span', 'word-meta-toggle__chevron', '⌄'));
    var meta = h('div', 'word-document-meta');
    function setMetaOpen(open) {
      meta.hidden = !open;
      metaToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      metaToggle.classList.toggle('is-open', open);
    }
    metaToggle.addEventListener('click', function () { setMetaOpen(meta.hidden); });
    title.addEventListener('input', function () { metaToggleSub.textContent = title.value.trim() || 'Untitled document'; });
    subject.addEventListener('change', function () { metaToggleSub.textContent = subject.options[subject.selectedIndex].text; });
    root.appendChild(metaToggle);
    var titleBox = h('div', 'word-document-meta__title');
    titleBox.appendChild(h('label', null, 'Document title'));
    titleBox.appendChild(title);
    var subjectBox = h('div', 'word-document-meta__subject');
    subjectBox.appendChild(h('label', null, 'Subject'));
    subjectBox.appendChild(subject);
    var tagsBox = h('div', 'word-document-meta__tags');
    tagsBox.appendChild(h('label', null, 'Tags'));
    tagsBox.appendChild(tags);
    meta.appendChild(titleBox); meta.appendChild(subjectBox); meta.appendChild(tagsBox);
    root.appendChild(meta);
    setMetaOpen(!(existing && w.innerWidth <= 760));
    metaToggleSub.textContent = title.value.trim() || 'Untitled document';

    /* Build the visual page before checking recovery, so comparisons are made
       against the same portable body in either writing mode. */
    renderRich(area.value);
    area.hidden = friendly(); rich.hidden = !friendly();

    /* Optional recovered draft */
    var recovered = readJSON(draftKey, null);
    if (recovered && recovered.body != null && (
      recovered.body !== bodyValue() || recovered.title !== title.value || recovered.tags !== tags.value)) {
      var banner = h('div', 'word-recovery');
      banner.appendChild(h('span', null, 'A local draft is available from ' + new Date(recovered.savedAt).toLocaleString() + '.'));
      banner.appendChild(button('Restore', 'restore-draft', 'Restore the local draft', function () {
        title.value = recovered.title || ''; subject.value = recovered.subjectId || '';
        tags.value = recovered.tags || ''; setValue(recovered.body || '', 0, 0, true);
        banner.remove(); markDirty(); F.toast('Draft restored');
      }, 'word-btn--small'));
      banner.appendChild(button('Discard', 'discard-draft', 'Discard the local draft', function () {
        try { localStorage.removeItem(draftKey); } catch (e) {}
        banner.remove();
      }, 'word-btn--small word-btn--ghost'));
      root.appendChild(banner);
    }

    /* Ribbon */
    var ribbon = h('div', 'word-ribbon');
    var top = h('div', 'word-ribbon__top');
    var tabs = h('div', 'word-ribbon__tabs');
    tabs.setAttribute('role', 'tablist');
    ribbonBody = h('div', 'word-ribbon__body');
    var pages = {};
    function makeTab(name, label) {
      var tab = h('button', 'word-ribbon__tab', label);
      tab.type = 'button'; tab.setAttribute('role', 'tab'); tab.setAttribute('data-tab', name);
      tab.addEventListener('click', function () { showTab(name); });
      tabs.appendChild(tab);
      var page = h('div', 'word-ribbon__page');
      page.setAttribute('role', 'tabpanel'); page.dataset.page = name;
      ribbonBody.appendChild(page); pages[name] = { tab: tab, page: page };
      return page;
    }
    function showTab(name) {
      Object.keys(pages).forEach(function (key) {
        var on = key === name;
        pages[key].tab.classList.toggle('is-on', on);
        pages[key].tab.setAttribute('aria-selected', on ? 'true' : 'false');
        pages[key].page.hidden = !on;
      });
      ribbonBody.parentElement.classList.remove('is-collapsed');
      collapseBtn.textContent = '▾'; collapseBtn.setAttribute('aria-label', 'Collapse the ribbon');
    }
    function group(page, label) {
      var g = h('section', 'word-group');
      var controls = h('div', 'word-group__controls');
      g.appendChild(controls); g.appendChild(h('h3', null, label));
      page.appendChild(g); return controls;
    }
    var home = makeTab('home', 'Home');
    var insert = makeTab('insert', 'Insert');
    var review = makeTab('review', 'Review');
    var view = makeTab('view', 'View');

    var clipboard = group(home, 'Clipboard');
    clipboard.appendChild(button('Paste', 'paste', 'Paste from the clipboard', function () {
      if (!navigator.clipboard || !navigator.clipboard.readText) {
        F.toast('Use Ctrl/⌘ V to paste here'); focusBody(); return;
      }
      navigator.clipboard.readText().then(insertText).catch(function () {
        F.toast('Clipboard permission was denied — use Ctrl/⌘ V'); focusBody();
      });
    }));
    clipboard.appendChild(button('Copy', 'copy', 'Copy the selection, or the whole document', function () {
      var text = friendly() ? String(getSel() || '') || rich.innerText : area.value.slice(area.selectionStart, area.selectionEnd) || area.value;
      if (!text) { F.toast('There is nothing to copy'); return; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { F.toast('Copied'); })
          .catch(function () { F.toast('Could not access the clipboard'); });
      } else F.toast('Use Ctrl/⌘ C to copy');
    }));

    var fontGroup = group(home, 'Writing surface');
    fontGroup.appendChild(selectControl('Font', [
      ['Aptos', 'Aptos'], ['Calibri', 'Calibri'], ['Arial', 'Arial'],
      ['Georgia', 'Georgia'], ['Times New Roman', 'Times New Roman'],
      ['Segoe Print', 'Handwritten'], ['Consolas', 'Consolas']
    ], font, 'font-family', function (value) {
      font = value; try { localStorage.setItem('folio.editor.font', JSON.stringify(value)); } catch (e) {}
      applyFont(); focusBody();
    }));
    fontGroup.appendChild(selectControl('Size', [
      [12, '9 pt'], [13, '10 pt'], [15, '11 pt'], [16, '12 pt'],
      [19, '14 pt'], [24, '18 pt'], [32, '24 pt'], [38, '36 pt']
    ], String(fontSize), 'font-size', function (value) {
      fontSize = Number(value); try { localStorage.setItem('folio.editor.size', JSON.stringify(fontSize)); } catch (e) {}
      applyFont(); focusBody();
    }));
    fontGroup.appendChild(selectControl('Style', [
      ['normal', 'Normal'], ['#', 'Heading 1'], ['##', 'Heading 2'],
      ['###', 'Heading 3'], ['quote', 'Quote']
    ], 'normal', 'paragraph-style', applyStyle));

    var format = group(home, 'Font');
    format.appendChild(button('B', 'bold', 'Bold (Ctrl/⌘ B)', function () { wrap('**', '**', 'bold'); }, 'word-format-b'));
    format.appendChild(button('I', 'italic', 'Italic (Ctrl/⌘ I)', function () { wrap('*', '*', 'italic'); }, 'word-format-i'));
    format.appendChild(button('U', 'underline', 'Underline (Ctrl/⌘ U)', function () { wrap('++', '++', 'underlined'); }, 'word-format-u'));
    format.appendChild(button('S', 'strikethrough', 'Strikethrough', function () { wrap('~~', '~~', 'struck through'); }, 'word-format-s'));
    format.appendChild(button('Highlight', 'highlight', 'Highlight the selected text in yellow', function () { wrap('==', '==', 'highlighted'); }, 'word-format-highlight'));
    format.appendChild(button('‹›', 'code', 'Inline code', function () { wrap('`', '`', 'code'); }));

    var paragraph = group(home, 'Paragraph');
    paragraph.appendChild(button('• List', 'bulleted-list', 'Bulleted list', function () { prefixLines('- '); }));
    paragraph.appendChild(button('1. List', 'numbered-list', 'Numbered list', function () { prefixLines('1. '); }));
    paragraph.appendChild(button('☐ Tasks', 'task-list', 'Checklist', function () { prefixLines('- [ ] '); }));
    paragraph.appendChild(button('❝ Quote', 'quote', 'Block quote', function () { prefixLines('> '); }));
    paragraph.appendChild(button('⇤', 'outdent', 'Decrease indent', function () { indent(true); }));
    paragraph.appendChild(button('⇥', 'indent', 'Increase indent', function () { indent(false); }));

    var historyGroup = group(home, 'History');
    undoBtn = button('↶ Undo', 'undo', 'Undo (Ctrl/⌘ Z)', undo);
    redoBtn = button('↷ Redo', 'redo', 'Redo (Ctrl/⌘ Y)', redo);
    historyGroup.appendChild(undoBtn); historyGroup.appendChild(redoBtn);

    var insertObjects = group(insert, 'Tables and media');
    insertObjects.appendChild(button('▦ Table', 'insert-table', 'Design and insert a table', function () { visualGridDialog('table'); }));
    insertObjects.appendChild(button('∑ Spreadsheet', 'insert-spreadsheet', 'Edit cells and formulas visually', function () { visualGridDialog('sheet'); }));
    insertObjects.appendChild(button('▤ Chart', 'insert-chart', 'Enter labels and values, preview, then insert', function () { visualGridDialog('chart'); }));
    insertObjects.appendChild(button('🔗 Link', 'insert-link', 'Insert a labelled web link', function () { visualLinkDialog(false); }));
    insertObjects.appendChild(button('Image', 'insert-image', 'Insert an online image with a description', function () { visualLinkDialog(true); }));
    insertObjects.appendChild(button('― Rule', 'insert-rule', 'Insert a horizontal rule', function () { insertBlock('---'); }));

    var study = group(insert, 'Study and structure');
    study.appendChild(button('Q / A card', 'insert-flashcard', 'Insert a flashcard', function () {
      insertBlock('Q: Question\nA: Answer');
    }));
    study.appendChild(button('Heading', 'insert-heading', 'Insert a section heading', function () { prefixLines('## '); }));

    if (!existing) {
      var templates = group(insert, 'Document templates');
      Object.keys(opts.templates || {}).forEach(function (key) {
        var tpl = opts.templates[key];
        templates.appendChild(button(tpl.label, 'template-' + key, 'Use the ' + tpl.label + ' template', function () {
          setValue(tpl.body, tpl.body.length, tpl.body.length, true); focusBody();
        }));
      });
    }

    var findGroup = group(review, 'Find and replace');
    var findInput = h('input', 'word-find-input');
    findInput.placeholder = 'Find text'; findInput.setAttribute('aria-label', 'Find text');
    var replaceInput = h('input', 'word-find-input');
    replaceInput.placeholder = 'Replace with'; replaceInput.setAttribute('aria-label', 'Replace with');
    findGroup.appendChild(findInput); findGroup.appendChild(replaceInput);
    function matches() {
      var needle = findInput.value.toLowerCase();
      if (!needle) return [];
      var out = [], hay = visibleValue().toLowerCase(), at = 0;
      while ((at = hay.indexOf(needle, at)) >= 0) { out.push(at); at += needle.length; }
      return out;
    }
    function updateMatches() {
      if (!matchState) return;
      var all = matches();
      matchState.textContent = findInput.value ? all.length + (all.length === 1 ? ' match' : ' matches') : 'No search yet';
    }
    function findNext() {
      var all = matches();
      if (!all.length) { updateMatches(); F.toast('No matches'); return; }
      findAt++;
      var off = selectionOffsets();
      var start = all.find(function (at) { return at >= off.end; });
      if (start == null) start = all[0];
      focusBody(); setSelectionOffsets(start, start + findInput.value.length);
      updateMatches();
    }
    findGroup.appendChild(button('Find next', 'find-next', 'Find the next match', findNext));
    findGroup.appendChild(button('Replace', 'replace-one', 'Replace the current match', function () {
      if (!findInput.value) return;
      if (friendly()) {
        var selected = String(getSel() || '');
        if (selected.toLowerCase() !== findInput.value.toLowerCase()) findNext();
        if (String(getSel() || '').toLowerCase() === findInput.value.toLowerCase()) command('insertText', replaceInput.value);
        return;
      }
      var selectedText = area.value.slice(area.selectionStart, area.selectionEnd);
      if (selectedText.toLowerCase() !== findInput.value.toLowerCase()) findNext();
      if (area.value.slice(area.selectionStart, area.selectionEnd).toLowerCase() === findInput.value.toLowerCase()) {
        var start = area.selectionStart, end = area.selectionEnd;
        setValue(area.value.slice(0, start) + replaceInput.value + area.value.slice(end),
          start, start + replaceInput.value.length, true);
      }
    }));
    findGroup.appendChild(button('Replace all', 'replace-all', 'Replace every match', function () {
      if (!findInput.value) return;
      var needle = findInput.value.toLowerCase();
      if (friendly()) {
        var countRich = 0, walker = D.createTreeWalker(rich, w.NodeFilter.SHOW_TEXT), nodes = [], node;
        while ((node = walker.nextNode())) nodes.push(node);
        nodes.forEach(function (textNode) {
          textNode.nodeValue = textNode.nodeValue.replace(new RegExp(findInput.value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), function () { countRich++; return replaceInput.value; });
        });
        if (!countRich) { F.toast('No matches'); return; }
        afterRichCommand(true); updateMatches(); F.toast('All matches replaced'); return;
      }
      var source = area.value, lower = source.toLowerCase();
      var cursor = 0, at = 0, out = '', count = 0;
      while ((at = lower.indexOf(needle, cursor)) >= 0) {
        out += source.slice(cursor, at) + replaceInput.value;
        cursor = at + needle.length; count++;
      }
      if (!count) { F.toast('No matches'); return; }
      out += source.slice(cursor);
      setValue(out, 0, 0, true); updateMatches(); F.toast('All matches replaced');
    }));
    findInput.addEventListener('input', updateMatches);

    var proofing = group(review, 'Proofing');
    spellBtn = button('Spellcheck: ' + (area.spellcheck ? 'On' : 'Off'), 'spellcheck', 'Toggle native spellcheck', function () {
      area.spellcheck = !area.spellcheck; rich.spellcheck = area.spellcheck;
      spellBtn.textContent = 'Spellcheck: ' + (area.spellcheck ? 'On' : 'Off');
      spellBtn.setAttribute('aria-pressed', area.spellcheck ? 'true' : 'false');
      try { localStorage.setItem('folio.editor.spellcheck', JSON.stringify(area.spellcheck)); } catch (e) {}
      focusBody();
    });
    spellBtn.setAttribute('aria-pressed', area.spellcheck ? 'true' : 'false');
    proofing.appendChild(spellBtn);
    proofing.appendChild(matchState);

    var exporting = group(review, 'Export this draft');
    exporting.appendChild(button('Markdown', 'export-markdown', 'Export this draft as Markdown', function () { F.exportNote(draftNote(), 'md'); }));
    exporting.appendChild(button('Word', 'export-docx', 'Export this draft as a Word document', function () { F.exportNote(draftNote(), 'docx'); }));
    exporting.appendChild(button('Pages', 'export-pages', 'Export this draft for Apple Pages', function () { F.exportNote(draftNote(), 'rtf'); }));
    exporting.appendChild(button('HTML', 'export-html', 'Export this draft as HTML', function () { F.exportNote(draftNote(), 'html'); }));
    exporting.appendChild(button('Print / PDF', 'export-print', 'Print this draft or save it as PDF', function () { F.exportNote(draftNote(), 'print'); }));

    var zoomGroup = group(view, 'Zoom');
    zoomGroup.appendChild(button('−', 'zoom-out', 'Zoom out', function () {
      zoom = Math.max(0.7, Math.round((zoom - 0.1) * 100) / 100); applyFont();
      try { localStorage.setItem('folio.editor.zoom', JSON.stringify(zoom)); } catch (e) {}
    }));
    zoomGroup.appendChild(zoomState);
    zoomGroup.appendChild(button('+', 'zoom-in', 'Zoom in', function () {
      zoom = Math.min(2, Math.round((zoom + 0.1) * 100) / 100); applyFont();
      try { localStorage.setItem('folio.editor.zoom', JSON.stringify(zoom)); } catch (e) {}
    }));
    zoomGroup.appendChild(button('100%', 'zoom-reset', 'Reset zoom to 100 percent', function () {
      zoom = 1; applyFont(); try { localStorage.setItem('folio.editor.zoom', '1'); } catch (e) {}
    }));

    var layout = group(view, 'Document layout');
    previewBtn = button('Read', 'reading-preview', 'Toggle a clean reading preview', function () { setPreview(!previewOn); });
    previewBtn.setAttribute('aria-pressed', 'false');
    layout.appendChild(previewBtn);
    widthBtn = button('Wide page', 'page-width', 'Toggle a wider writing page', function () {
      var wide = root.classList.toggle('word-editor--wide');
      widthBtn.textContent = wide ? 'Narrow page' : 'Wide page';
      widthBtn.setAttribute('aria-pressed', wide ? 'true' : 'false');
    });
    layout.appendChild(widthBtn);
    focusBtn = button('Focus writing', 'focus-writing', 'Hide document metadata while writing', function () {
      var on = root.classList.toggle('word-editor--focus');
      focusBtn.textContent = on ? 'Show details' : 'Focus writing';
      focusBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      focusBody();
    });
    layout.appendChild(focusBtn);

    top.appendChild(tabs);
    var topRight = h('div', 'word-ribbon__right');
    modeBtn = button('Markdown', 'writing-mode', 'Switch between visual writing and advanced Markdown', function () { setMode(friendly() ? 'markdown' : 'friendly'); });
    modeBtn.classList.add('word-mode-btn');
    topRight.appendChild(modeBtn);
    topRight.appendChild(saveState);
    collapseBtn = button('▾', 'collapse-ribbon', 'Collapse the ribbon', function () {
      var collapsed = ribbon.classList.toggle('is-collapsed');
      collapseBtn.textContent = collapsed ? '▴' : '▾';
      collapseBtn.setAttribute('aria-label', collapsed ? 'Expand the ribbon' : 'Collapse the ribbon');
    }, 'word-btn--icon');
    topRight.appendChild(collapseBtn); top.appendChild(topRight);
    ribbon.appendChild(top); ribbon.appendChild(ribbonBody); root.appendChild(ribbon);

    /* Page and status */
    var desk = h('div', 'word-desk');
    var page = h('div', 'word-page');
    page.appendChild(area); page.appendChild(rich);
    desk.appendChild(page); desk.appendChild(preview); root.appendChild(desk);
    hints = h('div', 'word-syntax-hint');
    root.appendChild(hints);
    var status = h('div', 'word-status');
    var statusLeft = h('div', 'word-status__left');
    statusLeft.appendChild(countState); statusLeft.appendChild(charState);
    storageState = h('span');
    statusLeft.appendChild(storageState);
    status.appendChild(statusLeft);
    status.appendChild(h('span', null, 'Ctrl/⌘ S to save · Ctrl/⌘ F to find'));
    root.appendChild(status);

    /* Native input, rich paste and shared keyboard behavior. */
    function onInput() { markDirty(); updateCounts(); clearTimeout(historyTimer); historyTimer = setTimeout(pushHistory, 280); }
    area.addEventListener('input', onInput); rich.addEventListener('input', onInput);
    [title, tags].forEach(function (input) { input.addEventListener('input', markDirty); });
    subject.addEventListener('change', markDirty);
    title.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); focusBody(); } });
    rich.addEventListener('paste', function (e) {
      var cd = e.clipboardData; if (!cd) return;
      e.preventDefault();
      var html = cd.getData('text/html'), md = html && F.looksLikeRichText(html) ? F.htmlToMarkdown(html) : cd.getData('text/plain');
      if (md) insertMarkdown(md);
    });
    area.addEventListener('paste', function (e) {
      var cd = e.clipboardData; if (!cd) return;
      var html = cd.getData('text/html');
      if (!html || !F.looksLikeRichText(html)) return;
      e.preventDefault();
      var md = F.htmlToMarkdown(html); if (!md) return;
      insertText(md); F.toast('Rich text converted safely');
    });
    function onBodyKeydown(e) {
      /* Chinese/Japanese IME: Enter, Tab and Escape while composing belong to the
         candidate window (Safari reports keyCode 229 right after compositionend). */
      if (e.isComposing || e.keyCode === 229) return;
      var meta = e.metaKey || e.ctrlKey, key = e.key.toLowerCase();
      if (meta && (key === 's' || e.key === 'Enter')) { e.preventDefault(); save(); return; }
      if (meta && key === 'z' && !e.shiftKey) { e.preventDefault(); undo(); return; }
      if (meta && (key === 'y' || (key === 'z' && e.shiftKey))) { e.preventDefault(); redo(); return; }
      if (meta && key === 'f') { e.preventDefault(); showTab('review'); findInput.focus(); findInput.select(); return; }
      if (meta && ['b', 'i', 'u'].indexOf(key) >= 0) {
        e.preventDefault();
        if (key === 'b') wrap('**', '**', 'bold');
        else if (key === 'i') wrap('*', '*', 'italic');
        else wrap('++', '++', 'underlined');
        return;
      }
      if (e.key === 'Tab') { e.preventDefault(); indent(e.shiftKey); return; }
      if (!friendly() && e.key === 'Enter') {
        var upto = area.value.slice(0, area.selectionStart);
        var line = upto.slice(upto.lastIndexOf('\n') + 1);
        var m = line.match(/^(\s*)([-*+]|\d+\.)\s+(\[[ xX]\]\s+)?(.*)$/);
        if (m && m[4].trim()) {
          e.preventDefault();
          var next = '\n' + m[1] + (m[2].match(/^\d+\./) ? (parseInt(m[2], 10) + 1 + '.') : m[2]) + ' ' + (m[3] || '');
          insertText(next);
        } else if (m && !m[4].trim()) {
          e.preventDefault();
          var startLine = upto.lastIndexOf('\n') + 1;
          setValue(area.value.slice(0, startLine) + area.value.slice(area.selectionStart), startLine, startLine, true);
        }
      }
    }
    area.addEventListener('keydown', onBodyKeydown);
    rich.addEventListener('keydown', onBodyKeydown);

    var foot = [];
    if (existing) foot.push(button('Delete', 'delete-note', 'Delete this note', function () {
      isDirty = false; clearTimeout(draftTimer);
      try { localStorage.removeItem(draftKey); } catch (e) {}
      opts.onDelete(); d.close();
    }, 'word-footer-danger'));
    var cancel = button('Cancel', 'cancel-edit', 'Close this editor and keep a local draft', function () { d.close(); });
    foot.push(cancel);
    foot.push(button(existing ? 'Save note' : 'Create note', 'save-note', existing ? 'Save this note (Ctrl/⌘ S)' : 'Create this note (Ctrl/⌘ S)', save, 'word-footer-save'));

    d = F.dialog({
      title: existing ? 'Edit document' : 'New document',
      body: root, foot: foot, cls: 'panel--word',
      onClose: function () {
        flushDraft();
        w.removeEventListener('pagehide', flushDraft);
        D.removeEventListener('visibilitychange', onHidden);
      }
    });
    /* The draft is written 350ms after the last keystroke. Closing the tab,
       switching apps on iOS/Android or the OS killing a backgrounded PWA inside
       that window lost the last words, so flush it synchronously as well. */
    function flushDraft() { if (isDirty) saveDraft(); }
    function onHidden() { if (D.visibilityState === 'hidden') flushDraft(); }
    w.addEventListener('pagehide', flushDraft);
    D.addEventListener('visibilitychange', onHidden);
    history = [snapshot()]; historyAt = 0;
    setMode(editingMode);
    applyFont(); updateCounts(); updateHistoryButtons(); showTab('home');
    /* F.dialog owns the single interaction-aware autofocus. A second timer
       here used to select the title again at 70ms and erase the first typed
       character, especially on a fast desktop keyboard. */
    return d;
  };
})(window);
