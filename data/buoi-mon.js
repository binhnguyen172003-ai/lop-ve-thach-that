// Lộ trình theo buổi của từng môn trên trang Giáo trình: mỗi buổi có bài trên lớp, bài về nhà, lưu ý.
// Hình hoạ cơ bản lấy từ data/bai-tap-buoi.js. Các môn khác ở dưới, soạn theo lộ trình tuần đã có trên web.
// Muốn sửa: chỉ sửa chữ giữa hai dấu ngoặc kép. Thêm / bớt / đổi chỗ buổi thì số buổi tự đánh lại.
// KHÔNG đổi "id" của buổi đã có: tiến độ học viên lưu theo id này.
// "doc": mã bài lý thuyết (trang Giáo trình) học kèm chuyên đề đó. Bài lý thuyết không gắn vào đâu sẽ nằm ở đầu môn.
import { MO_DAU, PHAN_BUOI } from "./bai-tap-buoi.js?v=20261221theobuoi";

// Lưu ý chung của môn + 1 dòng lỗi hay gặp của riêng buổi
const tao = chung => (id, ten, lop, nha, loi) => ({ id, ten, lop, nha: Array.isArray(nha) ? nha : [nha],
  luuY: [...chung, ...(loi ? [["Lỗi hay gặp", loi]] : [])] });
const quyTrinh = (truoc, them = []) => [
  { ten: "Quy trình", soThuTu: true, y: [
    ["Trên lớp", "học bài mới của buổi, chụp lại mẫu và bài anh chị chữa."],
    ["Về nhà", truoc],
    ["Nộp bài", "mang bài đến lớp, chụp thêm ảnh nộp ở mục Bài tập."],
    ["Buổi sau", "anh chị kiểm tra bài về nhà trước, đạt thì học bài tiếp theo."] ] },
  { ten: "Tiêu chí lên bài", y: [
    ["Làm đủ bài về nhà", "được lên bài mới sớm."],
    ["Thiếu bài về nhà", "buổi đó làm lại bài cũ ở trên lớp để bù, chưa học bài mới."],
    ["Cuối buổi", "hỏi anh chị: bài hôm nay sai ở đâu, về nhà làm bài gì."] ] },
  ...them,
];

/* ---------------- HÌNH HOẠ NGƯỜI · KHỐI H: 11 chuyên đề, 24 buổi ---------------- */
const hhn = tao([
  ["Thứ tự", "đúng hình, đúng tỷ lệ, đúng cấu trúc trước, rồi mới lên khối và sắc độ, chi tiết để sau cùng."],
  ["Tỷ lệ", "luôn đo so với mẫu thật, không vẽ theo công thức thuộc lòng."],
  ["Sắc độ", "tách rõ sáng, vừa, tối theo mảng lớn trước, chưa vội đi chi tiết."],
]);
const HHN = {
  moDau: { tieuDe: "Hình hoạ người: 11 chuyên đề, 24 buổi", loi: "Chuyên đề 1–3 xây nền, 4–9 phát triển cấu trúc, 10–11 rèn quan sát mẫu thật và tự chủ. Đi buổi nào, về làm bài buổi đó.",
    muc: quyTrinh("vẽ lại bài trên lớp, sửa đúng những lỗi anh chị đã chỉ.", [{ ten: "Dụng cụ", y: [
      ["Giấy", "A3 cho bài bộ phận, A2 cho bài toàn thân."], ["Chì", "HB, 2B, 4B."], ["Mỗi ngày", "vẽ một ít, vào giờ cố định, đừng dồn vào tối trước buổi học."] ] }]) },
  phan: [
    { phan: "Mắt – mũi – miệng", ghiChu: "chuyên đề 1", buoi: [
      hhn("hhn-mat", "Mắt", "Dựng hình mắt theo khối cầu nhãn cầu và mí. Vẽ 1 mắt chính diện, 1 mắt nghiêng.", "Vẽ lại 2 mắt như trên lớp.", "vẽ con ngươi tròn đen đặc, quên mí trên có độ dày."),
      hhn("hhn-mui", "Mũi", "Dựng mũi theo khối hộp, chia mặt trên, mặt bên, mặt dưới. Vẽ mũi chính diện và 3/4.", "Vẽ lại 2 mũi như trên lớp.", "vẽ viền mũi bằng nét, không dùng mảng sáng tối để tạo khối."),
      hhn("hhn-mieng", "Miệng", "Dựng miệng trên khối trụ cong của hàm. Vẽ miệng chính diện và 3/4.", "Vẽ lại 2 miệng như trên lớp.", "môi vẽ phẳng như dán lên mặt, không theo độ cong của hàm."),
    ] },
    { phan: "Tam giác mặt", ghiChu: "chuyên đề 2", buoi: [
      hhn("hhn-tam-giac-mat", "Tam giác mặt", "Ghép mắt, mũi, miệng vào đúng vị trí trên khuôn mặt. Kẻ trục và tìm tam giác mắt – mũi – miệng.", "Vẽ lại tam giác mặt như trên lớp.", "từng bộ phận đẹp nhưng đặt lệch nhau vì không kẻ trục."),
    ] },
    { phan: "Tai – cổ – tóc", ghiChu: "chuyên đề 3", buoi: [
      hhn("hhn-tai", "Tai", "Dựng tai theo hình bao rồi chia các lớp vành tai. Vẽ tai nghiêng.", "Vẽ lại tai như trên lớp.", "đặt tai quá cao hoặc quá thấp so với mắt và mũi."),
      hhn("hhn-co-toc", "Cổ và tóc", "Gắn cổ vào đầu đúng hướng, vẽ tóc theo mảng khối lớn.", "Vẽ lại cổ và tóc như trên lớp.", "vẽ tóc từng sợi, mất khối đầu."),
    ] },
    { phan: "Chân dung", ghiChu: "chuyên đề 4", buoi: [
      hhn("hhn-cd-chinh-dien", "Chân dung chính diện", "Dựng khối đầu chính diện, chia tỷ lệ các bộ phận theo mẫu.", "Vẽ lại chân dung chính diện như trên lớp.", "khuôn mặt bị lệch vì không kẻ trục giữa."),
      hhn("hhn-cd-3-4", "Chân dung 3/4", "Dựng khối đầu xoay 3/4, các bộ phận co theo hướng xoay.", "Vẽ lại chân dung 3/4 như trên lớp.", "bên mặt xa vẫn vẽ rộng bằng bên mặt gần."),
      hhn("hhn-cd-nghieng", "Chân dung nghiêng", "Dựng đầu nghiêng: góc trán, sống mũi, cằm, vị trí tai.", "Vẽ lại chân dung nghiêng như trên lớp.", "hộp sọ phía sau vẽ quá nhỏ."),
    ] },
    { phan: "Thân", ghiChu: "chuyên đề 5", buoi: [
      hhn("hhn-than-truoc", "Thân phía trước", "Dựng khối lồng ngực và khối hông, nối bằng cột sống.", "Vẽ lại thân như trên lớp.", "lồng ngực và hông vẽ thành một khối liền."),
      hhn("hhn-than-nghieng", "Thân nghiêng và xoay", "Dựng thân ở góc nghiêng, thấy độ cong của cột sống.", "Vẽ lại thân nghiêng như trên lớp.", "lưng vẽ thẳng đứng, mất đường cong."),
    ] },
    { phan: "Bàn tay", ghiChu: "chuyên đề 6", buoi: [
      hhn("hhn-ban-tay-khoi", "Cấu trúc bàn tay", "Dựng bàn tay theo khối: lòng bàn tay, các đốt ngón, ngón cái.", "Vẽ lại bàn tay như trên lớp.", "ngón tay dài bằng nhau, đốt ngón không có hướng."),
      hhn("hhn-ban-tay-dang", "Bàn tay nhiều dáng", "Vẽ bàn tay nắm, cầm vật, xoè ở các góc.", "Vẽ lại 2 dáng tay như trên lớp.", "vẽ từng ngón rời, không giữ khối chung của bàn tay."),
    ] },
    { phan: "Cánh tay", ghiChu: "chuyên đề 7", buoi: [
      hhn("hhn-canh-tay-thang", "Cánh tay duỗi", "Dựng cánh tay theo các khối trụ, tìm khớp vai, khuỷu, cổ tay.", "Vẽ lại cánh tay như trên lớp.", "cánh tay vẽ như ống thẳng, mất chỗ phình của cơ."),
      hhn("hhn-canh-tay-gap", "Cánh tay gập", "Vẽ tay gập ở khuỷu, chỗ khối chồng lên nhau.", "Vẽ lại tay gập như trên lớp.", "khuỷu tay gãy gập, không có độ dày."),
    ] },
    { phan: "Đầu gối", ghiChu: "chuyên đề 8", buoi: [
      hhn("hhn-dau-goi", "Đầu gối", "Dựng khớp gối nối đùi và cẳng chân, thẳng và gập.", "Vẽ lại đầu gối như trên lớp.", "đùi và cẳng chân thẳng một trục, không lệch nhau."),
    ] },
    { phan: "Bàn chân", ghiChu: "chuyên đề 9", buoi: [
      hhn("hhn-ban-chan", "Bàn chân", "Dựng bàn chân theo khối nêm, vị trí mắt cá trong và ngoài.", "Vẽ lại bàn chân như trên lớp.", "hai mắt cá vẽ cao bằng nhau."),
    ] },
    { phan: "Vẽ toàn thân", ghiChu: "chuyên đề 10", buoi: [
      hhn("hhn-tt-chinh-dien", "Toàn thân chính diện", "Dựng dáng toàn thân: trục trọng tâm, tỷ lệ đầu với thân, chân.", "Vẽ lại toàn thân như trên lớp.", "người bị đổ vì không kẻ trục trọng tâm."),
      hhn("hhn-tt-2-3", "Toàn thân góc 2/3", "Dựng toàn thân xoay 2/3.", "Vẽ lại toàn thân 2/3 như trên lớp.", "vai và hông không xoay theo nhau."),
      hhn("hhn-tt-3-4", "Toàn thân góc 3/4", "Dựng toàn thân xoay 3/4.", "Vẽ lại toàn thân 3/4 như trên lớp.", "phần xa không co lại."),
      hhn("hhn-tt-1-2", "Toàn thân góc 1/2 (nghiêng)", "Dựng toàn thân nghiêng.", "Vẽ lại toàn thân nghiêng như trên lớp.", "dáng đứng cứng, mất đường cong lưng."),
    ] },
    { phan: "Vẽ toàn thân nâng cao", ghiChu: "chuyên đề 11 · mẫu thật", buoi: [
      hhn("hhn-tt-nc-1", "Toàn thân mẫu thật 1", "Vẽ mẫu thật, tự dựng hình và tự kiểm tra tỷ lệ.", "Vẽ lại bài trên lớp, tự kiểm tra lại tỷ lệ.", "vẽ theo trí nhớ thay vì nhìn mẫu."),
      hhn("hhn-tt-nc-2", "Toàn thân mẫu thật 2", "Mẫu thật ở góc nhìn mới.", "Vẽ lại bài trên lớp.", "đi chi tiết trước khi đúng dáng chung."),
      hhn("hhn-tt-nc-3", "Toàn thân mẫu thật 3", "Bài tổng hợp, tính giờ như đi thi.", "Vẽ lại bài trên lớp trong đúng thời gian.", "hết giờ khi chưa lên đủ sắc độ tổng thể."),
    ] },
  ],
};

/* ---------------- HÌNH HOẠ TƯỢNG · KHỐI V: 20 tuần ---------------- */
const tg = tao([
  ["Thứ tự", "đúng hình, đúng tỷ lệ, đúng cấu trúc trước, rồi mới đẩy khối và sắc độ."],
  ["Khối", "nhìn tượng thành các mảng phẳng lớn, đặt mảng sáng tối trước rồi mới chuyển mềm."],
  ["Nền", "đánh chuyển mềm, không đánh bo quanh tượng."],
]);
const GOC = [["chinh-dien", "chính diện"], ["2-3", "góc 2/3"], ["3-4", "góc 3/4"], ["1-2", "góc 1/2"]];
const LOI_GOC = { "chinh-dien": "hai bên mặt không cân vì không kẻ trục giữa.", "2-3": "bên xa vẫn vẽ rộng bằng bên gần.", "3-4": "mũi và gò má không đè lên đường viền mặt bên xa.", "1-2": "hộp sọ phía sau vẽ quá nhỏ." };
const bonGoc = (ma, ten, lop) => GOC.map(([g, t]) => tg(`tg-${ma}-${g}`, `${ten} ${t}`, `${lop} Vẽ ${t}.`, `Vẽ lại ${ten.toLowerCase()} ${t} như trên lớp.`, LOI_GOC[g]));
const TUONG = {
  moDau: { tieuDe: "Hình hoạ tượng: 20 tuần, xoay đủ các góc", loi: "Mỗi giai đoạn vẽ tượng ở 4 góc: chính diện, 2/3, 3/4, 1/2 để quen mẫu thi.",
    muc: quyTrinh("vẽ lại bài trên lớp, sửa đúng những lỗi anh chị đã chỉ.", [{ ten: "Dụng cụ", y: [["Giấy", "giấy Roman."], ["Chì", "chì mềm để lên sắc độ, chì cứng để dựng hình."]] }]) },
  phan: [
    { phan: "Tượng cơ bản", ghiChu: "tuần 1–3", buoi: bonGoc("cb", "Tượng cơ bản", "Dựng khối đầu tượng, kẻ trục, chia tỷ lệ các bộ phận theo mẫu.") },
    { phan: "Mắt, mũi, môi, tai tượng", ghiChu: "tuần 4–5 · thạch cao", buoi: [
      tg("tg-mat", "Mắt tượng", "Vẽ mắt thạch cao: dựng khối nhãn cầu và mí.", "Vẽ lại mắt tượng như trên lớp.", "viền mắt vẽ bằng nét đậm thay vì mảng."),
      tg("tg-mui", "Mũi tượng", "Vẽ mũi thạch cao: mặt trên, mặt bên, mặt dưới.", "Vẽ lại mũi tượng như trên lớp.", "mũi không có mặt dưới nên trông phẳng."),
      tg("tg-moi", "Môi tượng", "Vẽ môi thạch cao trên khối cong của hàm.", "Vẽ lại môi tượng như trên lớp.", "môi phẳng như dán lên mặt."),
      tg("tg-tai", "Tai tượng", "Vẽ tai thạch cao: hình bao rồi các lớp vành tai.", "Vẽ lại tai tượng như trên lớp.", "các lớp vành tai cùng một độ đậm."),
    ] },
    { phan: "Tượng nâng cao", ghiChu: "tuần 6–8", buoi: bonGoc("nc", "Tượng nâng cao", "Tượng có nhiều mảng khối hơn, giữ khối lớn khi đi chi tiết.") },
    { phan: "Tượng thi 1", ghiChu: "tuần 9–11", buoi: bonGoc("thi1", "Tượng thi 1", "Mẫu tượng hay ra trong đề thi.") },
    { phan: "Tượng thi 2", ghiChu: "tuần 12–14", buoi: bonGoc("thi2", "Tượng thi 2", "Mẫu tượng hay ra trong đề thi.") },
    { phan: "Tượng thi 3", ghiChu: "tuần 15–17", buoi: bonGoc("thi3", "Tượng thi 3", "Mẫu tượng hay ra trong đề thi.") },
    { phan: "Tượng Tây", ghiChu: "tuần 18–20", buoi: bonGoc("tay", "Tượng Tây", "Tượng Tây có khối mặt sâu, sống mũi cao.") },
  ],
};

/* ---------------- MÀU & BỐ CỤC MÀU: 36 tuần ---------------- */
const mau = tao([
  ["Màu", "pha đủ lượng cho cả mảng, đủ đặc để phủ kín, không loang, không lộ giấy."],
  ["Mép", "ke gọn, thẳng, không lem sang mảng bên cạnh."],
  ["Sắc độ", "nheo mắt kiểm tra: các mảng phải tách rõ sáng, vừa, tối."],
]);
const MAU = {
  moDau: { tieuDe: "Màu và bố cục màu: 36 tuần", loi: "Đi từ kỹ thuật tô, sắc độ, vòng màu, các gam màu rồi mới sang bố cục và luyện đề. Đi buổi nào, về làm bài buổi đó.",
    muc: quyTrinh("làm lại bài trên lớp, pha lại những màu chưa đúng.", [{ ten: "Lưu ý chung", y: [
      ["Đọc đề", "đọc kỹ đề trước khi vẽ: trường nào cũng trừ điểm bài lạc đề."],
      ["Không có công thức", "không có kiểu bố cục đẹp nhất hay chắc điểm cao nhất. Chọn dạng hợp với cách cách điệu và xử lý của em."] ] }]) },
  phan: [
    { phan: "Màu cơ bản", ghiChu: "tuần 1–3", buoi: [
      mau("mau-to-ke", "Kỹ thuật tô và ke", "Tập tô phẳng mảng đều màu và ke viền thẳng, sắc.", ["Tô phẳng: kẻ 9 ô vuông, mỗi ô một màu, tô kín đều.", "Ke viền: ke lại viền các ô cho thẳng và gọn."], "màu loang vì pha loãng hoặc tô nhiều lớp chồng."),
      mau("mau-chuyen-trang-den", "Chuyển sắc trắng đen", "Pha trắng với đen thành thang sắc độ, các bậc cách đều.", ["Thang 9 bậc từ trắng sang đen.", "Thang 5 bậc từ trắng sang đen."], "các bậc ở giữa gần như giống nhau."),
      mau("mau-trang-den-mot-mau", "Trắng đen một màu", "Một màu pha thêm trắng và đen thành thang sáng tối của chính màu đó.", "Làm 2 thang với 2 màu khác nhau.", "pha đen quá tay làm màu bị bẩn."),
    ] },
    { phan: "Vòng tròn màu", ghiChu: "tuần 4–7", buoi: [
      mau("mau-vong-12", "Vòng tròn 12 màu", "Pha từ 3 màu gốc ra màu bậc 2, bậc 3, xếp thành vòng 12 màu.", "Làm lại vòng 12 màu, pha lại những ô lệch màu.", "màu bậc 3 nghiêng hẳn về một bên."),
      mau("mau-vong-24", "Vòng tròn 24 màu", "Chia nhỏ vòng 12 màu thành 24 màu chuyển đều.", "Làm lại vòng 24 màu.", "hai ô cạnh nhau gần như trùng màu."),
      mau("mau-vong-trang-den", "Vòng trắng đen", "Chuyển từng màu trong vòng sang độ sáng tối tương ứng để thấy màu nào sáng, màu nào tối.", "Làm lại vòng trắng đen.", "đoán độ sáng theo cảm giác, không so với thang trắng đen."),
    ] },
    { phan: "Màu nhã, trầm, rực", ghiChu: "tuần 8–11", buoi: [
      mau("mau-nha", "Màu nhã", "Bố cục hình học đơn giản, cả bài dùng gam nhã (pha thêm trắng hoặc xám).", "Làm lại bài gam nhã với một bố cục khác.", "có một mảng quá rực làm vỡ gam."),
      mau("mau-tram", "Màu trầm", "Cùng bố cục, chuyển sang gam trầm.", "Làm lại bài gam trầm.", "trầm thành tối bẩn, các mảng không còn tách nhau."),
      mau("mau-ruc-nong", "Màu rực nóng", "Cùng bố cục, gam rực thiên nóng.", "Làm lại bài rực nóng.", "toàn màu mạnh, không có mảng nghỉ."),
      mau("mau-ruc-lanh", "Màu rực lạnh", "Cùng bố cục, gam rực thiên lạnh.", "Làm lại bài rực lạnh.", "lẫn màu nóng làm mất gam lạnh."),
    ] },
    { phan: "Màu tương đồng", ghiChu: "tuần 12–15", buoi: [
      mau("mau-tuong-dong-nong", "Tương đồng nóng", "Bố cục dùng các màu cạnh nhau trên vòng màu, thiên nóng.", "Làm lại bài tương đồng nóng.", "các mảng cùng độ sáng nên bài phẳng."),
      mau("mau-tuong-dong-lanh", "Tương đồng lạnh", "Bố cục dùng các màu cạnh nhau, thiên lạnh.", "Làm lại bài tương đồng lạnh.", "các mảng cùng độ sáng nên bài phẳng."),
    ] },
    { phan: "Màu tương phản", ghiChu: "tuần 16–21", buoi: [
      mau("mau-tuong-phan", "Tương phản bổ túc", "Bố cục dùng cặp màu đối nhau trên vòng màu, có màu chính và màu phụ.", "Làm lại bài tương phản.", "hai màu đối nhau chia diện tích bằng nhau nên chọi nhau."),
      mau("mau-bo-3", "Bộ 3 màu", "Bố cục dùng 3 màu cách đều trên vòng màu.", "Làm lại bài bộ 3.", "không chọn màu chính, 3 màu tranh nhau."),
      mau("mau-bo-4", "Bộ 4 màu", "Bố cục dùng 4 màu theo 2 cặp đối nhau.", "Làm lại bài bộ 4.", "bài rối vì 4 màu cùng mạnh."),
    ] },
    { phan: "Bố cục màu cơ bản", ghiChu: "tuần 22–25", doc: ["bcm-trinh-tu"], buoi: [
      mau("bcm-nhan-vat-lop", "Kích thước nhân vật và các lớp bên trong", "Đặt kích thước nhân vật chính, phụ trong khung, chia các lớp bên trong nhân vật.", "Làm lại bố cục phác (chì) với 2 cách đặt nhân vật khác nhau.", "nhân vật cùng cỡ, không rõ chính phụ."),
      mau("bcm-chieu-sau-nen", "Chiều sâu và nền", "Tạo lớp trước, lớp sau để có chiều sâu, rồi xử lý nền.", "Làm lại bố cục, thêm lớp trước sau và nền.", "nền nhiều chi tiết, giành chỗ của nhân vật."),
      mau("bcm-cat-noi", "Cắt nối", "Cắt nối giữa các nhân vật và giữa nhân vật với nền.", "Làm lại bố cục với phần cắt nối đã sửa.", "cắt nối rời rạc, mỗi mảng đứng riêng."),
      mau("bcm-sac-do-mau", "Hệ thống sắc độ rồi mới lên màu", "Kiểm tra sắc độ bằng chì trước, sau đó xử lý màu và kiểm tra lại sắc độ tổng thể.", "Hoàn thiện màu bài bố cục.", "lên màu xong mới thấy các mảng cùng độ sáng."),
    ] },
    { phan: "Bố cục màu nâng cao", ghiChu: "tuần 26–29", buoi: [
      mau("bcm-nc-nhieu-nv", "Bố cục nhiều nhân vật", "Bố cục có nhiều nhân vật, giữ rõ nhóm chính và nhóm phụ.", "Làm lại bài trên lớp.", "nhân vật dàn đều khắp khung, không có trọng tâm."),
      mau("bcm-nc-tu-chon", "Bố cục chọn dạng cắt riêng", "Chọn một dạng bố cục và kiểu cắt hợp với cách cách điệu của em.", "Làm lại bài theo dạng đã chọn.", "chép dạng của bạn khác, không hợp cách vẽ của mình."),
    ] },
    { phan: "Bố cục theo trường", ghiChu: "tuần 30–32", buoi: [
      mau("bct-sang-tao", "Bố cục sáng tạo", "Bố cục tự do từ tư liệu hình ảnh của đề.", "Làm lại bài trên lớp.", "lạc đề vì bỏ tư liệu đề cho."),
      mau("bct-duong-diem", "Bố cục đường diềm", "Bố cục trang trí đường diềm, nhắc lại theo nhịp.", "Làm lại bài đường diềm.", "nhịp lặp không đều."),
      mau("bct-dang-doi", "Bố cục đăng đối", "Bố cục trang trí đăng đối qua trục.", "Làm lại bài đăng đối.", "hai bên trục lệch nhau."),
    ] },
    { phan: "Bố cục kiến trúc, mỹ thuật và luyện đề", ghiChu: "tuần 33–36", doc: ["mau-de-tung-truong"], buoi: [
      mau("bcd-kien-truc", "Bố cục trang trí màu Kiến trúc", "Đề có chủ đề đời sống, hình ảnh cách điệu kỹ, có không gian và chiều sâu.", "Làm lại đề trên lớp.", "hình cách điệu sơ sài, không tạo được chiều sâu."),
      mau("bcd-mtcn", "Bố cục màu Mỹ thuật Công nghiệp", "Đề chỉ nêu tư liệu: bố cục tự do, hình học cơ bản, nhiều lớp mảng, cách điệu cao.", "Làm lại đề trên lớp.", "vẽ tả thực thay vì cách điệu."),
      mau("bcd-luyen-de", "Luyện đề tính giờ", "Làm trọn một đề trong đúng thời gian thi.", "Làm thêm 1 đề khác, tự bấm giờ.", "hết giờ khi chưa xong màu."),
    ] },
  ],
};

/* ---------------- MỸ THUẬT 2: 13 tuần ---------------- */
const mt2 = tao([
  ["Thứ tự", "phác nhẹ bố cục chung trước, đúng tỷ lệ rồi mới đi chi tiết."],
  ["Nét", "nét có chủ đích: rõ, liền, đậm nhạt theo ý, không tô đi tô lại."],
  ["Đề", "đọc kỹ đề, bài phải trả lời đúng điều đề hỏi."],
]);
const MT2 = {
  moDau: { tieuDe: "Mỹ thuật 2: 13 tuần", loi: "Học cơ sở tạo hình, đường nét, các quan hệ tạo hình rồi đến không gian. Đi buổi nào, về làm bài buổi đó.",
    muc: quyTrinh("làm lại bài trên lớp, sửa đúng những lỗi anh chị đã chỉ.", [{ ten: "Dụng cụ", y: [["Bộ đồ Mỹ thuật 2", "chì, thước kỹ thuật, sổ, compa."]] }]) },
  phan: [
    { phan: "Giới thiệu Mỹ thuật 2", ghiChu: "tuần 1", buoi: [
      mt2("mt2-gioi-thieu", "Mỹ thuật 2 là gì", "Làm quen dạng đề, cách chấm và dụng cụ. Phác thử một bài nhỏ.", "Phác 3 bố cục nhỏ cho đề anh chị giao.", "chưa đọc kỹ đề đã vẽ."),
    ] },
    { phan: "Cơ sở tạo hình", ghiChu: "tuần 2–3", doc: ["mt2-yeu-to"], buoi: [
      mt2("mt2-yeu-to-tao-hinh", "Yếu tố tạo hình", "Điểm, nét, mảng, hình: tập từng yếu tố và cách chúng tạo cảm giác.", "Làm lại bài trên lớp.", "dùng yếu tố tràn lan, không có ý đồ."),
      mt2("mt2-hinh-khoi-chi", "Hình khối và kỹ thuật chì", "Diễn tả hình khối bằng chì, kiểm soát lực tay.", "Làm lại bài trên lớp.", "nét chì bết, không rõ sáng tối."),
    ] },
    { phan: "Đường nét trong cơ sở tạo hình", ghiChu: "tuần 4–7", buoi: [
      mt2("mt2-net-co-ban", "Nét thẳng, cong và nhịp nét", "Tập các loại nét và nhịp điệu của nét.", "Làm lại bài trên lớp.", "nét run, đứt đoạn."),
      mt2("mt2-net-chat-lieu", "Nét diễn tả chất liệu", "Dùng nét để diễn tả chất cứng, mềm, trơn, nhám.", "Làm lại bài trên lớp.", "mọi chất liệu cùng một kiểu nét."),
      mt2("mt2-net-dang-nguoi", "Phác dáng người và động vật", "Phác dáng bằng nét: biểu cảm, chuyển động.", "Phác thêm 5 dáng từ ảnh hoặc người thật.", "dáng cứng, không có hướng chuyển động."),
      mt2("mt2-net-cong-trinh", "Phác công trình", "Phác công trình bằng nét, đúng phối cảnh cơ bản.", "Phác lại công trình trên lớp và 1 công trình gần nhà.", "đường phối cảnh không về cùng điểm tụ."),
    ] },
    { phan: "Quan hệ tạo hình", ghiChu: "tuần 8–11", doc: ["mt2-sac-do-mau"], buoi: [
      mt2("mt2-chinh-phu", "Quan hệ chính – phụ", "Bố cục có trọng tâm rõ, phần phụ hỗ trợ phần chính.", "Làm lại bài trên lớp.", "phần phụ to và rõ ngang phần chính."),
      mt2("mt2-trung-gian-nen", "Quan hệ trung gian – nền", "Tạo lớp trung gian nối nhân vật với nền.", "Làm lại bài trên lớp.", "nhân vật như cắt dán lên nền."),
      mt2("mt2-mang-diem-sang", "Mảng và điểm sáng", "Sắp mảng lớn nhỏ và đặt điểm sáng dẫn mắt người xem.", "Làm lại bài trên lớp.", "nhiều điểm sáng tranh nhau."),
      mt2("mt2-sac-do", "Sắc độ đen trắng", "Xếp hệ thống sắc độ đen trắng cho cả bố cục.", "Làm lại bài trên lớp.", "các mảng cùng độ đậm nên bài phẳng."),
    ] },
    { phan: "Không gian tạo hình", ghiChu: "tuần 12–13", buoi: [
      mt2("mt2-khong-gian", "Không gian gần – xa", "Tạo không gian bằng lớp trước sau, to nhỏ, đậm nhạt.", "Làm lại bài trên lớp.", "mọi thứ cùng một lớp, không có chiều sâu."),
      mt2("mt2-tong-hop", "Bài tổng hợp tính giờ", "Làm một đề trọn vẹn trong 2 giờ 30 phút.", "Làm thêm 1 đề khác, tự bấm giờ.", "hết giờ khi chưa hoàn thiện."),
    ] },
  ],
};

const DOC_HHCB = { "Khối cơ bản – Khối đơn": ["hh-quy-trinh"], "Tĩnh vật": ["hh-qua-tao", "ky-thuat-but-cao-su"] };
export const BUOI_MON = {
  hhcb: { moDau: MO_DAU, phan: PHAN_BUOI.map(p => ({ ...p, doc: DOC_HHCB[p.phan] || [] })) },
  hhn: HHN, tuong: TUONG, mau: MAU, mt2: MT2,
};
