import test from "node:test";
import assert from "node:assert/strict";
import { buoiCuaLop, buoiHomNay, nhacHoc, veRoi, bayNgay, suKienLich, linkGoogleLich, tepLich, tuDonHocThu } from "../assets/js/nhac-hoc.js";
import { THOI_GIAN_BIEU, CA_HOC } from "../data/noi-dung.js";
const hom = "2026-12-21", thu = "T2", buoi = buoiCuaLop(THOI_GIAN_BIEU, CA_HOC, "Bình Phú"), lichEm = ["T2-toi", "T5-toi"];
const nhac = (phut, o = {}) => { const homNay = buoiHomNay({ hom, thu, buoi, lichEm, ...o }); return nhacHoc({ hom, phut, homNay, conBai: 2, veRoi: veRoi({ hom, homNay, ...o }) }).map(x => x.id.split("-")[0]); };
test("chỉ nhắc buổi em đã chọn, đúng lúc: sáng báo có lịch, sát giờ báo sắp tới, vào giờ hỏi đã đến chưa", () => {
  assert.deepEqual([nhac(8 * 60), nhac(17 * 60), nhac(18 * 60 + 20), nhac(18 * 60 + 40)], [["hoc"], ["saptoi"], [], ["dihoc"]]);
  assert.deepEqual(nhac(17 * 60, { lichEm: ["T5-toi"] }), []);
  assert.deepEqual(nhac(17 * 60, { lichEm: [] }), []);
});
test("trả lời hoặc được điểm danh rồi thì thôi hỏi; nghỉ học thì tối vẫn nhắc vẽ", () => {
  const k = hom + "_toi";
  assert.deepEqual(nhac(20 * 60 + 5), ["dihoc", "ve"]);
  assert.deepEqual(nhac(20 * 60 + 5, { hoiDi: { [k]: "co" } }), []);
  assert.deepEqual(nhac(20 * 60 + 5, { diemDanh: { [k]: "muon" } }), []);
  assert.deepEqual(nhac(20 * 60 + 5, { hoiDi: { [k]: "nghi" } }), ["ve"]);
  assert.deepEqual(nhac(20 * 60 + 5, { hoiDi: { [k]: "nghi" }, veNgay: { [hom]: 1 } }), []);
  assert.deepEqual(nhac(20 * 60 + 5, { hoiDi: { [k]: "nghi" }, ngayNop: [hom] }), []);
});
test("online thấy buổi của cả hai cơ sở; 7 ngày kết thúc ở hôm nay", () => {
  assert.ok(buoiCuaLop(THOI_GIAN_BIEU, CA_HOC, "Online").find(b => b.thu === "T3").noi.includes("Kim Quan"));
  assert.deepEqual(bayNgay(hom, n => n === hom).map(x => x.thu + (x.ve ? "*" : "")), ["T3", "T4", "T5", "T6", "T7", "CN", "T2*"]);
});
test("lịch điện thoại: lặp đúng thứ, bắt đầu đúng ngày học gần nhất, kèm nhắc vẽ hằng ngày", () => {
  const ds = suKienLich({ hom, thu: "T3", buoi, lichEm });               // hôm thứ 3 → buổi gần nhất là thứ 5
  assert.deepEqual([ds[0].lap, ds[0].tu, ds[0].den], ["FREQ=WEEKLY;BYDAY=MO,TH", "20261223T181500", "20261223T210000"]);
  assert.match(linkGoogleLich(ds[1]), /recur=RRULE%3AFREQ%3DDAILY/);
  const t = tepLich(ds); assert.equal(t.match(/BEGIN:VEVENT/g).length, 2); assert.match(t, /TRIGGER:-PT60M/); assert.ok(!/[^\r]\n/.test(t));
});
test("đơn học thử điền sẵn đơn vào lớp", () => {
  const r = tuDonHocThu({ "dk-ten": "Nguyễn An", "dk-sdt": "0912345678", "dk-lop": "Thi lại", "dk-khoi": "Luyện thi Khối V", "dk-hinh": "Cơ sở Kim Quan", "dk-ranh": "Tối trong tuần", "dk-truong": "HAU", "dk-ghichu": "x".repeat(400) });
  assert.deepEqual([r["rg-ct"], r["rg-khoi"], r["rg-cs"], r["rg-lophoc"], r["rg-gc"].length], ["Luyện thi Khối V", "Khối V", "Kim Quan", "Đã tốt nghiệp", 300]);
  assert.equal(tuDonHocThu({ "dk-khoi": "Chưa rõ, cần tư vấn", "dk-hinh": "Học online" })["rg-cs"], "Online"); assert.deepEqual(tuDonHocThu(null), {});
});

import { nhacKipBai, tinKipBai, nhaGon } from "../assets/js/nhac-hoc.js";
test("có lịch hôm nay, buổi xong mà chưa nộp bài: nhắc vẽ bài của buổi đang học", () => {
  const homNay = buoiHomNay({ hom, thu, buoi, lichEm }), bai = { nhan: "Buổi 2", ten: "Khối lập phương", nha: ["Vẽ lại khối lập phương như trên lớp, sửa những lỗi đã gặp ở lớp."] };
  assert.equal(nhacKipBai({ hom, phut: 20 * 60, homNay, ngayNop: [], baiTiep: bai }), null);                 // đang trong giờ học
  const n = nhacKipBai({ hom, phut: 21 * 60 + 5, homNay, ngayNop: [], baiTiep: bai });
  assert.equal(n.id, "kip-" + hom); assert.match(n.nd, /Buổi 2 – Khối lập phương/);
  assert.equal(nhacKipBai({ hom, phut: 21 * 60 + 5, homNay, ngayNop: [hom], baiTiep: bai }), null);          // đã nộp hôm nay
  assert.equal(nhacKipBai({ hom, phut: 22 * 60, homNay: buoiHomNay({ hom, thu, buoi, lichEm: ["T5-toi"] }), ngayNop: [] }), null);
  const ds = nhacHoc({ hom, phut: 21 * 60 + 5, homNay, conBai: 1, veRoi: false, ngayNop: [], baiTiep: bai }).map(x => x.id.split("-")[0]);
  assert.ok(ds.includes("kip") && !ds.includes("ve"));                                                       // thay cho nhắc "đã vẽ chưa"
});
test("tin nhắc giáo viên gửi: gọi tên, ghi bài về nhà, dưới 1000 ký tự", () => {
  const t = tinKipBai("Đỗ Thị Hà Vy", "Hình họa", { nhan: "Buổi 1", ten: "Kéo nét, đan nét", nha: ["Kéo nét: kín 1 tờ.", "Đan nét: kín 1 tờ."] });
  assert.match(t, /^Vy ơi/); assert.match(t, /Làm đủ: kéo nét, đan nét/); assert.ok(t.length < 1000);
  assert.match(tinKipBai("Nam", "Màu", null), /vẽ lại bài trên lớp/);
  assert.equal(nhaGon({ nha: ["x".repeat(300)] }).length, 158);
});
