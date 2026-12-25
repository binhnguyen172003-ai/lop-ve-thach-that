// LỊCH DẠY CỐ ĐỊNH: ai đứng lớp thứ mấy, ca nào, cơ sở nào. Giữ nguyên tới khi quản lý đổi (thường 1–2 tháng), không xếp lại từng tuần.
// Lưu ở caday/_bang.lich = [{ thu, ca, coSo, gv, ten, tu, den }], den trống = chưa hẹn ngày đổi.
// Giáo viên nghỉ một buổi: chỉ ghi riêng buổi đó vào caday (người nghỉ cong 0, người thay nguon "lich"). Code.gs (nguoiTheoLich) đọc cùng dữ liệu này.
import { thuCua, maCong, laXinNghi, GIO_VAO } from "./bang-cong.js?v=20261225a";
export const THU7 = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"], TOI_DA_O = 3;
const congNgay = (iso, n) => new Date(Date.parse(iso) + n * 864e5).toISOString().slice(0, 10);
const cungO = (x, o) => x.thu === o.thu && x.ca === o.ca && x.coSo === o.coSo, trongHan = (x, ngay) => x.tu <= ngay && (!x.den || x.den >= ngay);
const oNgay = (lich, o, ngay) => (lich || []).filter(x => cungO(x, o) && trongHan(x, ngay));
export const nguoiLich = (lich, ngay, ca, coSo) => oNgay(lich, { thu: thuCua(ngay), ca, coSo }, ngay);
// Đặt người dạy một ô từ ngày tu tới ngày den. Có den thì hết hạn tự về người cũ
export function datLich(lich, o, ds, tu, den = "") {
  const giu = [];
  lich.filter(x => cungO(x, o)).forEach(x => {
    if (x.tu < tu) giu.push({ ...x, den: x.den && x.den < tu ? x.den : congNgay(tu, -1) });
    if (den && (!x.den || x.den > den)) giu.push({ ...x, tu: x.tu > den ? x.tu : congNgay(den, 1) });
  });
  ds.forEach(g => giu.push({ thu: o.thu, ca: o.ca, coSo: o.coSo, gv: g.gv, ten: g.ten, tu, den }));
  giu.sort((a, b) => a.gv.localeCompare(b.gv) || a.tu.localeCompare(b.tu));
  const noi = []; giu.forEach(x => { const c = noi.at(-1); if (c && c.gv === x.gv && c.den && congNgay(c.den, 1) === x.tu) c.den = x.den; else noi.push({ ...x }); });
  return [...lich.filter(x => !cungO(x, o)), ...noi];
}
// Người dạy thật của một buổi: buổi ghi riêng (chấm công, dạy thay, nghỉ) đi trước, còn lại theo lịch cố định
export function nguoiBuoi(lich, ds, ngay, ca, coSo) {
  const rieng = ds.filter(c => c.ngay === ngay && c.ca === ca && c.coSo === coSo), nghi = rieng.filter(c => c.cong === 0).map(c => c.gv), co = rieng.filter(c => c.cong !== 0).map(c => ({ id: c.id, gv: c.gv, ten: c.gvTen || c.gv, thay: c.thay || "" }));
  return [...co, ...nguoiLich(lich, ngay, ca, coSo).filter(x => !nghi.includes(x.gv) && !co.some(y => y.gv === x.gv || y.thay === x.ten)).map(x => ({ gv: x.gv, ten: x.ten, thay: "", lich: true }))];
}
// Cùng thứ, cùng ca mà đang dạy ở cơ sở kia trong khoảng ngày đó
export const trungCoSo = (lich, o, gv, tu, den = "") => lich.find(x => x.gv === gv && x.thu === o.thu && x.ca === o.ca && x.coSo !== o.coSo && (!x.den || x.den >= tu) && (!den || x.tu <= den)) || null;
// Các lần đổi người đã hẹn sau hôm nay, gộp các thứ đổi giống nhau
export function doiSapToi(lich, hom) {
  const m = new Map(), ten = (o, n) => oNgay(lich, o, n).map(x => x.ten).join(", ");
  lich.forEach(x => [x.tu > hom ? x.tu : "", x.den && x.den >= hom ? congNgay(x.den, 1) : ""].filter(Boolean).forEach(n => { const truoc = ten(x, congNgay(n, -1)), sau = ten(x, n); if (truoc === sau) return;
    const k = [n, x.ca, x.coSo, truoc, sau].join("|"), g = m.get(k) || { ngay: n, ca: x.ca, coSo: x.coSo, truoc, sau, thu: [] }; if (!g.thu.includes(x.thu)) g.thu.push(x.thu); m.set(k, g); }));
  return [...m.values()].map(g => ({ ...g, thu: THU7.filter(t => g.thu.includes(t)) })).sort((a, b) => a.ngay.localeCompare(b.ngay));
}
// Các ca của một người, gộp theo ca và cơ sở
export function caCua(lich, gv, hom) {
  const m = new Map(); lich.filter(x => x.gv === gv && (!x.den || x.den >= hom)).forEach(x => { const k = [x.ca, x.coSo, x.tu > hom ? x.tu : "", x.den || ""].join("|"), g = m.get(k) || { ca: x.ca, coSo: x.coSo, tu: x.tu > hom ? x.tu : "", den: x.den || "", thu: [] }; g.thu.push(x.thu); m.set(k, g); });
  return [...m.values()].map(g => ({ ...g, thu: THU7.filter(t => g.thu.includes(t)) }));
}
// Gợi ý lịch từ bảng công 4 tuần gần nhất: ai dạy một ô từ 2 buổi trở lên (không tính dạy thay)
export function goiYLich(ds, hom) {
  const tu = congNgay(hom, -28), m = new Map(); ds.filter(c => c.ngay >= tu && c.ngay <= hom && c.cong !== 0 && !c.thay).forEach(c => { const k = [thuCua(c.ngay), c.ca, c.coSo, c.gv].join("|"), g = m.get(k) || { thu: thuCua(c.ngay), ca: c.ca, coSo: c.coSo, gv: c.gv, ten: c.gvTen || c.gv, ngay: new Set() }; g.ngay.add(c.ngay); m.set(k, g); });
  return [...m.values()].filter(g => g.ngay.size >= 2).map(({ ngay, ...g }) => ({ ...g, tu: hom, den: "" }));
}

/* ---------- Giao diện. k: đồ dùng chung của van-hanh.js ---------- */
export function taoLichDay(k) {
  const { esc, D, CO_SO, CA_HOC, TEN_THU, tenCa, gioCa, ngayVN, guiNut, xacNhan } = k, C = () => k.C(), lich = () => D.bang?.lich || [], hom = () => C().homNay();
  const mon = (o) => ((k.tkb()["Cơ sở " + o.coSo] || {})[o.ca] || {})[o.thu] || "", ma = o => esc([o.thu, o.ca, o.coSo].join("|")), tach = id => { const [thu, ca, coSo] = id.split("|"); return { thu, ca, coSo }; };
  const ngan = iso => `${+iso.slice(8)}/${+iso.slice(5, 7)}`, tenBuoi = (ngay, ca, cs) => `${TEN_THU[thuCua(ngay)]} ${ngan(ngay)} · ca ${tenCa(ca).toLowerCase()} · ${cs}`, dsThu = t => t.map(x => TEN_THU[x]).join(", ");
  const cacO = coSo => THU7.flatMap(thu => CA_HOC.map(c => ({ thu, ca: c.ma, coSo }))).filter(o => mon(o) || oNgay(lich(), o, hom()).length);
  const xin = d => d.loai === "nghi", choXin = () => D.doica.filter(d => d.trangThai === "cho" && laXinNghi(d));

  function khung() {
    const c = C(); if (!D.caReady) return `<p class="muted vh-trong" role="status">Đang tải lịch dạy…</p>`;
    const thieu = CO_SO.flatMap(cacO).filter(o => !oNgay(lich(), o, hom()).length).length, coGoiY = c.isAdmin && !lich().length && goiYLich(D.ca, hom()).length;
    const dong = o => { const ds = oNgay(lich(), o, hom()), trong = `<span class="ld-thu"><b>${TEN_THU[o.thu]}</b><small>Ca ${esc(tenCa(o.ca).toLowerCase())}${mon(o) && mon(o) !== 1 ? " · " + esc(mon(o)) : ""}</small></span><span class="ld-ten">${ds.map(x => `<span class="${x.gv === c.mail ? "toi" : ""}">${esc(x.ten)}</span>`).join("") || `<em>${c.isAdmin ? "Chọn người dạy" : "Chưa xếp"}</em>`}</span>`;
      return `<li class="${o.thu === thuCua(hom()) ? "hom" : ""}">${c.isAdmin ? `<button type="button" data-x="ld-o" data-id="${ma(o)}" aria-label="${esc(`${TEN_THU[o.thu]} ca ${tenCa(o.ca).toLowerCase()} ${o.coSo}: ${ds.map(x => x.ten).join(", ") || "chưa có người dạy"}. Bấm để đổi`)}">${trong}<i aria-hidden="true">›</i></button>` : `<div>${trong}</div>`}</li>`; };
    return `${c.isAdmin ? "" : cuaToi()}${yeuCau()}${buoiRieng()}<section class="card ld" aria-label="Lịch dạy cố định"><div class="ld-dau"><div><h3>Lịch dạy cố định</h3><p class="muted">${c.isAdmin ? "Lặp lại hằng tuần. Bấm vào một ca để đổi người dạy hoặc môn." : "Giữ nguyên tới khi quản lý đổi."}${thieu && c.isAdmin ? ` Còn <b>${thieu} ca</b> chưa có người.` : ""}</p></div>
        ${c.isAdmin ? `<div class="vh-nut"><button type="button" class="btn small primary" data-x="ld-them" data-id="">+ Thêm ca</button><button type="button" class="btn small" data-x="ld-bot" data-id="">− Bớt ca</button></div>` : ""}</div>
      ${coGoiY ? `<p class="ld-goi">Có thể lấy người đang dạy từ bảng công 4 tuần gần nhất. <button type="button" class="btn small" data-x="ld-goi" data-id="">Điền giúp tôi</button></p>` : ""}
      <div class="ld-cs">${CO_SO.map(cs => `<div><h4>${esc(cs)}</h4><ul>${cacO(cs).map(dong).join("") || '<li class="muted">Chưa có buổi học nào.</li>'}</ul></div>`).join("")}</div></section>` + henDoi();
  }
  function cuaToi() {
    const ds = caCua(lich(), C().mail, hom());
    return `<section class="card ld-toi" aria-label="Ca dạy của tôi"><h3>Ca dạy của tôi</h3>${ds.length ? `<ul class="ld-ds">${ds.map(g => `<li><b>${esc(dsThu(g.thu))}</b><small>Ca ${esc(tenCa(g.ca).toLowerCase())} ${esc(gioCa(g.ca))} · ${esc(g.coSo)}${g.tu ? ` · từ ${ngan(g.tu)}` : ""}${g.den ? ` · tới ${ngan(g.den)}` : ""}</small></li>`).join("")}</ul><button type="button" class="btn" data-x="ld-xin" data-id="">Xin nghỉ một buổi</button>` : '<p class="muted">Quản lý chưa xếp lịch cố định cho anh/chị.</p>'}</section>`;
  }
  function henDoi() {
    const ds = doiSapToi(lich(), hom()); if (!ds.length) return "";
    return `<section class="card" aria-label="Lịch sắp đổi"><h3>Lịch sắp đổi</h3><ul class="ld-ds">${ds.map(g => `<li><b>Từ ${ngan(g.ngay)}: ${esc(g.sau || "chưa có người")}</b><small>${esc(dsThu(g.thu))} · ca ${esc(tenCa(g.ca).toLowerCase())} · ${esc(g.coSo)}${g.truoc ? ` · đang là ${esc(g.truoc)}` : ""}</small></li>`).join("")}</ul></section>`;
  }
  // Buổi ghi riêng từ hôm nay: người nghỉ, người dạy thay, buổi thêm (kể cả ca xếp lẻ kiểu cũ)
  const dsRieng = () => { const m = new Map(), chua = c => (typeof c.cong !== "number" || c.cong === 0) && !c.vao;
    D.ca.filter(c => c.ngay >= hom()).forEach(c => { const id = [c.ngay, c.ca, c.coSo].join("|"), g = m.get(id) || { id, ngay: c.ngay, ca: c.ca, coSo: c.coSo, nghi: [], day: [], doc: [] }; if (chua(c)) g.doc.push(c.id); if (c.cong === 0) g.nghi.push(c); else if (chua(c) || c.thay) g.day.push(c); m.set(id, g); });
    return [...m.values()].filter(g => g.doc.length).sort((a, b) => a.ngay.localeCompare(b.ngay)); };
  function buoiRieng() {
    const ds = dsRieng(); if (!ds.length) return "";
    return `<section class="card" aria-label="Thêm, bớt ca sắp tới"><h3>Thêm, bớt ca sắp tới</h3><ul class="ld-ds">${ds.map(g => { const nghi = [...new Set([...g.nghi.map(c => c.gvTen || c.gv), ...g.day.map(c => c.thay).filter(Boolean)])], day = g.day.map(c => c.gvTen || c.gv).join(", ");
      return `<li><b>${nghi.length ? `${esc(nghi.join(", "))} nghỉ${day ? `, ${esc(day)} dạy thay` : ", chưa có người thay"}` : `${esc(day)} dạy thêm`}</b><small>${esc(tenBuoi(g.ngay, g.ca, g.coSo))}</small>${C().isAdmin ? `<button type="button" class="linkish" data-x="ld-bo" data-id="${esc(g.id)}">Bỏ</button>` : ""}</li>`; }).join("")}</ul></section>`;
  }
  function yeuCau() {
    const c = C(), ds = D.doica.filter(d => laXinNghi(d) && (!c.isAdmin || d.trangThai === "cho")).slice(0, 20); if (!ds.length) return "";
    const tt = { cho: '<span class="chip warn">Chờ duyệt</span>', dongy: '<span class="chip ok">Đã đồng ý</span>', tuchoi: '<span class="chip bad">Không đồng ý</span>' };
    return `<section class="card" aria-label="Xin nghỉ"><h3>${c.isAdmin ? "Giáo viên xin nghỉ" : "Yêu cầu của tôi"}</h3>${ds.map(d => { const b = buoiCua(d);
      return `<div class="ld-xin"><div class="vh-dong"><b>${esc(d.tuTen || d.tu)} · ${b ? esc(tenBuoi(b.ngay, b.ca, b.coSo)) : "(ca đã xoá)"}</b>${tt[d.trangThai] || ""}</div><p>${esc(d.lyDo)}${d.thay ? ` · Đã hỏi được <b>${esc(d.thay)}</b>` : ""}</p>
        ${d.trangThai !== "cho" ? "" : c.isAdmin ? `<div class="vh-nut"><label class="vh-inline">Người dạy thay<select data-ld-thay="${esc(d.id)}"><option value="">Chưa có</option>${k.dsGV().filter(g => g.id !== d.tu).map(g => `<option value="${esc(g.id)}"${d.thay && g.ten.toLowerCase().endsWith(d.thay.trim().toLowerCase()) ? " selected" : ""}>${esc(g.ten)}</option>`).join("")}</select></label><button class="btn small primary" type="button" data-x="ld-ok" data-id="${esc(d.id)}">Đồng ý</button><button class="btn small" type="button" data-x="ld-ko" data-id="${esc(d.id)}">Không đồng ý</button></div>` : `<button class="btn small" type="button" data-x="huy-dc" data-id="${esc(d.id)}">Huỷ yêu cầu</button>`}</div>`; }).join("")}</section>`;
  }
  const buoiCua = d => xin(d) ? { ngay: d.ngay, ca: d.caMa, coSo: d.coSo } : D.ca.find(c => c.id === d.ca) || null;

  // Ghi riêng một buổi: những người nghỉ (có thể trống), người dạy (có thể trống)
  async function ghiBuoi({ ngay, ca, coSo }, nghi, day) {
    const { db, fs: { doc, writeBatch } } = C(), bt = writeBatch(db), cu = gv => D.ca.find(c => c.ngay === ngay && c.ca === ca && c.coSo === coSo && c.gv === gv), id = gv => cu(gv)?.id || maCong(ngay, ca, coSo, gv);
    nghi.forEach(n => bt.set(doc(db, "caday", id(n.id)), { ngay, ca, coSo, gv: n.id, gvTen: n.ten, cong: 0, thayBoi: day?.ten || "", nguon: "lich", tao: cu(n.id)?.tao || Date.now() }, { merge: true }));
    if (day) bt.set(doc(db, "caday", id(day.id)), { ngay, ca, coSo, gv: day.id, gvTen: day.ten, thay: nghi[0]?.ten || "", nguon: "lich", tao: cu(day.id)?.tao || Date.now() }, { merge: cu(day.id)?.cong !== 0 });   // đang ghi nghỉ mà xếp dạy lại thì ghi mới, bỏ dấu nghỉ
    await bt.commit();
  }
  const gonLich = moi => { const cat = congNgay(hom(), -180); return moi.filter(x => !x.den || x.den >= cat); };
  const luuLich = moi => { const { db, fs: { doc, setDoc } } = C(), gon = gonLich(moi); return setDoc(doc(db, "caday", "_bang"), { lich: gon }, { merge: true }).then(() => { D.bang = { ...D.bang, lich: gon }; }); };
  const daCham = (gv, b) => D.ca.some(c => c.gv === gv && c.ngay === b.ngay && c.ca === b.ca && c.coSo === b.coSo && (c.cong > 0 || c.vao));

  // Lưu lịch dạy và môn học cùng lúc. mons = [{ thu, ca, coSo, mon }], mon trống = bỏ ca khỏi lịch học mọi tuần
  async function luuCa(moi, mons = []) {
    if (!mons.length) return luuLich(moi);
    const c = C(), { db, fs: { doc, writeBatch } } = c, bt = writeBatch(db), tkb = structuredClone(k.tkb()), gon = gonLich(moi);
    mons.forEach(m => { const x = (tkb["Cơ sở " + m.coSo] ||= {})[m.ca] ||= {}; if (m.mon) x[m.thu] = m.mon; else delete x[m.thu]; });
    bt.set(doc(db, "cauhinh", "thoigianbieu"), { tkb, luc: Date.now(), nguoi: c.mail }); bt.set(doc(db, "caday", "_bang"), { lich: gon }, { merge: true });
    await bt.commit(); D.bang = { ...D.bang, lich: gon }; c.apTKB(tkb, true);
  }
  const chip = (thuoc, ds, dang = []) => `<div class="ld-chon">${ds.map(([v, t]) => `<button type="button" class="btn${thuoc === "gv" ? "" : " small"}" data-${thuoc}="${esc(v)}" aria-pressed="${dang.includes(v)}">${esc(t)}</button>`).join("")}</div>`;
  const chonMon = cur => `<label>Môn học<select id="ld-mon">${cur ? "" : '<option value="">Chọn môn</option>'}${k.dsMon().map(m => `<option${m === cur ? " selected" : ""}>${esc(m)}</option>`).join("")}<option value="__moi">Môn khác…</option></select></label><label id="ld-mon-moi" hidden>Tên môn mới<input maxlength="30"></label>`;
  const noiMon = q => { q("#ld-mon").onchange = () => { q("#ld-mon-moi").hidden = q("#ld-mon").value !== "__moi"; }; return () => q("#ld-mon").value === "__moi" ? q("#ld-mon-moi input").value.trim() : q("#ld-mon").value; };
  // Chọn nhiều: bấm để thêm hoặc bớt. Chọn một: bấm cái nào thì chỉ còn cái đó
  const noiChip = (h, thuoc, tap, motCai, sau) => h.el.querySelectorAll(`[data-${thuoc}]`).forEach((b, _, ds) => b.onclick = () => { const v = b.dataset[thuoc]; if (motCai) { tap.clear(); tap.add(v); } else tap.has(v) ? tap.delete(v) : tap.add(v); ds.forEach(x => x.setAttribute("aria-pressed", tap.has(x.dataset[thuoc]))); sau?.(); });
  // Xếp cùng một nhóm người vào nhiều thứ; trả về null nếu có người trùng ca ở cơ sở kia
  function xepNguoi(o, cacThu, ds, tu, den) {
    if (ds.length > TOI_DA_O) return C().toast(`Mỗi ca tối đa ${TOI_DA_O} người.`, "err"), null;
    let moi = lich(); for (const t of THU7.filter(x => cacThu.has(x))) { const oo = { thu: t, ca: o.ca, coSo: o.coSo }; for (const g of ds) { const tr = trungCoSo(moi, oo, g.gv, tu, den); if (tr) return C().toast(`${g.ten} đang dạy ${TEN_THU[t]} ca ${tenCa(o.ca).toLowerCase()} ở ${tr.coSo}.`, "err"), null; } moi = datLich(moi, oo, ds, tu, den); }
    return moi;
  }
  const nguoiChon = (gvs, dang) => gvs.filter(g => dang.has(g.id)).map(g => ({ gv: g.id, ten: g.ten }));

  function moO(o) {
    const co = oNgay(lich(), o, hom()).map(x => x.gv), dang = new Set(co), thu = new Set([o.thu]), cungCa = cacO(o.coSo).filter(x => x.ca === o.ca && x.thu !== o.thu), gvs = k.dsGV(), monCu = mon(o) === 1 ? "" : mon(o);
    const h = C().moHop(`<h3>${TEN_THU[o.thu]} · ca ${esc(tenCa(o.ca).toLowerCase())} · ${esc(o.coSo)}</h3><p class="muted">Ai dạy ca này?</p>${chip("gv", gvs.map(g => [g.id, g.ten]), co)}
      ${cungCa.length ? `<p class="muted">Xếp người giống vậy cho</p>${chip("thu", cungCa.map(x => [x.thu, TEN_THU[x.thu]]))}` : ""}
      <div class="fgrid"><label>Dạy từ ngày<input type="date" id="ld-tu" value="${hom()}"></label><label>Tới ngày <small class="muted">(không bắt buộc)</small><input type="date" id="ld-den"></label></div>
      <p class="muted">Để trống “Tới ngày” thì lịch giữ tới khi anh đổi. Có ngày thì hết hạn web tự về lịch cũ.</p>
      <div class="fgrid">${chonMon(monCu)}</div>
      <div class="hop-nut"><button class="btn" type="button" data-dong>Huỷ</button><button class="btn primary" type="button" id="ld-luu">Lưu lịch</button></div>
      <p class="ld-bo-ca"><button class="linkish" type="button" id="ld-bo-ca">Bớt ca này</button></p>`, "Lịch dạy cố định"), q = s => h.el.querySelector(s), layMon = noiMon(q);
    noiChip(h, "gv", dang); noiChip(h, "thu", thu);
    q("#ld-luu").onclick = async e => {
      const tu = q("#ld-tu").value, den = q("#ld-den").value, m = layMon();
      if (!tu) return C().toast("Chọn ngày bắt đầu.", "err"); if (den && den < tu) return C().toast("“Tới ngày” phải sau “Từ ngày”.", "err"); if (!m && (monCu || q("#ld-mon").value)) return C().toast("Ghi tên môn học.", "err");
      const moi = xepNguoi(o, thu, nguoiChon(gvs, dang), tu, den); if (!moi) return;
      if (await guiNut(e.target, () => luuCa(moi, m && m !== monCu ? [{ ...o, mon: m }] : []), "Đã lưu lịch dạy ✓")) { h.dong(); k.ve(); } };
    q("#ld-bo-ca").onclick = () => { h.dong(); moBot(o); };
  }
  const HAI_KIEU = [["hom", "Chỉ một hôm"], ["tuan", "Hằng tuần"]], lua = ds => ds.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join("");
  const nutHop = (chu, id) => `<div class="hop-nut"><button class="btn" type="button" data-dong>Huỷ</button><button class="btn primary" type="button" id="${id}">${chu}</button></div>`;
  // Thêm ca. Một hôm: dạy bù, dạy thêm, thêm người; ca đã qua thì ghi công luôn. Hằng tuần: thêm vào lịch học. id: "ngày|ca|cơ sở" khi mở từ Chấm công
  function moThem(id = "") {
    const [ngay0, ca0, cs0] = id.split("|"), gvs = k.dsGV(), kieu = new Set(["hom"]), cs = new Set([cs0 || CO_SO[0]]), ca = new Set([ca0 || "toi"]), thu = new Set(), dang = new Set(), motHom = () => kieu.has("hom");
    const h = C().moHop(`<h3>Thêm ca</h3>${chip("kieu", HAI_KIEU, ["hom"])}
      <p class="muted">Cơ sở</p>${chip("cs", CO_SO.map(x => [x, x]), [...cs])}<p class="muted">Ca</p>${chip("ca", CA_HOC.map(x => [x.ma, x.ten]), [...ca])}
      <div class="fgrid" id="lt-hom"><label>Ngày<input type="date" id="lt-ngay" value="${ngay0 || hom()}"></label></div>
      <div id="lt-tuan" hidden><p class="muted">Thứ mấy <small>(chọn được nhiều, thứ mờ là đã có ca)</small></p>${chip("thu", THU7.map(t => [t, TEN_THU[t]]))}<div class="fgrid">${chonMon("")}</div></div>
      <p class="muted">Ai dạy <small id="lt-sau" hidden>(để sau cũng được)</small></p>${chip("gv", gvs.map(g => [g.id, g.ten]))}<p class="muted" id="lt-ghi" role="status"></p>${nutHop("Thêm ca", "lt-luu")}`, "Thêm ca"), q = s => h.el.querySelector(s), layMon = noiMon(q), o = () => ({ ca: [...ca][0], coSo: [...cs][0] });
    const co = () => { const n = q("#lt-ngay").value; return motHom() && n ? nguoiBuoi(lich(), D.ca, n, o().ca, o().coSo) : []; }, khoa = (thuoc, tap, la) => h.el.querySelectorAll(`[data-${thuoc}]`).forEach(b => { b.disabled = la(b.dataset[thuoc]); if (b.disabled) { tap.delete(b.dataset[thuoc]); b.setAttribute("aria-pressed", "false"); } });
    // Ca đã bắt đầu thì ghi công luôn, chưa tới thì để người dạy bấm Vào ca
    const daToi = () => { const n = q("#lt-ngay").value, d = new Date(Date.now() + 7 * 36e5); return n < hom() || (n === hom() && d.getUTCHours() * 60 + d.getUTCMinutes() >= GIO_VAO[o().ca]); };
    const ve = () => { const n = q("#lt-ngay").value, ds = co(); q("#lt-hom").hidden = !motHom(); q("#lt-tuan").hidden = motHom(); q("#lt-sau").hidden = motHom(); khoa("thu", thu, t => !!mon({ thu: t, ...o() })); khoa("gv", dang, g => ds.some(x => x.gv === g));
      q("#lt-ghi").textContent = !motHom() ? "Ca mới lặp lại hằng tuần, học viên thấy ngay trên lịch học." : !n ? "" : [ds.length ? `Ca này đang có ${ds.map(x => x.ten).join(", ")}.` : "", daToi() ? "Ca đã tới giờ nên web ghi công luôn." : "", !daToi() && !mon({ thu: thuCua(n), ...o() }) ? "Học viên không thấy buổi thêm trên web, anh nhắn nhóm lớp nhé." : ""].filter(Boolean).join(" "); };
    noiChip(h, "kieu", kieu, true, ve); noiChip(h, "cs", cs, true, ve); noiChip(h, "ca", ca, true, ve); noiChip(h, "thu", thu); noiChip(h, "gv", dang); q("#lt-ngay").onchange = ve; ve();
    q("#lt-luu").onclick = async e => { const ds = nguoiChon(gvs, dang), n = q("#lt-ngay").value;
      if (motHom()) {
        if (!n) return C().toast("Chọn ngày dạy.", "err"); if (!ds.length) return C().toast("Chọn người dạy.", "err"); if (co().length + ds.length > TOI_DA_O) return C().toast(`Mỗi ca tối đa ${TOI_DA_O} người.`, "err");
        const b = { ngay: n, ...o() }; for (const g of ds) { const kia = dangDay(g.gv, b); if (kia) return C().toast(`${g.ten} đang dạy ca này ở ${kia}.`, "err"); }
        const cong = daToi(); if (await guiNut(e.target, async () => { for (const g of ds) cong ? await k.ghiCong({ gv: g.gv, ten: g.ten, ...b }) : await ghiBuoi(b, [], { id: g.gv, ten: g.ten }); }, `Đã thêm ${tenBuoi(n, b.ca, b.coSo)}${cong ? ", đã ghi công" : ""} ✓`)) { h.dong(); k.ve(); } return;
      }
      const m = layMon(); if (!thu.size) return C().toast("Chọn thứ học.", "err"); if (!m) return C().toast("Chọn môn học.", "err");
      const moi = ds.length ? xepNguoi(o(), thu, ds, hom(), "") : lich(); if (!moi) return;
      if (await guiNut(e.target, () => luuCa(moi, [...thu].map(t => ({ thu: t, ...o(), mon: m }))), `Đã thêm ${thu.size} ca hằng tuần ✓`)) { h.dong(); k.ve(); } };
  }
  const dangDay = (gv, b) => CO_SO.filter(cs => cs !== b.coSo).find(cs => nguoiBuoi(lich(), D.ca, b.ngay, b.ca, cs).some(x => x.gv === gv));
  // Bớt ca. Một hôm: một người hoặc cả ca nghỉ, có thể có người dạy thay. Hằng tuần: bỏ hẳn khỏi lịch. o: ô đang mở
  function moBot(o = null, doi = false) {   // doi: mở từ Chấm công để đổi người dạy của đúng ca đó
    const gvs = k.dsGV(), kieu = new Set(["hom"]), motHom = () => kieu.has("hom"), tatCa = CO_SO.flatMap(cacO), sapToi = t => { let n = hom(); while (thuCua(n) !== t) n = congNgay(n, 1); return n; };
    const h = C().moHop(`<h3>${doi ? "Đổi người dạy" : "Bớt ca"}</h3><div${doi ? " hidden" : ""}>${chip("kieu", [HAI_KIEU[0], ["tuan", "Bỏ hẳn"]], ["hom"])}</div>
      <div class="fgrid" id="lb-hom"><label>Ngày<input type="date" id="lb-ngay" min="${hom()}" value="${o ? sapToi(o.thu) : hom()}"></label><label>Ca<select id="lb-o"></select></label><label>Ai nghỉ<select id="lb-nghi"></select></label><label>Ai dạy thay<select id="lb-day"></select></label></div>
      <div class="fgrid" id="lb-tuan" hidden><label>Ca muốn bỏ<select id="lb-bo">${lua(tatCa.map(x => [[x.thu, x.ca, x.coSo].join("|"), `${TEN_THU[x.thu]} ca ${tenCa(x.ca).toLowerCase()} · ${x.coSo}`]))}</select></label></div>
      <p class="muted" id="lb-ghi" role="status"></p>${nutHop("Lưu", "lb-luu")}`, doi ? "Đổi người dạy" : "Bớt ca"), q = s => h.el.querySelector(s), nut = q("#lb-luu");
    if (o) q("#lb-bo").value = [o.thu, o.ca, o.coSo].join("|");
    const buoi = () => { const [ca, coSo] = q("#lb-o").value.split("|"); return { ngay: q("#lb-ngay").value, ca, coSo }; }, co = b => b.ca ? nguoiBuoi(lich(), D.ca, b.ngay, b.ca, b.coSo) : [];
    const veNguoi = () => { const ds = co(buoi()); q("#lb-nghi").innerHTML = lua(ds.length ? [...ds.map(x => [x.gv, x.ten]), ...(ds.length > 1 ? [["*", "Cả ca nghỉ"]] : [])] : [["", "Ca này chưa có ai dạy"]]); q("#lb-day").innerHTML = lua([["", "Không có người thay"], ...gvs.filter(g => !ds.some(x => x.gv === g.id)).map(g => [g.id, g.ten])]); };
    const veO = () => { const n = q("#lb-ngay").value; if (!n) return; const t = thuCua(n), ds = CA_HOC.flatMap(c => CO_SO.map(cs => ({ thu: t, ca: c.ma, coSo: cs }))).filter(x => mon(x) || co({ ngay: n, ca: x.ca, coSo: x.coSo }).length); q("#lb-o").innerHTML = lua(ds.length ? ds.map(x => [x.ca + "|" + x.coSo, `Ca ${tenCa(x.ca).toLowerCase()} · ${x.coSo}`]) : [["", "Hôm này không có ca"]]); if (o && ds.some(x => x.thu === o.thu && x.ca === o.ca && x.coSo === o.coSo)) q("#lb-o").value = o.ca + "|" + o.coSo; veNguoi(); };
    const ve = () => { q("#lb-hom").hidden = !motHom(); q("#lb-tuan").hidden = motHom(); delete nut.dataset.chac; nut.textContent = motHom() ? "Lưu" : "Bỏ ca này"; q("#lb-ghi").textContent = motHom() ? "Lịch hằng tuần giữ nguyên. Cả hai cơ sở cùng nghỉ thì vào Điểm danh bấm “Lớp nghỉ ngày này”, học viên sẽ thấy." : "Bỏ từ hôm nay, học viên không còn thấy ca này trên lịch học. Công đã chấm vẫn giữ."; };
    noiChip(h, "kieu", kieu, true, ve); q("#lb-ngay").onchange = veO; q("#lb-o").onchange = veNguoi; q("#lb-bo").onchange = ve; ve(); veO();
    const xong = ok => { if (ok) { h.dong(); k.ve(); } };
    nut.onclick = async () => {
      if (!motHom()) { const x = tach(q("#lb-bo").value); return xacNhan(nut, () => guiNut(nut, () => luuCa(datLich(lich(), x, [], hom()), [{ ...x, mon: "" }]), `Đã bỏ ${TEN_THU[x.thu]} ca ${tenCa(x.ca).toLowerCase()} ở ${x.coSo} ✓`).then(xong), "Bấm lần nữa để bỏ"); }
      const b = buoi(), v = q("#lb-nghi").value, nghi = co(b).filter(x => v === "*" || x.gv === v).map(x => ({ id: x.gv, ten: x.ten })), day = gvs.find(g => g.id === q("#lb-day").value);
      if (!b.ngay || b.ngay < hom()) return C().toast("Chọn ngày từ hôm nay trở đi. Ngày đã qua thì sửa ở Bảng công.", "err"); if (!nghi.length) return C().toast("Hôm này chưa có ai dạy nên không cần bớt.", "err");
      const cham = nghi.find(x => daCham(x.id, b)); if (cham) return C().toast(`${cham.ten} đã chấm công ca này. Sửa ở Bảng công.`, "err"); const kia = day && dangDay(day.id, b); if (kia) return C().toast(`${day.ten} đang dạy ca này ở ${kia}.`, "err");
      xong(await guiNut(nut, () => ghiBuoi(b, nghi, day), `${day ? "Đã đổi người dạy" : "Đã bớt"} ${tenBuoi(b.ngay, b.ca, b.coSo)} ✓`)); };
  }
  function moXin() {
    const c = C(), sap = []; for (let i = 0; i < 28 && sap.length < 16; i++) { const n = congNgay(hom(), i); lich().filter(x => x.gv === c.mail && x.thu === thuCua(n) && trongHan(x, n)).forEach(x => sap.push({ ngay: n, ca: x.ca, coSo: x.coSo })); }
    if (!sap.length) return c.toast("Chưa có ca nào trong 4 tuần tới.", "err");
    const h = c.moHop(`<h3>Xin nghỉ một buổi</h3><label>Buổi nào<select id="lx-b">${sap.map((b, i) => `<option value="${i}">${esc(tenBuoi(b.ngay, b.ca, b.coSo))}</option>`).join("")}</select></label><label>Lý do<textarea id="lx-ly" maxlength="500"></textarea></label><label>Đã hỏi được người dạy thay? <small class="muted">(không bắt buộc)</small><input id="lx-thay" maxlength="80" list="lx-ds" placeholder="Tên giáo viên"><datalist id="lx-ds">${(D.bang?.ds || []).map(t => `<option value="${esc(t)}">`).join("")}</datalist></label>
      <div class="hop-nut"><button class="btn" type="button" data-dong>Huỷ</button><button class="btn primary" type="button" id="lx-gui">Gửi quản lý</button></div>`, "Xin nghỉ"), q = s => h.el.querySelector(s);
    q("#lx-gui").onclick = async e => { const b = sap[+q("#lx-b").value], lyDo = q("#lx-ly").value.trim(); if (!lyDo) return c.toast("Ghi lý do để quản lý xếp người thay.", "err");
      if (choXin().some(d => xin(d) && d.tu === c.mail && d.ngay === b.ngay && d.caMa === b.ca)) return c.toast("Buổi này đã xin rồi, đang chờ duyệt.", "err");
      if (await guiNut(e.target, () => c.fs.setDoc(c.fs.doc(c.fs.collection(c.db, "doica")), { loai: "nghi", ngay: b.ngay, caMa: b.ca, coSo: b.coSo, tu: c.mail, tuTen: c.gvToi?.()?.ten || c.ten, lyDo, thay: q("#lx-thay").value.trim(), trangThai: "cho", luc: Date.now() }), "Đã gửi quản lý ✓")) h.dong(); };
  }
  function lam(loai, id, btn) {
    const c = C(), { db, fs: { doc, setDoc, deleteDoc } } = c;
    if (loai === "ld-xin") return moXin(); if (!c.isAdmin) return;
    if (loai === "ld-o") return moO(tach(id)); if (loai === "ld-them") return moThem(id); if (loai === "ld-bot") return moBot(); if (loai === "ld-doi") { const [ngay, ca, coSo] = id.split("|"); return moBot({ thu: thuCua(ngay), ca, coSo }, true); }
    if (loai === "ld-goi") return guiNut(btn, () => luuLich(goiYLich(D.ca, hom())), "Đã điền. Anh xem lại từng ca nhé ✓").then(ok => ok && k.ve());
    if (loai === "ld-bo") return xacNhan(btn, () => guiNut(btn, async () => { const g = dsRieng().find(x => x.id === id); for (const m of g?.doc || []) await deleteDoc(doc(db, "caday", m)); }, "Đã bỏ, buổi này về lịch cố định ✓").then(ok => ok && k.ve()), "Bấm lần nữa để bỏ");
    const d = D.doica.find(x => x.id === id); if (!d) return; const ok = loai === "ld-ok", b = buoiCua(d), day = k.dsGV().find(g => g.id === document.querySelector(`[data-ld-thay="${CSS.escape(id)}"]`)?.value);
    if (ok && b && daCham(d.tu, b)) return c.toast("Ca này đã chấm công. Sửa ở Bảng công.", "err");
    return guiNut(btn, async () => { if (ok && b) await ghiBuoi(b, [{ id: d.tu, ten: d.tuTen || d.tu }], day); await setDoc(doc(db, "doica", id), { trangThai: ok ? "dongy" : "tuchoi", xuLy: c.mail, xuLyLuc: Date.now() }, { merge: true }); }, ok ? "Đã đồng ý ✓" : "Đã từ chối.").then(x => x && k.ve());
  }
  // Cho khung chat quản lý (quan-gia.js): các ca của một ngày, ghi riêng một buổi rồi trả hàm hoàn tác. Lỗi nói được thì gắn vào .noi
  const loi = noi => Object.assign(new Error(noi), { noi }), daToiGio = b => { const d = new Date(Date.now() + 7 * 36e5); return b.ngay < hom() || (b.ngay === hom() && d.getUTCHours() * 60 + d.getUTCMinutes() >= GIO_VAO[b.ca]); };
  const chat = {
    gv: () => k.dsGV(), them: id => moThem(id), buoiMo: b => !daToiGio(b),
    buoi: ngay => CA_HOC.flatMap(c => CO_SO.map(coSo => ({ ca: c.ma, coSo, mon: mon({ thu: thuCua(ngay), ca: c.ma, coSo }), ds: nguoiBuoi(lich(), D.ca, ngay, c.ma, coSo) }))).filter(b => b.mon || b.ds.length),
    async ghi(b, nghi, day) {
      const co = nguoiBuoi(lich(), D.ca, b.ngay, b.ca, b.coSo), cham = nghi.find(x => daCham(x.id, b)), kia = day && dangDay(day.id, b); if (b.ngay < hom()) throw loi("Ngày này đã qua. Sửa ở Bảng công.");
      if (cham) throw loi(`${cham.ten} đã chấm công ca này. Sửa ở Bảng công.`); if (kia) throw loi(`${day.ten} đang dạy ca này ở ${kia}.`); if (day && co.some(x => x.gv === day.id)) throw loi(`${day.ten} đã có trong ca này rồi.`); if (day && co.length - nghi.length >= TOI_DA_O) throw loi(`Mỗi ca tối đa ${TOI_DA_O} người.`);
      const cu = [...nghi, ...(day ? [day] : [])].map(g => { const x = D.ca.find(c => c.ngay === b.ngay && c.ca === b.ca && c.coSo === b.coSo && c.gv === g.id); if (!x) return [maCong(b.ngay, b.ca, b.coSo, g.id), null]; const { id, ...d } = x; return [id, d]; });
      await ghiBuoi(b, nghi, day); k.ve();
      return async () => { const { db, fs: { doc, setDoc, deleteDoc } } = C(); for (const [id, d] of cu) await (d ? setDoc(doc(db, "caday", id), d) : deleteDoc(doc(db, "caday", id))); k.ve(); };
    },
  };
  return { chat, khung, lam, nguoi: (ngay, ca, cs) => nguoiBuoi(lich(), D.ca, ngay, ca, cs).filter(x => x.lich), nay: (ngay, ca, cs) => oNgay(lich(), { thu: thuCua(ngay), ca, coSo: cs }, hom()).map(x => ({ gv: x.gv, ten: x.ten })) };
}
