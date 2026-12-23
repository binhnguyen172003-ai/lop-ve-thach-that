// TÍNH ĐIỂM ĐỖ: chọn trường, ngành; nhập điểm văn hoá và điểm vẽ (ước lượng hoặc thi thử) → tổng điểm và còn thiếu bao nhiêu.
// Công thức theo thông tin tuyển sinh 2026 của từng trường, điểm chuẩn 2026. Chưa tính điểm ưu tiên, điểm cộng.
// Sửa số khi trường đổi đề án: chỉ đổi trong CACH_XET.
const lam2 = x => Math.round(x * 100) / 100;

// khoi: tên nút chọn; th: mã tổ hợp; vh: môn văn hoá [mã, tên, loại lời khuyên]; ve: bài vẽ [mã, tên, điểm tối đa, loại lời khuyên];
// tinh(d) → điểm xét tuyển; san: điểm tối thiểu mỗi bài vẽ (thang 10); nganh: [tên, điểm chuẩn 2026, ghi chú]
export const CACH_XET = [
  { id: "HAU-V", khoi: "Khối V", th: "V00, V01, V02", truong: "HAU", ten: "Kiến trúc Hà Nội · Khối V", thang: 40,
    vh: [["toan", "Toán", "toan"], ["m2", "Lý, Văn hoặc Anh", "m2"]], ve: [["mt1", "Vẽ MT1 (tượng)", 5, "hinh"], ["mt2", "Vẽ MT2 (bố cục tạo hình)", 5, "tao"]],
    tinh: d => (d.mt1 + d.mt2) * 2 + d.toan * 1.4 + d.m2 * 0.6, cong: "(MT1 + MT2) × 2 + Toán × 1,4 + Môn 2 × 0,6",
    nganh: [["Kiến trúc", 28.27], ["Quy hoạch, Cảnh quan, Thiết kế đô thị", 25.92]] },
  { id: "HAU-H", khoi: "Khối H", th: "H00, H02", truong: "HAU", ten: "Kiến trúc Hà Nội · Khối H", thang: 30,
    vh: [["m1", "Văn hoặc Toán", "vantoan"]], ve: [["mt1", "Hình hoạ", 10, "hinh"], ["mt2", "Bố cục trang trí màu", 10, "mau"]],
    tinh: d => d.m1 + d.mt1 + d.mt2, cong: "Văn hoặc Toán + Hình hoạ + Bố cục màu",
    nganh: [["Nghệ thuật số", 24], ["Thiết kế đồ hoạ", 23.47], ["Thiết kế nội thất", 22.75, "2027 dự kiến chuyển sang Khối V"], ["Điêu khắc, Mỹ thuật đô thị", 22.5], ["Thiết kế thời trang", 22.5]] },
  { id: "MTCN", khoi: "Khối H", th: "H00, H07", truong: "MTCN", ten: "Mỹ thuật Công nghiệp · Khối H", thang: 30,
    vh: [["m1", "Văn hoặc Toán", "vantoan"]], ve: [["mt1", "Hình hoạ", 10, "hinh"], ["mt2", "Bố cục màu", 10, "mau"]],
    tinh: d => d.m1 + d.mt1 + d.mt2, cong: "Văn hoặc Toán + Hình hoạ + Bố cục màu",
    nganh: [["Thiết kế đồ hoạ", 24.05], ["Hội hoạ", 23.58], ["Thiết kế nội thất", 23.01, "2027 chỉ xét Toán (H07)"], ["Thiết kế công nghiệp", 22.84], ["Điêu khắc", 22.26], ["Gốm", 22.2]],
    ghi: "Điểm chuẩn 2026 tính bằng học bạ. Từ 2027 trường dùng điểm thi tốt nghiệp nên điểm chuẩn có thể khác nhiều." },
  { id: "HUCE-V", khoi: "Khối V", th: "V00, V02 (Quy hoạch thêm V01)", truong: "HUCE", ten: "Xây dựng Hà Nội · Khối V", thang: 30,
    vh: [["toan", "Toán", "toan"], ["m2", "Lý hoặc Anh", "m2"]], ve: [["mt1", "Hình hoạ", 10, "hinh"], ["mt2", "Sáng tác", 10, "tao"]],
    tinh: d => (d.toan * 2 + d.m2 + d.mt1 + d.mt2) / 5 * 3, cong: "(Toán × 2 + Môn 2 + Hình hoạ + Sáng tác) ÷ 5 × 3",
    nganh: [["Kiến trúc", 21.87], ["Quy hoạch", 21.6], ["Kiến trúc nội thất", 20.2], ["Kiến trúc công nghệ", 20], ["Kiến trúc cảnh quan", 19.35]] },
  { id: "HUCE-H", khoi: "Khối H", th: "H00, H07", truong: "HUCE", ten: "Xây dựng Hà Nội · Khối H", thang: 30,
    vh: [["m1", "Văn hoặc Toán", "vantoan"]], ve: [["mt1", "Hình hoạ", 10, "hinh"], ["mt2", "Bố cục tạo hình", 10, "tao"]],
    tinh: d => d.m1 + d.mt1 + d.mt2, cong: "Văn hoặc Toán + Hình hoạ + Bố cục tạo hình",
    nganh: [["Nghệ thuật và thiết kế", 24.1, "Đồ hoạ, công nghiệp, thời trang"], ["Mỹ thuật đô thị", 23.47]] },
  { id: "SIS-H", khoi: "Khối H", th: "H00, H02", truong: "SIS", ten: "ĐHQG Hà Nội (SIS) · Khối H", thang: 30, san: 5,
    vh: [["m1", "Văn hoặc Toán", "vantoan"]], ve: [["mt1", "Hình hoạ", 10, "hinh"], ["mt2", "Bố cục trang trí màu", 10, "mau"]],
    tinh: d => d.m1 + d.mt1 + d.mt2, cong: "Văn hoặc Toán + Hình hoạ + Bố cục trang trí màu",
    nganh: [["Đồ hoạ công nghệ số", 23.3], ["Nội thất bền vững", 22.45], ["Thời trang và sáng tạo", 21.8]] },
  { id: "SIS-NT", khoi: "Nghệ thuật thị giác", th: "H00, H02", truong: "SIS", ten: "ĐHQG Hà Nội (SIS) · Khối H, Nghệ thuật thị giác", thang: 30, san: 5,
    vh: [["m1", "Văn hoặc Toán", "vantoan"]], ve: [["mt1", "Portfolio", 10, "pf"], ["mt2", "Thực hành và phỏng vấn", 10, "pv"]],
    tinh: d => d.m1 + d.mt1 + d.mt2, cong: "Văn hoặc Toán + Portfolio + Thực hành và phỏng vấn",
    nganh: [["Nghệ thuật tạo hình đương đại", 20.9], ["Nhiếp ảnh mỹ thuật", 20.9]] },
  { id: "SIS-V", khoi: "Khối V", th: "V00, V01, V02 và tổ hợp khác", truong: "SIS", ten: "ĐHQG Hà Nội (SIS) · Khối V", thang: 30, san: 5,
    vh: [["toan", "Toán", "toan"], ["m2", "Môn thứ hai", "m2"]], ve: [["mt1", "Bố cục tạo hình và phỏng vấn", 10, "tao"]],
    tinh: d => (d.toan * 1.4 + d.m2 * 0.6 + d.mt1 * 2) * 3 / 4, cong: "(Toán × 1,4 + Môn 2 × 0,6 + Năng khiếu × 2) × 3/4",
    nganh: [["Kiến trúc và cảnh quan", 20.01]] },
  { id: "VNUFA", khoi: "Khối H", th: "H00", truong: "VNUFA", ten: "Mỹ thuật Việt Nam · Khối H", thang: 40, san: 6.5,
    vh: [["van", "Văn (học bạ 3 năm)", "van"]], ve: [["mt1", "Hình hoạ", 10, "hinh"], ["mt2", "Bố cục hoặc Trang trí", 10, "mau"]],
    tinh: d => d.mt1 * 2 + d.mt2 + d.van, cong: "Hình hoạ × 2 + Bố cục + Văn học bạ",
    nganh: [["Đồ hoạ", 32.1], ["Hội hoạ", 30.91], ["Thiết kế đồ hoạ", 29.13]] },
  { id: "NUAE", khoi: "Khối H", th: "H00", truong: "NUAE", ten: "Sư phạm Nghệ thuật TW · Khối H", thang: 30,
    vh: [["van", "Văn", "van"]], ve: [["mt1", "Hình hoạ", 10, "hinh"], ["mt2", "Vẽ màu", 10, "mau"]],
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
/* ---------- Thông tin từng trường (chỉ hiện trường đang chọn) ---------- */
export const TRUONG_THI = {
  HAU: { ten: "Kiến trúc Hà Nội", mau: "#1f5fbf", y: ["Văn hoá lấy điểm thi tốt nghiệp.", "2027: bài Hình hoạ khối H làm 210 phút."], nguon: "https://giaoduc.net.vn/diem-trung-tuyen-nhom-nganh-va-cac-nganhchuyen-nganh-xet-tuyen-doc-lap-cua-truong-dh-kien-truc-hn-post262012.gd" },
  MTCN: { ten: "Mỹ thuật Công nghiệp", mau: "#d6332a", y: ["Từ 2027 bỏ học bạ: Văn hoặc Toán lấy điểm thi tốt nghiệp.", "Điểm chuẩn 2026 tính bằng học bạ nên 2027 có thể khác nhiều."], nguon: "https://mtud.edu.vn/thong-bao-ve-du-kien-thay-doi-trong-tuyen-sinh-dai-hoc-2027/" },
  HUCE: { ten: "Xây dựng Hà Nội", mau: "#2a9d6f", y: ["Văn hoá lấy điểm thi tốt nghiệp.", "2027: thi vẽ 2 đợt, lấy đợt cao hơn.", "Khối H dùng được điểm vẽ của Kiến trúc Hà Nội, Mỹ thuật Công nghiệp, Mỹ thuật Việt Nam."], nguon: "https://tuyensinh.huce.edu.vn/huong-dan-thi-mon-nang-khieu-ky-tuyen-sinh-dai-hoc-nam-2027-6" },
  SIS: { ten: "ĐH Quốc gia (SIS)", mau: "#e08a1e", y: ["Văn hoá lấy điểm thi tốt nghiệp.", "Thi vẽ tối đa 2 đợt, mỗi bài lấy điểm cao nhất.", "Xét bằng điểm HSA thì tính: (HSA quy đổi + 2 bài vẽ) × 3/5."], nguon: "https://vnu.edu.vn/diem-chuan-diem-trung-tuyen-dai-hoc-chinh-quy-nam-2026-post40358.html" },
  VNUFA: { ten: "Mỹ thuật Việt Nam", mau: "#6b7280", y: ["Văn là trung bình 3 năm THPT, từ 5,0 trở lên (Sư phạm Mỹ thuật từ 6,5).", "Hội hoạ, Đồ hoạ: hình hoạ người toàn thân + bố cục tranh màu. Thiết kế đồ hoạ: người bán thân + trang trí. Điêu khắc: tượng tròn + phù điêu.", "Thi 1 đợt, giữa tháng 6."], nguon: "https://diemthi.tuyensinh247.com/de-an-tuyen-sinh/dai-hoc-my-thuat-viet-nam-MTH.html" },
  NUAE: { ten: "Sư phạm Nghệ thuật TW", mau: "#8a3fb5", y: ["Hình hoạ: tượng chân dung, chì, 240 phút. Vẽ màu: trang trí hình cơ bản, 240 phút.", "Văn lấy học bạ 3 năm hoặc điểm thi tốt nghiệp, từ 5,0 (Sư phạm Mỹ thuật từ 6,5).", "Hệ số đổi gần như mỗi năm: 2024 nhân 2, 2025 nhân 1,5, 2026 không nhân."], nguon: "https://giaoducthoidai.vn/truong-dh-su-pham-nghe-thuat-trung-uong-tuyen-hon-2000-sinh-vien-post771595.html" },
};
const tenKhoi = c => c.khoi === "Nghệ thuật thị giác" ? "Khối H · thị giác" : c.khoi;

/* ---------- Nên nâng môn nào ---------- */
export const MOC_KHA = 7;   // môn yếu thì kéo lên ít nhất mức này
const len1 = x => Math.ceil(x * 10 - 1e-6) / 10;
// Mọi môn quy về thang 10. Trả về: tb (trung bình hiện tại đã tính hệ số), tbCan (trung bình để đỗ),
// mon: [{ k, ten, max, loai, co, can, them, loi }] (môn yếu nhất trước), can: mức cần cho môn còn trống, neuNang: tổng điểm nếu nâng đủ
export function keHoach(c, d, chuan) {
  const mon = [...c.vh.map(([k, ten, loai]) => ({ k, ten, loai, max: 10 })), ...c.ve.map(([k, ten, max, loai]) => ({ k, ten, loai, max, laVe: true }))]
    .map(m => { const v = so(d[m.k]); return { ...m, co: v == null ? null : Math.min(m.max, Math.max(0, v)) / m.max * 10 }; });
  const tong = f => c.tinh(Object.fromEntries(mon.map(m => [m.k, f(m) / 10 * m.max])));
  const muc = f => { let a = 0, b = 10; if (tong(m => f(m, 10)) < chuan - 1e-9) return null; for (let i = 0; i < 40; i++) { const t = (a + b) / 2; if (tong(m => f(m, t)) >= chuan) b = t; else a = t; } return b; };
  const heSo = m => (tong(x => x === m ? 1 : 0)), trong = mon.filter(m => m.co == null), tbCan = chuan / c.thang * 10;
  mon.forEach(m => { m.heSo = heSo(m); });
  if (trong.length) {   // còn môn chưa có điểm: các môn đó cần bao nhiêu (đều nhau)
    const can = muc((m, t) => m.co == null ? Math.max(t, m.laVe && c.san || 0) : m.co);
    return { du: false, tb: null, tbCan, trong, can: can == null ? null : Math.max(can, ...trong.map(m => m.laVe && c.san || 0)), mon, hienTai: null };
  }
  const hienTai = lam2(tong(m => m.co)), duoiSan = mon.filter(m => m.laVe && c.san && m.co < c.san), du = hienTai >= chuan && !duoiSan.length;
  // Kéo môn thấp lên trước cho tới khi đủ điểm; môn nào phải kéo thì kéo ít nhất tới mức khá
  const L = hienTai >= chuan ? 0 : muc((m, t) => Math.max(m.co, t));
  const nang = mon.map(m => { let can = m.co < L ? len1(Math.max(L, MOC_KHA)) : m.co; if (m.laVe && c.san) can = Math.max(can, c.san); if (du && m.co < MOC_KHA) can = MOC_KHA; return { ...m, can, them: lam2(can - m.co) }; })
    .filter(m => m.them > 0).sort((a, b) => a.co - b.co || b.heSo - a.heSo);
  // Làm tròn lên có thể thừa: môn chỉ cần thêm 0,1–0,2 mà bỏ đi vẫn đủ điểm thì khỏi nhắc
  const voi = ds => lam2(tong(m => (ds.find(x => x.k === m.k) || m).can ?? m.co));
  nang.filter(m => m.them <= .2 && !(m.laVe && c.san && m.co < c.san)).forEach(m => { const bot = nang.filter(x => x !== m); if (bot.length && voi(bot) >= chuan) nang.splice(nang.indexOf(m), 1); });
  return { du, hienTai, tb: hienTai / c.thang * 10, tbCan, con: lam2(Math.max(0, chuan - hienTai)), duThem: lam2(Math.max(0, hienTai - chuan)), mon, nang, duoiSan, trong: [], neuNang: voi(nang) };
}
// Lời khuyên theo môn và theo mức đang có (dưới 5, 5 đến dưới 7, từ 7), đúng thứ tự chữa bài của lớp: hình → tỉ lệ → khối → chi tiết
const LOI = {
  hinh: ["Dựng hình trước, chưa cần đánh bóng. Đo tỉ lệ bằng que đo, dọi trục, sai là sửa ngay.", "Hình đã ổn thì chia rõ ba mảng sáng, vừa, tối và giữ ranh giới sáng tối. Chưa vội đi chi tiết.", "Vẽ trọn bài đúng giờ thi. Chú ý phần gần đậm rõ, phần xa nhẹ dần."],
  mau: ["Làm 3 phác thảo đen trắng nhỏ, thấy rõ mảng chính, mảng phụ rồi mới lên màu.", "Chốt một gam, khoảng 4 đến 5 màu. Chụp bài đổi sang đen trắng: mảng chính phải tách khỏi nền.", "Tập đề lạ và đi màu phẳng, sạch. Để dư 15 phút cuối chỉnh viền."],
  tao: ["Ôn khối cơ bản và phối cảnh. Mỗi bài chỉ ghép 3 đến 5 khối to nhỏ khác nhau.", "Đọc kỹ đề, làm rõ khối chính, khối phụ. Bóng đổ cùng một hướng sáng.", "Phác 2 đến 3 phương án rồi mới vẽ sạch. Giữ nét và mảng gọn."],
  pf: ["Chọn ít bài nhưng đều tay, bỏ bài yếu nhất.", "Sắp bài theo một chủ đề, mỗi bài ghi một câu về ý tưởng.", "Nhờ anh chị xem lại thứ tự bài và ảnh chụp."],
  pv: ["Tập nói về bài của mình trong 2 phút: vẽ gì, vì sao, sẽ sửa gì.", "Luyện thực hành có bấm giờ, nói kèm lý do chọn bố cục.", "Tập trả lời câu hỏi lạ cùng anh chị."],
  toan: ["Lấy chắc câu dễ và trung bình trước, chưa đụng câu khó.", "Mỗi tuần làm một đề có bấm giờ, ghi lại dạng hay sai.", "Giữ nhịp một đề mỗi tuần, xem lại câu sai vì vội."],
  van: ["Đọc hiểu là phần dễ lấy điểm nhất, luyện phần này trước.", "Tập viết đoạn nghị luận xã hội đúng thời gian, đủ ý.", "Giữ đều, luyện thêm mở bài và dẫn chứng."],
  vantoan: ["Chọn môn em chắc hơn rồi dồn vào một môn.", "Mỗi tuần làm một đề của môn đã chọn, có bấm giờ.", "Giữ đều, xem lại lỗi sai vì vội."],
  m2: ["Chọn môn em cao điểm nhất để xét.", "Mỗi tuần làm một đề có bấm giờ.", "Giữ đều, dồn thêm giờ cho bài vẽ."],
};
export const loiKhuyen = m => (LOI[m.loai] || LOI.m2)[m.co == null || m.co < 5 ? 0 : m.co < MOC_KHA ? 1 : 2];
// Cùng mức điểm này ở trường khác cùng khối: ước theo thang 10 của từng bài
export function truongKhac(c, d) {
  const la = x => x.id === "SIS-NT" ? "" : x.vh.length > 1 ? "V" : "H", kh = keHoach(c, d, 1); if (kh.trong.length || !la(c)) return [];
  const ve = kh.mon.filter(m => m.laVe).map(m => m.co), vh = kh.mon.filter(m => !m.laVe).map(m => m.co), tb = ve.reduce((a, b) => a + b, 0) / ve.length;
  return CACH_XET.filter(x => x !== c && la(x) === la(c)).flatMap(x => { const v = x.ve.map((_, i) => x.ve.length === ve.length ? ve[i] : tb);
    if (x.san && v.some(y => y < x.san)) return [];
    const diem = lam2(x.tinh({ ...Object.fromEntries(x.vh.map(([k], i) => [k, vh[i] ?? vh[0]])), ...Object.fromEntries(x.ve.map(([k, , max], i) => [k, v[i] / 10 * max])) }));
    return x.nganh.map(([ten, chuan]) => ({ truong: x.truong, ten, chuan, diem, thang: x.thang, lech: lam2((diem - chuan) / x.thang * 30) })); })
    .filter(x => x.lech >= 0).sort((a, b) => a.lech - b.lech);
}
// Một dòng cho Tổng quan
export function tomTatMucTieu(d) {
  const c = cachXet(d && d.cach), n = c && c.nganh.find(x => x[0] === d.nganh); if (!n) return null;
  const r = keHoach(c, d, n[1]), yeu = (r.nang || [])[0];
  return { nganh: n[0], truong: TRUONG_THI[c.truong].ten, chuan: n[1], thang: c.thang, du: r.du, hienTai: r.hienTai, con: r.con, duThem: r.duThem, tbCan: r.tbCan, yeu: yeu ? { ten: yeu.ten, can: vn1(yeu.can / 10 * yeu.max), max: yeu.max } : null };
}

/* ---------- Khung tính điểm trên trang ---------- */
const esc = s => String(s ?? "").replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
const vn = x => Number(x).toLocaleString("vi-VN"), vn1 = x => Number(x).toLocaleString("vi-VN", { maximumFractionDigits: 1 }), vn2 = x => Number(x).toLocaleString("vi-VN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
// o: { lay() → dữ liệu đã lưu {cach, nganh, ...điểm}, luu(d), goiY() → {truong, khoi} của hồ sơ, diemCham() → {hinh, mau, tao} điểm anh chị chấm gần đây (thang 10), moMon(loai) → {ten, mo()} }
export function taoTinhDiem(box, o) {
  let d = { ...(o.lay() || {}) };
  if (!cachXet(d.cach)) { const g = o.goiY ? o.goiY() : {}; d.cach = goiYCachXet(g.truong, g.khoi) || CACH_XET[0].id; }
  const diem1 = (m, x) => vn1(x / 10 * m.max) + (m.max === 10 ? "" : "/" + m.max);
  function ve() {
    const c = cachXet(d.cach), t = TRUONG_THI[c.truong], cach = CACH_XET.filter(x => x.truong === c.truong); if (!c.nganh.some(n => n[0] === d.nganh)) d.nganh = c.nganh[0][0];
    const cham = o.diemCham ? o.diemCham() || {} : {}, dong = [...c.vh.map(([k, ten, loai]) => [k, ten, 10, loai]), ...c.ve];
    box.innerHTML = `<div class="dt-cot"><div>
      <section class="dt-b"><h3><i>1</i>Em thi trường nào?</h3>
        <div class="dt-tr" role="group" aria-label="Chọn trường">${Object.entries(TRUONG_THI).map(([ma, x]) => `<button type="button" data-dt-truong="${ma}" aria-pressed="${ma === c.truong}" style="--c:${x.mau}"><i class="tr">${ma}</i><span>${esc(x.ten)}</span></button>`).join("")}</div>
        ${cach.length > 1 ? `<div class="dt-kh" role="group" aria-label="Chọn khối">${cach.map(x => `<button type="button" class="tab" data-dt-cach="${x.id}" aria-pressed="${x === c}">${esc(tenKhoi(x))}</button>`).join("")}</div>` : ""}
        <p class="dt-ct"><span>Tổ hợp ${esc(c.th)}</span><b>${esc(c.cong)}</b><small>Thang ${c.thang}${c.san ? ` · mỗi bài vẽ từ ${vn(c.san)}/10 trở lên` : ""}</small></p>
        <details class="dt-luuy"><summary>Lưu ý khi thi ${esc(t.ten)}</summary><ul>${t.y.map(x => `<li>${esc(x)}</li>`).join("")}</ul><a class="dt-nguon" href="${t.nguon}" target="_blank" rel="noopener">Xem thông báo gốc ↗</a></details></section>
      <section class="dt-b"><h3><i>2</i>Ngành em muốn vào</h3>
        <div class="dt-ng" role="group" aria-label="Chọn ngành"><p class="dt-ng-h" aria-hidden="true"><span>Ngành</span><span>Điểm chuẩn 2026</span><span>Trung bình mỗi môn</span></p>
        ${c.nganh.map(([ten, s, ghi]) => `<button type="button" data-dt-nganh="${esc(ten)}" aria-pressed="${ten === d.nganh}"><span><b>${esc(ten)}</b>${ghi ? `<small>${esc(ghi)}</small>` : ""}<em data-dt-so="${esc(ten)}"></em></span><b class="num">${vn2(s)}</b><span class="num">${vn1(len1(s / c.thang * 10))}</span></button>`).join("")}</div></section></div><div>
      <section class="dt-b"><h3><i>3</i>Điểm của em</h3><p class="muted">Nhập điểm thi thử gần nhất hoặc điểm em tự ước. Môn nào chưa có thì để trống.</p>
        <div class="dt-nhap">${dong.map(([k, ten, max, loai]) => { const g = cham[loai]; return `<label><span>${esc(ten)}${g ? `<button type="button" class="linkish" data-dt-dung="${k}" data-v="${vn1(g / 10 * max)}">Điểm anh chị chấm: ${vn1(g / 10 * max)} · dùng</button>` : ""}</span><span class="dt-o"><input data-dd="${k}" inputmode="decimal" maxlength="5" autocomplete="off" placeholder="–" value="${esc(d[k] ?? "")}"><small>/${max}</small></span></label>`; }).join("")}</div></section>
      <section class="dt-b dt-kq" role="status" aria-live="polite"></section></div></div>`;
    ketQua();
    box.querySelectorAll("[data-dt-truong]").forEach(b => b.onclick = () => { if (b.dataset.dtTruong === c.truong) return; d.cach = goiYCachXet(b.dataset.dtTruong, c.khoi); doi(`[data-dt-truong="${b.dataset.dtTruong}"]`); });
    box.querySelectorAll("[data-dt-cach]").forEach(b => b.onclick = () => { d.cach = b.dataset.dtCach; doi(`[data-dt-cach="${d.cach}"]`); });
    box.querySelectorAll("[data-dt-nganh]").forEach(b => b.onclick = () => { d.nganh = b.dataset.dtNganh; o.luu(d); box.querySelectorAll("[data-dt-nganh]").forEach(x => x.setAttribute("aria-pressed", x === b)); ketQua(); });
    box.querySelectorAll("[data-dd]").forEach(el => el.oninput = () => { const k = el.dataset.dd; d[k] = el.value.replace(/[^\d.,]/g, ""); if (el.value !== d[k]) el.value = d[k]; o.luu(d); ketQua(); });
    box.querySelectorAll("[data-dt-dung]").forEach(b => b.onclick = e => { e.preventDefault(); const i = box.querySelector(`[data-dd="${b.dataset.dtDung}"]`); i.value = b.dataset.v; i.oninput(); });
  }
  // Đổi trường: điểm bài vẽ quy theo thang mới (4/5 thành 8/10)
  function doi(chon) {
    const cu = box.dataset.cach && cachXet(box.dataset.cach), c = cachXet(d.cach);
    if (cu) c.ve.forEach(([k, , max]) => { const x = cu.ve.find(v => v[0] === k), v = so(d[k]); if (x && v != null && x[2] !== max) d[k] = String(lam2(v / x[2] * max)).replace(".", ","); });
    d.nganh = ""; ve(); o.luu(d); box.querySelector(chon)?.focus({ preventScroll: true });
  }
  function ketQua() {
    const c = cachXet(d.cach), chuan = c.nganh.find(n => n[0] === d.nganh)[1], r = keHoach(c, d, chuan), kq = box.querySelector(".dt-kq"); box.dataset.cach = c.id;
    c.nganh.forEach(([ten, s]) => { const e = box.querySelector(`[data-dt-so="${CSS.escape(ten)}"]`), x = r.trong.length ? null : keHoach(c, d, s); e.textContent = !x ? "" : x.du ? "Đủ điểm" : x.con ? `Thiếu ${vn2(x.con)}` : "Chưa qua điểm sàn"; e.className = x ? x.du ? "du" : "thieu" : ""; });
    const dau = `<h3><i>4</i>Em cần thêm gì để đỗ?</h3>`;
    if (r.trong.length) {
      const het = r.trong.length === r.mon.length;
      kq.innerHTML = dau + (r.can == null ? `<p>Với điểm đã nhập, các môn còn lại đạt tối đa cũng chưa đủ ${vn2(chuan)} điểm của ngành ${esc(d.nganh)}. Em cần nâng môn đã nhập hoặc chọn ngành khác.</p>`
        : `<p>${het ? `Để đỗ <b>${esc(d.nganh)}</b>, mỗi môn cần trung bình <b class="dt-to num">${vn1(len1(r.tbCan))}</b>/10.` : `Để đỗ <b>${esc(d.nganh)}</b> (${vn2(chuan)}), các môn còn lại cần:`}</p>
        <ul class="dt-can">${r.trong.map(m => `<li><span>${esc(m.ten)}</span><b class="num">${diem1(m, len1(r.can))}</b></li>`).join("")}</ul><p class="muted">Nhập đủ điểm để web chỉ ra môn nên nâng trước.</p>`);
      return;
    }
    const pt = x => Math.max(0, Math.min(100, x / c.thang * 100)), khac = truongKhac(c, d);
    kq.innerHTML = dau + `<div class="dt-tong ${r.du ? "du" : "thieu"}"><p><span>Tổng điểm của em</span><b class="num">${vn2(r.hienTai)}</b><small>/${c.thang}</small></p><p><span>${r.du ? "Dư" : r.con ? "Còn thiếu" : "Chưa qua sàn"}</span><b class="num">${r.du ? "+" + vn2(r.duThem) : r.con ? vn2(r.con) : esc(r.duoiSan.map(m => m.ten).join(", "))}</b></p></div>
      <div class="dt-thanh" role="img" aria-label="Em ${vn2(r.hienTai)}, điểm chuẩn ${vn2(chuan)}"><i style="width:${pt(r.hienTai)}%"></i><u style="left:${pt(chuan)}%"></u></div>
      <p class="dt-tb">Trung bình mỗi môn: em <b class="num">${vn1(r.tb)}</b>, cần <b class="num">${vn1(len1(r.tbCan))}</b> để đỗ ${esc(d.nganh)}.</p>
      ${r.nang.length ? `<h4>${r.du ? "Đủ điểm rồi, nâng thêm cho chắc" : "Nên nâng theo thứ tự này"}</h4><ol class="dt-nang">${r.nang.map(m => { const g = m.laVe && o.moMon ? o.moMon(m.loai, m.co) : null;
        return `<li><p><b>${esc(m.ten)}</b><span class="num">${diem1(m, m.co)} → <b>${diem1(m, m.can)}</b></span></p><p class="dt-khuyen">${m.co < MOC_KHA ? `<b>Đang dưới ${MOC_KHA}.</b> ` : ""}${esc(loiKhuyen(m))}</p>${g ? `<button type="button" class="linkish" data-dt-mon="${m.k}">Mở giáo trình ${esc(g.ten)} →</button>` : ""}</li>`; }).join("")}</ol>
        ${r.du ? "" : `<p class="dt-neu">Nâng đủ như trên em được <b class="num">${vn2(r.neuNang)}</b>, ${r.neuNang - chuan >= .5 ? "đỗ và có dư" : "vừa đủ đỗ"}.</p>`}` : `<p class="dt-neu">Các môn đều từ ${MOC_KHA} trở lên. Giữ đều tay, luyện đề có bấm giờ.</p>`}
      ${khac.length ? `<details class="dt-luuy"><summary>Điểm này đủ vào ${khac.length} ngành ở trường khác</summary><ul class="dt-khac">${khac.slice(0, 8).map(x => `<li><i class="tr" style="--c:${TRUONG_THI[x.truong].mau}">${x.truong}</i><span>${esc(x.ten)}</span><b class="num">${vn2(x.chuan)}${x.thang === 30 ? "" : "/" + x.thang}</b></li>`).join("")}</ul><p class="muted">Tính ước, vì mỗi trường ra đề và chấm riêng.</p></details>` : ""}
      <p class="dt-tiep"><a class="btn small" href="#lich-thi">Xem ngày thi</a><a class="btn small" href="#lo-trinh">Xem lộ trình học</a></p>
      <p class="muted dt-nho">So với điểm chuẩn 2026. Năm sau có thể cao hơn, nên có dư khoảng 1 điểm. Chưa tính điểm ưu tiên, điểm cộng.</p>`;
    kq.querySelectorAll("[data-dt-mon]").forEach(b => b.onclick = () => { const m = r.nang.find(x => x.k === b.dataset.dtMon); o.moMon(m.loai, m.co)?.mo(); });
  }
  ve();
  return { khoi(k) { const c = cachXet(d.cach); if (c.khoi === "Khối " + k) return; d.cach = (CACH_XET.find(x => x.truong === c.truong && x.khoi === "Khối " + k) || CACH_XET.find(x => x.khoi === "Khối " + k)).id; doi("[data-dt-truong]"); },
    ve(moi) { if (moi) d = { ...d, ...moi }; if (!box.contains(document.activeElement) || !document.activeElement.matches("input")) ve(); } };
}
