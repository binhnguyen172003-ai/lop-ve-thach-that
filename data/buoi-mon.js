// KHUNG giáo trình theo buổi: file này công khai trên mạng nên CHỈ để tên chuyên đề, tên buổi.
// Nội dung chi tiết (kiến thức, bài trên lớp, bài về nhà) nằm trong Firestore giaotrinh/_lotrinh, chỉ người đã duyệt đọc được.
// Quản lý nạp ở trang Giáo trình → "Nạp nội dung theo buổi". KHÔNG chép giáo án vào đây.
// KHÔNG đổi "id" của buổi đã có: tiến độ học viên lưu theo id này.
import { MO_DAU, PHAN_BUOI } from "./bai-tap-buoi.js?v=20261221theobuoi";

const KHUNG = {
 "hhn": {
  "moDau": {
   "tieuDe": "Hình hoạ người: 24 buổi, từ bộ phận đến toàn thân mẫu thật"
  },
  "phan": [
   {
    "phan": "Đầu và mặt",
    "ghiChu": "mắt, mũi, môi, tai, cổ, tóc, chân dung",
    "tuKhoa": "mắt|mũi|miệng|môi|tai|mặt|đầu|sọ|chân dung|cổ|tóc",
    "buoi": [
     {
      "id": "hhn-mat",
      "ten": "Mắt đơn và hai mắt"
     },
     {
      "id": "hhn-mui",
      "ten": "Khối mũi"
     },
     {
      "id": "hhn-mieng",
      "ten": "Khối môi và ghép bộ phận"
     },
     {
      "id": "hhn-tam-giac-mat",
      "ten": "Quan hệ bộ phận theo góc đầu"
     },
     {
      "id": "hhn-tai",
      "ten": "Tai và vị trí tai trên đầu"
     },
     {
      "id": "hhn-co-toc",
      "ten": "Nối cổ – vai và khối tóc"
     },
     {
      "id": "hhn-cd-chinh-dien",
      "ten": "Dựng hình chân dung"
     },
     {
      "id": "hhn-cd-3-4",
      "ten": "Phân tích khối và chép bài mẫu"
     },
     {
      "id": "hhn-cd-nghieng",
      "ten": "Chân dung mẫu thật"
     }
    ]
   },
   {
    "phan": "Thân",
    "ghiChu": "lồng ngực và chậu",
    "tuKhoa": "thân|ngực|lưng|bụng|vai|chậu",
    "buoi": [
     {
      "id": "hhn-than-truoc",
      "ten": "Dựng lồng ngực – chậu"
     },
     {
      "id": "hhn-than-nghieng",
      "ten": "Khối thân và sáng tối"
     }
    ]
   },
   {
    "phan": "Tay",
    "ghiChu": "bàn tay, cánh tay",
    "tuKhoa": "tay|ngón|khuỷu",
    "buoi": [
     {
      "id": "hhn-ban-tay-khoi",
      "ten": "Khối lòng tay và nhóm ngón"
     },
     {
      "id": "hhn-ban-tay-dang",
      "ten": "Tay nắm và tay cầm đồ vật"
     },
     {
      "id": "hhn-canh-tay-thang",
      "ten": "Tay duỗi và mốc khớp"
     },
     {
      "id": "hhn-canh-tay-gap",
      "ten": "Tay gập và xoay cẳng tay"
     }
    ]
   },
   {
    "phan": "Chân",
    "ghiChu": "đầu gối, bàn chân",
    "tuKhoa": "chân(?! dung)|gối|đùi|gót",
    "buoi": [
     {
      "id": "hhn-dau-goi",
      "ten": "Gối duỗi và gối gập"
     },
     {
      "id": "hhn-ban-chan",
      "ten": "Khối bàn chân và điểm tỳ"
     }
    ]
   },
   {
    "phan": "Toàn thân",
    "ghiChu": "dựng toàn hình, vẽ mẫu thật",
    "tuKhoa": "toàn thân|bán thân|dáng",
    "buoi": [
     {
      "id": "hhn-tt-chinh-dien",
      "ten": "Động thế và dựng toàn hình"
     },
     {
      "id": "hhn-tt-2-3",
      "ten": "Chép phân tích toàn thân"
     },
     {
      "id": "hhn-tt-3-4",
      "ten": "Toàn thân mẫu thật có hướng dẫn"
     },
     {
      "id": "hhn-tt-1-2",
      "ten": "Toàn thân mẫu thật độc lập"
     },
     {
      "id": "hhn-tt-nc-1",
      "ten": "Thu ngắn và chồng khối"
     },
     {
      "id": "hhn-tt-nc-2",
      "ten": "Dáng mới và tự kiểm"
     },
     {
      "id": "hhn-tt-nc-3",
      "ten": "Đánh giá cuối chương trình"
     }
    ]
   }
  ]
 },
 "tuong": {
  "moDau": {
   "tieuDe": "Hình hoạ tượng Khối V: từ mắt, mũi, môi, tai đến tượng thi"
  },
  "phan": [
   {
    "phan": "Mắt, mũi, môi, tai tượng",
    "ghiChu": "ngũ quan thạch cao",
    "tuKhoa": "mắt|mũi|môi|tai",
    "buoi": [
     {
      "id": "tg-mat",
      "ten": "Mắt tượng"
     },
     {
      "id": "tg-mui",
      "ten": "Mũi tượng"
     },
     {
      "id": "tg-moi",
      "ten": "Môi tượng"
     },
     {
      "id": "tg-tai",
      "ten": "Tai tượng"
     }
    ]
   },
   {
    "phan": "Tượng trung niên – thanh niên",
    "ghiChu": "4 góc",
    "tuKhoa": "",
    "buoi": [
     {
      "id": "tg-trung-nien-chinh-dien",
      "ten": "Tượng trung niên chính diện"
     },
     {
      "id": "tg-trung-nien-2-3",
      "ten": "Tượng trung niên góc 2/3"
     },
     {
      "id": "tg-trung-nien-3-4",
      "ten": "Tượng trung niên góc 3/4"
     },
     {
      "id": "tg-trung-nien-1-2",
      "ten": "Tượng trung niên góc 1/2"
     }
    ]
   },
   {
    "phan": "Tượng đầu lâu – lột cơ",
    "ghiChu": "hiểu khối xương và khối cơ",
    "tuKhoa": "",
    "buoi": [
     {
      "id": "tg-dau-lau",
      "ten": "Tượng đầu lâu"
     },
     {
      "id": "tg-lot-co",
      "ten": "Tượng lột cơ"
     }
    ]
   },
   {
    "phan": "Tượng bà già – ông già",
    "ghiChu": "nếp nhăn, bọng mắt, má hóp",
    "tuKhoa": "",
    "buoi": [
     {
      "id": "tg-ba-gia",
      "ten": "Tượng bà già"
     },
     {
      "id": "tg-ong-gia",
      "ten": "Tượng ông già"
     }
    ]
   },
   {
    "phan": "Tượng trẻ con",
    "ghiChu": "khối mềm, tỉ lệ khác người lớn",
    "tuKhoa": "",
    "buoi": [
     {
      "id": "tg-tre-con",
      "ten": "Tượng trẻ con"
     }
    ]
   },
   {
    "phan": "Tượng thi các năm",
    "ghiChu": "4 góc",
    "tuKhoa": "",
    "buoi": [
     {
      "id": "tg-thi-chinh-dien",
      "ten": "Tượng thi chính diện"
     },
     {
      "id": "tg-thi-2-3",
      "ten": "Tượng thi góc 2/3"
     },
     {
      "id": "tg-thi-3-4",
      "ten": "Tượng thi góc 3/4"
     },
     {
      "id": "tg-thi-1-2",
      "ten": "Tượng thi góc 1/2"
     }
    ]
   },
   {
    "phan": "Tượng Tây",
    "ghiChu": "4 góc",
    "tuKhoa": "",
    "buoi": [
     {
      "id": "tg-tay-chinh-dien",
      "ten": "Tượng Tây chính diện"
     },
     {
      "id": "tg-tay-2-3",
      "ten": "Tượng Tây góc 2/3"
     },
     {
      "id": "tg-tay-3-4",
      "ten": "Tượng Tây góc 3/4"
     },
     {
      "id": "tg-tay-1-2",
      "ten": "Tượng Tây góc 1/2"
     }
    ]
   },
   {
    "phan": "Tượng nâng cao",
    "ghiChu": "tính giờ như thi",
    "tuKhoa": "",
    "buoi": [
     {
      "id": "tg-nc-1",
      "ten": "Tượng nâng cao 1"
     },
     {
      "id": "tg-nc-2",
      "ten": "Tượng nâng cao 2"
     }
    ]
   }
  ]
 },
 "mau": {
  "moDau": {
   "tieuDe": "Màu và bố cục màu: từ kỹ thuật tô đến luyện đề"
  },
  "phan": [
   {
    "phan": "Kỹ thuật và sắc độ",
    "ghiChu": "bài 1–3",
    "tuKhoa": "kỹ thuật|nghiền|pha|tô màu|sắc độ",
    "buoi": [
     {
      "id": "mau-to-ke",
      "ten": "Dụng cụ, nghiền, pha và tô màu"
     },
     {
      "id": "mau-chuyen-trang-den",
      "ten": "Thang chuyển sắc đen trắng"
     },
     {
      "id": "mau-trang-den-mot-mau",
      "ten": "Đen trắng của 3 màu cơ bản"
     }
    ]
   },
   {
    "phan": "Vòng màu",
    "ghiChu": "bài 4–6",
    "tuKhoa": "",
    "buoi": [
     {
      "id": "mau-vong-12",
      "ten": "Vòng tròn 12 màu"
     },
     {
      "id": "mau-vong-24",
      "ten": "Vòng tròn 24 màu"
     },
     {
      "id": "mau-vong-trang-den",
      "ten": "Chuyển sắc đen trắng của vòng 12 màu"
     }
    ]
   },
   {
    "phan": "Phối màu",
    "ghiChu": "bài 7–11",
    "tuKhoa": "phối|hoà sắc|hòa sắc|tương đồng|tương phản|bộ 3|bộ 4",
    "buoi": [
     {
      "id": "mau-don-sac",
      "ten": "Hoà sắc và màu đơn sắc"
     },
     {
      "id": "mau-tuong-dong-nong",
      "ten": "Màu tương đồng"
     },
     {
      "id": "mau-tuong-phan",
      "ten": "Màu tương phản"
     },
     {
      "id": "mau-bo-3",
      "ten": "Phối màu bộ 3"
     },
     {
      "id": "mau-bo-4",
      "ten": "Phối màu bộ 4"
     }
    ]
   },
   {
    "phan": "Bố cục màu",
    "ghiChu": "bài 11–12 · Kiến trúc và MTCN",
    "tuKhoa": "bố cục",
    "buoi": [
     {
      "id": "bcm-nhan-vat-lop",
      "ten": "Tập làm màu cho bài bố cục"
     },
     {
      "id": "bcm-chieu-sau-nen",
      "ten": "Thực hành bố cục Kiến trúc"
     },
     {
      "id": "bcm-cat-noi",
      "ten": "Thực hành bố cục MTCN"
     }
    ]
   },
   {
    "phan": "Luyện đề",
    "ghiChu": "đề các năm, chấm theo tiêu chí trường",
    "tuKhoa": "đề|trường|thi",
    "buoi": [
     {
      "id": "bcd-kien-truc",
      "ten": "Đề Kiến trúc các năm"
     },
     {
      "id": "bcd-mtcn",
      "ten": "Đề MTCN các năm"
     },
     {
      "id": "bcd-luyen-de",
      "ten": "Luyện đề tính giờ"
     }
    ]
   }
  ]
 },
 "mt2": {
  "moDau": {
   "tieuDe": "Mỹ thuật 2: cơ sở tạo hình đến tạo bố cục"
  },
  "phan": [
   {
    "phan": "Cơ sở tạo hình",
    "ghiChu": "chương 1",
    "tuKhoa": "",
    "buoi": [
     {
      "id": "mt2-gioi-thieu",
      "ten": "Giới thiệu Mỹ thuật 2"
     },
     {
      "id": "mt2-yeu-to-tao-hinh",
      "ten": "Điểm, tuyến, diện"
     }
    ]
   },
   {
    "phan": "Đường nét, hình và khối",
    "ghiChu": "chương 2",
    "tuKhoa": "",
    "buoi": [
     {
      "id": "mt2-net-co-ban",
      "ten": "Các loại nét"
     },
     {
      "id": "mt2-net-chat-lieu",
      "ten": "Hình"
     },
     {
      "id": "mt2-net-dang-nguoi",
      "ten": "Khối"
     },
     {
      "id": "mt2-net-cong-trinh",
      "ten": "Phác dáng người, động vật, công trình"
     }
    ]
   },
   {
    "phan": "Quan hệ tạo hình",
    "ghiChu": "chương 3",
    "tuKhoa": "",
    "buoi": [
     {
      "id": "mt2-chinh-phu",
      "ten": "Ngoài nhau, tiếp xúc, trong nhau"
     },
     {
      "id": "mt2-trung-gian-nen",
      "ten": "Hàng lối và đối xứng"
     },
     {
      "id": "mt2-mang-diem-sang",
      "ten": "Cách điệu, cộng hình, chia cắt"
     },
     {
      "id": "mt2-sac-do",
      "ten": "Sắc độ đen trắng"
     }
    ]
   },
   {
    "phan": "Không gian trong tạo hình",
    "ghiChu": "chương 4",
    "tuKhoa": "",
    "buoi": [
     {
      "id": "mt2-khong-gian",
      "ten": "Các loại không gian"
     }
    ]
   },
   {
    "phan": "Dạng đề và tạo bố cục",
    "ghiChu": "chương 5–6",
    "tuKhoa": "",
    "buoi": [
     {
      "id": "mt2-dang-de",
      "ten": "Các dạng đề"
     },
     {
      "id": "mt2-tong-hop",
      "ten": "Tạo bố cục và bài tính giờ"
     }
    ]
   }
  ]
 }
};
export const BUOI_MON = { hhcb: { moDau: MO_DAU, phan: PHAN_BUOI }, ...KHUNG };

// Sổ lỗi: học viên tự ghi lỗi bài của từng buổi. Hình và bố cục đứng đầu vì phải sửa trước.
export const LOI = [
  { ma: "hinh", ten: "Sai hình", uuTien: true, sua: "dựng lại khung hình, đo tỷ lệ so với mẫu bằng que đo, kiểm tra lại trục." },
  { ma: "bocuc", ten: "Lệch bố cục", uuTien: true, sua: "phác bố cục nhỏ trước, cân khoảng trống bốn phía, không để sát mép hoặc lọt thỏm." },
  { ma: "nhat", ten: "Sắc độ nhạt", sua: "đẩy mạnh mảng tối, nhấn chỗ tối nhất." },
  { ma: "xam", ten: "Sắc độ xám, không tách mảng", sua: "nheo mắt tìm 3 mảng sáng, vừa, tối rồi tách rõ." },
  { ma: "dam", ten: "Quá đậm, bết", sua: "đan nhẹ nhiều lớp, giữ sáng, dùng tẩy dẻo lấy lại sáng." },
  { ma: "net", ten: "Nét bẩn", sua: "giữ tay sạch, kê giấy lót tay, nét đi một chiều, không tô đi tô lại." },
  { ma: "chatlieu", ten: "Không ra chất liệu", sua: "so độ tương phản và độ sắc của điểm sáng theo từng chất liệu." },
];
