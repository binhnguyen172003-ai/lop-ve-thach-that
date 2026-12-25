// TÍNH ĐIỂM ĐỖ: chọn trường, ngành; nhập điểm văn hoá và điểm vẽ (ước lượng hoặc thi thử) → tổng điểm và còn thiếu bao nhiêu.
// Công thức theo thông tin tuyển sinh 2026 của từng trường, điểm chuẩn 2026. Có điểm ưu tiên khu vực; chưa tính ưu tiên đối tượng và điểm cộng.
// Sửa số khi trường đổi đề án: chỉ đổi trong CACH_XET.
const lam2 = x => Math.round(x * 100) / 100;

// khoi: tên nút chọn; th: mã tổ hợp; vh: môn văn hoá [mã, tên, loại lời khuyên]; ve: bài vẽ [mã, tên, điểm tối đa, loại lời khuyên];
// tinh(d) → điểm xét tuyển; san: điểm tối thiểu mỗi bài vẽ (thang 10); nganh: [tên, điểm chuẩn 2026 (null nếu ngành mới đổi khối, chưa có), ghi chú]
// Bài vẽ nhập đúng thang của trường (Kiến trúc Hà Nội khối V: mỗi bài thang 5); bên trong web quy về thang 10 để so các môn.
// hs: hệ số hiện cạnh ô nhập; laVh: văn hoá lấy điểm nào; sanTong: tổng hai bài vẽ tối thiểu theo khu vực [KV1, KV2 và KV2-NT, KV3]
export const CACH_XET = [
  { id: "HAU-V", khoi: "Khối V", th: "V00, V01, V02", truong: "HAU", ten: "Kiến trúc Hà Nội · Khối V", thang: 40,
    vh: [["toan", "Toán", "toan"], ["m2", "Lý, Văn hoặc Anh", "m2"]], ve: [["mt1", "Vẽ MT1 (tượng)", 5, "hinh"], ["mt2", "Vẽ MT2 (bố cục tạo hình)", 5, "tao"]],
    hs: { mt1: "2", mt2: "2", toan: "1,4", m2: "0,6" }, laVh: "điểm thi tốt nghiệp", sanTong: [8, 9, 10],
    tinh: d => (d.mt1 + d.mt2) * 2 + d.toan * 1.4 + d.m2 * 0.6, cong: "(MT1 + MT2) × 2 + Toán × 1,4 + Môn 2 × 0,6",
    nganh: [["Kiến trúc", 29.1], ["Kiến trúc, chương trình tiên tiến", 28.27], ["Kiến trúc cảnh quan", 26.31], ["Quy hoạch vùng và đô thị", 26.25], ["Thiết kế đô thị", 25.92], ["Thiết kế nội thất", null, "Từ 2027 chuyển từ Khối H sang Khối V"]] },
  { id: "HAU-H", khoi: "Khối H", th: "H00, H02", truong: "HAU", ten: "Kiến trúc Hà Nội · Khối H", thang: 30,
    vh: [["m1", "Văn hoặc Toán", "vantoan"]], ve: [["mt1", "Hình hoạ", 10, "hinh"], ["mt2", "Bố cục trang trí màu", 10, "mau"]],
    laVh: "điểm thi tốt nghiệp", sanTong: [8, 9, 10],
    tinh: d => d.m1 + d.mt1 + d.mt2, cong: "Văn hoặc Toán + Hình hoạ + Bố cục màu",
    nganh: [["Nghệ thuật số", 24], ["Thiết kế đồ hoạ", 23.47], ["Điêu khắc, Mỹ thuật đô thị", 22.5, "Bằng 22,5 thì hai bài vẽ cộng lại từ 14,5"], ["Thiết kế thời trang", 22.5]] },
  { id: "MTCN", khoi: "Khối H", th: "H00, H07", truong: "MTCN", ten: "Mỹ thuật Công nghiệp · Khối H", thang: 30, san: 5,
    vh: [["m1", "Văn hoặc Toán", "vantoan"]], ve: [["mt1", "Hình hoạ", 10, "hinh"], ["mt2", "Bố cục màu", 10, "mau"]],
    laVh: "từ 2027 lấy điểm thi tốt nghiệp",
    tinh: d => d.m1 + d.mt1 + d.mt2, cong: "Văn hoặc Toán + Hình hoạ + Bố cục màu",
    nganh: [["Thiết kế đồ hoạ", 24.05], ["Hội hoạ", 23.58], ["Thiết kế nội thất", 23.01, "2027 chỉ xét Toán (H07)"], ["Thiết kế công nghiệp", 22.84], ["Thiết kế thời trang", 22.26], ["Điêu khắc", 22.26], ["Gốm", 22.2]] },
  { id: "HUCE-V", khoi: "Khối V", th: "V00, V02 (Quy hoạch thêm V01)", truong: "HUCE", ten: "Xây dựng Hà Nội · Khối V", thang: 30,
    vh: [["toan", "Toán", "toan"], ["m2", "Lý hoặc Anh", "m2"]], ve: [["mt1", "Hình hoạ", 10, "hinh"], ["mt2", "Sáng tác", 10, "tao"]],
    hs: { toan: "2" }, laVh: "điểm thi tốt nghiệp",
    tinh: d => (d.toan * 2 + d.m2 + d.mt1 + d.mt2) / 5 * 3, cong: "(Toán × 2 + Môn 2 + Hình hoạ + Sáng tác) ÷ 5 × 3",
    nganh: [["Kiến trúc", 21.87], ["Quy hoạch", 21.6], ["Kiến trúc nội thất", 20.2], ["Kiến trúc công nghệ", 20], ["Kiến trúc cảnh quan", 19.35]] },
  { id: "HUCE-H", khoi: "Khối H", th: "H00, H07", truong: "HUCE", ten: "Xây dựng Hà Nội · Khối H", thang: 30,
    vh: [["m1", "Văn hoặc Toán", "vantoan"]], ve: [["mt1", "Hình hoạ", 10, "hinh"], ["mt2", "Bố cục, trang trí", 10, "mau"]], laVh: "điểm thi tốt nghiệp",
    tinh: d => d.m1 + d.mt1 + d.mt2, cong: "Văn hoặc Toán + Hình hoạ + Bố cục, trang trí",
    nganh: [["Nghệ thuật và thiết kế", 24.1, "Đồ hoạ, công nghiệp, thời trang"], ["Mỹ thuật đô thị", 23.47]] },
  { id: "SIS-H", khoi: "Khối H", th: "H00, H02", truong: "SIS", ten: "ĐHQG Hà Nội (SIS) · Khối H", thang: 30, san: 5,
    vh: [["m1", "Văn hoặc Toán", "vantoan"]], ve: [["mt1", "Hình hoạ", 10, "hinh"], ["mt2", "Bố cục trang trí màu", 10, "mau"]],
    laVh: "điểm thi tốt nghiệp",
    tinh: d => d.m1 + d.mt1 + d.mt2, cong: "Văn hoặc Toán + Hình hoạ + Bố cục trang trí màu",
    nganh: [["Đồ hoạ công nghệ số", 23.3], ["Nội thất bền vững", 22.45], ["Thời trang và sáng tạo", 21.8]] },
  { id: "SIS-NT", khoi: "Nghệ thuật thị giác", th: "H00, H02", truong: "SIS", ten: "ĐHQG Hà Nội (SIS) · Khối H, Nghệ thuật thị giác", thang: 30, san: 5,
    vh: [["m1", "Văn hoặc Toán", "vantoan"]], ve: [["mt1", "Portfolio", 10, "pf"], ["mt2", "Thực hành và phỏng vấn", 10, "pv"]],
    laVh: "điểm thi tốt nghiệp",
    tinh: d => d.m1 + d.mt1 + d.mt2, cong: "Văn hoặc Toán + Portfolio + Thực hành và phỏng vấn",
    nganh: [["Nghệ thuật tạo hình đương đại", 20.9], ["Nhiếp ảnh mỹ thuật", 20.9]] },
  { id: "SIS-V", khoi: "Khối V", th: "V00, V01, V02 và tổ hợp khác", truong: "SIS", ten: "ĐHQG Hà Nội (SIS) · Khối V", thang: 30, san: 5,
    vh: [["toan", "Toán", "toan"], ["m2", "Môn thứ hai", "m2"]], ve: [["mt1", "Bố cục tạo hình và phỏng vấn", 10, "tao"]],
    hs: { toan: "1,4", m2: "0,6", mt1: "2" }, laVh: "điểm thi tốt nghiệp",
    tinh: d => (d.toan * 1.4 + d.m2 * 0.6 + d.mt1 * 2) * 3 / 4, cong: "(Toán × 1,4 + Môn 2 × 0,6 + Năng khiếu × 2) × 3/4",
    nganh: [["Kiến trúc và cảnh quan", 20.01]] },
  { id: "VNUFA", khoi: "Khối H", th: "H00", truong: "VNUFA", ten: "Mỹ thuật Việt Nam · Khối H", thang: 40, san: 6.5,
    vh: [["van", "Văn", "van"]], ve: [["mt1", "Hình hoạ", 10, "hinh"], ["mt2", "Bố cục hoặc Trang trí", 10, "mau"]],
    hs: { mt1: "2" }, laVh: "trung bình môn Văn 3 năm học bạ, từ 5,0",
    tinh: d => d.mt1 * 2 + d.mt2 + d.van, cong: "Hình hoạ × 2 + Bố cục + Văn học bạ",
    nganh: [["Đồ hoạ", 32.1], ["Lý luận, lịch sử, phê bình mỹ thuật", 31.96, "Hình hoạ tĩnh vật"], ["Sư phạm Mỹ thuật", 31, "Văn học bạ từ 6,5"], ["Hội hoạ", 30.91], ["Điêu khắc", 29.16, "Thi Tượng tròn (nhân 2) và Phù điêu"], ["Thiết kế đồ hoạ", 29.13, "Bài thứ hai là Trang trí"]] },
  { id: "NUAE", khoi: "Khối H", th: "H00", truong: "NUAE", ten: "Sư phạm Nghệ thuật TW · Khối H", thang: 30,
    vh: [["van", "Văn", "van"]], ve: [["mt1", "Hình hoạ", 10, "hinh"], ["mt2", "Vẽ màu", 10, "mau"]],
    laVh: "học bạ 3 năm hoặc điểm thi tốt nghiệp",
    tinh: d => d.van + d.mt1 + d.mt2, cong: "Văn + Hình hoạ + Vẽ màu (năm 2026 không nhân)",
    nganh: [["Hội hoạ", 23.5], ["Sư phạm Mỹ thuật", 23], ["Thiết kế đồ hoạ", 22.5], ["Thiết kế thời trang", 22.25]] },
];
export const cachXet = id => CACH_XET.find(c => c.id === id) || null;
// Tên ngành đã đổi: bản lưu cũ của học viên vẫn mở đúng ngành
const TEN_CU = { "Quy hoạch, Cảnh quan, Thiết kế đô thị": "Quy hoạch vùng và đô thị" };
// Ngành đổi khối từ 2027: mục tiêu học viên đã lưu theo khối cũ chuyển sang khối mới. Giữ khu vực và điểm Hình hoạ (đổi về thang 5), bỏ điểm bài màu và môn văn hoá cũ vì tổ hợp đã khác.
export function chuyenKhoi(d) {
  if (!d || d.cach !== "HAU-H" || d.nganh !== "Thiết kế nội thất") return d;
  const v = so(d.mt1), { m1, mt2, ...con } = d;
  return { ...con, cach: "HAU-V", mt1: v == null || v > 10 ? "" : String(lam2(v / 2)).replace(".", ",") };
}
const timNganh = (c, ten) => c.nganh.find(n => n[0] === (TEN_CU[ten] || ten)) || null;
// Điểm ưu tiên khu vực theo Quy chế tuyển sinh 2026 (Thông tư 06/2026): tính trên thang 30, từ 22,5 trở lên thì giảm dần về 0; thang 40 quy đổi theo tỉ lệ
export const KHU_VUC = { "1": ["KV1", 0.75, 0], "2nt": ["KV2-NT", 0.5, 1], "2": ["KV2", 0.25, 1], "3": ["KV3", 0, 2] };   // [tên, điểm cộng, vị trí trong sanTong]
// Trường THPT quanh Thạch Thất và khu vực theo danh mục mã trường thi tốt nghiệp 2026. [mã lưu, tên, khu vực]
// Khu vực tính theo trường em học lâu nhất. Trường ở thị xã Sơn Tây cũ và xã Đồng Trung cũ đổi khu vực từ 1/7/2025: bạn tốt nghiệp 2026 học 2 năm theo khu vực cũ, bạn tốt nghiệp từ 2027 học 2 năm theo khu vực mới.
export const TRUONG_THPT = [
  ["Thạch Thất, Hoà Lạc", [["86", "THPT Thạch Thất", "2"], ["69", "THPT Phùng Khắc Khoan", "2"], ["28", "THPT Hai Bà Trưng", "2"], ["133", "THPT Minh Hà", "2"], ["263", "THPT Phan Huy Chú (Thạch Thất)", "2"], ["2", "THPT Bắc Lương Sơn", "1"], ["122", "THPT Khoa học Giáo dục", "2"], ["216", "THPT FPT Hoà Lạc", "2"], ["303", "TH School Hoà Lạc", "2"], ["427", "GDTX Thạch Thất", "2"]]],
  ["Quốc Oai", [["77", "THPT Quốc Oai", "2"], ["48", "THPT Minh Khai", "2"], ["6", "THPT Cao Bá Quát", "2"], ["124", "THPT Phan Huy Chú (Quốc Oai)", "2"], ["258", "PT Nguyễn Trực", "2"], ["423", "GDTX Quốc Oai", "2"]]],
  ["Sơn Tây, tốt nghiệp từ 2027", [["79", "THPT chuyên Sơn Tây", "3"], ["103", "THPT Tùng Thiện", "3"], ["115", "THPT Xuân Khanh", "3"], ["36", "Hữu Nghị 80", "3"], ["412", "GDTX Sơn Tây", "3"]]],
  ["Sơn Tây, đã tốt nghiệp 2026", [["155", "THPT chuyên Sơn Tây", "2"], ["158", "THPT Tùng Thiện", "2"], ["159", "THPT Xuân Khanh", "2"], ["157", "Hữu Nghị 80", "2"], ["430", "GDTX Sơn Tây", "2"]]],
  ["Phúc Thọ", [["72", "THPT Phúc Thọ", "2"], ["55", "THPT Ngọc Tảo", "2"], ["108", "THPT Vân Cốc", "2"], ["227", "PT Hồng Đức", "2"], ["35", "Hữu Nghị T78", "2"], ["422", "GDTX Phúc Thọ", "2"]]],
  ["Ba Vì", [["76", "THPT Quảng Oai", "2"], ["56", "THPT Ngô Quyền", "2"], ["4", "THPT Bất Bạt", "2"], ["237", "THPT Lương Thế Vinh", "2"], ["278", "THPT Trần Phú", "2"], ["1", "THPT Ba Vì", "1"], ["120", "THPT Minh Quang", "1"], ["18", "PT Dân tộc nội trú", "1"], ["413", "GDTX Ba Vì", "2"]]],
  ["Phú Thọ, vùng Hoà Bình cũ", [["p238", "THPT Lương Sơn", "1"], ["p246", "THPT Nam Lương Sơn", "1"], ["p211", "THPT Cù Chính Lan", "1"], ["p227", "THPT Kỳ Sơn", "1"], ["p256", "THPT Phú Cường", "1"], ["p209", "THPT Công Nghiệp", "1"], ["p229", "THPT Lạc Long Quân", "1"]]],
  ["Phú Thọ, vùng Thanh Thuỷ, Tam Nông", [["p278", "THPT Thanh Thuỷ", "2nt"], ["p223", "THPT Hưng Hoá", "2nt"], ["p270", "THPT Tam Nông", "2nt"], ["p283", "THPT Trung Nghĩa, tốt nghiệp từ 2027", "1"], ["p721", "THPT Trung Nghĩa, tốt nghiệp 2026", "2nt"], ["p415", "THPT Tản Đà, tốt nghiệp từ 2027", "1"], ["p726", "THPT Tản Đà, tốt nghiệp 2026", "2nt"]]],
  ["Phú Thọ, vùng Vĩnh Tường", [["p234", "THPT Lê Xoay", "2nt"], ["p217", "THPT Đội Cấn", "2nt"], ["p253", "THPT Nguyễn Viết Xuân", "2nt"], ["p251", "THPT Nguyễn Thị Giang", "2nt"]]],
];
export const timTHPT = ma => TRUONG_THPT.flatMap(([, ds]) => ds).find(x => x[0] === ma) || null;
export function uuTien(c, tong, kv) {
  const muc = (KHU_VUC[kv] || [])[1] || 0, t = Math.min(30, tong / c.thang * 30);
  return Math.round((t >= 22.5 ? (30 - t) / 7.5 * muc : muc) * c.thang / 30 * 100) / 100;
}
// Trường thi trong hồ sơ ("HAU", "SIS"…) và khối → cách xét gợi ý
export function goiYCachXet(truong, khoi) {
  const ds = CACH_XET.filter(c => c.truong === truong);
  return (ds.find(c => khoi && c.id.endsWith("-" + String(khoi).replace(/^Khối\s*/i, "").trim())) || ds[0] || null)?.id || "";
}

const so = v => { const n = parseFloat(String(v ?? "").replace(",", ".")); return Number.isFinite(n) ? n : null; };
/* ---------- Thông tin từng trường (chỉ hiện trường đang chọn) ---------- */
// y: { vh, ve, moi } = lưu ý về văn hoá, bài vẽ và thay đổi dự kiến 2027. Câu chỉ dành cho một khối thì viết ["V", "câu"].
export const TRUONG_THI = {
  HAU: { ten: "Kiến trúc Hà Nội", mau: "#1f5fbf", y: {
    vh: [["V", "Hai môn: Toán nhân 1,4 và một môn Lý, Văn hoặc Anh nhân 0,6. Văn hoá chiếm một nửa tổng điểm (20/40) nên không bỏ được môn nào."], ["H", "Một môn: Văn (H00) hoặc Toán (H02), không nhân hệ số."], "Lấy điểm thi tốt nghiệp THPT, không lấy học bạ.", "Năm 2026, tổng Toán, Văn và một môn thi tốt nghiệp phải từ 15 điểm, kể cả khi em không xét bằng Văn.", ["V", "Năm 2026 trường xét theo nhóm trước, rồi mới xếp ngành: vào nhóm Kiến trúc cần 28,27 nhưng riêng ngành Kiến trúc cần 29,10."]],
    ve: [["V", "Trường chấm mỗi bài thang 5, nên 7/10 ở lớp là 3,5/5. (MT1 + MT2) × 2 phải từ 8 (KV1), 9 (KV2) hoặc 10 (KV3)."], ["H", "Hai bài vẽ cộng lại phải từ 8 (KV1), 9 (KV2) hoặc 10 (KV3)."], ["V", "Mức nhận hồ sơ năm 2026: 22/40."], ["H", "Mức nhận hồ sơ năm 2026: 18/30."]],
    moi: [["V", "Thiết kế nội thất chuyển từ Khối H sang Khối V: Toán, Vẽ và một môn Lý (V00), Văn (V01) hoặc Anh (V02)."], ["H", "Thiết kế nội thất không còn xét Khối H, chuyển sang Khối V."], ["H", "Bài Hình hoạ làm trong 210 phút."], "Xét riêng từng ngành nhiều hơn, bớt xét theo nhóm ngành.", ["V", "Thi vẽ 19 và 20/6/2027."], ["H", "Thi vẽ 17 và 18/6/2027."]] },
    nguon: "https://hau.edu.vn/Thong-bao-ve-du-kien-thay-doi-trong-tuyen-sinh-trinh-do-dai-hoc-nam-2027-cua-Truong-Dai-hoc-Kien-truc-Ha-Noi_n4870.html" },
  MTCN: { ten: "Mỹ thuật Công nghiệp", mau: "#d6332a", y: {
    vh: ["Một môn: Văn (H00) hoặc Toán (H07), không nhân hệ số.", "Điểm chuẩn 2026 tính bằng học bạ. Từ 2027 lấy điểm thi tốt nghiệp nên điểm chuẩn có thể khác nhiều.", "Thí sinh tự do dùng điểm thi của năm mình tốt nghiệp hoặc thi lại năm 2027."],
    ve: ["Mỗi bài từ 5 điểm trở lên (2026).", "Hình hoạ và Bố cục màu, trường dự kiến thi 29 và 30/5/2027."],
    moi: ["Thiết kế nội thất chỉ xét Toán (H07).", "Danh sách ngành dự kiến có Thủ công mỹ nghệ."] }, nguon: "https://mtud.edu.vn/thong-bao-ve-du-kien-thay-doi-trong-tuyen-sinh-dai-hoc-2027/" },
  HUCE: { ten: "Xây dựng Hà Nội", mau: "#2a9d6f", y: {
    vh: [["V", "Hai môn: Toán nhân 2 và Lý hoặc Anh. Ngành Quy hoạch nhận thêm Văn (V01)."], ["H", "Một môn: Văn (H00) hoặc Toán (H07), không nhân hệ số."], "Lấy điểm thi tốt nghiệp THPT."],
    ve: [["H", "Trường khuyên luyện hình hoạ người và bố cục, trang trí màu."], ["H", "Dùng được điểm vẽ của Kiến trúc Hà Nội, Mỹ thuật Công nghiệp, Mỹ thuật Việt Nam."]],
    moi: ["Thi vẽ 2 đợt, 28/3 và 9/5/2027. Em thi một hoặc cả hai, trường lấy điểm cao hơn."] }, nguon: "https://tuyensinh.huce.edu.vn/huong-dan-thi-mon-nang-khieu-ky-tuyen-sinh-dai-hoc-nam-2027-6" },
  SIS: { ten: "ĐH Quốc gia (SIS)", mau: "#e08a1e", y: {
    vh: [["V", "Hai môn: Toán nhân 1,4 và môn thứ hai nhân 0,6."], ["H", "Một môn: Văn (H00) hoặc Toán (H02), không nhân hệ số."], "Lấy điểm thi tốt nghiệp THPT. Năm 2026, tổng ba môn của tổ hợp, hoặc Toán, Văn và một môn khác, phải từ 15 điểm.", ["H", "Xét bằng điểm HSA thì tính: (HSA quy đổi + 2 bài vẽ) × 3/5."]],
    ve: ["Mỗi bài từ 5 điểm trở lên.", "Thi vẽ tối đa 2 đợt, mỗi bài lấy điểm cao nhất."], moi: [] }, nguon: "https://vnu.edu.vn/diem-chuan-diem-trung-tuyen-dai-hoc-chinh-quy-nam-2026-post40358.html" },
  VNUFA: { ten: "Mỹ thuật Việt Nam", mau: "#6b7280", y: {
    vh: ["Chỉ xét Văn: trung bình 3 năm THPT, từ 5,0 trở lên.", "Sư phạm Mỹ thuật: Văn từ 6,5, lớp 12 loại khá và có thêm điều kiện điểm tốt nghiệp."],
    ve: ["Mỗi bài từ 6,5 trở lên, tính trước khi nhân hệ số.", "Hội hoạ, Đồ hoạ: hình hoạ người toàn thân + bố cục tranh màu. Thiết kế đồ hoạ: người bán thân + trang trí. Lý luận: tĩnh vật đen trắng + bố cục. Điêu khắc: tượng tròn + phù điêu.", "Thi 1 đợt, giữa tháng 6."], moi: [] }, nguon: "https://diemthi.tuyensinh247.com/de-an-tuyen-sinh/dai-hoc-my-thuat-viet-nam-MTH.html" },
  NUAE: { ten: "Sư phạm Nghệ thuật TW", mau: "#8a3fb5", y: {
    vh: ["Chỉ xét Văn: học bạ 3 năm hoặc điểm thi tốt nghiệp, từ 5,0 trở lên.", "Sư phạm Mỹ thuật có thêm điều kiện lớp 12 loại khá và tổng ba môn thi tốt nghiệp từ 16,5 (năm 2026)."],
    ve: ["Hình hoạ: tượng chân dung, chì, 240 phút. Vẽ màu: trang trí hình cơ bản, 240 phút.", "Hệ số đổi gần như mỗi năm: 2024 nhân 2, 2025 nhân 1,5, 2026 không nhân. Xem lại đề án 2027."], moi: [] }, nguon: "https://giaoducthoidai.vn/truong-dh-su-pham-nghe-thuat-trung-uong-tuyen-hon-2000-sinh-vien-post771595.html" },
};
const tenKhoi = c => c.khoi === "Nghệ thuật thị giác" ? "Khối H · thị giác" : c.khoi;

/* ---------- Nên nâng môn nào ---------- */
export const MOC_KHA = 7;   // môn yếu thì kéo lên ít nhất mức này
const len1 = x => Math.ceil(x * 10 - 1e-6) / 10;
// Mọi môn quy về thang 10. Trả về: tb (trung bình hiện tại đã tính hệ số), tbCan (trung bình để đỗ),
// mon: [{ k, ten, max, loai, co, can, them, loi }] (môn yếu nhất trước), can: mức cần cho môn còn trống, neuNang: tổng điểm nếu nâng đủ
export function keHoach(c, d, chuan) {
  if (chuan == null) return { ...keHoach(c, d, 0), chuaCo: true, du: false, con: null, duThem: null, tbCan: null, can: null };   // chưa có điểm chuẩn: vẫn tính tổng điểm và môn yếu
  const mon = [...c.vh.map(([k, ten, loai]) => ({ k, ten, loai, max: 10 })), ...c.ve.map(([k, ten, max, loai]) => ({ k, ten, loai, max, laVe: true }))]
    .map(m => { const v = so(d[m.k]); return { ...m, co: v == null || v > m.max ? null : v / m.max * 10 }; });   // gõ quá thang điểm thì chưa tính
  const tong = f => c.tinh(Object.fromEntries(mon.map(m => [m.k, f(m) / 10 * m.max])));
  const tongU = f => { const t = tong(f); return t + uuTien(c, t, d.kv); };   // tổng đã cộng ưu tiên khu vực
  const muc = f => { let a = 0, b = 10; if (tongU(m => f(m, 10)) < chuan - 1e-9) return null; for (let i = 0; i < 40; i++) { const t = (a + b) / 2; if (tongU(m => f(m, t)) >= chuan) b = t; else a = t; } return b; };
  const heSo = m => (tong(x => x === m ? 1 : 0)), trong = mon.filter(m => m.co == null), tbCan = muc((m, t) => t);
  mon.forEach(m => { m.heSo = heSo(m); });
  if (trong.length) {   // còn môn chưa có điểm: các môn đó cần bao nhiêu (đều nhau)
    const can = muc((m, t) => m.co == null ? Math.max(t, m.laVe && c.san || 0) : m.co);
    return { du: false, tb: null, tbCan, trong, can: can == null ? null : Math.max(can, ...trong.map(m => m.laVe && c.san || 0)), mon, hienTai: null };
  }
  const goc = tong(m => m.co), hienTai = lam2(tongU(m => m.co)), duoiSan = mon.filter(m => m.laVe && c.san && m.co < c.san);
  const tongVe = lam2(mon.filter(m => m.laVe).reduce((a, m) => a + m.co, 0)), kv = KHU_VUC[d.kv], sanTong = c.sanTong ? kv ? c.sanTong[kv[2]] : null : null, hutVe = sanTong != null && tongVe < sanTong;
  const du = hienTai >= chuan && !duoiSan.length && !hutVe;
  // Kéo môn thấp lên trước cho tới khi đủ điểm; môn nào phải kéo thì kéo ít nhất tới mức khá
  const L = hienTai >= chuan ? 0 : muc((m, t) => Math.max(m.co, t));
  const nang = mon.map(m => { let can = m.co < L ? len1(Math.max(L, MOC_KHA)) : m.co; if (m.laVe && c.san) can = Math.max(can, c.san); if ((du || (hutVe && m.laVe)) && m.co < MOC_KHA) can = Math.max(can, MOC_KHA); return { ...m, can, them: lam2(can - m.co) }; })
    .filter(m => m.them > 0).sort((a, b) => a.co - b.co || b.heSo - a.heSo);
  // Làm tròn lên có thể thừa: môn chỉ cần thêm 0,1–0,2 mà bỏ đi vẫn đủ điểm thì khỏi nhắc
  const voi = ds => lam2(tongU(m => (ds.find(x => x.k === m.k) || m).can ?? m.co));
  nang.filter(m => m.them <= .2 && !(m.laVe && c.san && m.co < c.san)).forEach(m => { const bot = nang.filter(x => x !== m); if (bot.length && voi(bot) >= chuan && !hutVe) nang.splice(nang.indexOf(m), 1); });
  return { du, hienTai, uuTien: lam2(hienTai - lam2(goc)), sanTong, hutVe, tb: goc / c.thang * 10, tbCan, con: lam2(Math.max(0, chuan - hienTai)), duThem: lam2(Math.max(0, hienTai - chuan)), mon, nang, duoiSan, trong: [], neuNang: voi(nang), phanVh: lam2(tong(m => m.laVe ? 0 : m.co)), phanVe: lam2(tong(m => m.laVe ? m.co : 0)), tongVe };
}
// Thang điểm bài vẽ của lớp (thang 10), Boss Bình chốt 23/12/2026: 5 xong bài · 6 xong bài, hình gần đúng · 7 đúng hình · 8 chi tiết, hoàn thiện tốt · 9 ra chất liệu, hình, khối.
// Mỗi mốc: [bài ở mốc này như thế nào, làm sao để lên tới]. Sửa thang điểm hay lời khuyên thì sửa ở đây.
export const MOC_VE = [5, 6, 7, 8, 9];
export const LOI_VE = {
  hinh: [["Xong bài", "Vẽ đủ hình, đủ mảng sáng tối, có nền và bóng đổ trong giờ thi. Chưa cần đẹp, đừng bỏ trắng chỗ nào."],
    ["Xong bài, hình gần đúng", "Đặt hình cân trong giấy, đo tỉ lệ các phần lớn trước khi lên bóng."],
    ["Đúng hình, sắc độ tổng thể và bố cục ổn", "Đo lại tỉ lệ, độ nghiêng, khoảng cách giữa các bộ phận, sai thì sửa ngay. Ba mảng sáng, vừa, tối tách rõ."],
    ["Tổng thể tốt, chi tiết hoàn thiện", "Lùi ra xa, nheo mắt nhìn cả bài: sáng tối một hướng, gần đậm rõ, xa nhẹ dần. Rồi mới làm kỹ chi tiết ở chỗ chính."],
    ["Giống mẫu, ra chất liệu, nét và khối", "Bắt đúng đặc điểm của mẫu, nhìn vào biết đâu là da, tóc, vải hay thạch cao. Nét gọn, đi theo khối."]],
  mau: [["Xong bài", "Lên màu kín cả bài trong giờ thi, không bỏ trắng mảng nào. Chưa cần màu hay."],
    ["Xong bài, đủ hình đề yêu cầu", "Đọc kỹ đề, liệt kê hình phải có rồi mới phác. Đừng thiếu hình của đề."],
    ["Bố cục đúng đề, chính phụ rõ", "Phác đen trắng trước: mảng chính, mảng phụ và nền tách rõ, hình không dính mép giấy."],
    ["Màu hài hoà, hoàn thiện tốt", "Chốt một gam, khoảng 4 đến 5 màu. Nheo mắt nhìn cả bài: mảng chính nổi nhất, không màu nào chói lạc."],
    ["Màu đẹp, sạch, có nét riêng", "Đi màu phẳng, viền gọn, cách điệu theo kiểu của em. Để dư 15 phút cuối chỉnh viền."]],
  tao: [["Xong bài", "Đủ khối, đủ bóng đổ, làm hết phần đề hỏi trong giờ thi. Chưa cần đẹp."],
    ["Xong bài, khối gần đúng", "Đọc kỹ đề, dùng đúng khối đề cho. Khối chính, khối phụ to nhỏ khác nhau."],
    ["Bố cục đúng đề, đúng hình khối", "Khối đúng phối cảnh, ghép chắc, không lơ lửng, đặt cân trong giấy. Bóng đổ cùng một hướng sáng."],
    ["Tổng thể tốt, chi tiết hoàn thiện", "Nheo mắt nhìn cả bài: khối chính nổi nhất, sáng, vừa, tối tách rõ. Rồi mới làm kỹ chỗ chính."],
    ["Khối chắc, nét gọn, ý tưởng rõ", "Phác 2 đến 3 phương án rồi mới vẽ sạch. Nét và mảng gọn tới góc giấy."]],
  pf: [["Đủ số bài", "Gom đủ số bài trường yêu cầu trước, rồi mới chọn."], ["Bài đều tay hơn", "Bỏ bài yếu nhất, giữ ít bài nhưng đều."], ["Có chủ đề", "Sắp bài theo một chủ đề, mỗi bài ghi một câu về ý tưởng."], ["Trình bày tốt", "Ảnh chụp thẳng, đủ sáng, thứ tự bài dễ theo dõi."], ["Có nét riêng", "Nhờ anh chị xem lại để giữ những bài ra chất của em nhất."]],
  pv: [["Làm xong phần thực hành", "Luyện thực hành có bấm giờ, hoàn thành đủ yêu cầu."], ["Nói được về bài của mình", "Tập nói trong 2 phút: vẽ gì, vì sao, sẽ sửa gì."], ["Giải thích được lựa chọn", "Nói rõ vì sao chọn bố cục, chọn màu như vậy."], ["Trả lời tốt câu hỏi lạ", "Tập hỏi đáp cùng anh chị, trả lời ngắn và đúng ý."], ["Tự tin, có ý riêng", "Kể được điều em thích và muốn làm trong ngành này."]],
};
const LOI_VH = {   // dưới 5, 5 đến dưới 7, từ 7
  toan: [["Lấy chắc câu dễ", "Làm chắc câu dễ và trung bình trước, chưa đụng câu khó."], ["Luyện đề đều", "Mỗi tuần làm một đề có bấm giờ, ghi lại dạng hay sai."], ["Giữ nhịp", "Một đề mỗi tuần, xem lại câu sai vì vội."]],
  van: [["Chắc phần đọc hiểu", "Đọc hiểu là phần dễ lấy điểm nhất, luyện phần này trước."], ["Viết đủ ý, đúng giờ", "Tập viết đoạn nghị luận xã hội đúng thời gian, đủ ý."], ["Giữ đều", "Luyện thêm mở bài và dẫn chứng."]],
  vantoan: [["Chọn một môn", "Chọn môn em chắc hơn rồi dồn vào một môn."], ["Luyện đề đều", "Mỗi tuần làm một đề của môn đã chọn, có bấm giờ."], ["Giữ đều", "Xem lại lỗi sai vì vội."]],
  m2: [["Chọn môn cao điểm nhất", "Trong các môn trường nhận, chọn môn em cao điểm nhất để xét."], ["Luyện đề đều", "Mỗi tuần làm một đề có bấm giờ."], ["Giữ đều", "Dồn thêm giờ cho Toán và bài vẽ."]],
};
const bacVe = co => MOC_VE.filter(x => (co ?? 0) >= x).length;   // số mốc đã đạt
// { moc: mốc kế tiếp cần lên (thang 10; 0 = đã đạt mốc cao nhất hoặc là môn văn hoá), ten, cach, sau: các mốc tiếp theo cho tới điểm cần đạt }
export function loiKhuyen(m) {
  const ve = LOI_VE[m.loai]; if (!ve) { const x = (LOI_VH[m.loai] || LOI_VH.m2)[m.co == null || m.co < 5 ? 0 : m.co < MOC_KHA ? 1 : 2]; return { moc: 0, ten: x[0], cach: x[1], sau: [] }; }
  const i = bacVe(m.co); if (i === MOC_VE.length) return { moc: 0, ten: "Giữ phong độ", cach: "Mỗi tuần một bài đúng giờ thi, đổi mẫu và góc khác nhau.", sau: [] };
  return { moc: MOC_VE[i], ten: ve[i][0], cach: ve[i][1], sau: m.can == null ? [] : MOC_VE.map((moc, k) => ({ moc, ten: ve[k][0] })).slice(i + 1).filter(x => MOC_VE[MOC_VE.indexOf(x.moc) - 1] < m.can) };
}
// Cùng mức điểm này ở trường khác cùng khối: ước theo thang 10 của từng bài
export function truongKhac(c, d) {
  const la = x => x.id === "SIS-NT" ? "" : x.vh.length > 1 ? "V" : "H", kh = keHoach(c, d, 1); if (kh.trong.length || !la(c)) return [];
  const ve = kh.mon.filter(m => m.laVe).map(m => m.co), vh = kh.mon.filter(m => !m.laVe).map(m => m.co), tb = ve.reduce((a, b) => a + b, 0) / ve.length;
  return CACH_XET.filter(x => x !== c && la(x) === la(c)).flatMap(x => { const v = x.ve.map((_, i) => x.ve.length === ve.length ? ve[i] : tb);
    if (x.san && v.some(y => y < x.san)) return [];
    const goc = x.tinh({ ...Object.fromEntries(x.vh.map(([k], i) => [k, vh[i] ?? vh[0]])), ...Object.fromEntries(x.ve.map(([k, , max], i) => [k, v[i] / 10 * max])) }), diem = lam2(goc + uuTien(x, goc, d.kv));
    return x.nganh.filter(n => n[1] != null).map(([ten, chuan]) => ({ truong: x.truong, ten, chuan, diem, thang: x.thang, lech: lam2((diem - chuan) / x.thang * 30) })); })
    .filter(x => x.lech >= 0).sort((a, b) => a.lech - b.lech);
}
// Một dòng cho Tổng quan
export function tomTatMucTieu(d) {
  d = chuyenKhoi(d);
  const c = cachXet(d && d.cach), n = c && timNganh(c, d.nganh); if (!n) return null;
  const r = keHoach(c, d, n[1]), yeu = (r.nang || [])[0];
  return { nganh: n[0], truong: TRUONG_THI[c.truong].ten, chuan: n[1], thang: c.thang, du: r.du, hienTai: r.hienTai, con: r.con, duThem: r.duThem, tbCan: r.tbCan, yeu: yeu ? { ten: yeu.ten, can: thangMon(yeu, yeu.can), viec: loiKhuyen(yeu).ten } : null };
}

/* ---------- Khung tính điểm trên trang ---------- */
const esc = s => String(s ?? "").replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
const vn = x => Number(x).toLocaleString("vi-VN"), vn1 = x => Number(x).toLocaleString("vi-VN", { maximumFractionDigits: 1 }), vn2 = x => Number(x).toLocaleString("vi-VN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
// Điểm thang 10 đổi về thang của bài: 7 → "7", hoặc "3,5/5" với bài chấm thang 5
const thangMon = (m, x) => m.max === 10 ? vn1(x) : `${Number(lam2(x / 10 * m.max)).toLocaleString("vi-VN", { maximumFractionDigits: 2 })}/${m.max}`;
// o: { lay() → dữ liệu đã lưu {cach, nganh, ...điểm}, luu(d), goiY() → {truong, khoi} của hồ sơ, diemCham() → {hinh, mau, tao} điểm anh chị chấm gần đây (thang 10), moMon(loai) → {ten, mo()} }
export function taoTinhDiem(box, o) {
  let d = { ...(chuyenKhoi(o.lay()) || {}) };
  if (!cachXet(d.cach)) { const g = o.goiY ? o.goiY() : {}; d.cach = goiYCachXet(g.truong, g.khoi) || CACH_XET[0].id; }
  const rong = () => typeof matchMedia === "function" && matchMedia("(min-width:960px)").matches;   // máy tính: mở sẵn phần lưu ý; điện thoại: gập lại cho ngắn
  const cuaKhoi = (c, ds) => ds.filter(x => typeof x === "string" || x[0] === (c.khoi === "Khối V" ? "V" : "H")).map(x => typeof x === "string" ? x : x[1]);
  // Dòng nhỏ dưới tên môn: hệ số, điểm quy đổi, hoặc báo gõ nhầm thang (gõ 7 ở bài chấm thang 5 thì cho đổi thành 3,5)
  const phuChu = (c, k, max) => { const v = so(d[k]);
    if (v != null && v > max) return max === 5 && v <= 10 ? `<em class="loi">Bài này chấm thang 5. ${vn(v)}/10 là ${vn(lam2(v / 2))}/5.</em> <button type="button" class="linkish" data-dt-doi5="${k}">Đổi thành ${vn(lam2(v / 2))}</button>` : `<em class="loi">Điểm cao nhất là ${max}. Em xem lại dấu phẩy.</em>`;
    return [c.hs && c.hs[k] ? `Nhân ${c.hs[k]}` : "", max === 5 ? (v == null ? "chấm thang 5" : `bằng ${vn(lam2(v * 2))}/10 ở lớp`) : ""].filter(Boolean).join(" · "); };
  const tbChu = (c, s) => s == null ? "–" : vn1(len1(keHoach(c, { kv: d.kv }, s).tbCan));
  const kvChu = () => { const x = KHU_VUC[d.kv]; return !x ? "Chọn trường em học lâu nhất để cộng điểm" : `${x[0]}, ${x[1] ? `cộng tối đa ${vn(uuTien(cachXet(d.cach), 0, d.kv))} trên thang ${cachXet(d.cach).thang}` : "không có điểm cộng"}`; };
  const luaTHPT = () => { const chon = timTHPT(d.thpt)?.[2] === d.kv ? d.thpt : d.kv ? "kv" + d.kv : "", o1 = (v, ten) => `<option value="${v}"${v === chon ? " selected" : ""}>${esc(ten)}</option>`;
    return o1("", "Chọn trường của em") + TRUONG_THPT.map(([vung, ds]) => `<optgroup label="${esc(vung)}">${ds.map(([ma, ten, kv]) => o1(ma, `${ten} · ${KHU_VUC[kv][0]}`)).join("")}</optgroup>`).join("") + `<optgroup label="Trường khác, chọn khu vực">${["1", "2nt", "2", "3"].map(k => o1("kv" + k, KHU_VUC[k][0])).join("")}</optgroup>`; };
  const NG_GON = 6; let ngMo = false;   // trên 6 ngành thì điện thoại chỉ hiện 5 ngành đầu và ngành đang chọn
  function ve() {
    const c = cachXet(d.cach), t = TRUONG_THI[c.truong], cach = CACH_XET.filter(x => x.truong === c.truong); d.nganh = (timNganh(c, d.nganh) || c.nganh[0])[0];
    const cham = o.diemCham ? o.diemCham() || {} : {};
    const o1 = (k, ten, max, loai) => { const g = cham[loai] && lam2(cham[loai] / 10 * max); return `<label><span>${esc(ten)}<small data-dt-phu="${k}">${phuChu(c, k, max)}</small>${g ? `<button type="button" class="linkish" data-dt-dung="${k}" data-v="${vn(g)}">Điểm anh chị chấm: ${vn(g)}${max === 10 ? "" : "/" + max} · dùng</button>` : ""}</span><span class="dt-o"><input data-dd="${k}" inputmode="decimal" maxlength="5" autocomplete="off" placeholder="–" value="${esc(d[k] ?? "")}"><small>/${max}</small></span></label>`; };
    const luuY = [["Văn hoá", t.y.vh], ["Bài vẽ", t.y.ve], ["Dự kiến 2027", t.y.moi]].map(([ten, ds]) => [ten, cuaKhoi(c, ds)]).filter(x => x[1].length);
    box.innerHTML = `<div class="dt-cot"><div>
      <section class="dt-b"><h3><i><span>1</span></i>Em thi trường nào?</h3>
        <div class="dt-tr" role="group" aria-label="Chọn trường">${Object.entries(TRUONG_THI).map(([ma, x]) => `<button type="button" data-dt-truong="${ma}" aria-pressed="${ma === c.truong}" style="--c:${x.mau}"><i class="tr">${ma}</i><span>${esc(x.ten)}</span></button>`).join("")}</div>
        ${cach.length > 1 ? `<div class="dt-kh" role="group" aria-label="Chọn khối">${cach.map(x => `<button type="button" class="tab" data-dt-cach="${x.id}" aria-pressed="${x === c}"><span>${esc(tenKhoi(x))}</span></button>`).join("")}</div>` : ""}
        <details class="dt-luuy"${rong() ? " open" : ""}><summary>Cách tính điểm và lưu ý khi thi</summary><p class="dt-ct"><span>Tổ hợp ${esc(c.th)}</span><b>${esc(c.cong)}</b><small>Thang ${c.thang}${c.san ? ` · mỗi bài vẽ từ ${vn(c.san)}/10 trở lên` : ""}</small></p>${luuY.map(([ten, ds]) => `<h4>${ten}</h4><ul>${ds.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`).join("")}<a class="dt-nguon" href="${t.nguon}" target="_blank" rel="noopener">Xem thông báo gốc ↗</a></details></section>
      <section class="dt-b"><h3><i><span>2</span></i>Ngành em muốn vào</h3>
        <div class="dt-ng${!ngMo && c.nganh.length > NG_GON ? " gon" : ""}" role="group" aria-label="Chọn ngành"><p class="dt-ng-h" aria-hidden="true"><span>Ngành</span><span>Điểm chuẩn 2026</span><span>Trung bình cần, thang 10</span></p>
        ${c.nganh.map(([ten, s, ghi]) => `<button type="button" data-dt-nganh="${esc(ten)}" aria-pressed="${ten === d.nganh}"><span><b>${esc(ten)}</b>${ghi ? `<small>${esc(ghi)}</small>` : ""}<em data-dt-so="${esc(ten)}"></em></span><b class="num">${s == null ? "Chưa có" : vn2(s)}</b><span class="num"><i data-dt-tb="${esc(ten)}">${tbChu(c, s)}</i></span></button>`).join("")}</div>${!ngMo && c.nganh.length > NG_GON ? `<button type="button" class="linkish dt-them" data-dt-them>Xem tất cả ${c.nganh.length} ngành</button>` : ""}</section></div><div>
      <section class="dt-b"><h3><i><span>3</span></i>Điểm của em</h3><p class="muted">Môn nào chưa có điểm thì để trống.</p>
        <div class="dt-nhap"><p class="dt-nhom"><b>Văn hoá</b><span>${esc(c.laVh)}</span></p>${c.vh.map(([k, ten, loai]) => o1(k, ten, 10, loai)).join("")}
        <p class="dt-nhom"><b>Bài vẽ</b></p>${c.ve.map(x => o1(...x)).join("")}
        <p class="dt-nhom"><b>Ưu tiên khu vực</b></p>
        <label class="dt-thpt"><span>Trường THPT của em<small data-dt-phu="kv">${kvChu()}</small></span><select data-dt-kv>${luaTHPT()}</select></label></div></section>
      <section class="dt-b dt-kq" role="status" aria-live="polite"></section></div>
      <section class="dt-b dt-muc" aria-labelledby="dt-muc-t"></section></div>`;
    box.dataset.cach = c.id; ketQua();
    box.querySelectorAll("[data-dt-truong]").forEach(b => b.onclick = () => { if (b.dataset.dtTruong === c.truong) return; d.cach = goiYCachXet(b.dataset.dtTruong, c.khoi); doi(`[data-dt-truong="${b.dataset.dtTruong}"]`); });
    { const b = box.querySelector("[data-dt-them]"); if (b) b.onclick = () => { ngMo = true; box.querySelector(".dt-ng").classList.remove("gon"); b.remove(); }; }
    box.querySelectorAll("[data-dt-cach]").forEach(b => b.onclick = () => { d.cach = b.dataset.dtCach; doi(`[data-dt-cach="${d.cach}"]`); });
    box.querySelectorAll("[data-dt-nganh]").forEach(b => b.onclick = () => { d.nganh = b.dataset.dtNganh; o.luu(d); box.querySelectorAll("[data-dt-nganh]").forEach(x => x.setAttribute("aria-pressed", x === b)); ketQua(); });
    box.querySelectorAll("[data-dd]").forEach(el => el.oninput = () => { const k = el.dataset.dd, max = (c.ve.find(x => x[0] === k) || [0, 0, 10])[2]; d[k] = el.value.replace(/[^\d.,]/g, ""); if (el.value !== d[k]) el.value = d[k];
      const qua = so(d[k]) > max; qua ? el.setAttribute("aria-invalid", "true") : el.removeAttribute("aria-invalid"); box.querySelector(`[data-dt-phu="${k}"]`).innerHTML = phuChu(c, k, max); o.luu(d); ketQua(); });
    box.querySelector("[data-dt-kv]").onchange = e => { const v = e.target.value, t = timTHPT(v); d.thpt = t ? v : ""; d.kv = t ? t[2] : v.replace("kv", ""); o.luu(d); box.querySelector('[data-dt-phu="kv"]').textContent = kvChu();
      c.nganh.forEach(([ten, s]) => { box.querySelector(`[data-dt-tb="${CSS.escape(ten)}"]`).textContent = tbChu(c, s); }); ketQua(); };
    box.querySelector(".dt-nhap").onclick = e => { const b = e.target.closest("[data-dt-doi5]"); if (!b) return; e.preventDefault(); const i = box.querySelector(`[data-dd="${b.dataset.dtDoi5}"]`); i.value = vn(lam2(so(i.value) / 2)); i.oninput(); i.focus(); };
    box.querySelectorAll("[data-dt-dung]").forEach(b => b.onclick = e => { e.preventDefault(); const i = box.querySelector(`[data-dd="${b.dataset.dtDung}"]`); i.value = b.dataset.v; i.oninput(); });
  }
  // Đổi trường: điểm bài vẽ quy theo thang mới (4/5 thành 8/10)
  function doi(chon) {
    const cu = box.dataset.cach && cachXet(box.dataset.cach), c = cachXet(d.cach);
    if (cu) c.ve.forEach(([k, , max]) => { const x = cu.ve.find(v => v[0] === k), v = so(d[k]); if (x && v != null && v <= x[2] && x[2] !== max) d[k] = String(lam2(v / x[2] * max)).replace(".", ","); });
    d.nganh = ""; ve(); o.luu(d); box.querySelector(chon)?.focus({ preventScroll: true });
  }
  // Thang điểm bài vẽ của lớp; mốc em đang nhắm tới được tô sáng
  let mucMo = rong();   // điện thoại gập sẵn cho ngắn trang
  const bangMuc = c => `<details${mucMo ? " open" : ""}><summary id="dt-muc-t">Mỗi mức điểm là bài như thế nào?</summary><div>${c.ve.map(([k, ten, max, loai]) => { const co = so(d[k]), toi = co == null || co > max ? -1 : bacVe(co / max * 10);
    return `<div><h4>${esc(ten)}</h4><ol>${LOI_VE[loai].map(([viec], i) => `<li${i === toi ? ' class="dang" aria-current="step"' : i < toi ? ' class="qua"' : ""}><span class="num">${thangMon({ max }, MOC_VE[i])}${max === 10 ? " điểm" : ""}</span><b>${esc(viec)}</b>${i === toi ? "<em>Mốc tiếp theo của em</em>" : ""}</li>`).join("")}</ol></div>`; }).join("")}</div></details>`;
  const motMon = (m, phai) => { const l = loiKhuyen(m), g = m.laVe && o.moMon ? o.moMon(m.loai, m.co) : null;
    return `<li><details><summary><span class="dt-ten"><b>${esc(m.ten)}</b><span class="num">${phai}</span></span></summary><p class="dt-viec">${l.moc ? `<span class="num">Muốn lên ${thangMon(m, l.moc)}</span>` : ""}<b>${esc(l.ten)}</b></p><p class="dt-khuyen">${esc(l.cach)}</p>${l.sau.length ? `<p class="dt-sau">Rồi ${l.sau.map(x => `lên ${thangMon(m, x.moc)}: ${esc(x.ten[0].toLowerCase() + x.ten.slice(1))}`).join("; ")}.</p>` : ""}${g ? `<button type="button" class="linkish" data-dt-mon="${m.k}">Mở giáo trình ${esc(g.ten)} →</button>` : ""}</details></li>`; };
  function ketQua() {
    const c = cachXet(d.cach), nganh = timNganh(c, d.nganh), chuan = nganh[1], r = keHoach(c, d, chuan), kq = box.querySelector(".dt-kq");
    { const m = box.querySelector(".dt-muc"); m.innerHTML = bangMuc(c); m.firstChild.ontoggle = e => { mucMo = e.target.open; }; }
    c.nganh.forEach(([ten, s]) => { const e = box.querySelector(`[data-dt-so="${CSS.escape(ten)}"]`), x = r.trong.length || s == null ? null : keHoach(c, d, s); e.textContent = !x ? "" : x.du ? "Đủ điểm" : x.con ? `Thiếu ${vn2(x.con)}` : "Chưa qua điểm sàn"; e.className = x ? x.du ? "du" : "thieu" : ""; });
    const dau = `<h3><i><span>4</span></i>Em cần thêm gì để đỗ?</h3>`;
    if (r.chuaCo) {   // ngành mới đổi khối: không có điểm chuẩn để so, chỉ báo tổng điểm và môn nên nâng
      const cs = c.nganh.map(n => n[1]).filter(x => x != null), thieu = r.trong.length;
      kq.innerHTML = dau + `<p class="dt-bao">${esc(d.nganh)} mới chuyển sang ${esc(c.khoi)} từ kỳ 2027 nên chưa có điểm chuẩn. Tham khảo: năm 2026 các ngành ${esc(c.khoi)} của trường lấy từ ${vn2(Math.min(...cs))} đến ${vn2(Math.max(...cs))}/${c.thang}.</p>`
        + (thieu ? `<p class="muted">Nhập đủ điểm để xem tổng điểm và môn nên nâng trước.</p>` : `<div class="dt-tong"><p><span>Tổng điểm của em</span><b class="num">${vn2(r.hienTai)}</b><small>/${c.thang}</small></p></div>
        ${r.hutVe ? `<p class="dt-bao">Phần vẽ của em mới ${vn1(r.tongVe)}. ${KHU_VUC[d.kv][0]} phải từ ${r.sanTong} điểm trường mới xét.</p>` : ""}
        ${r.nang.length ? `<h4>Nên nâng theo thứ tự này</h4><ol class="dt-nang">${r.nang.map(m => motMon(m, `Từ ${thangMon(m, m.co)} lên <b>${thangMon(m, m.can)}</b>`)).join("")}</ol>` : `<p>Các môn đều từ 7 trở lên. Em giữ nhịp và nâng thêm bài vẽ.</p>`}`);
      kq.querySelectorAll("[data-dt-mon]").forEach(b => b.onclick = () => { const m = r.mon.find(x => x.k === b.dataset.dtMon); o.moMon(m.loai, m.co)?.mo(); });
      return;
    }
    if (r.trong.length) {
      const het = r.trong.length === r.mon.length;
      kq.innerHTML = dau + (r.can == null ? `<p>Với điểm đã nhập, các môn còn lại đạt tối đa cũng chưa đủ ${vn2(chuan)} điểm của ngành ${esc(d.nganh)}. Em cần nâng môn đã nhập hoặc chọn ngành khác.</p>`
        : `<p>${het ? `Để đỗ <b>${esc(d.nganh)}</b>, mỗi môn cần trung bình <b class="dt-to num">${vn1(len1(r.tbCan))}</b>/10.` : `Để đỗ <b>${esc(d.nganh)}</b> (${vn2(chuan)}), các môn còn lại cần:`}</p>
        <ul class="dt-can">${r.trong.map(m => `<li><span>${esc(m.ten)}</span><b class="num">${thangMon(m, len1(r.can))}</b></li>`).join("")}</ul><p class="muted">Nhập đủ điểm để web chỉ ra môn nên nâng trước.</p>`);
      return;
    }
    const pt = x => Math.max(0, Math.min(100, x / c.thang * 100)), khac = truongKhac(c, d), toiVh = c.tinh(Object.fromEntries([...c.vh.map(([k]) => [k, 10]), ...c.ve.map(([k]) => [k, 0])]));
    const giu = r.mon.filter(m => m.laVe && !r.nang.some(x => x.k === m.k));
    const ten = r.du ? "Em đủ điểm đỗ, dư" : r.con ? "Em còn thiếu" : "Chưa qua điểm sàn";
    kq.innerHTML = dau + `<div class="dt-tong dt-chinh ${r.du ? "du" : "thieu"}"><p><span>${ten}</span><b class="num">${r.du ? vn2(r.duThem) : r.con ? vn2(r.con) : esc(r.duoiSan.map(m => m.ten).join(", ") || "Bài vẽ")}</b>${r.du || r.con ? "<small>điểm</small>" : ""}</p>
        <div class="dt-thanh" role="img" aria-label="Em ${vn2(r.hienTai)}, điểm chuẩn ${vn2(chuan)}"><i style="width:${pt(r.hienTai)}%"></i><u style="left:${pt(chuan)}%"></u></div>
        <p class="dt-moc"><span>Em có <b class="num">${vn2(r.hienTai)}</b></span><span>Cần <b class="num">${vn2(chuan)}</b></span></p></div>
      ${r.uuTien ? `<p class="dt-tb">Ưu tiên ${KHU_VUC[d.kv][0]} <b class="num">+${vn2(r.uuTien)}</b> đã cộng vào tổng điểm.</p>` : ""}
      ${c.sanTong && r.tongVe < (r.sanTong ?? c.sanTong[2]) ? `<p class="dt-bao">${c.ve[0][2] === 5 ? "(MT1 + MT2) × 2 của em" : "Hai bài vẽ cộng lại"} mới ${vn1(r.tongVe)}. ${r.sanTong ? `${KHU_VUC[d.kv][0]} phải từ ${r.sanTong} điểm trường mới xét.` : `Trường chỉ xét khi từ ${c.sanTong[0]} (KV1), ${c.sanTong[1]} (KV2) hoặc ${c.sanTong[2]} (KV3) điểm.`}</p>` : ""}
      ${r.nang.length ? `<h4>${r.du ? "Nâng thêm cho chắc" : "Em cần nâng"}</h4><p class="dt-cham">Chạm vào môn để xem cách ôn</p><ol class="dt-nang">${r.nang.map(m => motMon(m, `Từ ${thangMon(m, m.co)} lên <b>${thangMon(m, m.can)}</b>`)).join("")}</ol>
        ${r.du ? "" : `<p class="dt-neu">Nâng đủ thì em được <b class="num">${vn2(r.neuNang)}</b>, ${r.neuNang - chuan >= .5 ? "đỗ và có dư" : "vừa đủ đỗ"}.</p>`}` : ""}
      ${giu.length ? `<h4>${"Muốn bài vẽ cao hơn"}</h4><ol class="dt-nang">${giu.map(m => motMon(m, `Đang được <b>${thangMon(m, m.co)}</b>`)).join("")}</ol>` : ""}
      ${bangTB(c, d, o.lan ? o.lan() : [])}
      ${khac.length ? `<details class="dt-luuy"><summary>Điểm này đủ vào ${khac.length} ngành ở trường khác</summary><ul class="dt-khac">${khac.slice(0, 8).map(x => `<li><i class="tr" style="--c:${TRUONG_THI[x.truong].mau}">${x.truong}</i><span>${esc(x.ten)}</span><b class="num">${vn2(x.chuan)}${x.thang === 30 ? "" : "/" + x.thang}</b></li>`).join("")}</ul><p class="muted">Tính ước, vì mỗi trường ra đề và chấm riêng.${c.khoi === "Khối V" ? "" : " Mỹ thuật Việt Nam và Sư phạm Nghệ thuật chỉ xét Văn."}</p></details>` : ""}
      <p class="dt-tiep"><a class="btn small" href="#lich-thi">Xem ngày thi</a><a class="btn small" href="#lo-trinh">Xem lộ trình học</a></p>`;
    nhoTB(kq); kq.querySelectorAll("[data-dt-mon]").forEach(b => b.onclick = () => { const m = r.mon.find(x => x.k === b.dataset.dtMon); o.moMon(m.loai, m.co)?.mo(); });
  }
  ve();
  return { khoi(k) { const c = cachXet(d.cach); if (c.khoi === "Khối " + k) return; d.cach = (CACH_XET.find(x => x.truong === c.truong && x.khoi === "Khối " + k) || CACH_XET.find(x => x.khoi === "Khối " + k)).id; doi("[data-dt-truong]"); },
    ve(moi) { if (moi) d = { ...d, ...chuyenKhoi(moi) }; if (!box.contains(document.activeElement) || !document.activeElement.matches("input")) ve(); } };
}

/* ---------- Trung bình chi tiết ---------- */
// Mỗi môn: co (thang 10), gop (điểm góp vào tổng, đã nhân hệ số), toi (góp tối đa), tbLan (trung bình các lần đã lưu, thang 10).
// Trung bình nhóm và trung bình chung tính theo hệ số của trường: góp được chia góp tối đa, quy về thang 10. Nhóm chưa đủ điểm thì null.
export const LAN_TB = 5;
export function chiTietTB(c, d, lan = []) {
  const ds = lan.filter(x => x.cach === c.id).slice(0, LAN_TB), tat = [...c.vh.map(([k, ten]) => [k, ten, 10, false]), ...c.ve.map(([k, ten, max]) => [k, ten, max, true])];
  const rieng = (k, v) => c.tinh(Object.fromEntries(tat.map(([x]) => [x, x === k ? v : 0])));
  const mon = tat.map(([k, ten, max, laVe]) => { const v = so(d[k]), co = v == null || v > max ? null : v, cu = ds.map(x => (x.diem || {})[k]).filter(x => typeof x === "number");
    return { k, ten, max, laVe, co: co == null ? null : co / max * 10, gop: co == null ? null : lam2(rieng(k, co)), toi: lam2(rieng(k, max)), tbLan: cu.length ? cu.reduce((a, b) => a + b, 0) / cu.length / max * 10 : null }; });
  const nhom = (m, o) => m.some(x => x[o] == null) ? null : m.reduce((a, x) => a + (o === "co" ? x.gop : x.tbLan / 10 * x.toi), 0) / m.reduce((a, x) => a + x.toi, 0) * 10;
  const vh = mon.filter(m => !m.laVe), ve = mon.filter(m => m.laVe), ba = o => ({ vh: nhom(vh, o), ve: nhom(ve, o), chung: nhom(mon, o) });
  return { mon, nay: ba("co"), lan: ba("tbLan"), soLan: ds.length, tongLan: ds.length ? lam2(ds.reduce((a, x) => a + x.tong, 0) / ds.length) : null };
}
// Bảng cho học viên tự soát: điểm × hệ số = được bao nhiêu, cộng dần tới tổng, rồi so với điểm chuẩn.
let moTB = false;   // đang mở phần cách tính thì gõ điểm vẫn giữ mở
const nhoTB = el => { const e = el.querySelector(".tb-gap"); if (e) e.ontoggle = () => { moTB = e.open; }; };
function bangTB(c, d, lan) {
  const t = chiTietTB(c, d, lan), nhieu = t.soLan > 1; if (t.mon.every(m => m.co == null) && !nhieu) return "";
  const chuan = (timNganh(c, d.nganh) || [])[1], du = t.mon.every(m => m.gop != null), cong = (ds, k) => ds.reduce((a, m) => a + m[k], 0), gon = v => vn2(v).replace(/,?0+$/, "");
  const coHs = t.mon.some(m => Math.abs(m.toi / m.max - 1) > 1e-6), diem = (m, co) => gon(lam2(co / 10 * m.max));
  const hang = (lop, ten, phu, so) => `<tr class="${lop}"><th scope="row">${ten}${phu ? `<small>${phu}</small>` : ""}</th><td class="num">${so}</td></tr>`;
  const mon = m => hang("", esc(m.ten), [m.co == null ? "chưa có điểm" : coHs ? `${diem(m, m.co)} điểm × ${gon(m.toi / m.max)}` : "", nhieu && m.tbLan != null ? `${t.soLan} lần gần đây: ${diem(m, m.tbLan)}` : ""].filter(Boolean).join("<br>"), m.gop == null ? "–" : vn2(m.gop));
  const nhom = (ds, ten) => ds.length ? hang("tb-nhom", ten, "", `${ds.some(m => m.gop == null) ? "–" : vn2(cong(ds, "gop"))}<small>/${gon(cong(ds, "toi"))}</small>`) + ds.map(mon).join("") : "";
  const goc = du ? lam2(cong(t.mon, "gop")) : null, uu = du ? uuTien(c, goc, d.kv) : 0, tong = du ? lam2(goc + uu) : null, dat = tong >= chuan;
  return `<details class="tb-gap"${moTB ? " open" : ""}><summary>Xem cách tính điểm của em</summary><table class="tb-bang">${coHs ? "<caption><small>Điểm em × hệ số = điểm được tính</small></caption>" : ""}<tbody>${nhom(t.mon.filter(m => !m.laVe), "Văn hoá")}${nhom(t.mon.filter(m => m.laVe), "Bài vẽ")}${uu ? hang("tb-uu", `Ưu tiên ${KHU_VUC[d.kv][0]}`, "", "+" + vn2(uu)) : ""}${hang("tb-chung", "Tổng của em", [t.nay.chung == null ? "" : `trung bình ${vn1(t.nay.chung)}/10`, nhieu ? `${t.soLan} lần gần đây: ${vn2(t.tongLan)}` : ""].filter(Boolean).join("<br>"), `${du ? vn2(tong) : "–"}<small>/${c.thang}</small>`)}${du && chuan != null ? hang("tb-chuan", "Điểm chuẩn 2026", esc(d.nganh), vn2(chuan)) + hang(dat ? "tb-du" : "tb-thieu", dat ? "Em đang dư" : "Em còn thiếu", "", vn2(Math.abs(lam2(chuan - tong)))) : ""}</tbody></table></details>`;
}

/* ---------- Tổng quan học viên: tính điểm nhanh và lưu từng lần thi thử ---------- */
export const LAN_TOI_DA = 20;
// Một lần lưu: giữ đủ điểm từng môn để sau này xem lại. Chưa đủ môn hoặc gõ quá thang thì trả null
export function lanDiem(d, luc) {
  d = chuyenKhoi(d); const c = cachXet(d && d.cach), n = c && timNganh(c, d.nganh); if (!n) return null;
  const r = keHoach(c, d, n[1]); if (r.trong.length) return null;
  return { luc, cach: c.id, nganh: n[0], kv: d.kv || "", tong: r.hienTai, thang: c.thang, diem: Object.fromEntries([...c.vh, ...c.ve].map(([k]) => [k, so(d[k])])) };
}
// o: { lay() → mục tiêu đang có, luu(d), lan() → các lần đã lưu (mới nhất trước), luuLan(ds), goiY(), bao(chữ, hoàn tác) }
export function taoDiemNhanh(o) {
  const el = document.createElement("div"); el.className = "dn"; let d = {};
  const mon = c => [...c.vh.map(([k, ten]) => [k, ten, 10]), ...c.ve.map(([k, ten, max]) => [k, ten, max])];
  // Trung bình điểm anh chị chấm ở lớp cho đúng loại bài vẽ, bấm là điền vào ô
  const cham = (k, max) => { const v = cachXet(d.cach).ve.find(x => x[0] === k), tb = v && o.diemCham && (o.diemCham() || {})[v[3]]; return tb ? `<button type="button" class="linkish" data-dn-cham="${k}" data-v="${vn(lam2(tb / 10 * max))}">Ở lớp trung bình ${vn1(tb)}/10, dùng</button>` : ""; };
  const ngay = t => new Date(t).toLocaleDateString("vi-VN", { day: "numeric", month: "numeric", year: "2-digit" });
  function ketQua() {
    const c = cachXet(d.cach), kq = el.querySelector(".dn-kq"), nut = el.querySelector("[data-dn-luu]"); if (!c || !kq) return;
    const m = tomTatMucTieu(d), qua = mon(c).filter(([k, , max]) => so(d[k]) > max); nut.disabled = !!qua.length || m.hienTai == null;
    kq.innerHTML = qua.length ? `${esc(qua[0][1])} chấm thang ${qua[0][2]}. Em xem lại điểm vừa gõ.`
      : m.hienTai == null ? m.chuan == null ? "Ngành mới chuyển khối từ 2027, chưa có điểm chuẩn. Nhập đủ điểm để biết tổng." : `Điểm chuẩn ${vn2(m.chuan)}/${m.thang}, mỗi môn cần trung bình <b class="num">${vn1(len1(m.tbCan))}</b>. Nhập đủ điểm để biết còn thiếu bao nhiêu.`
      : `<b class="num to">${vn2(m.hienTai)}</b>/${m.thang} · ${m.chuan == null ? "chưa có điểm chuẩn Khối V để so" : m.du ? m.duThem ? `dư <b class="num">${vn2(m.duThem)}</b> điểm` : "vừa đủ điểm chuẩn" : m.con ? `còn thiếu <b class="num">${vn2(m.con)}</b> điểm` : "bài vẽ chưa qua điểm sàn"}.${m.yeu ? ` Nâng trước: <b>${esc(m.yeu.ten)}</b> lên ${m.yeu.can}.` : ""}`;
    el.querySelector(".dn-tb").innerHTML = qua.length ? "" : bangTB(c, d, o.lan()); nhoTB(el);
  }
  function veLan() {
    const ds = o.lan(), ul = el.querySelector(".dn-lan");
    ul.innerHTML = ds.slice(0, 5).map((x, i) => { const cu = ds.slice(i + 1).find(y => y.cach === x.cach), lech = cu ? lam2(x.tong - cu.tong) : 0;
      return `<li><span><b>${esc(x.nganh)}</b><small>${ngay(x.luc)}</small></span><span><b class="num">${vn2(x.tong)}/${x.thang}</b>${lech ? `<em class="num ${lech > 0 ? "len" : "xuong"}">${lech > 0 ? "tăng" : "giảm"} ${vn2(Math.abs(lech))}</em>` : ""}</span><button type="button" data-dn-xoa="${x.luc}" aria-label="Xoá lần ${ngay(x.luc)}">✕</button></li>`; }).join("");
    ul.hidden = !ds.length;
  }
  function ve(dangGo) {
    if (dangGo) return veLan();   // đang gõ thì không vẽ lại ô
    d = { ...(chuyenKhoi(o.lay()) || {}) }; const c = cachXet(d.cach), n = c && timNganh(c, d.nganh), g = o.goiY ? goiYCachXet(o.goiY().truong, o.goiY().khoi) : "";
    const cac = g ? [...CACH_XET].sort((a, b) => (b.id === g) - (a.id === g)) : CACH_XET;   // trường trong hồ sơ của em lên đầu
    el.innerHTML = `<select data-dn-nganh aria-label="Trường, ngành em muốn vào"><option value="">Chọn trường, ngành</option>${cac.map(x => `<optgroup label="${esc(x.ten)}">${x.nganh.map(y => `<option value="${x.id}|${esc(y[0])}"${x === c && y === n ? " selected" : ""}>${esc(y[0])} · ${x.truong}${y[1] == null ? "" : ` · ${vn2(y[1])}`}</option>`).join("")}</optgroup>`).join("")}</select>
      ${n ? `<div class="dn-o">${mon(c).map(([k, ten, max]) => `<label>${esc(ten)}<span><input data-dn="${k}" inputmode="decimal" maxlength="5" autocomplete="off" placeholder="–" value="${esc(d[k] ?? "")}"><small>/${max}</small></span>${cham(k, max)}</label>`).join("")}</div><p class="dn-kq" role="status"></p><div class="dn-tb"></div><button type="button" class="btn primary" data-dn-luu>Lưu điểm lần này</button>` : `<p class="muted">Chọn ngành rồi nhập điểm thi thử, web tính tổng và cho biết còn thiếu bao nhiêu.</p>`}<ul class="dn-lan" aria-label="Các lần đã lưu"></ul>`;
    ketQua(); veLan();
  }
  el.addEventListener("change", e => { if (!e.target.matches("[data-dn-nganh]")) return; const [cach, nganh] = e.target.value.split("|"); if (!cach) return ve();
    const cu = cachXet(d.cach), c = cachXet(cach), giu = { kv: d.kv, thpt: d.thpt }, ten = Object.fromEntries(cu ? mon(cu).map(x => [x[0], x]) : []);
    // cùng môn thì giữ điểm, bài vẽ khác thang thì đổi theo thang mới; môn khác tên thì để trống
    d = { ...Object.fromEntries(mon(c).map(([k, t, max]) => { const v = so(d[k]), x = ten[k]; return [k, x && v != null && (cu === c || c.ve.some(y => y[0] === k && cu.ve.some(z => z[0] === k && z[3] === y[3])) || x[1] === t) ? String(lam2(v / x[2] * max)).replace(".", ",") : ""]; })), kv: giu.kv || "", thpt: giu.thpt || "", cach, nganh };
    o.luu(d); ve(); });
  el.addEventListener("input", e => { const k = e.target.dataset.dn; if (!k) return; const v = e.target.value.replace(/[^\d.,]/g, ""); if (v !== e.target.value) e.target.value = v; d[k] = v;
    const max = mon(cachXet(d.cach)).find(x => x[0] === k)[2]; so(v) > max ? e.target.setAttribute("aria-invalid", "true") : e.target.removeAttribute("aria-invalid"); o.luu({ ...d }); ketQua(); });
  el.addEventListener("click", e => { const x = e.target.closest("[data-dn-xoa]"), cu = o.lan();
    const ch = e.target.closest("[data-dn-cham]"); if (ch) { e.preventDefault(); const i = el.querySelector(`[data-dn="${ch.dataset.dnCham}"]`); i.value = ch.dataset.v; i.dispatchEvent(new Event("input", { bubbles: true })); return; }
    if (x) { o.luuLan(cu.filter(y => String(y.luc) !== x.dataset.dnXoa)); veLan(); ketQua(); return; }
    if (!e.target.closest("[data-dn-luu]")) return; const l = lanDiem(d, Date.now()); if (!l) return;
    o.luuLan([l, ...cu].slice(0, LAN_TOI_DA)); veLan(); ketQua(); });
  return { el, ve };
}
