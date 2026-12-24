// Thư nhắc bạn chậm bài: web và Code.gs cùng nội dung; mỗi mốc một thư; bật rồi thì thôi gửi lặp mỗi sáng
import test from "node:test"; import assert from "node:assert/strict"; import vm from "node:vm"; import { createHash } from "node:crypto"; import { readFile } from "node:fs/promises";
import { tinhCham, thuCham, MOC_CHAM } from "../assets/js/nhac-cham.js";
const ma = await readFile(new URL("../docs/nop-bai-drive/Code.gs", import.meta.url), "utf8"), buoi = { mon: "Hình hoạ cơ bản", nhan: "Buổi 3", ten: "Khối cầu", nha: ["Vẽ lại khối cầu.", "Chuyển sắc 5 ô."] };
const giai = v => v === null ? { nullValue: null } : typeof v === "string" ? { stringValue: v } : typeof v === "number" ? { integerValue: String(v) } : typeof v === "boolean" ? { booleanValue: v } : Array.isArray(v) ? { arrayValue: { values: v.map(giai) } } : { mapValue: { fields: truong(v) } }, truong = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, giai(v)]));
function may(kho, ngay) {   // kho: { "hocvien/a@x.com": {…} }
  const thu = [], pr = {}, tl = (c, t) => ({ getResponseCode: () => c, getContentText: () => typeof t === "string" ? t : JSON.stringify(t || {}) }), o = { nay: ngay };
  const c = vm.createContext({ console: { log() {}, error(e) { thu.loi = e; } }, PropertiesService: { getScriptProperties: () => ({ getProperty: k => pr[k] || null, setProperty: (k, v) => { pr[k] = v; }, getProperties: () => pr, deleteProperty: k => { delete pr[k]; } }) }, ScriptApp: { getOAuthToken: () => "t" }, Session: { getEffectiveUser: () => ({ getEmail: () => "thay@x.com" }) }, MailApp: { sendEmail: t => thu.push(t), getRemainingDailyQuota: () => 100 },
    Utilities: { DigestAlgorithm: {}, formatDate: (d, _, k) => k === "yyyy-MM-dd" ? o.nay : "x", computeDigest: (_, s) => createHash("sha256").update(s).digest(), base64EncodeWebSafe: b => Buffer.from(b).toString("base64url") },
    UrlFetchApp: { fetch: u => { if (u.includes("buoi.json")) return tl(200, [{ id: "a", nhan: "Buổi 1", ten: "Kéo nét", nha: [] }, { id: "b", nhan: "Buổi 2", ten: "Khối hộp", nha: ["Vẽ 1 khối hộp."] }]); const p = decodeURIComponent(u.split("/documents/")[1] || "").split("?")[0]; if (!p.includes("/")) return tl(200, { documents: Object.entries(kho).filter(([k]) => k.startsWith(p + "/")).map(([k, v]) => ({ name: "x/" + p + "/" + encodeURIComponent(k.slice(p.length + 1)), fields: truong(v) })) }); return kho[p] ? tl(200, { fields: truong(kho[p]) }) : tl(404); } } });
  vm.runInContext(ma, c); c.tuVinhDanh = () => {}; return { c, thu, o, pr };
}
test("tính mốc: từ lần nộp gần nhất, lớp nghỉ không tính, bạn mới và bạn vừa học lại tính từ ngày đó", () => {
  assert.deepEqual(MOC_CHAM, [3, 7, 14, 21, 28]); const t = (hom, o) => tinhCham({ hom, ...o });
  assert.deepEqual(t("2026-12-24", { nop: ["2026-12-21"] }), { cuoi: "2026-12-21", n: 3, moc: 3 }); assert.equal(t("2026-12-24", { nop: ["2026-12-22"] }).moc, 0); assert.equal(t("2026-12-24", { nop: ["2026-12-21"], ngayNghi: ["2026-12-23"] }).moc, 0);
  assert.deepEqual(t("2026-12-31", { nop: ["2026-12-01"], tu: "2026-12-24" }), { cuoi: "2026-12-24", n: 30, moc: 7 }); assert.equal(t("2026-12-24", { nop: ["2026-12-01"], hocLai: ["2026-12-23"] }).moc, 0); assert.deepEqual(t("2026-12-28", { vao: "2026-12-24" }), { cuoi: "2026-12-24", n: 0, moc: 3 }); assert.equal(t("2026-12-24", {}), null);
});
test("thư: đúng việc cần làm theo mốc, không trách; web và máy chủ y hệt", () => {
  const { c } = may({}, "2026-12-24");
  for (const moc of [3, 7, 14, 28]) for (const n of [0, moc]) for (const diHoc of [true, false]) for (const b of [buoi, null]) for (const noBai of [[], ["Quả táo"], ["1", "2", "3", "4", "5"]]) for (const conNgay of [0, 150, 500]) { const o = { ten: "Nguyễn Thị Lan", moc, n, diHoc, buoi: b, noBai, conNgay }; assert.deepEqual({ ...c.thuCham(o) }, thuCham(o)); assert.doesNotMatch(thuCham(o).noiDung, /lười|undefined|NaN|null/); }
  const hom = "2026-12-24", o = { hom, tu: "", nop: ["2026-12-10"], ve: [], vao: "", hocLai: [], ngayNghi: [] }; assert.deepEqual({ ...c.tinhCham(o) }, tinhCham(o));
  assert.match(thuCham({ ten: "Lan", moc: 7, n: 7, diHoc: true, buoi }).noiDung, /vẫn đi học nhưng 7 ngày rồi chưa nộp bài về nhà lên web[\s\S]*1\. Hôm nay[\s\S]*Hình hoạ cơ bản, buổi 3: Khối cầu\n- Vẽ lại khối cầu/);
});
const NGAY = d => Date.parse(d + "T10:00:00+07:00"), KHO = bat => ({ "giaotrinh/_nhacbai": { bat, tu: "2026-12-01" }, "hocvien/lan@x.com": { ten: "Lê Lan", khoaHoc: ["Hình hoạ cơ bản"], duyetLuc: NGAY("2026-11-01"), namSinh: 2009 }, "hocvien/an@x.com": { ten: "Vũ An", khoaHoc: ["Hình hoạ cơ bản"], duyetLuc: NGAY("2026-11-01"), namSinh: 2009 }, "hocvien/nghi@x.com": { ten: "Đỗ Nghỉ", tamNghi: [{ tu: "2026-12-01", den: "" }], duyetLuc: NGAY("2026-11-01") },
  "tiendo/lan@x.com": { baitap: { "buoi-a-nha": NGAY("2026-12-21") }, buoi: { a: NGAY("2026-12-21") } }, "tiendo/an@x.com": { baitap: { z: NGAY("2026-12-23") } }, "baitap/z": { ten: "Quả táo", han: "2026-12-22" }, "baitap/y": { ten: "Bài cũ", han: "2026-12-10" } });
test("gửi thật: đúng bạn, đúng mốc, mỗi mốc một thư, không lặp thư nợ bài mỗi sáng", () => {
  const m = may(KHO(true), "2026-12-24"), sang = n => { m.o.nay = n; m.thu.length = 0; m.c.guiNhacHocVien("sang"); assert.equal(m.thu.loi, undefined); return m.thu.map(t => t.to + ":" + t.subject); };
  assert.deepEqual(sang("2026-12-24"), ["lan@x.com:Lan ơi, hôm nay làm bài nhé"]); assert.match(m.thu[0].body, /buổi 2: Khối hộp\n- Vẽ 1 khối hộp\./); assert.match(m.thu[0].body, /còn thiếu 2 bài đã giao/); assert.equal(m.thu[0].name, "Lớp vẽ Thạch Thất");
  assert.deepEqual(sang("2026-12-24"), []); assert.deepEqual(sang("2026-12-25"), []); assert.deepEqual(sang("2026-12-26"), ["an@x.com:An ơi, hôm nay làm bài nhé"]); assert.deepEqual(sang("2026-12-29"), ["lan@x.com:Lan ơi, em đang chậm bài 1 tuần"]);   // hôm 28 lỡ thì sáng sau gửi bù
});
test("bài hết hạn trước ngày vào lớp thì không nhắc là nợ", () => { const k = KHO(false); k["hocvien/lan@x.com"].duyetLuc = NGAY("2026-12-23"); k["hocvien/an@x.com"].duyetLuc = NGAY("2026-12-23"); const m = may(k, "2026-12-24"); m.c.guiNhacHocVien("sang"); assert.equal(m.thu.length, 0); });
test("chưa bật thì giữ y như cũ: không có thư theo mốc", () => { const m = may(KHO(false), "2026-12-24"); m.c.guiNhacHocVien("sang"); assert.ok(m.thu.length && m.thu.every(t => /^Anh nhắn/.test(t.subject))); });
test("lịch dạy cố định trên máy chủ: thêm người theo lịch, bỏ người nghỉ và người đã có người thay", () => {
  const { c } = may({}, "2026-12-29"), lich = [{ thu: "T3", ca: "toi", coSo: "Bình Phú", gv: "linh@x", ten: "Linh", tu: "2026-12-01", den: "" }], b = { ngay: "2026-12-29", ca: "toi", coSo: "Bình Phú" }, xem = ds => c.nguoiTheoLich(ds, lich, "2026-12-29").filter(x => x.theoLich).length;
  assert.equal(xem([]), 1); assert.equal(xem([{ ...b, gv: "linh@x", cong: 0 }]), 0); assert.equal(xem([{ ...b, gv: "duc@x", thay: "Linh" }]), 0); assert.equal(xem([{ ...b, gv: "duc@x", cong: 1 }]), 1); assert.equal(c.nguoiTheoLich([], lich, "2026-12-30").length, 0);
});
