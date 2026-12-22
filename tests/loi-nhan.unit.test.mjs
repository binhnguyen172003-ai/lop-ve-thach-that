import test from "node:test"; import assert from "node:assert/strict";
import { loiNhanAnh, tenGoi } from "../assets/js/loi-nhan.js";
test("lời nhắn: gọi tên, vắng hôm qua, nợ bài, ngày thi; không có gì thì im", () => {
  assert.equal(tenGoi("Nguyễn Thị Lan"), "Lan");
  assert.equal(loiNhanAnh({ ten: "An", hom: "2026-12-22", noBai: [], conNgay: 150 }), null);
  const a = loiNhanAnh({ ten: "Nguyễn Văn An", vang: "2026-12-21", hom: "2026-12-22", noBai: ["Tĩnh vật"], conNgay: 152, namThi: "2027" });
  assert.equal(a, 'Hello An! Buổi hôm qua anh không thấy em đi học, có việc gì thì nhắn anh một câu nhé. Em còn nợ anh bài "Tĩnh vật", làm xong gửi sớm cho anh nhé. Còn 152 ngày nữa là tới kỳ thi 2027, đi học đều từ giờ thì về sau nhàn lắm. Nhớ gửi bài tập sớm giúp anh nhé. Có gì thắc mắc thì nhắn Messenger cho anh.');
  assert.match(loiNhanAnh({ ten: "Bình", hom: "2026-12-22", noBai: ["A", "B"], conNgay: 90 }), /nợ anh 2 bài \("A", "B"\).*Còn 90 ngày nữa là thi rồi đấy/);
  assert.match(loiNhanAnh({ ten: "Chi", vang: "2026-12-22", hom: "2026-12-22", conNgay: 500, namThi: "2028" }), /hôm nay anh không thấy.*kỳ thi 2028.*\. Có gì thắc mắc thì nhắn Messenger cho anh\.$/);
});
