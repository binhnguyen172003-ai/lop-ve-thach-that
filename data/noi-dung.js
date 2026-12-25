// =====================================================================
//  NỘI DUNG HAY THAY ĐỔI CỦA WEB  —  sửa file này là đủ cho đa số việc
// ---------------------------------------------------------------------
//  Quy tắc an toàn khi sửa:
//   • Chỉ sửa chữ nằm GIỮA hai dấu ngoặc kép "…".
//   • Giữ nguyên dấu phẩy , ở cuối mỗi dòng và các dấu { } [ ].
//   • Ngày viết theo dạng "năm-tháng-ngày", ví dụ "2027-05-23".
//   • Muốn ẩn một dòng: thêm // ở đầu dòng đó.
// =====================================================================


// ---------- 1. LIÊN HỆ (hiện ở mục Đăng ký và trang Tài khoản) ----------
export const LIEN_HE = {
  sdt: "0328 193 134",                      // số gọi điện hiện trên web
  zalo: "0333684003",                       // số Zalo nhận tin tư vấn, viết liền (nút Zalo mở đúng số này)
  zaloHienThi: "0333 684 003",              // số Zalo hiện cho người xem đọc
  zaloLink: "", // để trống: nút Zalo mở thẳng khung chat với số ở trên (zalo.me/số). Link mã QR cũ không mở được chat trên điện thoại
  email: "lopvedreamerstt@gmail.com",
  // map: link Google Maps của cơ sở (dán link rút gọn maps.app.goo.gl/… nếu có). Trên web chỉ hiện chữ "Chỉ đường".
  coSo: [
    { ten: "Cơ sở 1 · Bình Phú", diaChi: "Nủa, Bình Phú, Thạch Thất, Hà Nội", map: "https://maps.app.goo.gl/LVNWnV9cfMog7m438" },
    { ten: "Cơ sở 2 · Kim Quan", diaChi: "162 đường 84, Kim Quan, Thạch Thất, Hà Nội", map: "https://maps.app.goo.gl/2ZH4yuAM7piMcgRS7" },
  ],
  fanpage: "https://www.facebook.com/dreamersthachthat",   // dán link TRANG Facebook của lớp (https://www.facebook.com/ten-trang) để bài mới trên trang tự hiện ở web. Nhóm và trang cá nhân không dùng được.
  instagram: { ten: "@lop_ve_thach_that", link: "https://www.instagram.com/lop_ve_thach_that/" },
  pinterest: { link: "https://www.pinterest.com/LOVE_OF_B1/" },
};

// ---------- MẠNG XÃ HỘI (băng thẻ tự xoay ở mục Bài vẽ học viên + dòng liên hệ cuối trang) ----------
// loai: tiktok | facebook | instagram | pinterest | youtube (để chọn biểu tượng). Để trống link = ẩn thẻ đó.
export const MANG_XA_HOI = [
  { loai: "tiktok",    ten: "TikTok",        tk: "@vekhongvui17",        moTa: "Video vẽ, mẹo luyện thi mỗi tuần", nut: "Xem video",       link: "https://www.tiktok.com/@vekhongvui17" },
  { loai: "facebook",  ten: "Trang Facebook", tk: "Dreamers - Lớp vẽ Thạch Thất", moTa: "Tin tuyển sinh, lịch khai giảng", nut: "Theo dõi", link: "https://www.facebook.com/dreamersthachthat" },
  { loai: "facebook",  ten: "Nhóm Facebook", tk: "Cộng đồng lớp vẽ",     moTa: "Hỏi đáp, đăng bài, nhận nhận xét", nut: "Vào nhóm",        link: "https://www.facebook.com/groups/2675650145948124" },
  { loai: "instagram", ten: "Instagram",     tk: "@lop_ve_thach_that",   moTa: "Bài vẽ học viên mới nhất",         nut: "Xem bài vẽ",      link: "https://www.instagram.com/lop_ve_thach_that/" },
  { loai: "pinterest", ten: "Pinterest",     tk: "Lớp Vẽ Thạch Thất",    moTa: "Bộ sưu tập bài mẫu theo chủ đề",   nut: "Xem bộ sưu tập",  link: "https://www.pinterest.com/LOVE_OF_B1/" },
];

// ---------- SẢN PHẨM THÊM (hiện trong menu ☰ trên điện thoại) ----------
// link: dán link Google Drive (chia sẻ "Bất kỳ ai có link") hoặc "#mục-trên-web". Để trống = hiện "Sắp ra mắt".
// thongTin: ghi chú nội bộ cho anh chị, không hiện trên web.
export const SAN_PHAM = [
  {
    ten: "Khoá học nâng cao",
    moTa: "Video chân dung tham khảo cho học viên đã có nền",
    link: "#nang-cao",                 // video trong trang Khóa học riêng
    gia: "",
    thongTin: "Đối tượng, số buổi, lịch học, học phí, cách đăng ký",
  },
  {
    ten: "eBook",
    moTa: "Tài liệu bài tập và bài giảng dạng PDF",
    link: "#ebook",
    taiLieu: "",                      // Link Canva/PDF đã xuất bản; chưa có thì hiển thị đang cập nhật
    gia: "",
    thongTin: "Tên sách, số trang, nội dung chính, giá",
  },
];


// ---------- 2. LỊCH THI NĂNG KHIẾU ----------
// truong: mã trường để lọc (phải có trong BO_LOC_TRUONG bên dưới), hoặc "THPT".
// ngay:   ngày bắt đầu thi, dùng để đếm ngược.
// hienThi: chữ hiện trên web.
// chinhThuc: true khi trường đã công bố chính thức (web hiện nhãn "Chính thức"); bỏ trống = "Dự kiến".
// nguon: (không bắt buộc) link thông báo của trường, web hiện chữ "Nguồn" bấm được.
export const NAM_THI = 2027;

// Ngày lớp cập nhật lịch thi gần nhất (hiện trên web để học sinh biết lịch mới hay cũ).
export const LICH_THI_CAP_NHAT = "2026-12-06";

export const LICH_THI = [
  { truong: "XD",   ten: "ĐH Xây dựng Hà Nội",                          dot: "Đợt 1 · thủ tục 27/3", ngay: "2027-03-28", hienThi: "28/3", nguon: "https://tuyensinh.huce.edu.vn/huong-dan-thi-mon-nang-khieu-ky-tuyen-sinh-dai-hoc-nam-2027-6" },
  { truong: "QG",   ten: "ĐHQG Hà Nội · Trường KH Liên ngành & Nghệ thuật", dot: "Đợt 1",            ngay: "2027-04-04", hienThi: "4–5/4" },
  { truong: "QG",   ten: "ĐHQG Hà Nội · Trường KH Liên ngành & Nghệ thuật", dot: "Đợt 2",            ngay: "2027-05-09", hienThi: "9–10/5" },
  { truong: "XD",   ten: "ĐH Xây dựng Hà Nội",                          dot: "Đợt 2 · thủ tục 8/5", ngay: "2027-05-09", hienThi: "9/5", nguon: "https://tuyensinh.huce.edu.vn/huong-dan-thi-mon-nang-khieu-ky-tuyen-sinh-dai-hoc-nam-2027-6" },
  { truong: "SP",   ten: "ĐH Sư phạm Nghệ thuật TW",                    dot: "Đợt 1",                ngay: "2027-05-16", hienThi: "16–17/5" },
  { truong: "QG",   ten: "ĐHQG Hà Nội · Trường KH Liên ngành & Nghệ thuật", dot: "Đợt 3",            ngay: "2027-05-23", hienThi: "23–24/5" },
  { truong: "MTCN", ten: "ĐH Mỹ thuật Công nghiệp",                     dot: "Hình hoạ, bố cục màu", ngay: "2027-05-29", hienThi: "29–30/5", nguon: "https://mtud.edu.vn/thong-bao-ve-du-kien-thay-doi-trong-tuyen-sinh-dai-hoc-2027/" },
  { truong: "THPT", ten: "Thi tốt nghiệp THPT",                         dot: "Toàn quốc",            ngay: "2027-06-11", hienThi: "11–12/6" },
  { truong: "SP",   ten: "ĐH Sư phạm Nghệ thuật TW",                    dot: "Đợt 2",                ngay: "2027-06-15", hienThi: "15–16/6" },
  { truong: "HAU", ten: "ĐH Kiến trúc Hà Nội", dot: "Khối H", ngay: "2027-06-17", hienThi: "17–18/6", nguon: "https://hau.edu.vn/home_c08/Thong-bao-ke-hoach-to-chuc-thi-nang-khieu-nam-2027-cua-Truong-Dai-hoc-Kien-truc-Ha-Noi_n4942.html" },
  { truong: "HAU", ten: "ĐH Kiến trúc Hà Nội", dot: "Khối V", ngay: "2027-06-19", hienThi: "19–20/6", nguon: "https://hau.edu.vn/home_c08/Thong-bao-ke-hoach-to-chuc-thi-nang-khieu-nam-2027-cua-Truong-Dai-hoc-Kien-truc-Ha-Noi_n4942.html" },
];

// Các nút lọc theo trường, theo thứ tự hiện trên web.
export const BO_LOC_TRUONG = [
  { truong: "HAU",  ten: "ĐH Kiến trúc HN" },
  { truong: "MTCN", ten: "ĐH MTCN" },
  { truong: "XD",   ten: "ĐH Xây dựng" },
  { truong: "QG",   ten: "ĐHQG HN" },
  { truong: "SP",   ten: "SP Nghệ thuật TW" },
];


// ---------- 3. THỜI GIAN BIỂU ----------
// Môn học: "Hình hoạ", "Màu", "Mỹ thuật 2" hoặc "Mỹ thuật 2 – Hình hoạ".
// Lịch quản lý sửa trên web (Vận hành → Ca dạy) được ưu tiên hơn bản ở đây.
// Ngày viết: "T2", "T3", "T4", "T5", "T6", "T7", "CN".
export const CA_HOC = [
  { ma: "sang",  ten: "Sáng",  gio: "9h00–12h30" },
  { ma: "chieu", ten: "Chiều", gio: "14h30–17h30" },
  { ma: "toi",   ten: "Tối",   gio: "18h15–21h00" },
];

export const THOI_GIAN_BIEU = {
  "Cơ sở Bình Phú": {
    sang:  { CN: "Màu" },
    chieu: { CN: "Màu" },
    toi:   { T2: "Mỹ thuật 2 – Hình hoạ", T3: "Hình hoạ", T4: "Hình hoạ", T5: "Hình hoạ", T6: "Mỹ thuật 2 – Hình hoạ", T7: "Hình hoạ" },
  },
  "Cơ sở Kim Quan": {
    sang:  { CN: "Màu" },
    chieu: { CN: "Hình hoạ" },
    toi:   { T3: "Mỹ thuật 2", T5: "Màu", T6: "Hình hoạ", T7: "Màu", CN: "Màu" },
  },
};


// Đồ cần mang theo từng môn (hiện ở thẻ "Hôm nay học gì?"). Sửa cho đúng yêu cầu của lớp.
export const DO_MANG = {
  "Hình hoạ": "Bút chì, tẩy, giấy vẽ, kẹp giấy",
  "Màu": "Màu, cọ, bảng pha, giấy vẽ màu",
  "Mỹ thuật 2": "Bút chì, màu, giấy vẽ",
  "Mỹ thuật 2 – Hình hoạ": "Bút chì, tẩy, màu, giấy vẽ, kẹp giấy",
};


// Việc cần làm cuối mỗi buổi (giáo viên tick trước khi kết thúc ca, mục Vận hành → Trực nhật).
export const VIEC_CUOI_BUOI = [
  "Xếp mẫu tượng, khối, tĩnh vật về đúng kệ",
  "Thu bảng vẽ, giá vẽ về góc",
  "Lau bàn, quét sàn khu vẽ",
  "Đổ rác, thay túi rác mới",
  "Tắt điện, quạt, điều hoà; đóng cửa sổ, khoá cửa",
];

// Việc giáo viên xác nhận khi bấm Vào ca, Ra ca. Quản lý sửa trên web (Vận hành → Chấm công) thì web dùng bản đó.
export const VIEC_VAO_CA = ["Đã bày mẫu, tượng và chỉnh đèn", "Đã kê đủ ghế, giá vẽ, dụng cụ", "Không hút thuốc, không dùng điện thoại việc riêng trong ca"];
export const VIEC_RA_CA = ["Học viên đã về hết", "Đã xếp ghế, giá vẽ, mẫu về chỗ", "Đã quét lớp, đổ rác", "Đã tắt điện, quạt, điều hoà, khoá cửa"];

// Phiếu chấm mặc định khi tạo đề thi thử (mỗi dòng: [tiêu chí, điểm tối đa]). Giáo viên sửa được khi tạo đề.
export const TIEU_CHI_THI = {
  "Hình hoạ":   [["Bố cục", 2], ["Dựng hình, tỷ lệ", 3], ["Sắc độ, khối", 3], ["Tổng thể, chất cảm", 2]],
  "Bố cục màu": [["Bố cục", 3], ["Màu sắc", 3], ["Ý tưởng", 2], ["Kỹ thuật thể hiện", 2]],
  "Mỹ thuật 2": [["Bố cục", 3], ["Sắc độ", 3], ["Ý tưởng", 2], ["Tổng thể", 2]],
};


// ---------- 4. BÀI VẼ HỌC VIÊN (trang chủ) ----------
// Bước 1: đưa ảnh vào thư mục  assets/img/bai-ve/  (nên dưới 300KB).
// Bước 2: thêm một dòng bên dưới.
// loai: viết đúng một trong: "Cơ bản", "Hình hoạ người", "Tượng", "Màu", "Mỹ thuật 2"
// Khi chưa có ảnh nào, web hiện hình minh hoạ cho từng phần học.
// Ví dụ:
//   { anh: "assets/img/bai-ve/an-chan-dung.jpg", loai: "Hình hoạ người", hocVien: "Nguyễn Văn An", moTa: "Chân dung · 3 giờ" },
export const BAI_VE = [
  { anh: "assets/img/bai-ve/khang-mau.webp", loai: "Màu", hocVien: "Khang", moTa: "Bố cục màu" },
  { anh: "assets/img/bai-ve/linh-mau.webp", loai: "Màu", hocVien: "Linh", moTa: "Bố cục màu" },
  { anh: "assets/img/bai-ve/huyen-linh-mau.webp", loai: "Màu", hocVien: "Kiều Huyền Linh", moTa: "Bài mẫu trợ giảng · bố cục màu" },
  { anh: "assets/img/bai-ve/bao-tuong.webp", loai: "Tượng", hocVien: "Bảo", moTa: "Hình hoạ tượng cơ bản" },
  { anh: "assets/img/bai-ve/bao-sac-do.webp", loai: "Mỹ thuật 2", hocVien: "Bảo", moTa: "Bố cục sắc độ" },
  { anh: "assets/img/bai-ve/thuy-chan-dung.webp", loai: "Hình hoạ người", hocVien: "Thùy", moTa: "Chân dung" },
  { anh: "assets/img/bai-ve/nam-sac-do.webp", loai: "Mỹ thuật 2", hocVien: "Nam", moTa: "Bố cục sắc độ" },
];


// ---------- 5. BẢNG VÀNG THI NĂNG KHIẾU (trang chủ) ----------
// Mỗi dòng = một kết quả của một học viên ở một trường. Cùng một bạn đỗ nhiều trường thì viết nhiều dòng,
// web tự gộp lại, lấy điểm vẽ cao nhất để xếp hạng (điểm Phỏng vấn chỉ hiện, không dùng để xếp).
//   truong: mã trường, phải có trong TRUONG bên dưới.
//   diem:   { "Tên môn": điểm, ... }   — để trống {} nếu chỉ báo đỗ, chưa có điểm.
//   anh:    (không bắt buộc) ảnh chân dung, ví dụ "assets/img/bang-vang/ten.jpg"
export const TRUONG = {
  MTCN: { ten: "ĐH Mỹ thuật Công nghiệp", mau: "#d6332a" },
  HAU:  { ten: "ĐH Kiến trúc Hà Nội", mau: "#1f5fbf" },
  HUCE: { ten: "ĐH Xây dựng Hà Nội", mau: "#2a9d6f" },
  SIS:  { ten: "Trường KH Liên ngành & Nghệ thuật – ĐHQGHN", mau: "#e08a1e" },
  NUAE: { ten: "ĐH Sư phạm Nghệ thuật TW", mau: "#8a3fb5" },
};

export const BANG_VANG = [
  // Mùa thi 2026 — theo bộ thẻ "Vinh danh học viên xuất sắc"
  { nam: 2026, ten: "Nguyễn Hạnh Liên", truong: "MTCN", diem: { "Bố cục màu": 8.92, "Hình hoạ": 8.0 } },
  { nam: 2026, ten: "Lê Công Nghiêm", truong: "MTCN", diem: {  } },
  { nam: 2026, ten: "Nguyễn Thanh Trúc", truong: "MTCN", anh: "assets/img/bang-vang/2026-thanh-truc.jpg", diem: { "Bố cục màu": 9.0, "Hình hoạ": 7.0 } },
  { nam: 2026, ten: "Nguyễn Trọng Khôi", truong: "MTCN", diem: { "Bố cục màu": 7.0, "Hình hoạ": 8.75 } },
  { nam: 2026, ten: "Kiều Bá Dũng", truong: "MTCN", diem: { "Bố cục màu": 8.0, "Hình hoạ": 8.0 } },
  { nam: 2026, ten: "Bùi Anh Đức", truong: "MTCN", diem: { "Hình hoạ": 8.5 } },
  { nam: 2026, ten: "Lâm Hữu Dũng", truong: "MTCN", diem: { "Hình hoạ": 8.25 } },
  { nam: 2026, ten: "Nguyễn Bá Khánh Duy", truong: "MTCN", diem: { "Hình hoạ": 8.0 } },
  { nam: 2026, ten: "Nguyễn Bảo Châu", truong: "MTCN", diem: { "Hình hoạ": 8.0 } },
  { nam: 2026, ten: "Phạm Ngọc Đông", truong: "MTCN", diem: { "Hình hoạ": 8.25 } },
  { nam: 2026, ten: "Kiều Phương Nhài", truong: "MTCN", diem: { "Bố cục màu": 8.5 } },
  { nam: 2026, ten: "Nguyễn Hạnh Liên", truong: "HAU", diem: { "Bố cục màu": 8.5, "Hình hoạ": 8.5 } },
  { nam: 2026, ten: "Nguyễn Thảo Chi", truong: "HAU", diem: { "Bố cục màu": 7.5, "Hình hoạ": 8.0 } },
  { nam: 2026, ten: "Đặng Tú Tâm", truong: "HAU", diem: { "Bố cục màu": 7.5, "Hình hoạ": 8.0 } },
  { nam: 2026, ten: "Nguyễn Thị Hồng Hạnh", truong: "HAU", diem: { "Bố cục màu": 8.0, "Hình hoạ": 7.0 } },
  { nam: 2026, ten: "Kiều Nguyễn Hoàng Lan", truong: "HAU", diem: { "Bố cục màu": 7.5, "Hình hoạ": 8.0 } },
  { nam: 2026, ten: "Đỗ Hữu Trường", truong: "HAU", anh: "assets/img/bang-vang/2026-do-huu-truong.jpg", diem: { "Hình hoạ": 8.5 } },
  { nam: 2026, ten: "Nguyễn Duy Cường", truong: "HAU", diem: { "Hình hoạ": 8.0 } },
  { nam: 2026, ten: "Nguyễn Đạt Hoàng", truong: "HAU", diem: { "Hình hoạ": 8.0 } },
  { nam: 2026, ten: "Nguyễn Thảo Chi", truong: "NUAE", diem: { "Bố cục màu": 7.0, "Hình hoạ": 8.5 } },
  { nam: 2026, ten: "Nguyễn Ngân Thương", truong: "NUAE", diem: { "Bố cục màu": 7.0, "Hình hoạ": 8.0 } },
  { nam: 2026, ten: "Kiều Bá Dũng", truong: "NUAE", diem: { "Bố cục màu": 7.5, "Hình hoạ": 8.5 } },
  { nam: 2026, ten: "Nguyễn Thanh Trúc", truong: "SIS", diem: { "Bố cục màu": 8.6, "Hình hoạ": 8.5 } },
  { nam: 2026, ten: "Ngô Kiều Trang", truong: "SIS", diem: { "Bố cục màu": 8.5, "Hình hoạ": 8.7 } },
  { nam: 2026, ten: "Phùng Khánh Ly", truong: "SIS", diem: { "Bố cục": 8.2, "Phỏng vấn": 9.5 } },
  { nam: 2026, ten: "Đỗ Đăng Sơn", truong: "SIS", diem: { "Bố cục": 7.4, "Phỏng vấn": 9.3 } },
  { nam: 2026, ten: "Đỗ Hữu Trường", truong: "HUCE", diem: { "Ký hoạ": 7.0, "Hình hoạ": 9.0 } },
  { nam: 2026, ten: "Nguyễn Đăng Khôi", truong: "HUCE", anh: "assets/img/bang-vang/2026-dang-khoi.jpg", diem: { "Ký hoạ": 7.5, "Hình hoạ": 9.0 } },
  { nam: 2026, ten: "Nguyễn Hữu Nguyên", truong: "HUCE", diem: { "Ký hoạ": 7.0, "Hình hoạ": 8.75 } },
  { nam: 2026, ten: "Nguyễn Đạt Hoàng", truong: "HUCE", diem: { "Ký hoạ": 7.75, "Hình hoạ": 8.5 } },
  { nam: 2026, ten: "Nguyễn Duy Cường", truong: "HUCE", diem: { "Ký hoạ": 7.0, "Hình hoạ": 8.25 } },
  { nam: 2026, ten: "Nguyễn Đức Hưng", truong: "HUCE", diem: { "Ký hoạ": 7.25, "Hình hoạ": 8.0 } },
  { nam: 2026, ten: "Nguyễn Ngân Thương", truong: "HUCE", diem: { "Ký hoạ": 8.25, "Hình hoạ": 8.25 } },
  { nam: 2026, ten: "Nguyễn Mạnh Nguyên", truong: "HUCE", diem: { "Ký hoạ": 8.75, "Hình hoạ": 8.0 } },

  // Mùa thi 2025 — theo bộ thẻ "Khoá 2025"
  { nam: 2025, ten: "Hiệp Nguyễn", truong: "MTCN", diem: { "Hình hoạ": 8.25 } },
  { nam: 2025, ten: "Ngọc Toàn", truong: "MTCN", diem: { "Hình hoạ": 8.5 } },
  { nam: 2025, ten: "Vũ Minh Tuyến", truong: "MTCN", anh: "assets/img/bang-vang/2025-vu-minh-tuyen.jpg", diem: { "Hình hoạ": 9.5 } },
  { nam: 2025, ten: "Lê Thị Hoài", truong: "MTCN", anh: "assets/img/bang-vang/2025-le-thi-hoai.jpg", diem: { "Bố cục màu": 9.5 } },
  { nam: 2025, ten: "Hoàng Đình Tùng Dương", truong: "MTCN", diem: { "Hình hoạ": 8.5, "Bố cục màu": 8.5 } },
  { nam: 2025, ten: "Hữu Phước", truong: "MTCN", diem: { "Hình hoạ": 8.0 } },
  { nam: 2025, ten: "Nguyễn Thị Hải Yến", truong: "MTCN", diem: { "Hình hoạ": 8.25 } },
  { nam: 2025, ten: "Nguyễn Thị Hải Yến", truong: "HAU", diem: { "Hình hoạ": 8.0 } },
  { nam: 2025, ten: "Nguyễn Thị Tú", truong: "MTCN", diem: { "Hình hoạ": 8.0 } },
  { nam: 2025, ten: "Ngọc Huyền", truong: "HAU", diem: { "Hình hoạ": 8.0 } },
  { nam: 2025, ten: "Quỳnh Diễm", truong: "HAU", diem: { "Bố cục màu": 8.5 } },
  { nam: 2025, ten: "Khánh Linh", truong: "HAU", diem: { "Bố cục màu": 8.5 } },
  { nam: 2025, ten: "Kiều Xuân Thơ", truong: "HAU", diem: { "Hình hoạ": 9.0 } },
  { nam: 2025, ten: "Bùi Hải Vy", truong: "HAU", anh: "assets/img/bang-vang/2025-bui-hai-vy.jpg", diem: { "Hình hoạ": 9.0, "Bố cục màu": 8.0 } },
  { nam: 2025, ten: "Trần Phương Anh", truong: "HAU", diem: { "Khối V": 8.5 } },
  { nam: 2025, ten: "Hoàng Khánh Linh", truong: "HAU", diem: { "Khối V": 8.0 } },
  { nam: 2025, ten: "Phùng Thị Thuỳ", truong: "HAU", diem: { "Khối V": 8.0 } },
  { nam: 2025, ten: "Nguyễn Văn Trọng Tấn", truong: "HUCE", diem: { "Khối V": 9.0 } },
];


// ---------- 6. MỤC TIÊU HỌC & DỰ BÁO ĐỖ (trang Điểm danh, Tiến độ của học viên) ----------
// Anh chị chỉnh các con số cho đúng thực tế lớp. Web dùng để tính "cần đi bao nhiêu buổi/tuần" và "khả năng đỗ ước tính".
export const MUC_TIEU = {
  gioMoiBuoi: 3,                                   // mỗi buổi học khoảng bao nhiêu giờ
  gioCan: { "Khối H": 450, "Khối V": 400, "Cơ bản": 150 },             // tổng giờ nên học trước ngày thi
  ngayThi: { "Khối H": "2027-05-23", "Khối V": "2027-05-23", "Cơ bản": "2027-05-23" }, // ngày thi mục tiêu
  diemDat: 7.5,                                    // điểm bài tập trung bình cần giữ để tự tin đi thi
  buoiToiThieu: 3,                                 // dưới số buổi/tuần này là "cần nhắc"
};

// ===== ĐỘI NGŨ GIÁO VIÊN (theo buổi họp giáo viên tháng 8 + thẻ trợ giảng trên Canva) =====
// Thêm giáo viên: chép 1 dòng, sửa chữ, đặt ảnh vào assets/img/giao-vien/.
// anh = ảnh chân dung vuông · bai = ảnh các bài vẽ · the = cả tấm thẻ (bấm vào để xem to).
// nghi: true = đang nghỉ, ẩn khỏi web (quản lý bấm "Cho dạy lại" để hiện lại).
// truong: dùng mã ở bảng TRUONG phía trên (HAU, MTCN…) để có đúng màu trường.
export const GIAO_VIEN = [
  { ten: "Nguyễn Đình Bình", vaiTro: "Quản lý lớp", khoi: "Khối H - V", truong: "", nganh: "Phụ trách chuyên môn và lộ trình luyện thi của lớp", chinh: true },
  { ten: "Cấn Hải An", vaiTro: "Giảng viên", khoi: "Khối V", truong: "HAU", nganh: "Sinh viên Kiến trúc · kiểm soát chất lượng giảng dạy", anh: "can-hai-an", nghi: true },
  { ten: "Đỗ Hữu Trường", vaiTro: "Trợ giảng", khoi: "Khối V", truong: "HAU", nganh: "Sinh viên Kiến trúc, học viên lớp Thạch Thất khoá 2026 · tượng, Mỹ thuật 2", anh: "do-huu-truong", chanDung: "assets/img/giao-vien/do-huu-truong-chan-dung.webp" },
  { ten: "Bùi Anh Đức", vaiTro: "Trợ giảng", khoi: "Khối H", truong: "MTCN", nganh: "Sinh viên Mỹ thuật Công nghiệp · chân dung và người cơ bản", anh: "bui-anh-duc", chanDung: "assets/img/giao-vien/bui-anh-duc-chan-dung.webp" },
  { ten: "Kiều Huyền Linh", vaiTro: "Trợ giảng", khoi: "Khối H", truong: "NUAE", nganh: "Sinh viên Sư phạm Mỹ thuật · màu cơ bản", anh: "kieu-huyen-linh", chanDung: "assets/img/giao-vien/kieu-huyen-linh-chan-dung.webp", bai: "assets/img/bai-ve/huyen-linh-mau.webp" },
  { ten: "Nguyễn Duy Cường", vaiTro: "Trợ giảng", khoi: "Khối V", truong: "HAU", nganh: "Sinh viên Kiến trúc · tượng, Mỹ thuật 2", anh: "nguyen-duy-cuong", chanDung: "assets/img/giao-vien/nguyen-duy-cuong-chan-dung.webp", biDanh: "Giáo viên Hình hoạ · Dạy tượng" },
  { ten: "Nguyễn Ngân Thương", vaiTro: "Trợ giảng", khoi: "Khối V", truong: "HUCE", nganh: "Sinh viên Kiến trúc · tượng, tĩnh vật", anh: "nguyen-ngan-thuong", chanDung: "assets/img/giao-vien/nguyen-ngan-thuong-chan-dung.webp" },
  { ten: "Châu", vaiTro: "Trợ giảng", khoi: "Khối H", truong: "MTCN", nganh: "Chân dung và người cơ bản" },
];

// ===== VIDEO NỀN TRANG CHỦ =====
// Có video quay ở lớp (10–20 giây, quay ngang, dưới 6 MB): đặt vào assets/video/ rồi điền tên file, VD: "assets/video/lop.mp4".
// Để trống "" thì trang chủ dùng ảnh bìa chuyển động chậm.
export const VIDEO_BIA = "";

// ===== BÀI VẼ NỔI BẬT — tự chuyển Top Tuần → Top Tháng → Top Năm =====
// Mỗi tuần anh chị thêm bài đẹp: đặt ảnh vào assets/img/bai-ve/ rồi thêm 1 dòng.
//   ngay : ngày chọn bài (năm-tháng-ngày)     hang : 1, 2, 3 (huy chương), bỏ trống nếu không xếp hạng
//   diem : điểm anh chị chấm (không bắt buộc)    tg   : true = bài mẫu trợ giảng (không xếp hạng)
// Web tự chia theo ngày:  0–7 ngày → Top Tuần · 8–30 ngày → Top Tháng · 31–365 ngày → Top Năm
// Không cần xoá bài cũ: bài tự chuyển mục khi đủ ngày.
export const BAI_NOI_BAT = [
  { ngay: "2026-10-09", hang: 1, anh: "assets/img/bai-ve/bao-tuong.webp", hocVien: "Nguyễn Văn Bảo", loai: "Tượng", ghiChu: "Hình hoạ tượng cơ bản" },
  { ngay: "2026-10-09", hang: 2, anh: "assets/img/bai-ve/bao-sac-do.webp", hocVien: "Nguyễn Văn Bảo", loai: "Mỹ thuật 2", ghiChu: "Bố cục sắc độ" },
  { ngay: "2026-10-09", anh: "assets/img/bai-ve/khang-mau.webp", hocVien: "Khang", loai: "Màu" },
  { ngay: "2026-10-09", anh: "assets/img/bai-ve/linh-mau.webp", hocVien: "Linh", loai: "Màu" },
  { ngay: "2026-10-09", anh: "assets/img/bai-ve/thuy-chan-dung.webp", hocVien: "Thùy", loai: "Hình hoạ người", ghiChu: "Chân dung" },
  { ngay: "2026-10-09", anh: "assets/img/bai-ve/nam-sac-do.webp", hocVien: "Nam", loai: "Mỹ thuật 2", ghiChu: "Bố cục sắc độ" },
  { ngay: "2026-07-01", hang: 1, anh: "assets/img/bai-ve/hoan-vua.webp", hocVien: "Đặng Huy Hoàn", loai: "Hình hoạ tượng", ghiChu: "Tượng vua · bài khổ lớn" },
  { ngay: "2026-10-09", tg: true, anh: "assets/img/bai-ve/huyen-linh-mau.webp", hocVien: "Kiều Huyền Linh", loai: "Bài mẫu trợ giảng · Màu" },
];

// ===== THÀNH TỰU DO THẦY TRAO (thi thử, top chăm chỉ…) =====
// Mỗi lần trao thêm 1 dòng. ma: "thithu" (Thủ Khoa Thi Thử) hoặc "chamchi" (Top Chăm Chỉ)
//   VD: { hocVien: "Nguyễn Văn Bảo", ma: "thithu", ghiChu: "Thi thử lần 1 · 8,5 điểm", ngay: "2026-10-20" },
// Trao càng nhiều lần, huy hiệu càng lên cấp: Đồng → Bạc → Vàng → Kim Cương. so: số lần (mặc định 1).
export const THANH_TUU_TRAO = [
  { hocVien: "Đặng Huy Hoàn", ma: "quanquan", so: 49, ghiChu: "Quán quân Top 1 nhiều tuần" },
];

// ===== XP THƯỞNG — anh chị cộng tay cho học viên (ghi rõ lý do) =====
//   VD: { hocVien: "Khang", xp: 50, ghiChu: "Hoàn thành xuất sắc bài màu tuần 2" },
//   Thêm huyenThoai: true để trao huy hiệu "HUYỀN THOẠI CỦA LỚP".
// (10/10/2026: mốc hạng tăng gấp 5 → XP thưởng "lên hạng" đã trao cũng nhân 5 để các bạn giữ đúng hạng đã đạt)
export const XP_THUONG = [
  { hocVien: "Đặng Huy Hoàn", xp: 37000, ghiChu: "Huyền thoại của lớp Thạch Thất — đạt hạng SSS", huyenThoai: true },
  { hocVien: "Nguyễn Văn Bảo", xp: 1000, ghiChu: "Bài đầu tiên lên Bài vẽ nổi bật (Top 1 & Top 2 tuần) · lên hạng D" },
];

// ===== ẢNH ĐẠI DIỆN HIỆN CÔNG KHAI (Top rank, bảng hạng) =====
// Học viên tự đổi ảnh trong Tài khoản; ảnh ở đây dùng cho trang chủ.
export const AVATAR = {
  "Đặng Huy Hoàn": "assets/img/avatar/dang-huy-hoan.webp",
};

// ===== HOẠ CỤ: DANH SÁCH THAM KHẢO (lớp không bán sẵn, học viên đặt trước) =====
// Quản lý sửa ngay trên web (Vận hành → Hoạ cụ); bản sửa trên web được ưu tiên hơn bản ở đây.
// gia: giá tham khảo cho học viên · loai: Combo / Hình hoạ / Giấy / Màu / Màu bột / MT2 / Phụ kiện
// can: các khoá nên mua món này (để trợ lý gợi ý)
// KHÔNG ghi giá nhập vào đây: file này ai cũng đọc được.
export const HOA_CU = [
  { ma: "tui-koh", ten: "Bộ bút chì cho người mới (5 bút chì KOH, 1 dao, 1 nối bút, 1 tẩy, 1 tẩy ganh, 1 túi bút da)", loai: "Combo", gia: 125000, can: ["Cơ bản"] },
  { ma: "combo-mau", ten: "Combo màu cơ bản (Pentel, 2 cọ, palette, hộp, xịt ẩm, xô, khay chiết)", loai: "Combo", gia: 643000, can: [] },
  { ma: "combo-mt2", ten: "Combo Mỹ thuật 2 (chì Đức, thước, sổ, compa)", loai: "Combo", gia: 112000, can: ["Khối V"] },
  { ma: "chi-koh", ten: "Bút chì KOH", loai: "Hình hoạ", gia: 12000, can: ["Cơ bản", "Khối H", "Khối V"] },
  { ma: "tay", ten: "Tẩy", loai: "Hình hoạ", gia: 8000, can: ["Cơ bản", "Khối H", "Khối V"] },
  { ma: "tay-ganh", ten: "Tẩy ganh", loai: "Hình hoạ", gia: 5000, can: ["Cơ bản", "Khối H", "Khối V"] },
  { ma: "tay-dat-set", ten: "Tẩy đất sét", loai: "Hình hoạ", gia: 10000, can: ["Khối H", "Khối V"] },
  { ma: "bang-a3", ten: "Bảng vẽ A3", loai: "Hình hoạ", gia: 15000, can: ["Cơ bản", "Khối H", "Khối V"] },
  { ma: "bang-dinh", ten: "Băng dính giấy", loai: "Hình hoạ", gia: 5000, can: ["Cơ bản", "Khối H", "Khối V"] },
  { ma: "bo-but", ten: "Bộ bút cơ bản", loai: "Hình hoạ", gia: 120000, can: [] },
  { ma: "dao", ten: "Dao gọt chì", loai: "Hình hoạ", gia: 16000, can: ["Cơ bản", "Khối H", "Khối V"] },
  { ma: "luoi-dao", ten: "Lưỡi dao", loai: "Hình hoạ", gia: 18000, can: [] },
  { ma: "noi-1", ten: "Nối bút 1 đầu", loai: "Hình hoạ", gia: 9000, can: [] },
  { ma: "noi-2", ten: "Nối bút 2 đầu", loai: "Hình hoạ", gia: 12000, can: [] },
  { ma: "giay-a1", ten: "Giấy Roman A1 (tờ)", loai: "Giấy", gia: 5000, can: ["Khối H", "Khối V"] },
  { ma: "giay-a2", ten: "Giấy Roman A2 (tờ)", loai: "Giấy", gia: 3000, can: ["Khối H", "Khối V"] },
  { ma: "giay-a3", ten: "Giấy Roman A3 (tờ)", loai: "Giấy", gia: 1500, can: ["Cơ bản", "Khối H", "Khối V"] },
  { ma: "3let", ten: "3 let", loai: "Hình hoạ", gia: 30000, can: [] },
  { ma: "di-bay", ten: "Di bay", loai: "Hình hoạ", gia: 30000, can: [] },
  { ma: "di-chi", ten: "Di chì", loai: "Hình hoạ", gia: 15000, can: [] },
  { ma: "co", ten: "Cọ", loai: "Màu", gia: 15000, can: ["Khối H"] },
  { ma: "pentel", ten: "Bộ màu Pentel", loai: "Màu", gia: 360000, can: [] },
  { ma: "pay", ten: "Pay (bảng pha)", loai: "Màu", gia: 16000, can: ["Khối H"] },
  { ma: "xit-am", ten: "Xịt ẩm màu", loai: "Màu", gia: 45000, can: [] },
  { ma: "xo-to", ten: "Xô rửa cọ", loai: "Màu", gia: 58000, can: ["Khối H"] },
  { ma: "hop-pha", ten: "Hộp pha màu sẵn", loai: "Màu", gia: 16000, can: [] },
  { ma: "hop-bao-quan", ten: "Hộp đựng màu", loai: "Màu", gia: 48000, can: [] },
  { ma: "khan-giay", ten: "Khăn giấy", loai: "Màu", gia: 9000, can: [] },
  // Màu bột: lớp chuyển sang Pentel, mục này để riêng cho em nào vẫn muốn dùng
  { ma: "bot-nang", ten: "Màu bột nặng", loai: "Màu bột", gia: 12000, can: [] },
  { ma: "bot-do", ten: "Màu bột đỏ", loai: "Màu bột", gia: 20000, can: [] },
  { ma: "bot-xanh", ten: "Màu bột xanh", loai: "Màu bột", gia: 24000, can: [] },
  { ma: "hop-bot", ten: "Hộp đựng bột màu", loai: "Màu bột", gia: 2000, can: [] },
  { ma: "ho", ten: "Hồ", loai: "Màu bột", gia: 5000, can: [] },
  { ma: "lo-ho", ten: "Lọ nước hồ", loai: "Màu bột", gia: 10000, can: [] },
  { ma: "chi-duc", ten: "Bút chì Đức đen", loai: "MT2", gia: 20000, can: ["Khối V"] },
  { ma: "giay-scan", ten: "Giấy scan (bộ 3 tờ)", loai: "MT2", gia: 7000, can: [] },
  { ma: "compa", ten: "Compa", loai: "MT2", gia: 20000, can: ["Khối V"] },
  { ma: "sketch", ten: "Sổ sketch", loai: "MT2", gia: 50000, can: [] },
  { ma: "thuoc", ten: "Thước kỹ thuật", loai: "MT2", gia: 22000, can: ["Khối V"] },
  { ma: "moc-combo-mtcn", ten: "Móc combo MTCN", loai: "Phụ kiện", gia: 35000, can: [] },
  { ma: "ghim", ten: "Ghim cài áo", loai: "Phụ kiện", gia: 15000, can: [] },
  { ma: "moc-hau", ten: "Móc khoá HAU", loai: "Phụ kiện", gia: 20000, can: [] },
  { ma: "moc-mtcn", ten: "Móc khoá MTCN", loai: "Phụ kiện", gia: 40000, can: [] },
  { ma: "moc-tom", ten: "Móc khoá tôm", loai: "Phụ kiện", gia: 20000, can: [] },
  { ma: "moc-capy", ten: "Móc khoá Capy", loai: "Phụ kiện", gia: 20000, can: [] },
  { ma: "sticker", ten: "Sticker (bộ 10)", loai: "Phụ kiện", gia: 10000, can: [] },
  // Mục mới theo bảng giá Canva (cập nhật 10/2026)
  { ma: "ong-a1", ten: "Ống vẽ A1", loai: "Hình hoạ", gia: 85000, can: [] },
  { ma: "tui-da", ten: "Túi bút vẽ da", loai: "Phụ kiện", gia: 40000, can: [] },
  { ma: "moc-lop", ten: "Móc khoá lớp", loai: "Phụ kiện", gia: 15000, can: [] },
  // Bộ dụng cụ màu cơ bản và Mỹ thuật 2 (cập nhật 24/12/2026)
  { ma: "co-2", ten: "Cọ vẽ màu (bộ 2 cây)", loai: "Màu", gia: 85000, can: [] },
  { ma: "palette", ten: "Palette", loai: "Màu", gia: 30000, can: [] },
  { ma: "khay-chiet", ten: "Khay chiết màu", loai: "Màu", gia: 17000, can: [] },
];

// ===== SỐ HỌC VIÊN DỰ THI MỖI MÙA (để tính % đỗ ở Bảng vàng) =====
// Điền tổng số học viên của lớp đi thi năm đó. Để 0 nếu chưa có: web chỉ hiện số đỗ, chưa tính %.
export const SO_DU_THI = { 2025: 0, 2026: 0 };


// ---------- BẢN TIN NỔI BẬT (trang chủ, mục "Bản tin") ----------
// Bài cố định của lớp. Anh chị đăng thêm bài mới ngay trên web (nút "+ Đăng bản tin" khi đã đăng nhập).
// muc: "tuyensinh" (Tin tuyển sinh) · "tinlop" (Thông báo lớp) · "hoacu" (Hoạ cụ) · "lythuyet" (Lý thuyết) · "kinhnghiem" (Kinh nghiệm thi)
// dsHoaCu: "Cơ bản" / "Khối H" / "Khối V" → tự liệt kê hoạ cụ cần mua theo bảng HOA_CU ở trên.
export const BAN_TIN = [
  { muc: "hoacu", ngay: "2026-10-10", tieuDe: "Gọt chì đúng cách và lưu ý khi mang bút vào phòng thi",
    nd: "Gọt phần gỗ trước, để lõi chì lộ khoảng 1 cm. Gọt đều tay, xoay chì từ từ, tránh bẻ mạnh làm gãy lõi.\nMài nhẹ đầu chì trên giấy nhám để lấy nét đậm. Gọt sẵn 2 - 3 bút trước khi đi thi, đừng để tới phòng thi mới gọt.\nPhòng thi không cho mang dao, nên một chiếc gọt chì quay tay gọn nhẹ là lựa chọn hợp lý: gọt nhanh, đầu chì đều, có hộp chứa mạt chì nên không bẩn bàn.\nMang theo ít nhất 2 bút chì, 1 cục tẩy mềm và 1 gọt chì. Nhớ xem quy định dụng cụ của hội đồng thi trước ngày thi.",
    link: "https://s.shopee.vn/30odcyYlVL",
    anh: "assets/img/tin/got-chi.webp" },
  { muc: "tuyensinh", ngay: "2026-10-09", tieuDe: "Dự kiến thay đổi tuyển sinh trình độ đại học năm 2027 (ĐH Kiến trúc Hà Nội)",
    nd: "Trường Đại học Kiến trúc Hà Nội công bố thông báo về dự kiến thay đổi trong tuyển sinh trình độ đại học năm 2027.\nBấm \"Mở link\" để đọc chi tiết trên trang chính thức của trường.",
    link: "https://hau.edu.vn/Thong-bao-ve-du-kien-thay-doi-trong-tuyen-sinh-trinh-do-dai-hoc-nam-2027-cua-Truong-Dai-hoc-Kien-truc-Ha-Noi_n4870.html",
    anh: "assets/img/tin/tuyen-sinh-2027.jpg" },
  { muc: "tuyensinh", ngay: "2026-11-27", tieuDe: "HAU công bố lịch thi năng khiếu dự kiến năm 2027",
    nd: "Theo thông báo ngày 27/11/2026 của Trường Đại học Kiến trúc Hà Nội, khối H dự kiến thi ngày 17–18/6/2027, khối V ngày 19–20/6/2027.\nLịch chi tiết và các thay đổi (nếu có) sẽ được trường công bố sau. Học viên theo dõi nguồn chính thức để cập nhật.",
    link: "https://hau.edu.vn/home_c08/Thong-bao-ke-hoach-to-chuc-thi-nang-khieu-nam-2027-cua-Truong-Dai-hoc-Kien-truc-Ha-Noi_n4942.html",
    anh: "assets/img/tin/tuyen-sinh-2027.jpg" },
];

// NỘI QUY LỚP: hiện ở "Buổi học đầu tiên" và ở phiếu tạo tài khoản (học viên phải đồng ý mới được duyệt).
// Sửa chữ ở đây là cả hai chỗ đổi theo. Khi thay đổi điều quan trọng thì đổi luôn NOI_QUY_BAN thành ngày sửa.
// taiLop: true = chỉ áp dụng khi học tại lớp, học viên Online không thấy.
export const NOI_QUY_BAN = "2026-12-22";
export const NOI_QUY = [
  { nhom: "Ở lớp", taiLop: true, y: [
    "Lớp điểm danh và ký bài vẽ mỗi buổi.",
    "Giữ trật tự, không làm ồn ảnh hưởng cả lớp.",
    "Tắt chuông điện thoại, không nhắn tin hay nghịch điện thoại trong giờ.",
    "Lớp lo giấy vẽ 1–2 tờ mỗi buổi. Muốn mua thêm giấy luyện ở nhà thì báo lớp trưởng.",
    "Về thì bóc bài mang về, cất gọn ghế, để bảng đúng chỗ và dọn rác quanh chỗ mình ngồi." ] },
  { nhom: "Bài về nhà", y: [
    "Học buổi nào làm bài về nhà của buổi đó, xong chụp ảnh nộp trên web.",
    "Thiếu bài về nhà thì buổi sau vẽ bù, chưa lên bài mới." ] },
  { nhom: "Nghỉ học và học phí", y: [
    "Nghỉ buổi nào thì báo trước và học bù trong tháng. Tự ý nghỉ thì không được bù.",
    "Đóng học phí đúng hạn lớp báo. Chưa đóng kịp thì báo anh trước." ] },
];
