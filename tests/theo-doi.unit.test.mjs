import { test } from "node:test"; import assert from "node:assert/strict";
import { xetEm, tomTat, xepLuuY, goiSo, dauTuan } from "../assets/js/theo-doi.js";
const hom = "2026-12-25", bai = (id, han, nop, fb) => ({ h: { id, ten: "Bài " + id, han }, nop: nop || 0, fb, tt: fb ? "dat" : nop ? "cho" : han < hom ? "tre" : "chua", loai: "nha" }), em = (o = {}) => xetEm({ r: { id: "a@x", ten: "Lê An", coso: "Bình Phú", namSinh: 2009, ...o.r }, ...o, r: { id: "a@x", ten: "Lê An", coso: "Bình Phú", namSinh: 2009, ...o.r } }, hom);
test("đầu tuần là thứ Hai", () => { assert.equal(dauTuan("2026-12-25"), "2026-12-21"); assert.equal(dauTuan("2026-12-27"), "2026-12-21"); assert.equal(dauTuan("2026-12-21"), "2026-12-21"); });
test("vắng 2 buổi một tuần hoặc 3 buổi một tháng thì cờ đỏ, có phép không tính", () => {
  assert.equal(em({ dd: { "2026-12-21_toi": "vang", "2026-12-23_toi": "vang" } }).muc, "do"); assert.equal(em({ dd: { "2026-12-21_toi": "vang", "2026-12-23_toi": "phep" } }).muc, "");
  const t = em({ dd: { "2026-12-02_toi": "vang", "2026-12-09_toi": "vang", "2026-12-16_toi": "vang", "2026-11-30_toi": "vang" } }); assert.deepEqual(t.co.map(x => x.chu), ["Vắng 3 buổi tháng này"]);
  assert.equal(em({ r: { tamNghi: [{ tu: "2026-12-20", den: "" }] }, dd: { "2026-12-21_toi": "vang", "2026-12-23_toi": "vang" } }).muc, "");
});
test("nợ 2 bài vàng, 3 bài đỏ; điểm dưới mức đạt và thiếu đồ vàng", () => {
  const b = n => Array.from({ length: n }, (_, i) => bai(i, "2026-12-20")); assert.equal(em({ dong: b(1) }).muc, ""); assert.equal(em({ dong: b(2) }).muc, "vang"); assert.equal(em({ dong: b(3) }).muc, "do");
  assert.equal(em({ fb: { x: { diem: "7", luc: 1 }, y: { diem: "7,5", luc: 2 } } }).co[0].chu, "Điểm TB 7,3"); assert.equal(em({ fb: { x: { diem: "6", luc: 1 } } }).muc, "");
  assert.equal(em({ do_: { thieu: true, mon: "bảng vẽ" } }).co[0].chu, "Thiếu bảng vẽ"); assert.equal(em({ ghi: [{ kieu: "chu", nd: "x", luc: 1, xong: true }] }).muc, ""); assert.equal(em({ ghi: [{ kieu: "chu", nd: "x", luc: 1 }] }).muc, "vang");
});
test("tóm tắt và gói số cho Sổ: không lộ Gmail, điện thoại", () => {
  const ds = [em({ r: { sdtPh: "0900000000" }, dd: { "2026-12-21_toi": "co", "2026-12-22_toi": "vang" }, dong: [bai(1, "2026-12-20", 5), bai(2, "2026-12-20")] }), em({ dong: [bai(1, "2026-12-20"), bai(2, "2026-12-20"), bai(3, "2026-12-20")] })], t = tomTat(ds);
  assert.deepEqual([t.siSo, t.diHoc, t.nop, t.luuY, t.gap], [2, 50, 20, 1, 1]); assert.equal(xepLuuY(ds).length, 1);
  const s = JSON.stringify(goiSo(ds, hom, 1)); assert.ok(!/@x|0900/.test(s)); assert.equal(JSON.parse(s).em[1].nn, 3);
});
