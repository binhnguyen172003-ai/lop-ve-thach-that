import { dangNghi } from "./tam-nghi.js?v=20261223";
import { tinKipBai } from "./nhac-hoc.js?v=20261222kip";
import { tinNghi, TEN_GOI_Y } from "./dieu-chinh.js?v=20261222loi";
import { thuCham } from "./nhac-cham.js?v=20261224b";
// KIỂM TRA BÀI & TRỢ LÝ BÁO CÁO: gom bài mới gửi, duyệt nhanh, bạn chậm bài, tiến độ từng em.
// Phần tính toán không đụng tới trang web nên kiểm thử riêng được.
export const LOAI_BAI = { lop: "Bài trên lớp", nha: "Bài về nhà" };
export const loaiBai = h => (h && h.loai === "lop" ? "lop" : "nha");       // bài cũ chưa phân loại tính là bài về nhà
export const TT_BAI = { dat: "Đạt", cho: "Chờ duyệt", lamlai: "Cần làm lại", tre: "Quá hạn", chua: "Chưa nộp" };
const TIEU_CHI = [["hinh", "Hình cơ bản"], ["sacdo", "Sắc độ"], ["tongthe", "Tổng thể"]];
const lucNop = v => typeof v === "number" ? v : (v ? 1 : 0);
export const ngayVNCua = t => t > 1 ? new Date(t + 7 * 36e5).toISOString().slice(0, 10) : "";

// Chỉ "Đạt" khi anh chị đã duyệt; nộp rồi vẫn là "Chờ duyệt".
export function trangThaiBai(h, nop, fb, homNay) {
  const n = lucNop(nop);
  if (fb && fb.trangThai === "lamlai") return n > (fb.luc || 0) ? "cho" : "lamlai";
  if (fb) return "dat";
  if (n) return "cho";
  return h.han && h.han < homNay ? "tre" : "chua";
}
// Bài hết hạn trước ngày em được duyệt vào lớp, hoặc trong lúc em tạm nghỉ, thì không tính là em nợ bài.
export const tinhChoEm = (h, r, nop, fb) => !!(nop || fb) || !(h.han && ((r.duyetLuc && h.han < ngayVNCua(r.duyetLuc)) || dangNghi(r, h.han)));

export function gomBai({ homework, roster, progress, feedback, homNay, giaoCho }) {
  const dong = [];
  homework.forEach(h => roster.forEach(r => {
    if (!giaoCho(h, r)) return;
    const nop = progress[r.id]?.baitap?.[h.id], fb = feedback[r.id]?.[h.id];
    if (tinhChoEm(h, r, nop, fb)) dong.push({ h, r, nop: lucNop(nop), fb, tt: trangThaiBai(h, nop, fb, homNay), loai: loaiBai(h) });
  }));
  return dong;
}
export function tienDoEm(dong) {
  const t = { lop: { dat: 0, tong: 0 }, nha: { dat: 0, tong: 0 }, thieu: [], no: [], cho: 0 };
  dong.forEach(d => {
    const o = t[d.loai]; o.tong++;
    if (d.tt === "dat") { o.dat++; return; }
    t.thieu.push(d); if (d.tt === "cho") t.cho++;
    if (d.tt === "tre" || d.tt === "lamlai") t.no.push(d);                  // nợ bài = quá hạn hoặc phải làm lại
  });
  t.du = t.thieu.length === 0 && dong.length > 0;
  return t;
}
export const ngayNgan = iso => { const [, m, d] = String(iso || "").split("-"); return d ? `${Number(d)}/${Number(m)}` : ""; };
// Tin gửi riêng cho một bạn chậm bài: đúng bài, đúng lý do, dưới 1000 ký tự.
export function tinNhac(ten, no) {
  const goi = String(ten || "").trim().split(/\s+/).pop() || "em";
  const ds = no.slice(0, 6).map(d => `- ${String(d.h.ten).slice(0, 90)}: ${d.tt === "lamlai" ? "cần sửa rồi nộp lại" : `chưa nộp${d.h.han ? `, hạn ${ngayNgan(d.h.han)}` : ""}`}`);
  if (no.length > 6) ds.push(`- và ${no.length - 6} bài khác`);
  return `${goi} ơi, anh xem trên web thấy em còn ${no.length} bài:\n${ds.join("\n")}\nEm đang vướng chỗ nào thì nhắn anh nhé. Làm xong em chụp ảnh nộp trên web giúp anh.`;
}
export function baoCaoChu(dong, homNay) {
  const hn = dong.filter(d => ngayVNCua(d.nop) === homNay), em = theoEm(dong), cham = em.filter(e => e.t.no.length);
  return [`BÁO CÁO BÀI TẬP ${ngayNgan(homNay)}`,
    `Hôm nay: ${new Set(hn.map(d => d.r.id)).size} bạn gửi ${hn.length} bài`,
    `Chờ duyệt: ${dong.filter(d => d.tt === "cho").length} bài`,
    `Đủ bài: ${em.filter(e => e.t.du).length}/${em.length} bạn`,
    `Chậm bài: ${cham.length} bạn`, ...cham.map(e => `- ${e.r.ten}: ${e.t.no.length} bài (${e.t.no.map(d => d.h.ten).join("; ")})`)].join("\n");
}
// Bài vừa nộp: so tiến độ trước và sau, bỏ qua bài cũ hơn 12 giờ.
export function baiMoiNop(cu, moi, homework, roster, luc) {
  const ten = new Map(roster.map(r => [r.id, r.ten || r.id])), bai = new Map(homework.map(h => [h.id, h.ten])), ds = [];
  Object.entries(moi).forEach(([id, p]) => Object.entries(p?.baitap || {}).forEach(([hid, v]) => {
    const n = lucNop(v); if (ten.has(id) && bai.has(hid) && n > lucNop(cu[id]?.baitap?.[hid]) && luc - n < 12 * 36e5) ds.push({ id, hid, ten: ten.get(id), bai: bai.get(hid), luc: n }); }));
  return ds.sort((a, b) => b.luc - a.luc);
}
// Mỗi ngày: ai nộp, mấy bài, mấy bạn báo có vẽ ở nhà. Nộp lại thì bài tính vào ngày nộp gần nhất.
export function baoCaoNgay(dong, progress, homNay, soNgay = 7) {
  const em = [...new Set(dong.map(d => d.r.id))];
  return Array.from({ length: soNgay }, (_, i) => {
    const ngay = new Date(Date.parse(homNay + "T00:00:00Z") - i * 864e5).toISOString().slice(0, 10), bai = dong.filter(d => ngayVNCua(d.nop) === ngay), theo = new Map();
    bai.forEach(d => theo.set(d.r.ten || d.r.id, (theo.get(d.r.ten || d.r.id) || 0) + 1));
    return { ngay, ban: new Set(bai.map(d => d.r.id)).size, bai: bai.length, ve: em.filter(id => progress[id]?.veNgay?.[ngay]).length, ten: [...theo].map(([t, n]) => n > 1 ? `${t} (${n})` : t) };
  });
}
export function theoEm(dong) {
  const m = new Map(); dong.forEach(d => { if (!m.has(d.r.id)) m.set(d.r.id, { r: d.r, dong: [] }); m.get(d.r.id).dong.push(d); });
  return [...m.values()].map(e => ({ ...e, t: tienDoEm(e.dong) })).sort((a, b) => b.t.no.length - a.t.no.length || b.t.thieu.length - a.t.thieu.length || String(a.r.ten).localeCompare(String(b.r.ten), "vi"));
}
const thanh = (ten, o) => `<div class="kb-thanh"><span>${ten}</span><b class="num">${o.dat}/${o.tong}</b><i><u style="width:${o.tong ? Math.round(o.dat / o.tong * 100) : 0}%"></u></i></div>`;

export function theTienDoEm(dong, esc) {
  if (!dong.length) return "";
  const t = tienDoEm(dong), chua = t.thieu.filter(d => d.tt !== "cho");
  return `<section class="kb kb-em" aria-label="Tiến độ bài tập"><div class="kb-dau"><h2>Tiến độ bài của em</h2><span class="chip ${t.du ? "ok" : t.no.length ? "bad" : "warn"}">${t.du ? "Đủ bài" : "Chưa đủ bài"}</span></div>
    <div class="kb-2">${thanh("Trên lớp", t.lop)}${thanh("Về nhà", t.nha)}</div>
    ${t.cho ? `<p class="muted">${t.cho} bài đang chờ anh chị duyệt.</p>` : ""}${chua.length ? `<p><b>Còn phải làm:</b> ${chua.map(d => `${esc(d.h.ten)} (${TT_BAI[d.tt].toLowerCase()})`).join(", ")}</p>` : ""}
    <p class="muted">Bài chỉ được tính khi anh chị duyệt Đạt.</p></section>`;
}

/* ---------- Bảng dành cho giáo viên ---------- */
export function taoKiemBai(c) {   // c: { esc, lay, linkAnh, luuDuyet, guiTin, toast }
  const { esc } = c; let moThu = false, mocXem = 3, tab = "cho", coSo = "", loai = "", hop = null, choVe = false;
  const mo = new Set(), chuaDat = {}, ghi = {}, tin = {}, dang = new Set(), daGui = new Set();
  const khoa = d => d.h.id + "|" + d.r.id;
  const gio = t => t > 1 ? new Date(t).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" }) : "";
  const chip = tt => `<span class="chip ${{ dat: "ok", cho: "warn", lamlai: "bad", tre: "bad", chua: "line" }[tt]}">${TT_BAI[tt]}</span>`;
  const trong = t => `<p class="muted kb-trong">${t}</p>`;
  function dongBai(d) {
    const k = khoa(d), ban = dang.has(k) ? "disabled" : "", cd = chuaDat[k] || (chuaDat[k] = new Set());
    return `<article class="kb-bai"><div class="kb-ai"><b>${esc(d.r.ten || d.r.id)}</b>${tab === "homnay" ? chip(d.tt) : ""}<span class="muted">${esc(d.h.ten)} · ${LOAI_BAI[d.loai]}${d.nop > 1 ? ` · gửi ${gio(d.nop)}` : ""}</span></div>
      <div class="kb-nut">${c.linkAnh(d.r.id, d.h.id) || '<span class="muted">Không có ảnh</span>'}
        <button type="button" class="btn small primary" data-kb-dat="${esc(k)}" ${ban}>✓ Đạt</button><button type="button" class="btn small" data-kb-sua="${esc(k)}" aria-expanded="${mo.has(k)}" ${ban}>Cần sửa</button></div>
      ${mo.has(k) ? `<div class="kb-form"><span class="muted">Chưa đạt ở đâu?</span><div>${TIEU_CHI.map(([m, t]) => `<button type="button" class="kb-tc" data-kb-tc="${esc(k)}|${m}" aria-pressed="${cd.has(m)}">${t}</button>`).join("")}</div>
        <label>Dặn em cần sửa gì<input data-kb-ghi="${esc(k)}" maxlength="300" value="${esc(ghi[k] || "")}" placeholder="VD: Kiểm tra lại tỉ lệ cao rộng của lọ"></label>
        <button type="button" class="btn small primary" data-kb-gui="${esc(k)}" ${ban}>Yêu cầu làm lại</button></div>` : ""}</article>`;
  }
  function dongCham(e) {
    const id = e.r.id, dem = [e.t.no.filter(d => d.tt === "tre").length, e.t.no.filter(d => d.tt === "lamlai").length];
    const sdt = String(e.r.sdt || "").replace(/\D/g, "").replace(/^84/, "0"), k = "tin|" + id;
    return `<article class="kb-bai"><div class="kb-ai"><b>${esc(e.r.ten || id)}</b><span class="chip bad">${e.t.no.length} bài</span><span class="muted">${[dem[0] && `${dem[0]} quá hạn`, dem[1] && `${dem[1]} phải làm lại`, esc(e.r.coso || "")].filter(Boolean).join(" · ")}</span></div>
      <div class="kb-nut"><button type="button" class="btn small ${daGui.has(id) ? "" : "primary"}" data-kb-mo="${esc(k)}" aria-expanded="${mo.has(k)}">${daGui.has(id) ? "Đã nhắn ✓" : "Soạn tin"}</button></div>
      ${mo.has(k) ? `<div class="kb-form"><label>Tin gửi riêng cho ${esc(e.r.ten || "")} (sửa được)<textarea rows="6" maxlength="1000" data-kb-tin="${esc(id)}">${esc(tin[id] ?? (tin[id] = tinNhac(e.r.ten, e.t.no)))}</textarea></label>
        <div class="kb-nut"><button type="button" class="btn small primary" data-kb-guitin="${esc(id)}" ${dang.has(k) ? "disabled" : ""}>Gửi qua web</button><button type="button" class="btn small" data-kb-chep="${esc(id)}">Chép tin</button>${/^0\d{9}$/.test(sdt) ? `<a class="btn small" target="_blank" rel="noopener" href="https://zalo.me/${sdt}">Mở Zalo ↗</a>` : ""}</div></div>` : ""}</article>`;
  }
  // Có lịch hôm nay mà chưa có bài: tin nhắc vẽ gì ở nhà để kịp chuyên đề
  function dongKip(e) {
    const id = e.r.id, k = "kip|" + id, sdt = String(e.r.sdt || "").replace(/\D/g, "").replace(/^84/, "0");
    return `<article class="kb-bai"><div class="kb-ai"><b>${esc(e.r.ten || id)}</b>${e.baoNghi ? '<span class="chip line">Em báo nghỉ</span>' : '<span class="chip warn">Chưa có bài</span>'}<span class="muted">${[`Lịch ${esc(e.mon)}`, e.baiTiep && `đang học ${esc(e.baiTiep.nhan)} – ${esc(e.baiTiep.ten)}`, esc(e.r.coso || "")].filter(Boolean).join(" · ")}</span></div>
      <div class="kb-nut"><button type="button" class="btn small ${daGui.has(k) ? "" : "primary"}" data-kb-mo="${esc(k)}" aria-expanded="${mo.has(k)}">${daGui.has(k) ? "Đã nhắn ✓" : "Soạn tin"}</button></div>
      ${mo.has(k) ? `<div class="kb-form"><label>Tin gửi riêng cho ${esc(e.r.ten || "")} (sửa được)<textarea rows="6" maxlength="1000" data-kb-tin="${esc(k)}">${esc(tin[k] ?? (tin[k] = tinKipBai(e.r.ten, e.mon, e.baiTiep)))}</textarea></label>
        <div class="kb-nut"><button type="button" class="btn small primary" data-kb-guitin="${esc(k)}" ${dang.has(k) ? "disabled" : ""}>Gửi qua web</button><button type="button" class="btn small" data-kb-chep="${esc(k)}">Chép tin</button>${/^0\d{9}$/.test(sdt) ? `<a class="btn small" target="_blank" rel="noopener" href="https://zalo.me/${sdt}">Mở Zalo ↗</a>` : ""}</div></div>` : ""}</article>`;
  }
  // Theo sát: vắng từ 14 ngày (soạn tin riêng) và gợi ý bài web đang đưa cho từng em
  const laVang = e => !!e.nghi && e.nghi.moc === 14;
  function dongSat(e) {
    const id = e.r.id, k = "sat|" + id, v = laVang(e), g = e.goiY, sdt = String(e.r.sdt || "").replace(/\D/g, "").replace(/^84/, "0");
    const mau = () => v ? tinNghi(e.r.ten, e.nghi) : `${String(e.r.ten || "").trim().split(/\s+/).pop() || "em"} ơi, bài tới của em là: ${g.ten}.\n${g.nd}`;
    return `<article class="kb-bai"><div class="kb-ai"><b>${esc(e.r.ten || id)}</b>${v ? `<span class="chip ${e.nghi.phep ? "line" : "bad"}">${e.nghi.n} ngày${e.nghi.phep ? ", có xin nghỉ" : ""}</span>` : ""}${g ? `<span class="chip warn">${TEN_GOI_Y[g.loai]}</span>` : ""}
        <span class="muted">${[v && `gần nhất ${ngayNgan(e.nghi.cuoi)}`, g && esc(`${g.vi} Web gợi ý: ${g.ten}`), esc(e.r.coso || "")].filter(Boolean).join(" · ")}</span></div>
      <div class="kb-nut"><button type="button" class="btn small ${v && !daGui.has(k) ? "primary" : ""}" data-kb-mo="${esc(k)}" aria-expanded="${mo.has(k)}">${daGui.has(k) ? "Đã nhắn ✓" : "Soạn tin"}</button></div>
      ${mo.has(k) ? `<div class="kb-form"><label>Tin gửi riêng cho ${esc(e.r.ten || "")} (sửa được)<textarea rows="6" maxlength="1000" data-kb-tin="${esc(k)}">${esc(tin[k] ?? (tin[k] = mau()))}</textarea></label>
        <div class="kb-nut"><button type="button" class="btn small primary" data-kb-guitin="${esc(k)}" ${dang.has(k) ? "disabled" : ""}>Gửi qua web</button><button type="button" class="btn small" data-kb-chep="${esc(k)}">Chép tin</button>${/^0\d{9}$/.test(sdt) ? `<a class="btn small" target="_blank" rel="noopener" href="https://zalo.me/${sdt}">Mở Zalo ↗</a>` : ""}</div></div>` : ""}</article>`;
  }
  // Tự nhắc qua Gmail: chỉ quản lý thấy. c.nhacCham = { cauHinh() → { bat } hoặc null khi chưa đọc xong, luu(bat), ds() → [{ ten, n }], mau() → buổi mẫu }
  function hopThu() {
    const nc = c.nhacCham, ch = nc && nc.cauHinh(); if (!ch) return "";
    const ds = nc.ds(), co = ds.filter(x => x.n).sort((a, b) => b.n - a.n), chua = ds.filter(x => !x.n), thu = thuCham({ ten: "Nguyễn An", moc: mocXem, n: mocXem, buoi: nc.mau() });
    return `<details class="card kb-thu"${moThu ? " open" : ""}><summary><b>Tự nhắc qua Gmail</b><span class="chip ${ch.bat ? "ok" : "line"}">${ch.bat ? "Đang bật" : "Đang tắt"}</span></summary>
      <label class="cc-tick"><input type="checkbox" data-kb-bat${ch.bat ? " checked" : ""}> <b>Gửi Gmail cho em chậm bài</b></label>
      <p class="muted">Khoảng 6h sáng, khi em chưa nộp bài đủ 3, 7, 14, 21, 28 ngày. Mỗi mốc một thư, em nộp bài là đếm lại từ đầu. Em tạm nghỉ và ngày lớp nghỉ thì không gửi. ${ch.bat ? "" : "Đếm từ hôm bật nên thư đầu tiên đi sau 3 ngày."}</p>
      ${co.length ? `<p><b>${co.length} em</b> từ 3 ngày chưa nộp bài: ${co.slice(0, 12).map(x => `${esc(x.ten)} (${x.n} ngày)`).join(", ")}${co.length > 12 ? "…" : ""}.</p>` : ""}${chua.length ? `<p><b>${chua.length} em</b> chưa nộp bài nào trên web${chua.length <= 12 ? ": " + chua.map(x => esc(x.ten)).join(", ") : ""}.</p>` : ""}
      <div class="tabs" role="group" aria-label="Xem thư mẫu">${[3, 7, 14].map(m => `<button type="button" class="tab" data-kb-moc="${m}" aria-pressed="${m === mocXem}" aria-selected="${m === mocXem}">Thư ${m} ngày</button>`).join("")}</div>
      <div class="hc-thu"><b>${esc(thu.tieuDe)}</b><p>${esc(thu.noiDung).replace(/\n/g, "<br>")}</p></div></details>`;
  }
  function bangSat(sat) {
    if (!sat) return trong("Đang tải điểm danh và tiến độ…");
    const vang = sat.filter(laVang).sort((a, b) => b.nghi.n - a.nghi.n), con = sat.filter(e => !laVang(e) && e.goiY), chua = sat.filter(e => !e.nghi).length;
    return `<p class="muted kb-trong">Tính theo điểm danh, bài nộp và phần em tự đánh dấu trên web, nên có thể sót bạn đi học mà chưa điểm danh.${chua ? ` Còn ${chua} bạn chưa có dữ liệu nào.` : ""}</p>
      <h3 class="kb-muc">Từ 14 ngày chưa thấy (${vang.length})</h3>${vang.map(dongSat).join("") || trong("Không có bạn nào.")}
      <h3 class="kb-muc">Bài web đang gợi ý (${con.length})</h3>${con.map(dongSat).join("") || trong("Chưa có gợi ý nào. Cần có bài đã chấm hoặc sổ lỗi.")}`;
  }
  function chuaNop(ds) {
    const m = new Map(); ds.filter(d => d.tt === "chua" || d.tt === "tre").forEach(d => { if (!m.has(d.h.id)) m.set(d.h.id, []); m.get(d.h.id).push(d); });
    return [...m.values()].sort((a, b) => String(a[0].h.han || "9999").localeCompare(String(b[0].h.han || "9999"))).map(g => `<article class="kb-nhom"><div class="kb-ai"><b>${esc(g[0].h.ten)}</b>${chip(g[0].tt)}<span class="muted">${LOAI_BAI[g[0].loai]}${g[0].h.han ? ` · hạn ${ngayNgan(g[0].h.han)}` : ""} · ${g.length} bạn chưa nộp</span></div>
      <div class="kb-ten">${g.map(d => d.loai === "lop" ? `<button type="button" class="btn small" data-kb-dat="${esc(khoa(d))}" title="Đã xem bài tại lớp, duyệt Đạt" ${dang.has(khoa(d)) ? "disabled" : ""}>${esc(d.r.ten)} · ✓ Đạt</button>` : `<span class="chip line">${esc(d.r.ten)}</span>`).join("")}</div></article>`).join("") || trong("Các bạn đã nộp đủ bài được giao.");
  }
  const bangEm = em => em.length ? `<div class="bt-tong-bang"><table class="kb-bang"><thead><tr><th>Học viên</th><th>Trên lớp</th><th>Về nhà</th><th>Chờ duyệt</th><th>Chậm</th><th>Kết quả</th></tr></thead><tbody>${em.map(e => `<tr><td><b>${esc(e.r.ten || e.r.id)}</b><small>${esc(e.r.coso || "")}</small></td><td class="num" data-label="Trên lớp">${e.t.lop.dat}/${e.t.lop.tong}</td><td class="num" data-label="Về nhà">${e.t.nha.dat}/${e.t.nha.tong}</td><td class="num" data-label="Chờ duyệt">${e.t.cho}</td><td class="num" data-label="Chậm">${e.t.no.length}</td><td>${e.t.du ? '<span class="chip ok">Đủ bài</span>' : '<span class="chip warn">Chưa đủ</span>'}</td></tr>`).join("")}</tbody></table></div>` : trong("Chưa có bài nào được giao.");
  const bangNgay = (ds, tong) => `<div class="bt-tong-bang"><table class="kb-bang kb-ngay"><thead><tr><th>Ngày</th><th>Bạn nộp</th><th>Số bài</th><th>Báo có vẽ</th><th>Ai nộp</th></tr></thead><tbody>${ds.map((d, i) => `<tr><td><b>${i ? ngayNgan(d.ngay) : "Hôm nay"}</b></td><td class="num" data-label="Bạn nộp">${d.ban}/${tong}</td><td class="num" data-label="Số bài">${d.bai}</td><td class="num" data-label="Báo có vẽ">${d.ve}</td><td>${d.ten.length ? esc(d.ten.join(", ")) : '<span class="muted">Chưa có ai nộp</span>'}</td></tr>`).join("")}</tbody></table></div>`;
  function du() {
    const l = c.lay(), all = gomBai(l);
    return { ...l, dong: all.filter(d => (!coSo || String(d.r.coso || "").includes(coSo)) && (!loai || d.loai === loai)) };
  }
  function ve(el) {
    if (el) hop = el; if (!hop) return;
    const ae = document.activeElement; if (ae && hop.contains(ae) && ae.matches("input,textarea")) { choVe = true; return; }
    choVe = false;
    const { dong, homNay, homework, roster, progress, kip: kipAll = [], sat: satAll = null } = du(), kip = kipAll.filter(e => !coSo || String(e.r.coso || "").includes(coSo)), sat = satAll && satAll.filter(e => !coSo || String(e.r.coso || "").includes(coSo));
    if (!homework.length || !roster.length) { const t = roster.length ? hopThu() : ""; hop.innerHTML = t && `<section class="kb"><div class="kb-dau"><h2>Kiểm tra bài</h2></div>${t}</section>`; if (t) gan(); return; }   // chưa giao bài riêng nào thì vẫn bật được thư nhắc theo giáo trình
    const hn = dong.filter(d => ngayVNCua(d.nop) === homNay).sort((a, b) => b.nop - a.nop), cho = dong.filter(d => d.tt === "cho").sort((a, b) => a.nop - b.nop);
    const em = theoEm(dong), cham = em.filter(e => e.t.no.length), thieu = dong.filter(d => d.tt === "chua" || d.tt === "tre");
    const tabs = [["cho", "Chờ duyệt", cho.length], ["homnay", "Gửi hôm nay", hn.length], ["cham", "Cần nhắc", cham.length], ["kip", "Có lịch, chưa bài", kip.length], ["sat", "Theo sát", sat ? sat.filter(laVang).length : ""], ["chua", "Chưa nộp", thieu.length], ["ngay", "Theo ngày", ""], ["tiendo", "Tiến độ", em.length]];
    hop.innerHTML = `<section class="kb"><div class="kb-dau"><h2>Kiểm tra bài</h2><button type="button" class="btn small" data-kb-bc>Chép báo cáo</button></div>
      <p class="kb-tom">Hôm nay <b>${new Set(hn.map(d => d.r.id)).size} bạn</b> gửi <b>${hn.length} bài</b>${kip.length ? `, <b>${kip.length} bạn</b> có lịch mà chưa có bài` : ""}. Có <b>${cho.length} bài</b> chờ duyệt, <b>${cham.length} bạn</b> chậm bài, <b>${em.filter(e => e.t.du).length}/${em.length} bạn</b> đủ bài.</p>
      <div class="kb-loc"><div class="tabs" role="group" aria-label="Xem theo">${tabs.map(([k, t, n]) => `<button type="button" class="tab" data-kb-tab="${k}" aria-selected="${tab === k}" aria-pressed="${tab === k}">${t} <span>${n}</span></button>`).join("")}</div>
        <select data-kb-cs aria-label="Cơ sở">${[["", "Cả 2 cơ sở"], ["Bình Phú", "Bình Phú"], ["Kim Quan", "Kim Quan"]].map(([v, t]) => `<option value="${v}"${v === coSo ? " selected" : ""}>${t}</option>`).join("")}</select>
        <select data-kb-loai aria-label="Loại bài">${[["", "Mọi loại bài"], ...Object.entries(LOAI_BAI)].map(([v, t]) => `<option value="${v}"${v === loai ? " selected" : ""}>${t}</option>`).join("")}</select></div>
      <div class="kb-ds">${tab === "sat" ? bangSat(sat) : tab === "cho" ? cho.map(dongBai).join("") || trong("Không còn bài nào chờ duyệt.") : tab === "homnay" ? hn.map(dongBai).join("") || trong("Hôm nay chưa có bạn nào gửi bài.") : tab === "cham" ? hopThu() + (cham.map(dongCham).join("") || trong("Không có bạn nào chậm bài.")) : tab === "kip" ? (kip.length ? `<p class="muted kb-trong">Bạn có lịch buổi hôm nay, buổi đã xong mà chưa nộp bài nào trong ngày. Tin nhắn ghi sẵn bài về nhà của buổi em đang học.</p>${kip.map(dongKip).join("")}` : trong("Bạn nào có lịch hôm nay đều đã có bài.")) : tab === "chua" ? chuaNop(dong) : tab === "ngay" ? bangNgay(baoCaoNgay(dong, progress, homNay), em.length) : bangEm(em)}</div></section>`;
    gan();
  }
  async function duyet(k, dat) {
    const i = k.indexOf("|"), hid = k.slice(0, i), uid = k.slice(i + 1), cd = chuaDat[k] || new Set();
    if (!dat && !cd.size) return c.toast("Chọn ít nhất một chỗ chưa đạt.", "err");
    if (dang.has(k)) return; dang.add(k); document.activeElement?.blur?.(); ve();
    try { await c.luuDuyet(hid, uid, { tieuChi: Object.fromEntries(TIEU_CHI.map(([m]) => [m, dat || !cd.has(m)])), trangThai: dat ? "dat" : "lamlai", ...(dat ? {} : { nhanXet: (ghi[k] || "").trim() }) }); mo.delete(k); delete chuaDat[k]; delete ghi[k]; c.toast(dat ? "Đã duyệt Đạt ✓" : "Đã báo em làm lại ✓"); }
    catch (e) { c.toast("Chưa lưu được. Kiểm tra mạng rồi bấm lại.", "err"); }
    finally { dang.delete(k); ve(); }
  }
  function gan() {
    const moi = (s, f) => hop.querySelectorAll(`[${s}]`).forEach(b => f(b, b.getAttribute(s)));
    const chep = async (t, ok) => { try { await navigator.clipboard.writeText(t); c.toast(ok); } catch (e) { c.toast("Máy không cho chép tự động.", "err"); } };
    moi("data-kb-tab", (b, v) => b.onclick = () => { tab = v; ve(); });
    hop.querySelectorAll(".kb-thu").forEach(d => d.addEventListener("toggle", () => { moThu = d.open; })); moi("data-kb-moc", (b, v) => b.onclick = () => { mocXem = +v; ve(); });
    moi("data-kb-bat", b => b.onchange = async () => { const bat = b.checked; b.disabled = true; try { await c.nhacCham.luu(bat); c.toast(bat ? "Đã bật nhắc qua Gmail ✓" : "Đã tắt nhắc qua Gmail."); } catch (e) { c.toast("Chưa lưu được. Kiểm tra mạng rồi bấm lại.", "err"); } b.blur(); ve(); });
    moi("data-kb-cs", b => b.onchange = () => { coSo = b.value; b.blur(); ve(); }); moi("data-kb-loai", b => b.onchange = () => { loai = b.value; b.blur(); ve(); });
    moi("data-kb-dat", (b, k) => b.onclick = () => duyet(k, true)); moi("data-kb-gui", (b, k) => b.onclick = () => duyet(k, false));
    const bat = (b, k) => b.onclick = () => { mo.has(k) ? mo.delete(k) : mo.add(k); ve(); };
    moi("data-kb-sua", bat); moi("data-kb-mo", bat);
    moi("data-kb-tc", (b, v) => b.onclick = () => { const i = v.lastIndexOf("|"), s = chuaDat[v.slice(0, i)], m = v.slice(i + 1); s.has(m) ? s.delete(m) : s.add(m); b.setAttribute("aria-pressed", s.has(m)); });
    moi("data-kb-ghi", (b, k) => b.oninput = () => { ghi[k] = b.value; }); moi("data-kb-tin", (b, id) => b.oninput = () => { tin[id] = b.value; });
    moi("data-kb-bc", b => b.onclick = () => { const d = du(); chep(baoCaoChu(d.dong, d.homNay), "Đã chép báo cáo ✓"); });
    moi("data-kb-chep", (b, id) => b.onclick = () => chep(tin[id], "Đã chép tin ✓"));
    moi("data-kb-guitin", (b, id) => b.onclick = async () => {
      const kip = /^(kip|sat)\|/.test(id), uid = kip ? id.slice(4) : id, nd = (tin[id] || "").trim(), k = kip ? id : "tin|" + id; if (!nd || dang.has(k)) return; dang.add(k); b.disabled = true;
      try { await c.guiTin(uid, nd); daGui.add(id); mo.delete(k); delete tin[id]; c.toast("Đã gửi tin ✓"); } catch (e) { c.toast("Chưa gửi được tin. Kiểm tra mạng rồi thử lại.", "err"); }
      finally { dang.delete(k); ve(); } });
    hop.onfocusout = () => setTimeout(() => { if (choVe) ve(); }, 0);
  }
  return { ve };
}
