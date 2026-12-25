// CHỈ ĐƯỜNG TRONG WEB: học viên hỏi Bé Chì "nộp bài ở đâu", Chì trả lời kèm nút mở thẳng mục đó.
// Thêm mục mới: thêm một dòng vào MUC. k là các cách học viên hay gõ, không dấu. ai: hv học viên, gv giáo viên, ql quản lý, kh khách.
export const bo = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const HV = ["hv"], LOP = ["hv", "gv", "ql"], DAY = ["gv", "ql"], HET = ["kh", "hv", "gv", "ql"];
export const MUC = [
  { id: "nop", icon: "📝", ten: "Nộp bài tập", noi: "Vào bài đang làm, chọn ảnh rồi bấm nộp.", link: "#bai-tap", hw: "open", ai: HV, chinh: true, k: ["nop bai", "nop bt", "nop anh", "nop lai", "nop btvn", "gui bai", "dang bai", "bai tap", "btvn", "bai ve nha", "bai can lam"] },
  { id: "chua", icon: "✏️", ten: "Bài đã chấm, nhận xét", noi: "Điểm và nhận xét của anh chị nằm trong từng bài.", link: "#bai-tap", hw: "cham", ai: HV, chinh: true, k: ["bai da cham", "bai da chua", "bai chua", "bai cham", "nhan xet", "diem bai", "xem diem", "anh chi chua", "sua bai"] },
  { id: "gt", icon: "📚", ten: "Bài học", noi: "Giáo trình từng môn, bài theo buổi, đề thi các năm.", link: "#giao-trinh", ai: LOP, chinh: true, k: ["giao trinh", "bai hoc cua em", "muc bai hoc", "bai hoc", "ly thuyet", "tai lieu", "chuyen de"] },
  { id: "buoi", icon: "📖", ten: "Bài theo từng buổi", noi: "Chọn buổi để xem bài trên lớp và bài về nhà.", link: "#theo-buoi", ai: LOP, k: ["theo buoi", "tung buoi", "danh sach buoi", "bai tren lop", "buoi hoc so"] },
  { id: "lich", icon: "📅", ten: "Lịch học", noi: "Lịch từng cơ sở, theo thứ và ca.", link: "#lich-hoc", dich: "#lich-hoc", ai: HET, chinh: true, k: ["lich hoc", "thoi khoa bieu", "tkb", "ca hoc", "lich lop"] },
  { id: "thi", icon: "🗓️", ten: "Lịch thi", noi: "Lịch thi các trường.", link: "#lich-thi", dich: "#lich-thi", ai: HET, k: ["lich thi", "ngay thi"] },
  { id: "diem", icon: "🎯", ten: "Tính điểm thi", noi: "Chọn trường, ngành rồi nhập điểm để biết còn thiếu bao nhiêu.", link: "#tinh-diem", dich: "#tinh-diem", ai: HET, k: ["tinh diem", "diem chuan", "diem dau", "diem thi", "thieu bao nhieu diem", "xet diem"] },
  { id: "de", icon: "📄", ten: "Đề thi các năm", noi: "Đề từng trường và phòng thi thử có đồng hồ.", link: "#de-thi", ai: LOP, k: ["de thi", "de cu", "de cac nam", "de nam ngoai", "de mau", "thi thu", "luyen de", "phong thi"] },
  { id: "kho", icon: "🗿", ten: "Kho ảnh mẫu", noi: "Ảnh tượng, mẫu người và ebook.", link: "#kho-mau", ai: LOP, k: ["kho anh", "anh mau", "anh tuong", "mau tuong", "anh nguoi mau", "tham khao"] },
  { id: "hc", icon: "🛒", ten: "Đặt hoạ cụ", noi: "Chọn món cần mua rồi gửi đơn.", link: "#hoa-cu", hoaCu: true, ai: LOP, chinh: true, k: ["hoa cu", "dat hoa cu", "mua mau", "mua giay", "mua but", "mua do", "dung cu"] },
  { id: "tin", icon: "💬", ten: "Nhắn tin anh chị", noi: "Hỏi bài, xin nghỉ hay cần giúp gì thì nhắn ở đây.", link: "#lam-viec", tab: "tin", ai: LOP, chinh: true, k: ["nhan tin", "nhan anh chi", "nhan cho anh", "nhan thay", "xin nghi", "bao nghi", "nghi hoc", "trao doi", "lien he anh chi", "hoi anh chi"] },
  { id: "tb", icon: "📢", ten: "Thông báo của lớp", noi: "Các thông báo lớp đã đăng.", link: "#lam-viec", tab: "tb", ai: LOP, k: ["thong bao", "tin lop"] },
  { id: "hang", icon: "🏆", ten: "Hạng của em", noi: "Hạng, XP và cách leo hạng.", link: "#xep-hang", ai: HV, k: ["xep hang", "hang cua em", "leo hang", "len hang", "rank", "xp", "thanh tuu", "bang xep hang"] },
  { id: "hn", icon: "☀️", ten: "Hôm nay của em", noi: "Chọn buổi em đi học, báo đến lớp hay nghỉ, đánh dấu đã vẽ.", link: "#tong-quan", dich: "#hn-the", ai: HV, k: ["hom nay cua em", "chon buoi", "bao den lop", "danh dau da ve"] },
  { id: "al", icon: "🖼️", ten: "Album tiến bộ", noi: "Ảnh các lần em nộp, mới nhất đứng trước.", link: "#tong-quan", album: true, ai: HV, k: ["album", "bai cu", "anh cu", "anh bai cu"] },
  { id: "tk", icon: "👤", ten: "Tài khoản", noi: "Đổi ảnh đại diện, mật khẩu và thông tin của mình.", link: "#tai-khoan", ai: LOP, k: ["tai khoan", "doi mat khau", "mat khau", "doi mk", "anh dai dien", "avatar", "doi ten", "doi truong", "doi so dien thoai", "thong tin cua em", "dang xuat"] },
  { id: "dn", icon: "🔑", ten: "Đăng nhập", noi: "Đăng nhập hoặc tạo tài khoản lớp.", link: "#tai-khoan", ai: ["kh"], k: ["dang nhap", "tao tai khoan", "tai khoan", "vao lop", "nop bai", "bai tap", "giao trinh", "quen mat khau"] },
  { id: "dk", icon: "📝", ten: "Đăng ký học thử", noi: "Để lại thông tin, anh chị gọi lại.", link: "#dang-ky", dich: "#dang-ky", ai: ["kh"], k: ["dang ky", "hoc thu"] },
  { id: "bv", icon: "🖼️", ten: "Bài vẽ của lớp", noi: "Bài đẹp của học viên trong lớp.", link: "#noi-bat", dich: "#noi-bat", ai: HET, k: ["bai ve cua lop", "bai noi bat", "bai dep", "bai ve noi bat"] },
  { id: "vang", icon: "🥇", ten: "Bảng vàng", noi: "Điểm thi của anh chị khoá trước.", link: "#bang-vang", dich: "#bang-vang", ai: HET, k: ["bang vang", "ai do", "khoa truoc", "diem anh chi"] },
  { id: "nt", icon: "🎬", ten: "Góc nghệ thuật", noi: "Phim và nội dung nghệ thuật nên xem.", link: "#goc-nghe-thuat", ai: LOP, k: ["goc nghe thuat", "phim", "nghe thuat"] },
  { id: "nc", icon: "🎨", ten: "Khoá nâng cao", noi: "Các khoá học thêm của lớp.", link: "#khoa-hoc", ai: HET, k: ["khoa hoc", "khoa nang cao", "nang cao"] },
  { id: "eb", icon: "📕", ten: "eBook", noi: "Sách của lớp.", link: "#ebook", ai: HET, k: ["ebook", "e book", "sach"] },
  { id: "tn", icon: "🧹", ten: "Trực nhật, báo thiếu đồ", noi: "Xem lịch trực nhật và báo đồ hỏng.", link: "#van-hanh", ai: HV, k: ["truc nhat", "thieu do", "do hong", "su co", "bao hong"] },
  { id: "dd", icon: "✅", ten: "Điểm danh", noi: "Điểm danh theo ca.", link: "#diem-danh", ai: DAY, chinh: true, k: ["diem danh"] },
  { id: "vh", icon: "🛠️", ten: "Vận hành", noi: "Chấm công, lịch dạy, bàn giao, sự cố.", link: "#van-hanh", ai: DAY, chinh: true, k: ["van hanh", "cham cong", "lich day", "vao ca", "ra ca", "bang luong", "kpi", "ban giao", "truc nhat", "su co"] },
  { id: "btd", icon: "📝", ten: "Bài tập, chấm bài", noi: "Giao bài và chấm bài học viên nộp.", link: "#bai-tap", ai: DAY, chinh: true, k: ["bai tap", "cham bai", "giao bai", "kiem tra bai", "nop bai"] },
  { id: "ql", icon: "⚙️", ten: "Quản lý", noi: "Duyệt tài khoản, học viên, giáo viên.", link: "#duyet", ai: ["ql"], chinh: true, k: ["quan ly", "duyet tai khoan", "duyet hoc vien", "danh sach hoc vien"] },
];
export const mucCua = vai => MUC.filter(m => m.ai.includes(vai || "kh"));
// Các mục khớp câu hỏi, khớp cụm dài nhất đứng trước. Mục chỉ khớp một phần của cụm dài hơn thì bỏ ("điểm thi" không kéo theo "đề thi")
export function timMuc(q, vai) {
  const b = ` ${bo(q)} `, ds = [];
  mucCua(vai).forEach(m => { const k = m.k.filter(x => b.includes(` ${x} `)).sort((a, c) => c.length - a.length)[0]; if (k) ds.push({ m, k }); });
  ds.sort((a, c) => c.k.length - a.k.length);
  return ds.filter((x, i) => !ds.slice(0, i).some(y => y.k !== x.k && y.k.includes(x.k))).slice(0, 3).map(x => x.m);
}
// Đang hỏi đường, hay chỉ gõ đúng tên mục ("đề thi"). "Lịch thi khi nào", "cách sửa bài" là hỏi nội dung nên không tính
// Khách gõ "lịch học", "học thử" thì cần câu trả lời, không cần nút. Riêng "lịch học" gõ trơn thì Chì hiện luôn bảng lịch trong chat
export function hoiDuong(q, vai = "hv") {
  const b = ` ${bo(q)} `;
  if (/ (o dau|o cho nao|cho nao|muc nao|phan nao|tab nao|trang nao|dau roi|khong thay|k thay|ko thay|tim khong ra|tim k ra|vao dau|bam vao dau|an vao dau|chi duong) /.test(b) || / dau $/.test(b) || /^ (mo|tim|vao|den|toi|sang|chuyen sang|chuyen den|dua em den|cho em xem|cho em vao|muon xem|em muon xem|em muon vao) /.test(b) || / (lam sao|cach|the nao) (de )?(vao|mo|xem|tim) /.test(b)) return true;
  return vai !== "kh" && mucCua(vai).some(m => !["lich", "thi"].includes(m.id) && (m.k.includes(b.trim()) || bo(m.ten) === b.trim()));
}
