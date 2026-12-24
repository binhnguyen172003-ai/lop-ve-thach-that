import test from "node:test";
import assert from "node:assert/strict";
import { BUOI_MON } from "../data/buoi-mon.js";
import { danhSachBuoi, tomTat, napDayDu, soBuoi, baiChuyenDe, khoaChuyenDe } from "../assets/js/theo-buoi.js";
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
  assert.deepEqual([phan("Mặt nạ").length, ["Mắt", "Mũi", "Tai", "Môi"].flatMap(t => phan(t + " tượng")).length, phan("Tượng vạt mảng").length, phan("Tượng vạt mảng nâng cao").length], [8, 8, 9, 7]);
});
test("nạp tệp nội dung bản cũ: lộ trình Hình hoạ cơ bản vẫn theo bản mới", () => {
  const mon = Object.fromEntries(Object.entries(BUOI_MON).map(([k, v]) => [k, k === "hhcb" ? { phan: [{ phan: "Tổ hợp khối", kienThuc: [["A", "b"]], buoi: [{ id: "khoi-cau", ten: "Cũ", kienThuc: [["C", "d"]] }] }] } : v]));
  const n = soBuoi("hhcb"); assert.equal(napDayDu({ loai: "lvkv-giao-trinh-buoi", mon }), true); assert.equal(soBuoi("hhcb"), n); napDayDu(null);
});
test("Hình hoạ người và Hình hoạ tượng đúng bản anh Bình duyệt 23/12/2026", () => {
  const n = (m, t) => BUOI_MON[m].phan.find(p => p.phan === t).buoi.length;
  assert.deepEqual(["Bàn tay", "Cánh tay", "Kết hợp cánh tay và bàn tay", "Bán thân", "Đầu gối", "Bàn chân", "Kết hợp đầu gối và bàn chân", "Toàn thân: chép bài của lớp", "Chân dung"].map(t => n("hhn", t)), [3, 3, 2, 4, 3, 3, 2, 6, 6]);
  assert.ok(soBuoi("tuong") * 2 >= 80); assert.equal(BUOI_MON.mau.phan[0].phan, "Pha màu pha sẵn (Pentel)"); assert.equal(n("mau", "Vòng tròn 24 màu"), 2); assert.ok(n("mau", "Bố cục màu Kiến trúc") >= 8 && n("mau", "Bố cục màu MTCN") >= 8); assert.equal(n("tuong", "Tượng thi các năm"), 20);
});
test("nộp đủ 2 bài mỗi buổi mới mở chuyên đề sau; đang học tới đâu không khoá lùi; giáo viên mở tay được", () => {
  const P = BUOI_MON.hhn.phan, du = Object.fromEntries(P[0].buoi.flatMap(b => ["lop", "nha"].map(l => [`buoi-${b.id}-${l}`, 1]))), thieu = { ...du }; delete thieu[`buoi-${P[0].buoi[3].id}-nha`];
  assert.equal(khoaChuyenDe(P, 0, {}), null); assert.equal(khoaChuyenDe(P, 1, {}).can, 8);
  assert.equal(khoaChuyenDe(P, 1, { baitap: thieu }).co, 7); assert.equal(khoaChuyenDe(P, 1, { baitap: du }), null); assert.ok(khoaChuyenDe(P, 2, { baitap: du }));
  assert.equal(khoaChuyenDe(P, 2, { buoiDang: P[4].buoi[0].id }), null); assert.ok(khoaChuyenDe(P, 5, { buoiDang: P[4].buoi[0].id }));
  assert.equal(khoaChuyenDe(P, 1, {}, { [P[1].buoi[0].id]: 5 }), null);
  assert.equal(baiChuyenDe(P[0], { buoi: { [P[0].buoi[0].id]: 5, [P[0].buoi[1].id]: Date.parse("2027-01-01") } }).co, 2);   // đánh dấu từ trước khi có luật thì tính, sau thì phải nộp ảnh
});

test("tiến độ học viên đếm theo buổi của môn được cấp, bỏ buổi tự chọn", async () => {
  const { tienDoMon, soBuoi } = await import("../assets/js/theo-buoi.js");
  const mon = [{ ma: "hhcb", khoa: "Hình hoạ cơ bản" }, { ma: "hhn", khoa: "Hình hoạ người · Khối H" }];
  const t = tienDoMon(mon, { buoi: { "keo-net-dan-net": 1, "khoi-lap-phuong": 1 } });
  assert.equal(t.xong, 2); assert.equal(t.tong, soBuoi("hhcb", true) + soBuoi("hhn", true)); assert.equal(t.mon[1].ten, "Hình hoạ người"); assert.equal(t.mon[0].dang.id, "khoi-cau");
  assert.ok(soBuoi("hhcb") > soBuoi("hhcb", true));
});
test("lộ trình học dựng từ giáo trình: đủ chuyên đề, tuần nối nhau, đúng chuyên đề đang học", async () => {
  const { loTrinhMon, soBuoi } = await import("../assets/js/theo-buoi.js"); const { MON_HOC } = await import("../data/mon-hoc.js");
  for (const { ma } of MON_HOC) for (const n of [2, 3, 4]) { const t = loTrinhMon(ma, n), c = t.ds.filter(x => !x.tuChon); assert.equal(t.tong, soBuoi(ma, true)); assert.equal(c[0].tu, 1); assert.equal(c.at(-1).den, t.tuan); c.slice(1).forEach((x, i) => assert.ok(x.tu >= c[i].tu && x.tu <= c[i].den + 1)); assert.ok(t.ds.every(x => x.tuChon ? !x.tu : x.den >= x.tu)); }
  const { PHAN_BUOI } = await import("../data/bai-tap-buoi.js"), dau = PHAN_BUOI[0].buoi, td = { buoi: Object.fromEntries(dau.map(b => [b.id, 1])) }, t = loTrinhMon("hhcb", 3, td); assert.equal(t.xong, dau.length); assert.equal(t.ds.findIndex(x => x.dang), 1);
});
