import test from "node:test"; import assert from "node:assert/strict";
import { loiNhanAnh, tenGoi, buoiCua } from "../assets/js/loi-nhan.js";
test("lời nhắn: tối luôn có, sáng và trong ngày chỉ khi có chuyện; chưa điểm danh thì không nói vắng", () => {
  assert.equal(tenGoi("Nguyễn Thị Lan"), "Lan"); assert.equal(buoiCua(6), "sang"); assert.equal(buoiCua(14), ""); assert.equal(buoiCua(21), "toi");
  assert.equal(loiNhanAnh({ ten: "An", hom: "2026-12-22", conNgay: 150 }), null);
  assert.equal(loiNhanAnh({ ten: "Lê An", hom: "2026-12-22", conNgay: 152, buoi: "sang" }), null);                 // sáng: không có chuyện thì không nhắn
  assert.equal(loiNhanAnh({ ten: "Lê An", hom: "2026-12-22", conNgay: 152, buoi: "toi" }), "An ơi. Tối nay làm bài rồi nộp cho anh nhé. Còn 152 ngày nữa thi.");
  const t = loiNhanAnh({ ten: "Bình", vang: "2026-12-21", hom: "2026-12-22", noBai: ["Tĩnh vật"], conNgay: 90, buoi: "toi", diemTB: 6.25, diemDat: 7.5 });
  assert.equal(t, 'Bình ơi. Hôm qua em vắng, có việc gì thì nhắn anh. Em còn thiếu bài "Tĩnh vật", làm xong nộp cho anh. Mấy bài gần đây em được khoảng 6,3 điểm, cần lên 7,5. Đi học đều để anh chữa thêm. Còn 90 ngày nữa thi. Chỗ nào chưa hiểu thì hỏi anh.');
  assert.ok(!loiNhanAnh({ ten: "Chi", hom: "2026-12-22", buoi: "toi", diemTB: 8 }).includes("điểm"));
  assert.match(loiNhanAnh({ ten: "Chi", hom: "2026-12-22", diemTB: 5 }), /^Chi ơi\. Mấy bài gần đây/);
});
