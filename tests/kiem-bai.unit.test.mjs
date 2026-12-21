import test from "node:test";
import assert from "node:assert/strict";
import { trangThaiBai, gomBai, theoEm, tinNhac, baoCaoChu, ngayVNCua } from "../assets/js/kiem-bai.js";
const T = Date.UTC(2026, 11, 21, 3), hn = "2026-12-21";
test("nộp chưa phải là đạt; chỉ duyệt mới đạt; nộp lại thì chờ duyệt", () => {
  const h = { han: "2026-12-20" };
  assert.equal(trangThaiBai(h, 0, null, hn), "tre"); assert.equal(trangThaiBai({ han: hn }, 0, null, hn), "chua");
  assert.equal(trangThaiBai(h, T, null, hn), "cho"); assert.equal(trangThaiBai(h, T, { luc: T + 1, trangThai: "lamlai" }, hn), "lamlai");
  assert.equal(trangThaiBai(h, T + 2, { luc: T + 1, trangThai: "lamlai" }, hn), "cho"); assert.equal(trangThaiBai(h, 0, { trangThai: "dat" }, hn), "dat");
  assert.equal(ngayVNCua(Date.UTC(2026, 11, 20, 17)), hn);
});
test("tiến độ tách lớp/nhà, bạn vào sau không bị tính nợ bài cũ, tin nhắc đủ ý", () => {
  const d = gomBai({ homNay: hn, giaoCho: (h, r) => !h.choHv || h.choHv.includes(r.id),
    homework: [{ id: "a", ten: "Khối hộp", loai: "lop", han: "2026-12-10" }, { id: "b", ten: "Tĩnh vật", han: "2026-12-20" }, { id: "c", ten: "Riêng", choHv: ["x"] }],
    roster: [{ id: "x", ten: "Nguyễn An" }, { id: "m", ten: "Lê Mới", duyetLuc: Date.UTC(2026, 11, 15) }],
    progress: { x: { baitap: { b: T } }, m: {} }, feedback: { x: { a: { trangThai: "dat", luc: 1 }, b: { trangThai: "lamlai", luc: T + 5 } } } });
  const [x, m] = ["x", "m"].map(i => theoEm(d).find(e => e.r.id === i).t);
  assert.deepEqual([x.lop, x.nha.tong, x.no.length, x.du], [{ dat: 1, tong: 1 }, 2, 1, false]);
  assert.deepEqual([m.lop.tong, m.nha.tong, m.no.length], [0, 1, 1]);
  assert.match(tinNhac("Nguyễn An", x.no), /^An ơi.*1 bài:\n- Tĩnh vật: cần sửa rồi nộp lại/s);
  assert.match(baoCaoChu(d, hn), /1 bạn gửi 1 bài[\s\S]*Chậm bài: 2 bạn/);
  assert.ok(tinNhac("A", Array(40).fill({ h: { ten: "x".repeat(180), han: hn }, tt: "tre" })).length < 1000);
});
