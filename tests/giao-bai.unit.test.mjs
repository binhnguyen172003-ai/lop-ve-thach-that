import test from "node:test"; import assert from "node:assert/strict";
import { giaoCho, nhanKhoa } from "../assets/js/giao-bai.js";
const a = { id: "a", namSinh: 2009, coso: "Bình Phú" }, b = { id: "b", ngaySinh: "2010-05-01", coso: "Kim Quan" }, c = { id: "c", namSinh: 2011, coso: "Kim Quan" }, d = { id: "d" };
const nhan = h => [a, b, c, d].filter(r => giaoCho(h, r)).map(r => r.id).join("");
test("giao theo khoá: tất cả, một khoá, hai khoá, kèm cơ sở; bài cũ không đổi", () => {
  assert.equal(nhan({}), "abcd"); assert.equal(nhan({ khoaHV: [] }), "abcd");
  assert.equal(nhan({ khoaHV: [2009] }), "a"); assert.equal(nhan({ khoaHV: [2009, 2010] }), "ab");
  assert.equal(nhan({ khoaHV: [2010, 2011], coSo: "Kim Quan" }), "bc"); assert.equal(nhan({ choHv: ["d"] }), "d");
  assert.equal(nhanKhoa({ khoaHV: [2011, 2009] }), "2K9, 2K11"); assert.equal(nhanKhoa({}), "");
});

test("năm thi theo khoá: 2K9 → 2027, 2K10 → 2028, chưa có năm sinh → năm mặc định", async () => {
  const { namThiCua, ngayThiKhoa } = await import("../assets/js/giao-bai.js");
  assert.equal(ngayThiKhoa({ namSinh: 2009 }, "05-23", 2027), "2027-05-23");
  assert.equal(ngayThiKhoa({ ngaySinh: "2010-04-02" }, "05-23", 2027), "2028-05-23");
  assert.equal(namThiCua({}, 2027), 2027);
});
