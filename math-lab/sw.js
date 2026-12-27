/* ===== 그림 수학 실험실 · service worker =====
 * 앱 껍데기(정적 파일)를 캐시해서 인터넷이 없어도 열리고 쓸 수 있게 함.
 * 화면 이동(HTML)도, 같은 출처의 JS/CSS도 "네트워크 우선 → 실패하면 캐시"라서
 * 업데이트한 파일이 바로 반영되고, 오프라인일 때만 캐시를 씀.
 * Firebase 등 다른 출처 요청은 건드리지 않음.
 */
var CACHE_NAME = "mathlab-v6";
var ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./data.js",
  "./visuals.js",
  "./islands.js",
  "./labs-basic.js",
  "./labs-g3.js",
  "./labs-g3-vert.js",
  "./labs-g3-vert-games.js",
  "./app.js",
  "./manifest.json",
  "./icons/icon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      // HTTP 캐시(최대 10분)에 남은 옛 파일을 받지 않도록 cache: "reload"로 새로 받음
      return Promise.all(ASSETS.map(function (url) {
        return fetch(new Request(url, { cache: "reload" })).then(function (res) {
          if (!res || !res.ok) throw new Error("precache failed: " + url);
          return cache.put(url, res);
        });
      }));
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE_NAME; }).map(function (k) {
        return caches.delete(k);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      }).catch(function () {
        return caches.match(req).then(function (hit) {
          return hit || caches.match("./index.html");
        });
      })
    );
    return;
  }

  event.respondWith(
    fetch(req).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        if (hit) return hit;
        if (req.mode === "navigate") return caches.match("./index.html");
        return new Response("", { status: 503, statusText: "offline" });
      });
    })
  );
});
