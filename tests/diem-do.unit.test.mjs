import test from "node:test";
import assert from "node:assert/strict";
import { CACH_XET, TRUONG_THI, cachXet, goiYCachXet, keHoach, loiKhuyen, tomTatMucTieu, truongKhac } from "../assets/js/diem-do.js";
const tron = x => Math.round(x * 100) / 100;
test("công thức từng trường cho điểm tối đa đúng thang; đủ khối, tổ hợp, lời khuyên và thông tin trường", () => {
  for (const c of CACH_XET) {
    const d = Object.fromEntries([...c.vh.map(([k]) => [k, 10]), ...c.ve.map(([k, , m]) => [k, m])]);
    assert.equal(tron(c.tinh(d)), c.thang, c.id); assert.ok(c.khoi && c.th && TRUONG_THI[c.truong], c.id);
    for (const m of keHoach(c, {}, c.nganh[0][1]).mon) assert.ok(loiKhuyen(m).length > 10, c.id + m.k);
  }
});
test("chưa có điểm: mức trung bình mỗi môn để đỗ; nhập một phần: các môn còn lại cần bao nhiêu", () => {
  const m = cachXet("MTCN"); assert.equal(tron(keHoach(m, {}, 24.05).tbCan), 8.02);
  assert.equal(tron(keHoach(m, { m1: "9" }, 24.05).can), 7.53);          // (24,05 − 9) ÷ 2
  assert.equal(keHoach(m, { m1: 1 }, 24.05).can, null);                 // vẽ tối đa cũng không đủ
  const h = keHoach(cachXet("HAU-V"), { toan: "8,5", m2: "7" }, 28.27); assert.equal(tron(h.can / 2), 3.04);
  assert.equal(keHoach(cachXet("VNUFA"), { van: 10 }, 10).can, 6.5);    // không thấp hơn điểm sàn
});
test("kéo môn yếu lên trước, ít nhất tới 7, và đủ điểm đỗ", () => {
  const m = cachXet("MTCN"), r = keHoach(m, { m1: "8,5", mt1: "5,5", mt2: "8,5" }, 22.84);
  assert.equal(r.con, 0.34); assert.deepEqual(r.nang.map(x => [x.k, x.can]), [["mt1", 7]]); assert.equal(r.neuNang, 24);
  const r2 = keHoach(m, { m1: 8, mt1: 6.5, mt2: 7 }, 24.05); assert.equal(r2.hienTai, 21.5); assert.equal(r2.con, 2.55);
  assert.deepEqual(r2.nang.map(x => x.k), ["mt1", "mt2"]); assert.ok(r2.neuNang >= 24.05);
  for (const c of CACH_XET) for (const [, chuan] of c.nganh) for (const v of [3, 5, 6.4, 7.2]) {
    const x = keHoach(c, Object.fromEntries([...c.vh.map(([k], i) => [k, v + i]), ...c.ve.map(([k, , max], i) => [k, (v + i * .7) / 10 * max])]), chuan);
    if (!x.du) assert.ok(x.neuNang >= chuan - 0.005, `${c.id} ${chuan} ${v}: ${x.neuNang}`); }
});
test("đủ điểm thì báo dư và chỉ nhắc môn dưới 7; chưa qua điểm sàn thì chưa đỗ", () => {
  const r = keHoach(cachXet("MTCN"), { m1: 9, mt1: 5, mt2: 9.5 }, 22.84); assert.ok(r.du); assert.equal(r.duThem, 0.66); assert.deepEqual(r.nang.map(x => [x.k, x.can]), [["mt1", 7]]);
  const v = keHoach(cachXet("VNUFA"), { van: 8, mt1: 9, mt2: 6 }, 29.13); assert.ok(!v.du && v.con === 0 && v.duoiSan.length === 1); assert.deepEqual(v.nang.map(x => [x.k, x.can]), [["mt2", 6.5]]);
});
test("lời khuyên theo mức, trường khác cùng khối, tóm tắt mục tiêu, gợi ý từ hồ sơ", () => {
  assert.notEqual(loiKhuyen({ loai: "hinh", co: 4 }), loiKhuyen({ loai: "hinh", co: 6 })); assert.notEqual(loiKhuyen({ loai: "hinh", co: 6 }), loiKhuyen({ loai: "hinh", co: 7 }));
  const k = truongKhac(cachXet("MTCN"), { m1: 8, mt1: 7.5, mt2: 8 }); assert.ok(k.length && k.every(x => x.lech >= 0 && x.truong !== "MTCN")); assert.equal(truongKhac(cachXet("MTCN"), { m1: 8 }).length, 0);
  const t = tomTatMucTieu({ cach: "MTCN", nganh: "Gốm", m1: 8, mt1: 6, mt2: 7 }); assert.equal(t.con, 1.2); assert.equal(t.yeu.ten, "Hình hoạ"); assert.equal(tomTatMucTieu(undefined), null); assert.equal(tomTatMucTieu({ cach: "MTCN" }), null);
  assert.equal(goiYCachXet("HAU", "Khối H"), "HAU-H"); assert.equal(goiYCachXet("Khác", ""), "");
});
