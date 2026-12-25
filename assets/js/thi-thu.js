// THI THỬ, nằm đầu trang Đề thi. Hai cách thi, chung một phòng thi:
//  1. Thi thử của lớp: anh chị đặt giờ (bảng thithu). Phòng mở trước 15 phút, đúng giờ mới hiện đề, cả lớp hết giờ cùng lúc. Nộp ảnh bài (bảng thithubai), anh chị chấm, có lịch và video sửa bài.
//  2. Tự luyện: bấm giờ với bất kỳ đề nào trong kho. Chỉ nhớ trên máy của em, tải lại trang đồng hồ vẫn chạy tiếp.
const PHUT = 60000, TRUOC = 15 * PHUT, NOP_TRE = 20 * PHUT, MAY = "tt-phong";   // NOP_TRE: thời gian chụp và gửi ảnh sau khi hết giờ
export const MON_THI = ["Hình hoạ", "Bố cục màu", "Mỹ thuật 2"];
/* Trạng thái một đợt thi của lớp: chua (chưa mở phòng) · phong (mở phòng, chưa phát đề) · thi · nop (hết giờ, còn nhận ảnh) · xong */
export const trangThai = (t, bay) => { const b = Number(t.moTu) || 0, k = b + (Number(t.phut) || 0) * PHUT; return bay < b - TRUOC ? "chua" : bay < b ? "phong" : bay < k ? "thi" : bay < k + NOP_TRE ? "nop" : "xong"; };
export const dongHo = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600); return `${h}:${String(Math.floor(s / 60) % 60).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };
/* Mốc nhắc trong lúc thi: nửa giờ, còn 30 phút, còn 10 phút. Trả lời nhắc vừa chạm tới, không có thì "" */
export const nhacGio = (con, tong) => con <= 10 * PHUT ? "Còn 10 phút cuối, xem lại toàn bài." : con <= 30 * PHUT && tong > 60 * PHUT ? "Còn 30 phút, dồn vào phần chưa xong." : con <= tong / 2 ? "Đã qua nửa giờ thi." : "";
const NGAY = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", weekday: "long", day: "numeric", month: "numeric" }), GIO = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", hour12: false });
const gio = t => GIO.format(new Date(t)), ngay = t => NGAY.format(new Date(t)), luc = t => `${gio(t)}, ${ngay(t)}`, tuO = v => Date.parse(v + ":00+07:00"), raO = t => new Date(t + 7 * 36e5).toISOString().slice(0, 16);
const httpsDung = v => /^https:\/\/[^\s"<>]+$/.test(v || "");

export function taoThiThu(goc, c) {   // c: { esc, moHop, toast, nenAnh, ai() → { mail, ten, laGV, laQL }, fs() → hàm Firestore + db, de: { giay(d), theoMa(ma), tatCa } }
  const { esc, moHop, toast } = c; let dot = null, loi = false, huy = null, bai = {}, hen = 0, cho = 0, phong = null, khoaMan = null, hetCu = false;
  const doc = () => { try { return JSON.parse(localStorage.getItem(MAY)); } catch (e) { return null; } }, ghi = v => { try { v ? localStorage.setItem(MAY, JSON.stringify(v)) : localStorage.removeItem(MAY); } catch (e) {} };
  const tuLuyen = () => { const t = doc(); if (!t || !c.de.theoMa(t.ma)) return null; if (Date.now() > t.het + 3 * 36e5) { ghi(null); return null; } return t; };

  /* ---------- Thẻ đầu trang ---------- */
  const NHAN = { chua: "Sắp thi", phong: "Phòng đang mở", thi: "Đang thi", nop: "Hết giờ, đang nhận bài", xong: "Đã xong" };
  function the(t) {
    const { laGV, laQL, mail } = c.ai(), s = trangThai(t, Date.now()), b = bai[t.id], cham = b?.cham, nut = [];
    if (!laGV) { if (s === "phong" || s === "thi") nut.push(b?.nop ? "" : `<button type="button" class="btn primary" data-tt-vao="${esc(t.id)}">Vào phòng thi</button>`); if (s === "nop" && !b?.nop) nut.push(`<button type="button" class="btn primary" data-tt-vao="${esc(t.id)}">Nộp bài</button>`); }
    if (laGV || s === "nop" || s === "xong") nut.push(`<button type="button" class="btn small" data-tt-de="${esc(t.id)}">Xem đề</button>`);
    if (httpsDung(t.video)) nut.push(`<a class="btn small" href="${esc(t.video)}" target="_blank" rel="noopener">Video sửa bài ↗</a>`);
    if (laGV) nut.push(`<button type="button" class="btn small" data-tt-bai="${esc(t.id)}">Bài đã nộp</button>`); if (laQL || laGV && t.nguoi === mail) nut.push(`<button type="button" class="btn small" data-tt-sua="${esc(t.id)}">Sửa</button>`);
    return `<article class="tt-the ${s}"><p class="tt-nhan"><i></i>${NHAN[s]}</p><h3>${esc(t.tieuDe)}</h3><p>${esc(luc(t.moTu))} · ${Number(t.phut) || 0} phút</p>
      ${s === "chua" ? `<p class="muted">Phòng mở lúc ${gio(t.moTu - TRUOC)}, đúng ${gio(t.moTu)} mới hiện đề.</p>` : ""}${b?.nop ? `<p class="tt-nop">${cham ? `Điểm của em: <b class="num">${esc(String(cham.diem).replace(".", ","))}</b>${cham.nx ? ` · ${esc(cham.nx)}` : ""}` : "✓ Em đã nộp, chờ anh chị chấm."}</p>` : ""}
      ${t.suaBai && Date.now() < t.suaBai + 2 * 36e5 ? `<p>Sửa bài: ${esc(luc(t.suaBai))}</p>` : ""}${nut.join("") ? `<div class="tt-nut">${nut.join("")}</div>` : ""}</article>`;
  }
  function ve() {
    clearTimeout(hen); if (!goc.isConnected) return;
    const { laGV } = c.ai(), bay = Date.now(), tl = tuLuyen(), l = dot || [], toi = l.filter(t => trangThai(t, bay) !== "xong").sort((a, b) => a.moTu - b.moTu), xong = l.filter(t => trangThai(t, bay) === "xong");
    goc.hidden = !laGV && !tl && !l.length;
    goc.innerHTML = `${tl ? `<button type="button" class="tt-dang" data-tt-tiep><span>${tl.het > bay ? "Em đang thi" : "Đã hết giờ"}: ${esc(c.de.theoMa(tl.ma).ten)}</span><b class="num" data-tt-con>${dongHo(tl.het - bay)}</b><i>Vào tiếp</i></button>` : ""}
      ${laGV || l.length ? `<div class="tt-dau"><h2>Thi thử của lớp</h2>${laGV ? '<button type="button" class="btn small primary" data-tt-them>+ Lên lịch</button>' : ""}</div>` : ""}${loi ? '<p class="muted">Chưa tải được lịch thi thử. Kiểm tra mạng rồi mở lại trang.</p>' : laGV && dot && !toi.length ? '<p class="muted">Chưa có đợt nào sắp tới.</p>' : ""}
      ${toi.length ? `<div class="tt-ds">${toi.map(the).join("")}</div>` : ""}${xong.length ? `<details class="dtn-nam tt-cu"${hetCu ? " open" : ""}><summary><h2>Các đợt đã thi</h2><small class="num">${xong.length} đợt</small></summary><div class="tt-ds">${xong.map(the).join("")}</div></details>` : ""}`;
    const n = (s, f) => goc.querySelectorAll(s).forEach(b => b.onclick = () => f(l.find(t => t.id === Object.values(b.dataset)[0])));
    n("[data-tt-vao]", vaoLop); n("[data-tt-bai]", xemBai); n("[data-tt-sua]", formLich); n("[data-tt-de]", t => moHop(`<div class="tt-xem">${giayLop(t)}</div>`, "Đề thi thử")); n("[data-tt-them]", () => formLich()); n("[data-tt-tiep]", () => vaoTu(tl));
    { const d = goc.querySelector(".tt-cu"); if (d) d.ontoggle = () => { hetCu = d.open; }; }
    nhip();
  }
  // Mỗi giây chỉ đổi con số; tới mốc đổi trạng thái (mở phòng, phát đề, hết giờ) mới vẽ lại
  let dau = ""; const dauVan = () => (dot || []).map(t => trangThai(t, Date.now())).join() + (tuLuyen() ? tuLuyen().het > Date.now() : "");
  function nhip() { dau = dauVan(); const buoc = () => { if (!goc.isConnected || goc.closest("[hidden]")) return; const o = goc.querySelector("[data-tt-con]"), t = o && doc(); if (t) o.textContent = dongHo(t.het - Date.now()); if (dauVan() !== dau) return ve(); hen = setTimeout(buoc, 1000); }; clearTimeout(hen); hen = setTimeout(buoc, 1000); }

  /* ---------- Phòng thi ---------- */
  const giayLop = t => { const d = t.deMa && c.de.theoMa(t.deMa); return d ? c.de.giay(d, t.tieuDe) : `<article class="dtn-to"><p class="dtn-tren"><b>VẼ KHÔNG VUI</b><b>THI THỬ</b></p><h2>${esc(t.mon || "Đề thi thử")}</h2><div class="dtn-nd"><div><p class="tt-debai">${esc(t.deBai || "")}</p><p><b>Thời gian:</b> ${Number(t.phut) || 0} phút</p></div></div>${/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(t.anhDe || "") ? `<img class="tt-anhde" src="${t.anhDe}" alt="Ảnh đề thi">` : ""}<p class="dtn-het">Hết</p></article>`; };
  const giuSang = async () => { try { khoaMan = await navigator.wakeLock?.request("screen"); } catch (e) {} }, thaSang = () => { try { khoaMan?.release(); } catch (e) {} khoaMan = null; };
  document.addEventListener("visibilitychange", () => { if (phong && document.visibilityState === "visible") giuSang(); });
  function moPhong({ ten, moTu, het, giay, nut }) {
    const h = moHop(`<div class="tt-phong"><div class="tt-gio" role="timer" aria-label="Thời gian còn lại"><small></small><b class="num"></b><p aria-live="polite"></p></div><div class="tt-giay"></div><div class="tt-chan"></div></div>`, ten), o = h.el, el = s => o.querySelector(s);
    o.classList.add("tt-hop"); phong = h; giuSang(); let truoc = "", nhac = null, khoaH = 0;
    const buoc = () => {
      if (!o.isConnected) return; const bay = Date.now(), s = bay < moTu ? "cho" : bay < het ? "thi" : "het", con = s === "cho" ? moTu - bay : het - bay;
      if (s !== truoc) { const doi = !!truoc; truoc = s; o.dataset.tt = s; el(".tt-gio small").textContent = s === "cho" ? "Phát đề sau" : s === "thi" ? "Còn lại" : "Hết giờ"; el(".tt-giay").innerHTML = s === "cho" ? `<p class="tt-cho">Chuẩn bị giấy, bút, hoạ cụ. Đúng ${gio(moTu)} đề tự hiện ở đây.</p>` : giay; el(".tt-chan").innerHTML = nut.ve(s); nut.gan(o, h, s); if (doi) try { navigator.vibrate?.([300, 150, 300]); } catch (e) {} }
      el(".tt-gio b").textContent = dongHo(con); const n = s === "het" ? "Dừng bút, chụp bài và nộp." : s === "thi" ? nhacGio(con, het - moTu) : ""; if (n !== nhac) { nhac = n; el(".tt-gio p").textContent = n; }
      khoaH = setTimeout(buoc, 1000 - Date.now() % 1000);
    };
    h.khiDong = () => { clearTimeout(khoaH); phong = null; thaSang(); ve(); }; buoc(); return h;
  }
  // Tự luyện
  const batDau = (d, phut) => { const cu = tuLuyen(), chay = () => { const bay = Date.now(), t = { ma: c.de.ma(d), tu: bay, het: bay + phut * PHUT }; ghi(t); vaoTu(t); };
    if (!cu || cu.het < Date.now()) return chay();
    const h = moHop(`<h3>Em đang thi dở một đề</h3><p>${esc(c.de.theoMa(cu.ma).ten)}, còn ${dongHo(cu.het - Date.now())}.</p><div class="tt-nut"><button type="button" class="btn primary" data-a>Vào thi tiếp</button><button type="button" class="btn" data-b>Bỏ, thi đề mới</button></div>`, "Đang thi dở"); h.el.querySelector("[data-a]").onclick = () => { h.dong(true); vaoTu(cu); }; h.el.querySelector("[data-b]").onclick = () => { h.dong(true); chay(); }; };
  function vaoTu(t) {
    const d = c.de.theoMa(t.ma);
    moPhong({ ten: "Phòng thi: " + d.ten, moTu: t.tu, het: t.het, giay: c.de.giay(d), nut: {
      ve: s => s === "thi" ? '<button type="button" class="btn" data-dung>Dừng thi</button><button type="button" class="btn primary" data-xong>Em vẽ xong</button>' : '<button type="button" class="btn primary" data-xong>Xong, cất đề này</button>',
      gan: (o, h) => { const x = o.querySelector("[data-dung]"); if (x) x.onclick = () => { if (x.dataset.chac) { ghi(null); h.dong(); } else { x.dataset.chac = 1; x.textContent = "Bấm lần nữa để bỏ"; } };
        o.querySelector("[data-xong]").onclick = () => { const p = Math.round((Math.min(Date.now(), t.het) - t.tu) / PHUT); ghi(null); c.de.daLam(d); h.dong(); toast(`Em vẽ xong trong ${p} phút. Đã đánh dấu đề này ✓`); }; } } });
  }
  // Thi cùng lớp
  const maBai = t => t.id + "__" + c.ai().mail;
  async function ghiVao(t) { if (bai[t.id]) return; const f = c.fs(), { mail, ten } = c.ai(), d = { thi: t.id, mail, ten, batDau: Date.now() }; await f.setDoc(f.doc(f.db, "thithubai", maBai(t)), d); bai[t.id] = d; }
  function vaoLop(t) {
    ghiVao(t).catch(() => {}); const het = t.moTu + t.phut * PHUT;
    const h = moPhong({ ten: t.tieuDe, moTu: t.moTu, het, giay: giayLop(t), nut: { ve: s => s === "cho" ? "" : '<label class="btn primary tt-chup">Chụp bài và nộp<input type="file" accept="image/*" multiple hidden></label><p class="muted">Tối đa 2 ảnh, nộp một lần.</p>',
      gan: (o, h) => { const i = o.querySelector(".tt-chup input"); if (i) i.onchange = () => nop(t, [...i.files].slice(0, 2), o, h); } } });
    return h;
  }
  async function nop(t, fs2, o, h) {
    if (!fs2.length) return; const chan = o.querySelector(".tt-chan"), cu = chan.innerHTML, lai = m => { chan.innerHTML = cu; const i = chan.querySelector("input"); i.onchange = () => nop(t, [...i.files].slice(0, 2), o, h); if (m) toast(m, "err"); };
    let anh = []; chan.innerHTML = "<p>Đang chuẩn bị ảnh…</p>"; try { for (const f of fs2) anh.push(await c.nenAnh(f, 1400, 420000)); } catch (e) { return lai(e.message || "Ảnh lỗi, em chụp lại nhé."); }
    chan.innerHTML = `<div class="tt-anh">${anh.map(a => `<img src="${a}" alt="Bài của em">`).join("")}</div><button type="button" class="btn" data-lai>Chụp lại</button><button type="button" class="btn primary" data-gui>Nộp bài này</button>`;
    chan.querySelector("[data-lai]").onclick = () => lai(); const g = chan.querySelector("[data-gui]");
    g.onclick = async () => { g.disabled = true; g.textContent = "Đang nộp…"; const f = c.fs(); try { await ghiVao(t).catch(() => {}); const d = { nop: Date.now(), anh, ghiChu: "" }; await f.setDoc(f.doc(f.db, "thithubai", maBai(t)), d, { merge: true }); bai[t.id] = { ...bai[t.id], ...d }; h.dong(); toast("Đã nộp bài thi ✓"); } catch (e) { g.disabled = false; g.textContent = "Nộp lại"; toast("Chưa nộp được. Kiểm tra mạng rồi bấm lại.", "err"); } };
  }

  /* ---------- Giáo viên: lên lịch, chấm ---------- */
  function formLich(t) {
    const m = new Date(Date.now() + 7 * 36e5), cn = Date.UTC(m.getUTCFullYear(), m.getUTCMonth(), m.getUTCDate() + ((7 - m.getUTCDay()) % 7 || 7), 1) , bd = t?.moTu || cn, ds = c.de.tatCa();
    const h = moHop(`<h3>${t ? "Sửa đợt thi thử" : "Lên lịch thi thử"}</h3><form class="tt-form">
      <label>Tên đợt thi<input name="tieuDe" required maxlength="120" value="${esc(t?.tieuDe || "")}" placeholder="VD: Hình hoạ tháng 1"></label>
      <div class="tt-hai"><label>Giờ phát đề<input type="datetime-local" name="moTu" required value="${raO(bd)}"></label><label>Số phút<input type="number" name="phut" required min="5" max="600" inputmode="numeric" value="${t?.phut || 240}"></label></div>
      <label>Lấy đề trong kho<input name="deTim" list="tt-kho" autocomplete="off" value="${esc(t?.deMa && c.de.theoMa(t.deMa) ? c.de.nhan(c.de.theoMa(t.deMa)) : "")}" placeholder="Gõ tên đề, trường, năm"></label><datalist id="tt-kho">${ds.map(d => `<option value="${esc(c.de.nhan(d))}"></option>`).join("")}</datalist>
      <label>Hoặc tự ghi đề<textarea name="deBai" rows="3" maxlength="4000">${esc(t?.deBai || "")}</textarea></label>
      <details${t?.suaBai || t?.video ? " open" : ""}><summary>Lịch và video sửa bài (thêm sau cũng được)</summary><label>Giờ sửa bài<input type="datetime-local" name="suaBai" value="${t?.suaBai ? raO(t.suaBai) : ""}"></label><label>Link video<input name="video" type="url" maxlength="300" value="${esc(t?.video || "")}" placeholder="https://"></label></details>
      <p class="tt-loi" role="alert"></p><div class="tt-nut"><button class="btn primary">${t ? "Lưu" : "Lên lịch"}</button>${t ? '<button type="button" class="btn" data-xoa>Xoá đợt này</button>' : ""}</div></form>`, "Lịch thi thử"), f = h.el.querySelector("form"), bao = x => { f.querySelector(".tt-loi").textContent = x; };
    f.elements.deTim.onchange = () => { const d = ds.find(x => c.de.nhan(x) === f.elements.deTim.value); if (d) { if (d.phut) f.elements.phut.value = d.phut; if (!f.elements.tieuDe.value) f.elements.tieuDe.value = d.ten; } };
    f.onsubmit = async e => { e.preventDefault(); const v = k => f.elements[k].value.trim(), d = ds.find(x => c.de.nhan(x) === v("deTim")), moTu = tuO(v("moTu")), phut = Math.round(+v("phut"));
      if (v("deTim") && !d) return bao("Đề này không có trong kho. Chọn một dòng gợi ý, hoặc xoá ô này rồi tự ghi đề."); if (!d && !v("deBai")) return bao("Chọn một đề trong kho hoặc tự ghi đề."); if (v("video") && !httpsDung(v("video"))) return bao("Link video phải bắt đầu bằng https://");
      const F = c.fs(), nd = { tieuDe: v("tieuDe"), mon: d ? c.de.mon(d) : t?.mon || "", moTu, phut, dongLuc: moTu + phut * PHUT + NOP_TRE, deMa: d ? c.de.ma(d) : "", deBai: d ? "" : v("deBai"), suaBai: v("suaBai") ? tuO(v("suaBai")) : 0, video: v("video"), tieuChi: t?.tieuChi || ["Điểm chung"], nguoi: t?.nguoi || c.ai().mail }, b = f.querySelector(".btn.primary"); b.disabled = true;
      try { await F.setDoc(t ? F.doc(F.db, "thithu", t.id) : F.doc(F.collection(F.db, "thithu")), nd, { merge: true }); h.dong(true); toast(t ? "Đã lưu ✓" : "Đã lên lịch thi thử ✓"); } catch (x) { b.disabled = false; bao(/permission/.test(String(x?.code || x)) ? "Tài khoản này chưa có quyền lên lịch thi thử." : "Chưa lưu được. Kiểm tra mạng rồi bấm lại."); } };
    const x = f.querySelector("[data-xoa]"); if (x) x.onclick = async () => { if (!x.dataset.chac) { x.dataset.chac = 1; x.textContent = "Bấm lần nữa để xoá"; return; } const F = c.fs(); try { await F.deleteDoc(F.doc(F.db, "thithu", t.id)); h.dong(true); toast("Đã xoá đợt thi ✓"); } catch (e) { bao("Chưa xoá được. Kiểm tra mạng rồi bấm lại."); } };
  }
  async function xemBai(t) {
    const h = moHop(`<h3>${esc(t.tieuDe)}</h3><div class="tt-bai"><p class="muted">Đang tải bài…</p></div>`, "Bài thi thử"), o = h.el.querySelector(".tt-bai"), F = c.fs(); let l;
    try { l = (await F.lay(F.query(F.collection(F.db, "thithubai"), F.where("thi", "==", t.id)))).docs.map(d => ({ id: d.id, ...d.data() })); } catch (e) { o.innerHTML = '<p class="muted">Chưa tải được bài. Kiểm tra mạng rồi mở lại.</p>'; return; }
    const co = l.filter(b => b.nop), chua = l.filter(b => !b.nop), ANH = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
    o.innerHTML = `<p class="muted">${co.length} bài đã nộp${chua.length ? `. Vào thi nhưng chưa nộp: ${chua.map(b => esc(b.ten || b.mail)).join(", ")}` : ""}</p>` + co.map((b, i) => `<form class="tt-cham" data-i="${i}"><b>${esc(b.ten || b.mail)}</b><small>Nộp lúc ${gio(b.nop)}${b.nop > t.moTu + t.phut * PHUT ? " (sau giờ thi)" : ""}</small><div class="tt-anh">${(b.anh || []).filter(a => ANH.test(a)).map(a => `<img src="${a}" alt="Bài của ${esc(b.ten || "")}" loading="lazy">`).join("")}</div>
      <div class="tt-hai"><label>Điểm<input name="diem" inputmode="decimal" required maxlength="5" value="${esc(String(b.cham?.diem ?? "").replace(".", ","))}"></label><label>Nhận xét<input name="nx" maxlength="500" value="${esc(b.cham?.nx || "")}"></label></div><button class="btn small primary">${b.cham ? "Lưu lại" : "Lưu điểm"}</button></form>`).join("");
    o.querySelectorAll(".tt-cham").forEach(f => { f.querySelectorAll("img").forEach(i => i.onclick = () => i.classList.toggle("to")); f.onsubmit = async e => { e.preventDefault(); const n = Number(f.elements.diem.value.replace(",", ".")), b = f.querySelector("button"); if (!f.elements.diem.value.trim() || !(n >= 0 && n <= 10)) return toast("Điểm từ 0 đến 10.", "err"); b.disabled = true; try { await F.setDoc(F.doc(F.db, "thithubai", co[+f.dataset.i].id), { cham: { diem: n, nx: f.elements.nx.value.trim(), nguoi: c.ai().mail, luc: Date.now() } }, { merge: true }); b.textContent = "Đã lưu ✓"; } catch (x) { toast("Chưa lưu được. Kiểm tra mạng rồi bấm lại.", "err"); } b.disabled = false; }; });
  }

  /* ---------- Dữ liệu: chỉ nghe khi đang ở trang Đề thi ---------- */
  function nghe() {
    clearTimeout(cho); if (huy) return; const F = c.fs(); if (!F.db) { cho = setTimeout(nghe, 1000); return; }   // mở bằng phiên đã lưu: chờ nối xong máy chủ
    huy = F.onSnapshot(F.query(F.collection(F.db, "thithu"), F.orderBy("moTu", "desc"), F.limit(12)), s => {
      loi = false; dot = s.docs.map(d => ({ id: d.id, ...d.data() })).filter(t => t.moTu && t.tieuDe); ve();
      if (!c.ai().laGV) dot.filter(t => !(t.id in bai) && trangThai(t, Date.now()) !== "chua").forEach(t => { bai[t.id] = null; F.getDoc(F.doc(F.db, "thithubai", maBai(t))).then(d => { if (d.exists()) { bai[t.id] = d.data(); ve(); } }).catch(() => { delete bai[t.id]; }); });
    }, () => { loi = true; huy = null; ve(); });
  }
  const nghi = () => { clearTimeout(hen); clearTimeout(cho); goc.hidden = true; if (huy) { try { huy(); } catch (e) {} huy = null; } dot = null; bai = {}; };
  return { mo: () => { ve(); nghe(); }, nghi, batDau };
}
