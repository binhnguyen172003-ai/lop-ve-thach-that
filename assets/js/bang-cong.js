// CHẤM CÔNG GIÁO VIÊN, không cần xếp ca trước (có lịch dạy cố định thì gợi ý tên theo lịch, xem lich-day.js). Bảng công giống trang tính hạch toán: ngày × sáng / chiều / tối, ô ghi ký hiệu người dạy.
// Giáo viên bấm "Tôi dạy ca này" → tờ báo công trong doica (loai "cong"). Báo đúng ngày, đúng lịch thì máy chủ tự ghi vào caday trong 15 phút
// (Code.gs duyetCong, cùng quy tắc với canXem ở đây); còn lại chờ quản lý duyệt. Quản lý bấm ô nào sửa ô đó, sửa xong web gọi máy chủ ghi sang Google Trang tính.
const pad = n => String(n).padStart(2, "0");
const bo = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D");
export const CA3 = ["sang", "chieu", "toi"], GIO_VAO = { sang: 540, chieu: 870, toi: 1095 }, SOM = 120, TOI_DA = 2;   // phút trong ngày; báo sớm nhất 2 tiếng trước giờ vào; mỗi ca 2 ô như trang tính
const THU = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
export const thuCua = iso => THU[new Date(iso + "T12:00:00Z").getUTCDay()];
// Ký hiệu đang dùng trong file hạch toán mà không theo quy tắc hai chữ cuối; quản lý đổi được trên web
const KH_GOC = { "do huu truong": "DT", "bui anh duc": "DB", "nguyen bao chau": "C", "nguyen dinh binh": "NB", "binh nguyen dinh": "NB" };
export const kyHieu = ten => { const goc = KH_GOC[bo(ten).toLowerCase().trim().replace(/\s+/g, " ")]; if (goc) return goc; const t = bo(ten).toUpperCase().replace(/[^A-Z\s]/g, "").split(/\s+/).filter(Boolean); return t.slice(-2).map(x => x[0]).join("") || "?"; };
export const laXinNghi = d => d.loai !== "cong" && d.loai !== "kpi";   // tờ xin nghỉ, xin đổi ca trong doica
// Màu từng người giống file hạch toán của lớp; người mới lấy màu còn trống theo tên. Quản lý đổi được trên web (caday/_bang.mau)
const MAU_GOC = { HL: "#b6d7a8", NT: "#ffe599", C: "#ffe599", NB: "#f9cb9c", DC: "#ea9999", DT: "#b4a7d6", DB: "#a4c2f4", HA: "#a4c2f4" }, MAU_KHAC = ["#a2c4c9", "#d5a6bd", "#b7b7b7", "#9fc5e8", "#c9daf8", "#d9ead3"];
export const mauCua = (kh, dat) => /^#[0-9a-f]{6}$/i.test(dat || "") ? dat.toLowerCase() : MAU_GOC[kh] || MAU_KHAC[[...String(kh)].reduce((a, c) => a + c.charCodeAt(0), 0) % MAU_KHAC.length];
export const maCong = (ngay, ca, coSo, gv) => [ngay, ca, bo(coSo).toLowerCase().replace(/[^a-z]+/g, "-"), gv].join("__");
export const coLich = (tkb, ngay, ca, coSo) => !!(((tkb || {})["Cơ sở " + coSo] || {})[ca] || {})[thuCua(ngay)];
const gioVN = luc => new Date(luc + 7 * 36e5), ngayBao = luc => gioVN(luc - 2 * 36e5).toISOString().slice(0, 10);   // báo sau nửa đêm tới 2h vẫn tính cho hôm trước
export const laCong = d => d.trangThai === "cho" && d.loai === "cong";
const dayThat = c => c.cong !== 0;
// Vì sao tờ báo công phải chờ quản lý xem; rỗng = tự ghi được
export function canXem(y, { tkb, nghi = [], ca = [], thu = [] }) {
  if (y.viec === "khong") return "Xin bỏ công";
  if (ngayBao(y.luc) !== y.ngay) return "Báo khác ngày";
  if (nghi.includes(y.ngay)) return "Ngày lớp nghỉ";
  if (!coLich(tkb, y.ngay, y.caMa, y.coSo)) return "Không có trong lịch học";
  const cung = ca.filter(c => c.ngay === y.ngay && c.ca === y.caMa && dayThat(c) && (c.gv === y.tu || !thu.includes(c.gv)));   // tài khoản thử không chiếm chỗ người thật
  if (cung.some(c => c.gv === y.tu && c.coSo !== y.coSo)) return "Trùng giờ ở cơ sở kia";
  return cung.filter(c => c.coSo === y.coSo && c.gv !== y.tu).length >= TOI_DA ? `Ca đã đủ ${TOI_DA} người` : "";
}
// Ai dạy một ca: đã ghi công, đã xếp mà chưa chấm (cho), vừa báo đang chờ ghi (cho)
export function nguoiDay(ds, bao, ngay, ca, coSo) {
  const m = new Map();
  ds.forEach(c => { if (c.ngay === ngay && c.ca === ca && c.coSo === coSo && dayThat(c)) { const cho = typeof c.cong !== "number" && !(c.vao && c.ra), cu = m.get(c.gv); if (!cu || cu.cho) m.set(c.gv, { id: c.id, gv: c.gv, ten: c.gvTen || c.gv, thay: c.thay || "", cho }); } });
  bao.forEach(y => { if (laCong(y) && y.viec !== "khong" && y.ngay === ngay && y.caMa === ca && y.coSo === coSo && !(m.get(y.tu) && !m.get(y.tu).cho)) m.set(y.tu, { id: y.id, gv: y.tu, ten: y.tuTen || y.tu, thay: y.thay || "", cho: true, bao: true }); });
  return [...m.values()];
}
export function luoi(thang, coSo, { tkb, nghi = [], ca, bao = [], hom }) {
  const [y, t] = thang.split("-").map(Number), trongThang = x => String(x.ngay).startsWith(thang) && x.coSo === coSo; ca = ca.filter(trongThang); bao = bao.filter(trongThang);
  return Array.from({ length: new Date(Date.UTC(y, t, 0)).getUTCDate() }, (_, i) => { const ngay = `${thang}-${pad(i + 1)}`;
    return { ngay, thu: thuCua(ngay), nghi: nghi.includes(ngay), o: CA3.map(ma => { const ds = nguoiDay(ca, bao, ngay, ma, coSo), lich = coLich(tkb, ngay, ma, coSo); return { ca: ma, ds, lich, trong: lich && !ds.length && ngay < hom && !nghi.includes(ngay) }; }) }; });
}
// Bảng 31 dòng × 6 cột đúng vị trí N3:S33 trong file hạch toán (mỗi ca 2 ô), chỉ gồm công đã ghi. Ô: { chu, mau }
export function luoiHachToan(thang, coSo, o, kh, mau) {
  const r = luoi(thang, coSo, { ...o, bao: [] }), trong = { chu: "", mau: "" };
  return Array.from({ length: 31 }, (_, i) => r[i] ? r[i].o.flatMap(x => { const p = x.ds.filter(y => !y.cho), a = p[0], b = p.slice(1); return [a ? { chu: kh(a), mau: mau(a) } : trong, b.length ? { chu: b.map(kh).join(", "), mau: mau(b[0]) } : trong]; }) : Array.from({ length: 6 }, () => trong));
}
// HTML để dán vào Google Trang tính: giữ chữ, màu nền, in đậm, căn giữa
export const htmlDan = l => `<table>${l.map(h => `<tr>${h.map(o => o.chu ? `<td style="background-color:${o.mau};color:#000000;font-family:Arial;font-size:10pt;font-weight:bold;text-align:center">${o.chu}</td>` : `<td style="font-family:Arial;font-size:10pt"></td>`).join("")}</tr>`).join("")}</table>`;
export const chuDan = l => l.map(h => h.map(o => o.chu).join("\t")).join("\n");
// Số buổi từng người trong tháng (chỉ tính công đã ghi), nhiều buổi xếp trước
export function tongHop(thang, coSos, o) {
  const m = new Map();
  coSos.forEach((cs, i) => luoi(thang, cs, { ...o, bao: [] }).forEach(r => r.o.forEach(x => x.ds.filter(p => !p.cho).forEach(p => { const g = m.get(p.gv) || { gv: p.gv, ten: p.ten, so: coSos.map(() => 0), thay: 0, tong: 0 }; g.so[i]++; g.tong++; if (p.thay) g.thay++; m.set(p.gv, g); }))));
  return [...m.values()].sort((a, b) => b.tong - a.tong || a.ten.localeCompare(b.ten, "vi"));
}
export const dayThay = (thang, coSos, o) => coSos.flatMap(cs => luoi(thang, cs, o).flatMap(r => r.o.flatMap(x => x.ds.filter(p => p.thay).map(p => ({ ngay: r.ngay, ca: x.ca, coSo: cs, ten: p.ten, thay: p.thay }))))).sort((a, b) => b.ngay.localeCompare(a.ngay) || CA3.indexOf(a.ca) - CA3.indexOf(b.ca));

/* ---------- Giao diện. k: đồ dùng chung của van-hanh.js ---------- */
export function taoBangCong(k) {
  const { esc, guiNut, tenCa, gioCa, ngayVN, TEN_THU, CO_SO, D } = k, C = () => k.C();
  const tenToi = () => C().gvToi?.()?.ten || C().ten, tenChinh = (gv, ten) => C().giaoVien().find(g => g.id === gv)?.ten || ten || gv;   // tên trong hồ sơ giáo viên, không lấy tên Google
  const ngayNgan = iso => `${+iso.slice(8)}/${+iso.slice(5, 7)}`, tenNgay = iso => `${TEN_THU[thuCua(iso)]} ${ngayNgan(iso)}`, tenO = x => `Ca ${tenCa(x.ca).toLowerCase()} · ${x.coSo}`;
  const bang = () => D.bang || {}, kh = (gv, ten) => (bang().kh || {})[gv] || kyHieu(ten || gv), mau = (gv, ten) => mauCua(kh(gv, ten), (bang().mau || {})[gv]);
  // Tài khoản thử của quản lý (caday/_bang.thu): bấm như thật, nhưng không vào bảng công, lương, KPI, trang tính
  const thu = () => Array.isArray(bang().thu) ? bang().thu : [], laThu = gv => thu().includes(gv), o = () => ({ tkb: k.tkb(), nghi: C().ngayNghi?.() || [], ca: D.ca, bao: D.doica, hom: C().homNay(), thu: thu() }), oThat = () => { const x = o(); return { ...x, ca: x.ca.filter(c => !laThu(c.gv)), bao: x.bao.filter(y => !laThu(y.tu)) }; };
  const dsGV = () => { const c = C(), l = [{ id: c.mail, ten: c.ten }, ...c.giaoVien().filter(g => g.id !== c.mail).map(g => ({ id: g.id, ten: g.ten || g.id }))]; D.ca.forEach(x => { if (!l.some(g => g.id === x.gv)) l.push({ id: x.gv, ten: x.gvTen || x.gv }); }); return l; };
  let co = "", csBang = "", henGhi = 0, thangGhi = new Set();
  // Sửa xong 6 giây mới gọi, sửa liền nhiều ô thì gọi một lần. Không gọi được cũng không sao: 22h và 6h máy chủ tự ghi lại
  function ghiTrang(ngay) { if (!C()?.goiMay || !bang().trang) return;   // chưa có trang tính thì thôi
     thangGhi.add(String(ngay).slice(0, 7)); clearTimeout(henGhi); henGhi = setTimeout(async () => { const t = [...thangGhi]; thangGhi.clear(); for (const thang of t) try { await C()?.goiMay({ viec: "ghi-cong", thang }); } catch (e) { console.warn("Chưa ghi được sang trang tính", e); } }, 6000); }
  const doiCho = (gv, ngay, ca, coSo) => D.ca.find(c => c.gv === gv && c.ngay === ngay && c.ca === ca && c.coSo === coSo);
  // Quản lý ghi thẳng công của một người ở một ca. co = false: bỏ
  async function ghiCong({ gv, ten, ngay, ca, coSo, thay = "" }, co = true) {
    const { db, fs: { doc, setDoc, deleteDoc } } = C(), cu = doiCho(gv, ngay, ca, coSo), id = cu?.id || maCong(ngay, ca, coSo, gv);
    if (!co) { if (cu) { await deleteDoc(doc(db, "caday", id)); D.ca = D.ca.filter(c => c.id !== id); } }
    else { const moi = { ngay, ca, coSo, gv, gvTen: ten, cong: 1, thay, chamBoi: C().mail, chamLuc: Date.now(), ...(cu ? {} : { nguon: "ql", tao: Date.now() }) }; await setDoc(doc(db, "caday", id), moi, { merge: true }); D.ca = [...D.ca.filter(c => c.id !== id), { ...(cu || {}), id, ...moi }]; }
    ghiTrang(ngay);
  }
  // Quản lý đã tự sửa ca này thì tờ báo còn treo của người đó coi như xong, để máy chủ không ghi ngược lại
  async function dongTo(gv, x, tt) { const { db, fs: { doc, setDoc } } = C(); for (const y of D.doica.filter(d => laCong(d) && d.tu === gv && d.ngay === x.ngay && d.caMa === x.ca && d.coSo === x.coSo)) { await setDoc(doc(db, "doica", y.id), { trangThai: tt, xuLy: C().mail, xuLyLuc: Date.now() }, { merge: true }); y.trangThai = tt; } }
  // Giáo viên báo công; quản lý bấm cho mình thì ghi luôn
  async function bao(x, them = {}) {
    const c = C(), { db, fs: { doc, setDoc, collection } } = c, xep = doiCho(c.mail, x.ngay, x.ca, x.coSo); if (!them.thay && xep?.thay && them.viec !== "khong") them = { ...them, thay: xep.thay };
    if (c.isAdmin) return ghiCong({ gv: c.mail, ten: c.ten, ...x, thay: them.thay || "" }, them.viec !== "khong");
    const r = doc(collection(db, "doica")), d = { loai: "cong", viec: "co", ngay: x.ngay, caMa: x.ca, coSo: x.coSo, thay: "", lyDo: "", ...them, tu: c.mail, tuTen: tenToi(), trangThai: "cho", luc: Date.now() };
    await setDoc(r, d); if (r.id && !D.doica.some(y => y.id === r.id)) D.doica = [{ id: r.id, ...d }, ...D.doica];
  }
  const tachO = id => { const [ngay, ca, coSo] = id.split("|"); return { ngay, ca, coSo }; }, gopO = x => esc([x.ngay, x.ca, x.coSo].join("|"));
  const caHomNay = (hom = o().hom) => { const { tkb } = o(), them = D.ca.filter(c => c.ngay === hom); return CA3.flatMap(ca => CO_SO.filter(cs => coLich(tkb, hom, ca, cs) || them.some(c => c.ca === ca && c.coSo === cs)).map(coSo => ({ ngay: hom, ca, coSo, mon: ((tkb["Cơ sở " + coSo] || {})[ca] || {})[thuCua(hom)] || "" }))); };
  const theoLich = x => k.lich?.(x.ngay, x.ca, x.coSo) || [];
  // Ca trống của tháng: quản lý bấm một lần là điền hết theo lịch dạy, buổi nào khác thì bấm ô sửa. Ngày trước khi có lịch thì dùng lịch đang chạy
  const nguoiDien = x => { const l = theoLich(x); return (l.length ? l : k.lichNay?.(x.ngay, x.ca, x.coSo) || []).filter(g => !D.ca.some(c => c.gv === g.gv && c.ngay === x.ngay && c.ca === x.ca && dayThat(c))); };
  const caDien = thang => CO_SO.flatMap(cs => luoi(thang, cs, oThat()).flatMap(n => n.o.filter(z => z.trong).map(z => ({ ngay: n.ngay, ca: z.ca, coSo: cs })))).filter(x => nguoiDien(x).length);
  async function dienLich(btn, thang) { const ds = caDien(thang); let n = 0; btn.disabled = true; try { for (const x of ds) { for (const g of nguoiDien(x)) await ghiCong({ gv: g.gv, ten: g.ten, ...x }); btn.textContent = `Đang điền ${++n}/${ds.length}…`; } C().toast(`Đã điền ${n} ca theo lịch dạy ✓`); } catch (e) { C().toast(`Mới điền được ${n}/${ds.length} ca. Kiểm tra mạng rồi bấm lại.`, "err"); } k.ve(); }
  const tenGon = p => `${esc(p.ten)}${p.thay ? ` <span class="bc-thay">dạy thay ${esc(p.thay)}</span>` : ""}`;

  const tenKhac = () => [...new Set([...(bang().ds || []), ...D.ca.map(c => c.gvTen), ...(C().isAdmin ? dsGV().map(g => g.ten) : [])])].filter(t => t && t !== C().ten && t !== tenToi()).sort((a, b) => a.localeCompare(b, "vi"));
  // Bấm nhầm: bỏ tờ báo chưa ghi; quản lý bỏ thẳng công của mình
  async function boBao(x) { const c = C(); if (c.isAdmin) return ghiCong({ gv: c.mail, ten: c.ten, ...x }, false);
    const y = D.doica.find(d => laCong(d) && d.tu === c.mail && d.ngay === x.ngay && d.caMa === x.ca && d.coSo === x.coSo); if (y) { await c.fs.deleteDoc(c.fs.doc(c.db, "doica", y.id)); D.doica = D.doica.filter(d => d.id !== y.id); } }
  // Giáo viên xin sửa công của ngày đã qua
  function moXin(x) {
    const c = C(), hom = c.homNay(), chon = (id, ds, cur) => `<select id="${id}">${ds.map(([v, t]) => `<option value="${esc(v)}"${v === cur ? " selected" : ""}>${esc(t)}</option>`).join("")}</select>`;
    const h = c.moHop(`<h3>Xin sửa công</h3><div class="fgrid"><label>Ngày<input type="date" id="bx-ngay" max="${hom}" value="${esc(x?.ngay || hom)}"></label><label>Ca${chon("bx-ca", CA3.map(m => [m, tenCa(m)]), x?.ca || "toi")}</label><label>Cơ sở${chon("bx-cs", CO_SO.map(s => [s, s]), x?.coSo)}</label>
      <label>Cần sửa${chon("bx-viec", [["co", "Tôi có dạy mà thiếu công"], ["thay", "Tôi dạy thay bạn khác"], ["khong", "Ghi nhầm, tôi không dạy"]], x?.viec || "co")}</label></div>
      <label id="bx-thay-o">Dạy thay ai<input id="bx-thay" list="bx-ds" maxlength="80"><datalist id="bx-ds">${tenKhac().map(t => `<option value="${esc(t)}">`).join("")}</datalist></label>
      <label>Lý do<textarea id="bx-ly" maxlength="300" placeholder="VD: Hôm đó mất mạng nên quên bấm"></textarea></label>
      <div class="hop-nut"><button class="btn" type="button" data-dong>Huỷ</button><button class="btn primary" type="button" id="bx-gui">Gửi quản lý</button></div>`, "Xin sửa công");
    const q = s => h.el.querySelector(s), doi = () => { q("#bx-thay-o").hidden = q("#bx-viec").value !== "thay"; }; q("#bx-viec").onchange = doi; doi();
    q("#bx-gui").onclick = async e => { const viec = q("#bx-viec").value, thay = viec === "thay" ? q("#bx-thay").value.trim() : "", ngay = q("#bx-ngay").value, lyDo = q("#bx-ly").value.trim(), y = { ngay, ca: q("#bx-ca").value, coSo: q("#bx-cs").value };
      if (!ngay || ngay > hom) return c.toast("Chọn ngày đã dạy.", "err"); if (viec === "thay" && !thay) return c.toast("Ghi tên người nghỉ.", "err"); if (!lyDo) return c.toast("Ghi lý do để quản lý duyệt.", "err");
      const daCo = nguoiDay(D.ca, [], ngay, y.ca, y.coSo).find(p => p.gv === c.mail && !p.cho); if (viec !== "khong" && daCo && daCo.thay === thay) return c.toast("Ca này đã có công của bạn rồi.", "err"); if (viec === "khong" && !daCo) return c.toast("Ca này chưa ghi công của bạn, không cần bỏ.", "err");
      if (D.doica.some(d => laCong(d) && d.tu === c.mail && d.ngay === ngay && d.caMa === y.ca && d.coSo === y.coSo)) return c.toast("Ca này đang có yêu cầu chờ duyệt rồi.", "err");
      if (await guiNut(e.target, () => bao(y, { viec: viec === "khong" ? "khong" : "co", thay, lyDo }), "Đã gửi quản lý ✓")) { h.dong(); k.ve(); } };
  }
  const moTa = y => `${tenO({ ca: y.caMa, coSo: y.coSo })} · ${tenNgay(y.ngay)}`, xin = y => y.viec === "khong" ? "Bỏ công ca này" : y.thay ? `Tính công, dạy thay ${y.thay}` : "Tính công ca này";
  function yeuCauCuaToi() {
    const ds = D.doica.filter(y => y.loai === "cong" && y.tu === C().mail && (y.lyDo || y.trangThai === "tuchoi")).slice(0, 8); if (!ds.length) return "";
    return `<section class="card"><h3>Yêu cầu sửa công của tôi</h3>${ds.map(y => `<div class="cc-hom-ca"><div><b>${esc(moTa(y))}</b><small>${esc(xin(y))}${y.lyDo ? " · " + esc(y.lyDo) : ""}</small></div><div class="cc-hom-nut"><span class="chip ${{ dongy: "ok", tuchoi: "bad" }[y.trangThai] || "warn"}">${{ dongy: "Đã duyệt", tuchoi: "Không duyệt" }[y.trangThai] || "Chờ duyệt"}</span>${y.trangThai === "cho" ? `<button type="button" class="linkish" data-x="bc-huy" data-id="${esc(y.id)}">Huỷ</button>` : ""}</div></div>`).join("")}</section>`;
  }

  /* --- Quản lý --- */
  let luiNgay = 0;   // đang xem báo cáo của mấy ngày trước
  const phutNay = () => Math.floor((Date.now() + 7 * 36e5) % 864e5 / 6e4), luiMay = iso => Math.max(0, Math.round((Date.parse(o().hom) - Date.parse(iso)) / 864e5));
  // Một ca: that = đã có công hoặc vừa báo; con = theo lịch hay được xếp mà chưa vào ca
  const xemCa = x => { const { ca, bao: yc } = o(), p = nguoiDay(ca, yc, x.ngay, x.ca, x.coSo), that = p.filter(y => !y.cho || y.bao); return { x, that, con: [...p.filter(y => y.cho && !y.bao), ...theoLich(x).filter(y => !p.some(z => z.gv === y.gv))] }; };
  // Ca của 7 ngày qua chưa ghi ai dạy, ngày gần nhất trước
  function ngayThieu() { const { hom, nghi } = o(); return Array.from({ length: 7 }, (_, i) => new Date(Date.parse(hom) - (i + 1) * 864e5).toISOString().slice(0, 10)).filter(n => !nghi.includes(n)).map(ngay => ({ ngay, n: caHomNay(ngay).filter(x => !xemCa(x).that.length).length })).filter(x => x.n); }
  function nhacThieu(hom) {
    const ds = ngayThieu().filter(x => x.ngay !== hom), nut = (ngay, chu) => `<button type="button" class="linkish" data-x="bc-ngay" data-id="${ngay}">${chu}</button>`, n = ds.reduce((a, x) => a + x.n, 0);
    if (luiNgay) return `<p class="bc-no">${nut(o().hom, "Về hôm nay")}${ds.length ? nut(ds[0].ngay, `Ngày còn thiếu: ${tenNgay(ds[0].ngay)}`) : ""}</p>`;
    return n ? `<p class="bc-no"><span>${ds.length > 1 ? `7 ngày qua còn ${n} ca` : `${luiMay(ds[0].ngay) === 1 ? "Hôm qua" : tenNgay(ds[0].ngay)} còn ${n} ca`} chưa ghi ai dạy.</span>${nut(ds[0].ngay, "Ghi nốt")}</p>` : "";
  }
  function baoCaoHomNay() {
    const { hom: nay, nghi } = o(), hom = new Date(Date.parse(nay) - luiNgay * 864e5).toISOString().slice(0, 10), ten = luiNgay ? tenNgay(hom) : "hôm nay", phut = luiNgay ? 1440 : phutNay(), laNghi = nghi.includes(hom);
    // chua: chưa tới giờ mở ca, chỉ xem và đổi người; den: đã tới giờ học, trống mới tính là thiếu
    const ds = caHomNay(hom).map(x => { const z = xemCa(x), toi = C().mail; return { ...z, chua: phut < GIO_VAO[x.ca] - SOM && !z.that.length, den: phut >= GIO_VAO[x.ca], chi: !z.that.length && z.con.length > 0, minhToi: z.con.length > 0 && z.con.every(y => y.gv === toi), coToi: z.that.some(y => y.gv === toi) }; });
    const trong = ds.filter(z => z.den && !z.that.length), gop = trong.filter(z => z.chi), motLan = gop.length > 1, ten2 = l => l.map(tenGon).join(", "), nut = (x, loai, chu, chinh) => `<button type="button" class="btn small${chinh ? " primary" : ""}" data-x="${loai}" data-id="${gopO(x)}">${chu}</button>`;
    const dong = ({ x, that, con, chua, den, chi, minhToi, coToi }) => {
      const chu = chua ? `${esc(gioCa(x.ca))} · ${ten2(con) || "chưa xếp người dạy"}` : that.length ? that.map(y => tenGon(y) + (laThu(y.gv) ? " (thử)" : "") + (k.vr?.().chuVR(x, y.gv) || "")).join(", ") : con.length ? `${den ? "Chưa vào ca · theo lịch" : "Theo lịch"}: ${ten2(con)}` : den ? "Chưa ai chấm công" : "Chưa xếp người dạy";
      const cacNut = chua ? nut(x, con.length ? "ld-doi" : "ld-them", con.length ? "Đổi người" : "Xếp người", !con.length)
        : (chi && !minhToi ? nut(x, "bc-lich", "Đúng lịch", !motLan) : coToi ? "" : nut(x, luiNgay ? "bc-toi" : "bc-co", "Tôi dạy", !motLan && !that.length)) + nut(x, "bc-o", that.length ? "Sửa" : "Người khác");
      return `<div class="cc-hom-ca"><div class="cc-hom-info"><b>${esc(tenO(x))}</b><small>${chu}</small>${that.length && con.length && den ? `<small>Theo lịch còn ${ten2(con)}, chưa vào ca</small>` : ""}${chua ? "" : k.vr?.().ghiVRQL(x, that) || ""}</div><div class="cc-hom-nut">${cacNut}</div></div>`; };
    const chuPhu = laNghi ? "" : trong.length ? `${trong.length} ca chưa ai vào` : ds.length && ds.every(z => !z.den) ? `${ds.length} ca, chưa tới giờ học` : "";
    return `<section class="card cc-hom bc-ql" aria-label="Ai dạy ${ten}"><div class="cc-dau"><h3>Ai dạy ${ten}${chuPhu ? ` <small class="muted">${chuPhu}</small>` : ""}</h3><div class="lpc-tuan"><button type="button" class="btn small" data-x="bc-lui" data-id="1" aria-label="Ngày trước">‹</button><button type="button" class="btn small" data-x="bc-lui" data-id="-1" aria-label="Ngày sau"${luiNgay ? "" : " disabled"}>›</button></div></div>${nhacThieu(hom)}${laNghi ? '<p class="muted">Ngày này lớp nghỉ.</p>' : (motLan ? `<p class="bc-gop"><button type="button" class="btn primary" data-x="bc-lich" data-id="${gop.map(z => gopO(z.x)).join(";")}">Cả ${gop.length} ca đúng lịch</button></p>` : "") + ds.map(dong).join("") || '<p class="muted">Ngày này không có ca theo lịch.</p>'}<p class="bc-chan"><button type="button" class="btn small" data-x="ld-them" data-id="${hom}">+ Thêm ca ngoài lịch</button></p></section>`;
  }
  // Tờ báo đúng ngày, đúng lịch: máy chủ tự ghi mỗi 15 phút; quản lý đang mở web thì web ghi luôn. Hai bên ghi cùng một mã nên không sinh trùng
  const dangTuGhi = new Set(); let daGhiTen = false;
  async function tuGhi() {
    if (!C()?.isAdmin || !D.caReady) return;
    { const ds = dsGV().map(g => g.ten), c = C(); if (D.bangXong && !daGhiTen && c.giaoVien().length && ds.join("|") !== (bang().ds || []).join("|")) { daGhiTen = true; c.fs.setDoc(c.fs.doc(c.db, "caday", "_bang"), { ds }, { merge: true }).catch(() => {}); } }   // tên giáo viên cho hộp "Dạy thay ai" của giáo viên
    for (const y of D.doica.filter(d => laCong(d) && !dangTuGhi.has(d.id)).sort((a, b) => a.luc - b.luc)) { if (canXem(y, o())) continue; dangTuGhi.add(y.id);
      try { const c = C(); await ghiCong({ gv: y.tu, ten: tenChinh(y.tu, y.tuTen), ngay: y.ngay, ca: y.caMa, coSo: y.coSo, thay: y.thay || "" }); if (y.lyDo) { await c.fs.setDoc(c.fs.doc(c.db, "doica", y.id), { trangThai: "dongy", xuLy: "tu-dong", xuLyLuc: Date.now() }, { merge: true }); y.trangThai = "dongy"; } else { await c.fs.deleteDoc(c.fs.doc(c.db, "doica", y.id)); D.doica = D.doica.filter(d => d.id !== y.id); } } catch (e) { console.warn("Chưa tự ghi được công", e); } }   // tờ không kèm lý do thì xoá, công đã nằm trong bảng
  }
  const choDuyet = () => { const x = o(); return D.doica.filter(laCong).map(y => ({ ...y, vi: canXem(y, x) })).filter(y => y.vi).sort((a, b) => a.luc - b.luc); };
  function yeuCauCho() {
    const ds = choDuyet(); if (!ds.length) return "";
    return `<section class="card cc-sua" aria-label="Yêu cầu sửa công"><h3>Yêu cầu sửa công <span class="nbadge num">${ds.length}</span></h3>${ds.map(y => { const { ca } = o(), p = nguoiDay(ca, [], y.ngay, y.caMa, y.coSo); return `<div class="cc-hom-ca"><div><b>${esc(y.tuTen || y.tu)}</b> · ${esc(moTa(y))}<small><b>${esc(xin(y))}</b>${y.lyDo ? " · " + esc(y.lyDo) : ""}</small><small>${esc(y.vi)} · Đang ghi: ${p.length ? p.map(tenGon).join(", ") : "chưa có ai"}</small></div>
      <div class="cc-hom-nut"><button type="button" class="btn small primary" data-x="bc-ok" data-id="${esc(y.id)}">Duyệt</button><button type="button" class="btn small" data-x="bc-ko" data-id="${esc(y.id)}">Không duyệt</button></div></div>`; }).join("")}</section>`;
  }
  async function xuLy(id, ok, btn) {
    const y = D.doica.find(d => d.id === id), c = C(); if (!y || !c.isAdmin) return; const { db, fs: { doc, setDoc } } = c;
    if (await guiNut(btn, async () => { if (ok) await ghiCong({ gv: y.tu, ten: tenChinh(y.tu, y.tuTen), ngay: y.ngay, ca: y.caMa, coSo: y.coSo, thay: y.thay || "" }, y.viec !== "khong");
      await setDoc(doc(db, "doica", id), { trangThai: ok ? "dongy" : "tuchoi", xuLy: c.mail, xuLyLuc: Date.now() }, { merge: true }); y.trangThai = ok ? "dongy" : "tuchoi"; }, ok ? "Đã duyệt, bảng công đã sửa ✓" : "Đã từ chối")) k.ve();
  }
  function bangThang(thang, nav) {
    if (!CO_SO.includes(csBang)) csBang = CO_SO[0];
    const x = oThat(), r = luoi(thang, csBang, x), th = tongHop(thang, CO_SO, x), thay = dayThay(thang, CO_SO, x), trong = CO_SO.map(cs => luoi(thang, cs, x).reduce((a, n) => a + n.o.filter(z => z.trong).length, 0));
    // Hai ô một ca như file hạch toán; bấm ô nào cũng mở hộp ghi người dạy của ca đó
    const oCong = (n, z) => { const id = gopO({ ngay: n.ngay, ca: z.ca, coSo: csBang }), nhan = esc(`${tenNgay(n.ngay)}, ca ${tenCa(z.ca).toLowerCase()}: ${z.ds.map(p => p.ten).join(", ") || (z.trong ? "thiếu công" : "trống")}`), o1 = (p, phu) => `<td${p.length ? ` style="background:${mau(p[0].gv, p[0].ten)}"` : ""}><button type="button" class="bc-o${z.trong && !phu ? " trong" : ""}" data-x="bc-o" data-id="${id}"${phu ? ' tabindex="-1" aria-hidden="true"' : ` aria-label="${nhan}"`}>${p.map(y => `<span class="${y.thay ? "bc-t" : ""}${y.cho ? " bc-cho" : ""}">${esc(kh(y.gv, y.ten))}</span>`).join(", ") || (z.trong && !phu ? "?" : "")}</button></td>`; return o1(z.ds.slice(0, 1)) + o1(z.ds.slice(1), true); };
    return `<section class="card cc" aria-label="Bảng công tháng"><div class="cc-dau">${nav}<div class="lpc-cs">${CO_SO.map((s, i) => `<button type="button" class="tab" data-x="bc-cs" data-id="${esc(s)}" aria-selected="${s === csBang}">${esc(s)}${trong[i] ? ` <span class="nbadge num" title="Ca thiếu công">${trong[i]}</span>` : ""}</button>`).join("")}</div></div>
      <div class="bc-chep"><button type="button" class="btn primary" data-x="bc-chep" data-id="${thang}">Sao chép sang file hạch toán</button>${linkHT(csBang) ? `<a class="btn" href="${esc(linkHT(csBang))}" target="_blank" rel="noopener">Mở file ${esc(csBang)} ↗</a>` : ""}<p class="muted" id="bc-chep-t" role="status">${daChep === thang + csBang ? cauChep : ""}</p></div>
      ${(n => n ? `<p class="bc-dien"><button type="button" class="btn" data-x="bc-dien" data-id="${thang}">Điền ${n} ca trống theo lịch dạy</button> <span class="muted">Cả hai cơ sở. Điền xong, buổi nào khác lịch thì sửa lại ô đó.</span></p>` : "")(caDien(thang).length)}
      <div class="bc-son" role="group" aria-label="Chọn người rồi bấm vào ô">${dsGV().filter(g => !laThu(g.id)).map(g => `<button type="button" data-x="bc-son" data-id="${esc(g.id)}" aria-pressed="${co === g.id}" style="--m:${mau(g.id, g.ten)}" title="${esc(g.ten)}"><b>${esc(kh(g.id, g.ten))}</b> ${g.id === C().mail ? "Tôi" : esc(String(g.ten).trim().split(/\s+/).pop())}</button>`).join("")}</div>
      <p class="muted bc-chu">${co ? `Đang ghi <b>${esc(dsGV().find(g => g.id === co)?.ten || "")}</b>: bấm ô để ghi, bấm lần nữa để bỏ. <button type="button" class="linkish" data-x="bc-son" data-id="">Thôi</button>` : "Chọn người, rồi bấm vào các ô người đó dạy. <b>?</b> là ca có lớp mà chưa ai chấm."}</p>
      <table class="bc-bang bc-ht"><thead><tr><th colspan="2">Ngày</th>${CA3.map(m => `<th colspan="2">${esc(tenCa(m))}</th>`).join("")}</tr></thead><tbody>${r.map((n, i) => `<tr class="${n.ngay === x.hom ? "hom" : ""}"><th class="${i % 7 ? "" : "bc-dau7"}">${n.thu}</th><th><b class="num">${pad(+n.ngay.slice(8))}</b></th>${n.nghi && !n.o.some(z => z.ds.length) ? '<td colspan="6" class="bc-nghi">Lớp nghỉ</td>' : n.o.map(z => oCong(n, z)).join("")}</tr>`).join("")}</tbody></table>
<p class="bc-chan">${bang().trang ? `<a class="btn small" href="${esc(bang().trang)}" target="_blank" rel="noopener">Mở trang tính ↗</a> <button type="button" class="btn small" data-x="bc-trang" data-id="${thang}">Ghi sang trang tính ngay</button>` : ""}</p></section>
      <section class="card"><h3>Số buổi tháng ${+thang.slice(5)}</h3>${th.length ? `<div class="roster-wrap cc-bang-o"><table class="roster cc-bang"><thead><tr><th>Giáo viên</th>${CO_SO.map(s => `<th>${esc(s)}</th>`).join("")}<th>Tổng</th><th>Dạy thay</th></tr></thead><tbody>${th.map(g => `<tr><td class="hv-o"><b>${esc(g.ten)}</b><small>${esc(kh(g.gv, g.ten))}</small></td>${g.so.map(n => `<td class="num">${n || ""}</td>`).join("")}<td class="num"><b>${g.tong}</b></td><td class="num">${g.thay || ""}</td></tr>`).join("")}</tbody></table></div>` : '<p class="muted">Tháng này chưa có công nào.</p>'}</section>
      ${thay.length ? `<section class="card"><h3>Dạy thay trong tháng</h3><ul class="bc-ds">${thay.map(t => `<li><b>${esc(t.ten)}</b> dạy thay <b>${esc(t.thay)}</b><small>${esc(tenO(t))} · ${esc(tenNgay(t.ngay))}</small></li>`).join("")}</ul></section>` : ""}
      <details class="card ui-help"><summary>Ký hiệu, màu giáo viên và link file hạch toán</summary><p class="muted">Ký hiệu phải giống trong file hạch toán thì công thức đếm buổi mới khớp.</p><div class="bc-kh">${dsGV().map(g => `<label>${esc(g.ten)}<input data-kh="${esc(g.id)}" maxlength="4" value="${esc(kh(g.id, g.ten))}"><input type="color" data-mau="${esc(g.id)}" value="${mau(g.id, g.ten)}" aria-label="Màu của ${esc(g.ten)}"></label>`).join("")}</div>${CO_SO.map(cs => `<label>Link file hạch toán ${esc(cs)}<input type="url" data-ht="${esc(cs)}" placeholder="https://docs.google.com/spreadsheets/…" value="${esc(linkHT(cs))}"></label>`).join("")}<p class="muted">Chỉ tài khoản quản lý đọc được link này.</p><label>Tài khoản thử của anh<select id="bc-thu"><option value="">Không có</option>${dsGV().filter(g => g.id !== C().mail).map(g => `<option value="${esc(g.id)}"${laThu(g.id) ? " selected" : ""}>${esc(g.ten)}</option>`).join("")}</select></label><p class="muted">Bấm thử như giáo viên thật nhưng không vào bảng công, lương, KPI, không nhận thư nhắc.</p><button type="button" class="btn small primary" data-x="bc-kh" data-id="">Lưu</button></details>`;
  }
  const linkHT = cs => { const v = String((D.ht || {})[cs] || ""); return /^https:\/\/docs\.google\.com\/spreadsheets\/[^\s"<>]+$/.test(v) ? v : ""; };
  // Tô như trong trang tính: chọn người rồi bấm ô. Hiện ngay, lưu sau; lưu hỏng thì trả ô về như cũ
  async function son(x) {
    const g = dsGV().find(y => y.id === co); if (!g) return; const { ca, bao: yc } = oThat(), p = nguoiDay(ca, yc, x.ngay, x.ca, x.coSo), cu = p.find(y => y.gv === g.id), bo1 = !!cu && !cu.cho;
    const kia = D.ca.find(c => c.gv === g.id && c.ngay === x.ngay && c.ca === x.ca && c.coSo !== x.coSo && dayThat(c)); if (!bo1 && kia) return C().toast(`${g.ten} đã có công ca này ở ${kia.coSo}.`, "err");
    if (!cu && p.length >= TOI_DA) return C().toast(`Ca này đủ ${TOI_DA} người. Bấm người đang có để bỏ trước.`, "err");
    const truoc = D.ca.find(c => c.gv === g.id && c.ngay === x.ngay && c.ca === x.ca && c.coSo === x.coSo), id = truoc?.id || maCong(x.ngay, x.ca, x.coSo, g.id), khac = () => D.ca.filter(c => c.id !== id);
    const xong = ghiCong({ gv: g.id, ten: g.ten, ...x, thay: cu?.thay || "" }, !bo1); D.ca = bo1 ? khac() : [...khac(), { ...(truoc || {}), id, ...x, gv: g.id, gvTen: g.ten, cong: 1, thay: cu?.thay || "" }]; k.ve();
    try { await xong; await dongTo(g.id, x, bo1 ? "tuchoi" : "dongy"); } catch (e) { D.ca = truoc ? [...khac(), truoc] : khac(); k.ve(); C().toast("Chưa lưu được ô vừa bấm. Kiểm tra mạng rồi bấm lại.", "err"); }
  }
  let daChep = "", cauChep = "";
  async function saoChep(btn, thang) {
    const l = luoiHachToan(thang, csBang, oThat(), p => kh(p.gv, p.ten), p => mau(p.gv, p.ten)), html = htmlDan(l), chu = chuDan(l), so = l.flat().filter(x => x.chu).length, t = document.getElementById("bc-chep-t"); let ok = false;
    try { await navigator.clipboard.write([new ClipboardItem({ "text/html": new Blob([html], { type: "text/html" }), "text/plain": new Blob([chu], { type: "text/plain" }) })]); ok = true; }
    catch (e) { const d = document.createElement("div"); d.contentEditable = "true"; d.style.cssText = "position:fixed;left:-9999px"; d.innerHTML = html; document.body.append(d); const s = getSelection(), r = document.createRange(); r.selectNodeContents(d); s.removeAllRanges(); s.addRange(r); try { ok = document.execCommand("copy"); } catch (er) {} s.removeAllRanges(); d.remove(); }
    if (!ok) return C().toast("Trình duyệt không cho sao chép. Mở web bằng Chrome trên máy tính rồi bấm lại.", "err");
    daChep = thang + csBang; cauChep = `Đã chép ${so} ô công ${esc(csBang)} tháng ${+thang.slice(5)}. Mở file, vào tab <b>THÁNG ${thang.slice(5)}</b>, bấm ô <b>N3</b> rồi dán (Ctrl+V).`; if (t) t.innerHTML = cauChep; C().toast("Đã sao chép ✓");
  }
  // Hộp một ô: bấm tên để ghi hoặc bỏ, lưu ngay. Có nút sang ca kế để ghi bù cả tháng cho nhanh
  function moO(x0) {
    let x = x0; const h = C().moHop(`<div id="bo"></div>`, "Ghi người dạy"), q = s => h.el.querySelector(s);
    const day = () => luoi(x.ngay.slice(0, 7), x.coSo, o()).flatMap(n => n.nghi || n.ngay > C().homNay() ? [] : n.o.filter(z => z.lich || z.ds.length || (n.ngay === x.ngay && z.ca === x.ca)).map(z => ({ ngay: n.ngay, ca: z.ca, coSo: x.coSo })));
    const veO = () => {
      const p = nguoiDay(D.ca, D.doica, x.ngay, x.ca, x.coSo), so = new Map(tongHop(x.ngay.slice(0, 7), [x.coSo], o()).map(g => [g.gv, g.tong])), ds = dsGV().filter(g => !laThu(g.id) || p.some(y => y.gv === g.id)).sort((a, b) => (so.get(b.id) || 0) - (so.get(a.id) || 0)), hang = day(), i = hang.findIndex(y => y.ngay === x.ngay && y.ca === x.ca), truoc = nguoiDay(D.ca, [], new Date(Date.parse(x.ngay) - 7 * 864e5).toISOString().slice(0, 10), x.ca, x.coSo).filter(y => !y.cho), lich = theoLich(x), goi = lich.length ? lich : truoc;
      q("#bo").innerHTML = `<h3>${esc(tenNgay(x.ngay))} · ca ${esc(tenCa(x.ca).toLowerCase())}</h3><p class="muted">${esc(x.coSo)}. Bấm tên người dạy, lưu ngay.</p><ul class="bo-ds">${ds.map(g => { const c = p.find(y => y.gv === g.id); return `<li><button type="button" class="btn bo-n" data-gv="${esc(g.id)}" aria-pressed="${!!c}"><b>${esc(kh(g.id, g.ten))}</b> ${esc(g.ten)}${c?.cho ? ` <small>${c.bao ? "vừa báo" : "đã xếp"}</small>` : ""}</button>${c && !c.cho ? `<select data-thay="${esc(g.id)}" aria-label="${esc(g.ten)} dạy thay ai"><option value="">Dạy ca của mình</option>${[...new Set([...ds.filter(y => y.id !== g.id).map(y => y.ten), ...(c.thay ? [c.thay] : [])])].map(t => `<option value="${esc(t)}"${t === c.thay ? " selected" : ""}>Dạy thay ${esc(t)}</option>`).join("")}</select>` : ""}</li>`; }).join("")}</ul>
        ${!p.length && goi.length ? `<button type="button" class="btn" id="bo-giong">${lich.length ? "Theo lịch" : "Giống tuần trước"}: ${goi.map(y => esc(kh(y.gv, y.ten))).join(", ")}</button>` : ""}
        ${p.length > TOI_DA ? `<p class="muted">Ca này ${p.length} người, trang tính chỉ có ${TOI_DA} ô một ca nên ô thứ hai ghi gộp.</p>` : ""}
        <div class="hop-nut bo-nut"><button class="btn" type="button" id="bo-t"${i > 0 ? "" : " disabled"}>‹ Ca trước</button><button class="btn" type="button" id="bo-s"${i >= 0 && i < hang.length - 1 ? "" : " disabled"}>Ca sau ›</button><button class="btn primary" type="button" id="bo-x">Xong</button></div>`;
      const luu = async (b, viec) => { q("#bo").querySelectorAll("button,select").forEach(n => { n.disabled = true; }); try { await viec(); } catch (e) { C().toast(e?.code === "permission-denied" ? "Máy chủ chưa cho phép ghi." : "Chưa lưu được. Kiểm tra mạng rồi thử lại.", "err"); } veO(); k.ve(); };
      h.el.querySelectorAll("[data-gv]").forEach(b => b.onclick = () => { const g = ds.find(y => y.id === b.dataset.gv), c = p.find(y => y.gv === g.id); const co = !c || c.cho; luu(b, async () => { await ghiCong({ gv: g.id, ten: g.ten, ...x, thay: c?.thay || "" }, co); await dongTo(g.id, x, co ? "dongy" : "tuchoi"); }); });
      h.el.querySelectorAll("[data-thay]").forEach(s => s.onchange = () => { const g = ds.find(y => y.id === s.dataset.thay); luu(s, () => ghiCong({ gv: g.id, ten: g.ten, ...x, thay: s.value })); });
      if (q("#bo-giong")) q("#bo-giong").onclick = e => luu(e.target, async () => { for (const y of goi) await ghiCong({ gv: y.gv, ten: y.ten, ...x }); });
      q("#bo-t").onclick = () => { x = hang[i - 1]; veO(); }; q("#bo-s").onclick = () => { x = hang[i + 1]; veO(); }; q("#bo-x").onclick = () => h.dong();
    };
    veO();
  }
  async function luuKH(btn) {
    const { db, fs: { doc, setDoc } } = C(), kh2 = {}, mau2 = {}, ht = {}, thu2 = [document.getElementById("bc-thu")?.value].filter(Boolean), trung = new Set(), tat = q => document.querySelectorAll(`#vh-body [${q}]`); let loi = "";
    tat("data-kh").forEach(i => { const v = bo(i.value).toUpperCase().replace(/[^A-Z0-9]/g, ""); if (!v) loi = "Còn ô ký hiệu trống."; else if (trung.has(v)) loi = `Ký hiệu ${v} bị trùng.`; trung.add(v); kh2[i.dataset.kh] = v; });
    tat("data-mau").forEach(i => { mau2[i.dataset.mau] = i.value; }); tat("data-ht").forEach(i => { const v = i.value.trim(); if (v && !/^https:\/\/docs\.google\.com\/spreadsheets\//.test(v)) loi = "Link phải là link Google Trang tính."; ht[i.dataset.ht] = v; });
    if (loi) return C().toast(loi, "err");
    if (await guiNut(btn, async () => { await setDoc(doc(db, "caday", "_bang"), { kh: kh2, mau: mau2, thu: thu2, ds: dsGV().map(g => g.ten) }, { merge: true }); if (CO_SO.some(cs => (ht[cs] || "") !== ((D.ht || {})[cs] || ""))) await setDoc(doc(db, "bangluong", "_ht"), ht); }, "Đã lưu ✓")) { D.bang = { ...bang(), kh: kh2, mau: mau2, thu: thu2 }; D.ht = ht; ghiTrang(k.thang()); k.ve(); }
  }
  function lam(loai, id, btn) {
    const c = C();
    if (loai === "bc-co") return guiNut(btn, () => bao(tachO(id)), "Đã chấm công ✓").then(ok => ok && k.ve());
    if (loai === "bc-toi") return guiNut(btn, () => bao(tachO(id)), "Đã ghi công ✓").then(ok => ok && k.ve());
    if (loai === "bc-lich") return guiNut(btn, async () => { for (const x of id.split(";").map(tachO)) for (const y of xemCa(x).con) await ghiCong({ gv: y.gv, ten: y.ten, ...x, thay: y.thay || "" }); }, "Đã ghi công theo lịch ✓").then(ok => ok && k.ve());   // nhiều ca nối bằng ";"
    if (loai === "bc-ngay") { luiNgay = luiMay(id); return k.ve(); }
    if (loai === "bc-lui") { luiNgay = Math.max(0, luiNgay + Number(id)); return k.ve(); }
    if (loai === "bc-xin") return moXin(id ? tachO(id) : null);
    if (loai === "bc-chep") return saoChep(btn, id);
    if (loai === "bc-dien") return k.xacNhan(btn, () => dienLich(btn, id), "Bấm lần nữa để điền");
    if (loai === "bc-huy") return k.xacNhan(btn, () => guiNut(btn, async () => { await c.fs.deleteDoc(c.fs.doc(c.db, "doica", id)); D.doica = D.doica.filter(d => d.id !== id); }, "Đã huỷ yêu cầu").then(ok => ok && k.ve()), "Bấm lần nữa để huỷ");
    if (loai === "bc-ok" || loai === "bc-ko") return xuLy(id, loai === "bc-ok", btn);
    if (loai === "bc-cs") { csBang = id; return k.ve(); }
    if (loai === "bc-o") return tachO(id).ngay > c.homNay() ? co ? c.toast("Ca này chưa tới, chưa ghi công được.", "err") : k.themCa(id) : co && btn?.closest(".bc-ht") ? son(tachO(id)) : moO(tachO(id));
    if (loai === "bc-son") { co = co === id ? "" : id; return k.ve(); }
    if (loai === "bc-kh") return luuKH(btn);
    if (loai === "bc-trang") return (async () => { const cu = btn.textContent; btn.disabled = true; btn.textContent = "Đang ghi…"; try { const r = await c.goiMay({ viec: "ghi-cong", thang: id }); c.toast(r?.ok ? "Đã ghi sang trang tính ✓" : r?.loi || "Chưa ghi được, thử lại sau.", r?.ok ? undefined : "err"); } catch (e) { c.toast("Chưa ghi được. Kiểm tra mạng rồi bấm lại.", "err"); } btn.disabled = false; btn.textContent = cu; k.ve(); })();
  }
  return { o, laThu, bao, boBao, ghiCong, tenKhac, tenToi, tenGon, theoLich, dsGV, caHomNay, tuGhi, yeuCauCuaToi, baoCaoHomNay, yeuCauCho, choDuyet, bangThang, lam };
}
