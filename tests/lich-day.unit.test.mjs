// Lịch dạy cố định: đổi người theo khoảng ngày, buổi riêng đi trước lịch, không trùng hai cơ sở
import test from "node:test"; import assert from "node:assert/strict";
import { datLich, nguoiLich, nguoiBuoi, trungCoSo, doiSapToi, caCua, goiYLich } from "../assets/js/lich-day.js";
const T3 = { thu: "T3", ca: "toi", coSo: "Bình Phú" }, linh = { gv: "linh@x", ten: "Linh" }, duc = { gv: "duc@x", ten: "Đức" }, ten = (l, n) => nguoiLich(l, n, "toi", "Bình Phú").map(x => x.ten);
test("đổi người từ một ngày: trước đó giữ người cũ, sau đó là người mới, không hẹn ngày thì giữ mãi", () => {
  let l = datLich([], T3, [linh], "2026-12-24"); assert.deepEqual(ten(l, "2026-12-22"), []); assert.deepEqual(ten(l, "2026-12-29"), ["Linh"]); assert.deepEqual(ten(l, "2027-06-01"), ["Linh"]); assert.deepEqual(ten(l, "2026-12-30"), []);
  l = datLich(l, T3, [duc], "2027-02-01"); assert.deepEqual(ten(l, "2027-01-26"), ["Linh"]); assert.deepEqual(ten(l, "2027-02-02"), ["Đức"]);
  assert.deepEqual(doiSapToi(l, "2026-12-24").map(g => [g.ngay, g.truoc, g.sau, g.thu]), [["2027-02-01", "Linh", "Đức", ["T3"]]]);
  l = datLich(l, T3, [], "2027-01-10"); assert.deepEqual(ten(l, "2027-02-02"), []); assert.deepEqual(ten(l, "2027-01-05"), ["Linh"]);
});
test("đổi tạm có ngày hết: hết hạn về người cũ; lưu lại người cũ không sinh dòng thừa", () => {
  let l = datLich(datLich([], T3, [linh], "2026-12-24"), T3, [duc], "2027-01-01", "2027-01-31"); assert.deepEqual(["2026-12-29", "2027-01-05", "2027-01-26", "2027-02-02"].map(n => ten(l, n)[0]), ["Linh", "Đức", "Đức", "Linh"]);
  l = datLich(l, T3, [linh], "2027-01-01", "2027-01-31"); assert.deepEqual(l, [{ ...T3, ...linh, tu: "2026-12-24", den: "" }]);
});
test("buổi riêng: người nghỉ không hiện, người thay hiện, chấm công rồi không lặp tên", () => {
  const l = datLich([], T3, [linh], "2026-12-24"), b = { ngay: "2026-12-29", ca: "toi", coSo: "Bình Phú" }, xem = ds => nguoiBuoi(l, ds, b.ngay, b.ca, b.coSo).map(x => x.ten + (x.thay ? ">" + x.thay : "") + (x.lich ? "*" : ""));
  assert.deepEqual(xem([]), ["Linh*"]); assert.deepEqual(xem([{ ...b, id: "1", gv: "linh@x", gvTen: "Linh", cong: 0 }, { ...b, id: "2", gv: "duc@x", gvTen: "Đức", thay: "Linh" }]), ["Đức>Linh"]); assert.deepEqual(xem([{ ...b, id: "1", gv: "linh@x", gvTen: "Linh", cong: 1 }]), ["Linh"]);
  assert.ok(trungCoSo(l, { ...T3, coSo: "Kim Quan" }, "linh@x", "2027-01-01")); assert.equal(trungCoSo(l, T3, "linh@x", "2027-01-01"), null); assert.equal(trungCoSo(l, { ...T3, thu: "T5", coSo: "Kim Quan" }, "linh@x", "2027-01-01"), null);
});
test("ca của một người gộp theo thứ; gợi ý lịch cần ít nhất 2 buổi và bỏ dạy thay", () => {
  let l = datLich(datLich([], T3, [linh], "2026-12-24"), { ...T3, thu: "T5" }, [linh], "2026-12-24"); assert.deepEqual(caCua(l, "linh@x", "2026-12-25").map(g => g.thu), [["T3", "T5"]]);
  const c = (ngay, gv, them = {}) => ({ ngay, ca: "toi", coSo: "Bình Phú", gv, gvTen: gv, cong: 1, ...them }); assert.deepEqual(goiYLich([c("2026-12-15", "a"), c("2026-12-22", "a"), c("2026-12-22", "b"), c("2026-12-15", "c", { thay: "a" }), c("2026-12-22", "c", { thay: "a" })], "2026-12-24").map(x => [x.thu, x.gv]), [["T3", "a"]]);
});
