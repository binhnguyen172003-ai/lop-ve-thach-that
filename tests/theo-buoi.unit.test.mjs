import test from "node:test";
import assert from "node:assert/strict";
import { BUOI_MON } from "../data/buoi-mon.js";
import { danhSachBuoi, tomTat, napDayDu, soBuoi } from "../assets/js/theo-buoi.js";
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
test("Hình hoạ cơ bản đúng thứ tự anh Bình duyệt 23/12/2026", () => {
  const ds = danhSachBuoi(), chinh = ds.filter(b => !b.tuChon), phan = t => ds.filter(b => b.phan === t);
  assert.deepEqual(chinh.slice(0, 6).map(b => b.id), ["keo-net-dan-net", "khoi-lap-phuong", "khoi-cau", "khoi-chop", "khoi-tru-tron", "khoi-luc-lang"]);
  assert.deepEqual([...new Set(chinh.slice(8, 11).map(b => b.phan)), ...new Set(chinh.slice(11, 14).map(b => b.phan))], ["Tổ hợp 2 khối", "Tổ hợp 3 khối"]);
  assert.deepEqual(phan("Tĩnh vật: quả").map(b => b.ten), ["Quả táo", "Quả khế", "Quả đu đủ", "Quả xoài"]);
  assert.deepEqual([phan("Mặt nạ").length, phan("Mắt, mũi, tai, môi tượng").length, phan("Tượng vạt mảng").length, phan("Tượng vạt mảng nâng cao").length], [7, 8, 9, 7]);
});
test("nạp tệp nội dung bản cũ: lộ trình Hình hoạ cơ bản vẫn theo bản mới", () => {
  const mon = Object.fromEntries(Object.entries(BUOI_MON).map(([k, v]) => [k, k === "hhcb" ? { phan: [{ phan: "Tổ hợp khối", kienThuc: [["A", "b"]], buoi: [{ id: "khoi-cau", ten: "Cũ", kienThuc: [["C", "d"]] }] }] } : v]));
  const n = soBuoi("hhcb"); assert.equal(napDayDu({ loai: "lvkv-giao-trinh-buoi", mon }), true); assert.equal(soBuoi("hhcb"), n); napDayDu(null);
});
