/* Sam's Planner — service worker.
   Goal: the app shell loads instantly and works with no network, while every
   piece of *data* always goes straight to the network (never through the cache).

   Strategy per request kind:
     - navigation (the HTML document)  -> network first, cache fallback  (never stale shell)
     - same-origin static assets       -> cache first, revalidate in background (stale-while-revalidate)
     - sync API / cloud endpoints      -> passthrough, never cached
     - cross-origin (CDN SDK, fonts)   -> stale-while-revalidate runtime cache
*/
'use strict';

/* Bump this whenever the shell itself changes shape — a new boot asset, a
   new icon. Activate deletes every cache whose name is not the current pair, so
   the bump is what forces a clean re-precache instead of relying on the
   network-first path to refresh each file one by one. */
var VERSION = 'sp-v930-20261213150';
var BUILD = '2026-12-13.150';
var SHELL_CACHE = VERSION + '-shell';
var RUNTIME_CACHE = VERSION + '-runtime';
var IN_FLIGHT = {};

function validResponse(res, kind) {
  if (!res || !res.ok) return false;
  var ct = String(res.headers && res.headers.get('content-type') || '').toLowerCase();
  if (kind === 'html') return ct.indexOf('text/html') !== -1;
  if (kind === 'js') return ct.indexOf('javascript') !== -1 || ct.indexOf('ecmascript') !== -1;
  if (kind === 'css') return ct.indexOf('text/css') !== -1;
  if (kind === 'bin') return ct.indexOf('text/html') === -1;
  return true;
}

function cleanResponse(res) {
  if (!res || !res.redirected) return res;
  try {
    return new Response(res.body, {
      status: res.status,
      statusText: res.statusText,
      headers: res.headers
    });
  } catch (e) { return res; }
}

function fetchDeduped(cacheKey, req, kind) {
  if (IN_FLIGHT[cacheKey]) {
    return IN_FLIGHT[cacheKey].then(function (r) { return r.clone(); });
  }
  var p = fetch(accessRequest(req)).then(function (res) {
    var clean = cleanResponse(res);
    if (validResponse(clean, kind)) {
      var copy = clean.clone();
      caches.open(SHELL_CACHE).then(function (c) { c.put(cacheKey, copy); }).catch(function () {});
    }
    return clean;
  });
  IN_FLIGHT[cacheKey] = p;
  p.then(function () { delete IN_FLIGHT[cacheKey]; }, function () { delete IN_FLIGHT[cacheKey]; });
  return p.then(function (r) { return r.clone(); });
}

/* The worker itself is registered with the same public access parameter as the
   page. Reuse it for every same-origin network read so an expired access cookie
   cannot strand an installed iPad on an old shell. Cache keys stay unchanged. */
function accessUrl(raw) {
  try {
    var target = new URL(raw, self.location.href);
    var code = new URL(self.location.href).searchParams.get('sharecode');
    if (code && target.origin === self.location.origin && !target.searchParams.get('sharecode')) {
      target.searchParams.set('sharecode', code);
    }
    return target.href;
  } catch (e) { return String(raw || ''); }
}
function accessRequest(req) {
  var next = accessUrl(req.url);
  if (next === req.url) return req;
  /* Per Fetch spec, constructing new Request(url, existingReq) throws TypeError
     whenever existingReq.mode === 'navigate' (e.g. iframe navigation to
     folio/galaxy.html on sharecode-protected WorkBuddy hosts). */
  if (req.mode === 'navigate') {
    return new Request(next, {
      method: req.method,
      headers: req.headers,
      credentials: req.credentials,
      redirect: 'follow'
    });
  }
  try {
    return new Request(next, req);
  } catch (e) {
    return new Request(next, { credentials: req.credentials });
  }
}

/* A respondWith() promise that resolves to undefined kills the page with
   "FetchEvent respondWith(): Returned response is null" — seen on an iPad
   whose caches had been cleared while the network was unreachable. These
   two fallbacks guarantee the worker NEVER hands the browser nothing:
   documents get a real offline page (with a retry button), assets get an
   empty 504. */
function offlinePage() {
  return new Response('<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">'
    + '<meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<title>S-Planner</title>'
    + '<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;'
    + 'background:#0f1220;color:#f4f6fb;font-family:system-ui,-apple-system,sans-serif}'
    + 'div{max-width:340px;text-align:center;padding:24px}'
    + 'button{margin-top:16px;padding:12px 26px;border:0;border-radius:12px;background:#4f6df5;'
    + 'color:#fff;font-size:15px;font-weight:600;cursor:pointer}</style></head>'
    + '<body><div><h2 style="font-size:18px;margin:0 0 8px">暂时无法连接到服务器</h2>'
    + '<p style="opacity:.8;font-size:14px;line-height:1.7;margin:0">网络似乎不可用。你的课程、作业和成绩都安全地保存在本机，连接恢复后点重试即可进入。</p>'
    + '<button type="button" onclick="location.reload()">重试</button></div></body></html>',
    { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
function offlineAsset() {
  return new Response('', { status: 504, statusText: 'offline' });
}

/* Every cache read is scoped to THIS worker's two buckets. The global
   caches.match() searches every bucket on the origin, so a bucket left behind
   by an older build (activate has not run yet because this worker's successor
   is still waiting, or page code wrote into a stale bucket name) could answer
   with an old build's index.html or bundle: the app then "degraded" to an old
   version. Resolves to undefined on a miss, never rejects. */
function matchCurrent(key) {
  return caches.open(SHELL_CACHE).then(function (c) { return c.match(key); })
    .then(function (hit) {
      return hit || caches.open(RUNTIME_CACHE).then(function (c) { return c.match(key); });
    })
    .catch(function () { return undefined; });
}

/* The ?v= build a request asks for, or ''. */
function buildOf(url) {
  try { return new URL(url, self.location.href).searchParams.get('v') || ''; } catch (e) { return ''; }
}

/* The unversioned copy of a versioned asset carries the build it came from,
   so an offline fallback can never pair one build's index.html with another
   build's bundle. */
function tagBuild(res, build) {
  try {
    var headers = new Headers(res.headers);
    headers.set('X-SP-Build', build);
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers: headers });
  } catch (e) { return null; }
}
function sameBuild(hit, build) {
  return !!(hit && build && hit.headers && hit.headers.get('X-SP-Build') === build);
}

/* All three boot files must belong to one build before this worker can
   replace the installed shell. A proxy may return an older file with HTTP 200. */
var BOOT_FILES = ['css/app.min.css', 'js/build.js', 'js/halcyon-bundle.js'];
function shellRefs(html) {
  var refs = html.match(/(?:href|src)=["'](?:css|js)\/[^"']+["']/g) || [];
  return BOOT_FILES.map(function (file) {
    for (var i = 0; i < refs.length; i++) {
      var rel = refs[i].split(/["']/)[1].replace(/&amp;/g, '&');
      if (rel.split('?')[0] === file) return rel;
    }
    return '';
  });
}

function shellStamp(refs) {
  var stamp = buildOf(refs[0]);
  return /^\d{4}-\d{2}-\d{2}\.\d+$/.test(stamp) &&
    refs.every(function (rel) { return buildOf(rel) === stamp; }) ? stamp : '';
}

function newerBuild(stamp) {
  if (!stamp) return false;
  var a = stamp.split('.'), b = BUILD.split('.');
  return a[0] > b[0] || (a[0] === b[0] && Number(a[1]) > Number(b[1]));
}

async function precacheOne(cache, rel, required) {
  var abs = new URL(rel, self.location.href);
  var build = buildOf(abs.href);
  var kind = /\.js$/.test(abs.pathname) ? 'js' : /\.css$/.test(abs.pathname) ? 'css' : 'bin';
  var controller = new AbortController();
  var timer = setTimeout(function () { controller.abort(); }, 20000);
  try {
    var res = cleanResponse(await fetch(accessUrl(abs.href), {
      cache: required ? 'no-cache' : 'default', signal: controller.signal
    }));
    if (!validResponse(res, kind)) throw new Error('Missing shell asset: ' + abs.pathname);
    if (required) {
      var source = await res.clone().text();
      var marker = rel.indexOf('js/halcyon-bundle.js?') === 0 ? /__SHELL_BUILD\s*=\s*["']([\d.-]+)["']/ :
        kind === 'css' ? /^\/\* sp-build: ([\d.-]+) \*\// :
        /APP_BUILD\s*=\s*["']([\d.-]+)["']/;
      var match = marker.exec(source);
      if (!match || match[1] !== BUILD) throw new Error('Shell asset build mismatch: ' + abs.pathname);
    }
    if (build) await cache.put(abs.origin + abs.pathname, tagBuild(res.clone(), build));
    await cache.put(abs.href, res);
  } catch (err) {
    if (required) throw err;
  } finally {
    clearTimeout(timer);
  }
}

/* Endpoints that must always hit the live network. */
function isLiveOnly(url, req) {
  var p = url.pathname;
  if (url.origin !== self.location.origin) return true;             // CDN / API hosts
  /* Update checks must fetch the newest stamp, but the build.js EXECUTED by the
     cached shell must remain that shell's own version. Otherwise old code and a
     new stamp combine into a false "already current" state. */
  if (/\/build\.js$/.test(p) && (!req || req.destination !== 'script')) return true;
  if (/\/version\.json$/.test(p)) return true;
  return /\/api\//.test(p) || /\/rest\/v1\//.test(p) || /\/auth\/v1\//.test(p) ||
         /\/storage\/v1\//.test(p) || /\/realtime\//.test(p) || /\/functions\/v1\//.test(p);
}

async function installShell() {
  // A waiting worker activates automatically once the last window closes.
  // Reject an older deployment before that can happen, even with no page open.
  for (var key of await caches.keys()) {
    var newer = /^sp-v\w+-(\d{4})(\d{2})(\d{2})(\d+)-shell$/.exec(key);
    if (newer && newerBuild(newer[1] + '-' + newer[2] + '-' + newer[3] + '.' + newer[4])) {
      var other = await caches.open(key);
      if (await other.match('index.html')) throw new Error('A newer planner shell is installed');
    }
  }
  var res = cleanResponse(await fetch(accessUrl('index.html'), { cache: 'no-cache' }));
  if (!validResponse(res, 'html')) throw new Error('Missing planner shell');
  var refs = shellRefs(await res.clone().text());
  if (shellStamp(refs) !== BUILD) throw new Error('Planner shell build mismatch');
  var cache = await caches.open(SHELL_CACHE);
  /* Parallelize required boot asset fetches for fast (<2s) install & cold start. */
  await Promise.all(refs.map(function (rel) { return precacheOne(cache, rel, true); }));
  // Commit the launch page only after its entire bootstrap is available offline.
  await cache.put('index.html', res);
  await Promise.all(
    ['js/halcyon-tools.js', 'js/halcyon-release.js', 'folio/folio-bundle.js'].map(function (chunk) {
      return precacheOne(cache, chunk + '?v=' + BUILD, false);
    }).concat(
      ['manifest.webmanifest', 'icons/icon.svg', 'icons/favicon.svg', 'icons/icon-192.png'].map(function (extra) {
        return precacheOne(cache, extra, false);
      })
    )
  );
}

self.addEventListener('install', function (event) {
  event.waitUntil(installShell());
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k !== SHELL_CACHE && k !== RUNTIME_CACHE) return caches.delete(k);
        return null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('message', function (event) {
  var data = event.data || {};
  if (data.type === 'SKIP_WAITING') self.skipWaiting();
  if (data.type === 'GET_VERSION' && event.ports && event.ports[0]) event.ports[0].postMessage({ version: VERSION });
  if (data.type === 'CLEAR_CACHE') {
    event.waitUntil(caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { return caches.delete(k); }));
    }));
  }
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;                       // never touch writes
  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  /* 1. Data + auth + streaming endpoints: straight to the network. */
  if (isLiveOnly(url, req)) {
    /* API calls already carry access parameters from sync.js. Build/version
       files can also be script requests, so authorise those here as well. */
    if (url.origin === self.location.origin && !/\/(?:build\.js|version\.json)$/.test(url.pathname)) return;
    event.respondWith(fetch(accessRequest(req)).catch(function () {
      return new Response(JSON.stringify({ offline: true }), {
        status: 503, headers: { 'Content-Type': 'application/json' }
      });
    }));
    return;
  }

  /* 2. The document: CACHE FIRST, on purpose.
     This used to be network-first "so a new build is picked up immediately" —
     which is exactly the behaviour the update dialog exists to prevent. Every
     launch silently replaced the running app, so the prompt could only ever
     arrive after the fact, and a device could end up running new HTML against
     old scripts. The installed shell is the source of truth now; it changes
     only when the user taps Update now, which clears the caches and reloads.
     A first visit (nothing cached yet) still fetches and stores. */
  var shellDir = new URL('./', self.location.href).pathname;
  var isShell = url.origin === self.location.origin && (url.pathname === shellDir || url.pathname === shellDir + 'index.html');
  if (isShell || req.mode === 'navigate' || (req.headers.get('accept') || '').indexOf('text/html') !== -1) {
    /* Only the PLANNER shell is cache-first. This used to answer EVERY
       navigation with the cached index.html, so /folio/index.html loaded the
       planner instead of Folio — the extension looked like it never shipped.
       Any other document goes to the network first, with cache as the
       offline fallback. */
    if (!isShell) {
      /* Serve precached folio/galaxy.html cache-first for this exact SW VERSION
         so Notes opens instantaneously (<100ms) instead of stalling on throttled
         gateways. Every version bump wipes SHELL_CACHE cleanly. */
      if (/\/folio\/galaxy\.html$/.test(url.pathname)) {
        event.respondWith(
          caches.open(SHELL_CACHE).then(function (cache) {
            return cache.match('folio/galaxy.html').then(function (hit) {
              if (hit && validResponse(hit, 'html')) return hit;
              return fetchDeduped('folio/galaxy.html', req, 'html');
            });
          }).catch(function () {
            return matchCurrent('folio/galaxy.html').then(function (hit) {
              return (hit && validResponse(hit, 'html')) ? hit : offlinePage();
            });
          })
        );
        return;
      }
      var cachedDoc = function () {
        return matchCurrent(req).then(function (hit) {
          return hit || matchCurrent(url.origin + url.pathname);
        });
      };
      var network = fetch(accessRequest(req)).then(function (res) {
        /* Never store an error page as the offline copy of a document. */
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(SHELL_CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
          return res;
        }
        /* A 5xx or 404 while the host is deploying: the cached copy is better
           than the error page. Without one, show what the server sent. */
        return cachedDoc().then(function (hit) { return hit || res; }, function () { return res; });
      });
      event.respondWith(new Promise(function (resolve) {
        var settled = false;
        var slow = null;
        function finish(r) { if (!settled) { settled = true; clearTimeout(slow); resolve(r); } }
        /* A connection that is up but passes no data would otherwise wait for
           the browser's own navigation timeout. After 4 s, use the cached copy
           if there is one; the network answer still updates the cache. */
        slow = setTimeout(function () {
          cachedDoc().then(function (hit) { if (hit) finish(hit); }, function () {});
        }, 4000);
        network.then(finish, function () {
          cachedDoc().then(function (hit) { finish(hit || offlinePage()); },
                           function () { finish(offlinePage()); });
        });
      }));
      return;
    }
    event.respondWith(caches.open(SHELL_CACHE).then(async function (cache) {
      var installed = await cache.match('index.html');
      var updating = url.searchParams.has('u');
      if (installed && !updating) return installed;
      try {
        var res = cleanResponse(await fetch(accessRequest(req), { cache: updating ? 'no-store' : 'no-cache' }));
        if (!validResponse(res, 'html')) return installed || res;
        var stamp = shellStamp(shellRefs(await res.clone().text()));
        // Only installShell writes the launch page. A newer entry can boot
        // online while its own worker is installing; a stale proxy cannot
        // downgrade the installed entry during an explicit update reload.
        if (stamp === BUILD || newerBuild(stamp)) return res;
      } catch (e) { /* offline: reopen the installed shell */ }
      return installed || offlinePage();
    }).catch(offlinePage));
    return;
  }

  /* 3. Our own JS / CSS / icons.
     Two different cases, and the difference is the ?v= build stamp:

       versioned   cache first. The URL changes when the build changes, so a
                   cached copy can never be the wrong build — and this is what
                   makes the second load of the app effectively instant.
       unversioned network first, cache as the offline fallback. */
  if (url.origin === self.location.origin) {
    if (/\/folio\/galaxy-engine\.js$/.test(url.pathname)) {
      event.respondWith(
        caches.open(SHELL_CACHE).then(function (cache) {
          return cache.match('folio/galaxy-engine.js').then(function (hit) {
            if (hit && validResponse(hit, 'js')) return hit;
            return fetchDeduped('folio/galaxy-engine.js', req, 'js');
          });
        }).catch(function () {
          return matchCurrent('folio/galaxy-engine.js').then(function (hit) {
            return (hit && validResponse(hit, 'js')) ? hit : offlineAsset();
          });
        })
      );
      return;
    }
    if (/\/folio\/andromeda-m31\.bin$/.test(url.pathname)) {
      event.respondWith(
        caches.open(SHELL_CACHE).then(function (cache) {
          return cache.match('folio/andromeda-m31.bin').then(function (hit) {
            if (hit && validResponse(hit, 'bin')) return hit;
            return fetchDeduped('folio/andromeda-m31.bin', req, 'bin');
          });
        }).catch(function () {
          return matchCurrent('folio/andromeda-m31.bin').then(function (hit) {
            return (hit && validResponse(hit, 'bin')) ? hit : offlineAsset();
          });
        })
      );
      return;
    }
    if (/[?&]v=/.test(url.search)) {
      var assetKind = /\.js$/i.test(url.pathname) ? 'js' : (/\.css$/i.test(url.pathname) ? 'css' : 'any');
      event.respondWith(
        caches.open(SHELL_CACHE).then(function (cache) {
          return cache.match(req).then(function (hit) {
            if (hit && validResponse(hit, assetKind)) return hit;
            var wantBuild = buildOf(req.url);
            return fetch(accessRequest(req)).then(function (res) {
              if (validResponse(res, assetKind)) {
                var copy1 = res.clone();
                var copy2 = tagBuild(res.clone(), wantBuild);
                cache.put(req, copy1).catch(function () {});
                if (copy2) cache.put(url.origin + url.pathname, copy2).catch(function () {});
              }
              return res;
            }).catch(function () {
              /* Offline. The unversioned copy is used only when it is the
                 same build this page asked for: a different build's bundle
                 under a newer (or older) index.html is how a device ends up
                 running mixed or old code. */
              return matchCurrent(url.origin + url.pathname).then(function (h2) {
                return (sameBuild(h2, wantBuild) && validResponse(h2, assetKind))
                  ? h2 : new Response('', { status: 504, statusText: 'offline' });
              });
            });
          });
        })
      );
      return;
    }
    event.respondWith(
      fetch(accessRequest(req)).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(SHELL_CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
        }
        return res;
      }).catch(function () {
        /* Offline. The assets are precached WITHOUT the ?v= build stamp, so
           fall back to the unversioned entry before giving up — otherwise
           cache-busting would silently cost us offline support. */
        return matchCurrent(req).then(function (hit) {
          if (hit) return hit;
          return matchCurrent(url.origin + url.pathname);
        }).then(function (hit) {
          return hit || new Response('', { status: 504, statusText: 'offline' });
        });
      })
    );
    return;
  }

  /* 4. Cross-origin (the CDN SDK): cache first, refresh behind. */
  event.respondWith(
    matchCurrent(req).then(function (hit) {
      var network = fetch(accessRequest(req)).then(function (res) {
        if (res && (res.ok || res.type === 'opaque')) {
          var copy = res.clone();
          caches.open(RUNTIME_CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
        }
        return res;
      }).catch(function () { return hit; });
      return hit || network;
    })
  );
});
