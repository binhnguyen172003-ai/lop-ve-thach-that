// KHUNG giáo trình theo buổi: file này công khai trên mạng nên CHỈ để tên chuyên đề, tên buổi.
// Nội dung chi tiết (kiến thức, bài trên lớp, bài về nhà) nằm trong Firestore giaotrinh/_lotrinh, chỉ người đã duyệt đọc được.
// Quản lý nạp ở trang Giáo trình → "Nạp nội dung theo buổi". KHÔNG chép giáo án vào đây.
// KHÔNG đổi "id" của buổi đã có: tiến độ học viên lưu theo id này.
import { MO_DAU, PHAN_BUOI } from "./bai-tap-buoi.js?v=20261223d";

const KHUNG = {
 "hhn": {
  "moDau": {
   "tieuDe": "Hình hoạ người: 78 buổi, từ từng bộ phận, bán thân đến toàn thân người thật"
  },
  "phan": [
   {
    "phan": "Mắt",
    "ghiChu": "đủ 4 góc",
    "tuKhoa": "mắt",
    "buoi": [
     {
      "id": "hhn-mat",
      "ten": "Mắt: chính diện"
     },
     {
      "id": "hhn-mat-2",
      "ten": "Mắt: góc 2/3"
     },
     {
      "id": "hhn-mat-3",
      "ten": "Mắt: góc 3/4"
     },
     {
      "id": "hhn-mat-4",
      "ten": "Mắt: góc 1/2"
     }
    ]
   },
   {
    "phan": "Mũi",
    "ghiChu": "đủ 4 góc",
    "tuKhoa": "mũi",
    "buoi": [
     {
      "id": "hhn-mui",
      "ten": "Mũi: chính diện"
     },
     {
      "id": "hhn-mui-2",
      "ten": "Mũi: góc 2/3"
     },
     {
      "id": "hhn-mui-3",
      "ten": "Mũi: góc 3/4"
     },
     {
      "id": "hhn-mui-4",
      "ten": "Mũi: góc 1/2"
     }
    ]
   },
   {
    "phan": "Môi",
    "ghiChu": "đủ 4 góc",
    "tuKhoa": "môi|miệng",
    "buoi": [
     {
      "id": "hhn-mieng",
      "ten": "Môi: chính diện"
     },
     {
      "id": "hhn-mieng-2",
      "ten": "Môi: góc 2/3"
     },
     {
      "id": "hhn-mieng-3",
      "ten": "Môi: góc 3/4"
     },
     {
      "id": "hhn-mieng-4",
      "ten": "Môi: góc 1/2"
     }
    ]
   },
   {
    "phan": "Tai",
    "ghiChu": "đủ 4 góc",
    "tuKhoa": "tai",
    "buoi": [
     {
      "id": "hhn-tai-2",
      "ten": "Tai: chính diện"
     },
     {
      "id": "hhn-tai-3",
      "ten": "Tai: góc 2/3"
     },
     {
      "id": "hhn-tai-4",
      "ten": "Tai: góc 3/4"
     },
     {
      "id": "hhn-tai",
      "ten": "Tai: góc 1/2"
     }
    ]
   },
   {
    "phan": "Ghép mắt, mũi, miệng",
    "ghiChu": "đủ 4 góc",
    "tuKhoa": "tam giác mặt|tỉ lệ mặt|tỷ lệ mặt|ngũ quan",
    "buoi": [
     {
      "id": "hhn-tam-giac-mat",
      "ten": "Ghép mặt: chính diện"
     },
     {
      "id": "hhn-ghep-2",
      "ten": "Ghép mặt: góc 2/3"
     },
     {
      "id": "hhn-ghep-3",
      "ten": "Ghép mặt: góc 3/4"
     },
     {
      "id": "hhn-ghep-4",
      "ten": "Ghép mặt: góc 1/2"
     }
    ]
   },
   {
    "phan": "Cổ và vai",
    "ghiChu": "đủ 4 góc",
    "tuKhoa": "cổ|vai",
    "buoi": [
     {
      "id": "hhn-co-toc",
      "ten": "Cổ vai: chính diện"
     },
     {
      "id": "hhn-co-vai-2",
      "ten": "Cổ vai: góc 2/3"
     },
     {
      "id": "hhn-co-vai-3",
      "ten": "Cổ vai: góc 3/4"
     },
     {
      "id": "hhn-co-vai-4",
      "ten": "Cổ vai: góc 1/2"
     }
    ]
   },
   {
    "phan": "Tóc",
    "ghiChu": "đủ 4 góc",
    "tuKhoa": "tóc",
    "buoi": [
     {
      "id": "hhn-toc-1",
      "ten": "Tóc: chính diện"
     },
     {
      "id": "hhn-toc-2",
      "ten": "Tóc: góc 2/3"
     },
     {
      "id": "hhn-toc-3",
      "ten": "Tóc: góc 3/4"
     },
     {
      "id": "hhn-toc-4",
      "ten": "Tóc: góc 1/2"
     }
    ]
   },
   {
    "phan": "Chân dung",
    "ghiChu": "đủ 4 góc, cuối cùng là mẫu thật",
    "tuKhoa": "chân dung|đầu|sọ|mặt",
    "buoi": [
     {
      "id": "hhn-cd-chinh-dien",
      "ten": "Chân dung 1: chính diện"
     },
     {
      "id": "hhn-cd-2",
      "ten": "Chân dung 2: góc 2/3"
     },
     {
      "id": "hhn-cd-3-4",
      "ten": "Chân dung 3: góc 3/4, phân tích bài mẫu"
     },
     {
      "id": "hhn-cd-4",
      "ten": "Chân dung 4: góc 3/4"
     },
     {
      "id": "hhn-cd-5",
      "ten": "Chân dung 5: góc 1/2"
     },
     {
      "id": "hhn-cd-nghieng",
      "ten": "Chân dung 6: mẫu thật, bài kiểm tra"
     }
    ]
   },
   {
    "phan": "Thân người",
    "ghiChu": "đủ 4 góc, phía sau và dồn chân",
    "tuKhoa": "thân(?! người mẫu)|ngực|lưng|bụng|chậu",
    "buoi": [
     {
      "id": "hhn-than-truoc",
      "ten": "Thân: chính diện"
     },
     {
      "id": "hhn-than-2-3",
      "ten": "Thân: góc 2/3"
     },
     {
      "id": "hhn-than-3-4",
      "ten": "Thân: góc 3/4"
     },
     {
      "id": "hhn-than-nghieng",
      "ten": "Thân: góc 1/2"
     },
     {
      "id": "hhn-than-4",
      "ten": "Thân: nhìn từ phía sau"
     },
     {
      "id": "hhn-than-2",
      "ten": "Thân: đứng dồn một chân"
     }
    ]
   },
   {
    "phan": "Bàn tay",
    "ghiChu": "đủ 8 dáng",
    "tuKhoa": "bàn tay|ngón tay",
    "buoi": [
     {
      "id": "hhn-ban-tay-khoi",
      "ten": "Bàn tay 1: tay mở"
     },
     {
      "id": "hhn-ban-tay-3",
      "ten": "Bàn tay 2: tay nắm"
     },
     {
      "id": "hhn-ban-tay-dang",
      "ten": "Bàn tay 3: tay cầm đồ vật"
     }
    ]
   },
   {
    "phan": "Cánh tay",
    "ghiChu": "đủ 4 góc",
    "tuKhoa": "cánh tay|cẳng tay|khuỷu",
    "buoi": [
     {
      "id": "hhn-canh-tay-thang",
      "ten": "Cánh tay 1: tay duỗi"
     },
     {
      "id": "hhn-canh-tay-gap",
      "ten": "Cánh tay 2: tay gập"
     },
     {
      "id": "hhn-canh-tay-3",
      "ten": "Cánh tay 3: tay chống và tay xoay"
     }
    ]
   },
   {
    "phan": "Kết hợp cánh tay và bàn tay",
    "ghiChu": "",
    "tuKhoa": "",
    "buoi": [
     {
      "id": "hhn-tay-kh-1",
      "ten": "Kết hợp tay 1: cả cánh tay cầm đồ vật"
     },
     {
      "id": "hhn-tay-kh-2",
      "ten": "Kết hợp tay 2: hai tay"
     }
    ]
   },
   {
    "phan": "Bán thân",
    "ghiChu": "đủ 4 góc, chưa có đầu gối",
    "tuKhoa": "",
    "buoi": [
     {
      "id": "hhn-bt-1",
      "ten": "Bán thân: chính diện"
     },
     {
      "id": "hhn-bt-2",
      "ten": "Bán thân: góc 2/3"
     },
     {
      "id": "hhn-bt-3",
      "ten": "Bán thân: góc 3/4"
     },
     {
      "id": "hhn-bt-4",
      "ten": "Bán thân: góc 1/2"
     }
    ]
   },
   {
    "phan": "Đầu gối",
    "ghiChu": "học cùng đùi và cẳng chân",
    "tuKhoa": "gối|đùi|cẳng chân",
    "buoi": [
     {
      "id": "hhn-dau-goi",
      "ten": "Đầu gối 1: chân đứng thẳng"
     },
     {
      "id": "hhn-chan-2",
      "ten": "Đầu gối 2: chân gập khi ngồi"
     },
     {
      "id": "hhn-chan-3",
      "ten": "Đầu gối 3: hai gối khi ngồi"
     }
    ]
   },
   {
    "phan": "Bàn chân",
    "ghiChu": "đủ 8 dáng",
    "tuKhoa": "bàn chân|gót|mắt cá",
    "buoi": [
     {
      "id": "hhn-ban-chan",
      "ten": "Bàn chân 1: nhìn nghiêng"
     },
     {
      "id": "hhn-ban-chan-2",
      "ten": "Bàn chân 2: góc 3/4"
     },
     {
      "id": "hhn-ban-chan-3",
      "ten": "Bàn chân 3: chân kiễng gót"
     }
    ]
   },
   {
    "phan": "Kết hợp đầu gối và bàn chân",
    "ghiChu": "",
    "tuKhoa": "",
    "buoi": [
     {
      "id": "hhn-chan-kh-1",
      "ten": "Kết hợp chân 1: chân đứng"
     },
     {
      "id": "hhn-chan-kh-2",
      "ten": "Kết hợp chân 2: chân ngồi"
     }
    ]
   },
   {
    "phan": "Toàn thân: học dựng hình",
    "ghiChu": "chỉ dựng hình và mảng lớn",
    "tuKhoa": "toàn thân|bán thân|dáng",
    "buoi": [
     {
      "id": "hhn-tt-chinh-dien",
      "ten": "Dựng hình: chính diện"
     },
     {
      "id": "hhn-tt-2-3",
      "ten": "Dựng hình: góc 2/3"
     },
     {
      "id": "hhn-tt-3-4",
      "ten": "Dựng hình: góc 3/4"
     },
     {
      "id": "hhn-tt-1-2",
      "ten": "Dựng hình: góc 1/2"
     }
    ]
   },
   {
    "phan": "Toàn thân: chép bài của lớp",
    "ghiChu": "",
    "tuKhoa": "chép bài",
    "buoi": [
     {
      "id": "hhn-chep-1",
      "ten": "Chép bài 1: ngồi, chính diện"
     },
     {
      "id": "hhn-chep-2",
      "ten": "Chép bài 2: ngồi, góc 3/4"
     },
     {
      "id": "hhn-chep-3",
      "ten": "Chép bài 3: đứng, góc 2/3"
     },
     {
      "id": "hhn-chep-4",
      "ten": "Chép bài 4: ngồi, góc 1/2"
     },
     {
      "id": "hhn-chep-5",
      "ten": "Chép bài 5: có quần áo nhiều nếp"
     },
     {
      "id": "hhn-chep-6",
      "ten": "Chép bài 6: tự chọn, hoàn thiện như bài thi"
     }
    ]
   },
   {
    "phan": "Toàn thân: vẽ theo ảnh người thật",
    "ghiChu": "không giới hạn số buổi, vẽ càng nhiều càng tốt",
    "tuKhoa": "vẽ theo ảnh",
    "buoi": [
     {
      "id": "hhn-anh-1",
      "ten": "Ảnh người thật: chính diện"
     },
     {
      "id": "hhn-anh-2",
      "ten": "Ảnh người thật: góc 2/3"
     },
     {
      "id": "hhn-anh-3",
      "ten": "Ảnh người thật: góc 3/4"
     },
     {
      "id": "hhn-anh-4",
      "ten": "Ảnh người thật: góc 1/2"
     }
    ]
   },
   {
    "phan": "Toàn thân: vẽ mẫu người thật",
    "ghiChu": "không giới hạn số buổi, vẽ càng nhiều càng tốt",
    "tuKhoa": "vẽ mẫu người thật",
    "buoi": [
     {
      "id": "hhn-that-1",
      "ten": "Mẫu người thật: chính diện"
     },
     {
      "id": "hhn-that-2",
      "ten": "Mẫu người thật: góc 2/3"
     },
     {
      "id": "hhn-that-3",
      "ten": "Mẫu người thật: góc 3/4"
     },
     {
      "id": "hhn-that-4",
      "ten": "Mẫu người thật: góc 1/2"
     }
    ]
   }
  ]
 },
 "tuong": {
  "moDau": {
   "tieuDe": "Hình hoạ tượng Khối V: 76 buổi, 152 bài, từ mắt tượng tròn đến tượng thi"
  },
  "phan": [
   {
    "phan": "Mắt tượng tròn",
    "ghiChu": "đủ 4 góc",
    "tuKhoa": "mắt tượng",
    "buoi": [
     {
      "id": "tg-mat",
      "ten": "Mắt tượng tròn: chính diện và 2/3"
     },
     {
      "id": "tg-mat-b2",
      "ten": "Mắt tượng tròn: góc 3/4 và 1/2"
     }
    ]
   },
   {
    "phan": "Mũi tượng tròn",
    "ghiChu": "đủ 4 góc",
    "tuKhoa": "mũi tượng",
    "buoi": [
     {
      "id": "tg-mui",
      "ten": "Mũi tượng tròn: chính diện và 2/3"
     },
     {
      "id": "tg-mui-b2",
      "ten": "Mũi tượng tròn: góc 3/4 và 1/2"
     }
    ]
   },
   {
    "phan": "Môi tượng tròn",
    "ghiChu": "đủ 4 góc",
    "tuKhoa": "môi tượng",
    "buoi": [
     {
      "id": "tg-moi",
      "ten": "Môi tượng tròn: chính diện và 2/3"
     },
     {
      "id": "tg-moi-b2",
      "ten": "Môi tượng tròn: góc 3/4 và 1/2"
     }
    ]
   },
   {
    "phan": "Tai tượng tròn",
    "ghiChu": "đủ 4 góc",
    "tuKhoa": "tai tượng",
    "buoi": [
     {
      "id": "tg-tai",
      "ten": "Tai tượng tròn: chính diện và 2/3"
     },
     {
      "id": "tg-tai-b2",
      "ten": "Tai tượng tròn: góc 3/4 và 1/2"
     }
    ]
   },
   {
    "phan": "Tượng trung niên",
    "ghiChu": "5 con, mỗi con 4 góc",
    "tuKhoa": "trung niên",
    "buoi": [
     {
      "id": "tg-trung-nien-chinh-dien",
      "ten": "Tượng trung niên 1: chính diện và 2/3"
     },
     {
      "id": "tg-trung-nien-3-4",
      "ten": "Tượng trung niên 1: góc 3/4 và 1/2"
     },
     {
      "id": "tg-trung-nien-2-a",
      "ten": "Tượng trung niên 2: chính diện và 2/3"
     },
     {
      "id": "tg-trung-nien-2-b",
      "ten": "Tượng trung niên 2: góc 3/4 và 1/2"
     },
     {
      "id": "tg-trung-nien-3-a",
      "ten": "Tượng trung niên 3: chính diện và 2/3"
     },
     {
      "id": "tg-trung-nien-3-b",
      "ten": "Tượng trung niên 3: góc 3/4 và 1/2"
     },
     {
      "id": "tg-trung-nien-4-a",
      "ten": "Tượng trung niên 4: chính diện và 2/3"
     },
     {
      "id": "tg-trung-nien-4-b",
      "ten": "Tượng trung niên 4: góc 3/4 và 1/2"
     },
     {
      "id": "tg-trung-nien-5-a",
      "ten": "Tượng trung niên 5: chính diện và 2/3"
     },
     {
      "id": "tg-trung-nien-5-b",
      "ten": "Tượng trung niên 5: góc 3/4 và 1/2"
     }
    ]
   },
   {
    "phan": "Tượng thanh niên",
    "ghiChu": "5 con, mỗi con 4 góc",
    "tuKhoa": "thanh niên",
    "buoi": [
     {
      "id": "tg-thanh-nien-1-a",
      "ten": "Tượng thanh niên 1: chính diện và 2/3"
     },
     {
      "id": "tg-thanh-nien-1-b",
      "ten": "Tượng thanh niên 1: góc 3/4 và 1/2"
     },
     {
      "id": "tg-thanh-nien-2-a",
      "ten": "Tượng thanh niên 2: chính diện và 2/3"
     },
     {
      "id": "tg-thanh-nien-2-b",
      "ten": "Tượng thanh niên 2: góc 3/4 và 1/2"
     },
     {
      "id": "tg-thanh-nien-3-a",
      "ten": "Tượng thanh niên 3: chính diện và 2/3"
     },
     {
      "id": "tg-thanh-nien-3-b",
      "ten": "Tượng thanh niên 3: góc 3/4 và 1/2"
     },
     {
      "id": "tg-thanh-nien-4-a",
      "ten": "Tượng thanh niên 4: chính diện và 2/3"
     },
     {
      "id": "tg-thanh-nien-4-b",
      "ten": "Tượng thanh niên 4: góc 3/4 và 1/2"
     },
     {
      "id": "tg-thanh-nien-5-a",
      "ten": "Tượng thanh niên 5: chính diện và 2/3"
     },
     {
      "id": "tg-thanh-nien-5-b",
      "ten": "Tượng thanh niên 5: góc 3/4 và 1/2"
     }
    ]
   },
   {
    "phan": "Tượng đầu lâu và lột cơ",
    "ghiChu": "8 bài, đủ góc",
    "tuKhoa": "đầu lâu|lột cơ",
    "buoi": [
     {
      "id": "tg-dau-lau",
      "ten": "Tượng đầu lâu: chính diện và 2/3"
     },
     {
      "id": "tg-dau-lau-b",
      "ten": "Tượng đầu lâu: góc 3/4 và 1/2"
     },
     {
      "id": "tg-lot-co",
      "ten": "Tượng lột cơ: chính diện và 2/3"
     },
     {
      "id": "tg-lot-co-b",
      "ten": "Tượng lột cơ: góc 3/4 và 1/2"
     }
    ]
   },
   {
    "phan": "Tượng bà già và ông già",
    "ghiChu": "nếp nhăn, bọng mắt, má hóp",
    "tuKhoa": "bà già|ông già",
    "buoi": [
     {
      "id": "tg-ba-gia",
      "ten": "Tượng bà già: chính diện và 2/3"
     },
     {
      "id": "tg-ba-gia-b",
      "ten": "Tượng bà già: góc 3/4 và 1/2"
     },
     {
      "id": "tg-ong-gia",
      "ten": "Tượng ông già: chính diện và 2/3"
     },
     {
      "id": "tg-ong-gia-b",
      "ten": "Tượng ông già: góc 3/4 và 1/2"
     }
    ]
   },
   {
    "phan": "Tượng trẻ con",
    "ghiChu": "nữ và nam, mỗi con 4 góc",
    "tuKhoa": "trẻ con",
    "buoi": [
     {
      "id": "tg-tre-con",
      "ten": "Tượng trẻ con nữ: chính diện và 2/3"
     },
     {
      "id": "tg-tre-con-b",
      "ten": "Tượng trẻ con nữ: góc 3/4 và 1/2"
     },
     {
      "id": "tg-tre-con-nam",
      "ten": "Tượng trẻ con nam: chính diện và 2/3"
     },
     {
      "id": "tg-tre-con-nam-b",
      "ten": "Tượng trẻ con nam: góc 3/4 và 1/2"
     }
    ]
   },
   {
    "phan": "Tượng thi các năm",
    "ghiChu": "10 con, mỗi con 4 góc",
    "tuKhoa": "tượng thi",
    "buoi": [
     {
      "id": "tg-thi-chinh-dien",
      "ten": "Tượng thi 1: chính diện và 2/3"
     },
     {
      "id": "tg-thi-3-4",
      "ten": "Tượng thi 1: góc 3/4 và 1/2"
     },
     {
      "id": "tg-thi-2-a",
      "ten": "Tượng thi 2: chính diện và 2/3"
     },
     {
      "id": "tg-thi-2-b",
      "ten": "Tượng thi 2: góc 3/4 và 1/2"
     },
     {
      "id": "tg-thi-3-a",
      "ten": "Tượng thi 3: chính diện và 2/3"
     },
     {
      "id": "tg-thi-3-b",
      "ten": "Tượng thi 3: góc 3/4 và 1/2"
     },
     {
      "id": "tg-thi-4-a",
      "ten": "Tượng thi 4: chính diện và 2/3"
     },
     {
      "id": "tg-thi-4-b",
      "ten": "Tượng thi 4: góc 3/4 và 1/2"
     },
     {
      "id": "tg-thi-5-a",
      "ten": "Tượng thi 5: chính diện và 2/3"
     },
     {
      "id": "tg-thi-5-b",
      "ten": "Tượng thi 5: góc 3/4 và 1/2"
     },
     {
      "id": "tg-thi-6-a",
      "ten": "Tượng thi 6: chính diện và 2/3"
     },
     {
      "id": "tg-thi-6-b",
      "ten": "Tượng thi 6: góc 3/4 và 1/2"
     },
     {
      "id": "tg-thi-7-a",
      "ten": "Tượng thi 7: chính diện và 2/3"
     },
     {
      "id": "tg-thi-7-b",
      "ten": "Tượng thi 7: góc 3/4 và 1/2"
     },
     {
      "id": "tg-thi-8-a",
      "ten": "Tượng thi 8: chính diện và 2/3"
     },
     {
      "id": "tg-thi-8-b",
      "ten": "Tượng thi 8: góc 3/4 và 1/2"
     },
     {
      "id": "tg-thi-9-a",
      "ten": "Tượng thi 9: chính diện và 2/3"
     },
     {
      "id": "tg-thi-9-b",
      "ten": "Tượng thi 9: góc 3/4 và 1/2"
     },
     {
      "id": "tg-thi-10-a",
      "ten": "Tượng thi 10: chính diện và 2/3"
     },
     {
      "id": "tg-thi-10-b",
      "ten": "Tượng thi 10: góc 3/4 và 1/2"
     }
    ]
   },
   {
    "phan": "Tượng Tây",
    "ghiChu": "4 con, mỗi con 4 góc",
    "tuKhoa": "tượng tây",
    "buoi": [
     {
      "id": "tg-tay-chinh-dien",
      "ten": "Tượng Tây 1: chính diện và 2/3"
     },
     {
      "id": "tg-tay-3-4",
      "ten": "Tượng Tây 1: góc 3/4 và 1/2"
     },
     {
      "id": "tg-tay-2-a",
      "ten": "Tượng Tây 2: chính diện và 2/3"
     },
     {
      "id": "tg-tay-2-b",
      "ten": "Tượng Tây 2: góc 3/4 và 1/2"
     },
     {
      "id": "tg-tay-3-a",
      "ten": "Tượng Tây 3: chính diện và 2/3"
     },
     {
      "id": "tg-tay-3-b",
      "ten": "Tượng Tây 3: góc 3/4 và 1/2"
     },
     {
      "id": "tg-tay-4-a",
      "ten": "Tượng Tây 4: chính diện và 2/3"
     },
     {
      "id": "tg-tay-4-b",
      "ten": "Tượng Tây 4: góc 3/4 và 1/2"
     }
    ]
   },
   {
    "phan": "Tượng nâng cao",
    "ghiChu": "tượng Việt khó, 4 con, mỗi con 4 góc",
    "tuKhoa": "nâng cao",
    "buoi": [
     {
      "id": "tg-nc-1",
      "ten": "Tượng nâng cao 1: chính diện và 2/3"
     },
     {
      "id": "tg-nc-2",
      "ten": "Tượng nâng cao 1: góc 3/4 và 1/2"
     },
     {
      "id": "tg-nc-2-a",
      "ten": "Tượng nâng cao 2: chính diện và 2/3"
     },
     {
      "id": "tg-nc-2-b",
      "ten": "Tượng nâng cao 2: góc 3/4 và 1/2"
     },
     {
      "id": "tg-nc-3-a",
      "ten": "Tượng nâng cao 3: chính diện và 2/3"
     },
     {
      "id": "tg-nc-3-b",
      "ten": "Tượng nâng cao 3: góc 3/4 và 1/2"
     },
     {
      "id": "tg-nc-4-a",
      "ten": "Tượng nâng cao 4: chính diện và 2/3"
     },
     {
      "id": "tg-nc-4-b",
      "ten": "Tượng nâng cao 4: góc 3/4 và 1/2"
     }
    ]
   }
  ]
 },
 "mau": {
  "moDau": {
   "tieuDe": "Màu và bố cục màu: 54 buổi, từ pha màu đến luyện đề"
  },
  "phan": [
   {
    "phan": "Pha màu pha sẵn (Pentel)",
    "ghiChu": "lớp dùng màu này",
    "tuKhoa": "pentel|poster|gouache|pha sẵn",
    "buoi": [
     {
      "id": "mau-to-ke",
      "ten": "Pha và tô màu Pentel"
     }
    ]
   },
   {
    "phan": "Pha màu bột",
    "ghiChu": "tự chọn, khi học thêm chất liệu màu bột",
    "tuKhoa": "màu bột|nghiền",
    "tuChon": true,
    "buoi": [
     {
      "id": "mau-bot",
      "ten": "Nghiền, pha và tô màu bột"
     }
    ]
   },
   {
    "phan": "Sắc độ đen trắng",
    "ghiChu": "nền của mọi bài màu",
    "tuKhoa": "đen trắng|trắng đen|sắc độ",
    "buoi": [
     {
      "id": "mau-chuyen-trang-den",
      "ten": "Thang chuyển sắc trắng đen"
     },
     {
      "id": "mau-den-trang-nv",
      "ten": "Đặt đen trắng cho nhân vật"
     }
    ]
   },
   {
    "phan": "Sắc độ của 3 màu cơ bản",
    "ghiChu": "vàng, đỏ, xanh",
    "tuKhoa": "3 màu cơ bản|ba màu cơ bản",
    "buoi": [
     {
      "id": "mau-trang-den-mot-mau",
      "ten": "Thang chuyển sắc của 3 màu"
     }
    ]
   },
   {
    "phan": "Vòng tròn 12 màu",
    "ghiChu": "",
    "tuKhoa": "12 màu",
    "buoi": [
     {
      "id": "mau-vong-12",
      "ten": "Làm vòng 12 màu"
     }
    ]
   },
   {
    "phan": "Vòng tròn 24 màu",
    "ghiChu": "2 buổi",
    "tuKhoa": "24 màu",
    "buoi": [
     {
      "id": "mau-vong-24",
      "ten": "Làm vòng 24 màu"
     },
     {
      "id": "mau-vong-24-nv",
      "ten": "Dùng vòng 24 màu cho nhân vật"
     }
    ]
   },
   {
    "phan": "Chuyển sắc trắng đen của vòng 12 màu",
    "ghiChu": "2 buổi",
    "tuKhoa": "chuyển sắc",
    "buoi": [
     {
      "id": "mau-vong-trang-den",
      "ten": "Làm vòng chuyển sắc trắng đen"
     },
     {
      "id": "mau-vong-trang-den-nv",
      "ten": "Dùng cho nhân vật"
     }
    ]
   },
   {
    "phan": "Màu nóng, màu lạnh và màu đơn sắc",
    "ghiChu": "2 buổi",
    "tuKhoa": "đơn sắc|nóng|lạnh|hoà sắc|hòa sắc",
    "buoi": [
     {
      "id": "mau-don-sac",
      "ten": "Đơn sắc với một màu nóng"
     },
     {
      "id": "mau-don-sac-lanh",
      "ten": "Đơn sắc với một màu lạnh"
     }
    ]
   },
   {
    "phan": "Màu tương đồng",
    "ghiChu": "2 buổi",
    "tuKhoa": "tương đồng",
    "buoi": [
     {
      "id": "mau-tuong-dong-nong",
      "ten": "Tương đồng nóng"
     },
     {
      "id": "mau-tuong-dong-lanh",
      "ten": "Tương đồng lạnh"
     }
    ]
   },
   {
    "phan": "Màu tương phản",
    "ghiChu": "2 buổi",
    "tuKhoa": "tương phản|trung gian|xám",
    "buoi": [
     {
      "id": "mau-tuong-phan",
      "ten": "Cặp tương phản"
     },
     {
      "id": "mau-tuong-phan-xam",
      "ten": "Xám và màu trung gian"
     }
    ]
   },
   {
    "phan": "Phối màu bộ 3",
    "ghiChu": "2 buổi",
    "tuKhoa": "bộ 3",
    "buoi": [
     {
      "id": "mau-bo-3",
      "ten": "Bổ túc xen kẽ"
     },
     {
      "id": "mau-bo-3-deu",
      "ten": "Tam giác đều"
     }
    ]
   },
   {
    "phan": "Phối màu bộ 4",
    "ghiChu": "2 buổi",
    "tuKhoa": "bộ 4",
    "buoi": [
     {
      "id": "mau-bo-4",
      "ten": "Bộ 4 hình chữ nhật"
     },
     {
      "id": "mau-bo-4-vuong",
      "ten": "Bộ 4 hình vuông"
     }
    ]
   },
   {
    "phan": "Tập làm bài bố cục màu",
    "ghiChu": "4 buổi",
    "tuKhoa": "tập làm bố cục|bố cục màu",
    "buoi": [
     {
      "id": "bcm-nhan-vat-lop",
      "ten": "Đọc sắc độ: chép bố cục đen trắng"
     },
     {
      "id": "bcm-tap-2",
      "ten": "Đặt màu cho bố cục có sẵn"
     },
     {
      "id": "bcm-tap-3",
      "ten": "Nhân vật chính nhiều lớp"
     },
     {
      "id": "bcm-tap-4",
      "ten": "Nền và mảng trung gian"
     }
    ]
   },
   {
    "phan": "Bố cục màu Kiến trúc",
    "ghiChu": "8 buổi, mỗi bài lớn 2 buổi",
    "tuKhoa": "kiến trúc",
    "buoi": [
     {
      "id": "bcm-chieu-sau-nen",
      "ten": "Cách điệu dáng người"
     },
     {
      "id": "bcm-kt-2",
      "ten": "Cách điệu nhà, cây, xe"
     },
     {
      "id": "bcm-kt-3",
      "ten": "Bài 1, buổi 1: bố cục và đen trắng"
     },
     {
      "id": "bcm-kt-4",
      "ten": "Bài 1, buổi 2: lên màu"
     },
     {
      "id": "bcm-kt-5",
      "ten": "Bài 2, buổi 1: bố cục và đen trắng"
     },
     {
      "id": "bcm-kt-6",
      "ten": "Bài 2, buổi 2: lên màu"
     },
     {
      "id": "bcm-kt-7",
      "ten": "Bài 3, buổi 1: chủ đề tự chọn"
     },
     {
      "id": "bcm-kt-8",
      "ten": "Bài 3, buổi 2: lên màu và tự chấm"
     }
    ]
   },
   {
    "phan": "Bố cục màu MTCN",
    "ghiChu": "9 buổi",
    "tuKhoa": "mtcn|mỹ thuật công nghiệp",
    "buoi": [
     {
      "id": "bcm-cat-noi",
      "ten": "Dạng 1: chép và phân tích"
     },
     {
      "id": "bcm-mt-2",
      "ten": "Dạng 2: chép và phân tích"
     },
     {
      "id": "bcm-mt-3",
      "ten": "Dạng 3: chép và phân tích"
     },
     {
      "id": "bcm-mt-4",
      "ten": "Hoà sắc nóng"
     },
     {
      "id": "bcm-mt-5",
      "ten": "Hoà sắc lạnh"
     },
     {
      "id": "bcm-mt-6",
      "ten": "Hoà sắc tương phản"
     },
     {
      "id": "bcm-mt-7",
      "ten": "Một nhân vật, ba điểm sáng"
     },
     {
      "id": "bcm-mt-8",
      "ten": "Bài tự làm, buổi 1: bố cục và đen trắng"
     },
     {
      "id": "bcm-mt-9",
      "ten": "Bài tự làm, buổi 2: lên màu"
     }
    ]
   },
   {
    "phan": "Luyện đề Kiến trúc",
    "ghiChu": "đề các năm",
    "tuKhoa": "đề kiến trúc",
    "buoi": [
     {
      "id": "bcd-kien-truc",
      "ten": "Đề 2019: công trình kiến trúc"
     },
     {
      "id": "bcd-kt-2",
      "ten": "Đề 2020: một môn thể thao"
     },
     {
      "id": "bcd-kt-3",
      "ten": "Đề 2018: đồ chơi bằng khối hình học"
     },
     {
      "id": "bcd-kt-4",
      "ten": "Đề 2017: lễ hội"
     },
     {
      "id": "bcd-kt-5",
      "ten": "Đề 2016: con giáp"
     },
     {
      "id": "bcd-kt-6",
      "ten": "Đề chủ đề tự chọn"
     }
    ]
   },
   {
    "phan": "Luyện đề MTCN",
    "ghiChu": "đề các năm",
    "tuKhoa": "đề mtcn",
    "buoi": [
     {
      "id": "bcd-mtcn",
      "ten": "Đề 2020: những chiếc lá"
     },
     {
      "id": "bcd-mt-2",
      "ten": "Đề 2019: đèn lồng"
     },
     {
      "id": "bcd-mt-3",
      "ten": "Đề 2018: hoa sen"
     },
     {
      "id": "bcd-mt-4",
      "ten": "Đề 2017: chiếc ô"
     },
     {
      "id": "bcd-mt-5",
      "ten": "Đề 2015: con ong"
     },
     {
      "id": "bcd-mt-6",
      "ten": "Đề tự chọn"
     }
    ]
   },
   {
    "phan": "Thi thử tính giờ",
    "ghiChu": "không giới hạn số buổi",
    "tuKhoa": "thi thử|tính giờ",
    "buoi": [
     {
      "id": "bcd-luyen-de",
      "ten": "Thi thử đề Kiến trúc"
     },
     {
      "id": "bcd-thi-mt",
      "ten": "Thi thử đề MTCN"
     }
    ]
   }
  ]
 },
 "mt2": {
  "moDau": {
   "tieuDe": "Mỹ thuật 2: 35 buổi, từ điểm, nét đến bài thi hoàn chỉnh"
  },
  "phan": [
   {
    "phan": "Nhập môn Mỹ thuật 2",
    "ghiChu": "",
    "tuKhoa": "nhập môn|giới thiệu",
    "buoi": [
     {
      "id": "mt2-gioi-thieu",
      "ten": "Làm quen dạng đề"
     }
    ]
   },
   {
    "phan": "Điểm, tuyến, diện",
    "ghiChu": "",
    "tuKhoa": "điểm|tuyến|diện",
    "buoi": [
     {
      "id": "mt2-yeu-to-tao-hinh",
      "ten": "Dùng điểm và tuyến"
     },
     {
      "id": "mt2-dien",
      "ten": "Dùng diện"
     }
    ]
   },
   {
    "phan": "Các loại nét",
    "ghiChu": "",
    "tuKhoa": "nét",
    "buoi": [
     {
      "id": "mt2-net-co-ban",
      "ten": "Bảng nét và cảm giác"
     },
     {
      "id": "mt2-net-2",
      "ten": "Kể chuyện bằng nét"
     }
    ]
   },
   {
    "phan": "Hình",
    "ghiChu": "",
    "tuKhoa": "hình cơ bản|hình tự do",
    "buoi": [
     {
      "id": "mt2-net-chat-lieu",
      "ten": "Từ hình cơ bản sang hình mở rộng"
     },
     {
      "id": "mt2-hinh-2",
      "ten": "Hình biểu hiện"
     }
    ]
   },
   {
    "phan": "Khối",
    "ghiChu": "",
    "tuKhoa": "khối trong tạo hình",
    "buoi": [
     {
      "id": "mt2-net-dang-nguoi",
      "ten": "Cắt gọt khối cơ bản"
     },
     {
      "id": "mt2-khoi-2",
      "ten": "Ghép khối thành vật"
     }
    ]
   },
   {
    "phan": "Phác dáng bằng nét biểu hiện",
    "ghiChu": "người, động vật, công trình",
    "tuKhoa": "phác dáng|ký hoạ|ký họa",
    "buoi": [
     {
      "id": "mt2-net-cong-trinh",
      "ten": "Dáng người"
     },
     {
      "id": "mt2-dang-vat",
      "ten": "Động vật"
     },
     {
      "id": "mt2-dang-nha",
      "ten": "Công trình"
     }
    ]
   },
   {
    "phan": "Quan hệ vị trí trên mặt tranh",
    "ghiChu": "ngoài nhau, tiếp xúc, trong nhau",
    "tuKhoa": "quan hệ|ngoài nhau|tiếp xúc|trong nhau",
    "buoi": [
     {
      "id": "mt2-chinh-phu",
      "ten": "Ngoài nhau: xa và gần"
     },
     {
      "id": "mt2-lien-ket",
      "ten": "Bốn cách nối hình ở xa"
     },
     {
      "id": "mt2-tiep-xuc",
      "ten": "Tiếp xúc và giao nhau"
     },
     {
      "id": "mt2-trong-nhau",
      "ten": "Trong nhau"
     }
    ]
   },
   {
    "phan": "Hàng lối, nhịp điệu và đối xứng",
    "ghiChu": "",
    "tuKhoa": "hàng lối|nhịp|đối xứng",
    "buoi": [
     {
      "id": "mt2-trung-gian-nen",
      "ten": "Bốn loại nhịp"
     },
     {
      "id": "mt2-doi-xung",
      "ten": "Đối xứng và biến thể"
     }
    ]
   },
   {
    "phan": "Ba phương pháp tạo hình",
    "ghiChu": "cách điệu, cộng hình, chia cắt",
    "tuKhoa": "cách điệu|cộng hình|chia cắt",
    "buoi": [
     {
      "id": "mt2-mang-diem-sang",
      "ten": "Cách điệu"
     },
     {
      "id": "mt2-cong-hinh",
      "ten": "Cộng hình"
     },
     {
      "id": "mt2-chia-cat",
      "ten": "Chia cắt"
     }
    ]
   },
   {
    "phan": "Sắc độ trong bố cục",
    "ghiChu": "",
    "tuKhoa": "sắc độ",
    "buoi": [
     {
      "id": "mt2-sac-do",
      "ten": "Ba phương án sắc độ"
     },
     {
      "id": "mt2-sac-do-2",
      "ten": "Sắc độ và chiều sâu"
     }
    ]
   },
   {
    "phan": "Không gian trong tạo hình",
    "ghiChu": "",
    "tuKhoa": "không gian",
    "buoi": [
     {
      "id": "mt2-khong-gian",
      "ten": "Trung Quốc và Ai Cập"
     },
     {
      "id": "mt2-khong-gian-2",
      "ten": "Ấn Độ và Phục Hưng"
     },
     {
      "id": "mt2-khong-gian-3",
      "ten": "Trừu tượng và lập thể"
     }
    ]
   },
   {
    "phan": "Các dạng đề",
    "ghiChu": "",
    "tuKhoa": "dạng đề|tự thân|cổ động|trang trí|logo",
    "buoi": [
     {
      "id": "mt2-dang-de",
      "ten": "Tự thân và cổ động"
     },
     {
      "id": "mt2-trang-tri",
      "ten": "Trang trí"
     },
     {
      "id": "mt2-logo",
      "ten": "Logo và bài khối 3D"
     }
    ]
   },
   {
    "phan": "Tạo bố cục hoàn chỉnh",
    "ghiChu": "Kiến trúc và MTCN",
    "tuKhoa": "tạo bố cục|bố cục hoàn chỉnh",
    "buoi": [
     {
      "id": "mt2-tong-hop",
      "ten": "Đề Kiến trúc, buổi 1: phác bố cục"
     },
     {
      "id": "mt2-bc-2",
      "ten": "Đề Kiến trúc, buổi 2: sắc độ"
     },
     {
      "id": "mt2-bc-3",
      "ten": "Đề MTCN, buổi 1: phác bố cục"
     },
     {
      "id": "mt2-bc-4",
      "ten": "Đề MTCN, buổi 2: sắc độ"
     }
    ]
   },
   {
    "phan": "Luyện đề tính giờ",
    "ghiChu": "không giới hạn số buổi",
    "tuKhoa": "tính giờ|thi thử",
    "buoi": [
     {
      "id": "mt2-gio-1",
      "ten": "Thi thử 1"
     },
     {
      "id": "mt2-gio-2",
      "ten": "Thi thử 2"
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
