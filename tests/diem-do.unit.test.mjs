import test from "node:test";
import assert from "node:assert/strict";
import { CACH_XET, cachXet, tinhDiemDo, loiKet, goiYCachXet } from "../assets/js/diem-do.js";
test("công thức từng trường cho điểm tối đa đúng thang", () => {
  for (const c of CACH_XET) {
    const d = Object.fromEntries([...c.vh.map(([k]) => [k, 10]), ...c.ve.map(([k, , m]) => [k, m])]);
    assert.equal(Math.round(c.tinh(d) * 100) / 100, c.thang, c.id);
  }
});
test("HAU khối V: Toán 8,5, môn 2 là 7 thì mỗi bài vẽ cần khoảng 3,04/5 để đỗ Kiến trúc", () => {
  const c = cachXet("HAU-V"), r = tinhDiemDo(c, { toan: "8,5", m2: "7" }, 28.27);
  assert.deepEqual(r.can.map(x => x.can), [3.04, 3.04]);
  const r2 = tinhDiemDo(c, { toan: "8,5", m2: "7", mt1: 3, mt2: 3 }, 28.27);
  assert.equal(r2.hienTai, 28.1); assert.equal(r2.conThieu, 0.17); assert.match(loiKet(c, r2, "Kiến trúc"), /còn thiếu 0,17/);
});
test("điểm sàn bài vẽ và văn hoá quá thấp", () => {
  const v = cachXet("VNUFA"), r = tinhDiemDo(v, { van: 7, mt1: 9, mt2: 6 }, 29.13);
  assert.ok(!r.du && r.duoiSan.length === 1);
  const h = cachXet("HUCE-V"), r2 = tinhDiemDo(h, { toan: 1, m2: 1 }, 28);
  assert.ok(r2.khongDu);
  assert.equal(goiYCachXet("HAU", "Khối H"), "HAU-H"); assert.equal(goiYCachXet("Khác", ""), "");
});
