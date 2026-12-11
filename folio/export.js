/* Folio — portable document exports, with no runtime dependencies. */
(function (global) {
  'use strict';
  var E = {};
  var encoder = new TextEncoder();
  function escapeXml(s) {
    /* XML 1.0 forbids C0 controls other than tab/LF/CR, and U+FFFE/U+FFFF; a single
       form feed or vertical tab (common in text copied from PDFs or Word for Mac)
       made Word refuse the whole .docx. */
    return String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  }
  function plain(note) {
    var lines = [{ text: note.title || 'Untitled', style: 'Title' }];
    String(note.body || '').split(/\r?\n/).forEach(function (line) {
      var source = line, style = 'Normal';
      if (/^\s*###\s+/.test(source)) { style = 'Heading3'; source = source.replace(/^\s*###\s+/, ''); }
      else if (/^\s*##\s+/.test(source)) { style = 'Heading2'; source = source.replace(/^\s*##\s+/, ''); }
      else if (/^\s*#\s+/.test(source)) { style = 'Heading1'; source = source.replace(/^\s*#\s+/, ''); }
      else if (/^\s*```/.test(source)) return;
      source = source.replace(/^\s*[-*+]\s+/, '• ').replace(/^\s*>\s?/, '“')
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)')
        .replace(/(\*\*|__|==|\+\+|~~|`)/g, '').replace(/\*([^*]+)\*/g, '$1').replace(/_([^_]+)_/g, '$1');
      lines.push({ text: source, style: style });
    });
    return lines;
  }
  function rtfEscape(text) {
    var out = '';
    String(text).replace(/[\\{}]/g, '\\$&').split('').forEach(function (ch) {
      var code = ch.charCodeAt(0);
      if (code < 128 && code !== 10 && code !== 13) out += ch;
      else { if (code > 32767) code -= 65536; out += '\\u' + code + '?'; }
    });
    return out;
  }
  E.rtf = function (note) {
    var body = plain(note).map(function (line) {
      var size = line.style === 'Title' ? 48 : line.style === 'Heading1' ? 36 : line.style === 'Heading2' ? 30 : line.style === 'Heading3' ? 26 : 23;
      return '{\\pard\\sa180\\sl276\\slmult1\\fs' + size + ' ' + rtfEscape(line.text) + '\\par}';
    }).join('\n');
    return new Blob(['{\\rtf1\\ansi\\ansicpg65001\\deff0{\\fonttbl{\\f0 Georgia;}{\\f1 Arial;}}\\viewkind4\\uc1\n' + body + '\n}'], { type: 'application/rtf' });
  };

  var crcTable = null;
  function crc32(bytes) {
    if (!crcTable) {
      crcTable = new Uint32Array(256);
      for (var n = 0; n < 256; n++) {
        var c = n;
        for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        crcTable[n] = c >>> 0;
      }
    }
    var crc = 0xffffffff;
    for (var i = 0; i < bytes.length; i++) crc = crcTable[(crc ^ bytes[i]) & 255] ^ (crc >>> 8);
    return (crc ^ 0xffffffff) >>> 0;
  }
  function concat(parts) {
    var length = parts.reduce(function (n, p) { return n + p.length; }, 0), out = new Uint8Array(length), at = 0;
    parts.forEach(function (p) { out.set(p, at); at += p.length; });
    return out;
  }
  function zip(files) {
    var locals = [], central = [], offset = 0;
    files.forEach(function (file) {
      var name = encoder.encode(file.name), data = file.data, crc = crc32(data);
      var local = new Uint8Array(30 + name.length), lv = new DataView(local.buffer);
      lv.setUint32(0, 0x04034b50, true); lv.setUint16(4, 20, true); lv.setUint32(14, crc, true);
      lv.setUint32(18, data.length, true); lv.setUint32(22, data.length, true); lv.setUint16(26, name.length, true);
      local.set(name, 30); locals.push(local, data);
      var entry = new Uint8Array(46 + name.length), cv = new DataView(entry.buffer);
      cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true);
      cv.setUint32(16, crc, true); cv.setUint32(20, data.length, true); cv.setUint32(24, data.length, true);
      cv.setUint16(28, name.length, true); cv.setUint32(42, offset, true); entry.set(name, 46); central.push(entry);
      offset += local.length + data.length;
    });
    var body = concat(locals), directory = concat(central), end = new Uint8Array(22), ev = new DataView(end.buffer);
    ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true);
    ev.setUint32(12, directory.length, true); ev.setUint32(16, body.length, true);
    return concat([body, directory, end]);
  }
  function xmlFile(name, text) { return { name: name, data: encoder.encode(text) }; }
  E.docx = function (note) {
    var paragraphs = plain(note).map(function (line) {
      var style = line.style === 'Normal' ? '' : '<w:pPr><w:pStyle w:val="' + line.style + '"/></w:pPr>';
      return '<w:p>' + style + '<w:r><w:t xml:space="preserve">' + escapeXml(line.text) + '</w:t></w:r></w:p>';
    }).join('');
    var documentXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + paragraphs + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"/></w:sectPr></w:body></w:document>';
    var styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:rPr><w:rFonts w:ascii="Aptos" w:eastAsia="Microsoft YaHei"/><w:sz w:val="23"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:rPr><w:b/><w:sz w:val="40"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:rPr><w:b/><w:sz w:val="32"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:rPr><w:b/><w:sz w:val="27"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:rPr><w:b/><w:sz w:val="24"/></w:rPr></w:style></w:styles>';
    var types = '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>';
    var rels = '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>';
    var documentRels = '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>';
    var bytes = zip([xmlFile('[Content_Types].xml', types), xmlFile('_rels/.rels', rels), xmlFile('word/document.xml', documentXml), xmlFile('word/styles.xml', styles), xmlFile('word/_rels/document.xml.rels', documentRels)]);
    return new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  };

  E.save = function (blob, filename) {
    if (global.AndroidBridge && typeof global.AndroidBridge.saveFileBase64 === 'function') {
      return new Promise(function (resolve, reject) {
        var reader = new FileReader();
        reader.onload = function () {
          try { resolve(JSON.parse(global.AndroidBridge.saveFileBase64(filename, String(reader.result).split(',')[1], blob.type))); }
          catch (e) { reject(e); }
        };
        reader.onerror = reject; reader.readAsDataURL(blob);
      });
    }
    var url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    return Promise.resolve({ ok: true, where: filename });
  };
  E.print = function (html, title) {
    if (global.AndroidBridge && typeof global.AndroidBridge.printDocument === 'function') {
      global.AndroidBridge.printDocument(title, html); return;
    }
    var win = global.open('', '_blank');
    if (!win) return false;
    win.document.write(html); win.document.close();
    setTimeout(function () { try { win.print(); } catch (e) {} }, 350);
    return true;
  };
  global.FolioExport = E;
})(window);
