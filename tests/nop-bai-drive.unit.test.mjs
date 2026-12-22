import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import vm from "node:vm";

const ma = await readFile(new URL("../docs/nop-bai-drive/Code.gs", import.meta.url), "utf8");
const jpg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.alloc(300, 1)]).toString("base64");
function may({ mail = "An@Example.com", hv = { ten: { stringValue: "Nguyễn An" }, coso: { stringValue: "Bình Phú" } }, bai = { ten: { stringValue: "Tĩnh vật" } }, ds = [], admin = false } = {}) {
  const tep = [], cuoc = [], thu = [], pr = { "NK-2026-12-20": "[]" };
  const tl = (c, o) => ({ getResponseCode: () => c, getContentText: () => JSON.stringify(o || {}) });
  const c = vm.createContext({ console: { error() {}, log() {} },
    ContentService: { MimeType: { JSON: 1 }, createTextOutput: t => ({ setMimeType: () => JSON.parse(t) }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => pr[k], setProperty: (k, v) => { pr[k] = v; }, getProperties: () => pr, deleteProperty: k => { delete pr[k]; } }) },
    Session: { getEffectiveUser: () => ({ getEmail: () => "thay@example.com" }) }, MailApp: { sendEmail: t => thu.push(t) },
    Utilities: { DigestAlgorithm: {}, formatDate: (_, __, k) => k === "HH:mm" ? "20:00" : k === "yyyy-MM-dd" ? "2026-12-21" : k === "dd/MM" ? "21/12" : "21-12-2026 20h00", base64Decode: s => [...new Int8Array(Buffer.from(s, "base64"))], newBlob: b => b,
      computeDigest: (_, s) => createHash("sha256").update(s).digest(), base64EncodeWebSafe: b => Buffer.from(b).toString("base64url") },
    UrlFetchApp: { fetch: (u, o) => { cuoc.push(u);
      if (u.includes("accounts:lookup")) return JSON.parse(o.payload).idToken === "that" ? tl(200, { users: [{ email: mail }] }) : tl(400);
      if (u.endsWith("/hocvien?pageSize=300")) return tl(200, { documents: ds.map(([m, f]) => ({ name: "x/hocvien/" + encodeURIComponent(m), fields: f })) });
      if (u.includes("/admins/")) return tl(admin ? 200 : 404, { fields: {} });
      const d = u.includes("/hocvien/") ? hv : bai; return d ? tl(200, { fields: d }) : tl(403); } },
    Drive: { Files: { get: id => tep.find(t => t.id === id), update: (r, id) => { tep.find(t => t.id === id).name = r.name; }, create: (r, b) => { const t = { ...r, blob: b, id: "id" + tep.length, trashed: false }; tep.push(t); return t; },
      list: ({ q }) => { const cha = q.match(/^'(\w+)'/)[1], m = q.match(/key='(\w+)' and value='([^']+)'/); return { files: tep.filter(t => t.parents?.[0] === cha && (!m || t.appProperties?.[m[1]] === m[2])) }; } } } });
  vm.runInContext(ma, c);
  return { gui: o => c.doPost({ postData: { contents: JSON.stringify({ token: "that", hid: "bt1", anh: [jpg], ...o }) } }), tep, cuoc, thu, pr, bao: () => c.guiBaoCaoNgay() };
}
test("ảnh vào đúng thư mục bài và học viên, gửi lại không tạo thư mục trùng", () => {
  const m = may(); const a = m.gui(), b = m.gui({ anh: [jpg, "data:image/jpeg;base64," + jpg] });
  assert.equal(a.ok, true); assert.equal(a.thuMuc, b.thuMuc); assert.equal(b.soAnh, 2);
  assert.deepEqual(m.tep.filter(t => !t.blob).map(t => t.name), ["Bài nộp học viên (web)", "Nguyễn An · nộp 21/12", "Khác · 21/12"]);
  assert.deepEqual(m.tep.filter(t => t.blob).map(t => t.name), ["Nguyễn An - 21-12-2026 20h00 - Tĩnh vật - 1.jpg", "Nguyễn An - 21-12-2026 20h00 - Tĩnh vật - 2.jpg", "Nguyễn An - 21-12-2026 20h00 - Tĩnh vật - 3.jpg"]);
  assert.ok(m.cuoc.some(u => u.endsWith("/hocvien/an%40example.com")));
});
test("từ chối: sai phiên, chưa duyệt, bài không giao, tệp không phải ảnh, quá số lượng", () => {
  const no = (m, o) => { const r = m.gui(o); assert.equal(r.ok, false); assert.equal(m.tep.filter(t => t.blob).length, 0); };
  no(may(), { token: "gia" }); no(may({ hv: null }), {}); no(may({ bai: null }), {});
  no(may({ bai: { choHv: { arrayValue: { values: [{ stringValue: "khac@example.com" }] } } } }), {});
  no(may({ bai: { coSo: { stringValue: "Kim Quan" } } }), {});
  no(may(), { anh: [Buffer.alloc(400, 5).toString("base64")] }); no(may(), { anh: [] }); no(may(), { anh: Array(4).fill(jpg) }); no(may(), { hid: "../x" });
  const m = may(); for (let i = 0; i < 4; i++) assert.equal(m.gui({ anh: [jpg, jpg, jpg] }).ok, true); assert.equal(m.gui().ok, false);
});
test("mail buổi tối đếm đúng số bạn và lượt nộp, xoá nhật ký ngày cũ, không ai nộp vẫn gửi", () => {
  const m = may({ hv: { ten: { stringValue: "An <b>" } } }); m.gui(); m.gui({ hid: "bt2" }); m.bao();
  assert.equal(m.thu[0].to, "thay@example.com"); assert.match(m.thu[0].subject, /21\/12: 1 bạn, 2 lượt/); assert.ok(m.thu[0].htmlBody.includes("An &lt;b&gt;"));
  assert.equal(m.pr["NK-2026-12-20"], undefined);
  const r = may(); r.bao(); assert.match(r.thu[0].htmlBody, /chưa có bạn nào/);
});

test("chia theo môn, đúng khoá mới nộp được; quản lý tạo sẵn thư mục cho mọi học viên", () => {
  const m = may({ hv: { ten: { stringValue: "Bình" }, namSinh: { integerValue: "2010" } }, bai: { ten: { stringValue: "Di sản" }, khoa: { stringValue: "Màu" }, khoaHV: { arrayValue: { values: [{ integerValue: "2010" }] } } } });
  assert.equal(m.gui().ok, true); assert.ok(m.tep.some(t => !t.blob && t.name === "Màu · 21/12"));
  const sai = may({ hv: { ten: { stringValue: "Chi" }, namSinh: { integerValue: "2009" } }, bai: { ten: { stringValue: "Di sản" }, khoaHV: { arrayValue: { values: [{ integerValue: "2010" }] } } } });
  assert.equal(sai.gui().ok, false);
  const hs = [["a@x.com", { ten: { stringValue: "An" } }], ["gv@x.com", { ten: { stringValue: "GV" }, vaiTro: { stringValue: "giaovien" } }]];
  assert.equal(may({ ds: hs }).gui({ viec: "tao-thu-muc" }).ok, false);
  const q = may({ ds: hs, admin: true }), r = q.gui({ viec: "tao-thu-muc" }); q.gui({ viec: "tao-thu-muc" });
  assert.equal(r.ok, true); assert.deepEqual(q.tep.map(t => t.name), ["Bài nộp học viên (web)", "An", "Hình hoạ", "Màu", "Mỹ thuật 2"]);
});
