// ĐỀ THI CÁC NĂM. Lớp chép lại yêu cầu của đề bằng lời ngắn gọn; mỗi đề có link nguồn để đối chiếu.
// Thêm đề: chép một dòng, sửa lại. Không có nguồn thì KHÔNG thêm; nguồn không ghi mục nào thì bỏ trống mục đó.
// truong: mã trường ở TRUONG_DE · mon: hh (hình hoạ) | mau (bố cục màu) | mt2 (bố cục tạo hình) | kh (tĩnh vật, phác thảo)
// khung: { k: "vuong" | "cn" | "tron" | "thang", a: rộng, b: cao, c: đáy nhỏ } tính bằng cm, web tự vẽ hình đúng tỷ lệ
export const TRUONG_DE = [
  { ma: "hau", ten: "Kiến trúc Hà Nội", day: "Trường Đại học Kiến trúc Hà Nội" },
  { ma: "mtcn", ten: "Mỹ thuật Công nghiệp", day: "Trường Đại học Mỹ thuật Công nghiệp" },
  { ma: "huce", ten: "Xây dựng Hà Nội", day: "Trường Đại học Xây dựng Hà Nội" },
  { ma: "nuae", ten: "Sư phạm Nghệ thuật TW", day: "Trường Đại học Sư phạm Nghệ thuật Trung ương" },
  { ma: "sis", ten: "SIS · ĐHQGHN", day: "Trường Khoa học liên ngành và Nghệ thuật, ĐHQGHN" },
];
export const MON_DE = { hh: "Hình hoạ", mau: "Bố cục màu", mt2: "Mỹ thuật 2", kh: "Tĩnh vật, phác thảo" };
const AT_V = "https://arttree.edu.vn/de-thi-mon-ve-my-thuat-dai-hoc-kien-truc.html", AT_M = "https://arttree.edu.vn/de-thi-bo-cuc-mau-mtcn.html", AT_H = "https://arttree.edu.vn/de-thi-ve-hinh-hoa-my-thuat.html",
  WE = "https://weart.vn/kien-thuc/de-thi-truong-dai-hoc-kien-truc-ha-noi-qua-cac-nam/", ARC = "https://mythuatarc.com/tong-hop-de-thi-bo-cuc-mau-my-thuat-cong-nghiep-69.html", ARC_M = "https://mythuatarc.com/tong-hop-cac-de-thi-bo-cuc-mau-my-thuat-cong-nghiep-qua-cac-nam-923.html",
  SIS = "https://sis.vnu.edu.vn/Images/images/2026/260303_%C4%90%E1%BB%81%20tham%20kh%E1%BA%A3o/3_1_DethamkhaoNangkhieumythuat.pdf";
const CHI = "Chì đen", BOT = "Màu bột";
export const DE_THI = [
  // ---- Kiến trúc Hà Nội
  { truong: "hau", nam: 2026, mon: "hh", khoi: "V", ten: "Đầu tượng", de: "Vẽ đầu tượng theo mẫu bày sẵn trong phòng thi.", cl: CHI, phut: 210, nguon: AT_H },
  { truong: "hau", nam: 2026, mon: "mt2", khoi: "V", ten: "Tổ hợp khối lập phương", de: "Xếp các khối lập phương đặc thành một tổ hợp kiến trúc hiện đại, sáng tạo.", yc: ["Dùng tối đa 10 khối, kích thước khác nhau", "Khối bằng thạch cao trắng hoặc thuỷ tinh trong suốt", "Vẽ theo trục đo hoặc phối cảnh"], cl: CHI, phut: 150, nguon: AT_H },
  { truong: "hau", nam: 2025, mon: "mt2", khoi: "V", ten: "Đất thêu nắng", de: "Đọc đoạn trích bài thơ “Đi giữa đường thơm” của Huy Cận, làm một bố cục tạo hình diễn tả hình ảnh “đất thêu nắng”.", yc: ["Không quá 5 sắc độ"], khung: { k: "cn", a: 18, b: 24 }, cl: CHI, phut: 150, nguon: "https://tuyensinhhuongnghiep.vn/de-thi-mon-ve-my-thuat-ma-ngo-nhu-de-thi-van.htm" },
  { truong: "hau", nam: 2024, mon: "mt2", khoi: "V", ten: "Hà Nội sau 100 năm nữa", de: "Làm bố cục tạo hình về Hà Nội sau 100 năm nữa.", yc: ["Không quá 5 sắc độ"], khung: { k: "cn", a: 20, b: 25 }, cl: CHI, nguon: AT_V },
  { truong: "hau", nam: 2024, mon: "mau", khoi: "H", ten: "Hội ngộ", de: "Dùng hình ảnh chiếc quạt giấy kết hợp các đường nét cơ bản, làm bố cục trang trí màu về chủ đề “Hội ngộ”.", khung: { k: "vuong", a: 22, b: 22 }, cl: BOT, phut: 240, nguon: "https://sineart.vn/vi/tong-hop-de-thi/dai-hoc-kien-truc-ha-noi-2024" },
  { truong: "hau", nam: 2023, mon: "mt2", khoi: "V", ten: "Biển mùa hè", de: "Làm bố cục tạo hình về chủ đề “Biển mùa hè”.", yc: ["Dùng nhiều sắc độ khác nhau"], khung: { k: "cn", a: 24, b: 18 }, cl: CHI, nguon: AT_V },
  { truong: "hau", nam: 2022, mon: "mt2", khoi: "V", ten: "Kiến trúc với môi trường tự nhiên", de: "Dùng các hình tròn và hình tam giác dựng một bố cục tạo hình về chủ đề kiến trúc với môi trường tự nhiên.", yc: ["Số lượng, kích thước hình tuỳ ý; dùng cả hình hoặc một phần"], khung: { k: "tron", a: 20 }, cl: CHI, nguon: AT_V },
  { truong: "hau", nam: 2022, mon: "mau", khoi: "H", ten: "Đất nước hồi sinh sau đại dịch", de: "Từ những câu thơ cho trong đề, làm bố cục trang trí màu về vẻ đẹp đất nước, con người Việt Nam khi hồi sinh sau đại dịch.", khung: { k: "cn", a: 20, b: 25 }, cl: BOT, phut: 240, nguon: "https://thanhnien.vn/de-thi-ve-vao-truong-dai-hoc-kien-truc-cho-thi-sinh-cam-nhan-tho-1851478541.htm" },
  { truong: "hau", nam: 2021, mon: "mt2", khoi: "V", ten: "Vượt qua Covid-19", de: "Làm bố cục tạo hình gửi thông điệp về sức khoẻ và vượt qua dịch Covid-19.", khung: { k: "cn", a: 18, b: 25 }, cl: CHI, nguon: AT_V },
  { truong: "hau", nam: 2020, mon: "mt2", khoi: "V", ten: "Khối lập phương trong hình vuông", de: "Tổ hợp các khối lập phương đặc thành một bố cục tạo hình đẹp.", yc: ["Số khối không giới hạn, kích thước tự chọn", "Dùng nhiều sắc độ khác nhau"], khung: { k: "vuong", a: 20, b: 20 }, cl: CHI, nguon: AT_V },
  { truong: "hau", nam: 2017, mon: "mt2", khoi: "V", ten: "Trò chơi tuổi thơ", de: "Dùng mảng và hình làm bố cục tạo hình về trò chơi tuổi thơ.", nguon: WE },
  { truong: "hau", nam: 2017, mon: "mau", khoi: "H", ten: "Lễ hội", de: "Làm bố cục màu về đề tài lễ hội.", khung: { k: "cn", a: 20, b: 30 }, cl: "Màu bột hoặc tương đương", phut: 240, nguon: ARC },
  { truong: "hau", nam: 2017, mon: "hh", khoi: "H", ten: "Người bán thân", de: "Vẽ người bán thân, lấy từ đầu đến đầu gối.", phut: 240, nguon: ARC },
  { truong: "hau", nam: 2016, mon: "mt2", khoi: "V", ten: "Tình bạn", de: "Ghép hình thước kẻ, ê ke, thước đo độ thành bố cục tạo hình về chủ đề “Tình bạn”.", yc: ["Số lượng hình không giới hạn", "Dùng nhiều sắc độ"], khung: { k: "vuong", a: 21, b: 21 }, cl: CHI, nguon: WE },
  { truong: "hau", nam: 2016, mon: "mau", khoi: "H", ten: "Mười hai con giáp", de: "Cách điệu một con vật trong 12 con giáp thành bố cục trang trí màu, có thể thêm hình phụ. Chủ đề tự chọn.", yc: ["Chọn khung vuông 22 × 22 cm hoặc khung tròn đường kính 22 cm"], khung: { k: "vuong", a: 22, b: 22 }, cl: BOT, nguon: ARC },
  { truong: "hau", nam: 2015, mon: "mt2", khoi: "V", ten: "Mười ô thành hình", de: "Dùng các đường thẳng chia hình chữ nhật thành 10 ô, rồi xếp lại thành một hình ảnh có nghĩa.", nguon: ARC },
  { truong: "hau", nam: 2015, mon: "mau", khoi: "H", ten: "70 năm Quốc khánh", de: "Làm bố cục màu về hoạt động, thành tựu xây dựng và bảo vệ Tổ quốc, nhân kỷ niệm 70 năm Quốc khánh.", yc: ["Khung hình chữ nhật, kích thước tự chọn cho cân tờ giấy", "Màu không hạn chế"], cl: BOT, nguon: ARC },
  { truong: "hau", nam: 2013, mon: "mt2", khoi: "V", ten: "Bốn mùa", de: "Chọn một mùa trong năm, làm bố cục tạo hình diễn tả mùa đó.", yc: ["Có sắc độ đậm nhạt"], khung: { k: "cn", a: 18, b: 27 }, cl: CHI, nguon: WE },
  // ---- Mỹ thuật Công nghiệp
  { truong: "mtcn", nam: 2026, mon: "hh", khoi: "H", ten: "Nam thanh niên ngồi ghế", de: "Vẽ nam thanh niên cởi trần, mặc quần đùi, ngồi tựa nhẹ lưng ghế, mặt nhìn thẳng.", yc: ["Tay phải úp nhẹ trên đùi phải, cách gối 10 cm", "Tay trái úp trên đùi trái, sát hông"], cl: CHI, phut: 240, nguon: AT_H },
  { truong: "mtcn", nam: 2025, mon: "mau", khoi: "H", ten: "Điện thoại và ứng dụng", de: "Kết hợp điện thoại thông minh, biểu tượng ứng dụng công nghệ (Facebook, Grab, Shopee…) và các hình học cơ bản.", yc: ["Màu tự chọn"], khung: { k: "thang", a: 35, b: 25, c: 20 }, cl: BOT, nguon: AT_M },
  { truong: "mtcn", nam: 2024, mon: "mau", khoi: "H", ten: "75 năm thành lập trường", de: "Dùng chữ M in hoa, số 75 và các dụng cụ vẽ, làm bố cục hướng tới 75 năm thành lập trường.", yc: ["Màu và bố cục tự chọn"], khung: { k: "tron", a: 30 }, cl: BOT, phut: 240, nguon: "https://sineart.vn/tong-hop-de-thi/de-thi-bo-cuc-mau-dai-hoc-my-thuat-cong-nghiep-nam-2024" },
  { truong: "mtcn", nam: 2022, mon: "mau", khoi: "H", ten: "Chim bồ câu", de: "Dùng hình chim bồ câu kết hợp hình tròn, đường thẳng, đường cong.", yc: ["Hoà sắc tự chọn"], khung: { k: "cn", a: 25, b: 30 }, cl: BOT, nguon: AT_M },
  { truong: "mtcn", nam: 2021, mon: "mau", khoi: "H", ten: "Tuyến đầu chống dịch", de: "Lấy hình chữ thập làm chủ đạo, kết hợp đường thẳng, đường cong, đường chuyển động, nói về tinh thần của y bác sĩ tuyến đầu chống Covid-19.", yc: ["Hoà sắc tự do"], khung: { k: "vuong", a: 21, b: 21 }, cl: BOT, nguon: ARC_M },
  { truong: "mtcn", nam: 2020, mon: "mau", khoi: "H", ten: "Ba loại lá cây", de: "Khái quát 3 loại lá cây thành hoạ tiết để làm bố cục màu.", yc: ["Bố cục, màu tự chọn"], khung: { k: "cn", a: 25, b: 35 }, cl: BOT, phut: 240, nguon: AT_M },
  { truong: "mtcn", nam: 2019, mon: "mau", khoi: "H", ten: "Đèn ông sao", de: "Lấy đèn ông sao 5 cánh làm chính, kết hợp đèn lồng và đường chuyển động.", yc: ["Bố cục, màu tự chọn"], khung: { k: "cn", a: 25, b: 35 }, cl: BOT, phut: 240, nguon: AT_M },
  { truong: "mtcn", nam: 2018, mon: "mau", khoi: "H", ten: "Hoa sen", de: "Dùng hình tròn, bán nguyệt, đường thẳng, đường cong tạo hình hoa sen.", yc: ["Bố cục, hoà sắc tự chọn"], khung: { k: "vuong", a: 30, b: 30 }, cl: BOT, phut: 240, nguon: AT_M },
  { truong: "mtcn", nam: 2017, mon: "mau", khoi: "H", ten: "Chiếc ô", de: "Dùng hình chiếc ô kết hợp hình học và đường thẳng.", yc: ["Bố cục, hoà sắc tự chọn"], khung: { k: "tron", a: 35 }, cl: BOT, phut: 240, nguon: AT_M },
  { truong: "mtcn", nam: 2016, mon: "mau", khoi: "H", ten: "Cánh buồm", de: "Kết hợp cánh buồm, chữ S và đường cong cách điệu.", yc: ["Bố cục, màu tự chọn"], khung: { k: "cn", a: 37, b: 27 }, cl: BOT, phut: 240, nguon: AT_M },
  { truong: "mtcn", nam: 2015, mon: "mau", khoi: "H", ten: "Con ong", de: "Dùng hình tròn, đường cong, đường thẳng gợi hình con ong.", yc: ["Hoà sắc tự do"], khung: { k: "vuong", a: 25, b: 25 }, cl: BOT, nguon: ARC_M },
  { truong: "mtcn", nam: 2014, mon: "mau", khoi: "H", ten: "Quả bóng, chiếc nón, con cá", de: "Làm bố cục từ ba hình: quả bóng, chiếc nón và con cá.", yc: ["Bố cục, hoà sắc tự chọn"], khung: { k: "cn", a: 20, b: 40 }, cl: BOT, nguon: ARC_M },
  { truong: "mtcn", nam: 2013, mon: "mau", khoi: "H", ten: "Đồ dùng bữa ăn", de: "Dùng hình kỷ hà gợi bát, đũa, đĩa, thìa, muôi.", yc: ["Bố cục, hoà sắc tự chọn"], khung: { k: "cn", a: 28, b: 32 }, cl: BOT, nguon: ARC_M },
  { truong: "mtcn", nam: 2012, mon: "mau", khoi: "H", ten: "Chiếc xe đạp", de: "Dùng hình tròn và hình tam giác gợi chiếc xe đạp.", yc: ["Bố cục, hoà sắc tự chọn"], khung: { k: "cn", a: 25, b: 35 }, cl: BOT, nguon: ARC_M },
  { truong: "mtcn", nam: 2011, mon: "mau", khoi: "H", ten: "Tròn và chữ nhật", de: "Ghép hình tròn đường kính 20 cm với hình chữ nhật 16 × 23 cm thành một hình mới rồi trang trí.", yc: ["Bố cục, hoà sắc tự chọn"], cl: BOT, nguon: AT_M },
  { truong: "mtcn", nam: 2010, mon: "mau", khoi: "H", ten: "Hạc giấy, chong chóng", de: "Kết hợp con hạc giấy, chong chóng và khối hình học.", yc: ["Bố cục, hoà sắc tự chọn"], khung: { k: "vuong", a: 24, b: 24 }, cl: BOT, nguon: ARC_M },
  { truong: "mtcn", nam: 2009, mon: "mau", khoi: "H", ten: "Hình khối kiến trúc", de: "Sắp xếp các hình khối kiến trúc thành bố cục màu.", yc: ["Hoà sắc tuỳ ý"], khung: { k: "cn", a: 24, b: 30 }, cl: BOT, nguon: ARC_M },
  // ---- Xây dựng
  { truong: "huce", nam: 2026, mon: "kh", khoi: "V", ten: "Tĩnh vật thạch cao", de: "Vẽ nhóm tĩnh vật bày sẵn: khối chóp vuông thạch cao, khối cầu thạch cao và một cuộn dây gai.", yc: ["Diễn tả đủ sắc độ"], cl: CHI, nguon: AT_H },
  { truong: "huce", nam: 2026, mon: "kh", khoi: "V", ten: "Góc phố giáp Tết", de: "Vẽ phác thảo một góc phố những ngày giáp Tết theo hình dung hoặc hồi tưởng.", cl: CHI, nguon: AT_H },
  { truong: "huce", nam: 2025, mon: "kh", khoi: "V", ten: "Hội trường ngày lễ", de: "Vẽ phác thảo không gian bên trong một hội trường lớn trong lễ kỷ niệm thành lập trường, theo hình dung hoặc hồi tưởng.", cl: CHI, nguon: "https://svvn.tienphong.vn/de-thi-nang-khieu-truong-dh-xay-dung-ha-noi-2025-thi-sinh-danh-gia-de-de-lam-tu-tin-diem-cao-post1757659.tpo" },
  // ---- Sư phạm Nghệ thuật TW
  { truong: "nuae", nam: 2026, mon: "hh", khoi: "H", ten: "Tượng chân dung", de: "Vẽ tượng chân dung theo mẫu tại phòng thi.", yc: ["Mẫu nhìn thẳng, ánh sáng một chiều", "Khuôn khổ theo tờ giấy thi"], cl: CHI, phut: 240, nguon: AT_H },
  // ---- SIS
  { truong: "sis", nam: 2026, mon: "mau", khoi: "H", thamKhao: true, ten: "Thành phố", de: "Làm bố cục trang trí màu về chủ đề thành phố theo cách riêng của mình.", yc: ["Hoà sắc tự chọn", "Không sao chép tác phẩm khác, không vẽ nháp lên bài thi", "Bài vẽ cân với khổ giấy"], giay: "A3", cl: "Chọn một: màu bột, màu nước, gouache", phut: 150, nguon: SIS },
  { truong: "sis", nam: 2026, mon: "hh", khoi: "H", thamKhao: true, ten: "Nhóm mẫu vật", de: "Vẽ nhóm mẫu vật theo hình minh hoạ của đề, tự sắp xếp bố cục.", yc: ["Rõ đặc điểm, tỷ lệ, cấu trúc, chất liệu và chiều sáng", "Được vẽ theo trí nhớ, được xoay chiều mẫu"], giay: "A3", cl: CHI, phut: 90, nguon: SIS },
];
