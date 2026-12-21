import test from "node:test";
import assert from "node:assert/strict";
import { danhSachBuoi, tomTat } from "../assets/js/theo-buoi.js";
test("đánh số buổi chính và khối mở rộng riêng, id không trùng", () => {
  const ds = danhSachBuoi();
  assert.equal(new Set(ds.map(b => b.id)).size, ds.length);
  assert.deepEqual(ds.filter(b => !b.tuChon).map(b => b.so), ds.filter(b => !b.tuChon).map((_, i) => String(i + 1)));
  assert.equal(ds.find(b => b.tuChon).so, "MR1");
  assert.ok(ds.every(b => b.ten && b.lop && b.nha.length && b.luuY.length));
});
test("buổi đang học: theo đánh dấu, chưa có thì buổi đầu chưa làm; khối mở rộng không tính vào tổng", () => {
  const ds = danhSachBuoi(), mr = ds.find(b => b.tuChon);
  assert.equal(tomTat(ds, {}).dang.id, ds[0].id);
  const t = tomTat(ds, { buoi: { [ds[0].id]: 1, [ds[1].id]: false, [mr.id]: 5 } });
  assert.deepEqual([t.lam, t.lamMR, t.dang.id], [1, 1, ds[1].id]);
  assert.equal(tomTat(ds, { buoiDang: mr.id }).dang.id, mr.id);
  assert.equal(tomTat(ds, { buoiDang: "da-xoa" }).dang.id, ds[0].id);
});
