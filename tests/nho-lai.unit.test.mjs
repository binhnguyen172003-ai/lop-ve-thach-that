import test from "node:test"; import assert from "node:assert/strict";
import { taoCauHoi } from "../assets/js/nho-lai.js"; import { danhSachBuoi } from "../assets/js/theo-buoi.js"; import { BUOI_MON, LOI } from "../data/buoi-mon.js";
const loi = b => (b.luuY || []).find(y => y[0] === "Lỗi hay gặp")?.[1];
test("mọi buổi: đáp án đúng khớp giáo trình, 3 lựa chọn khác nhau, chỉ hỏi buổi đã qua", () => {
  let n = 0; for (const m of Object.values(BUOI_MON)) { const ds = danhSachBuoi(m.phan); ds.forEach((b, i) => { for (const c of taoCauHoi(ds, i, { loi: LOI[0], LOI })) { n++;
    assert.equal(new Set(c.dap).size, 3); assert.ok(c.dap.includes(c.dung)); if (c.buoi) { const k = ds.findIndex(x => x.id === c.buoi); assert.ok(k < i); assert.equal(loi(ds[k]), c.dung); } else assert.equal(c.dung, LOI[0].sua); } }); }
  assert.ok(n > 100); });
test("buổi đầu và môn chưa có nội dung thì không có câu nào", () => { assert.deepEqual(taoCauHoi(danhSachBuoi(BUOI_MON.hhcb.phan), 0), []); assert.deepEqual(taoCauHoi([{ id: "a", ten: "A" }, { id: "b", ten: "B" }], 1), []); });
test("ưu tiên hỏi lại buổi em đã học xong", () => { const ds = danhSachBuoi(BUOI_MON.hhcb.phan); for (let k = 0; k < 20; k++) assert.equal(taoCauHoi(ds, 6, { xong: { "khoi-cau": 1 } })[1].buoi, "khoi-cau"); });
test("câu từng sai được hỏi lại trước buổi đã học xong", () => { const ds = danhSachBuoi(BUOI_MON.hhcb.phan); for (let k = 0; k < 20; k++) assert.equal(taoCauHoi(ds, 6, { xong: { "khoi-cau": 1 }, sai: ["khoi-lap-phuong"] })[1].buoi, "khoi-lap-phuong"); });
