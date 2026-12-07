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

/* Bump this whenever the shell itself changes shape — a new asset in SHELL, a
   new icon. Activate deletes every cache whose name is not the current pair, so
   the bump is what forces a clean re-precache instead of relying on the
   network-first path to refresh each file one by one. */
var VERSION = 'sp-v900-111';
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

var SHELL = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/app.min.css',
  'css/app.css',
  'js/build.js',
  'js/halcyon-bundle.js',
  'folio/folio-bundle.js',
  'js/release.js',
  'js/i18n.js',
  'js/util.js',
  'js/logo.js',
  'js/calc.js',
  'js/shsid-gpa.js',
  'js/scicalc.js',
  'js/store.js',
  'js/sync.js',
  'js/ui.js',
  'js/theme.js',
  'js/e67.js',
  'js/forms.js',
  'js/views.js',
  'js/tools.js',
  'js/tools-math.js',
  'js/tools-learn.js',
  'js/tools-extra.js',
  'js/folio-host.js',
  'folio/folio.js',
  'folio/export.js',
  'folio/editor.js',
  'folio/editor.css',
  'folio/v8.css',
  'folio/galaxy.html',
  'folio/galaxy-engine.js',
  'folio/andromeda-m31.bin',

  'js/transfer.js',
  'js/app.js',
  'icons/icon.svg',
  'icons/favicon.svg',
  'icons/icon-192.png'
  /* icon-512 / maskable are deliberately NOT precached: nothing in the shell
     paints them, and they are 110 KB that a phone paid for on first install. */
];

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

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(SHELL_CACHE).then(function (cache) {
      /* Install only the tiny root HTML document synchronously so activation
         completes in <0.5s even on throttled cloud proxies — NEVER fire 34
         simultaneous no-cache downloads that starve Notes Galaxy and Sync!
         Every ?v= shell script, stylesheet, and Notes Galaxy asset is stored
         into SHELL_CACHE cleanly on first fetch or sequential idle warm-up. */
      return fetch(accessUrl('index.html'), { cache: 'no-cache' }).then(function (res) {
        var clean = cleanResponse(res);
        if (validResponse(clean, 'html')) return cache.put('index.html', clean);
      }).catch(function () { /* offline install — keep going */ });
    })
    /* Deliberately NO skipWaiting() here.
       A worker left in `waiting` signals that a newer build is ready; app.js
       offers Update now / Later, and only a click posts SKIP_WAITING. */
  );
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
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').indexOf('text/html') !== -1) {
    /* Only the PLANNER shell is cache-first. This used to answer EVERY
       navigation with the cached index.html, so /folio/index.html loaded the
       planner instead of Folio — the extension looked like it never shipped.
       Any other document goes to the network first, with cache as the
       offline fallback. */
    if (url.pathname !== '/' && url.pathname !== '/index.html') {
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
            return caches.match('folio/galaxy.html').then(function (hit) {
              return (hit && validResponse(hit, 'html')) ? hit : offlinePage();
            });
          })
        );
        return;
      }
      event.respondWith(
        fetch(accessRequest(req)).then(function (res) {
          var copy = res.clone();
          caches.open(SHELL_CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
          return res;
        }).catch(function () {
          return caches.match(req).then(function (hit) {
            return hit || caches.match(url.origin + url.pathname);
          }).then(function (hit) {
            return hit || offlinePage();
          });
        })
      );
      return;
    }
    /* An explicit ?u= update reload must NEVER be answered from an old cache bucket. */
    if (url.searchParams.has('u')) {
      event.respondWith(
        fetch(accessRequest(req), { cache: 'no-store' }).then(function (res) {
          if (res && res.ok) {
            var copy = res.clone();
            caches.open(SHELL_CACHE).then(function (c) { c.put('index.html', copy); }).catch(function () {});
          }
          return res;
        }).catch(function () {
          return caches.open(SHELL_CACHE).then(function (c) { return c.match('index.html'); })
            .then(function (hit) { return hit || caches.match('index.html') || offlinePage(); });
        })
      );
      return;
    }
    event.respondWith(
      caches.open(SHELL_CACHE).then(function (cache) {
        return cache.match('index.html').then(function (hit) {
          if (hit) return hit;
          return fetch(accessRequest(req), { cache: 'no-cache' }).then(function (res) {
            if (res && res.ok) {
              var copy = res.clone();
              cache.put('index.html', copy).catch(function () {});
            }
            return res;
          });
        });
      }).catch(function () {
        return caches.match(req).then(function (hit) {
          return hit || caches.match('index.html');
        }).then(function (hit) {
          return hit || caches.match('./');
        }).then(function (hit) {
          /* The one case that used to be fatal: nothing cached, no network.
             Give the user the offline page, never a null response. */
          return hit || offlinePage();
        });
      })
    );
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
          return caches.match('folio/galaxy-engine.js').then(function (hit) {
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
          return caches.match('folio/andromeda-m31.bin').then(function (hit) {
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
            return fetch(accessRequest(req)).then(function (res) {
              if (validResponse(res, assetKind)) {
                var copy1 = res.clone();
                var copy2 = res.clone();
                cache.put(req, copy1).catch(function () {});
                cache.put(url.origin + url.pathname, copy2).catch(function () {});
              }
              return res;
            }).catch(function () {
              return cache.match(url.origin + url.pathname).then(function (h2) {
                return h2 || caches.match(url.origin + url.pathname);
              }).then(function (h2) {
                return h2 || new Response('', { status: 504, statusText: 'offline' });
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
        return caches.match(req).then(function (hit) {
          if (hit) return hit;
          return caches.match(url.origin + url.pathname);
        }).then(function (hit) {
          return hit || new Response('', { status: 504, statusText: 'offline' });
        });
      })
    );
    return;
  }

  /* 4. Cross-origin (the CDN SDK): cache first, refresh behind. */
  event.respondWith(
    caches.match(req).then(function (hit) {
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
