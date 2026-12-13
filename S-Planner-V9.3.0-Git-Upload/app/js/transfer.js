/* S-Planner — File transfer station (文件中转站).
 *
 * The point of this tool is the thing cloud drives get wrong for a student:
 * you want the essay off the laptop and onto the phone, once, now, without a
 * quota, a queue, or a download that starts at 40 KB/s.
 *
 * It is not a second sync engine. The bytes go to the same relay that already
 * carries the records, filed under the same pairing code, so:
 *
 *   - only devices with this code can list or fetch a file (the room is the
 *     code, and the code is never in a public URL),
 *   - there is no upload queue and no artificial rate limit — the transfer is
 *     as fast as the link between the two devices,
 *   - the file is a courier, not an archive. It sits there until the other
 *     device takes it, then the sender clears it. That is what keeps a free
 *     relay fast for five hundred people.
 */
(function (global) {
  'use strict';
  /* SEP(a): a separator built in JS; a comma in the GNOME skin. */
  var SEP = function (a) { return global.I18N.sep(a); };

  var Tools = global.Tools;
  var T = function (k, v) { return global.I18N.t(k, v); };

  function ZH() { return global.I18N.getLang() === 'zh'; }
  function L(en, zh) { return ZH() ? zh : en; }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  /* ------------------------------------------------------------------ */
  /* Transport                                                           */
  /* ------------------------------------------------------------------ */
  /* The app is normally served BY its relay, so the page's own origin is the
     relay. A cached copy or a moved address breaks that, which is why there
     is one fallback — the same known-relay list the sync engine uses. */
  var altBase = null;

  function base() {
    /* Files go to the same relay as the records: after a failover sync may
       be on the backup host, and the page itself may be served elsewhere. */
    var relay = (global.SYNC && typeof global.SYNC.relayBase === 'function') ? global.SYNC.relayBase() : '';
    if (relay) return relay;
    if (location.protocol === 'file:') {
      return (global.SYNC && global.SYNC.KNOWN_RELAYS && global.SYNC.KNOWN_RELAYS[0]) || '';
    }
    return location.origin;
  }

  function api(path, opts) {
    var b = altBase || base();
    return fetch(b + path, opts).catch(function (err) {
      var alt = (global.SYNC && global.SYNC.KNOWN_RELAYS && global.SYNC.KNOWN_RELAYS[0]) || '';
      if (alt && alt !== b) {
        altBase = alt;
        return fetch(alt + path, opts);
      }
      throw err;
    });
  }

  function code() {
    var c = (global.SYNC && global.SYNC.activeCode && global.SYNC.activeCode()) ||
      (global.SYNC && global.SYNC.pairCode && global.SYNC.pairCode()) || '';
    return String(c || '').trim();
  }

  function fmtBytes(n) {
    n = Number(n) || 0;
    if (n < 1024) return n + ' B';
    var units = ['KB', 'MB', 'GB'];
    var i = -1;
    do { n = n / 1024; i++; } while (n >= 1024 && i < units.length - 1);
    return (n < 10 ? n.toFixed(1) : String(Math.round(n))) + ' ' + units[i];
  }

  function when(ts) {
    var mins = Math.round((Date.now() - (ts || 0)) / 60000);
    if (mins < 1) return L('just now', '刚刚');
    if (mins < 60) return L(mins + ' min ago', mins + ' 分钟前');
    var h = Math.round(mins / 60);
    if (h < 24) return L(h + ' h ago', h + ' 小时前');
    var d = new Date(ts);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function extOf(name) {
    var m = String(name || '').match(/\.([A-Za-z0-9]{1,5})$/);
    return m ? m[1].toUpperCase() : 'FILE';
  }

  var TINTS = {
    PDF: '#e03131', DOC: '#2447f0', DOCX: '#2447f0', PPT: '#e8590c', PPTX: '#e8590c',
    XLS: '#0f9d58', XLSX: '#0f9d58', CSV: '#0f9d58', ZIP: '#7048e8', RAR: '#7048e8',
    PNG: '#0c8599', JPG: '#0c8599', JPEG: '#0c8599', GIF: '#0c8599', WEBP: '#0c8599',
    MP4: '#c2255c', MOV: '#c2255c', MP3: '#c2255c', WAV: '#c2255c'
  };

  function tintFor(name) {
    return TINTS[extOf(name)] || '#6b7280';
  }

  function friendlyError(err) {
    var m = String((err && err.message) || err || '');
    if (m === 'file too large') return L('That file is over the 200 MB limit.', '这个文件超过了 200 MB 上限。');
    if (m === 'storage full') return L('This code is out of space. Delete something first.', '这个代码的空间满了，先删掉一些文件。');
    if (m === 'too many files') return L('This code already holds 120 files. Delete a few first.', '这个代码已有 120 个文件，先删掉几个。');
    if (m === 'code too short') return L('Your pairing code is too short to use the station.', '配对代码太短，无法使用中转站。');
    if (m === 'network' || m === 'Failed to fetch' || m === 'Load failed') {
      return L('The relay is not reachable right now.', '暂时连不上中转服务器。');
    }
    return L('Upload failed.', '上传失败。') + (m ? ' (' + m + ')' : '');
  }

  /* ------------------------------------------------------------------ */
  /* Actions                                                             */
  /* ------------------------------------------------------------------ */
  function uploadOne(file, onProgress) {
    return new Promise(function (resolve, reject) {
      var b = altBase || base();
      var u = b + '/api/files/upload?code=' + encodeURIComponent(code()) +
        '&name=' + encodeURIComponent(file.name) +
        '&type=' + encodeURIComponent(file.type || 'application/octet-stream');
      if (global.SYNC && global.SYNC.withRelayQuery) u = global.SYNC.withRelayQuery(u);
      var xhr = new XMLHttpRequest();
      xhr.open('POST', u, true);
      xhr.setRequestHeader('Content-Type', 'application/octet-stream');
      xhr.upload.onprogress = function (e) {
        if (e.lengthComputable) onProgress(e.loaded / e.total);
      };
      xhr.onload = function () {
        var r = {};
        try { r = JSON.parse(xhr.responseText); } catch (e) {}
        if (xhr.status === 200 && r.ok) resolve(r);
        else reject(new Error(r.error || ('HTTP ' + xhr.status)));
      };
      xhr.onerror = function () { reject(new Error('network')); };
      xhr.send(file);
    });
  }

  function saveBlob(file) {
    var b = altBase || base();
    var u = b + '/api/files/get?code=' + encodeURIComponent(code()) + '&id=' + encodeURIComponent(file.id);
    if (global.SYNC && global.SYNC.withRelayQuery) u = global.SYNC.withRelayQuery(u);

    /* A WebView ignores a link to an attachment — the user taps Download and
       nothing at all happens. The phone shell exposes a real downloader, so
       use it when it is there. */
    if (global.AndroidBridge && global.AndroidBridge.downloadUrl) {
      try {
        var out = global.AndroidBridge.downloadUrl(u, file.name, file.type);
        var res = {};
        try { res = JSON.parse(out); } catch (e) {}
        if (res && res.ok) {
          global.UI.toast(L('Saved to Downloads', '已保存到下载文件夹'), 'ok');
          return;
        }
      } catch (e) { /* fall through to the browser route */ }
    }

    /* Cross-origin relay responses do not consistently honour <a download>.
       Fetching the authorised response as a Blob prevents a text file from
       replacing the planner and preserves the original filename. */
    fetch(u).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.blob();
    }).then(function (blob) {
      var objectUrl = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = objectUrl;
      a.download = file.name;
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(objectUrl); }, 30000);
    }).catch(function (err) {
      global.UI.toast(L('Download failed. Please try again.', '下载失败，请重试。') + ' ' + friendlyError(err), 'warn');
    });
  }

  /* ------------------------------------------------------------------ */
  /* The tool                                                            */
  /* ------------------------------------------------------------------ */
  Tools.register({
    id: 'transfer',
    group: 'utility',
    icon: 'cloud',
    accent: '#0f9d76',
    title: { en: 'File transfer station', zh: '文件中转站' },
    desc: {
      en: 'Send a file to your other device',
      zh: '把文件传到另一台设备'
    },
    render: function () {
      var frag = document.createDocumentFragment();
      var wrap = el('div', 'stack');
      frag.appendChild(wrap);

      var files = [];
      var used = 0;
      var quota = 0;
      var maxFile = 200 * 1024 * 1024;

      /* ---------------- send ---------------- */
      var sendCard = global.Views.card(T('xfer_send'), 'upload');
      var sendBody = el('div', 'card__body');
      sendCard.appendChild(sendBody);

      var dz = el('div', 'dropzone');
      var input = document.createElement('input');
      input.type = 'file';
      input.multiple = true;
      input.style.display = 'none';
      dz.appendChild(input);

      var dzIcon = el('div', 'dropzone__icon');
      dzIcon.appendChild(global.UI.icon('upload', 22));
      dz.appendChild(dzIcon);
      dz.appendChild(el('div', 'dropzone__title', T('xfer_drop')));
      dz.appendChild(el('div', 'dropzone__hint', T('xfer_drop_hint')));

      var pick = el('button', 'btn btn--primary btn--sm', T('xfer_choose'));
      pick.type = 'button';
      dz.appendChild(pick);

      sendBody.appendChild(dz);

      var queue = el('div', 'upqueue');
      sendBody.appendChild(queue);

      pick.addEventListener('click', function (e) {
        e.stopPropagation();
        input.click();
      });
      dz.addEventListener('click', function () { input.click(); });
      input.addEventListener('change', function () {
        enqueue(input.files);
        input.value = '';
      });
      ['dragenter', 'dragover'].forEach(function (ev) {
        dz.addEventListener(ev, function (e) {
          e.preventDefault();
          dz.classList.add('is-over');
        });
      });
      ['dragleave', 'dragend'].forEach(function (ev) {
        dz.addEventListener(ev, function () { dz.classList.remove('is-over'); });
      });
      dz.addEventListener('drop', function (e) {
        e.preventDefault();
        dz.classList.remove('is-over');
        if (e.dataTransfer && e.dataTransfer.files) enqueue(e.dataTransfer.files);
      });

      /* ---------------- list ---------------- */
      var refreshBtn = el('button', 'btn btn--sm');
      refreshBtn.type = 'button';
      refreshBtn.appendChild(global.UI.icon('refresh', 14));
      refreshBtn.appendChild(el('span', 'btn__label', ' ' + T('xfer_refresh')));
      refreshBtn.addEventListener('click', function () { load(true); });
      var listCard = global.Views.card(T('xfer_on_code'), 'cloud', [refreshBtn]);

      var listBody = el('div', 'card__body');
      listCard.appendChild(listBody);

      var meterWrap = el('div', 'meter');
      var meterBar = el('div', 'meter__bar');
      var meterFill = el('i');
      meterBar.appendChild(meterFill);
      var meterText = el('div', 'meter__text');
      meterWrap.appendChild(meterBar);
      meterWrap.appendChild(meterText);
      listCard.appendChild(meterWrap);

      var note = el('div', 'note');
      note.appendChild(global.UI.icon('shield', 14));
      note.appendChild(el('span', '', T('xfer_note')));

      wrap.appendChild(sendCard);
      wrap.appendChild(listCard);
      wrap.appendChild(note);

      /* ---------------- behaviour ---------------- */
      function enqueue(fileList) {
        var items = Array.prototype.slice.call(fileList || []);
        if (!items.length) return;
        items.forEach(function (f) {
          if (f.size > maxFile) {
            global.UI.toast(friendlyError(new Error('file too large')), 'warn');
            return;
          }
          var row = el('div', 'uprow');
          var top = el('div', 'uprow__top');
          var nm = el('span', 'uprow__name', f.name);
          var pc = el('span', 'uprow__pc', '0%');
          top.appendChild(nm);
          top.appendChild(pc);
          var bar = el('div', 'upbar');
          var fill = el('i');
          bar.appendChild(fill);
          row.appendChild(top);
          row.appendChild(bar);
          queue.appendChild(row);

          uploadOne(f, function (p) {
            var v = Math.max(1, Math.round(p * 100));
            pc.textContent = v + '%';
            fill.style.width = v + '%';
          }).then(function () {
            fill.style.width = '100%';
            pc.textContent = '100%';
            row.classList.add('is-done');
            global.UI.toast(L('Uploaded', '已上传') + ' — ' + f.name, 'ok');
            setTimeout(function () { row.remove(); }, 900);
            load();
          }).catch(function (err) {
            row.classList.add('is-fail');
            pc.textContent = L('failed', '失败');
            global.UI.toast(friendlyError(err), 'warn');
          });
        });
      }

      function paintMeter() {
        var pct = quota ? Math.min(100, (used / quota) * 100) : 0;
        meterFill.style.width = Math.max(pct, used ? 1.5 : 0) + '%';
        meterText.textContent = fmtBytes(used) + ' / ' + fmtBytes(quota || 0);
      }

      function rowFor(f) {
        var r = el('div', 'filerow');
        var ex = el('div', 'filerow__ext', extOf(f.name));
        ex.style.background = tintFor(f.name) + '1a';
        ex.style.color = tintFor(f.name);
        r.appendChild(ex);

        var meta = el('div', 'filerow__meta');
        var nm = el('div', 'filerow__name', f.name);
        nm.title = f.name;
        meta.appendChild(nm);
        meta.appendChild(el('div', 'filerow__sub', fmtBytes(f.size) + SEP(' · ') + when(f.at)));
        r.appendChild(meta);

        var dl = el('button', 'btn btn--sm btn--primary');
        dl.type = 'button';
        dl.setAttribute('aria-label', T('xfer_download') + ' ' + f.name);
        dl.appendChild(global.UI.icon('download', 14));
        dl.appendChild(el('span', 'btn__label', ' ' + T('xfer_download')));
        dl.addEventListener('click', function () { saveBlob(f); });
        r.appendChild(dl);

        var del = el('button', 'iconbtn iconbtn--danger');
        del.type = 'button';
        del.title = T('xfer_delete');
        del.setAttribute('aria-label', T('xfer_delete'));
        del.appendChild(global.UI.icon('trash', 15));
        del.addEventListener('click', function () {
          del.disabled = true;
          api('/api/files/delete', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code: code(), id: f.id })
          }).then(function (r) { return r.json(); }).then(function (r) {
            if (r && r.ok) {
              global.UI.toast(L('Deleted', '已删除'), 'ok');
              load();
            } else {
              del.disabled = false;
              global.UI.toast(L('Could not delete', '删除失败'), 'warn');
            }
          }).catch(function () {
            del.disabled = false;
            global.UI.toast(friendlyError(new Error('network')), 'warn');
          });
        });
        r.appendChild(del);
        return r;
      }

      function paintList() {
        listBody.innerHTML = '';
        if (!files.length) {
          listBody.appendChild(global.UI.empty(T('xfer_empty')));
          return;
        }
        files.forEach(function (f) { listBody.appendChild(rowFor(f)); });
      }

      function paintNoCode() {
        listBody.innerHTML = '';
        listBody.appendChild(global.UI.empty(T('xfer_no_code'), T('settings'), function () {
          global.App.go('settings');
        }));
        meterWrap.style.display = 'none';
        dz.style.display = 'none';
      }

      function paintOffline() {
        listBody.innerHTML = '';
        listBody.appendChild(global.UI.empty(T('xfer_offline')));
        meterText.textContent = '';
        meterFill.style.width = '0%';
      }

      function load(showSpinner) {
        if (!code()) { paintNoCode(); return; }
        if (showSpinner) listBody.classList.add('is-loading');
        api('/api/files/list?code=' + encodeURIComponent(code()))
          .then(function (r) { return r.json(); })
          .then(function (r) {
            listBody.classList.remove('is-loading');
            if (!r || !r.ok) throw new Error((r && r.error) || 'bad response');
            files = r.files || [];
            used = r.used || 0;
            quota = r.quotaBytes || 0;
            maxFile = r.maxFile || maxFile;
            paintMeter();
            paintList();
          })
          .catch(function () {
            listBody.classList.remove('is-loading');
            paintOffline();
          });
      }

      load();
      return frag;
    }
  });
})(window);
