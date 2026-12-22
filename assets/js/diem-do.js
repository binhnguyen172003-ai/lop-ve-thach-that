// TÍNH ĐIỂM ĐỖ: chọn trường, ngành; nhập điểm văn hoá và điểm vẽ (ước lượng hoặc thi thử) → tổng điểm và còn thiếu bao nhiêu.
// Công thức theo thông tin tuyển sinh 2026 của từng trường, điểm chuẩn 2026. Chưa tính điểm ưu tiên, điểm cộng.
// Sửa số khi trường đổi đề án: chỉ đổi trong CACH_XET.
const lam2 = x => Math.round(x * 100) / 100;

// vh: môn văn hoá [mã, tên]; ve: bài vẽ [mã, tên, điểm tối đa]; tinh(d) → điểm xét tuyển; san: điểm tối thiểu mỗi bài vẽ (thang 10)
export const CACH_XET = [
  { id: "HAU-V", truong: "HAU", ten: "Kiến trúc Hà Nội · Khối V", thang: 40,
    vh: [["toan", "Toán"], ["m2", "Môn 2 (Lý, Văn hoặc Anh)"]], ve: [["mt1", "Vẽ MT1: tượng", 5], ["mt2", "Vẽ MT2: bố cục tạo hình", 5]],
    tinh: d => (d.mt1 + d.mt2) * 2 + d.toan * 1.4 + d.m2 * 0.6, cong: "(MT1 + MT2) × 2 + Toán × 1,4 + Môn 2 × 0,6",
    nganh: [["Kiến trúc", 28.27], ["Quy hoạch, Cảnh quan, Thiết kế đô thị", 25.92]] },
  { id: "HAU-H", truong: "HAU", ten: "Kiến trúc Hà Nội · Khối H", thang: 30,
    vh: [["m1", "Văn hoặc Toán"]], ve: [["mt1", "Hình hoạ", 10], ["mt2", "Bố cục trang trí màu", 10]],
    tinh: d => d.m1 + d.mt1 + d.mt2, cong: "Văn hoặc Toán + Hình hoạ + Bố cục màu",
    nganh: [["Nghệ thuật số", 24], ["Thiết kế đồ hoạ", 23.47], ["Thiết kế nội thất", 22.75], ["Điêu khắc, Mỹ thuật đô thị", 22.5], ["Thiết kế thời trang", 22.5]] },
  { id: "MTCN", truong: "MTCN", ten: "Mỹ thuật Công nghiệp · Khối H", thang: 30,
    vh: [["m1", "Văn hoặc Toán"]], ve: [["mt1", "Hình hoạ", 10], ["mt2", "Bố cục màu", 10]],
    tinh: d => d.m1 + d.mt1 + d.mt2, cong: "Văn hoặc Toán + Hình hoạ + Bố cục màu",
    nganh: [["Thiết kế đồ hoạ", 24.05], ["Hội hoạ", 23.58], ["Thiết kế nội thất", 23.01], ["Thiết kế công nghiệp", 22.84], ["Điêu khắc", 22.26], ["Gốm", 22.2]],
    ghi: "Điểm chuẩn 2026 tính bằng học bạ. Từ 2027 trường dùng điểm thi tốt nghiệp nên điểm chuẩn có thể khác nhiều." },
  { id: "HUCE-V", truong: "HUCE", ten: "Xây dựng Hà Nội · Khối V", thang: 30,
    vh: [["toan", "Toán"], ["m2", "Môn 2"]], ve: [["mt1", "Hình hoạ", 10], ["mt2", "Sáng tác", 10]],
    tinh: d => (d.toan * 2 + d.m2 + d.mt1 + d.mt2) / 5 * 3, cong: "(Toán × 2 + Môn 2 + Hình hoạ + Sáng tác) ÷ 5 × 3",
    nganh: [["Kiến trúc", 21.87], ["Quy hoạch", 21.6], ["Kiến trúc nội thất", 20.2], ["Kiến trúc công nghệ", 20], ["Kiến trúc cảnh quan", 19.35]] },
  { id: "HUCE-H", truong: "HUCE", ten: "Xây dựng Hà Nội · Khối H", thang: 30,
    vh: [["m1", "Văn hoặc Toán"]], ve: [["mt1", "Hình hoạ", 10], ["mt2", "Bố cục tạo hình", 10]],
    tinh: d => d.m1 + d.mt1 + d.mt2, cong: "Văn hoặc Toán + Hình hoạ + Bố cục tạo hình",
    nganh: [["Mỹ thuật đô thị", 23.47]] },
  { id: "SIS-H", truong: "SIS", ten: "ĐHQG Hà Nội (SIS) · Khối H", thang: 30, san: 5,
    vh: [["m1", "Văn hoặc Toán"]], ve: [["mt1", "Hình hoạ", 10], ["mt2", "Bố cục trang trí màu", 10]],
    tinh: d => d.m1 + d.mt1 + d.mt2, cong: "Văn hoặc Toán + Hình hoạ + Bố cục trang trí màu",
    nganh: [["Đồ hoạ công nghệ số", 23.3], ["Nội thất bền vững", 22.45], ["Thời trang và sáng tạo", 21.8]] },
  { id: "SIS-NT", truong: "SIS", ten: "ĐHQG Hà Nội (SIS) · Khối H, Nghệ thuật thị giác", thang: 30, san: 5,
    vh: [["m1", "Văn hoặc Toán"]], ve: [["mt1", "Portfolio", 10], ["mt2", "Thực hành và phỏng vấn", 10]],
    tinh: d => d.m1 + d.mt1 + d.mt2, cong: "Văn hoặc Toán + Portfolio + Thực hành và phỏng vấn",
    nganh: [["Nghệ thuật tạo hình đương đại", 20.9], ["Nhiếp ảnh mỹ thuật", 20.9]] },
  { id: "SIS-V", truong: "SIS", ten: "ĐHQG Hà Nội (SIS) · Khối V", thang: 30, san: 5,
    vh: [["toan", "Toán"], ["m2", "Môn 2 (Lý, Văn, Anh, Hoá, Địa…)"]], ve: [["mt1", "Bố cục tạo hình và phỏng vấn", 10]],
    tinh: d => (d.toan * 1.4 + d.m2 * 0.6 + d.mt1 * 2) * 3 / 4, cong: "(Toán × 1,4 + Môn 2 × 0,6 + Năng khiếu × 2) × 3/4",
    nganh: [["Kiến trúc và cảnh quan", 20.01]] },
  { id: "VNUFA", truong: "VNUFA", ten: "Mỹ thuật Việt Nam · Khối H", thang: 40, san: 6.5,
    vh: [["van", "Văn (trung bình 3 năm học bạ)"]], ve: [["mt1", "Hình hoạ", 10], ["mt2", "Bố cục hoặc Trang trí", 10]],
    tinh: d => d.mt1 * 2 + d.mt2 + d.van, cong: "Hình hoạ × 2 + Bố cục + Văn học bạ",
    nganh: [["Đồ hoạ", 32.1], ["Hội hoạ", 30.91], ["Thiết kế đồ hoạ", 29.13]] },
  { id: "NUAE", truong: "NUAE", ten: "Sư phạm Nghệ thuật TW · Khối H", thang: 30,
    vh: [["van", "Văn (học bạ hoặc thi tốt nghiệp)"]], ve: [["mt1", "Hình hoạ", 10], ["mt2", "Vẽ màu", 10]],
    tinh: d => d.van + d.mt1 + d.mt2, cong: "Văn + Hình hoạ + Vẽ màu (năm 2026 không nhân)",
    nganh: [["Hội hoạ", 23.5], ["Sư phạm Mỹ thuật", 23], ["Thiết kế đồ hoạ", 22.5], ["Thiết kế thời trang", 22.25]],
    ghi: "Hệ số đổi gần như mỗi năm (2024 nhân 2 điểm vẽ, 2025 nhân 1,5). Xem lại đề án 2027." },
];
export const cachXet = id => CACH_XET.find(c => c.id === id) || null;
// Trường thi trong hồ sơ ("HAU", "SIS"…) và khối → cách xét gợi ý
export function goiYCachXet(truong, khoi) {
  const ds = CACH_XET.filter(c => c.truong === truong);
  return (ds.find(c => khoi && c.id.endsWith("-" + String(khoi).replace(/^Khối\s*/i, "").trim())) || ds[0] || null)?.id || "";
}

const so = v => { const n = parseFloat(String(v ?? "").replace(",", ".")); return Number.isFinite(n) ? n : null; };
// d: { toan, m2, m1, van, mt1, mt2 } (chuỗi hoặc số). Trả về điểm hiện tại, còn thiếu, điểm vẽ cần đạt.
export function tinhDiemDo(c, d, chuan) {
  if (!c) return null;
  const vh = {}, thieuVh = c.vh.filter(([k]) => so(d[k]) == null).map(([, t]) => t);
  c.vh.forEach(([k]) => { vh[k] = Math.min(10, Math.max(0, so(d[k]) ?? 0)); });
  const ve = c.ve.map(([k, , max]) => ({ k, max, v: so(d[k]) == null ? null : Math.min(max, Math.max(0, so(d[k]))) }));
  const voi = t => c.tinh({ ...vh, ...Object.fromEntries(ve.map(x => [x.k, x.max * t])) });
  const f0 = voi(0), f1 = voi(1), t = (chuan - f0) / (f1 - f0);
  const can = t > 1 ? null : ve.map(x => ({ k: x.k, can: lam2(Math.max(0, t) * x.max), max: x.max }));   // điểm mỗi bài vẽ cần đạt (đều nhau)
  const coVe = ve.every(x => x.v != null), hienTai = coVe ? lam2(c.tinh({ ...vh, ...Object.fromEntries(ve.map(x => [x.k, x.v])) })) : null;
  const duoiSan = c.san ? ve.filter(x => x.v != null && x.v / x.max * 10 < c.san).map(x => c.ve.find(v => v[0] === x.k)[1]) : [];
  const canSan = c.san && can ? can.map(x => ({ ...x, can: lam2(Math.max(x.can, c.san * x.max / 10)) })) : can;
  return { thieuVh, hienTai, chuan, thang: c.thang, conThieu: hienTai == null ? null : lam2(Math.max(0, chuan - hienTai)), du: hienTai != null && hienTai >= chuan && !duoiSan.length,
    can: canSan, khongDu: t > 1, duoiSan,
    themMoiBai: hienTai == null || hienTai >= chuan ? 0 : lam2((chuan - hienTai) / (f1 - f0) * Math.max(...c.ve.map(v => v[2]))) };
}
// Một câu kết luận dễ đọc
export function loiKet(c, r, nganh) {
  if (!r) return "";
  const ten = k => (c.ve.find(v => v[0] === k) || [, k])[1];
  if (r.khongDu) return `Với điểm văn hoá này, vẽ tối đa cũng chưa đủ ${r.chuan.toLocaleString("vi-VN")} điểm của ngành ${nganh}. Em cần nâng điểm văn hoá.`;
  const canTxt = r.can.map(x => `${ten(x.k)} ${x.can.toLocaleString("vi-VN")}/${x.max}`).join(", ");
  if (r.hienTai == null) return `Để đỗ ${nganh} (${r.chuan.toLocaleString("vi-VN")} điểm năm 2026), mỗi bài vẽ cần khoảng: ${canTxt}.`;
  if (r.duoiSan.length) return `Tổng ${r.hienTai.toLocaleString("vi-VN")} điểm nhưng ${r.duoiSan.join(", ")} chưa qua điểm sàn. Cần đạt: ${canTxt}.`;
  if (r.du) return `Tổng ${r.hienTai.toLocaleString("vi-VN")} điểm, đã bằng hoặc hơn điểm chuẩn ${nganh} năm 2026 (${r.chuan.toLocaleString("vi-VN")}). Giữ phong độ và luyện thêm để có khoảng an toàn.`;
  return `Tổng ${r.hienTai.toLocaleString("vi-VN")}/${r.thang}, còn thiếu ${r.conThieu.toLocaleString("vi-VN")} điểm so với ${nganh} (${r.chuan.toLocaleString("vi-VN")}). Mỗi bài vẽ cần thêm khoảng ${r.themMoiBai.toLocaleString("vi-VN")} điểm, tức đạt: ${canTxt}.`;
}

/* ---------- Khung tính điểm trên trang ---------- */
const esc = s => String(s ?? "").replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
const vn = x => Number(x).toLocaleString("vi-VN");
// o: { lay() → dữ liệu đã lưu {cach, nganh, ...điểm}, luu(d), goiY() → {truong, khoi} của hồ sơ }
export function taoTinhDiem(box, o) {
  let d = { ...(o.lay() || {}) };
  if (!cachXet(d.cach)) { const g = o.goiY ? o.goiY() : {}; d.cach = goiYCachXet(g.truong, g.khoi) || CACH_XET[0].id; }
  function ve() {
    const c = cachXet(d.cach); if (!c.nganh.some(n => n[0] === d.nganh)) d.nganh = c.nganh[0][0];
    const chuan = c.nganh.find(n => n[0] === d.nganh)[1], o_ = (k, ten, max) => `<label><span>${esc(ten)} <small class="muted">(thang ${max})</small></span><input data-dd="${k}" inputmode="decimal" maxlength="5" placeholder="VD: ${max === 5 ? "3,5" : "7,5"}" value="${esc(d[k] ?? "")}"></label>`;
    box.innerHTML = `<div class="card dd-tinh"><h3>Em cần bao nhiêu điểm để đỗ?</h3>
      <p class="muted">Chọn trường, ngành và nhập điểm. Điểm vẽ nhập điểm thi thử gần nhất hoặc điểm em tự ước. Để trống điểm vẽ thì web tính em cần bao nhiêu.</p>
      <div class="fgrid"><label>Trường và khối<select data-dd="cach">${CACH_XET.map(x => `<option value="${x.id}"${x.id === c.id ? " selected" : ""}>${esc(x.ten)}</option>`).join("")}</select></label>
        <label>Ngành<select data-dd="nganh">${c.nganh.map(([t, s]) => `<option value="${esc(t)}"${t === d.nganh ? " selected" : ""}>${esc(t)} · ${vn(s)}</option>`).join("")}</select></label></div>
      <p class="dd-nhom">Điểm văn hoá dự kiến</p><div class="fgrid">${c.vh.map(([k, t]) => o_(k, t, 10)).join("")}</div>
      <p class="dd-nhom">Điểm vẽ (thi thử hoặc tự ước)</p><div class="fgrid">${c.ve.map(([k, t, m]) => o_(k, t, m)).join("")}</div>
      <div class="dd-kq" role="status" aria-live="polite"></div>
      <p class="muted dd-cong">Công thức: ${esc(c.cong)} (thang ${c.thang}). Điểm chuẩn ${esc(d.nganh)} năm 2026: <b>${vn(chuan)}</b>.${c.san ? ` Mỗi bài vẽ phải từ ${vn(c.san)}/10.` : ""}${c.ghi ? " " + esc(c.ghi) : ""} Chưa tính điểm ưu tiên, điểm cộng.</p></div>`;
    ketQua();
    box.querySelectorAll("[data-dd]").forEach(el => {
      const k = el.dataset.dd;
      if (el.tagName === "SELECT") el.onchange = () => { d[k] = el.value; if (k === "cach") d.nganh = ""; o.luu(d); ve(); box.querySelector(`[data-dd="${k}"]`)?.focus(); };
      else el.oninput = () => { d[k] = el.value.replace(/[^\d.,]/g, ""); if (el.value !== d[k]) el.value = d[k]; o.luu(d); ketQua(); };
    });
  }
  function ketQua() {
    const c = cachXet(d.cach), chuan = c.nganh.find(n => n[0] === d.nganh)[1], kq = box.querySelector(".dd-kq");
    const r = tinhDiemDo(c, d, chuan);
    if (r.thieuVh.length) { kq.innerHTML = `<p class="muted">Nhập ${esc(r.thieuVh.join(", ").toLowerCase())} để tính.</p>`; return; }
    kq.innerHTML = `${r.hienTai != null ? `<div class="dd-so"><b class="num">${vn(r.hienTai)}</b><span>/${r.thang} điểm</span><span class="chip ${r.du ? "ok" : "warn"}">${r.du ? "Đủ điểm chuẩn 2026" : `Còn thiếu ${vn(r.conThieu)}`}</span></div>` : ""}
      <p>${esc(loiKet(c, r, d.nganh))}</p>`;
  }
  ve();
  return { ve(moi) { if (moi) d = { ...d, ...moi }; ve(); } };
}
