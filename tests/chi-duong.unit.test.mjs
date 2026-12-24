import { test } from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import { MUC, timMuc, hoiDuong, mucCua } from "../assets/js/chi-duong.js";
const dau = (q, vai = "hv") => hoiDuong(q, vai) ? timMuc(q, vai)[0]?.id : null;
test("học viên hỏi đường thì ra đúng mục", () => {
  for (const [q, id] of [["Nộp bài ở đâu?", "nop"], ["nộp btvn ở chỗ nào ạ", "nop"], ["em không thấy bài đã chấm", "chua"], ["xem điểm ở đâu", "chua"], ["đề thi", "de"], ["tính điểm ở đâu vậy", "diem"], ["mở lịch học", "lich"], ["đặt hoạ cụ ở đâu", "hc"], ["mua họa cụ chỗ nào", "hc"], ["đổi mật khẩu ở đâu", "tk"], ["đổi mk ở đâu", "tk"], ["xin nghỉ ở đâu", "tin"], ["ảnh tượng ở đâu", "kho"], ["giáo trình đâu", "gt"], ["phim ở đâu", "nt"], ["em muốn xem bảng vàng", "vang"], ["trực nhật ở đâu", "tn"]]) assert.equal(dau(q), id, q);
});
test("câu hỏi nội dung không bị biến thành chỉ đường", () => {
  for (const q of ["Lịch thi khi nào?", "Hoạ cụ cần mua gì?", "Cách sửa bài vẽ?", "Bài tập tuần này?", "Em học thế này có đỗ không?", "Lên rank thế nào?", "vẽ tượng thế nào"]) assert.equal(hoiDuong(q), false, q);
  for (const q of ["Lịch học", "lịch thi"]) { assert.equal(hoiDuong(q, "hv"), false, q); assert.equal(hoiDuong(q, "kh"), false, q); } assert.equal(hoiDuong("học thử", "kh"), false);
  for (const q of ["Lớp ở đâu?", "mắt nằm ở đâu trên khuôn mặt"]) assert.equal(timMuc(q, "hv").length, 0, q);
});
test("mỗi vai chỉ thấy mục mình vào được", () => {
  assert.ok(!mucCua("hv").some(m => ["dd", "vh", "ql"].includes(m.id))); assert.ok(!mucCua("gv").some(m => m.id === "ql"));
  assert.equal(dau("chấm công ở đâu", "ql"), "vh"); assert.equal(dau("nộp bài ở đâu", "kh"), "dn");
});
test("mọi nút đều trỏ tới mục có thật trên web", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  for (const m of MUC) { const id = m.link.slice(1); assert.ok(id === "hoa-cu" || html.includes(`id="${id}"`) || html.includes(`id="v-${id}"`), m.link); if (m.hw) assert.ok(html.includes(`data-h="${m.hw}"`)); if (m.tab) assert.ok(html.includes(`data-lv="${m.tab}"`)); }
  assert.equal(new Set(MUC.map(m => m.id)).size, MUC.length);
});
