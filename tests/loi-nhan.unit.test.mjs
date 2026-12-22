import test from "node:test"; import assert from "node:assert/strict";
import { loiNhanAnh, tenGoi, buoiCua } from "../assets/js/loi-nhan.js";
const CUOI = "Có gì thắc mắc, yếu phần nào hay chưa hiểu phần nào thì nhắn riêng anh qua Messenger để anh hỗ trợ kịp thời.";
test("lời nhắn: sáng/tối luôn có, trong ngày chỉ khi có chuyện; chưa điểm danh thì không nói vắng", () => {
  assert.equal(tenGoi("Nguyễn Thị Lan"), "Lan"); assert.equal(buoiCua(6), "sang"); assert.equal(buoiCua(14), ""); assert.equal(buoiCua(21), "toi");
  assert.equal(loiNhanAnh({ ten: "An", hom: "2026-12-22", conNgay: 150 }), null);
  assert.equal(loiNhanAnh({ ten: "Lê An", hom: "2026-12-22", conNgay: 152, namThi: "2027", buoi: "sang" }),
    "Chào buổi sáng An! Hôm nay nhớ nộp bài đúng hạn và đi học đều nha. Còn 152 ngày nữa là tới kỳ thi 2027, đi học đều từ giờ thì về sau nhàn lắm. " + CUOI);
  const t = loiNhanAnh({ ten: "Bình", vang: "2026-12-21", hom: "2026-12-22", noBai: ["Tĩnh vật"], conNgay: 90, buoi: "toi", diemTB: 6.25, diemDat: 7.5 });
  assert.equal(t, 'Tối rồi, Bình ơi! Buổi hôm qua anh không thấy em đi học, có việc gì thì nhắn anh một câu nhé. Em còn nợ anh bài "Tĩnh vật", làm xong gửi sớm cho anh nhé. Điểm mấy bài gần đây của em đang khoảng 6,3, chưa tới mức 7,5 anh mong, cố gắng đi học đều để anh kèm thêm nhé. Còn 90 ngày nữa là thi rồi đấy, giữ nhịp đều nha. Nhớ gửi bài tập sớm giúp anh nhé. ' + CUOI);
  assert.ok(!loiNhanAnh({ ten: "Chi", hom: "2026-12-22", buoi: "sang", diemTB: 8 }).includes("Điểm"));
  assert.match(loiNhanAnh({ ten: "Chi", hom: "2026-12-22", diemTB: 5 }), /^Hello Chi! Điểm mấy bài/);
});
