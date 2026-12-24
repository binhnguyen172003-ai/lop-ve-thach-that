import test from "node:test";
import assert from "node:assert/strict";
import { CACH_XET, LOI_VE, MOC_VE, TRUONG_THI, cachXet, chiTietTB, chuyenKhoi, goiYCachXet, keHoach, lanDiem, loiKhuyen, tomTatMucTieu, truongKhac, uuTien, TRUONG_THPT, timTHPT, KHU_VUC } from "../assets/js/diem-do.js";
const tron = x => Math.round(x * 100) / 100;
test("công thức từng trường cho điểm tối đa đúng thang; đủ khối, tổ hợp, lời khuyên và thông tin trường", () => {
  for (const c of CACH_XET) {
    const d = Object.fromEntries([...c.vh.map(([k]) => [k, 10]), ...c.ve.map(([k, , m]) => [k, m])]);
    assert.equal(tron(c.tinh(d)), c.thang, c.id); assert.ok(c.khoi && c.th && TRUONG_THI[c.truong], c.id);
    for (const m of keHoach(c, {}, c.nganh[0][1]).mon) { const l = loiKhuyen(m); assert.ok(l.ten && l.cach.length > 10, c.id + m.k); if (m.laVe) assert.equal(l.moc, 5); }
    assert.ok(c.laVh && TRUONG_THI[c.truong].y.vh.length, c.id); for (const m of c.ve) assert.equal(m[2], c.id === "HAU-V" ? 5 : 10, c.id);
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
  for (const c of CACH_XET) for (const [, chuan] of c.nganh.filter(n => n[1] != null)) for (const v of [3, 5, 6.4, 7.2]) {
    const x = keHoach(c, Object.fromEntries([...c.vh.map(([k], i) => [k, v + i]), ...c.ve.map(([k, , max], i) => [k, (v + i * .7) / 10 * max])]), chuan);
    if (!x.du) assert.ok(x.neuNang >= chuan - 0.005, `${c.id} ${chuan} ${v}: ${x.neuNang}`); }
});
test("đủ điểm thì báo dư và chỉ nhắc môn dưới 7; chưa qua điểm sàn thì chưa đỗ", () => {
  const r = keHoach(cachXet("MTCN"), { m1: 9, mt1: 5, mt2: 9.5 }, 22.84); assert.ok(r.du); assert.equal(r.duThem, 0.66); assert.deepEqual(r.nang.map(x => [x.k, x.can]), [["mt1", 7]]);
  const v = keHoach(cachXet("VNUFA"), { van: 8, mt1: 9, mt2: 6 }, 29.13); assert.ok(!v.du && v.con === 0 && v.duoiSan.length === 1); assert.deepEqual(v.nang.map(x => [x.k, x.can]), [["mt2", 6.5]]);
});
test("lời khuyên theo mức, trường khác cùng khối, tóm tắt mục tiêu, gợi ý từ hồ sơ", () => {
  const l = (co, loai = "hinh", can) => loiKhuyen({ loai, co, can });   // thang của lớp: 5 xong bài · 6 gần đúng hình · 7 đúng hình · 8 chi tiết hoàn thiện · 9 chất liệu, khối
  assert.deepEqual([3, 4.9, 5, 6, 7.9, 8, 9.2].map(x => l(x).moc), [5, 5, 6, 7, 8, 9, 0]);
  assert.match(l(4).ten, /^Xong bài$/); assert.match(l(5).ten, /Xong bài.*gần đúng/); assert.match(l(6).ten, /^Đúng hình/); assert.match(l(7).ten, /chi tiết hoàn thiện/); assert.match(l(8).ten, /chất liệu.*khối/);
  assert.equal(l(4, "mau").ten, "Xong bài"); assert.match(l(6, "mau").ten, /đúng đề/); assert.deepEqual(l(4, "hinh", 7).sau.map(x => x.moc), [6, 7]);
  for (const [k, v] of Object.entries(LOI_VE)) assert.equal(v.length, MOC_VE.length, k);
  const k = truongKhac(cachXet("MTCN"), { m1: 8, mt1: 7.5, mt2: 8 }); assert.ok(k.length && k.every(x => x.lech >= 0 && x.truong !== "MTCN")); assert.equal(truongKhac(cachXet("MTCN"), { m1: 8 }).length, 0);
  const t = tomTatMucTieu({ cach: "MTCN", nganh: "Gốm", m1: 8, mt1: 6, mt2: 7 }); assert.equal(t.con, 1.2); assert.equal(t.yeu.ten, "Hình hoạ"); assert.equal(tomTatMucTieu(undefined), null); assert.equal(tomTatMucTieu({ cach: "MTCN" }), null);
  assert.equal(goiYCachXet("HAU", "Khối H"), "HAU-H"); assert.equal(goiYCachXet("Khác", ""), "");
});
test("Kiến trúc Khối V chấm mỗi bài thang 5: 3,5/5 là 7/10; gõ quá thang thì chưa tính chứ không coi là điểm tối đa", () => {
  const c = cachXet("HAU-V"), k = keHoach(c, { toan: 8, m2: 7, mt1: 3.5, mt2: "3,5" }, 28.27); assert.equal(k.hienTai, 29.4);   // (3,5 + 3,5) × 2 + 11,2 + 4,2
  assert.deepEqual([k.phanVh, k.phanVe, k.tongVe, k.mon[2].co], [15.4, 14, 14, 7]);
  assert.equal(keHoach(c, { toan: 8, m2: 7, mt1: 7, mt2: 3.5 }, 28.27).trong[0].k, "mt1"); assert.equal(keHoach(c, { toan: 85, m2: 7, mt1: 3, mt2: 3 }, 28.27).trong[0].k, "toan");
  assert.equal(tomTatMucTieu({ cach: "HAU-V", nganh: "Kiến trúc", toan: 8, m2: 7, mt1: 2, mt2: 3 }).yeu.can.endsWith("/5"), true);
});
test("điểm chuẩn 2026 khớp bảng các trường công bố; ngành đổi khối từ 2027 không gợi ý ở trường khác", () => {
  const ch = (id, n) => cachXet(id).nganh.find(x => x[0] === n)[1];
  assert.deepEqual([ch("HAU-V", "Kiến trúc"), ch("HAU-H", "Thiết kế đồ hoạ"), ch("MTCN", "Thiết kế thời trang"), ch("HAU-V", "Kiến trúc, chương trình tiên tiến"), ch("HAU-V", "Kiến trúc cảnh quan"), ch("HAU-V", "Quy hoạch vùng và đô thị"), ch("HAU-V", "Thiết kế đô thị"), ch("HUCE-V", "Kiến trúc"), ch("HUCE-H", "Mỹ thuật đô thị"), ch("SIS-V", "Kiến trúc và cảnh quan"), ch("VNUFA", "Điêu khắc"), ch("NUAE", "Sư phạm Mỹ thuật")], [29.1, 23.47, 22.26, 28.27, 26.31, 26.25, 25.92, 21.87, 23.47, 20.01, 29.16, 23]);
  assert.ok(!truongKhac(cachXet("MTCN"), { m1: 9, mt1: 9, mt2: 9 }).some(x => x.truong === "HAU" && x.ten === "Thiết kế nội thất"));
});
test("ưu tiên khu vực: cộng đủ khi dưới 22,5, giảm dần tới 0 ở 30, thang 40 quy đổi, tính cả khi chưa nhập đủ môn", () => {
  const m = cachXet("MTCN"), h = cachXet("HAU-V");
  assert.deepEqual([uuTien(m, 20, "1"), uuTien(m, 22.5, "1"), uuTien(m, 24, "2nt"), uuTien(m, 27, "1"), uuTien(m, 30, "1"), uuTien(m, 20, "3"), uuTien(m, 20, undefined)], [0.75, 0.75, 0.4, 0.3, 0, 0, 0]);
  assert.deepEqual([uuTien(h, 28, "2"), uuTien(h, 28, "1"), uuTien(h, 34, "1"), uuTien(h, 40, "1")], [0.33, 1, 0.6, 0]);
  const d = { m1: 8, mt1: 7, mt2: 7.5 }, k0 = keHoach(m, d, 22.84), k1 = keHoach(m, { ...d, kv: "2nt" }, 22.84); assert.equal(k0.con, 0.34); assert.ok(!k0.du && k1.du); assert.deepEqual([k1.hienTai, k1.uuTien, k1.duThem], [23, 0.5, 0.16]);
  assert.ok(keHoach(m, { kv: "1" }, 22.84).tbCan < keHoach(m, {}, 22.84).tbCan); assert.equal(tron(keHoach(m, {}, 24.05).tbCan), 8.02);
  for (const c of CACH_XET) for (const [, chuan] of c.nganh.filter(n => n[1] != null)) for (const kv of ["1", "2nt", "2", "3"]) for (const v of [4, 5.5, 6.4, 7.2]) {   // làm theo lời khuyên thì luôn đủ điểm
    const x = keHoach(c, { ...Object.fromEntries([...c.vh.map(([k], i) => [k, v + i]), ...c.ve.map(([k, , max], i) => [k, (v + i * .7) / 10 * max])]), kv }, chuan); if (!x.du) assert.ok(x.neuNang >= chuan - 0.005, `${c.id} ${chuan} ${kv} ${v}: ${x.neuNang}`); }
});
test("điểm vẽ tối thiểu: Mỹ thuật Công nghiệp từng bài từ 5, Kiến trúc theo khu vực; tên ngành cũ đã lưu vẫn mở đúng", () => {
  const r = keHoach(cachXet("MTCN"), { m1: 10, mt1: 4.5, mt2: 9 }, 22.2); assert.ok(!r.du && r.con === 0); assert.equal(r.duoiSan[0].k, "mt1"); assert.equal(cachXet("MTCN").san, 5);
  const h = cachXet("HAU-V"), d = { toan: 10, m2: 10, mt1: 2, mt2: 2.25 };   // văn hoá 20/20, hai bài vẽ 8,5/20
  assert.ok(keHoach(h, { ...d, kv: "1" }, 25.92).du); const k3 = keHoach(h, { ...d, kv: "3" }, 25.92); assert.ok(k3.hutVe && !k3.du && k3.sanTong === 10); assert.deepEqual(k3.nang.map(x => x.k), ["mt1", "mt2"]); assert.ok(!keHoach(h, d, 25.92).hutVe);
  assert.equal(tomTatMucTieu({ cach: "HAU-V", nganh: "Quy hoạch, Cảnh quan, Thiết kế đô thị", toan: 8, m2: 7, mt1: 3, mt2: 3 }).nganh, "Quy hoạch vùng và đô thị");
});

test("trường THPT quanh Thạch Thất: mã không trùng, khu vực hợp lệ, Sơn Tây đổi KV từ 1/7/2025", () => {
  const ds = TRUONG_THPT.flatMap(([, x]) => x); assert.equal(new Set(ds.map(x => x[0])).size, ds.length); assert.ok(ds.every(x => KHU_VUC[x[2]] && x[1]));
  assert.equal(timTHPT("86")[2], "2"); assert.equal(timTHPT("2")[2], "1"); assert.equal(timTHPT("103")[2], "3"); assert.equal(timTHPT("158")[2], "2"); assert.equal(timTHPT("p238")[2], "1"); assert.equal(timTHPT("kv2"), null);
});

test("Thiết kế nội thất của Kiến trúc: từ 2027 xét Khối V, chưa có điểm chuẩn, mục tiêu cũ tự chuyển", () => {
  assert.ok(!cachXet("HAU-H").nganh.some(n => n[0] === "Thiết kế nội thất")); const v = cachXet("HAU-V"); assert.equal(v.nganh.find(n => n[0] === "Thiết kế nội thất")[1], null);
  assert.deepEqual(chuyenKhoi({ cach: "HAU-H", nganh: "Thiết kế nội thất", kv: "2", m1: "8", mt1: "6,5", mt2: "7" }), { cach: "HAU-V", nganh: "Thiết kế nội thất", kv: "2", mt1: "3,25" });
  const gd = { cach: "HAU-H", nganh: "Thiết kế đồ hoạ" }; assert.equal(chuyenKhoi(gd), gd); assert.equal(chuyenKhoi(undefined), undefined);
  const k = keHoach(v, { toan: 8, m2: 7, mt1: 3, mt2: 3.5 }, null); assert.ok(k.chuaCo && !k.du && k.con === null && k.hienTai === 28.4); assert.equal(k.nang[0].k, "mt1");
  const t = tomTatMucTieu({ cach: "HAU-H", nganh: "Thiết kế nội thất", mt1: 6 }); assert.equal(t.chuan, null); assert.equal(t.hienTai, null); assert.equal(t.truong, "Kiến trúc Hà Nội");
});

test("lưu một lần thi thử: đủ môn mới lưu, ghi đúng tổng, gõ quá thang thì không lưu", () => {
  const d = { cach: "HAU-V", nganh: "Kiến trúc", toan: "8", m2: "7", mt1: "3", mt2: "3,5", kv: "2" }, l = lanDiem(d, 5);
  assert.deepEqual(l, { luc: 5, cach: "HAU-V", nganh: "Kiến trúc", kv: "2", tong: 28.73, thang: 40, diem: { toan: 8, m2: 7, mt1: 3, mt2: 3.5 } });
  assert.equal(lanDiem({ ...d, mt2: "" }, 5), null); assert.equal(lanDiem({ ...d, mt2: "7" }, 5), null); assert.equal(lanDiem(null, 5), null); assert.equal(lanDiem({ ...d, nganh: "Thiết kế nội thất" }, 5).tong, 28.73);
});

test("trung bình chi tiết: tính theo hệ số, cộng các phần bằng tổng, có trung bình các lần đã lưu", () => {
  const c = cachXet("HAU-V"), d = { toan: "8", m2: "7", mt1: "3", mt2: "3,5", kv: "2" }, t = chiTietTB(c, d);
  assert.deepEqual(t.mon.map(m => [m.k, m.gop, m.toi]), [["toan", 11.2, 14], ["m2", 4.2, 6], ["mt1", 6, 10], ["mt2", 7, 10]]);
  assert.deepEqual([tron(t.nay.vh), tron(t.nay.ve), tron(t.nay.chung)], [7.7, 6.5, 7.1]);   // 15,4/20 · 13/20 · 28,4/40
  const lan = [{ cach: "HAU-V", tong: 30, diem: { toan: 9, m2: 7, mt1: 4, mt2: 3 } }, { cach: "HAU-V", tong: 28, diem: { toan: 7, m2: 7, mt1: 3, mt2: 3 } }, { cach: "MTCN", tong: 20, diem: { m1: 5 } }], u = chiTietTB(c, d, lan);
  assert.equal(u.soLan, 2); assert.equal(u.tongLan, 29); assert.deepEqual(u.mon.map(m => m.tbLan), [8, 7, 7, 6]); assert.equal(tron(u.lan.ve), 6.5);
  const n = chiTietTB(c, { toan: 8, mt1: 3, mt2: 9 }); assert.equal(n.nay.vh, null); assert.equal(n.nay.ve, null); assert.equal(n.mon[3].co, null);
  for (const x of CACH_XET) { const day = Object.fromEntries([...x.vh.map(([k]) => [k, 7]), ...x.ve.map(([k, , max]) => [k, .7 * max])]); const r = chiTietTB(x, day); assert.equal(tron(r.nay.chung), 7, x.id); assert.ok(Math.abs(r.mon.reduce((a, m) => a + m.gop, 0) - x.tinh(day)) < .03, x.id); assert.ok(Math.abs(r.mon.reduce((a, m) => a + m.toi, 0) - x.thang) < .03, x.id); }
});
