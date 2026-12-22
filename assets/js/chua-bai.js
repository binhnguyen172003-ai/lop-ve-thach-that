// CHỮA BÀI TRÊN ẢNH + ALBUM TIẾN BỘ. Chỉ tải khi bấm xem, để trang chính không nặng thêm.
// Ảnh gốc và bản ĐÃ CHỮA đều nằm trên Drive của lớp; web không lưu ảnh nào.
// Ảnh nằm trên Drive của lớp, web lấy qua mã Apps Script. Nét chữa chỉ là toạ độ (vài KB), vẽ đè lên ảnh lúc xem.
export const MAU_NET = { d: "#ff3b30", v: "#ffd60a", x: "#32d1ff" };
const TOI_DA = 8000;   // ký tự cho mỗi ảnh, khoảng 100 nét
/* ---------- Nét vẽ ↔ chữ: "d12,30,14,33;v…" (toạ độ 0–999 theo chiều rộng, chiều cao ảnh) ---------- */
export const maNet = ds => ds.map(n => n.m + n.p.join(",")).join(";");
export const giaiNet = s => String(s || "").split(";").filter(Boolean).map(t => ({ m: MAU_NET[t[0]] ? t[0] : "d", p: t.slice(1).split(",").map(Number) })).filter(n => n.p.length >= 2 && n.p.length % 2 === 0 && n.p.every(v => v >= 0 && v <= 999));
export const coNet = ve => Object.values(ve || {}).some(s => giaiNet(s).length);
// Các bài trong album: mỗi lần nộp là một ô, lấy ảnh đầu; ds từ máy chủ đã xếp mới nhất trước
export function gomAlbum(ds, mon = "") {
  const o = new Map(); [...ds].filter(a => !mon || a.mon === mon).sort((a, b) => a.t - b.t).forEach(a => { const k = a.bai + "|" + new Date(a.t + 7 * 36e5).toISOString().slice(0, 10); if (!o.has(k)) o.set(k, { ...a, so: 1 }); else o.get(k).so++; });
  return [...o.values()].reverse();
}
const ngay = t => new Date(t).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", day: "numeric", month: "numeric", year: "numeric" });

export function taoChuaBai(c) {   // c: { esc, goi(o) → JSON máy chủ, moHop, toast, luu(hid, uid, d), tieuChi }
  const { esc } = c, KHO = "lvkv-anh-nho", nhoMay = new Map();
  /* Ảnh nhỏ giữ trên máy (tối đa 120 tấm) nên lần sau mở album không tải lại */
  const kho = async () => { try { return await caches.open(KHO); } catch (e) { return null; } };
  const khoa = (id, nho) => `/lvkv-anh/${nho ? "n" : "g"}/${id}`;
  async function layAnh(uid, ids, nho) {
    const ra = {}, thieu = [], k = nho && await kho();
    for (const id of ids) {
      const kk = khoa(id, nho); if (nhoMay.has(kk)) { ra[id] = nhoMay.get(kk); continue; }
      const co = k && await k.match(kk).catch(() => null);
      if (co) { const u = URL.createObjectURL(await co.blob()); nhoMay.set(kk, u); ra[id] = u; } else thieu.push(id);
    }
    if (thieu.length) {
      const r = await c.goi({ viec: "anh", uid, ids: thieu, nho: nho ? 1 : 0 }); if (!r.ok) throw new Error(r.loi || "Chưa tải được ảnh.");
      for (const [id, b64] of Object.entries(r.anh || {})) {
        const b = new Blob([Uint8Array.from(atob(b64), x => x.charCodeAt(0))], { type: "image/jpeg" }), kk = khoa(id, nho), u = URL.createObjectURL(b); nhoMay.set(kk, u); ra[id] = u;
        if (k) try { await k.put(kk, new Response(b)); const ks = await k.keys(); for (const cu of ks.slice(0, Math.max(0, ks.length - 120))) await k.delete(cu); } catch (e) {}
      }
    }
    return ra;
  }
  const dsAnh = async (uid, hid) => { const r = await c.goi({ viec: "ds-anh", uid, ...(hid ? { hid } : {}) }); if (!r.ok) throw new Error(r.loi || "Chưa mở được."); return r.ds || []; };

  function veNet(cv, net) {
    const w = cv.width, h = cv.height, x = cv.getContext("2d"); x.clearRect(0, 0, w, h); x.lineCap = x.lineJoin = "round";
    net.forEach(n => { const P = i => [n.p[i] / 999 * w, n.p[i + 1] / 999 * h];
      for (const [mau, day] of [["rgba(0,0,0,.45)", w / 95], [MAU_NET[n.m], w / 150]]) { x.strokeStyle = mau; x.lineWidth = Math.max(2, day); x.beginPath(); x.moveTo(...P(0)); if (n.p.length === 2) x.lineTo(P(0)[0] + .1, P(0)[1]); for (let i = 2; i < n.p.length; i += 2) x.lineTo(...P(i)); x.stroke(); } });
  }
  // Ghép nét vào ảnh rồi gửi bản ĐÃ CHỮA về thư mục Drive của em
  async function guiDrive(uid, id, net) {
    const img = new Image(); img.src = (await layAnh(uid, [id], false))[id]; await img.decode();
    const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)), a = document.createElement("canvas"), n = document.createElement("canvas"); a.width = n.width = Math.round(img.naturalWidth * k); a.height = n.height = Math.round(img.naturalHeight * k);
    veNet(n, net); const x = a.getContext("2d"); x.drawImage(img, 0, 0, a.width, a.height); x.drawImage(n, 0, 0);
    let u; for (const q of [.85, .72, .58, .42]) { u = a.toDataURL("image/jpeg", q); if (u.length < 690000) break; }
    const r = await c.goi({ viec: "luu-chua", uid, id, anh: u }); if (!r.ok) throw new Error(r.loi || "Drive");
  }
  const khung = `<div class="cb-khung"><p class="muted cb-cho">Đang tải ảnh…</p></div>`;
  async function moAnh(hop, uid, id, net) {   // đặt ảnh gốc + lớp nét vào khung, trả canvas
    const k = hop.querySelector(".cb-khung"); k.innerHTML = `<p class="muted cb-cho">Đang tải ảnh…</p>`;
    const u = (await layAnh(uid, [id], false))[id]; if (!u) throw new Error("Không mở được ảnh này.");
    const img = new Image(); img.alt = "Bài vẽ"; img.src = u; await img.decode(); if (!k.isConnected) return null;
    const cv = document.createElement("canvas"); cv.width = 1000; cv.height = Math.round(1000 * img.naturalHeight / img.naturalWidth); cv.setAttribute("aria-hidden", "true");
    const o = document.createElement("div"); o.className = "cb-anh"; o.style.setProperty("--ti", img.naturalWidth / img.naturalHeight); o.append(img, cv); k.replaceChildren(o); veNet(cv, net); return cv;
  }
  const tabAnh = (ds, chon) => ds.length > 1 ? `<div class="cb-tab" role="group" aria-label="Chọn ảnh">${ds.map((a, i) => `<button type="button" class="btn small" data-cb-anh="${i}" aria-pressed="${i === chon}">Ảnh ${i + 1}</button>`).join("")}</div>` : "";
  const loiRa = (hop, e) => { const k = hop.querySelector(".cb-khung"); if (k) k.innerHTML = `<p class="cb-cho">${esc(e.message || "Chưa tải được ảnh. Kiểm tra mạng rồi thử lại.")}</p>`; };

  /* Giáo viên: khoanh, vẽ lên ảnh rồi duyệt Đạt hoặc yêu cầu sửa */
  async function chua(hid, uid, tenBai, tenHv, fb = {}) {
    const h = c.moHop(`<div class="cb"><h3>${esc(tenHv)} <span class="muted">· ${esc(tenBai)}</span></h3><div class="cb-tren"></div>${khung}
      <div class="cb-but" role="group" aria-label="Bút chữa">${Object.entries({ d: "Đỏ", v: "Vàng", x: "Xanh" }).map(([m, t]) => `<button type="button" class="cb-mau" data-cb-mau="${m}" aria-pressed="${m === "d"}" aria-label="Bút ${t.toLowerCase()}"><i style="background:${MAU_NET[m]}"></i></button>`).join("")}<button type="button" class="btn small" data-cb-lui>Bỏ nét cuối</button><button type="button" class="btn small" data-cb-xoa>Xoá hết nét</button></div>
      <p class="muted cb-goi">Dùng một ngón tay hoặc bút để vẽ lên bài.</p>
      <div class="cb-tc"><span>Chỗ chưa đạt:</span>${c.tieuChi.map(([m, t]) => `<button type="button" class="kb-tc" data-cb-tc="${m}" aria-pressed="${!!(fb.tieuChi && fb.tieuChi[m] === false)}">${t}</button>`).join("")}</div>
      <label>Lời nhận xét<textarea rows="2" maxlength="300" data-cb-nx placeholder="VD: Trục lọ đang nghiêng, xem chỗ anh khoanh đỏ">${esc(fb.nhanXet || "")}</textarea></label>
      <div class="cb-gui"><button type="button" class="btn primary" data-cb-gui="dat">✓ Đạt</button><button type="button" class="btn" data-cb-gui="lamlai">Yêu cầu sửa</button><button type="button" class="linkish" data-cb-album>Xem album của em này</button></div><p class="status" role="status"></p></div>`, "Chữa bài");
    const el = h.el.querySelector(".cb"), st = el.querySelector(".status"); let ds = [], i = 0, cv = null, mau = "d", doi = false; const net = {}, cham = new Set();   // cham: ảnh vừa vẽ trong lần này
    h.chanDong = () => doi ? "Nét chữa chưa gửi." : "";
    Object.entries(fb.ve || {}).forEach(([id, s]) => { net[id] = giaiNet(s); });
    const mo = async n => { i = n; cv = null; el.querySelector(".cb-tren").innerHTML = tabAnh(ds, i); el.querySelectorAll("[data-cb-anh]").forEach(b => b.onclick = () => mo(+b.dataset.cbAnh));
      try { const moi = await moAnh(el, uid, ds[n].id, net[ds[n].id] || []); if (i !== n || !moi) return; cv = moi; ganBut(); } catch (e) { loiRa(el, e); } };
    function ganBut() {
      const id = ds[i].id, tam = cv; let dang = null;
      const diem = e => { const r = tam.getBoundingClientRect(), k = (v, a, b) => Math.max(0, Math.min(999, Math.round((v - a) / b * 999))); return [k(e.clientX, r.left, r.width), k(e.clientY, r.top, r.height)]; };
      tam.onpointerdown = e => { if (dang || e.button) return; if (maNet(net[id] || []).length > TOI_DA) return c.toast("Ảnh này đã nhiều nét, xoá bớt rồi vẽ tiếp.", "err"); tam.setPointerCapture(e.pointerId); dang = { m: mau, p: diem(e) }; (net[id] ||= []).push(dang); doi = true; cham.add(id); veNet(tam, net[id]); };
      tam.onpointermove = e => { if (!dang) return; const [x, y] = diem(e), n = dang.p.length; if (Math.hypot(x - dang.p[n - 2], y - dang.p[n - 1]) < 7) return; dang.p.push(x, y); veNet(tam, net[id]); };
      tam.onpointerup = tam.onpointercancel = () => { dang = null; };
    }
    el.querySelectorAll("[data-cb-mau]").forEach(b => b.onclick = () => { mau = b.dataset.cbMau; el.querySelectorAll("[data-cb-mau]").forEach(x => x.setAttribute("aria-pressed", x === b)); });
    const bo = f => { const id = ds[i] && ds[i].id; if (!cv || !(net[id] || []).length) return; f(net[id]); doi = true; cham.add(id); veNet(cv, net[id]); };
    el.querySelector("[data-cb-lui]").onclick = () => bo(a => a.pop()); el.querySelector("[data-cb-xoa]").onclick = () => bo(a => { a.length = 0; });
    el.querySelectorAll("[data-cb-tc]").forEach(b => b.onclick = () => b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true"));
    el.querySelector("[data-cb-album]").onclick = () => album(uid, tenHv);
    el.querySelectorAll("[data-cb-gui]").forEach(b => b.onclick = async () => {
      const dat = b.dataset.cbGui === "dat", sai = [...el.querySelectorAll('[data-cb-tc][aria-pressed="true"]')].map(x => x.dataset.cbTc);
      if (!dat && !sai.length) { st.textContent = "Chọn ít nhất một chỗ chưa đạt."; return; }
      const nut = el.querySelectorAll("[data-cb-gui]"); nut.forEach(x => x.disabled = true); st.textContent = "Đang gửi…";
      // Nét của lần nộp trước (đã sửa rồi) thì bỏ, để em chỉ thấy phần chữa mới
      const moc = ds.length ? ds[0].t - 15 * 6e4 : 0, cu = new Set(ds.filter(a => a.t < moc && !cham.has(a.id)).map(a => a.id));
      try { await c.luu(hid, uid, { tieuChi: Object.fromEntries(c.tieuChi.map(([m]) => [m, dat || !sai.includes(m)])), trangThai: dat ? "dat" : "lamlai", nhanXet: el.querySelector("[data-cb-nx]").value.trim(), ve: Object.fromEntries(Object.entries(net).map(([id, n]) => [id, cu.has(id) ? "" : maNet(n)])) });
        doi = false; c.toast(dat ? "Đã gửi bài chữa, duyệt Đạt ✓" : "Đã gửi bài chữa, em sẽ sửa lại ✓"); h.dong();
        // Nhận xét đã tới em; bản ảnh lên Drive chạy tiếp phía sau
        const can = [...cham].filter(id => (net[id] || []).length); if (can.length) (async () => { try { for (const id of can) await guiDrive(uid, id, net[id]); c.toast("Bản đã chữa nằm trong thư mục Drive của em ✓"); } catch (e) { c.toast("Em đã nhận bài chữa, nhưng chưa lưu được bản ảnh lên Drive.", "err"); } })(); }
      catch (e) { nut.forEach(x => x.disabled = false); st.textContent = "Chưa gửi được. Nét chữa vẫn còn, kiểm tra mạng rồi bấm lại."; }
    });
    try { ds = await dsAnh(uid, hid); if (!ds.length) throw new Error("Bài này không có ảnh trên Drive của lớp."); await mo(0); } catch (e) { loiRa(el, e); }
  }
  /* Học viên: xem anh chị khoanh chỗ nào */
  async function xem(hid, uid, tenBai, fb) {
    const id0 = Object.keys(fb.ve || {}).filter(id => giaiNet(fb.ve[id]).length), h = c.moHop(`<div class="cb"><h3>Bài đã chữa <span class="muted">· ${esc(tenBai)}</span></h3><div class="cb-tren"></div>${khung}${fb.nhanXet ? `<p class="cb-loi"><b>${esc(fb.nguoiCham || "Anh chị")}:</b> ${esc(fb.nhanXet)}</p>` : ""}<div class="cb-gui"><button type="button" class="btn small" data-cb-an aria-pressed="false">Ẩn nét chữa</button></div></div>`, "Bài đã chữa");
    const el = h.el.querySelector(".cb"), ds = id0.map(id => ({ id })); let cv = null, an = false;
    const nut = el.querySelector("[data-cb-an]"); nut.onclick = () => { an = !an; nut.textContent = an ? "Hiện nét chữa" : "Ẩn nét chữa"; nut.setAttribute("aria-pressed", an); if (cv) cv.style.visibility = an ? "hidden" : ""; };
    let luot = 0; const mo = async n => { const lan = ++luot; el.querySelector(".cb-tren").innerHTML = tabAnh(ds, n); el.querySelectorAll("[data-cb-anh]").forEach(b => b.onclick = () => mo(+b.dataset.cbAnh)); try { const m = await moAnh(el, uid, ds[n].id, giaiNet(fb.ve[ds[n].id])); if (lan === luot && m) { cv = m; cv.style.visibility = an ? "hidden" : ""; } } catch (e) { loiRa(el, e); } };
    if (ds.length) await mo(0);
  }
  /* Album: bài đầu cạnh bài mới nhất, rồi các bài khác, mỗi lượt 6 ảnh nhỏ */
  async function album(uid, ten) {
    const h = c.moHop(`<div class="cb"><h3>${ten ? `Album của ${esc(ten)}` : "Album tiến bộ của em"}</h3><div class="cb-al"><p class="muted">Đang mở album…</p></div></div>`, "Album tiến bộ"), el = h.el.querySelector(".cb-al");
    let ds; try { ds = await dsAnh(uid); } catch (e) { el.innerHTML = `<p>${esc(e.message)}</p>`; return; }
    if (!ds.length) { el.innerHTML = `<p class="muted">Chưa có ảnh nào. Bài nộp bằng ảnh trên web sẽ tự vào đây.</p>`; return; }
    const cacMon = [...new Set(ds.map(a => a.mon).filter(Boolean))]; let mon = "";
    const o = a => `<button type="button" class="cb-o" data-cb-xem="${esc(a.id)}"><span class="cb-nho"><img data-cb-nho="${esc(a.id)}" alt="${esc(a.bai)}"></span><b>${esc(a.bai)}</b><small>${ngay(a.t)}${a.so > 1 ? ` · ${a.so} ảnh` : ""}</small></button>`;
    const nap = async goc => { const im = [...goc.querySelectorAll("img[data-cb-nho]:not([src])")];
      for (let i = 0; i < im.length; i += 6) { const nhom = im.slice(i, i + 6); try { const r = await layAnh(uid, [...new Set(nhom.map(x => x.dataset.cbNho))], true); nhom.forEach(x => { if (r[x.dataset.cbNho]) x.src = r[x.dataset.cbNho]; else x.parentElement.textContent = "Không mở được"; }); } catch (e) { nhom.forEach(x => { x.parentElement.textContent = "Chưa tải được"; }); } } };
    const ganXem = goc => goc.querySelectorAll("[data-cb-xem]").forEach(b => { b.onclick = async () => { const x = c.moHop(`<div class="cb">${khung}</div>`, "Xem ảnh"), e = x.el.querySelector(".cb"); try { await moAnh(e, uid, b.dataset.cbXem, []); } catch (er) { loiRa(e, er); } }; });
    const ve = () => { const g = gomAlbum(ds, mon), dau = g.at(-1), moi = g[0], giua = g.slice(1, -1); let hien = 0;
      el.innerHTML = `${cacMon.length > 1 ? `<div class="cb-tab" role="group" aria-label="Môn">${["", ...cacMon].map(m => `<button type="button" class="btn small" data-cb-mon="${esc(m)}" aria-pressed="${m === mon}">${esc(m || "Tất cả")}</button>`).join("")}</div>` : ""}
        ${g.length > 1 ? `<div class="cb-ss"><div><p class="eyebrow">Bài đầu tiên</p>${o(dau)}</div><div><p class="eyebrow">Mới nhất</p>${o(moi)}</div></div>` : `<div class="cb-ss"><div>${o(moi)}</div></div><p class="muted">Nộp thêm bài để so trước và sau.</p>`}
        <div class="cb-luoi"></div><button type="button" class="btn small" data-cb-them hidden></button>`;
      const luoi = el.querySelector(".cb-luoi"), them = el.querySelector("[data-cb-them]");
      const tiep = () => { const t = document.createElement("template"); t.innerHTML = giua.slice(hien, hien + 6).map(o).join(""); luoi.append(t.content); hien += 6; them.hidden = hien >= giua.length; them.textContent = `Xem thêm ${giua.length - hien} bài`; ganXem(luoi); nap(luoi); };
      ganXem(el); nap(el.querySelector(".cb-ss")); if (giua.length) { them.hidden = false; them.textContent = `Xem ${giua.length} bài ở giữa`; them.onclick = tiep; }
      el.querySelectorAll("[data-cb-mon]").forEach(b => b.onclick = () => { mon = b.dataset.cbMon; ve(); }); };
    ve();
  }
  const donSach = async () => { nhoMay.forEach(u => URL.revokeObjectURL(u)); nhoMay.clear(); try { await caches.delete(KHO); } catch (e) {} };
  return { chua, xem, album, donSach };
}
