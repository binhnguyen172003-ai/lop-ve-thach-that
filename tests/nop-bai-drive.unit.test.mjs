import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import vm from "node:vm";

const ma = await readFile(new URL("../docs/nop-bai-drive/Code.gs", import.meta.url), "utf8");
const jpg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.alloc(300, 1)]).toString("base64");
function may({ bang = null, mail = "An@Example.com", hv = { ten: { stringValue: "Nguyễn An" }, coso: { stringValue: "Bình Phú" } }, bai = { ten: { stringValue: "Tĩnh vật" } }, ds = [], admin = false } = {}) {
  const tep = [], cuoc = [], thu = [], pr = { "NK-2026-12-20": "[]" };
  const tl = (c, o) => ({ getResponseCode: () => c, getContentText: () => JSON.stringify(o || {}) });
  const c = vm.createContext({ console: { error() {}, log() {} },
    ContentService: { MimeType: { JSON: 1 }, createTextOutput: t => ({ setMimeType: () => JSON.parse(t) }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => pr[k], setProperty: (k, v) => { pr[k] = v; }, getProperties: () => pr, deleteProperty: k => { delete pr[k]; } }) },
    ScriptApp: { getOAuthToken: () => "chu" }, Session: { getEffectiveUser: () => ({ getEmail: () => "thay@example.com" }) }, MailApp: { sendEmail: t => thu.push(t), getRemainingDailyQuota: () => 100 },
    Utilities: { DigestAlgorithm: {}, formatDate: (_, __, k) => k === "HH:mm" ? "20:00" : k === "yyyy-MM-dd" ? "2026-12-21" : k === "dd/MM" ? "21/12" : "21-12-2026 20h00", base64Decode: s => [...new Int8Array(Buffer.from(s, "base64"))], newBlob: b => b,
      computeDigest: (_, s) => createHash("sha256").update(s).digest(), base64EncodeWebSafe: b => Buffer.from(b).toString("base64url") },
    UrlFetchApp: { fetch: (u, o) => { cuoc.push(u);
      if (u.includes("accounts:lookup")) return JSON.parse(o.payload).idToken === "that" ? tl(200, { users: [{ email: mail }] }) : tl(400);
      if (bang) { const t = Object.keys(bang).find(k => u.endsWith("/" + k + "?pageSize=300")); if (t) return tl(200, { documents: bang[t].map(([m, f]) => ({ name: "x/" + t + "/" + encodeURIComponent(m), fields: f })) }); }
      if (u.endsWith("/hocvien?pageSize=300")) return tl(200, { documents: ds.map(([m, f]) => ({ name: "x/hocvien/" + encodeURIComponent(m), fields: f })) });
      if (u.includes("/admins/")) return tl(admin ? 200 : 404, { fields: {} });
      const d = u.includes("/hocvien/") ? hv : bai; return d ? tl(200, { fields: d }) : tl(403); } },
    Drive: { Files: { get: id => tep.find(t => t.id === id), update: (r, id) => { tep.find(t => t.id === id).name = r.name; }, create: (r, b) => { const t = { ...r, blob: b, id: "id" + tep.length, trashed: false }; tep.push(t); return t; },
      list: ({ q }) => { const cha = q.match(/^'(\w+)'/)[1], m = q.match(/key='(\w+)' and value='([^']+)'/); return { files: tep.filter(t => t.parents?.[0] === cha && (!m || t.appProperties?.[m[1]] === m[2])) }; } } } });
  vm.runInContext(ma, c);
  return { ctx: c, gui: o => c.doPost({ postData: { contents: JSON.stringify({ token: "that", hid: "bt1", anh: [jpg], ...o }) } }), tep, cuoc, thu, pr, bao: () => c.guiBaoCaoNgay() };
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
  assert.equal(m.thu[0].to, "thay@example.com"); assert.match(m.thu[0].subject, /^Bài nộp 21\/12: /); assert.equal((m.thu[0].htmlBody.match(/Nguyễn An|An &lt;b&gt;/g) || []).length, 2); assert.ok(m.thu[0].htmlBody.includes("An &lt;b&gt;"));
  assert.equal(m.pr["NK-2026-12-20"], undefined);
  const r = may(); r.bao(); assert.match(r.thu[0].htmlBody, /Chưa có ảnh nào/);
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

test("mail tối tách theo khoá: ngày thi theo năm (2K9 → 2027, 2K10 → 2028), ai nộp hôm nay, ai còn nợ bài", () => {
  const S = v => ({ stringValue: v }), I = v => ({ integerValue: String(v) }), A = a => ({ arrayValue: { values: a } });
  const homNay = Date.parse("2026-12-21T10:00:00+07:00");
  const m = may({ bang: {
    hocvien: [["a@x.com", { ten: S("An"), namSinh: I(2009) }], ["b@x.com", { ten: S("Bình"), namSinh: I(2010) }], ["c@x.com", { ten: S("Chi"), namSinh: I(2010) }], ["g@x.com", { ten: S("GV"), vaiTro: S("giaovien") }]],
    baitap: [["b1", { ten: S("Tĩnh vật"), han: S("2026-12-21") }], ["b2", { ten: S("Bố cục"), han: S("2026-12-21"), khoaHV: A([I(2010)]) }], ["_de-b1", {}]],
    tiendo: [["a@x.com", { baitap: { mapValue: { fields: { b1: I(homNay) } } } }], ["b@x.com", { baitap: { mapValue: { fields: { b1: I(homNay), b2: I(homNay) } } } }]] } });
  m.bao(); const t = m.thu[0];
  assert.match(t.subject, /21\/12: 2 bạn nộp, 1 bạn còn nợ bài/);
  assert.match(t.htmlBody, /2K9 · thi 23\/05\/2027 · còn 153 ngày/); assert.match(t.htmlBody, /2K10 · thi 23\/05\/2028 · còn 519 ngày/);
  assert.ok(t.htmlBody.indexOf("2K9") < t.htmlBody.indexOf("2K10")); assert.ok(!t.htmlBody.includes("GV"));
  assert.match(t.htmlBody, /<td[^>]*>Chi<\/td><td[^>]*>Tĩnh vật, Bố cục<\/td>/);
});

test("lời nhắn sáng: máy bật thông báo thì đẩy, chưa bật mà có chuyện thì gửi email; vắng chỉ khi điểm danh vắng", () => {
  const S = v => ({ stringValue: v }), I = v => ({ integerValue: String(v) }), M = o => ({ mapValue: { fields: o } });
  const m = may({ bang: {
    hocvien: [["a@x.com", { ten: S("Lê An"), namSinh: I(2010) }], ["b@x.com", { ten: S("Bình"), namSinh: I(2009) }], ["c@x.com", { ten: S("Chi"), namSinh: I(2009) }]],
    baitap: [["b1", { ten: S("Tĩnh vật"), han: S("2026-12-20") }]],
    tiendo: [["a@x.com", { dayTb: M({ token: S("tok-a") }) }], ["c@x.com", { baitap: M({ b1: I(1) }) }]],
    diemdanh: [["b@x.com", { "2026-12-20": S("vang"), "cs:2026-12-20": S("Bình Phú") }], ["c@x.com", { "2026-12-20": S("co") }]],
    nhanxet: [] } });
  const fcm = []; const cu = m.ctx.UrlFetchApp.fetch; m.ctx.UrlFetchApp.fetch = (u, o) => { if (u.includes("fcm.googleapis")) { fcm.push(JSON.parse(o.payload).message); return { getResponseCode: () => 200, getContentText: () => "{}" }; } return cu(u, o); };
  m.ctx.MailApp.getRemainingDailyQuota = () => 50;
  m.ctx.guiNhacHocVien("sang");
  assert.equal(fcm.length, 1); assert.equal(fcm[0].token, "tok-a");
  assert.match(fcm[0].data.body, /^An ơi\. Em còn thiếu bài "Tĩnh vật".*ngày nữa thi/);
  assert.equal(m.thu.length, 1); assert.equal(m.thu[0].to, "b@x.com");
  assert.match(m.thu[0].body, /Hôm qua em vắng/);   // Chi có mặt, đã nộp: không email
  m.ctx.guiNhacHocVien("toi"); assert.equal(fcm.length, 1); assert.equal(m.thu.length, 1);   // có chuyện đã nhắn buổi sáng thì tối không nhắn nữa
  m.ctx.lopNghi = () => true; m.ctx.guiNhacHocVien("sang"); assert.equal(fcm.length + m.thu.length, 2);   // lớp nghỉ: không nhắn
});

test("tự vinh danh: đúng tháng, xếp theo độ chăm, bỏ giáo viên, bạn đã ẩn và bạn ít hoạt động; ghi đúng 5 ô, không lộ Gmail; lỗi không làm hỏng việc khác", () => {
  const luc = Date.parse("2026-12-23T10:00:00+07:00"), cu = Date.parse("2026-12-20T10:00:00+07:00"), m = may(), ghi = [];
  const hvs = [["a@x", { ten: "An" }], ["b@x", { ten: "Bình" }], ["c@x", { ten: "Chi", anVinhDanh: true }], ["d@x", { ten: "Dũng" }], ["g@x", { ten: "GV", vaiTro: "giaovien" }]];
  const bais = [["b1", {}], ["b2", {}]], nop = { baitap: { b1: luc, b2: luc, daxoa: luc } }, hoc = { "2026-12-01_toi": "co", "2026-12-22_toi": "co", "2026-12-23_toi": "muon", "cs:2026-12-22_toi": "Bình Phú", "2026-12-24_toi": "vang" };
  const td = { "a@x": nop, "b@x": { baitap: { b1: luc, b2: cu } }, "c@x": nop, "d@x": { baitap: { b1: luc } }, "g@x": nop }, dd = { "a@x": hoc, "b@x": hoc, "c@x": hoc, "g@x": hoc }, nx = { "a@x": { b1: { diem: "8,5", luc }, b2: { diem: 7, luc } } };
  m.ctx.UrlFetchApp.fetch = (u, o) => { ghi.push([o.method, u.split("/documents/")[1], o.payload && JSON.parse(o.payload).fields]); return { getResponseCode: () => 200, getContentText: () => "{}" }; };
  m.ctx.tuVinhDanh(hvs, bais, td, dd, nx);
  assert.deepEqual(ghi.map(g => g[0] + " " + g[1]), ["patch xephang/tu-2026-12-1", "patch xephang/tu-2026-12-2", "delete xephang/tu-2026-12-3", "delete xephang/tu-2026-12-4", "delete xephang/tu-2026-12-5"]);
  assert.equal(ghi[0][2].hocVien.stringValue, "An"); assert.equal(ghi[0][2].ghiChu.stringValue, "Đi học 2 buổi · nộp 2 bài · 1 bài từ 8 điểm"); assert.equal(ghi[0][2].hang.integerValue, "1");
  assert.equal(ghi[1][2].ghiChu.stringValue, "Đi học 2 buổi · nộp 1 bài"); assert.ok(!JSON.stringify(ghi).includes("@"));
  m.ctx.UrlFetchApp.fetch = () => { throw new Error("mất mạng"); }; assert.equal(m.ctx.tuVinhDanh(hvs, bais, td, dd, nx), null);
});

test("báo cáo sáng: đúng người cần chú ý, vắng, chờ chấm; giáo viên không tính; hỏng dữ liệu vẫn gửi thư báo", () => {
  const S = x => ({ stringValue: x }), M = o => ({ mapValue: { fields: o } }), I = n => ({ integerValue: String(n) }), luc = Date.parse("2026-12-20T20:00:00+07:00");
  const bang = { hocvien: [["a@x", { ten: S("An <i>") }], ["b@x", { ten: S("Bình") }], ["g@x", { ten: S("Cô Giáo"), vaiTro: S("giaovien") }]],
    baitap: [["b1", { ten: S("Khối"), han: S("2026-12-10") }], ["b2", { ten: S("Tượng"), han: S("2026-12-15") }], ["b3", { ten: S("Hôm nay"), han: S("2026-12-21") }]],
    tiendo: [["b@x", { baitap: M({ b1: I(luc), b2: I(luc) }) }]],
    diemdanh: [["a@x", { "2026-12-18_toi": S("vang"), "2026-12-20_toi": S("vang") }], ["b@x", { "2026-12-20_toi": S("co") }]],
    nhanxet: [["b@x", { b1: M({ diem: S("9"), luc: I(luc) }) }]], yeucau: [["y@x", {}]] };
  const m = may({ bang }); m.ctx.guiBaoCaoSang(); const w = m.thu[0];
  assert.equal(w.to, "thay@example.com"); assert.equal(w.subject, "Tình hình lớp sáng 21/12: 1 bạn cần chú ý, 1 bạn chờ chấm bài");
  assert.match(w.htmlBody, /<b>2<\/b> học viên.*<b>1<\/b> bạn đi học, <b>1<\/b> bạn vắng, <b>1<\/b> bạn nộp bài.*<b>1<\/b> yêu cầu/);
  assert.match(w.htmlBody, /An &lt;i&gt;<\/td><td [^>]*>Vắng không phép 2 buổi liền; Nợ 2 bài quá hạn/);
  assert.match(w.htmlBody, /Bài chờ chấm.*Bình<\/td><td [^>]*>Tượng</); assert.doesNotMatch(w.htmlBody, /Cô Giáo|<i>/);
  const h = may(); h.ctx.docBang = () => { throw new Error("403"); }; h.ctx.guiBaoCaoSang(); assert.match(h.thu[0].subject, /chưa đọc được dữ liệu/);
  // Hết lượt đọc: báo dễ hiểu, hẹn gửi lại một lần lúc 15h10; qua giờ đó thì thôi
  const het = gio => { const q = may(), hen = []; q.ctx.docBang = () => { throw new Error("Không đọc được hocvien: 429 {}"); }; q.ctx.Date = class extends Date { static now() { return Date.parse("2026-12-21T" + gio + ":00+07:00"); } };
    Object.assign(q.ctx.ScriptApp, { getProjectTriggers: () => [], newTrigger: ten => ({ timeBased: () => ({ at: d => ({ create: () => hen.push([ten, +d]) }) }) }) }); q.ctx.guiBaoCaoSang(); return [q.thu[0].htmlBody, hen]; };
  const [thu1, hen1] = het("05:10"), [, hen2] = het("15:11");
  assert.match(thu1, /hết lượt đọc miễn phí.*tự gửi lại/); assert.deepEqual(hen1, [["guiLaiBaoCaoSang", Date.parse("2026-12-21T15:10:00+07:00")]]); assert.equal(hen2.length, 0);
});

test("nhắc điểm danh: đúng giờ mới đọc, ca đã điểm danh thì thôi, gửi đúng người, mỗi lần một thư", () => {
  const m = may(), x = m.ctx, s = v => ({ stringValue: v }); let gio = "19:10", ca = [], dd = [], doc = 0;
  x.Utilities.formatDate = (_, __, k) => k === "HH:mm" ? gio : "2026-12-22";             // thứ 3: tối có cả Bình Phú và Kim Quan
  const bang = { hocvien: [["an@x.vn", { coso: s("Bình Phú") }], ["bi@x.vn", { coso: s("Kim Quan") }]], giaovien: [["gv1@x.vn", {}], ["gv2@x.vn", {}]] };
  x.UrlFetchApp.fetch = u => { doc++; const tl = o => ({ getResponseCode: () => o ? 200 : 404, getContentText: () => JSON.stringify(o || {}) });
    if (u.endsWith(":runQuery")) return tl([{ readTime: "x" }, ...ca.map(f => ({ document: { fields: f } }))]);
    const t = u.match(/documents\/(\w+)\?/); return t ? tl({ documents: (t[1] === "diemdanh" ? dd : bang[t[1]]).map(([i, f]) => ({ name: "x/" + encodeURIComponent(i), fields: f })) }) : tl(null); };
  gio = "18:40"; x.nhacDiemDanh(); gio = "23:30"; x.nhacDiemDanh(); assert.equal(doc, 2);   // chỉ một lượt hỏi tờ báo công mỗi lần chạy
  gio = "03:00"; x.nhacDiemDanh(); assert.equal(doc, 2);
  gio = "19:20"; dd = [["an@x.vn", { "2026-12-22_toi": s("co") }]]; x.nhacDiemDanh();
  assert.deepEqual(m.thu.map(t => [t.to, t.bcc, t.subject]), [["gv1@x.vn", "gv2@x.vn", "Chưa điểm danh: ca tối nay, Kim Quan"]]); assert.match(m.thu[0].body, /chưa xếp người dạy/);
  x.nhacDiemDanh(); assert.equal(m.thu.length, 1);                                         // cùng lần: không gửi lại
  gio = "20:50"; ca = [{ ca: s("toi"), coSo: s("Kim Quan"), gv: s("gv2@x.vn") }]; x.nhacDiemDanh();
  assert.deepEqual([m.thu[1].to, m.thu[1].bcc], ["gv2@x.vn", "thay@example.com"]);
  m.pr["DD-2026-12-22"] = "{}"; const nghi = x.lopNghi; x.lopNghi = () => true; x.nhacDiemDanh(); assert.equal(m.thu.length, 2); x.lopNghi = nghi;   // lớp nghỉ
  m.pr["DD-2026-12-22"] = "{}"; ca[0].ddXong = { integerValue: "5" }; x.nhacDiemDanh(); assert.equal(m.thu.length, 2);   // đã bấm Xong điểm danh
});

test("xem lại ảnh: học viên chỉ thấy ảnh của mình, giáo viên thấy của lớp, mã ảnh của bạn khác bị bỏ qua", () => {
  const m = may({ mail: "an@x.com" }), nho = {}; m.ctx.CacheService = { getScriptCache: () => ({ get: k => nho[k], put: (k, v) => { nho[k] = v; } }) };
  m.ctx.ScriptApp = { getOAuthToken: () => "chu" }; m.ctx.Utilities.base64Encode = b => Buffer.from(b).toString("base64");
  let ai = "an@x.com", gv = false; const cu = m.ctx.UrlFetchApp.fetch, tai = [];
  m.ctx.UrlFetchApp.fetch = (u, o) => {
    if (u.includes("accounts:lookup")) return { getResponseCode: () => 200, getContentText: () => JSON.stringify({ users: [{ email: ai }] }) };
    if (/giaovien|admins/.test(u)) return { getResponseCode: () => gv ? 200 : 404, getContentText: () => '{"fields":{}}' };
    if (u.includes("alt=media")) { tai.push(u); return { getResponseCode: () => 200, getBlob: () => ({ getBytes: () => [1, 2, 3] }) }; }
    return cu(u, o); };
  m.gui({ anh: [jpg, jpg] }); ai = "binh@x.com"; m.gui(); 
  // danh sách giả lập: hiểu "in parents" nhiều thư mục
  m.ctx.Drive.Files.list = ({ q }) => { const cha = [...q.matchAll(/'([\w-]+)' in parents/g)].map(x => x[1]), a = q.match(/key='(\w+)' and value='([^']+)'/), tm = q.includes("apps.folder"), an = q.includes("image/jpeg");
    return { files: m.tep.filter(t => cha.includes(t.parents?.[0]) && (!a || t.appProperties?.[a[1]] === a[2]) && (!tm || !t.blob) && (!an || t.blob)).map(t => ({ ...t, createdTime: "2026-12-22T03:00:00Z" })) }; };
  const goi = o => m.ctx.doPost({ postData: { contents: JSON.stringify({ token: "that", ...o }) } });
  const cuaBinh = goi({ viec: "ds-anh" }).ds; assert.equal(cuaBinh.length, 1); assert.deepEqual([cuaBinh[0].bai, cuaBinh[0].mon], ["Tĩnh vật", "Khác"]);
  assert.equal(goi({ viec: "ds-anh", uid: "an@x.com" }).ok, false);
  gv = true; const cuaAn = goi({ viec: "ds-anh", uid: "an@x.com" }).ds; assert.equal(cuaAn.length, 2); assert.equal(goi({ viec: "ds-anh", uid: "an@x.com", hid: "khac" }).ds.length, 0);
  assert.equal(nho["gv-binh@x.com"], "1"); delete nho["gv-binh@x.com"]; gv = false;
  // mã thật dài hơn 10 ký tự; bỏ kiểm tra độ dài bằng cách đổi mã
  m.tep.forEach(t => { const c = t.id; t.id = "ma-dai-du-" + c; m.tep.forEach(x => { if (x.parents?.[0] === c) x.parents[0] = t.id; }); }); m.pr.GOC = "ma-dai-du-" + m.pr.GOC;
  const cuaMinh = m.tep.filter(t => t.blob).at(-1).id, banKhac = m.tep.find(t => t.blob).id;
  assert.deepEqual(Object.keys(goi({ viec: "anh", nho: 1, ids: [cuaMinh, banKhac] }).anh), [cuaMinh]); assert.equal(tai.length, 1);
  assert.equal(goi({ viec: "anh", uid: "an@x.com", ids: [banKhac] }).ok, false);
  // bản đã chữa: học viên không ghi được, giáo viên ghi cạnh ảnh gốc, chữa lại thì ghi đè, không lẫn vào album
  const chua = o => goi({ viec: "luu-chua", uid: "an@x.com", id: banKhac, anh: jpg, ...o }), so = m.tep.length;
  assert.equal(chua({ uid: "binh@x.com", id: cuaMinh }).ok, false); assert.equal(chua().ok, false); assert.equal(m.tep.length, so);
  gv = true; m.ctx.Drive.Files.update = (r, id, b) => { m.tep.find(t => t.id === id).blob = b; };
  assert.equal(chua().ok, true); assert.equal(chua().ok, true); assert.equal(m.tep.length, so + 1); assert.match(m.tep.at(-1).name, /Tĩnh vật - 1 - ĐÃ CHỮA\.jpg$/); assert.equal(m.tep.at(-1).parents[0], m.tep.find(t => t.id === banKhac).parents[0]);
  assert.equal(chua({ id: cuaMinh }).ok, false); assert.equal(goi({ viec: "ds-anh", uid: "an@x.com" }).ds.length, 2);
});

test("bài nộp theo buổi của Giáo trình: không cần có trong mục Bài tập, vào đúng thư mục môn; mã lạ vẫn bị chặn", () => {
  const m = may({ bai: null }), r = m.gui({ hid: "buoi-hhn-mat-lop", ten: "Mắt: chính diện (trên lớp)", mon: "Hình hoạ người · Khối H" });
  assert.equal(r.ok, true); assert.ok(m.tep.some(t => t.name === "Hình hoạ · 21/12")); assert.match(m.tep.find(t => t.blob).name, /Mắt chính diện \(trên lớp\) - 1\.jpg$/);
  assert.equal(may({ bai: null }).gui({ hid: "buoi-hhn-mat-khac" }).ok, false); assert.equal(may({ bai: null, hv: null }).gui({ hid: "buoi-hhn-mat-lop" }).ok, false);
});

test("gửi lại sau khi rớt mạng không lưu trùng ảnh; nhật ký ngày đông không bị đầy", () => {
  const m = may(), lan = "abc123-thu456", so = () => m.tep.filter(t => t.blob).length;
  assert.equal(m.gui({ lan, anh: [jpg, jpg] }).ok, true); const l2 = m.gui({ lan, anh: [jpg, jpg] }); assert.equal(l2.ok, true); assert.ok(l2.thuMuc); assert.equal(so(), 2);
  assert.equal(m.gui({ lan: "lan-khac-789", anh: [jpg] }).ok, true); assert.equal(so(), 3);
  m.tep.splice(m.tep.findIndex(t => t.blob), 1); m.gui({ lan, anh: [jpg, jpg] }); assert.equal(so(), 3);   // lần trước mới lên được 1 ảnh thì chỉ gửi nốt ảnh còn thiếu
  for (let i = 0; i < 300; i++) assert.equal(m.gui({ hid: "bt-" + i }).ok, true);
  const o = Object.entries(m.pr).filter(([k]) => k.startsWith("NK-2026-12-21")); assert.ok(o.length > 3); assert.ok(o.every(([k, v]) => Buffer.byteLength(k + v) < 9000));
  assert.equal(o.reduce((a, [, v]) => a + JSON.parse(v).length, 0), 303);
  m.bao(); assert.equal((m.thu[0].htmlBody.match(/Nguyễn An/g) || []).length, 303);
});

test("thư đặt hoạ cụ: sáng thứ Tư (3 ngày trước) gửi một thư ẩn danh, mỗi đợt một lần, lỡ thì gửi sáng sau, bỏ bạn đã đặt và tạm nghỉ, bạn có chuyện thì ghép vào lời nhắn; tắt hoặc ngày khác thì không gửi; nội dung khớp với web", async () => {
  const { loiNhacHoaCu } = await import("../assets/js/hoa-cu.js");
  const S = v => ({ stringValue: v }), I = v => ({ integerValue: String(v) }), M = o => ({ mapValue: { fields: o } }), A = v => ({ arrayValue: { values: v } });
  const dung = (ngay, nhac = true) => { const m = may({ bang: {
    hocvien: [["a@x.com", { ten: S("An") }], ["b@x.com", { ten: S("Bình") }], ["c@x.com", { ten: S("Chi") }], ["d@x.com", { ten: S("Dũng"), tamNghi: A([M({ tu: S("2026-12-20") })]) }], ["e@x.com", { ten: S("Yến") }]],
    baitap: [["b1", { ten: S("Tĩnh vật"), han: S("2026-12-20") }]],
    tiendo: [["a@x.com", { baitap: M({ b1: I(1) }) }], ["b@x.com", { baitap: M({ b1: I(1) }), hoaCu: M({ "2026-12-26": M({ mon: A([M({ ten: S("Tẩy"), sl: I(1) })]) }) }) }], ["e@x.com", { baitap: M({ b1: I(1) }) }]], diemdanh: [], nhanxet: [] } });
    const f = m.ctx.Utilities.formatDate; m.ctx.Utilities.formatDate = (a, b, k) => k === "yyyy-MM-dd" ? ngay : f(a, b, k); m.ctx.lopNghi = () => false; m.ctx.tuVinhDanh = () => {};
    m.ctx.docWeb = d => d === "giaotrinh/_hoacu" ? { nhac, ngayMua: [6, 1], ds: [{ ten: "Tẩy", gia: 8000, can: ["Cơ bản"] }, { ten: "Combo", gia: 1250000, can: ["Khối H"] }] } : null; return m; };
  const m = dung("2026-12-23"); m.ctx.guiNhacHocVien("sang");
  const hc = m.thu.find(t => t.bcc), rieng = m.thu.find(t => t.to === "c@x.com"); assert.equal(m.thu.length, 2); assert.equal(hc.to, "thay@example.com"); assert.equal(hc.bcc, "a@x.com,e@x.com");
  const w = loiNhacHoaCu(["2026-12-26", "2026-12-28"], [{ ten: "Tẩy", gia: 8000, can: ["Cơ bản"] }, { ten: "Combo", gia: 1250000, can: ["Khối H"] }]); assert.equal(hc.subject, w.tieuDe); assert.equal(hc.body, w.noiDung + "https://binhnguyen172003-ai.github.io/lop-ve-thach-that/#hoa-cu");
  assert.match(rieng.body, /Thứ Bảy 26\/12 lớp mua hoạ cụ, cần gì đặt trên web hoặc nhắn anh trước 21h thứ Sáu 25\/12\./);
  for (const [n, b] of [["2026-12-23", false], ["2026-12-22", true], ["2026-12-26", true], ["2026-12-27", true]]) { const x = dung(n, b); x.ctx.guiNhacHocVien("sang"); assert.ok(!x.thu.some(t => t.bcc), n); }   // cuối tuần: đợt đó đã nhắc từ thứ Tư
  const f = m.ctx.Utilities.formatDate, ngay = n => { m.ctx.Utilities.formatDate = (a, b, k) => k === "yyyy-MM-dd" ? n : f(a, b, k); m.thu.length = 0; m.ctx.guiNhacHocVien("sang"); return m.thu.filter(t => t.bcc).length; };
  assert.deepEqual(["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31"].map(ngay), [0, 0, 0, 0, 0, 1, 0]);   // đã gửi thì thôi, tuần sau lại đúng một thư
  for (const n of ["2026-12-24", "2026-12-25"]) { const x = dung(n); x.ctx.guiNhacHocVien("sang"); assert.equal(x.thu.filter(t => t.bcc).length, 1, n); }   // lỡ thứ Tư thì sáng sau gửi bù
  const th = dung("2026-12-22"), xem = []; th.ctx.console = { log: x => xem.push(x), error: () => {} }; th.ctx.thuThuHoaCu();   // bản thử: chỉ gửi cho mình, không đánh dấu đã nhắc
  assert.equal(th.thu.length, 1); assert.equal(th.thu[0].to, "thay@example.com"); assert.ok(!th.thu[0].bcc); assert.match(th.thu[0].subject, /^\[Thử\] Thứ Bảy 26\/12/); assert.match(xem[0], /sáng 2026-12-23, 3 học viên, đang bật/);
  th.ctx.guiNhacHocVien("sang"); assert.equal(th.thu.filter(t => t.bcc).length, 0);
  const it = dung("2026-12-23"); it.ctx.MailApp.getRemainingDailyQuota = () => 8; it.ctx.guiNhacHocVien("sang"); assert.equal(it.thu.find(t => t.bcc).bcc, "a@x.com");   // sắp hết lượt thư trong ngày thì chỉ gửi trong hạn mức
});

test("thư hoạ cụ chạy 10 tuần, 10 lần: mỗi đợt mỗi bạn nhiều nhất một thư, trước hạn, bỏ ngày lớp nghỉ, hết lượt thì sáng sau gửi nốt, địa chỉ hỏng không kéo cả nhóm", () => {
  const cong = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10), thu = d => new Date(d + "T00:00:00Z").getUTCDay(), nghi = Array.from({ length: 11 }, (_, i) => cong("2027-02-03", i));
  for (let lan = 1; lan <= 10; lan++) {
    let hat = lan * 7919; const xs = () => (hat = (hat * 1103515245 + 12345) % 2147483648) / 2147483648;
    const m = may({ bang: {} }), hv = Array.from({ length: 70 }, (_, i) => [i === 7 ? "hỏng @x.com" : i === 9 ? "chet@x.com" : `h${i}@x.com`, { ten: "Em " + i, ...(i % 11 === 0 ? { tamNghi: [{ tu: "2026-12-30", den: "2027-01-20" }] } : {}) }]);
    const td = Object.fromEntries(hv.map(([k]) => [k, { hoaCu: {} }])), nhan = {}; let nay = "2026-12-21", luot = 100, ngayThu = [6, 1];
    const f = m.ctx.Utilities.formatDate; m.ctx.Utilities.formatDate = (x, y, k) => k === "yyyy-MM-dd" ? nay : f(x, y, k); Object.assign(m.ctx, { lopNghi: d => nghi.includes(d), tuVinhDanh() {}, docBang: t => t === "hocvien" ? hv : t === "tiendo" ? Object.entries(td) : [], docWeb: d => d === "giaotrinh/_hoacu" ? { nhac: true, ngayMua: ngayThu, ds: [] } : d === "giaotrinh/_nghi" ? { ngay: nghi } : null });
    m.ctx.MailApp.getRemainingDailyQuota = () => luot; m.ctx.MailApp.sendEmail = t => { const ai = [t.to, ...(t.bcc ? t.bcc.split(",") : [])]; if (ai.includes("chet@x.com") || ai.some(x => /\s/.test(x))) throw new Error("Invalid email"); assert.ok(ai.length <= 50); luot -= ai.length; assert.ok(luot >= 0, "quá lượt thư");
      const dot = t.subject.match(/(\d+)\/(\d+)/).slice(1).reverse().join("-"); ai.filter(x => x !== "thay@example.com").forEach(x => { (nhan[x] = nhan[x] || []).push([dot, nay, t.body]); }); };
    for (let i = 0; i < 70; i++, nay = cong(nay, 1)) {
      luot = xs() < 0.25 ? 45 : 100; const dot = [1, 2, 3].map(n => cong(nay, n)).find(d => ngayThu.includes(thu(d)) && !nghi.includes(d));
      if (dot) hv.forEach(([k]) => { if (xs() < 0.05) td[k].hoaCu[dot] = xs() < 0.5 ? { mon: [{ ten: "Tẩy", sl: 1 }] } : { mon: [], khong: 1 }; });
      const truoc = Object.fromEntries(Object.entries(nhan).map(([k, v]) => [k, v.length])); m.ctx.guiNhacHocVien("sang"); m.ctx.guiNhacHocVien("toi");
      Object.entries(nhan).forEach(([k, v]) => { assert.ok(v.length - (truoc[k] || 0) <= 1, k + " hai thư một ngày"); if (v.length > (truoc[k] || 0)) { assert.ok(!Object.keys(td[k].hoaCu).includes(dot), k + " đã trả lời vẫn bị nhắc"); assert.ok(!nghi.includes(nay)); const h = hv.find(x => x[0] === k)[1]; assert.ok(!h.tamNghi || nay < "2026-12-30" || nay >= "2027-01-20"); } });
    }
    for (const [k, v] of Object.entries(nhan)) { assert.equal(new Set(v.map(x => x[0])).size, v.length, k + " nhận hai thư một đợt"); assert.ok(v.every(x => !nghi.some(d => x[2].includes(` ${+d.slice(8)}/${+d.slice(5, 7)} `))), "nhắc trúng ngày nghỉ"); }
    assert.ok(!nhan["chet@x.com"] && !nhan["hỏng @x.com"]); const dot1 = hv.filter(([k, h]) => !["chet@x.com", "hỏng @x.com"].includes(k) && !(td[k].hoaCu["2026-12-26"])); assert.ok(dot1.every(([k]) => (nhan[k] || []).some(x => x[0] === "12-26")), "lần " + lan + " sót người đợt đầu");
  }
});
test("báo cáo 22h tối trước ngày mua: có danh sách cần mua, đơn đặt hộ, ghi chú, đơn đợt trước chưa giao; hôm khác thì thôi", () => {
  const S = v => ({ stringValue: v }), I = v => ({ integerValue: String(v) }), M = o => ({ mapValue: { fields: o } }), A = v => ({ arrayValue: { values: v } }), don = (ten, sl, gia, ghi) => M({ mon: A([M({ ten: S(ten), sl: I(sl), gia: I(gia) })]), ghi: S(ghi || "") });
  const chay = (nay, nghi = []) => { const m = may({ bang: { hocvien: [["a@x.com", { ten: S("An <b>") }], ["b@x.com", { ten: S("Bình") }]], tiendo: [["a@x.com", { hoaCu: M({ "2026-12-26": don("Tẩy", 2, 8000, "loại mềm"), "2026-12-28": don("Cọ", 1, 15000) }) }], ["b@x.com", { hoaCu: M({ "2026-12-26": don("Tẩy", 1, 8000) }) }]], baitap: [], diemdanh: [], nhanxet: [] } });
    const f = m.ctx.Utilities.formatDate; m.ctx.Utilities.formatDate = (x, y, k) => k === "yyyy-MM-dd" ? nay : f(x, y, k); m.ctx.tuVinhDanh = () => {}; m.ctx.docWeb = d => d === "giaotrinh/_hoacu" ? { ngayMua: [6, 1] } : d === "giaotrinh/_nghi" ? { ngay: nghi } : d === "kho/_dat" ? { d: { "2026-12-26": { "a@x.com": { giao: 5 } } }, tay: { "2026-12-26": { t1: { ten: "Yến", mon: [{ ten: "Cọ", sl: 1, gia: 15000 }] } } } } : null; m.bao(); return m.thu[0]; };
  const t = chay("2026-12-25"); assert.match(t.subject, /^Thứ Bảy 26\/12 mua hoạ cụ: 3 em đặt\. Bài nộp/); assert.match(t.htmlBody, /3 em đặt, tạm tính 39\.000đ/); assert.match(t.htmlBody, /An &lt;b&gt; ×2, Bình/); assert.match(t.htmlBody, /Yến/); assert.match(t.htmlBody, /loại mềm/); assert.doesNotMatch(t.htmlBody, /chưa đánh dấu giao/);
  const c = chay("2026-12-27"); assert.match(c.subject, /^Sáng thứ Hai 28\/12 mua hoạ cụ: 1 em đặt/); assert.match(c.htmlBody, /Còn 2 đơn thứ Bảy 26\/12 chưa đánh dấu giao/);
  assert.match(chay("2027-01-01").subject, /chưa em nào đặt/); assert.match(chay("2026-12-24").subject, /^Bài nộp/); assert.match(chay("2026-12-25", ["2026-12-26"]).subject, /^Bài nộp/);
});

// Kho dữ liệu giả cho phần chấm công: caday, doica, cấu hình; Sheets ghi vào bộ nhớ
function mayCong(kho, { nay = "2026-12-22", admin = true } = {}) {
  const m = may({ mail: "binhnguyen172003@gmail.com", bang: {} }), x = m.ctx, trang = {}, tl = (c, o) => ({ getResponseCode: () => c, getContentText: () => JSON.stringify(o) }), giai = v => x.giaiTruong({ v }).v, goc = x.UrlFetchApp.fetch; let hoi = 0;
  const ma = v => typeof v === "number" ? { integerValue: String(v) } : Array.isArray(v) ? { arrayValue: { values: v.map(ma) } } : v && typeof v === "object" ? { mapValue: { fields: truong(v) } } : { stringValue: v }, truong = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, ma(v)]));
  const dc = Date.now; x.Utilities.formatDate = (_, __, k) => k === "HH:mm" ? "20:00" : k === "yyyy-MM-dd" ? nay : "22/12"; x.LockService.getScriptLock = () => ({ waitLock() {}, releaseLock() {} });
  x.UrlFetchApp.fetch = (u, o) => {
    if (u.endsWith(":runQuery")) { hoi++; const q = JSON.parse(o.payload).structuredQuery, b = q.from[0].collectionId, loc = q.where.compositeFilter ? q.where.compositeFilter.filters : [q.where];
      return tl(200, Object.entries(kho).filter(([k]) => k.startsWith(b + "/") && k[b.length + 1] !== "_").filter(([, d]) => loc.every(({ fieldFilter: f }) => { const v = d[f.field.fieldPath], c = giai(f.value); return v !== undefined && { EQUAL: v === c, GREATER_THAN: v > c, GREATER_THAN_OR_EQUAL: v >= c, LESS_THAN_OR_EQUAL: v <= c }[f.op]; })).map(([k, d]) => ({ document: { name: "p/" + b + "/" + encodeURIComponent(k.slice(b.length + 1)), fields: truong(d) } }))); }
    const d = u.match(/documents\/([^?]+)/); if (d) { const k = decodeURIComponent(d[1]); if (o.method === "delete") { delete kho[k]; return tl(200, {}); } if (o.method === "patch") { const f = JSON.parse(o.payload).fields; assert.deepEqual(Object.keys(f).sort(), [...u.matchAll(/fieldPaths=(\w+)/g)].map(z => z[1]).sort()); kho[k] = { ...(kho[k] || {}), ...x.giaiTruong(f) }; return tl(200, {}); } if (/pageSize/.test(u)) return tl(200, { documents: Object.entries(kho).filter(([z]) => z.startsWith(k + "/")).map(([z, o2]) => ({ name: "p/" + k + "/" + encodeURIComponent(z.slice(k.length + 1)), fields: truong(o2) })) }); return kho[k] ? tl(200, { fields: truong(kho[k]) }) : tl(404, {}); }
    return goc(u, o); };
  x.Drive.Files.get = id => ({ id, trashed: !trang[id] });
  x.Sheets = { Spreadsheets: { create: r => { trang.t1 = { "Dạy thay": [] }; return { spreadsheetId: "t1" }; }, get: id => ({ sheets: Object.keys(trang[id]).map(title => ({ properties: { title } })) }),
    batchUpdate: (r, id) => ({ replies: r.requests.map((q, i) => { if (q.addSheet) trang[id][q.addSheet.properties.title] = []; return q.addSheet ? { addSheet: { properties: { sheetId: 10 + i } } } : {}; }) }),
    Values: { batchClear: (r, id) => { trang[id]["Dạy thay"] = []; }, batchUpdate: (r, id) => r.data.forEach(d => { const [, t] = d.range.match(/^'(.+)'!/); assert.ok(trang[id][t], t); trang[id][t] = JSON.parse(JSON.stringify(d.values)); }) } } };
  return { m, x, kho, trang: () => trang.t1, soHoi: () => hoi, dc };
}
const LUC = (ngay, gio) => Date.parse(`${ngay}T${gio}:00+07:00`), to = (o, ngay = "2026-12-22", gio = "18:20") => ({ loai: "cong", viec: "co", ngay, caMa: "toi", coSo: "Bình Phú", thay: "", lyDo: "", trangThai: "cho", luc: LUC(ngay, gio), ...o });
test("chấm công: báo đúng ngày đúng lịch thì tự ghi, dạy thay ghi tên, sai ngày sai lịch thừa người trùng giờ thì chờ duyệt", () => {
  const kho = { "doica/1": to({ tu: "linh@x", tuTen: "Kiều Huyền Linh" }), "doica/2": to({ tu: "duc@x", tuTen: "Bùi Anh Đức", thay: "Đỗ Hữu Trường" }, "2026-12-22", "18:30"), "doica/3": to({ tu: "thua@x", tuTen: "Người Ba" }, "2026-12-22", "18:40"), "doica/4": to({ tu: "linh@x", tuTen: "Kiều Huyền Linh", coSo: "Kim Quan" }, "2026-12-22", "18:50"),
    "doica/5": to({ tu: "an@x", tuTen: "An", luc: LUC("2026-12-22", "09:00") }, "2026-12-21"), "doica/6": to({ tu: "an@x", tuTen: "An", caMa: "sang" }), "doica/7": to({ tu: "an@x", tuTen: "An", viec: "khong" }), "doica/8": { ca: "abc", tu: "an@x", trangThai: "cho", lyDo: "xin đổi", luc: 1 }, "doica/9": to({ tu: "muon@x", tuTen: "Muộn", coSo: "Kim Quan", luc: LUC("2026-12-23", "00:40") }) };
  const t = mayCong(kho), kq = t.x.duyetCong(), co = Object.entries(kho).filter(([k]) => k.startsWith("caday/2026")).map(([, d]) => [d.gvTen, d.coSo, d.cong, d.thay, d.nguon]);
  assert.deepEqual(co, [["Kiều Huyền Linh", "Bình Phú", 1, "", "bao"], ["Bùi Anh Đức", "Bình Phú", 1, "Đỗ Hữu Trường", "bao"], ["Muộn", "Kim Quan", 1, "", "bao"]]);
  assert.deepEqual([...kq.cho].map(y => [y.id, y.vi]).sort(), [["3", "Ca đã đủ 2 người"], ["4", "Trùng giờ ở cơ sở kia"], ["5", "Báo khác ngày"], ["6", "Không có trong lịch học"], ["7", "Xin bỏ công"]]); assert.deepEqual([...kq.thang], ["2026-12"]);
  assert.deepEqual(["1", "3", "8"].map(i => kho["doica/" + i]?.trangThai), [undefined, "cho", "cho"]); assert.equal(t.x.duyetCong().thang.length, 0); assert.equal(Object.keys(kho).filter(k => k.startsWith("caday/")).length, 3);
});
test("chấm công: ca đã xếp trước thì ghi vào đúng ca đó, người được dạy thay thành không dạy; ngày lớp nghỉ phải chờ duyệt", () => {
  const xep = { ngay: "2026-12-22", ca: "toi", coSo: "Bình Phú" }, kho = { "caday/a": { ...xep, gv: "linh@x", gvTen: "Linh" }, "caday/b": { ...xep, gv: "duc@x", gvTen: "Đức" }, "doica/1": to({ tu: "linh@x", tuTen: "Linh" }), "doica/2": to({ tu: "an@x", tuTen: "An", thay: "Đức" }, "2026-12-22", "18:25") };
  mayCong(kho).x.duyetCong(); assert.equal(kho["caday/a"].cong, 1); assert.equal(kho["doica/2"].trangThai, "cho");   // hai người đã xếp đủ ô: quản lý xem
  delete kho["caday/a"]; mayCong(kho).x.duyetCong(); assert.equal(kho["caday/b"].cong, 0); assert.equal(kho["caday/b"].thayBoi, "An"); assert.equal(kho["caday/2026-12-22__toi__binh-phu__an@x"].thay, "Đức");
  const nghi = { "giaotrinh/_nghi": { ngay: ["2026-12-22"] }, "doica/1": to({ tu: "linh@x", tuTen: "Linh" }) }; assert.equal(mayCong(nghi).x.duyetCong().cho[0].vi, "Ngày lớp nghỉ");
});
test("chấm công: trang tính xếp đúng cột như file hạch toán, đếm đúng buổi, ghi lại không sinh tab trùng; web gọi phải là quản lý", () => {
  const c = (ngay, ca, coSo, gv, gvTen, them = {}) => ({ ngay, ca, coSo, gv, gvTen, cong: 1, tao: 1, ...them }), kho = { "caday/_bang": { kh: { "duc@x": "DB" } }, "caday/1": c("2026-12-20", "sang", "Bình Phú", "linh@x", "Kiều Huyền Linh"), "caday/2": c("2026-12-20", "sang", "Bình Phú", "duc@x", "Bùi Anh Đức", { tao: 2, thay: "Trường" }), "caday/3": c("2026-12-22", "toi", "Bình Phú", "linh@x", "Kiều Huyền Linh"), "caday/4": c("2026-12-22", "toi", "Kim Quan", "duc@x", "Bùi Anh Đức"), "caday/5": c("2026-12-22", "toi", "Kim Quan", "an@x", "Cấn Hải An", { cong: 0 }), "caday/6": c("2026-11-30", "toi", "Kim Quan", "an@x", "Cấn Hải An") };
  const t = mayCong(kho), r = t.m.gui({ viec: "ghi-cong", thang: "2026-12" }); assert.equal(r.ok, true); assert.match(r.url, /spreadsheets\/d\/t1/); assert.match(kho["caday/_bang"].trang, /t1/); assert.deepEqual(Object.keys(t.trang()).sort(), ["BP 12-2026", "Dạy thay", "KQ 12-2026"]);
  const bp = t.trang()["BP 12-2026"]; assert.equal(bp.length, 33); assert.ok(bp.every(h => h.length === 14)); assert.deepEqual(bp[2].slice(0, 2), ["T3", "01/12"]); assert.deepEqual(bp[21].slice(0, 9), ["CN", "20/12", "HL", "DB", "", "", "", "", "Sáng: Bùi Anh Đức dạy thay Trường"]); assert.deepEqual(bp[23].slice(0, 8), ["T3", "22/12", "", "", "", "", "HL", ""]); assert.deepEqual(bp[2].slice(10), ["Kiều Huyền Linh", "HL", 2, 0]); assert.deepEqual(bp[3].slice(10), ["Bùi Anh Đức", "DB", 1, 1]);
  assert.deepEqual(t.trang()["KQ 12-2026"][23].slice(6, 8), ["DB", ""]); assert.deepEqual(t.trang()["Dạy thay"][1], ["20/12/2026", "Sáng", "Bình Phú", "Bùi Anh Đức", "Trường"]);
  t.m.gui({ viec: "ghi-cong", thang: "2026-11" }); t.m.gui({ viec: "ghi-cong", thang: "2026-12" }); assert.equal(Object.keys(t.trang()).length, 5); assert.equal(t.trang()["KQ 11-2026"][32][0], "");
  assert.equal(t.m.gui({ viec: "ghi-cong", thang: "../x" }).ok, false); assert.equal(t.m.gui({ viec: "ghi-cong", thang: "2026-12", token: "gia" }).ok, false);
  const la = may({ mail: "gv@x.vn", bang: {} }); assert.equal(la.gui({ viec: "ghi-cong", thang: "2026-12" }).ok, false);
});
test("báo cáo 22h có ai dạy, ai dạy thay, ca trống, yêu cầu chờ duyệt; trang tính hỏng vẫn gửi thư", () => {
  const kho = { "doica/1": to({ tu: "linh@x", tuTen: "Linh <b>" }), "doica/2": to({ tu: "an@x", tuTen: "An", thay: "Đức" }, "2026-12-22", "18:25"), "doica/3": to({ tu: "an@x", tuTen: "An", viec: "khong", lyDo: "ghi nhầm" }, "2026-12-20") };
  const t = mayCong(kho); t.x.Sheets = undefined; t.m.bao(); const th = t.m.thu[0]; assert.match(th.subject, /^Chấm công: 1 ca chưa ai vào, 1 yêu cầu chờ duyệt\. Bài nộp/); assert.match(th.htmlBody, /Linh &lt;b&gt;, An/); assert.match(th.htmlBody, /An \(thay Đức\)/); assert.match(th.htmlBody, /Chưa ai chấm công/); assert.match(th.htmlBody, /ghi nhầm/);
  const n = mayCong({ "giaotrinh/_nghi": { ngay: ["2026-12-22"] } }); n.m.bao(); assert.match(n.m.thu[0].subject, /^Bài nộp/);
});

/* ---------- Vào ca, ra ca, KPI ---------- */
const LINH = { gv: "linh@x.vn", ten: "Kiều Huyền Linh" }, DUC = { gv: "duc@x.vn", ten: "Bùi Anh Đức" }, vr = (g, coSo, them = {}, ngay = "2026-12-22") => ({ loai: "ca", ngay, ca: "toi", coSo, ai: g.gv, ten: g.ten, vao: LUC(ngay, "18:10"), luc: 1, ...them }), LICH_ = (g, coSo) => ({ thu: "T3", ca: "toi", coSo, gv: g.gv, ten: g.ten, tu: "2026-12-01", den: "" }), congGV = (g, coSo) => ({ ngay: "2026-12-22", ca: "toi", coSo, gv: g.gv, gvTen: g.ten, cong: 1, thay: "" });
test("thư 22h có giờ vào ra, về sớm, việc chưa xong, ai vệ sinh, người được phân công chưa vào ca; thư sáng nhắc ca quên ra", () => {
  const kho = { "caday/_bang": { lich: [LICH_(DUC, "Kim Quan"), LICH_(LINH, "Bình Phú")] }, "caday/1": congGV(LINH, "Bình Phú"), "kiemtra/1": vr(LINH, "Bình Phú", { ra: LUC("2026-12-22", "20:40"), raThieu: ["Đã quét lớp"], lyDo: "Con <ốm>", vs: "An", vaoThieu: "" }), "kiemtra/2": { ngay: "2026-12-22", coSo: "Bình Phú", ca: "toi", xong: [true], ai: DUC.gv, luc: 2 }, "kiemtra/3": vr(DUC, "Kim Quan", { huy: true }) };
  const t = mayCong(kho); t.m.bao(); const th = t.m.thu[0]; assert.match(th.subject, /^Chấm công: 1 ca chưa ai vào\. Bài nộp/); assert.match(th.htmlBody, /18:10 – 20:40|20:00 – 20:00/); assert.match(th.htmlBody, /Về sớm 20 phút: Con &lt;ốm&gt;\. Chưa xong: Đã quét lớp\. Vệ sinh: An/); assert.match(th.htmlBody, /Theo lịch Bùi Anh Đức, chưa vào ca/);
  const s = mayCong({ "kiemtra/1": vr(LINH, "Bình Phú"), "kiemtra/2": vr(DUC, "Kim Quan", { ra: LUC("2026-12-22", "21:05"), raThieu: [], vs: "Tôi" }) }); const h = s.x.raCaHomQua("2026-12-22"); assert.match(h, /Kiều Huyền Linh/); assert.match(h, /quên ra ca/); assert.doesNotMatch(h, /Bùi Anh Đức/); assert.equal(s.x.raCaHomQua("2026-12-21"), "");
});
test("KPI: nhắc trước hạn 3 ngày và đúng hạn, chỉ người chưa nộp, mỗi ngày một lượt; tắt hoặc miễn nộp thì thôi; bấm tay có giãn cách và chỉ quản lý", () => {
  const goc = () => ({ "giaovien/linh@x.vn": { ten: "Kiều Huyền Linh" }, "giaovien/duc@x.vn": { ten: "Bùi Anh Đức" }, "giaovien/an@x.vn": { ten: "An" }, "giaovien/thay@example.com": { ten: "Bình" }, "doica/k1": { loai: "kpi", thang: "2026-12", tu: "linh@x.vn", trangThai: "cho", luc: 1 }, "doica/k2": { loai: "kpi", thang: "2026-11", tu: "duc@x.vn", trangThai: "dongy", luc: 1 }, "doica/k3": { loai: "kpi", thang: "2026-12", tu: "an@x.vn", trangThai: "tuchoi", luc: 1 } });
  const chay = (nay, kpi) => { const t = mayCong({ ...goc(), ...(kpi ? { "caday/_bang": { kpi } } : {}) }, { nay }); t.x.nhacKPI(); t.x.nhacKPI(); return t.m.thu; };
  const a = chay("2026-12-28"); assert.deepEqual(a.map(w => w.to).sort(), ["an@x.vn", "duc@x.vn"]); const w = a.find(z => z.to === "duc@x.vn"); assert.equal(w.subject, "Nộp báo cáo KPI tháng 12, hạn 31/12"); assert.match(w.body, /^Đức ơi, còn 3 ngày nữa/); assert.match(w.body, /#kpi$/);
  assert.equal(chay("2026-12-31").length, 2); assert.match(chay("2026-12-31")[0].body, /hôm nay là hạn nộp/); for (const n of ["2026-12-27", "2026-12-29", "2026-12-30", "2027-01-01"]) assert.equal(chay(n).length, 0, n);
  assert.equal(chay("2026-12-28", { tat: 1 }).length, 0); assert.deepEqual(chay("2026-12-28", { bo: ["an@x.vn"] }).map(z => z.to), ["duc@x.vn"]); assert.equal(chay("2026-12-25", { han: 28 }).length, 2); assert.equal(chay("2027-02-28").length, 3);
  const t = mayCong(goc(), { nay: "2027-01-02" }), gui = o => t.m.gui({ viec: "nhac-kpi", thang: "2026-12", ...o });
  assert.match(gui({ thang: "2026-13" }).loi, /Tháng/); assert.deepEqual(gui({}), { ok: true, so: 2 }); assert.match(t.m.thu[0].body, /quá hạn từ 31\/12/); assert.match(gui({}).loi, /trong vòng 1 tiếng/); assert.match(gui({ token: "gia" }).loi, /hết hạn/); t.x.nguoiGui = () => "duc@x.vn"; assert.match(gui({}).loi, /Chỉ quản lý/);
  assert.match(t.x.baoCaoKPI("2027-01-02", {}), /1\/3 người đã nộp, hạn 31\/12\. Chưa nộp: /); assert.equal(t.x.baoCaoKPI("2026-12-20", {}), "");
});
test("nhắc điểm danh: chưa ai vào ca thì gửi người được phân công, không gửi cả đội", () => {
  const kho = { "caday/_bang": { lich: [LICH_(LINH, "Bình Phú")] }, "giaovien/linh@x.vn": { ten: "L" }, "giaovien/duc@x.vn": { ten: "Đ" } }, t = mayCong(kho), f = t.x.Utilities.formatDate; t.x.Utilities.formatDate = (a, b, k) => k === "HH:mm" ? "19:20" : f(a, b, k); t.x.nhacDiemDanh();
  const bp = t.m.thu.find(w => /Bình Phú/.test(w.subject)), kq = t.m.thu.find(w => /Kim Quan/.test(w.subject)); assert.deepEqual([bp.to, bp.bcc], ["linh@x.vn", ""]); assert.equal([kq.to, kq.bcc].join().split(",").sort().join(), "duc@x.vn,linh@x.vn");
});
test("tài khoản thử: vào ca vẫn ghi, nhưng không vào trang tính, thư 22h, thư sáng, KPI, nhắc điểm danh, không chiếm chỗ người thật", () => {
  const THU = { gv: "ga@x.vn", ten: "gà" }, kho = { "caday/_bang": { thu: ["ga@x.vn"] }, "caday/1": congGV(DUC, "Bình Phú"), "giaovien/ga@x.vn": { ten: "gà" }, "giaovien/linh@x.vn": { ten: "Linh" }, "doica/1": to({ tu: "ga@x.vn", tuTen: "gà" }), "doica/2": to({ tu: "linh@x.vn", tuTen: "Linh" }, "2026-12-22", "18:30"), "doica/3": to({ tu: "ga@x.vn", tuTen: "gà", viec: "khong", lyDo: "thử" }, "2026-12-20"), "kiemtra/1": vr(THU, "Bình Phú") };
  const t = mayCong(kho); t.m.bao(); assert.equal(kho["caday/2026-12-22__toi__binh-phu__ga@x.vn"].cong, 1); assert.equal(kho["caday/2026-12-22__toi__binh-phu__linh@x.vn"].cong, 1); assert.equal(kho["doica/3"].trangThai, "cho");
  const th = t.m.thu[0]; assert.doesNotMatch(th.subject, /yêu cầu/); assert.doesNotMatch(th.htmlBody, /gà/); assert.match(th.htmlBody, /Bùi Anh Đức, Linh/); assert.doesNotMatch(JSON.stringify(t.trang()), /gà/); assert.equal(t.x.raCaHomQua("2026-12-22"), "");
  assert.deepEqual([...t.x.chuaNopKPI("2026-12", {}).chua].map(x => x[0]), ["linh@x.vn"]);
  const n = mayCong({ "caday/_bang": { thu: ["ga@x.vn"] }, "caday/1": congGV(THU, "Bình Phú"), "giaovien/ga@x.vn": { ten: "gà" }, "giaovien/linh@x.vn": { ten: "L" } }), f = n.x.Utilities.formatDate; n.x.Utilities.formatDate = (a, b, k) => k === "HH:mm" ? "19:20" : f(a, b, k); n.x.nhacDiemDanh(); assert.ok(n.m.thu.length); assert.ok(n.m.thu.every(w => !/ga@/.test(w.to + w.bcc)));
});
