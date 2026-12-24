// Bộ nhớ đệm giúp web mở tức thì ở lần sau và vẫn xem được khi mất mạng.
// Thường không cần sửa file này. Mỗi lần đưa web lên, mã phiên bản (?v=) đổi nên bản cũ tự bị thay.
const V = new URL(self.location.href).searchParams.get("v") || "dev";
const TRANG = "lvkv-trang-20261013fresh-" + V;      // file của web (theo phiên bản)
const THU_VIEN = "lvkv-thu-vien";     // thư viện Firebase + phông chữ (không bao giờ đổi)

self.addEventListener("install", e => {
  e.waitUntil(caches.open(TRANG).then(async c => {
    // Trang mất mạng phải có sẵn trước khi worker bắt đầu điều hướng.
    await c.add("./offline.html");
    await c.add("./assets/img/bia-1280.jpg");
    // Tải sẵn trang và các file nó cần, để lần mở sau khi cập nhật không đứng ở logo chờ mạng.
    try {
      const res = await fetch("./", { cache: "no-cache" }); if (!res.ok) throw 0;
      const html = await res.clone().text(); await c.put("./", res);
      const ds = new Set([...html.matchAll(/(?:href|src)="((?:assets|data|config)\/[^"]+\?v=[^"]+)"/g)].map(m => m[1]).filter(u => !/\.(jpe?g|webp)/.test(u)));
      const app = [...ds].find(u => u.startsWith("assets/js/app.js"));
      if (app) { const goc = new URL(app, self.registration.scope), js = await (await fetch(goc)).text();
        for (const m of js.matchAll(/(?:from|import)\s*\(?\s*"(\.{1,2}\/[^"]+\?v=[^"]+)"/g)) ds.add(new URL(m[1], goc).href); }
      await Promise.all([...ds].map(u => c.add(u).catch(() => {})));
    } catch (e) { await c.add("./").catch(() => {}); }
  }));
  self.skipWaiting();
});
self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    // Bắt đầu tải trang song song với lúc worker khởi động khi mở lại app.
    // Trình duyệt cũ vẫn dùng đường fetch thông thường.
    if (self.registration.navigationPreload) {
      await self.registration.navigationPreload.enable().catch(() => {});
    }
    const ks = await caches.keys();
    await Promise.all(ks.filter(k => k.startsWith("lvkv-trang-") && k !== TRANG).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

// Cache failures (quota/private browsing) must never turn a successful download into an error.
const luu = (event, ten, req, res) => {
  if (res && res.ok) {
    const copy = res.clone();
    event.waitUntil(caches.open(ten).then(cache => cache.put(req, copy)).catch(() => {}));
  }
  return res;
};
const docNho = (ten, req) => caches.open(ten).then(cache => cache.match(req)).catch(() => undefined);
const nhoTruoc = (event, ten, req) => docNho(ten, req).then(saved => saved || fetch(req).then(res => luu(event, ten, req, res)));
const nhoRoiCapNhat = (event, ten, req) => {
  const saved = docNho(ten, req);
  const fresh = fetch(req).then(res => luu(event, ten, req, res));
  event.waitUntil(fresh.catch(() => {}));
  return saved.then(res => res || fresh);
};

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.pathname.endsWith("/ban.txt")) return;   // mã bản mới nhất: luôn hỏi thẳng mạng

  // Trang riêng (Khối H, V, hai cơ sở): lấy thẳng từ mạng, không được lưu đè lên trang chủ.
  if (req.mode === "navigate" && url.origin === self.location.origin && /\/(luyen-thi-khoi|lop-ve)-(h|v|binh-phu|kim-quan)\//.test(url.pathname)) {
    e.respondWith((async () => {
      const preloaded = await e.preloadResponse?.catch(() => undefined);
      return preloaded || fetch(req).catch(() => caches.match("./offline.html"));
    })());
    return;
  }

  // Trang chính: lấy bản mới nhất; mất mạng thì mở bản đã lưu.
  if (req.mode === "navigate" && url.origin === self.location.origin) {
    e.respondWith((async () => {
      const matMang = async () => (await caches.match("./offline.html")) || (await caches.match("./"));
      const mang = (async () => {
        const preloaded = await e.preloadResponse?.catch(() => undefined);
        const res = preloaded?.ok ? preloaded : await fetch(req, { cache: "no-cache" });
        if (res.ok) { const c = res.clone(); e.waitUntil(caches.open(TRANG).then(x => x.put("./", c)).catch(() => {})); }
        return res;
      })();
      // Khi có mạng, dùng HTML mới ngay để không hiện giao diện cũ rồi bắt tải lại.
      // App cài trên màn hình chính (?app=1): mở thẳng bản đã lưu, không đứng ở logo chờ mạng. Bản lưu luôn cùng phiên bản với worker này.
      if (url.searchParams.has("app")) { const luu = await caches.match("./").catch(() => null); if (luu) { e.waitUntil(mang.catch(() => {})); return luu; } }
      // Mạng quá 1,2 giây chưa trả lời thì mở bản đã lưu, khỏi đứng ở logo; bản mới vẫn tải ngầm cho lần sau.
      const cham = new Promise(ok => setTimeout(async () => { const luu = await caches.match("./").catch(() => null); if (luu) ok(luu); }, 1200));
      e.waitUntil(mang.catch(() => {}));
      return Promise.race([mang.catch(async () => (await caches.match("./")) || matMang()), cham]);
    })());
    return;
  }
  if (url.origin === self.location.origin) {
    // File có mã phiên bản không bao giờ đổi nội dung → lấy từ bộ nhớ luôn.
    e.respondWith(url.searchParams.has("v") ? nhoTruoc(e, TRANG, req) : nhoRoiCapNhat(e, TRANG, req));
    return;
  }
  if (url.hostname === "www.gstatic.com" && url.pathname.startsWith("/firebasejs/")) { e.respondWith(nhoTruoc(e, THU_VIEN, req)); return; }
  if (url.hostname === "fonts.gstatic.com") { e.respondWith(nhoTruoc(e, THU_VIEN, req)); return; }
  if (url.hostname === "fonts.googleapis.com") { e.respondWith(nhoRoiCapNhat(e, THU_VIEN, req)); return; }
  // Còn lại (đăng nhập Google, dữ liệu Firestore, gửi email) đi thẳng, không đụng tới.
});

// Thông báo đẩy (lời nhắn sáng/tối của anh chị). Mã gửi dùng dạng chỉ-dữ-liệu: data.title, data.body, data.link.
self.addEventListener("push", e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { data: { body: e.data && e.data.text() } }; }
  const n = Object.assign({}, d.notification || {}, d.data || {});
  e.waitUntil(self.registration.showNotification(n.title || "Học Vẽ Không Vui", { body: n.body || "", icon: "assets/img/icon-192.png", badge: "assets/img/icon-192.png", tag: n.tag || "anh-nhan", data: { link: n.link || "./" } }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const link = new URL((e.notification.data && e.notification.data.link) || "./", self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(ds => { const c = ds.find(x => x.url.startsWith(self.registration.scope)); return c ? c.navigate(link).then(w => (w || c).focus()).catch(() => c.focus()) : self.clients.openWindow(link); }));
});
