// THI THỬ, nằm trong trang Đề thi. Ba cách vào, chung một phòng thi có đồng hồ:
//  1. Theo trường: chọn môn, web bốc ngẫu nhiên một đề, bấm giờ đúng thể thức trường đó.
//  2. Chọn sẵn một đề trong kho rồi vào thi.
//  3. Thi cùng lớp: anh chị đặt giờ (bảng thithu). Phòng mở trước 15 phút, đúng giờ mới hiện đề, cả lớp hết giờ cùng lúc.
// Nộp bài: ảnh vào thẳng Drive của lớp (cùng đường với bài tập, mã bài "buoi-thi-…-lop"), giáo viên chữa trên ảnh. Bài đang thi dở nhớ trên máy của em, tải lại trang đồng hồ vẫn chạy tiếp.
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

export function taoThiThu(goc, c) {   // c: { esc, moHop, toast, nenAnh, ai() → { mail, ten, laGV, laQL }, fs() → hàm Firestore + db, de: kho đề của de-thi-nam.js, nop: { duoc, gui, buoc, xem, ds } }
  const { esc, moHop, toast } = c; let dot = null, loi = false, huy = null, hen = 0, cho = 0, phong = null, khoaMan = null, hetCu = false, moHs = false;
  const doc = () => { try { return JSON.parse(localStorage.getItem(MAY)); } catch (e) { return null; } }, ghi = v => { try { v ? localStorage.setItem(MAY, JSON.stringify(v)) : localStorage.removeItem(MAY); } catch (e) {} };
  const tuLuyen = () => { const t = doc(); if (!t || !c.de.theoMa(t.ma)) return null; if (Date.now() > t.het + 3 * 36e5) { ghi(null); return null; } return t; };

  /* ---------- Thẻ đầu trang ---------- */
  const NHAN = { chua: "Sắp thi", phong: "Phòng đang mở", thi: "Đang thi", nop: "Hết giờ, đang nhận bài", xong: "Đã xong" };
  function the(t) {
    const { laGV, laQL, mail } = c.ai(), s = trangThai(t, Date.now()), ma = maLop(t), b = c.nop.xem(ma), nut = [];
    if (!laGV && !b.luc) { if (s === "phong" || s === "thi") nut.push(`<button type="button" class="btn primary" data-tt-vao="${esc(t.id)}">Vào phòng thi</button>`); if (s === "nop") nut.push(`<button type="button" class="btn primary" data-tt-vao="${esc(t.id)}">Nộp bài</button>`); }
    if (laGV || s === "nop" || s === "xong") nut.push(`<button type="button" class="btn small" data-tt-de="${esc(t.id)}">Xem đề</button>`);
    if (httpsDung(t.video)) nut.push(`<a class="btn small" href="${esc(t.video)}" target="_blank" rel="noopener">Video sửa bài ↗</a>`);
    if (laQL || laGV && t.nguoi === mail) nut.push(`<button type="button" class="btn small" data-tt-sua="${esc(t.id)}">Sửa</button>`);
    return `<article class="tt-the ${s}"><p class="tt-nhan"><i></i>${NHAN[s]}</p><h3>${esc(t.tieuDe)}</h3><p>${esc(luc(t.moTu))} · ${Number(t.phut) || 0} phút</p>
      ${s === "chua" ? `<p class="muted">Phòng mở lúc ${gio(t.moTu - TRUOC)}, đúng ${gio(t.moTu)} mới hiện đề.</p>` : ""}${b.luc ? `<div class="tt-nop">✓ Em đã nộp. ${b.html}</div>` : ""}
      ${t.suaBai && Date.now() < t.suaBai + 2 * 36e5 ? `<p>Sửa bài: ${esc(luc(t.suaBai))}</p>` : ""}${nut.join("") ? `<div class="tt-nut">${nut.join("")}</div>` : ""}</article>`;
  }
  // Bài đã nộp: học viên thấy của mình, giáo viên thấy của cả lớp kèm nút chữa trên ảnh
  function daNop() {
    const { laGV } = c.ai(), l = c.nop.ds().sort((a, b) => b.luc - a.luc).slice(0, 30); if (!l.length) return "";
    return `<details class="dtn-nam tt-hs"${moHs ? " open" : ""}><summary><h2>${laGV ? "Bài thi thử đã nộp" : "Bài thi thử của em"}</h2><small class="num">${l.length} bài</small></summary><ul class="tt-list">${l.map(x => `<li><div><b>${laGV ? esc(x.ten) + " · " : ""}${esc(x.thi.ten)}</b><small>${esc([x.thi.truong, x.thi.mon, x.thi.phut && `vẽ ${x.thi.phut}/${x.thi.tong} phút`, luc(x.luc)].filter(Boolean).join(" · "))}</small></div><span>${x.html}</span></li>`).join("")}</ul></details>`;
  }
  function ve() {
    clearTimeout(hen); if (!goc.isConnected) return;
    const { laGV } = c.ai(), bay = Date.now(), tl = tuLuyen(), l = dot || [], toi = l.filter(t => trangThai(t, bay) !== "xong").sort((a, b) => a.moTu - b.moTu), xong = l.filter(t => trangThai(t, bay) === "xong");
    const hs = daNop(); goc.hidden = !laGV && !tl && !l.length && !hs;
    goc.innerHTML = `${tl ? `<button type="button" class="tt-dang" data-tt-tiep><span>${tl.het > bay ? "Em đang thi" : "Đã hết giờ"}: ${esc(c.de.theoMa(tl.ma).ten)}</span><b class="num" data-tt-con>${dongHo(tl.het - bay)}</b><i>Vào tiếp</i></button>` : ""}
      ${laGV || l.length ? `<div class="tt-dau"><h2>Thi thử của lớp</h2>${laGV ? '<button type="button" class="btn small primary" data-tt-them>+ Lên lịch</button>' : ""}</div>` : ""}${loi ? '<p class="muted">Chưa tải được lịch thi thử. Kiểm tra mạng rồi mở lại trang.</p>' : laGV && dot && !toi.length ? '<p class="muted">Chưa có đợt nào sắp tới.</p>' : ""}
      ${toi.length ? `<div class="tt-ds">${toi.map(the).join("")}</div>` : ""}${xong.length ? `<details class="dtn-nam tt-cu"${hetCu ? " open" : ""}><summary><h2>Các đợt đã thi</h2><small class="num">${xong.length} đợt</small></summary><div class="tt-ds">${xong.map(the).join("")}</div></details>` : ""}${hs}`;
    const n = (s, f) => goc.querySelectorAll(s).forEach(b => b.onclick = () => f(l.find(t => t.id === Object.values(b.dataset)[0])));
    n("[data-tt-vao]", vaoLop); n("[data-tt-sua]", formLich); n("[data-tt-de]", t => moHop(`<div class="tt-xem">${giayLop(t)}</div>`, "Đề thi thử")); n("[data-tt-them]", () => formLich()); n("[data-tt-tiep]", () => vaoTu(tl));
    { const d = goc.querySelector(".tt-cu"), h = goc.querySelector(".tt-hs"); if (d) d.ontoggle = () => { hetCu = d.open; }; if (h) h.ontoggle = () => { moHs = h.open; }; }
    nhip();
  }
  // Mỗi giây chỉ đổi con số; tới mốc đổi trạng thái (mở phòng, phát đề, hết giờ) mới vẽ lại
  let dau = ""; const dauVan = () => (dot || []).map(t => trangThai(t, Date.now())).join() + (tuLuyen() ? tuLuyen().het > Date.now() : "");
  function nhip() { dau = dauVan(); const buoc = () => { if (!goc.isConnected || goc.closest("[hidden]")) return; const o = goc.querySelector("[data-tt-con]"), t = o && doc(); if (t) o.textContent = dongHo(t.het - Date.now()); if (dauVan() !== dau) return ve(); hen = setTimeout(buoc, 1000); }; clearTimeout(hen); hen = setTimeout(buoc, 1000); }

  /* ---------- Phòng thi ---------- */
  const giayLop = t => { const d = t.deMa && c.de.theoMa(t.deMa); return d ? c.de.giay(d, t.tieuDe) : `<article class="dtn-to"><p class="dtn-tren"><b>VẼ KHÔNG VUI</b><b>THI THỬ</b></p><h2>${esc(t.mon || "Đề thi thử")}</h2><div class="dtn-nd"><div><p class="tt-debai">${esc(t.deBai || "")}</p><p><b>Thời gian:</b> ${Number(t.phut) || 0} phút</p></div></div>${/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(t.anhDe || "") ? `<img class="tt-anhde" src="${t.anhDe}" alt="Ảnh đề thi">` : ""}<p class="dtn-het">Hết</p></article>`; };
  const giuSang = async () => { try { khoaMan = await navigator.wakeLock?.request("screen"); } catch (e) {} }, thaSang = () => { try { khoaMan?.release(); } catch (e) {} khoaMan = null; };
  document.addEventListener("visibilitychange", () => { if (phong && document.visibilityState === "visible") giuSang(); });
  function moPhong({ ten, moTu, het, giay, nut, chang = 0 }) {
    const h = moHop(`<div class="tt-phong"><div class="tt-gio" role="timer" aria-label="Thời gian còn lại"><small></small><b class="num"></b><p aria-live="polite"></p></div><div class="tt-giay"></div><div class="tt-chan"></div></div>`, ten), o = h.el, el = s => o.querySelector(s);
    o.classList.add("tt-hop"); phong = h; giuSang(); let truoc = "", nhac = null, khoaH = 0;
    const buoc = () => {
      if (!o.isConnected) return; const bay = Date.now(), s = bay < moTu ? "cho" : bay < het ? "thi" : "het", con = s === "cho" ? moTu - bay : het - bay;
      if (s !== truoc) { const doi = !!truoc; truoc = s; o.dataset.tt = s; el(".tt-gio small").textContent = s === "cho" ? "Phát đề sau" : s === "thi" ? "Còn lại" : "Hết giờ"; el(".tt-giay").innerHTML = s === "cho" ? `<p class="tt-cho">Chuẩn bị giấy, bút, hoạ cụ. Đúng ${gio(moTu)} đề tự hiện ở đây.</p>` : giay; h.ganLai = () => { el(".tt-chan").innerHTML = nut.ve(truoc); nut.gan(o, h, truoc); }; if (!o.dataset.nop) h.ganLai(); if (doi) try { navigator.vibrate?.([300, 150, 300]); } catch (e) {} }
      el(".tt-gio b").textContent = dongHo(con); const n = s === "het" ? "Dừng bút, chụp bài và nộp." : s !== "thi" ? "" : chang ? (con > het - moTu - chang * PHUT ? `Bài 1, còn ${Math.ceil((con - (het - moTu - chang * PHUT)) / PHUT)} phút` : `Sang bài 2, còn ${Math.ceil(con / PHUT)} phút`) : nhacGio(con, het - moTu); if (n !== nhac) { nhac = n; el(".tt-gio p").textContent = n; }
      khoaH = setTimeout(buoc, 1000 - Date.now() % 1000);
    };
    h.khiDong = () => { clearTimeout(khoaH); phong = null; thaSang(); ve(); }; buoc(); return h;
  }
  // Chân phòng thi: chụp ảnh → xem lại → gửi Drive. Gửi hỏng thì ảnh vẫn giữ, bấm gửi lại.
  function ganNop(o, h, { ma, bai, thi, xong }) {
    const chan = o.querySelector(".tt-chan"), i = chan.querySelector("input[type=file]"); if (!i) return; const lai = () => h.ganLai();
    i.onchange = () => {
      const f = [...i.files].slice(0, 3); if (!f.length) return; const u = f.map(x => URL.createObjectURL(x)); let guiRoi = false; o.dataset.nop = 1;
      chan.innerHTML = `<div class="tt-anh">${u.map((x, k) => `<img src="${x}" alt="Ảnh bài ${k + 1}">`).join("")}</div><p class="muted" role="status"></p><button type="button" class="btn" data-lai>Chụp lại</button><button type="button" class="btn primary" data-gui>Nộp bài này</button>`;
      const g = chan.querySelector("[data-gui]"), l = chan.querySelector("[data-lai]"), st = chan.querySelector("p"); l.onclick = () => { u.forEach(x => URL.revokeObjectURL(x)); delete o.dataset.nop; lai(); };
      g.onclick = async () => { g.disabled = l.disabled = true; g.textContent = "Đang nộp…"; const t = thi(), hen = setInterval(() => { st.textContent = c.nop.buoc(ma) || st.textContent; }, 300); let ok = false; h.chanDong = () => "Ảnh đang gửi.";
        try { ok = await c.nop.gui(ma, guiRoi ? null : f, bai, t); } catch (e) {} clearInterval(hen); h.chanDong = null; guiRoi = true; if (ok) { u.forEach(x => URL.revokeObjectURL(x)); xong(); moHs = true; h.dong(); return; }
        g.disabled = l.disabled = false; g.textContent = "Gửi lại"; st.textContent = "Chưa nộp được. Ảnh vẫn giữ ở đây, có mạng thì bấm Gửi lại."; };
    };
  }
  const O_CHUP = '<label class="btn primary tt-chup">Chụp bài và nộp<input type="file" accept="image/*" multiple hidden></label>', MON_DRIVE = { "Hình hoạ": "Hình hoạ", "Tĩnh vật, phác thảo": "Hình hoạ", "Bố cục màu": "Màu" };   // thư mục môn trên Drive: Hình hoạ, Màu, Mỹ thuật 2
  const monDrive = m => MON_DRIVE[m] || "Mỹ thuật 2", phutVe = (tu, het) => Math.max(1, Math.round((Math.min(Date.now(), het) - tu) / PHUT));
  // Một mình: theo trường hoặc đề tự chọn
  const batDau = (d, phut) => { const cu = tuLuyen(), chay = () => { const bay = Date.now(), t = { ma: c.de.ma(d), tu: bay, het: bay + phut * PHUT, phut }; ghi(t); vaoTu(t); };
    if (!cu || cu.het < Date.now()) return chay();
    const h = moHop(`<h3>Em đang thi dở một đề</h3><p>${esc(c.de.theoMa(cu.ma).ten)}, còn ${dongHo(cu.het - Date.now())}.</p><div class="tt-nut"><button type="button" class="btn primary" data-a>Vào thi tiếp</button><button type="button" class="btn" data-b>Bỏ, thi đề mới</button></div>`, "Đang thi dở"); h.el.querySelector("[data-a]").onclick = () => { h.dong(true); vaoTu(cu); }; h.el.querySelector("[data-b]").onclick = () => { h.dong(true); chay(); }; };
  function theoTruong(truong, khoi, m, boc) {
    const ten = m.ten || c.de.mon({ mon: m.mon }), gioChon = m.phut ? [m.phut] : [150, 180, 240];
    const h = moHop(`<h3>${esc(ten)} · ${esc(truong.ten)}</h3><ul class="tt-luat"><li>Khối ${khoi}${m.phut ? `, ${m.phut} phút` : ""}${m.giay ? `, giấy ${esc(m.giay)}` : ""}.${m.nguon ? ` <a href="${esc(m.nguon)}" target="_blank" rel="noopener">${m.phu ? "Nguồn tham khảo" : "Thông báo của trường"} ↗</a>` : ""}</li>${m.bai ? `<li>Hai bài: ${esc(m.bai.join(", "))}, mỗi bài ${m.moiBai} phút. Đồng hồ nhắc khi hết giờ bài 1.</li>` : ""}<li>Bấm bắt đầu thì đề hiện ra và đồng hồ chạy luôn, không dừng giữa chừng.</li><li>Hết giờ, chụp bài và nộp vào Drive của lớp.</li></ul>${m.phut ? "" : '<p class="muted">Lớp chưa tìm được nguồn ghi thời gian môn này của trường, em tự chọn.</p>'}
      <div class="tt-nut">${gioChon.map(p => `<button type="button" class="btn primary" data-p="${p}">${m.phut ? "Bốc đề và bắt đầu" : p + " phút"}</button>`).join("")}</div>`, "Thi thử theo trường");
    h.el.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { h.dong(true); batDau(boc(), +b.dataset.p); });
  }
  function vaoTu(t) {
    const d = c.de.theoMa(t.ma), tong = t.phut || Math.round((t.het - t.tu) / PHUT), mon = c.de.mon(d), ma = `buoi-thi-${d.truong}-${d.mon}-${t.tu.toString(36)}-lop`, nopDuoc = c.nop.duoc(), xong = () => { ghi(null); c.de.daLam(d); };
    moPhong({ ten: "Phòng thi: " + d.ten, moTu: t.tu, het: t.het, chang: d.chang, giay: c.de.giay({ ...d, phut: d.phut || tong }), nut: {
      ve: s => (s === "thi" ? '<button type="button" class="btn" data-dung>Dừng thi</button>' : '<button type="button" class="btn" data-xong>Không nộp</button>') + (nopDuoc ? O_CHUP : s === "thi" ? '<button type="button" class="btn primary" data-xong>Em vẽ xong</button>' : ""),
      gan: (o, h) => { const x = o.querySelector("[data-dung]"), y = o.querySelector("[data-xong]"); if (x) x.onclick = () => { if (x.dataset.chac) { ghi(null); h.dong(); } else { x.dataset.chac = 1; x.textContent = "Bấm lần nữa để bỏ"; } };
        if (y) y.onclick = () => { const p = phutVe(t.tu, t.het); xong(); h.dong(); toast(`Em vẽ xong trong ${p} phút. Đã đánh dấu đề này ✓`); };
        ganNop(o, h, { ma, xong, bai: { ten: `Thi thử ${c.de.tenTruong(d.truong)} - ${d.ten}`, mon: monDrive(mon) }, thi: () => ({ ten: d.ten, truong: c.de.tenTruong(d.truong), mon, phut: phutVe(t.tu, t.het), tong }) }); } } });
  }
  // Thi cùng lớp
  const maLop = t => `buoi-thi-lop-${t.id}-lop`;
  function vaoLop(t) {
    const het = t.moTu + t.phut * PHUT, mon = t.mon || "Thi thử";
    moPhong({ ten: t.tieuDe, moTu: t.moTu, het, giay: giayLop(t), nut: { ve: s => s === "cho" || !c.nop.duoc() ? "" : O_CHUP, gan: (o, h) => ganNop(o, h, { ma: maLop(t), xong: () => {}, bai: { ten: "Thi thử - " + t.tieuDe, mon: monDrive(mon) }, thi: () => ({ ten: t.tieuDe, truong: "Thi cùng lớp", mon, phut: phutVe(t.moTu, het), tong: t.phut }) }) } });
  }

  /* ---------- Giáo viên: lên lịch ---------- */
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

  /* ---------- Dữ liệu: chỉ nghe khi đang ở trang Đề thi ---------- */
  function nghe() {
    clearTimeout(cho); if (huy) return; const F = c.fs(); if (!F.db) { cho = setTimeout(nghe, 1000); return; }   // mở bằng phiên đã lưu: chờ nối xong máy chủ
    huy = F.onSnapshot(F.query(F.collection(F.db, "thithu"), F.orderBy("moTu", "desc"), F.limit(12)), s => {
      loi = false; dot = s.docs.map(d => ({ id: d.id, ...d.data() })).filter(t => t.moTu && t.tieuDe); ve();
    }, () => { loi = true; huy = null; ve(); });
  }
  const nghi = () => { clearTimeout(hen); clearTimeout(cho); goc.hidden = true; if (huy) { try { huy(); } catch (e) {} huy = null; } dot = null; };
  return { mo: () => { ve(); nghe(); }, nghi, batDau, theoTruong };
}
