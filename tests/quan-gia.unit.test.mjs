// Quản gia lớp: nhắn một câu tiếng Việt, web hiểu đúng việc, đúng ngày, đúng người. Tên giả, hôm nay giả là thứ Sáu 25/12/2026.
import test from "node:test"; import assert from "node:assert/strict"; import { hieu, docNgay, bo } from "../assets/js/quan-gia.js";
const HOM = "2026-12-25", THU = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"], BP = "Bình Phú", KQ = "Kim Quan";
const gv = [{ id: "b@x", ten: "Nguyễn Đình Bình" }, { id: "l@x", ten: "Kiều Huyền Linh" }, { id: "d@x", ten: "Bùi Anh Đức" }, { id: "t@x", ten: "Lê Văn Trường" }, { id: "a@x", ten: "Phạm Thu An" }], hv = [{ id: "h1", ten: "Trần Minh Châu" }, { id: "h2", ten: "Đỗ Đức" }, { id: "h3", ten: "Vũ Hải Nam" }];
const G = id => { const g = gv.find(x => x.id === id); return { gv: g.id, ten: g.ten }; };
const lich = { [BP]: { toi: { T2: ["b@x"], T3: ["b@x"], T4: ["d@x"], T5: ["b@x"], T6: ["d@x", "l@x"], T7: ["b@x"] }, sang: { CN: ["l@x"] }, chieu: { CN: [] } }, [KQ]: { toi: { T3: ["d@x"], T5: ["l@x"], T6: ["b@x"], T7: ["d@x"], CN: ["a@x"] } } };
const x = { hom: HOM, toi: "b@x", gv, hv, nghi: ["2026-12-31"], buoiMo: b => b.ngay > HOM, buoi: n => { const t = THU[(new Date(n + "T00:00:00Z").getUTCDay() + 6) % 7]; return ["sang", "chieu", "toi"].flatMap(ca => [BP, KQ].flatMap(cs => lich[cs][ca]?.[t] ? [{ ca, coSo: cs, mon: "Hình hoạ", ds: lich[cs][ca][t].map(G) }] : [])); } };
const h = c => hieu(c, x), buoi = r => r && [r.loai, r.buoi?.ngay, r.buoi?.ca, r.buoi?.coSo, r.nghi?.map?.(p => p.id).join(), r.day?.id || ""];
test("đọc ngày", () => { const n = c => docNgay(" " + bo(c).replace(/[/]/g, " / ").replace(/^toi/, "@toi") + " ", HOM);
  assert.equal(n("tối nay"), HOM); assert.equal(n("toi mai"), "2026-12-26"); assert.equal(n("ngày kia"), "2026-12-27"); assert.equal(n("thứ 6"), HOM); assert.equal(n("t2"), "2026-12-28"); assert.equal(n("chủ nhật"), "2026-12-27"); assert.equal(n("thứ ba tuần sau"), "2026-12-29"); assert.equal(n("28/12"), "2026-12-28"); assert.equal(n("ngày 2"), "2027-01-02"); assert.equal(n("5/1"), "2027-01-05"); assert.equal(n("ngày 31"), "2026-12-31"); assert.equal(n("nói gì đó"), ""); });
test("dạy thay, đổi người, nghỉ", () => {
  assert.deepEqual(buoi(h("Tối mai Linh dạy thay tôi ở Bình Phú")), ["lam", "2026-12-26", "toi", BP, "b@x", "l@x"]);
  assert.deepEqual(buoi(h("toi nay truong day thay duc binh phu")), ["lam", HOM, "toi", BP, "d@x", "t@x"]);
  assert.deepEqual(buoi(h("Đức nghỉ thứ 7, An dạy thay")), ["lam", "2026-12-26", "toi", KQ, "d@x", "a@x"]);
  assert.deepEqual(buoi(h("đổi Đức sang Trường tối thứ 4")), ["lam", "2026-12-30", "toi", BP, "d@x", "t@x"]);
  assert.deepEqual(buoi(h("Tôi nghỉ tối nay")), ["lam", HOM, "toi", KQ, "b@x", ""]);
  assert.deepEqual(buoi(h("cho Kiều Huyền Linh nghỉ sáng chủ nhật")), ["lam", "2026-12-27", "sang", BP, "l@x", ""]);
  assert.match(h("Đức nghỉ tối chủ nhật").chu[0], /không có ca/); assert.equal(h("Linh nghỉ").loai, "chon"); assert.match(h("Linh dạy thay Đức thứ 7").tin, /Linh dạy thay Đức/); });
test("xếp người vào ca đang có, thêm ca", () => {
  assert.deepEqual(buoi(h("An dạy chiều chủ nhật Bình Phú")), ["lam", "2026-12-27", "chieu", BP, "", "a@x"]);
  assert.deepEqual(buoi(h("thêm ca tối chủ nhật Bình Phú Trường dạy")), ["lam", "2026-12-27", "toi", BP, "", "t@x"]);
  const m = h("thêm ca tối chủ nhật"); assert.equal(m.viec, "them"); assert.equal(m.id, "2026-12-27|toi|"); assert.match(m.chu, /người dạy và cơ sở/);
  assert.equal(h("An dạy tối mai Bình Phú").nd, "An dạy thay Bình"); });
test("lớp nghỉ, bỏ ca, học lại", () => {
  assert.deepEqual([h("lớp nghỉ thứ 7").viec, h("lớp nghỉ thứ 7").ngay, h("lớp nghỉ thứ 7").nghi], ["nghi", "2026-12-26", true]);
  assert.deepEqual(buoi(h("bỏ ca tối mai ở Kim Quan")), ["lam", "2026-12-26", "toi", KQ, "d@x", ""]);
  const c = h("tối nay lớp nghỉ"); assert.equal(c.loai, "chon"); assert.deepEqual(c.chon.map(v => v.viec), ["buoi", "buoi", "nghi"]);
  assert.equal(h("ngày 31 lớp học lại").nghi, false); assert.match(h("mai lớp học lại").chu[0], /bình thường/); assert.match(h("cho lớp nghỉ").chu[0], /ngày nào/); assert.match(h("lớp nghỉ 31/12").chu[0], /đã đặt/); });
test("hỏi lịch", () => {
  assert.deepEqual(h("tối nay ai dạy?").ds, ["Tối, Bình Phú: Bùi Anh Đức và Kiều Huyền Linh", "Tối, Kim Quan: Nguyễn Đình Bình"]); assert.match(h("thứ 5 ai dạy").chu[0], /lớp nghỉ/);
  const t = h("ca nào chưa có người dạy?"); assert.match(t.chu[0], /còn 2 ca/); assert.deepEqual(t.ds, ["Chiều Chủ nhật 27/12, Bình Phú", "Chiều Chủ nhật 3/1, Bình Phú"]); assert.match(h("Trường dạy ca nào").chu[0], /không có ca/); assert.match(h("Đức dạy những hôm nào?").chu[0], /Đức dạy 4 ca/); });
test("hỏi có hay không", () => { assert.equal(h("Tối nay Linh có dạy không?").chu[0], "Có. Linh dạy tối nay 25/12, Bình Phú."); assert.match(h("mai Linh có dạy không").chu[0], /^Không/); assert.match(h("mai lớp có nghỉ không?").chu[0], /học bình thường/); assert.match(h("bao giờ lớp nghỉ?").chu[0], /31\/12/); assert.equal(h("mai có lớp không?").ds.length, 2); });
test("câu nói tắt", () => { assert.deepEqual(buoi(h("Bình Phú nghỉ tối mai")), ["lam", "2026-12-26", "toi", BP, "b@x", ""]); assert.equal(h("mai nghỉ").viec, "nghi"); assert.deepEqual(buoi(h("Tối nay tôi bận, Đức dạy hộ")).slice(4), ["b@x", "d@x"]); assert.match(h("Linh với Đức dạy tối nay").chu[0], /một người/); });
test("học viên, thông báo, lịch hằng tuần, việc", () => {
  assert.deepEqual([h("Trần Minh Châu xin nghỉ 1 tuần").viec, h("Trần Minh Châu xin nghỉ 1 tuần").id], ["hv", "h1"]); assert.equal(h("em Nam nghỉ học").id, "h3"); assert.equal(h("Minh Châu đi học lại").id, "h1");
  const b = h("thông báo: Mai lớp vẽ tượng, nhớ mang bảng"); assert.deepEqual([b.viec, b.nd], ["tb", "Mai lớp vẽ tượng, nhớ mang bảng"]); assert.equal(h("nhắn cho giáo viên: 17h30 có mặt").gui, "giaovien");
  assert.equal(h("từ giờ Linh dạy thay Đức thứ 4 hằng tuần").viec, "lich"); assert.equal(h("có việc gì cần xử lý không").loai, "viec"); assert.equal(h("có ai đặt hoạ cụ chưa").loai, "hoacu"); });
test("không phải việc của quản gia thì để Bé Chì trả lời", () => { for (const c of ["Vẽ tượng thạch cao thế nào?", "Khối H hay Khối V?", "Học phí thế nào?", "Cách sửa bài vẽ?", "trường nào thi khối V", "chào em", "Điểm chuẩn Kiến trúc bao nhiêu", "Dạy trẻ em vẽ thế nào?", "Lịch học tuần này?", "anh đang nghĩ về bố cục"]) assert.equal(JSON.stringify(h(c)), "null", c); });
test("tên trùng thì hỏi lại", () => { const y = { ...x, gv: [...gv, { id: "l2@x", ten: "Ngô Linh" }] }; assert.match(hieu("Linh nghỉ tối mai", y).chu[0], /2 người tên Linh/); assert.equal(hieu("Huyền Linh nghỉ tối nay", y).nghi[0].id, "l@x"); });
