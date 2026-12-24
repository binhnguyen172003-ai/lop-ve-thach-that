// LỊCH DẠY CỐ ĐỊNH: ai đứng lớp thứ mấy, ca nào, cơ sở nào. Giữ nguyên tới khi quản lý đổi (thường 1–2 tháng), không xếp lại từng tuần.
// Lưu ở caday/_bang.lich = [{ thu, ca, coSo, gv, ten, tu, den }], den trống = chưa hẹn ngày đổi.
// Giáo viên nghỉ một buổi: chỉ ghi riêng buổi đó vào caday (người nghỉ cong 0, người thay nguon "lich"). Code.gs (nguoiTheoLich) đọc cùng dữ liệu này.
import { thuCua, maCong, laXinNghi } from "./bang-cong.js?v=20261224c";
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
  let suaMon = false;

  function khung() {
    const c = C(); if (!D.caReady) return `<p class="muted vh-trong" role="status">Đang tải lịch dạy…</p>`;
    const thieu = CO_SO.flatMap(cacO).filter(o => !oNgay(lich(), o, hom()).length).length, coGoiY = c.isAdmin && !lich().length && goiYLich(D.ca, hom()).length;
    const dong = o => { const ds = oNgay(lich(), o, hom()), trong = `<span class="ld-thu"><b>${TEN_THU[o.thu]}</b><small>Ca ${esc(tenCa(o.ca).toLowerCase())}${mon(o) && mon(o) !== 1 ? " · " + esc(mon(o)) : ""}</small></span><span class="ld-ten">${ds.map(x => `<span class="${x.gv === c.mail ? "toi" : ""}">${esc(x.ten)}</span>`).join("") || `<em>${c.isAdmin ? "Chọn người dạy" : "Chưa xếp"}</em>`}</span>`;
      return `<li class="${o.thu === thuCua(hom()) ? "hom" : ""}">${c.isAdmin ? `<button type="button" data-x="ld-o" data-id="${ma(o)}" aria-label="${esc(`${TEN_THU[o.thu]} ca ${tenCa(o.ca).toLowerCase()} ${o.coSo}: ${ds.map(x => x.ten).join(", ") || "chưa có người dạy"}. Bấm để đổi`)}">${trong}<i aria-hidden="true">›</i></button>` : `<div>${trong}</div>`}</li>`; };
    return `${c.isAdmin ? "" : cuaToi()}<section class="card ld" aria-label="Lịch dạy cố định"><div class="ld-dau"><div><h3>Lịch dạy cố định</h3><p class="muted">Giữ nguyên tới khi quản lý đổi.${thieu && c.isAdmin ? ` Còn <b>${thieu} ca</b> chưa có người.` : ""}</p></div>
        ${c.isAdmin ? `<div class="vh-nut"><button type="button" class="btn small primary" data-x="ld-buoi" data-id="">Đổi một buổi</button><button type="button" class="btn small" data-x="ld-mon" data-id="" aria-expanded="${suaMon}">Sửa môn học</button></div>` : ""}</div>
      ${coGoiY ? `<p class="ld-goi">Có thể lấy người đang dạy từ bảng công 4 tuần gần nhất. <button type="button" class="btn small" data-x="ld-goi" data-id="">Điền giúp tôi</button></p>` : ""}
      <div class="ld-cs">${CO_SO.map(cs => `<div><h4>${esc(cs)}</h4><ul>${cacO(cs).map(dong).join("") || '<li class="muted">Chưa có buổi học nào.</li>'}</ul></div>`).join("")}</div>
      ${suaMon && c.isAdmin ? `<div class="ld-mon"><p class="muted">Đổi môn hoặc thêm buổi học, áp dụng mọi tuần cho cả lịch học của học viên.</p>${CO_SO.map(cs => `<h4>${esc(cs)}</h4><div class="lpc-cuon"><table class="lpc-bang"><thead><tr><th></th>${CA_HOC.map(x => `<th>${esc(x.ten)}</th>`).join("")}</tr></thead><tbody>${THU7.map(t => `<tr><th>${TEN_THU[t]}</th>${CA_HOC.map(x => `<td>${k.chonMon(t, x.ma, mon({ thu: t, ca: x.ma, coSo: cs }), cs)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`).join("")}</div>` : ""}</section>` + henDoi() + buoiRieng() + yeuCau();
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
    return `<section class="card" aria-label="Nghỉ và dạy thay sắp tới"><h3>Nghỉ, dạy thay sắp tới</h3><ul class="ld-ds">${ds.map(g => { const nghi = [...new Set([...g.nghi.map(c => c.gvTen || c.gv), ...g.day.map(c => c.thay).filter(Boolean)])], day = g.day.map(c => c.gvTen || c.gv).join(", ");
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

  // Ghi riêng một buổi: người nghỉ (có thể trống), người dạy (có thể trống)
  async function ghiBuoi({ ngay, ca, coSo }, nghi, day) {
    const { db, fs: { doc, writeBatch } } = C(), bt = writeBatch(db), cu = gv => D.ca.find(c => c.ngay === ngay && c.ca === ca && c.coSo === coSo && c.gv === gv), id = gv => cu(gv)?.id || maCong(ngay, ca, coSo, gv);
    if (nghi) bt.set(doc(db, "caday", id(nghi.id)), { ngay, ca, coSo, gv: nghi.id, gvTen: nghi.ten, cong: 0, thayBoi: day?.ten || "", nguon: "lich", tao: cu(nghi.id)?.tao || Date.now() }, { merge: true });
    if (day) bt.set(doc(db, "caday", id(day.id)), { ngay, ca, coSo, gv: day.id, gvTen: day.ten, thay: nghi?.ten || "", nguon: "lich", tao: cu(day.id)?.tao || Date.now() }, { merge: true });
    await bt.commit();
  }
  const luuLich = moi => { const { db, fs: { doc, setDoc } } = C(), cat = congNgay(hom(), -180), gon = moi.filter(x => !x.den || x.den >= cat); return setDoc(doc(db, "caday", "_bang"), { lich: gon }, { merge: true }).then(() => { D.bang = { ...D.bang, lich: gon }; }); };
  const daCham = (gv, b) => D.ca.some(c => c.gv === gv && c.ngay === b.ngay && c.ca === b.ca && c.coSo === b.coSo && (c.cong > 0 || c.vao));

  function moO(o) {
    const dang = new Set(oNgay(lich(), o, hom()).map(x => x.gv)), thu = new Set([o.thu]), cungCa = cacO(o.coSo).filter(x => x.ca === o.ca && x.thu !== o.thu), gvs = k.dsGV();
    const h = C().moHop(`<h3>${TEN_THU[o.thu]} · ca ${esc(tenCa(o.ca).toLowerCase())} · ${esc(o.coSo)}</h3><p class="muted">Ai dạy ca này?</p><div class="ld-chon">${gvs.map(g => `<button type="button" class="btn" data-gv="${esc(g.id)}" aria-pressed="${dang.has(g.id)}">${esc(g.ten)}</button>`).join("")}</div>
      ${cungCa.length ? `<p class="muted">Xếp giống vậy cho</p><div class="ld-chon ld-thu7">${cungCa.map(x => `<button type="button" class="btn small" data-thu="${x.thu}" aria-pressed="false">${TEN_THU[x.thu]}</button>`).join("")}</div>` : ""}
      <div class="fgrid"><label>Từ ngày<input type="date" id="ld-tu" value="${hom()}"></label><label>Tới ngày <small class="muted">(không bắt buộc)</small><input type="date" id="ld-den"></label></div>
      <p class="muted">Để trống “Tới ngày” thì lịch giữ tới khi anh đổi. Có ngày thì hết hạn web tự về lịch cũ.</p>
      <div class="hop-nut"><button class="btn" type="button" data-dong>Huỷ</button><button class="btn primary" type="button" id="ld-luu">Lưu lịch</button></div>`, "Lịch dạy cố định"), q = s => h.el.querySelector(s);
    const bam = (thuoc, tap) => h.el.querySelectorAll(`[data-${thuoc}]`).forEach(b => b.onclick = () => { const v = b.dataset[thuoc]; tap.has(v) ? tap.delete(v) : tap.add(v); b.setAttribute("aria-pressed", tap.has(v)); }); bam("gv", dang); bam("thu", thu);
    q("#ld-luu").onclick = async e => {
      const tu = q("#ld-tu").value, den = q("#ld-den").value, ds = gvs.filter(g => dang.has(g.id)).map(g => ({ gv: g.id, ten: g.ten }));
      if (!tu) return C().toast("Chọn ngày bắt đầu.", "err"); if (den && den < tu) return C().toast("“Tới ngày” phải sau “Từ ngày”.", "err"); if (ds.length > TOI_DA_O) return C().toast(`Mỗi ca tối đa ${TOI_DA_O} người.`, "err");
      let moi = lich(); for (const t of THU7.filter(x => thu.has(x))) { const oo = { ...o, thu: t }; for (const g of ds) { const tr = trungCoSo(moi, oo, g.gv, tu, den); if (tr) return C().toast(`${g.ten} đang dạy ${TEN_THU[t]} ca ${tenCa(o.ca).toLowerCase()} ở ${tr.coSo}.`, "err"); } moi = datLich(moi, oo, ds, tu, den); }
      if (await guiNut(e.target, () => luuLich(moi), "Đã lưu lịch dạy ✓")) { h.dong(); k.ve(); } };
  }
  function moBuoi() {
    const gvs = k.dsGV(), h = C().moHop(`<h3>Đổi một buổi</h3><p class="muted">Dùng khi giáo viên nghỉ, đổi người hoặc dạy bù. Lịch cố định giữ nguyên.</p><div class="fgrid"><label>Ngày<input type="date" id="lb-ngay" min="${hom()}" value="${hom()}"></label><label>Buổi<select id="lb-o"></select></label><label>Ai nghỉ<select id="lb-nghi"></select></label><label>Ai dạy<select id="lb-day"></select></label></div>
      <div class="hop-nut"><button class="btn" type="button" data-dong>Huỷ</button><button class="btn primary" type="button" id="lb-luu">Lưu</button></div>`, "Đổi một buổi"), q = s => h.el.querySelector(s);
    const lua = (ds, cur) => ds.map(([v, t]) => `<option value="${esc(v)}"${v === cur ? " selected" : ""}>${esc(t)}</option>`).join("");
    const buoi = () => { const [ca, coSo] = q("#lb-o").value.split("|"); return { ngay: q("#lb-ngay").value, ca, coSo }; };
    const veNguoi = () => { const b = buoi(), co = nguoiBuoi(lich(), D.ca, b.ngay, b.ca, b.coSo); q("#lb-nghi").innerHTML = lua([...co.map(x => [x.gv, x.ten]), ["", "Không ai nghỉ, thêm người dạy"]]); q("#lb-day").innerHTML = lua([["", "Chưa có người thay"], ...gvs.filter(g => !co.some(x => x.gv === g.id)).map(g => [g.id, g.ten])]); };
    const veO = () => { const n = q("#lb-ngay").value; if (!n) return; const t = thuCua(n), tat = CA_HOC.flatMap(c => CO_SO.map(cs => ({ thu: t, ca: c.ma, coSo: cs }))), co = tat.filter(o => mon(o) || nguoiLich(lich(), n, o.ca, o.coSo).length), khac = tat.filter(o => !co.includes(o)), dong = o => [o.ca + "|" + o.coSo, `Ca ${tenCa(o.ca).toLowerCase()} · ${o.coSo}`];
      q("#lb-o").innerHTML = lua(co.map(dong)) + `<optgroup label="Ngoài lịch (dạy bù)">${lua(khac.map(dong))}</optgroup>`; veNguoi(); };
    q("#lb-ngay").onchange = veO; q("#lb-o").onchange = veNguoi; veO();
    q("#lb-luu").onclick = async e => { const b = buoi(), nghi = q("#lb-nghi").value, day = q("#lb-day").value, ng = nghi && { id: nghi, ten: nguoiBuoi(lich(), D.ca, b.ngay, b.ca, b.coSo).find(x => x.gv === nghi)?.ten || nghi }, dy = day && gvs.find(g => g.id === day);
      if (!b.ngay || b.ngay < hom()) return C().toast("Chọn ngày từ hôm nay trở đi. Ngày đã qua thì sửa ở Bảng công.", "err"); if (!ng && !dy) return C().toast("Chọn người nghỉ hoặc người dạy.", "err");
      if (ng && daCham(ng.id, b)) return C().toast(`${ng.ten} đã chấm công ca này. Sửa ở Bảng công.`, "err"); const kia = dy && CO_SO.filter(cs => cs !== b.coSo).find(cs => nguoiBuoi(lich(), D.ca, b.ngay, b.ca, cs).some(x => x.gv === dy.id)); if (kia) return C().toast(`${dy.ten} đang dạy ca này ở ${kia}.`, "err");
      if (await guiNut(e.target, () => ghiBuoi(b, ng, dy), "Đã đổi buổi này ✓")) { h.dong(); k.ve(); } };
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
    if (loai === "ld-o") return moO(tach(id)); if (loai === "ld-buoi") return moBuoi(); if (loai === "ld-mon") { suaMon = !suaMon; return k.ve(); }
    if (loai === "ld-goi") return guiNut(btn, () => luuLich(goiYLich(D.ca, hom())), "Đã điền. Anh xem lại từng ca nhé ✓").then(ok => ok && k.ve());
    if (loai === "ld-bo") return xacNhan(btn, () => guiNut(btn, async () => { const g = dsRieng().find(x => x.id === id); for (const m of g?.doc || []) await deleteDoc(doc(db, "caday", m)); }, "Đã bỏ, buổi này về lịch cố định ✓").then(ok => ok && k.ve()), "Bấm lần nữa để bỏ");
    const d = D.doica.find(x => x.id === id); if (!d) return; const ok = loai === "ld-ok", b = buoiCua(d), day = k.dsGV().find(g => g.id === document.querySelector(`[data-ld-thay="${CSS.escape(id)}"]`)?.value);
    if (ok && b && daCham(d.tu, b)) return c.toast("Ca này đã chấm công. Sửa ở Bảng công.", "err");
    return guiNut(btn, async () => { if (ok && b) await ghiBuoi(b, { id: d.tu, ten: d.tuTen || d.tu }, day); await setDoc(doc(db, "doica", id), { trangThai: ok ? "dongy" : "tuchoi", xuLy: c.mail, xuLyLuc: Date.now() }, { merge: true }); }, ok ? "Đã đồng ý ✓" : "Đã từ chối.").then(x => x && k.ve());
  }
  return { khung, lam, nguoi: (ngay, ca, cs) => nguoiBuoi(lich(), D.ca, ngay, ca, cs).filter(x => x.lich), nay: (ngay, ca, cs) => oNgay(lich(), { thu: thuCua(ngay), ca, coSo: cs }, hom()).map(x => ({ gv: x.gv, ten: x.ten })) };
}
