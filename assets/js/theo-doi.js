// THEO DÕI LỚP (Vận hành → Học viên): đi học, nộp bài, đồ vẽ, tiến độ, bạn cần lưu ý, báo cáo tuần của giáo viên.
// Lưu ở kiemtra (chỉ giáo viên, quản lý đọc được): loai "do" đủ/thiếu đồ, "ghi" ghi chú, "tuan" báo cáo tuần, "xem" quản lý đã xem. Không có trường "ngay" nên không lẫn với phiếu ra ca.
// Học phí ở kho/_hocphi: chỉ quản lý đọc, ghi được.
import { tienDoEm } from "./kiem-bai.js?v=20261224f";
import { dangNghi, datNghi, hocLai } from "./tam-nghi.js?v=20261223";
// Mốc gắn cờ anh Bình chốt 25/12/2026. Nghỉ có phép không tính.
export const MOC = { vangTuan: 2, vangThang: 3, noVang: 2, noDo: 3 };
const congNgay = (iso, n) => new Date(Date.parse(iso) + n * 864e5).toISOString().slice(0, 10), thuSo = iso => new Date(iso + "T00:00:00Z").getUTCDay();
export const dauTuan = iso => congNgay(iso, -((thuSo(iso) + 6) % 7));
const ngan = iso => iso ? `${+iso.slice(8, 10)}/${+iso.slice(5, 7)}` : "", ngayCua = t => t > 1 ? new Date(t + 7 * 36e5).toISOString().slice(0, 10) : "", so1 = n => String(Math.round(n * 10) / 10).replace(".", ",");
const soDiem = v => { const n = parseFloat(String(v ?? "").replace(",", ".")); return n >= 0 && n <= 10 ? n : null; };
export const csGon = cs => /kim/i.test(cs || "") ? "Kim Quan" : /bình/i.test(cs || "") ? "Bình Phú" : cs || "Chưa rõ";
export const namHv = r => Number(r.namSinh || String(r.ngaySinh || "").slice(0, 4)) || 0, tenLop = r => namHv(r) ? "2K" + (namHv(r) - 2000) : "Chưa rõ lớp";
const bo = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().trim();
const COMAT = ["co", "muon", "bu"], KIEU = { chu: "Cần lưu ý", ph: "Đã nhắn phụ huynh", diem: "Điểm thi thử", khac: "Ghi chú" };
// Một bạn: gom số rồi tự gắn cờ. d: { r, dd (điểm danh), p (tiến độ), fb (nhận xét), dong (bài của em), do_, ghi (ghi chú), hoc (tiến độ giáo trình) }
export function xetEm({ r, dd = {}, p = {}, fb = {}, dong = [], do_ = null, ghi = [], hoc = null }, hom, diemDat = 7.5) {
  const t2 = dauTuan(hom), dau = hom.slice(0, 8) + "01", buoi = Object.keys(dd).filter(k => /^\d{4}-\d{2}-\d{2}_/.test(k) && k.slice(0, 10) <= hom).sort().reverse();
  const dem = tu => { const o = { co: 0, vang: 0, phep: 0 }; buoi.forEach(k => { if (k.slice(0, 10) < tu || dangNghi(r, k.slice(0, 10)) && !COMAT.includes(dd[k])) return; const v = dd[k]; if (COMAT.includes(v)) o.co++; else if (v === "vang" || v === "phep") o[v]++; }); return o; };
  const tuan = dem(t2), thang = dem(dau), no = tienDoEm(dong).no, han = dong.filter(d => d.h.han && d.h.han < hom && d.h.han >= congNgay(hom, -30)), nop = han.filter(d => d.nop || d.fb).length;
  const diem = Object.values(fb).filter(x => x && typeof x === "object" && soDiem(x.diem) !== null).sort((a, b) => (b.luc || 0) - (a.luc || 0)).slice(0, 6).map(x => soDiem(x.diem)), tb = diem.length >= 2 ? diem.reduce((a, b) => a + b, 0) / diem.length : null;
  const co = [], them = (muc, chu) => co.push({ muc, chu });
  if (tuan.vang >= MOC.vangTuan) them("do", `Vắng ${tuan.vang} buổi tuần này`); if (thang.vang >= MOC.vangThang) them("do", `Vắng ${thang.vang} buổi tháng này`);
  if (no.length >= MOC.noVang) them(no.length >= MOC.noDo ? "do" : "vang", `Nợ ${no.length} bài`);
  if (tb !== null && tb < diemDat) them("vang", `Điểm TB ${so1(tb)}`); if (do_?.thieu) them("vang", do_.mon ? `Thiếu ${do_.mon}` : "Thiếu đồ");
  const luuY = ghi.filter(g => g.kieu === "chu" && !g.xong); if (luuY.length) them("vang", "Giáo viên lưu ý");
  const dot = Object.keys(p.hoaCu || {}).filter(d => p.hoaCu[d]?.mon?.length).sort().pop(), thi = ghi.filter(g => g.kieu === "diem").sort((a, b) => b.luc - a.luc)[0];
  return { id: r.id, r, ten: r.ten || r.id, cs: csGon(r.coso), lop: tenLop(r), buoi: buoi.map(k => [k, dd[k]]), tuan, thang, no, han: han.length, nop, dong, tb, do_, don: dot ? { dot, ck: !!p.hoaCu[dot].ck } : null, hoc, thi, ghi, luuY, co, muc: co.some(x => x.muc === "do") ? "do" : co.length ? "vang" : "" };
}
const phanTram = (a, b) => b ? Math.round(a / b * 100) : null;
export function tomTat(ds) {
  const s = (f) => ds.reduce((n, e) => n + f(e), 0);
  return { siSo: ds.length, diHoc: phanTram(s(e => e.tuan.co), s(e => e.tuan.co + e.tuan.vang + e.tuan.phep)), nop: phanTram(s(e => e.nop), s(e => e.han)), thieuDo: ds.filter(e => e.do_?.thieu).length, chuaRo: ds.filter(e => !e.do_).length, luuY: ds.filter(e => e.muc).length, gap: ds.filter(e => e.muc === "do").length };
}
export const xepLuuY = ds => ds.filter(e => e.muc).sort((a, b) => (a.muc === "do" ? 0 : 1) - (b.muc === "do" ? 0 : 1) || b.co.length - a.co.length || a.ten.localeCompare(b.ten, "vi"));
// Gói số liệu cho Sổ Boss Bình: chỉ tên và số, không có Gmail, điện thoại, học phí
export function goiSo(ds, hom, luc, bao = []) {
  return { v: 1, hom, luc, em: ds.map(e => ({ t: e.ten, cs: e.cs, l: e.lop, m: e.muc, co: e.co.map(x => [x.muc, x.chu]), tu: [e.tuan.co, e.tuan.vang, e.tuan.phep], th: [e.thang.co, e.thang.vang, e.thang.phep], no: e.no.map(d => String(d.h.ten).slice(0, 60)).slice(0, 8), nn: e.no.length, n: [e.nop, e.han], d: e.do_ ? e.do_.thieu ? e.do_.mon || "thiếu" : "" : null, dh: e.don ? [e.don.dot, e.don.ck ? 1 : 0] : null, h: e.hoc ? `${e.hoc.xong}/${e.hoc.tong} buổi${e.hoc.dang ? " · " + e.hoc.dang : ""}` : "", b: e.tb === null ? null : Math.round(e.tb * 10) / 10, g: e.luuY.map(x => x.nd.slice(0, 160)).slice(0, 2) })), bao: bao.slice(0, 12) };
}

/* ---------- Giao diện. k: { C, esc, ve } từ van-hanh.js ---------- */
export function taoTheoDoi(k) {
  const { esc } = k, C = () => k.C(); let ghi = [], hp = null, nghe = [], cua = "", cs = "", lop = "", xem = "luuy", nopTheo = "ban", tim = "", loi = "";
  const bam = () => { if (cua === C().mail) return; dung(); cua = C().mail; const c = C(), { db, fs: { collection, query, where, onSnapshot, doc } } = c, chu = cua;
    const them = u => { nghe.push(u); c.themHuy(u); };
    them(onSnapshot(query(collection(db, "kiemtra"), where("loai", "in", ["do", "ghi", "tuan", "xem"])), s => { if (cua !== chu) return; ghi = s.docs.map(d => ({ ...d.data(), id: d.id })).filter(x => ["do", "ghi", "tuan", "xem"].includes(x.loai)); loi = ""; k.ve(); }, e => { loi = (e && e.code) || "loi"; k.ve(); }));
    if (c.isAdmin) them(onSnapshot(doc(db, "kho", "_hocphi"), d => { hp = (d.data && d.data()) || {}; if (cua === chu) k.ve(); }, () => {})); };
  const dung = () => { nghe.forEach(u => { try { u(); } catch (e) {} }); nghe = []; ghi = []; hp = null; cua = ""; };
  const cuaEm = (loai, id) => ghi.filter(x => x.loai === loai && x.hv === id);
  function tatCa() { const L = C().lop(), hom = C().homNay(); return L.hv.map(r => ({ r, nghi: r.nghiHoc === true })).filter(x => !x.nghi).map(({ r }) => xetEm({ r, dd: L.dd[r.id], p: L.p[r.id], fb: L.fb[r.id], dong: L.dong.get(r.id) || [], do_: cuaEm("do", r.id)[0] || null, ghi: cuaEm("ghi", r.id), hoc: L.hoc(r) }, hom, L.diemDat)); }
  const loc = ds => ds.filter(e => (!cs || e.cs === cs) && (!lop || e.lop === lop) && (!tim || bo(e.ten).includes(bo(tim)))), dangHoc = ds => ds.filter(e => !dangNghi(e.r, C().homNay()));
  const chips = e => e.co.map(x => `<span class="chip ${x.muc === "do" ? "bad" : "warn"}">${esc(x.chu)}</span>`).join(""), nut = (x, id, chu, lop_ = "btn small") => `<button type="button" class="${lop_}" data-x="td-${x}" data-id="${esc(id)}">${chu}</button>`;
  const hang = (e, phai, duoi) => `<li class="td-em ${e.muc}"><button type="button" class="td-ten" data-x="td-em" data-id="${esc(e.id)}"><b>${esc(e.ten)}</b><small>${esc(e.cs)} · ${esc(e.lop)}</small></button>${phai ? `<span class="td-phai">${phai}</span>` : ""}${duoi ? `<div class="td-duoi">${duoi}</div>` : ""}</li>`;
  const ds_ = (ds, f, rong) => ds.length ? `<ul class="td-ds">${ds.map(f).join("")}</ul>` : `<p class="muted">${rong}</p>`;
  const theo = f => (a, b) => f(b) - f(a) || a.ten.localeCompare(b.ten, "vi");
  const MAN = {
    luuy: ds => `<h3>Bạn cần lưu ý</h3>` + ds_(xepLuuY(ds), e => hang(e, "", chips(e) + e.luuY.map(g => `<p>${esc(g.nd)} <small class="muted">${esc(g.ten || "")} ${ngan(ngayCua(g.luc))}</small></p>`).join("")), "Không có bạn nào bị gắn cờ."),
    siso: ds => `<h3>Danh sách lớp</h3>` + ds_([...ds].sort((a, b) => a.ten.localeCompare(b.ten, "vi")), e => hang(e, dangNghi(e.r, C().homNay()) ? '<span class="chip">Tạm nghỉ</span>' : "", ""), "Không có bạn nào.") + (C().isAdmin ? luuTru() : ""),
    dihoc: ds => `<h3>Đi học</h3><p class="muted">Vắng không phép ${MOC.vangTuan} buổi một tuần hoặc ${MOC.vangThang} buổi một tháng thì tự gắn cờ đỏ.</p>` + ds_([...ds].sort(theo(e => e.tuan.vang * 10 + e.thang.vang)), e => hang(e, `<b class="num${e.thang.vang ? " do" : ""}">Vắng ${e.thang.vang}</b>`, `<small>Tuần này: ${e.tuan.co} buổi có mặt, ${e.tuan.vang} vắng, ${e.tuan.phep} phép. Tháng này: ${e.thang.co} có mặt, ${e.thang.vang} vắng, ${e.thang.phep} phép.</small>`), "Chưa có bạn nào."),
    nop: ds => `<h3>Nộp bài</h3><div class="tabs nho" role="group" aria-label="Xem theo">${[["ban", "Theo bạn"], ["bai", "Theo bài"]].map(([v, t]) => `<button type="button" class="tab" data-x="td-theo" data-id="${v}" aria-pressed="${nopTheo === v}">${t}</button>`).join("")}</div>` + (nopTheo === "ban"
      ? ds_([...ds].sort(theo(e => e.no.length)), e => hang(e, e.no.length ? `<b class="num do">Nợ ${e.no.length} bài</b>` : '<span class="chip ok">Đủ</span>', e.no.length ? `<small>${esc(e.no.slice(0, 5).map(d => d.h.ten).join(", "))}${e.no.length > 5 ? ` và ${e.no.length - 5} bài khác` : ""}</small>` : ""), "Chưa có bạn nào.")
      : theoBai(ds)),
    do: ds => `<h3>Đồ vẽ</h3><p class="muted">Bạn nào thiếu đồ thì bấm Thiếu rồi ghi món. Chưa bấm gì là chưa kiểm tra.</p>` + ds_([...ds].sort(theo(e => e.do_?.thieu ? 2 : e.do_ ? 0 : 1)), e => hang(e, "", `${nut("du", e.id, e.do_ && !e.do_.thieu ? "✓ Đủ đồ" : "Đủ đồ", "btn small" + (e.do_ && !e.do_.thieu ? " primary" : ""))}${nut("thieu", e.id, e.do_?.thieu ? "Thiếu: " + esc(e.do_.mon || "chưa ghi món") : "Thiếu", "btn small" + (e.do_?.thieu ? " td-do" : ""))}${e.don ? `<small>Đặt mua ngày ${ngan(e.don.dot)}, ${e.don.ck ? "đã báo chuyển khoản" : "chưa chuyển khoản"}</small>` : ""}`), "Chưa có bạn nào."),
    hoc: ds => `<h3>Tiến độ học</h3>` + ds_([...ds].sort((a, b) => (a.hoc?.xong || 0) - (b.hoc?.xong || 0) || a.ten.localeCompare(b.ten, "vi")), e => hang(e, e.hoc ? `<b class="num">${e.hoc.xong}/${e.hoc.tong} buổi</b>` : "", `<small>${esc([e.hoc?.dang && "Đang ở " + e.hoc.dang, e.tb !== null && "điểm bài gần đây " + so1(e.tb), e.thi && "thi thử: " + e.thi.nd].filter(Boolean).join(" · ") || "Chưa có dữ liệu")}</small>`), "Chưa có bạn nào."),
    tuan: () => baoTuan(),
  };
  function theoBai(ds) {
    const m = new Map(); ds.forEach(e => e.dong.forEach(d => { const o = m.get(d.h.id) || { h: d.h, nop: [], chua: [] }; (d.nop || d.fb ? o.nop : o.chua).push(e.ten); m.set(d.h.id, o); }));
    const l = [...m.values()].sort((a, b) => String(b.h.han || "").localeCompare(String(a.h.han || ""))).slice(0, 30);
    return l.length ? `<div class="td-bai">${l.map(o => `<details><summary><span><b>${esc(o.h.ten)}</b><small>${o.h.han ? "Hạn " + ngan(o.h.han) : "Chưa đặt hạn"}</small></span><b class="num">${o.nop.length}/${o.nop.length + o.chua.length}</b></summary>${o.chua.length ? `<p class="do">Chưa nộp: ${esc(o.chua.sort((a, b) => a.localeCompare(b, "vi")).join(", "))}</p>` : '<p class="muted">Cả lớp đã nộp.</p>'}</details>`).join("")}</div>` : '<p class="muted">Chưa giao bài nào.</p>';
  }
  function luuTru() { const ds = C().lop().hv.filter(r => r.nghiHoc === true && (!cs || csGon(r.coso) === cs)); return `<details class="td-luu"><summary><b>Lưu trữ: ${ds.length} bạn đã nghỉ</b></summary>${ds.length ? `<ul class="td-ds">${ds.map(r => `<li class="td-em"><span class="td-ten"><b>${esc(r.ten || r.id)}</b><small>${esc(csGon(r.coso))}</small></span>${nut("lai", r.id, "Đi học lại")}</li>`).join("")}</ul>` : '<p class="muted">Bạn nào nghỉ hẳn thì mở hồ sơ, bấm Chuyển vào Lưu trữ.</p>'}</details>`; }

  /* Báo cáo tuần: số đi học, nộp bài, đồ vẽ web tự điền; giáo viên chỉ ghi thêm */
  const O4 = [["do", "Mua đồ"], ["nop", "Nộp bài"], ["di", "Đi học"], ["luu", "Bạn cần lưu ý"]];
  function tuDien(coSo) {
    const ds = dangHoc(tatCa()).filter(e => e.cs === coSo), t = tomTat(ds), ten = l => l.slice(0, 15).map(e => e.ten).join(", ") + (l.length > 15 ? ` và ${l.length - 15} bạn khác` : ""), no = ds.filter(e => e.no.length).sort(theo(e => e.no.length)), v = ds.filter(e => e.tuan.vang).sort(theo(e => e.tuan.vang)), th = ds.filter(e => e.do_?.thieu);
    return { do: th.length ? `${th.length} bạn thiếu đồ: ${ten(th)}` : t.chuaRo ? `Chưa kiểm tra ${t.chuaRo} bạn` : "Cả lớp đủ đồ", nop: `${t.nop === null ? "Chưa có bài tới hạn" : `Đã nộp ${t.nop}% số bài`}${no.length ? `. Nợ bài: ${ten(no)}` : ""}`, di: `${t.diHoc === null ? "Chưa điểm danh" : `Có mặt ${t.diHoc}%`}${v.length ? `. Vắng: ${ten(v)}` : ""}`, luu: ten(xepLuuY(ds).filter(e => e.muc === "do")) || "Không có bạn nào cờ đỏ" };
  }
  function baoTuan() {
    const c = C(), t2 = dauTuan(c.homNay()), ds = ghi.filter(x => x.loai === "tuan").sort((a, b) => b.luc - a.luc), xemR = new Set(ghi.filter(x => x.loai === "xem").map(x => x.bao)), tuan = `${ngan(t2)} – ${ngan(congNgay(t2, 6))}`;
    const the = b => `<details class="td-bao"${c.isAdmin && !xemR.has(b.id) ? " open" : ""}><summary><span><b>${esc(b.ten || b.ai)} · ${esc(b.coSo)}</b><small>Tuần ${ngan(b.tuan)} – ${ngan(congNgay(b.tuan, 6))}</small></span>${xemR.has(b.id) ? '<span class="chip ok">Đã xem</span>' : '<span class="chip warn">Chưa xem</span>'}</summary><dl>${O4.map(([o, t]) => `<dt>${t}</dt><dd>${esc((b.so || {})[o] || "")}${(b.nd || {})[o] ? `<br><b>${esc(b.nd[o])}</b>` : ""}</dd>`).join("")}</dl>${c.isAdmin && !xemR.has(b.id) ? nut("daxem", b.id, "Đã xem", "btn small primary") : ""}</details>`;
    const cua_ = c.isAdmin ? ds : ds.filter(b => b.ai === c.mail);
    return `<h3>Báo cáo tuần ${tuan}</h3>${soan(t2)}<h4>${c.isAdmin ? "Báo cáo giáo viên đã gửi" : "Báo cáo tôi đã gửi"}</h4>${cua_.length ? cua_.slice(0, 16).map(the).join("") : '<p class="muted">Chưa có báo cáo nào.</p>'}`;
  }
  function soan(t2) {
    const c = C(); if (c.isAdmin) return "";
    return `<div class="vh-nut">${["Bình Phú", "Kim Quan"].map(x => { const co = ghi.some(b => b.loai === "tuan" && b.ai === c.mail && b.coSo === x && b.tuan === t2); return nut("soan", x, `${co ? "Sửa" : "Viết"} báo cáo ${x}`, "btn" + (co ? "" : " primary")); }).join("")}</div>`;
  }
  function moSoan(coSo) {
    const c = C(), t2 = dauTuan(c.homNay()), cu = ghi.find(b => b.loai === "tuan" && b.ai === c.mail && b.coSo === coSo && b.tuan === t2), so = tuDien(coSo);
    const h = c.moHop(`<h3>Báo cáo tuần · ${esc(coSo)}</h3><p class="muted">Số liệu web đã tự điền. Anh chị chỉ ghi thêm chỗ cần nói rõ.</p>${O4.map(([o, t]) => `<label class="td-o"><b>${t}</b><small>${esc(so[o])}</small><textarea data-o="${o}" rows="2" maxlength="600" placeholder="${o === "luu" ? "Bạn nào cần để ý, vì sao" : "Ghi thêm nếu cần"}">${esc(cu?.nd?.[o] || "")}</textarea></label>`).join("")}<div class="hop-nut"><button type="button" class="btn" data-dong>Huỷ</button><button type="button" class="btn primary" id="td-gui">Gửi quản lý</button></div>`, "Báo cáo tuần");
    h.el.querySelector("#td-gui").onclick = async e => { const nd = {}; h.el.querySelectorAll("[data-o]").forEach(x => nd[x.dataset.o] = x.value.trim());
      if (await k.guiNut(e.target, () => ghiVao(`tuan-${t2}-${coSo === "Kim Quan" ? "kq" : "bp"}-${c.mail}`, { loai: "tuan", tuan: t2, coSo, so, nd }), "Đã gửi báo cáo ✓")) h.dong(); };
  }
  const ghiVao = (id, o) => { const c = C(), { db, fs: { doc, setDoc } } = c; return setDoc(doc(db, "kiemtra", id), { ...o, ai: c.mail, ten: c.gvToi?.()?.ten || c.ten, luc: Date.now() }); };

  /* Hồ sơ một bạn */
  const TT = { co: "Có mặt", muon: "Đi muộn", bu: "Học bù", vang: "Vắng", phep: "Có phép" }, thangNay = () => C().homNay().slice(0, 7);
  function moEm(id) {
    const e = tatCa().find(x => x.id === id), c = C(); if (!e) return; const r = e.r, hom = c.homNay(), vao = r.ngayVao || ngayCua(r.duyetLuc);
    const thang = [0, 1, 2].map(n => { const [y, m] = thangNay().split("-").map(Number), d = new Date(Date.UTC(y, m - 1 - n, 1)); return d.toISOString().slice(0, 7); }), dongHP = t => (hp?.[t] || {})[id];
    const h = c.moHop(`<h3>${esc(e.ten)}</h3><p class="muted">${esc([e.cs, e.lop, r.khoi, dangNghi(r, hom) ? "Đang bảo lưu" : "Đang học"].filter(Boolean).join(" · "))}</p>${e.co.length ? `<p class="td-duoi">${chips(e)}</p>` : ""}
      <dl class="td-hs"><dt>Ngày vào học</dt><dd>${vao ? c.ngayVN(vao) : "Chưa có"}</dd><dt>Phụ huynh</dt><dd>${r.sdtPh ? `<a href="tel:${esc(r.sdtPh)}">${esc(r.sdtPh)}</a>` : "Chưa có số"}</dd><dt>Đi học tháng này</dt><dd>${e.thang.co} có mặt, ${e.thang.vang} vắng, ${e.thang.phep} phép</dd><dt>Bài tập</dt><dd>${e.no.length ? `<b class="do">Nợ ${e.no.length} bài</b>: ${esc(e.no.map(d => d.h.ten).join(", "))}` : "Không nợ bài"}</dd><dt>Giáo trình</dt><dd>${e.hoc ? `${e.hoc.xong}/${e.hoc.tong} buổi${e.hoc.dang ? ", đang ở " + esc(e.hoc.dang) : ""}` : "Chưa có dữ liệu"}</dd><dt>Đồ vẽ</dt><dd>${e.do_ ? e.do_.thieu ? `<b class="do">Thiếu ${esc(e.do_.mon || "đồ")}</b>` : "Đủ đồ" : "Chưa kiểm tra"}</dd></dl>
      ${c.isAdmin ? `<h4>Học phí</h4><div class="vh-nut">${thang.map(t => `<button type="button" class="btn small${dongHP(t) ? " primary" : ""}" data-hp="${t}" aria-pressed="${!!dongHP(t)}"${hp ? "" : " disabled"}>Tháng ${+t.slice(5)}: ${dongHP(t) ? "đã đóng" : "chưa đóng"}</button>`).join("")}</div><p class="muted">Chỉ quản lý thấy mục này.</p>` : ""}
      <h4>Ghi chú</h4><div class="td-them"><select id="td-kieu" aria-label="Loại ghi chú">${Object.entries(KIEU).map(([v, t]) => `<option value="${v}">${t}</option>`).join("")}</select><textarea id="td-nd" rows="2" maxlength="500" aria-label="Nội dung" placeholder="Viết ngắn gọn. Học viên không thấy phần này."></textarea><button type="button" class="btn small primary" id="td-luu">Lưu ghi chú</button></div>
      <ul class="td-ls">${[...e.ghi].sort((a, b) => b.luc - a.luc).slice(0, 20).map(g => `<li><span><b>${KIEU[g.kieu] || "Ghi chú"}${g.xong ? " (đã xong)" : ""}</b> ${esc(g.nd)}<small>${esc(g.ten || "")} · ${ngan(ngayCua(g.luc))}</small></span>${g.kieu === "chu" && !g.xong ? `<button type="button" class="linkish" data-xong="${esc(g.id)}">Đã xong</button>` : ""}${c.isAdmin ? `<button type="button" class="linkish" data-xoa="${esc(g.id)}">Xoá</button>` : ""}</li>`).join("") || '<li class="muted">Chưa có ghi chú.</li>'}</ul>
      <details><summary><b>Lịch sử điểm danh, bài, điểm</b></summary><p class="td-duoi">${e.buoi.slice(0, 24).map(([b, v]) => `<span class="chip ${COMAT.includes(v) ? "ok" : v === "vang" ? "bad" : "warn"}">${ngan(b.slice(0, 10))} ${TT[v] || esc(String(v))}</span>`).join("") || "Chưa có điểm danh."}</p><ul class="td-ls">${e.dong.filter(d => d.nop || d.fb).sort((a, b) => (b.nop || 0) - (a.nop || 0)).slice(0, 20).map(d => `<li><span><b>${esc(d.h.ten)}</b><small>${d.nop > 1 ? "Nộp " + ngan(ngayCua(d.nop)) : "Đã nộp"}${d.fb?.diem ? ` · ${esc(d.fb.diem)} điểm` : ""}${d.fb?.nhanXet ? ` · ${esc(String(d.fb.nhanXet).slice(0, 160))}` : ""}</small></span></li>`).join("") || '<li class="muted">Chưa nộp bài nào.</li>'}</ul></details>
      ${c.isAdmin ? `<details><summary><b>Sửa hồ sơ, lưu trữ</b></summary><form id="td-sua" class="fgrid"><label>Họ tên<input name="ten" required maxlength="80" value="${esc(r.ten || "")}"></label><label>Cơ sở<select name="coso">${["Bình Phú", "Kim Quan"].map(x => `<option${e.cs === x ? " selected" : ""}>${x}</option>`).join("")}</select></label><label>Khối<select name="khoi">${["", "Khối H", "Khối V", "Cả H và V", "Cơ bản", "Chưa xác định"].map(x => `<option value="${x}"${(r.khoi || "") === x ? " selected" : ""}>${x || "Chưa chọn"}</option>`).join("")}</select></label><label>Ngày vào học<input type="date" name="ngayVao" value="${esc(vao)}"></label><label>Số phụ huynh<input name="sdtPh" inputmode="tel" maxlength="15" value="${esc(r.sdtPh || "")}"></label><button class="btn small primary" type="submit">Lưu hồ sơ</button></form><p class="muted">Lưu trữ: bạn đã nghỉ hẳn. Web không nhắc bài, nhắc mua đồ, không tính vắng nữa, dữ liệu vẫn giữ. Bảo lưu có hẹn ngày thì dùng Cho nghỉ ở trang Quản lý.</p><button type="button" class="btn small" id="td-tru">Chuyển vào Lưu trữ</button></details>` : ""}
      <div class="hop-nut"><button type="button" class="btn" data-dong>Đóng</button></div>`, "Hồ sơ " + e.ten), q = s => h.el.querySelector(s), lai = () => { h.dong(); k.ve(); setTimeout(() => moEm(id), 0); };
    h.chanDong = () => q("#td-nd")?.value.trim() ? "Ghi chú chưa lưu." : "";
    q("#td-luu").onclick = async ev => { const nd = q("#td-nd").value.trim(); if (!nd) return c.toast("Viết nội dung trước.", "err"); if (await k.guiNut(ev.target, () => ghiVao(`ghi-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`, { loai: "ghi", hv: id, kieu: q("#td-kieu").value, nd }), "Đã lưu ghi chú ✓")) { q("#td-nd").value = ""; lai(); } };
    const { db, fs: { doc, setDoc, deleteDoc } } = c;
    h.el.querySelectorAll("[data-xong]").forEach(b => b.onclick = async () => { const g = ghi.find(x => x.id === b.dataset.xong); if (g && await k.guiNut(b, () => setDoc(doc(db, "kiemtra", g.id), { ai: c.mail, xong: true }, { merge: true }), "Đã xong ✓")) lai(); });
    h.el.querySelectorAll("[data-xoa]").forEach(b => b.onclick = () => k.xacNhan(b, async () => { if (await k.guiNut(b, () => deleteDoc(doc(db, "kiemtra", b.dataset.xoa)), "Đã xoá.")) lai(); }, "Bấm lần nữa để xoá"));
    h.el.querySelectorAll("[data-hp]").forEach(b => b.onclick = async () => { const t = b.dataset.hp, moi = dongHP(t) ? 0 : Date.now(); if (await k.guiNut(b, () => setDoc(doc(db, "kho", "_hocphi"), { [t]: { [id]: moi } }, { merge: true }), moi ? "Đã ghi đóng học phí ✓" : "Đã bỏ dấu đóng.")) lai(); });
    if (q("#td-sua")) q("#td-sua").onsubmit = async ev => { ev.preventDefault(); const f = ev.target, o = { ten: f.ten.value.trim(), coso: f.coso.value, khoi: f.khoi.value, ngayVao: f.ngayVao.value, sdtPh: f.sdtPh.value.replace(/[\s.\-]/g, "") }; if (!o.ten) return; if (await k.guiNut(f.querySelector("[type=submit]"), () => setDoc(doc(db, "hocvien", id), o, { merge: true }), "Đã lưu hồ sơ ✓")) lai(); };
    if (q("#td-tru")) q("#td-tru").onclick = ev => k.xacNhan(ev.target, async () => { if (await k.guiNut(ev.target, () => setDoc(doc(db, "hocvien", id), { nghiHoc: true, tamNghi: datNghi(r, hom, { tu: hom, den: "", lyDo: "Đã nghỉ học" }) }, { merge: true }), `Đã chuyển ${e.ten} vào Lưu trữ ✓`)) { h.dong(); k.ve(); } }, "Bấm lần nữa để chuyển");
  }
  async function lam(loai, id, btn) {
    const c = C(), v = loai.slice(3);
    if (v === "xem") { xem = id; return k.ve(); } if (v === "cs") { cs = id; return k.ve(); } if (v === "theo") { nopTheo = id; return k.ve(); } if (v === "em") return moEm(id); if (v === "soan") return moSoan(id);
    if (v === "du") return k.guiNut(btn, () => ghiVao("do-" + id, { loai: "do", hv: id, thieu: false, mon: "" }), "Đã ghi đủ đồ ✓").then(() => k.ve());
    if (v === "thieu") { const e = tatCa().find(x => x.id === id), h = c.moHop(`<h3>${esc(e?.ten || "")} thiếu gì?</h3><label>Món còn thiếu<input id="td-mon" maxlength="120" placeholder="VD: bảng vẽ, bút chì 6B" value="${esc(e?.do_?.mon || "")}"></label><div class="hop-nut"><button type="button" class="btn" data-dong>Huỷ</button><button type="button" class="btn primary" id="td-ghi">Lưu</button></div>`, "Thiếu đồ"); h.el.querySelector("#td-ghi").onclick = async ev => { if (await k.guiNut(ev.target, () => ghiVao("do-" + id, { loai: "do", hv: id, thieu: true, mon: h.el.querySelector("#td-mon").value.trim() }), "Đã ghi ✓")) { h.dong(); k.ve(); } }; return; }
    if (v === "daxem") return k.guiNut(btn, () => ghiVao("xem-" + id, { loai: "xem", bao: id }), "Đã đánh dấu xem ✓").then(() => k.ve());
    if (v === "lai") { const r = c.lop().hv.find(x => x.id === id); return k.xacNhan(btn, () => k.guiNut(btn, () => c.fs.setDoc(c.fs.doc(c.db, "hocvien", id), { nghiHoc: false, tamNghi: hocLai(r, c.homNay()) }, { merge: true }), "Đã đưa lại vào lớp ✓").then(() => k.ve()), "Bấm lần nữa để xác nhận"); }
    if (v === "so") { const ds = dangHoc(tatCa()), xemR = new Set(ghi.filter(x => x.loai === "xem").map(x => x.bao)), chu = JSON.stringify(goiSo(ds, c.homNay(), Date.now(), ghi.filter(x => x.loai === "tuan").sort((a, b) => b.luc - a.luc).map(b => ({ i: b.id.slice(0, 40), t: b.ten || "", cs: b.coSo, w: b.tuan, s: b.so || {}, n: b.nd || {}, x: xemR.has(b.id) ? 1 : 0 })))); try { await navigator.clipboard.writeText(chu); c.toast("Đã chép. Mở Sổ Boss Bình, vào Lớp vẽ, bấm Dán số liệu lớp."); } catch (e) { c.moHop(`<h3>Số liệu cho Sổ</h3><p class="muted">Máy không cho chép tự động. Bôi đen rồi chép đoạn dưới.</p><textarea rows="8" readonly>${esc(chu)}</textarea>`, "Số liệu cho Sổ"); } }
  }
  function khung() {
    bam(); const L = C().lop(); if (!L.san) return `<p class="muted" role="status">Đang tải danh sách lớp…</p>`;
    const tat = tatCa(), ds = loc(tat), hoc = dangHoc(ds), t = tomTat(hoc), lops = [...new Set(tat.map(e => e.lop))].sort(), pt = n => n === null ? "–" : n + "%", bao = C().isAdmin ? ghi.filter(x => x.loai === "tuan" && !ghi.some(y => y.loai === "xem" && y.bao === x.id)).length : 0;
    const THE = [["luuy", t.luuY, "Cần lưu ý", t.gap ? "do" : t.luuY ? "vang" : "ok"], ["siso", t.siSo, "Sĩ số", ""], ["dihoc", pt(t.diHoc), "Đi học tuần này", ""], ["nop", pt(t.nop), "Nộp bài 30 ngày", ""], ["do", t.thieuDo || t.chuaRo < t.siSo ? t.thieuDo : "–", t.chuaRo ? `Thiếu đồ, ${t.chuaRo} bạn chưa kiểm tra` : "Thiếu đồ", t.thieuDo ? "vang" : ""], ["hoc", "", "Tiến độ học", ""], ["tuan", bao || "", "Báo cáo tuần", bao ? "vang" : ""]];
    return `<section class="card td" aria-label="Theo dõi học viên"><div class="td-loc"><div class="tabs nho" role="group" aria-label="Cơ sở">${[["", "Cả hai"], ["Bình Phú", "Bình Phú"], ["Kim Quan", "Kim Quan"]].map(([v, x]) => `<button type="button" class="tab" data-x="td-cs" data-id="${v}" aria-pressed="${cs === v}">${x}</button>`).join("")}</div><select id="td-lop" aria-label="Lớp"><option value="">Mọi lớp</option>${lops.map(x => `<option${lop === x ? " selected" : ""}>${esc(x)}</option>`).join("")}</select><input type="search" id="td-tim" placeholder="Tìm tên" aria-label="Tìm học viên" value="${esc(tim)}"></div>
      ${loi ? `<p class="status err">Chưa tải được ghi chú và đồ vẽ (${esc(loi)}). Các số khác vẫn đúng.</p>` : ""}
      <div class="td-the" role="group" aria-label="Chọn mục">${THE.map(([v, n, ten, m]) => `<button type="button" class="${m}" data-x="td-xem" data-id="${v}" aria-pressed="${xem === v}">${n === "" ? "" : `<b class="num">${n}</b>`}<span>${ten}</span></button>`).join("")}</div>
      <div class="td-than">${MAN[xem](xem === "siso" ? ds : hoc)}</div>${C().isAdmin ? `<p class="td-so">${nut("so", "", "Chép số liệu sang Sổ Boss Bình", "btn")}</p>` : ""}</section>`;
  }
  function gan(box) { const l = box.querySelector("#td-lop"), t = box.querySelector("#td-tim"); if (l) l.onchange = () => { lop = l.value; l.blur(); k.ve(); }; if (t) t.onchange = () => { tim = t.value; t.blur(); k.ve(); }; }
  return { khung, lam, gan, dung };
}
