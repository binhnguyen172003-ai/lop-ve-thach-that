import test from "node:test"; import assert from "node:assert/strict";
import { tinhNghi, goiYBai, nhacNghi, tinNghi, monYeu, meoNgay, loiLap } from "../assets/js/dieu-chinh.js";
const hom = "2026-12-22", cham = (...tt) => tt.map((t, i) => ({ ten: "B" + i, luc: 100 - i, trangThai: t, tieuChi: { hinh: t === "dat" } }));
test("mốc nghỉ 3 / 7 / 14, đếm buổi đã trôi qua, chưa có dữ liệu thì không đoán", () => {
  const n = (ngay, them) => tinhNghi({ hom, veNgay: { [ngay]: true }, ...them });
  assert.equal(tinhNghi({ hom }), null);
  assert.deepEqual(["2026-12-20", "2026-12-19", "2026-12-15", "2026-12-08"].map(d => n(d).moc), [0, 3, 7, 14]);
  assert.equal(n("2026-12-15", { lichEm: ["T3-toi", "T5-toi"] }).lo, 1);          // từ T3 15/12 tới T3 22/12: chỉ T5 17/12
  assert.equal(tinhNghi({ hom, diemDanh: { "2026-12-12_toi": "co", "2026-12-18_toi": "vang" } }).n, 10);   // vắng không phải là đi học
  assert.equal(n("2026-12-15", { ngayNghi: ["2026-12-17"], lichEm: ["T5-toi"] }).moc, 3); assert.equal(n("2026-12-15", { ngayNghi: ["2026-12-17"], lichEm: ["T5-toi"] }).lo, 0);   // lớp nghỉ không tính
  assert.equal(n("2026-12-18", { hoiDi: { "2026-12-20_toi": "nghi" } }).phep, true);
});
test("nhắc: mỗi mốc một id, xin phép thì không nhắc 3 ngày, không có chữ lười", () => {
  const g = (d, x) => nhacNghi("Nguyễn An", tinhNghi({ hom, veNgay: { [d]: 1 }, ...x }));
  assert.equal(g("2026-12-21"), null); assert.equal(g("2026-12-19").id, "nghi-3-2026-12-19");
  assert.equal(g("2026-12-18").id, nhacNghi("An", tinhNghi({ hom: "2026-12-23", veNgay: { "2026-12-18": 1 } })).id);   // hôm sau cùng mốc: không nhắc lại
  assert.equal(g("2026-12-18", { diemDanh: { "2026-12-20_toi": "phep" } }), null);
  for (const d of ["2026-12-19", "2026-12-14", "2026-12-01"]) assert.doesNotMatch(JSON.stringify(g(d)) + tinNghi("An"), /lười/i);
});
test("gợi ý bài: nghỉ hoặc nợ nhiều thì giảm, chưa đạt thì giữ, lỗi lặp thì sửa, 3 bài đạt thì khó hơn", () => {
  const l = o => goiYBai(o)?.loai;
  assert.equal(l({ nghi: { moc: 7, n: 8 }, cham: cham("dat", "dat", "dat") }), "giam"); assert.equal(l({ no: 3 }), "giam"); assert.equal(l({ no: 2 }), undefined);
  assert.equal(l({ cham: cham("lamlai", "dat", "dat") }), "giu");
  assert.equal(l({ cham: cham("dat", "lamlai", "lamlai") }), "sua");
  assert.equal(l({ cham: cham("dat", "dat", "dat", "lamlai") }), "kho"); assert.equal(l({ cham: cham("dat", "dat") }), undefined);
  assert.equal(l({ cham: [] }), undefined);
});
test("sổ lỗi: 2 trong 3 buổi gần đây, bỏ lỗi cũ quá 21 ngày và lỗi đã bỏ tích", () => {
  const t = 1e12, ng = 864e5, x = soLoi => loiLap({ soLoi, bayGio: t })?.ma;
  assert.equal(x({ a: { bocuc: t - ng }, b: { bocuc: t - 2 * ng } }), "bocuc"); assert.equal(x({ a: { hinh: true }, b: { hinh: t } }), "hinh");
  assert.equal(x({ a: { hinh: t - 40 * ng }, b: { hinh: t } }), undefined); assert.equal(x({ a: { hinh: false }, b: { hinh: t } }), undefined);
});
test("môn yếu theo tỉ lệ điểm tối đa, thiếu điểm thì không đoán; mẹo màu cho buổi Màu", () => {
  assert.equal(monYeu([["Tượng", "4", 5], ["Bố cục", "3,5", 5]]), "Bố cục"); assert.equal(monYeu([["A", "", 5], ["B", 3, 5]]), ""); assert.equal(monYeu([["A", 3, 5], ["B", 3, 5]]), "");
  assert.match(meoNgay(hom, "Màu"), /[Mm]àu/);
});
