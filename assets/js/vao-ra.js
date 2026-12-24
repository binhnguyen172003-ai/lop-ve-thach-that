// VÀO CA, RA CA, KPI THÁNG. Ai dạy ca nào lấy từ lịch dạy cố định (lich-day.js) qua BC.theoLich.
// Vào ca, ra ca nằm trong kiemtra/ca__<mã công>: giờ vào, giờ ra, việc còn thiếu, ai vệ sinh, lý do về sớm. Công vẫn ghi ở bang-cong.js.
// Danh sách việc (viecVao, viecRa) và cài đặt KPI (kpi) nằm trong caday/_bang.
// Báo cáo KPI là tờ doica loai "kpi", chỉ người nộp và quản lý đọc được. Máy chủ (Code.gs nhacKPI) nhắc người chưa nộp qua Gmail.
import { CA3, GIO_VAO, SOM, maCong, nguoiDay, thuCua } from "./bang-cong.js?v=20261224d";
const pad = n => String(n).padStart(2, "0");
export const GIO_HET = { sang: 750, chieu: 1050, toi: 1260 };   // phút trong ngày
export const maVR = (ngay, ca, coSo, gv) => "ca__" + maCong(ngay, ca, coSo, gv);
const lucCua = (ngay, phut) => Date.parse(`${ngay}T00:00:00+07:00`) + phut * 6e4;
export const phutSom = v => v.ra ? Math.max(0, Math.ceil((lucCua(v.ngay, GIO_HET[v.ca]) - v.ra) / 6e4)) : 0;
// Hạn nộp KPI của một tháng, và tháng nào đang tới hạn (từ 5 ngày trước hạn tới 5 ngày sau hạn)
export function hanKPI(thang, cfg) { const [y, m] = thang.split("-").map(Number), het = new Date(Date.UTC(y, m, 0)).getUTCDate(); return `${thang}-${pad(Math.min(Number((cfg || {}).han) || 31, het))}`; }
const congNgay = (iso, n) => new Date(Date.parse(iso) + n * 864e5).toISOString().slice(0, 10);
export function kpiToiHan(hom, cfg) {
  const nay = hom.slice(0, 7), truoc = congNgay(nay + "-01", -1).slice(0, 7);
  return [truoc, nay].map(thang => ({ thang, han: hanKPI(thang, cfg) })).find(x => hom >= congNgay(x.han, -5) && hom <= congNgay(x.han, 5)) || null;
}
const TT_KPI = { cho: ["Đã nộp", "ok"], dongy: ["Anh đã xem", "ok"], tuchoi: ["Cần bổ sung", "bad"] };
export const MUC_KPI = [["tienBo", "Học viên tiến bộ rõ", "Tên, tiến bộ ở đâu", 1], ["chuY", "Học viên cần chú ý", "Tên, lý do: nghỉ nhiều, không nộp bài, chậm tiến độ", 1], ["loiChung", "Lỗi chung của lớp tháng này", "1 đến 2 lỗi, cách đang sửa", 1], ["hoTro", "Cần quản lý hỗ trợ", "Để trống nếu không có", 0]];
export const baoCaoKPI = (doica, thang, gv) => doica.filter(d => d.loai === "kpi" && d.thang === thang && d.tu === gv).sort((a, b) => b.luc - a.luc)[0] || null;

export function taoVaoRa(k) {
  const { esc, guiNut, tenCa, gioCa, ngayVN, TEN_THU, D, BC, VIEC } = k, C = () => k.C();
  const ngayNgan = iso => `${+iso.slice(8)}/${+iso.slice(5, 7)}`, tenNgay = iso => `${TEN_THU[thuCua(iso)]} ${ngayNgan(iso)}`, tenO = x => `Ca ${tenCa(x.ca).toLowerCase()} · ${x.coSo}`, gio = t => { const d = new Date(t + 7 * 36e5); return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`; };
  const gop = x => esc([x.ngay, x.ca, x.coSo].join("|")), tach = id => { const [ngay, ca, coSo] = id.split("|"); return { ngay, ca, coSo }; };
  const bang = () => D.bang || {}, toi = () => C().mail, tkb = () => k.tkb(), nghi = () => C().ngayNghi?.() || [], monCua = x => ((tkb()["Cơ sở " + x.coSo] || {})[x.ca] || {})[thuCua(x.ngay)] || "";
  const viec = loai => { const r = bang()[loai === "vao" ? "viecVao" : "viecRa"]; return Array.isArray(r) && r.length ? r : VIEC[loai]; };
  // Người dạy ca này theo lịch hoặc được xếp riêng mà chưa vào ca; xep: buổi xếp riêng cho mình (dạy thay ai)
  const chuaVao = x => { const { ca, bao: yc } = BC.o(); return [...nguoiDay(ca, yc, x.ngay, x.ca, x.coSo).filter(y => y.cho && !y.bao), ...BC.theoLich(x)].filter((g, i, a) => a.findIndex(y => y.gv === g.gv) === i); }, xep = x => chuaVao(x).find(g => g.gv === toi());
  async function luuBang(o) { const c = C(); await c.fs.setDoc(c.fs.doc(c.db, "caday", "_bang"), o, { merge: true }); D.bang = { ...bang(), ...o }; }
  const vrCua = (x, gv = toi()) => D.vr.find(v => v.id === maVR(x.ngay, x.ca, x.coSo, gv) && !v.huy) || null;
  async function ghiVR(x, them) {
    const c = C(), id = maVR(x.ngay, x.ca, x.coSo, c.mail), d = { loai: "ca", ngay: x.ngay, ca: x.ca, coSo: x.coSo, ai: c.mail, ten: BC.tenToi(), huy: false, luc: Date.now(), ...them };
    await c.fs.setDoc(c.fs.doc(c.db, "kiemtra", id), d, { merge: true }); D.vr = [...D.vr.filter(v => v.id !== id), { ...(D.vr.find(v => v.id === id) || {}), id, ...d }];
  }
  // Ca đã vào mà chưa ra, của ngày trước: phải làm nốt rồi mới vào ca mới
  const treo = () => D.vr.filter(v => v.ai === toi() && v.vao && !v.ra && !v.huy && v.ngay < C().homNay()).sort((a, b) => a.ngay.localeCompare(b.ngay));

  /* ================= VÀO CA, RA CA ================= */
  function theCa(chiCa = "") {   // chiCa: trang Điểm danh chỉ hiện ca đang mở
    const c = C(), { ca, bao: yc, hom } = BC.o(), phut = Math.floor((Date.now() + 7 * 36e5) % 864e5 / 6e4), nghiHom = nghi().includes(hom);
    const ds = BC.caHomNay().filter(x => !chiCa || x.ca === chiCa), cu = ds.filter(x => ca.some(y => y.gv === c.mail && y.ngay === hom && y.ca === x.ca && y.coSo === x.coSo && typeof y.cong !== "number" && !y.nguon));   // ca xếp theo cách cũ có nút riêng
    const dong = x => {
      const p = nguoiDay(ca, yc, x.ngay, x.ca, x.coSo), rieng = p.find(y => y.gv === c.mail), m = rieng && (!rieng.cho || rieng.bao) ? rieng : null, khac = p.filter(y => y.gv !== c.mail && (!y.cho || y.bao)), v = vrCua(x), mo = GIO_VAO[x.ca] - SOM, sap = chuaVao(x), cuaToi = sap.find(y => y.gv === c.mail), sapKhac = sap.filter(y => y.gv !== c.mail), id = gop(x);
      const phu = [esc(gioCa(x.ca)), x.mon && x.mon !== 1 ? esc(x.mon) : "", khac.length ? "Có " + khac.map(BC.tenGon).join(", ") : sapKhac.length ? "Theo lịch: " + sapKhac.map(g => esc(g.ten)).join(", ") : ""].filter(Boolean).join(" · ");
      const gioChu = v?.vao ? `<small>Vào <b class="num">${gio(v.vao)}</b>${v.ra ? ` · Ra <b class="num">${gio(v.ra)}</b>` : ""}</small>` : "";
      const nut = !m ? phut < mo ? `<span class="muted">Mở lúc ${pad(Math.floor(mo / 60))}:${pad(mo % 60)}</span>` : c.isAdmin ? `<button type="button" class="btn primary" data-x="bc-co" data-id="${id}">Tôi dạy ca này</button>`
          : `<button type="button" class="btn primary" data-x="vr-vao" data-id="${id}">Vào ca</button><button type="button" class="btn" data-x="vr-thay" data-id="${id}">Dạy thay</button>`
        : v?.ra ? `<span class="chip ok">Xong ca ✓</span>` : `${chiCa ? "" : `<a class="btn" href="#diem-danh" data-dd-mo="${id}">Điểm danh</a>`}<button type="button" class="btn primary" data-x="vr-ra" data-id="${id}">Ra ca</button>${m.bao || c.isAdmin ? `<button type="button" class="linkish" data-x="vr-bo" data-id="${id}">Bấm nhầm, bỏ</button>` : ""}`;
      return `<div class="cc-hom-ca"><div class="cc-hom-info"><b>${esc(tenO(x))}</b><small>${phu}</small>${m ? `<small>${m.thay ? `<span class="bc-thay">Dạy thay ${esc(m.thay)}</span> · ` : ""}Đã chấm công ✓</small>${gioChu}` : cuaToi ? `<small class="bc-cua">Ca của bạn${cuaToi.thay ? ", dạy thay " + esc(cuaToi.thay) : ""}</small>` : ""}</div><div class="cc-hom-nut">${nut}</div></div>`; };
    const cac = ds.filter(x => !cu.includes(x)), co = x => nguoiDay(ca, yc, x.ngay, x.ca, x.coSo).some(y => y.gv === c.mail && (!y.cho || y.bao)), chinh = cac.filter(x => xep(x) || co(x)), phu = cac.filter(x => !chinh.includes(x)), chia = !c.isAdmin && chinh.length > 0 && phu.length > 0;
    if (!cac.length && (cu.length || chiCa) || chiCa && nghiHom) return "";
    const no = chiCa ? [] : treo();
    return `<section class="card cc-hom bc-bao" aria-label="Ca dạy hôm nay"><h3>${chiCa ? "Ca của tôi" : "Ca dạy hôm nay"}</h3>${no.map(v => `<div class="cc-hom-ca vr-no"><div class="cc-hom-info"><b>${esc(tenO(v))} · ${esc(tenNgay(v.ngay))}</b><small>Vào ${gio(v.vao)}, chưa ra ca. Làm nốt phần xác nhận nhé.</small></div><div class="cc-hom-nut"><button type="button" class="btn primary" data-x="vr-ra" data-id="${gop(v)}">Ra ca</button></div></div>`).join("")}
      ${nghiHom ? `<p class="muted">Hôm nay lớp nghỉ.</p>` : (chia ? chinh : cac).map(dong).join("") || `<p class="muted">Hôm nay không có ca theo lịch.</p>`}
      ${chia && !nghiHom ? `<details class="vr-khac"><summary>Dạy ca khác, dạy thay</summary>${phu.map(dong).join("")}</details>` : ""}
      ${c.isAdmin || chiCa ? "" : `<p class="bc-chan"><button type="button" class="linkish" data-x="bc-xin" data-id="">Quên chấm, ghi nhầm, dạy bù? Xin sửa công</button></p>`}</section>`;
  }
  // Vào ca: đọc danh sách việc, bấm một nút. Còn việc chưa xong thì ghi lại rồi vẫn vào được
  function moVao(x, laThay) {
    const no = treo()[0]; if (no) { C().toast("Còn một ca chưa ra ca, làm nốt trước nhé."); return moRa(no, () => moVao(x, laThay)); }
    const cuaMinh = xep(x), nguoi = chuaVao(x).filter(g => g.gv !== toi()).map(g => g.ten), hoi = laThay || (nguoi.length && !cuaMinh), ds = [...new Set([...nguoi, ...BC.tenKhac()])]; let thay = laThay && nguoi.length === 1 ? nguoi[0] : laThay ? "" : cuaMinh?.thay || "", ghi = false;
    const h = C().moHop(`<h3>Vào ca ${esc(tenCa(x.ca).toLowerCase())} · ${esc(x.coSo)}</h3><p class="muted">${esc(tenNgay(x.ngay))} · ${esc(gioCa(x.ca))}${monCua(x) && monCua(x) !== 1 ? " · " + esc(monCua(x)) : ""}</p>
      ${hoi ? `<p class="vr-hoi"><b>${nguoi.length && !laThay ? `Theo lịch ca này của ${esc(nguoi.join(", "))}. ` : ""}Dạy thay ai?</b></p><div class="bc-chon" id="vr-thay">${laThay ? "" : `<button type="button" class="btn" data-ten="" aria-pressed="true">Không thay ai</button>`}${ds.map(t => `<button type="button" class="btn" data-ten="${esc(t)}" aria-pressed="${t === thay}">${esc(t)}</button>`).join("")}</div>${laThay ? `<label>Tên khác<input id="vr-ten" maxlength="80" placeholder="Gõ tên người nghỉ"></label>` : ""}` : ""}
      <p class="vr-hoi"><b>Kiểm tra trước khi vào ca</b></p><ul class="vr-viec">${viec("vao").map(v => `<li>${esc(v)}</li>`).join("")}</ul>
      <label id="vr-ly-o" hidden>Việc nào chưa xong, vì sao<textarea id="vr-ly" maxlength="250" placeholder="VD: Đèn hỏng 1 bóng, đã báo quản lý"></textarea></label>
      <div class="hop-nut"><button class="btn" type="button" id="vr-chua">Còn việc chưa xong</button><button class="btn primary" type="button" id="vr-ok">Đã xong hết, vào ca</button></div>`, "Vào ca"), q = s => h.el.querySelector(s);
    h.el.querySelectorAll("[data-ten]").forEach(b => b.onclick = () => { thay = b.dataset.ten; h.el.querySelectorAll("[data-ten]").forEach(n => n.setAttribute("aria-pressed", n === b)); if (q("#vr-ten")) q("#vr-ten").value = ""; });
    if (q("#vr-ten")) q("#vr-ten").oninput = e => { thay = e.target.value.trim(); h.el.querySelectorAll("[data-ten]").forEach(n => n.setAttribute("aria-pressed", "false")); };
    q("#vr-chua").onclick = () => { ghi = true; q("#vr-ly-o").hidden = false; q("#vr-chua").hidden = true; q("#vr-ok").textContent = "Vào ca, kèm ghi chú"; q("#vr-ly").focus(); };
    q("#vr-ok").onclick = async e => { const ly = ghi ? q("#vr-ly").value.trim() : "";
      if (laThay && !thay) return C().toast("Chọn hoặc gõ tên người nghỉ.", "err"); if (ghi && !ly) return C().toast("Ghi việc chưa xong để quản lý biết.", "err");
      if (await guiNut(e.target, async () => { await ghiVR(x, { vao: Date.now(), vaoThieu: ly, thay }); await BC.bao(x, { thay }); }, "Đã vào ca ✓")) { h.dong(); k.ve(); } };
  }
  // Ra ca: tích từng việc, ghi ai vệ sinh. Về sớm hoặc còn việc thì phải ghi lý do
  function moRa(x, xong) {
    const c = C(), { ca, bao: yc } = BC.o(), het = lucCua(x.ngay, GIO_HET[x.ca]), tre = Date.now() > het + 90 * 6e4, cung = nguoiDay(ca, yc, x.ngay, x.ca, x.coSo).filter(y => y.gv !== c.mail), oLai = cung.filter(y => !D.vr.some(v => v.id === maVR(x.ngay, x.ca, x.coSo, y.gv) && v.ra && !v.huy));
    const dd = c.ddCa ? c.ddCa(x.ngay, x.ca, x.coSo).da : 0, truc = (D.truc[k.maCS(x.coSo)] || {})[thuCua(x.ngay)] || "", vs = [...new Set([BC.tenToi(), ...cung.map(y => y.ten), truc].filter(Boolean))], ds = viec("ra"); let ai = "", nho = false;
    const lucRa = () => { if (!tre) return Date.now(); const [g, p] = (q("#vr-gio").value || "").split(":").map(Number); return Number.isFinite(g) ? lucCua(x.ngay, g * 60 + p + (g < 5 ? 1440 : 0)) : 0; };
    const h = c.moHop(`<h3>Ra ca ${esc(tenCa(x.ca).toLowerCase())} · ${esc(x.coSo)}</h3><p class="muted">${esc(tenNgay(x.ngay))} · hết ca lúc ${gio(het)}</p>
      ${tre ? `<label>Giờ về thật<input type="time" id="vr-gio" value="${gio(het)}"></label>` : ""}
      ${oLai.length ? `<label class="vh-check vr-nho"><input type="checkbox" id="vr-o"> ${esc(oLai.map(y => y.ten).join(", "))} ở lại trông lớp và dọn nốt</label>` : ""}
      <div id="vr-ds"><ul class="vr-tich">${ds.map((v, i) => `<li><label><input type="checkbox" data-v="${i}"><span>${esc(v)}</span></label></li>`).join("")}</ul>
      <p class="vr-hoi"><b>Ai vệ sinh?</b></p><div class="bc-chon">${vs.map(t => `<button type="button" class="btn" data-vs="${esc(t)}" aria-pressed="false">${esc(t === BC.tenToi() ? "Tôi" : t)}</button>`).join("")}</div><label>Người khác<input id="vr-vs" maxlength="80" placeholder="Tên học viên trực nhật"></label></div>
      <p class="vr-dd ${dd ? "muted" : "vr-canh"}">${dd ? `Đã điểm danh ${dd} em.` : `Ca này chưa điểm danh em nào. <a href="#diem-danh" data-dd-mo="${gop(x)}">Điểm danh</a>`}</p>
      <p class="vr-canh" id="vr-som" role="status" hidden></p><label id="vr-ly-o" hidden><span id="vr-ly-t">Lý do</span><textarea id="vr-ly" maxlength="250"></textarea></label>
      <div class="hop-nut"><button class="btn" type="button" data-dong>Chưa ra</button><button class="btn primary" type="button" id="vr-ok">Ra ca</button></div>`, "Ra ca"), q = s => h.el.querySelector(s);
    const thieu = () => nho ? [] : ds.filter((_, i) => !q(`[data-v="${i}"]`).checked), som = () => Math.max(0, Math.ceil((het - lucRa()) / 6e4));
    const xem = hien => { const s = som(), t = hien ? thieu() : []; q("#vr-som").hidden = !(s || t.length); q("#vr-som").textContent = [s ? `Về sớm ${s} phút.` : "", t.length ? `Còn ${t.length} việc chưa tích.` : ""].filter(Boolean).join(" "); if (s || t.length) { q("#vr-ly-o").hidden = false; q("#vr-ly-t").textContent = s && t.length ? "Vì sao về sớm, việc nào chưa xong" : s ? "Vì sao về sớm" : "Việc nào chưa xong, vì sao"; } else q("#vr-ly-o").hidden = true; };
    xem(false); if (tre) q("#vr-gio").onchange = () => xem(false);
    h.el.querySelectorAll("[data-v]").forEach(i => i.onchange = () => { if (!q("#vr-som").hidden) xem(q("#vr-som").textContent.includes("việc")); });
    h.el.querySelectorAll("[data-vs]").forEach(b => b.onclick = () => { ai = b.dataset.vs; q("#vr-vs").value = ""; h.el.querySelectorAll("[data-vs]").forEach(n => n.setAttribute("aria-pressed", n === b)); });
    q("#vr-vs").oninput = e => { ai = e.target.value.trim(); h.el.querySelectorAll("[data-vs]").forEach(n => n.setAttribute("aria-pressed", "false")); };
    if (q("#vr-o")) q("#vr-o").onchange = e => { nho = e.target.checked; q("#vr-ds").hidden = nho; xem(false); };
    q("#vr-ok").onclick = async e => {
      const t = thieu(), ra = lucRa(), v = vrCua(x), s = som(), ly = q("#vr-ly").value.trim();
      if (!ra || ra > Date.now() + 6e4 || (v?.vao && ra < v.vao)) return c.toast("Giờ về chưa đúng.", "err");
      if ((t.length || s) && !ly) { xem(true); q("#vr-ly").focus(); return c.toast(s && !t.length ? "Về sớm thì ghi lý do nhé." : "Còn việc chưa tích. Làm nốt, hoặc ghi lý do.", "err"); }
      if (!nho && !ai && !t.length) return c.toast("Chọn người vệ sinh.", "err");
      if (await guiNut(e.target, () => ghiVR(x, { ra, raThieu: t, vs: nho ? "" : ai, oLai: nho ? oLai.map(y => y.ten).join(", ") : "", lyDo: t.length || s ? ly : "", bu: tre }), "Đã ra ca ✓")) { h.dong(); k.ve(); if (xong) setTimeout(xong, 750); }
    };
  }
  // Dòng chữ của một người trong báo cáo "Ai dạy hôm nay": giờ vào ra, về sớm, việc chưa xong, ai vệ sinh
  function chuVR(x, gv) { const v = vrCua(x, gv); return v?.vao ? ` <span class="num vr-gio">${gio(v.vao)}${v.ra ? " – " + gio(v.ra) : ", chưa ra ca"}</span>` : ""; }
  function ghiVRQL(x, p) {
    return p.flatMap(y => { const v = vrCua(x, y.gv); if (!v) return []; const s = phutSom(v), r = [];
      if (v.vaoThieu) r.push([1, `Lúc vào: ${v.vaoThieu}`]); if (s) r.push([1, `Về sớm ${s} phút${v.lyDo ? ": " + v.lyDo : ""}`]); if ((v.raThieu || []).length) r.push([1, `Chưa xong: ${v.raThieu.join(", ")}${!s && v.lyDo ? ". " + v.lyDo : ""}`]); if (v.oLai) r.push([0, `${v.oLai} ở lại dọn nốt`]); if (v.vs) r.push([0, `Vệ sinh: ${v.vs}`]);
      return r.map(([nang, t]) => `<small class="${nang ? "vr-canh" : ""}">${p.length > 1 ? esc(y.ten) + ". " : ""}${esc(t)}</small>`); }).join("");
  }
  function lichSu() {   // thẻ Trực nhật: các lần ra ca gần đây
    const ds = D.vr.filter(v => v.ra && !v.huy).sort((a, b) => b.ra - a.ra).slice(0, 20); if (!ds.length) return "";
    return ds.map(v => { const t = (v.raThieu || []).length; return `<div class="vh-ca"><div><b>${ngayVN(v.ngay)} · ${esc(tenO(v).toLowerCase())}</b><small>${esc(v.ten || v.ai)} ra lúc ${gio(v.ra)}${v.vs ? " · Vệ sinh: " + esc(v.vs) : ""}${v.oLai ? " · " + esc(v.oLai) + " ở lại dọn" : ""}${t ? " · Chưa xong: " + esc(v.raThieu.join(", ")) : ""}${v.lyDo ? " · " + esc(v.lyDo) : ""}</small></div><span class="chip ${t ? "warn" : "ok"}">${t ? "Thiếu việc" : "Đủ"}</span></div>`; }).join("");
  }
  function moSuaViec() {
    const c = C(), h = c.moHop(`<h3>Việc phải xác nhận</h3><p class="muted">Mỗi dòng một việc. Giáo viên thấy ngay ở lần vào ca, ra ca sau.</p><label>Khi vào ca<textarea id="sv-vao" rows="5" maxlength="900">${esc(viec("vao").join("\n"))}</textarea></label><label>Khi ra ca<textarea id="sv-ra" rows="6" maxlength="900">${esc(viec("ra").join("\n"))}</textarea></label>
      <div class="hop-nut"><button class="btn" type="button" data-dong>Huỷ</button><button class="btn primary" type="button" id="sv-ok">Lưu</button></div>`, "Sửa danh sách việc"), doc = s => h.el.querySelector(s).value.split("\n").map(t => t.trim().slice(0, 120)).filter(Boolean).slice(0, 10);
    h.el.querySelector("#sv-ok").onclick = async e => { const viecVao = doc("#sv-vao"), viecRa = doc("#sv-ra"); if (!viecVao.length || !viecRa.length) return c.toast("Mỗi phần cần ít nhất một việc.", "err"); if (await guiNut(e.target, () => luuBang({ viecVao, viecRa }), "Đã lưu danh sách việc ✓")) { h.dong(); k.ve(); } };
  }

  /* ================= KPI THÁNG ================= */
  const cfgKPI = () => bang().kpi || {}, phaiNop = () => C().giaoVien().filter(g => g.id !== toi() && !BC.laThu(g.id)), canNop = () => phaiNop().filter(g => !(cfgKPI().bo || []).includes(g.id)), ttKPI = (thang, gv) => { const d = baoCaoKPI(D.doica, thang, gv); return { d, chu: d ? TT_KPI[d.trangThai] || TT_KPI.cho : ["Chưa nộp", "warn"], xong: !!d && d.trangThai !== "tuchoi" }; };
  const tenThang = t => `tháng ${+t.slice(5)}`, soKPI = (thang, gv) => { const L = k.tinhLuong(gv, thang), t = k.thongKe(L); return { cong: L.cong, muon: t.muon, som: t.som, chuaRa: t.chuaRa, thieu: t.thieuViec }; };
  function nhacTrenWeb() {   // dải nhắc ở đầu mục Hôm nay
    const c = C(), x = kpiToiHan(c.homNay(), cfgKPI()); if (!x) return ""; const han = ngayNgan(x.han), nut = t => `<button type="button" class="btn small primary" data-x="kpi-mo" data-id="${x.thang}">${t}</button>`;
    if (c.isAdmin) { const ds = canNop(), n = ds.filter(g => ttKPI(x.thang, g.id).xong).length; return ds.length && n < ds.length ? `<div class="cc-bao"><b>KPI ${tenThang(x.thang)}:</b> ${n}/${ds.length} người đã nộp, hạn ${han}. ${nut("Mở KPI")}</div>` : ""; }
    return (cfgKPI().bo || []).includes(c.mail) || ttKPI(x.thang, c.mail).xong ? "" : `<div class="cc-bao"><b>Nộp báo cáo KPI ${tenThang(x.thang)}</b>, hạn ${han}. ${nut("Nộp KPI")}</div>`;
  }
  function theKPI(thang, nav, chiTiet) {
    const c = C(), cfg = cfgKPI(), han = ngayNgan(hanKPI(thang, cfg));
    if (!c.isAdmin) { const { d, chu, xong } = ttKPI(thang, c.mail), khoa = d?.trangThai === "dongy";
      return chiTiet + `<section class="card" aria-label="Báo cáo KPI"><h3>Báo cáo KPI ${tenThang(thang)} <span class="chip ${chu[1]}">${chu[0]}</span></h3><p class="muted">Hạn ${han}. Công, đi muộn, về sớm web tính sẵn, chỉ cần viết phần học viên.</p>${d ? docKPI(d) : ""}${khoa || thang > c.homNay().slice(0, 7) ? "" : `<button type="button" class="btn ${xong ? "" : "primary"}" data-x="kpi-viet" data-id="${thang}">${d ? "Sửa và nộp lại" : "Viết báo cáo"}</button>`}</section>`; }
    const ds = phaiNop().map(g => ({ g, bo: (cfg.bo || []).includes(g.id), s: soKPI(thang, g.id), ...ttKPI(thang, g.id) })), can = ds.filter(x => !x.bo), n = can.filter(x => x.xong).length;
    return `<section class="card" aria-label="KPI giáo viên"><div class="cc-dau">${nav}</div><h3>KPI ${tenThang(thang)}: ${n}/${can.length} người đã nộp</h3><p class="muted">Hạn nộp ${han}.</p>
      <div class="kpi-ds">${ds.map(x => `<div class="cc-hom-ca kpi-gv${x.bo ? " kpi-bo" : ""}"><div class="cc-hom-info"><b>${esc(x.g.ten || x.g.id)}</b><small>${[`${x.s.cong} công${Number(x.g.kpiCong) ? "/" + x.g.kpiCong : ""}`, x.s.muon ? `muộn ${x.s.muon}` : "", x.s.som ? `về sớm ${x.s.som}` : "", x.s.chuaRa ? `${x.s.chuaRa} ca chưa ra ca` : "", x.s.thieu ? `${x.s.thieu} ca thiếu việc` : ""].filter(Boolean).join(" · ")}</small></div>
        <div class="cc-hom-nut">${x.bo ? '<span class="muted">Không cần nộp</span>' : `<span class="chip ${x.chu[1]}">${x.chu[0]}</span>`}${x.d ? `<button type="button" class="btn small${x.d.trangThai === "cho" ? " primary" : ""}" data-x="kpi-xem" data-id="${esc(x.d.id)}">Xem</button>` : ""}<button type="button" class="linkish" data-x="kpi-bo" data-id="${esc(x.g.id)}">${x.bo ? "Cần nộp" : "Miễn nộp"}</button></div></div>`).join("") || '<p class="muted">Chưa có giáo viên nào trong danh sách.</p>'}</div>
      ${can.length > n ? `<p class="bc-chan"><button type="button" class="btn primary" data-x="kpi-nhac" data-id="${thang}">Gửi Gmail nhắc ${can.length - n} người chưa nộp</button></p>` : ""}</section>
      <section class="card"><h3>Tự nhắc qua Gmail</h3><label class="vh-check"><input type="checkbox" data-kpi="tat"${cfg.tat ? "" : " checked"}> Nhắc người chưa nộp trước hạn 3 ngày và đúng ngày hạn, khoảng 6h30 sáng</label>
        <label class="vh-inline">Hạn nộp<select data-kpi="han">${[[25, "Ngày 25"], [28, "Ngày 28"], [31, "Ngày cuối tháng"]].map(([v, t]) => `<option value="${v}"${v === (Number(cfg.han) || 31) ? " selected" : ""}>${t}</option>`).join("")}</select></label></section>${chiTiet}`;
  }
  const linkOK = v => /^https:\/\/[^\s"<>]+$/i.test(v || "");
  const docKPI = d => `<div class="kpi-doc">${d.so ? `<p class="muted">${d.so.cong} công · muộn ${d.so.muon} · về sớm ${d.so.som} · nộp ${gio(d.luc)} ${ngayNgan(new Date(d.luc + 7 * 36e5).toISOString().slice(0, 10))}</p>` : ""}${MUC_KPI.filter(([m]) => d[m]).map(([m, t]) => `<p><b>${t}</b><br>${esc(d[m]).replace(/\n/g, "<br>")}</p>`).join("")}${linkOK(d.link) ? `<p><a href="${esc(d.link)}" target="_blank" rel="noopener">Mở bài KPI ↗</a></p>` : ""}</div>`;
  function moVietKPI(thang) {
    const c = C(), cu = baoCaoKPI(D.doica, thang, c.mail), khoaNhap = `kpi-nhap-${thang}-${c.mail}`; let nhap = null; try { nhap = JSON.parse(localStorage.getItem(khoaNhap) || "null"); } catch (e) {} const x = nhap || cu || {}, s = soKPI(thang, c.mail);
    const h = c.moHop(`<h3>Báo cáo KPI ${tenThang(thang)}</h3><p class="muted">${s.cong} công · muộn ${s.muon} · về sớm ${s.som}. Web tính sẵn, không phải ghi.</p>${MUC_KPI.map(([m, t, goi, bat]) => `<label>${t}${bat ? "" : " (nếu có)"}<textarea data-m="${m}" rows="3" maxlength="1500" placeholder="${goi}">${esc(x[m] || "")}</textarea></label>`).join("")}
      <label>Link bài KPI, bài mẫu trên Drive (nếu có)<input data-m="link" type="url" maxlength="300" placeholder="https://" value="${esc(x.link || "")}"></label><div class="hop-nut"><button class="btn" type="button" data-dong>Để sau</button><button class="btn primary" type="button" id="kpi-gui">Nộp</button></div>`, "Báo cáo KPI");
    const lay = () => Object.fromEntries([...h.el.querySelectorAll("[data-m]")].map(i => [i.dataset.m, i.value.trim()])); h.el.oninput = () => { try { localStorage.setItem(khoaNhap, JSON.stringify(lay())); } catch (e) {} };
    h.el.querySelector("#kpi-gui").onclick = async e => { const d = lay(), thieu = MUC_KPI.find(([m, , , bat]) => bat && !d[m]); if (thieu) { h.el.querySelector(`[data-m="${thieu[0]}"]`).focus(); return c.toast(`Còn trống: ${thieu[1]}. Không có thì ghi “Không có”.`, "err"); } if (d.link && !linkOK(d.link)) return c.toast("Link phải bắt đầu bằng https://", "err");
      const { doc, setDoc, deleteDoc, collection } = c.fs, xoa = D.doica.filter(y => y.loai === "kpi" && y.thang === thang && y.tu === c.mail && y.trangThai === "cho");
      if (await guiNut(e.target, async () => { const r = doc(collection(c.db, "doica")), moi = { loai: "kpi", thang, ...d, so: { cong: s.cong, muon: s.muon, som: s.som }, tu: c.mail, tuTen: BC.tenToi(), trangThai: "cho", luc: Date.now() }; await setDoc(r, moi); if (r.id && !D.doica.some(y => y.id === r.id)) D.doica = [{ id: r.id, ...moi }, ...D.doica]; for (const y of xoa) await deleteDoc(doc(c.db, "doica", y.id)).catch(() => {}); D.doica = D.doica.filter(y => !xoa.includes(y)); }, `Đã nộp KPI ${tenThang(thang)} ✓`)) { try { localStorage.removeItem(khoaNhap); } catch (er) {} h.dong(); k.ve(); } };
  }
  function moXemKPI(id) {
    const c = C(), d = D.doica.find(y => y.id === id); if (!d) return; const h = c.moHop(`<h3>${esc(d.tuTen || d.tu)} · KPI ${tenThang(d.thang)}</h3>${docKPI(d)}<div class="hop-nut"><button class="btn" type="button" data-k="tuchoi">Cần bổ sung</button><button class="btn primary" type="button" data-k="dongy">Đã xem</button></div>`, "Xem KPI");
    h.el.querySelectorAll("[data-k]").forEach(b => b.onclick = async () => { const tt = b.dataset.k; if (await guiNut(b, () => c.fs.setDoc(c.fs.doc(c.db, "doica", id), { trangThai: tt, xuLy: c.mail, xuLyLuc: Date.now() }, { merge: true }), tt === "dongy" ? "Đã xem ✓" : "Đã báo cần bổ sung ✓")) { d.trangThai = tt; h.dong(); k.ve(); } });
  }
  function moNhacKPI(thang) {
    const c = C(), ds = canNop().filter(g => !ttKPI(thang, g.id).xong), h = c.moHop(`<h3>Gửi Gmail nhắc KPI ${tenThang(thang)}</h3><p>Gửi riêng từng người: <b>${esc(ds.map(g => g.ten || g.id).join(", "))}</b>.</p><blockquote class="kpi-thu">Anh nhắc em nộp báo cáo KPI ${tenThang(thang)}, hạn ${ngayNgan(hanKPI(thang, cfgKPI()))}. Em vào web lớp, mục Vận hành, thẻ KPI. Công và giờ vào ra web đã tính sẵn, em chỉ cần viết phần học viên.</blockquote><div class="hop-nut"><button class="btn" type="button" data-dong>Huỷ</button><button class="btn primary" type="button" id="kpi-ok">Gửi ${ds.length} thư</button></div>`, "Nhắc KPI");
    h.el.querySelector("#kpi-ok").onclick = async e => { const b = e.target; b.disabled = true; b.textContent = "Đang gửi…"; try { const r = await c.goiMay({ viec: "nhac-kpi", thang }); c.toast(r?.ok ? `Đã gửi ${r.so} thư ✓` : r?.loi || "Chưa gửi được, thử lại sau.", r?.ok ? undefined : "err"); if (r?.ok) h.dong(); } catch (er) { c.toast("Chưa gửi được. Kiểm tra mạng rồi bấm lại.", "err"); } b.disabled = false; b.textContent = `Gửi ${ds.length} thư`; };
  }
  function luuKPI(el) { const o = el.dataset.kpi === "tat" ? { tat: !el.checked } : { han: Number(el.value) }; return luuBang({ kpi: { ...cfgKPI(), ...o } }).then(() => { C().toast("Đã lưu ✓"); k.ve(); }, () => { C().toast("Chưa lưu được. Kiểm tra mạng rồi thử lại.", "err"); k.ve(); }); }

  function lam(loai, id, btn) {
    const c = C();
    if (loai === "vr-vao" || loai === "vr-thay") return moVao(tach(id), loai === "vr-thay");
    if (loai === "vr-ra") return moRa(tach(id));
    if (loai === "vr-bo") return k.xacNhan(btn, () => guiNut(btn, async () => { const x = tach(id); await BC.boBao(x); if (vrCua(x)) await ghiVR(x, { huy: true, vao: 0, ra: 0 }); }, "Đã bỏ").then(ok => ok && k.ve()), "Bấm lần nữa để bỏ");
    if (loai === "vr-viec") return moSuaViec();
    if (loai === "kpi-mo") return k.moTab("kpi", id);
    if (loai === "kpi-viet") return moVietKPI(id);
    if (loai === "kpi-xem") return moXemKPI(id);
    if (loai === "kpi-nhac") return moNhacKPI(id);
    if (loai === "kpi-bo") { const bo = cfgKPI().bo || []; return guiNut(btn, () => luuBang({ kpi: { ...cfgKPI(), bo: bo.includes(id) ? bo.filter(m => m !== id) : [...bo, id] } }), "Đã lưu ✓").then(ok => ok && k.ve()); }
    return c;
  }
  return { theCa, chuVR, ghiVRQL, lichSu, nhacTrenWeb, theKPI, luuKPI, vrCua, lam, choXem: () => C().isAdmin ? D.doica.filter(d => d.loai === "kpi" && d.trangThai === "cho").length : 0 };
}
