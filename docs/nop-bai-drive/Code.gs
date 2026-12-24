// NHẬN ẢNH BÀI TẬP TỪ WEB LỚP → LƯU VÀO DRIVE CỦA ANH BÌNH
// Chỉ có quyền với file do chính mã này tạo (drive.file), không đọc được file khác trong Drive.
// Người gửi phải là học viên đã được duyệt và đang được giao đúng bài đó.
const DU_AN = "lop-ve-thach-that", KHOA_WEB = "AIzaSyDUsAVac76QHOZ1gqLmcS_C4LLaWCaCZiU";
const TOI_DA_MOI_LAN = 3, TOI_DA_MOI_BAI = 12, TOI_DA_KY_TU = 700000;

function doGet() { return tra({ ok: true, ten: "nop-bai-drive" }); }

// Thư mục trên Drive: Bài nộp học viên (web) / <Tên học viên · nộp dd/MM> / <Môn · dd/MM> / ảnh
const MON = ["Hình hoạ", "Màu", "Mỹ thuật 2"];
const sach = t => String(t || "").replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
const ngayVN = (f) => Utilities.formatDate(new Date(), "Asia/Ho_Chi_Minh", f || "dd/MM");
function monCua(bai) { const k = String(bai.khoa || ""); return MON.find(m => k.indexOf(m) === 0) || (/màu/i.test(k) ? "Màu" : /mỹ thuật 2|mt2/i.test(k) ? "Mỹ thuật 2" : /hình/i.test(k) ? "Hình hoạ" : "Khác"); }
function thuMucHocVien(mail, ten) { return thuMucCon(thuMucGoc(), "hv", mail, sach(ten) || mail); }
function doiTen(id, ten) { try { Drive.Files.update({ name: ten }, id); } catch (e) { console.error(e); } }

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.viec === "tao-thu-muc") return taoThuMucTatCa(String(d.token || ""));
    if (d.viec === "ds-anh") return dsAnh(d);
    if (d.viec === "anh") return layAnh(d);
    if (d.viec === "luu-chua") return luuChua(d);
    if (d.viec === "ghi-cong") return ghiCongTuWeb(d);
    if (d.viec === "nhac-kpi") return nhacKPITuWeb(d);
    const hid = String(d.hid || ""), anh = Array.isArray(d.anh) ? d.anh : [];
    if (!/^[\w-]{1,128}$/.test(hid)) return loi("Không rõ bài tập.");
    if (!anh.length || anh.length > TOI_DA_MOI_LAN) return loi("Mỗi lần gửi từ 1 đến " + TOI_DA_MOI_LAN + " ảnh.");
    const mail = nguoiGui(String(d.token || ""));
    if (!mail) return loi("Phiên đăng nhập hết hạn. Tải lại web rồi gửi lại.");
    const hv = docWeb("hocvien/" + encodeURIComponent(mail), d.token), buoi = /^buoi-[\w-]+-(lop|nha)$/.test(hid),   // bài nộp theo buổi của Giáo trình: không có trong mục Bài tập, tên bài do web gửi kèm
      bai = hv && (buoi ? { ten: sach(d.ten) || "Bài theo buổi", khoa: String(d.mon || "").slice(0, 60) } : docWeb("baitap/" + hid, d.token));
    if (!hv || !bai) return loi("Không tìm thấy bài tập này trong tài khoản của em.");
    const cho = bai.choHv || [], coSo = bai.coSo || "", khoaHV = (bai.khoaHV || []).map(Number).filter(Boolean);
    const namHv = Number(hv.namSinh || String(hv.ngaySinh || "").slice(0, 4)) || 0;
    if ((cho.length && cho.indexOf(mail) < 0) || (coSo && String(hv.coso || "").indexOf(coSo) < 0) || (!cho.length && khoaHV.length && khoaHV.indexOf(namHv) < 0)) return loi("Bài này không giao cho em.");
    const tep = anh.map(giaiAnh);
    if (tep.some(x => !x)) return loi("Có ảnh không đọc được. Chọn ảnh khác nhé.");

    const khoa = LockService.getScriptLock(); khoa.waitLock(25000);
    // lan: mã của một lần nộp do web đặt. Mạng rớt lúc trả lời, em bấm Gửi lại thì mã vẫn cũ: ảnh nào đã lên rồi thì bỏ qua, không lưu trùng.
    const lan = /^[\w-]{8,40}$/.test(String(d.lan || "")) ? String(d.lan) : "";
    let thuMuc, thuMucHv, daCo, daGui = 0;
    const mon = monCua(bai), dauBai = Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, hid)).slice(0, 40);
    try {
      thuMucHv = thuMucHocVien(mail, hv.ten);
      thuMuc = thuMucCon(thuMucHv, "mon", mail + "|" + mon, mon);
      const cu = Drive.Files.list({ q: "'" + thuMuc + "' in parents and trashed=false and appProperties has { key='bai' and value='" + dauBai + "' }", pageSize: 50, fields: "files(id,appProperties)" }).files || [];
      daCo = cu.length; if (lan) daGui = cu.filter(f => (f.appProperties || {}).lan === lan).length;
    } finally { khoa.releaseLock(); }
    const link = "https://drive.google.com/drive/folders/" + thuMucHv, moi = tep.slice(daGui);
    if (!moi.length) return tra({ ok: true, thuMuc: link, soAnh: tep.length });
    if (daCo + moi.length > TOI_DA_MOI_BAI) return loi("Bài này đã đủ " + TOI_DA_MOI_BAI + " ảnh. Nhắn anh chị nếu cần gửi thêm.");
    const luc = ngayVN("dd-MM-yyyy HH'h'mm"), nhan = (sach(hv.ten) || mail) + " - " + luc + " - " + (sach(bai.ten) || "Bài tập");   // tải ảnh về vẫn biết của ai, ngày nào, bài nào
    moi.forEach((b, i) => Drive.Files.create({ name: nhan + " - " + (daCo + i + 1) + ".jpg", parents: [thuMuc], appProperties: lan ? { bai: dauBai, lan: lan } : { bai: dauBai } }, Utilities.newBlob(b, "image/jpeg"), { fields: "id" }));
    // Tên thư mục ghi ngày nộp gần nhất: mở Drive là thấy ngay ai vừa nộp, nộp môn gì
    doiTen(thuMucHv, (sach(hv.ten) || mail) + " · nộp " + ngayVN()); doiTen(thuMuc, mon + " · " + ngayVN());
    ghiNhatKy(hv.ten || mail, mon + ": " + (bai.ten || "Bài tập"), tep.length);
    return tra({ ok: true, thuMuc: link, soAnh: tep.length });
  } catch (err) { console.error(err); return loi("Drive đang bận, em thử lại sau ít phút."); }
}

// Google xác nhận người đăng nhập; không tin email do trình duyệt tự khai.
function nguoiGui(token) {
  if (!token) return "";
  const r = UrlFetchApp.fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + KHOA_WEB, { method: "post", contentType: "application/json", payload: JSON.stringify({ idToken: token }), muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) return "";
  const u = (JSON.parse(r.getContentText()).users || [])[0];
  return u && !u.disabled && u.email ? String(u.email).toLowerCase() : "";
}
/* ---------- Xem lại ảnh bài (chữa bài trên ảnh, album tiến bộ) ----------
   Học viên chỉ xem được ảnh của chính mình; giáo viên, quản lý xem được của mọi học viên. Ảnh không công khai, không lưu thêm bản nào. */
function chuAlbum(d) {   // trả về Gmail của album được phép xem, hoặc "" nếu không có quyền
  const mail = nguoiGui(String(d.token || "")); if (!mail) return "";
  const uid = String(d.uid || mail).toLowerCase(); if (uid === mail) return uid;
  const nho = CacheService.getScriptCache(), k = "gv-" + mail; let gv = mail === "binhnguyen172003@gmail.com" || nho.get(k) === "1";
  if (!gv && (docWeb("giaovien/" + encodeURIComponent(mail), d.token) || docWeb("admins/" + encodeURIComponent(mail), d.token))) { gv = true; nho.put(k, "1", 600); }
  return gv ? uid : "";
}
const maBam = t => Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, t)).slice(0, 40);
const timHv = uid => { const f = (Drive.Files.list({ q: "'" + thuMucGoc() + "' in parents and trashed=false and appProperties has { key='hv' and value='" + maBam(uid) + "' }", pageSize: 1, fields: "files(id)" }).files || [])[0]; return f ? f.id : ""; };
// Danh sách ảnh, mới nhất trước: chỉ mã, ngày, tên bài, môn (không kèm ảnh nên rất nhẹ)
function dsAnh(d) {
  const uid = chuAlbum(d); if (!uid) return loi("Em không xem được album này.");
  const hv = timHv(uid); if (!hv) return tra({ ok: true, ds: [] });
  const mon = {}; (Drive.Files.list({ q: "'" + hv + "' in parents and trashed=false and mimeType='application/vnd.google-apps.folder'", pageSize: 20, fields: "files(id,name)" }).files || []).forEach(f => { mon[f.id] = f.name.replace(/ · .*$/, ""); });
  if (!Object.keys(mon).length) return tra({ ok: true, ds: [] });
  const loc = d.hid && /^[\w-]{1,128}$/.test(d.hid) ? " and appProperties has { key='bai' and value='" + maBam(d.hid) + "' }" : "";
  const fs = Drive.Files.list({ q: "(" + Object.keys(mon).map(i => "'" + i + "' in parents").join(" or ") + ") and trashed=false and mimeType='image/jpeg'" + loc, orderBy: "createdTime desc", pageSize: 200, fields: "files(id,name,createdTime,parents,appProperties)" }).files || [];
  return tra({ ok: true, ds: fs.filter(f => !(f.appProperties && f.appProperties.chua)).map(f => ({ id: f.id, t: Date.parse(f.createdTime), mon: mon[f.parents[0]] || "", bai: (f.name.match(/ - \d\d-\d\d-\d{4} \d\dh\d\d - (.*) - \d+\.jpg$/) || [])[1] || "Bài vẽ" })) });
}
// Giáo viên chữa xong: lưu bản đã khoanh vào cạnh ảnh gốc trong thư mục của em. Chữa lại thì ghi đè bản chữa cũ, ảnh gốc giữ nguyên.
function luuChua(d) {
  const uid = chuAlbum(d), ai = nguoiGui(String(d.token || "")); if (!uid || (uid === ai && ai !== "binhnguyen172003@gmail.com")) return loi("Chỉ giáo viên lưu được bài chữa.");
  const id = String(d.id || ""), anh = giaiAnh(d.anh), hv = timHv(uid); if (!/^[\w-]{10,80}$/.test(id) || !anh || !hv) return loi("Không lưu được bản chữa.");
  const f = Drive.Files.get(id, { fields: "id,name,parents,trashed" }), m = (f.parents || [])[0];
  if (f.trashed || !m || (Drive.Files.get(m, { fields: "id,parents" }).parents || [])[0] !== hv) return loi("Ảnh này không thuộc thư mục của em.");
  const blob = Utilities.newBlob(anh, "image/jpeg"), khoa = LockService.getScriptLock(); khoa.waitLock(20000);
  try {
    const cu = (Drive.Files.list({ q: "'" + m + "' in parents and trashed=false and appProperties has { key='chua' and value='" + id + "' }", pageSize: 1, fields: "files(id)" }).files || [])[0];
    if (cu) Drive.Files.update({}, cu.id, blob); else Drive.Files.create({ name: f.name.replace(/\.jpg$/i, "") + " - ĐÃ CHỮA.jpg", parents: [m], appProperties: { chua: id } }, blob, { fields: "id" });
  } finally { khoa.releaseLock(); }
  return tra({ ok: true });
}
// Lấy ảnh theo mã: nho = ảnh thu nhỏ (tối đa 6 ảnh một lượt), không thì ảnh gốc (1 ảnh)
function layAnh(d) {
  const uid = chuAlbum(d); if (!uid) return loi("Em không xem được ảnh này.");
  const hv = timHv(uid), ids = (Array.isArray(d.ids) ? d.ids : []).filter(i => /^[\w-]{10,80}$/.test(i)).slice(0, d.nho ? 6 : 1), anh = {}, cha = {}; if (!hv || !ids.length) return loi("Không tìm thấy ảnh.");
  const dau = { headers: { Authorization: "Bearer " + ScriptApp.getOAuthToken() }, muteHttpExceptions: true };
  ids.forEach(id => {
    try {
      const f = Drive.Files.get(id, { fields: "id,parents,thumbnailLink,trashed" }), m = (f.parents || [])[0]; if (f.trashed || !m) return;
      if (cha[m] === undefined) cha[m] = (Drive.Files.get(m, { fields: "id,parents" }).parents || [])[0];
      if (cha[m] !== hv) return;                                    // ảnh không thuộc thư mục của em này
      let r = d.nho && f.thumbnailLink ? UrlFetchApp.fetch(f.thumbnailLink.replace(/=s\d+$/, "=s360"), dau) : null;
      if (!r || r.getResponseCode() !== 200) r = UrlFetchApp.fetch("https://www.googleapis.com/drive/v3/files/" + id + "?alt=media", dau);
      if (r.getResponseCode() === 200) anh[id] = Utilities.base64Encode(r.getBlob().getBytes());
    } catch (e) { console.error(e); }
  });
  return tra({ ok: true, anh });
}
// Đọc dữ liệu web bằng chính quyền của học viên, nên luật bảo mật của web vẫn áp dụng.
function docWeb(duong, token) {
  const r = UrlFetchApp.fetch("https://firestore.googleapis.com/v1/projects/" + DU_AN + "/databases/(default)/documents/" + duong, { headers: { Authorization: "Bearer " + token }, muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) return null;
  const f = JSON.parse(r.getContentText()).fields || {}, o = {};
  return giaiTruong(f);
}
function giaiTruong(f) {
  const v1 = v => v.stringValue !== undefined ? v.stringValue : v.integerValue !== undefined ? Number(v.integerValue) : v.doubleValue !== undefined ? v.doubleValue
    : v.arrayValue ? (v.arrayValue.values || []).map(v1) : v.mapValue ? giaiTruong(v.mapValue.fields) : v.booleanValue;
  const o = {}; Object.keys(f || {}).forEach(k => { o[k] = v1(f[k]); }); return o;
}
// Quản lý bấm trên web: tạo sẵn thư mục cho mọi học viên (mỗi bạn 3 thư mục môn). Chạy lại không tạo trùng.
function taoThuMucTatCa(token) {
  const mail = nguoiGui(token); if (!mail) return loi("Phiên đăng nhập hết hạn.");
  if (mail !== "binhnguyen172003@gmail.com" && !docWeb("admins/" + encodeURIComponent(mail), token)) return loi("Chỉ quản lý được tạo thư mục.");
  let trang = "", ds = [];
  do {
    const r = UrlFetchApp.fetch("https://firestore.googleapis.com/v1/projects/" + DU_AN + "/databases/(default)/documents/hocvien?pageSize=300" + (trang ? "&pageToken=" + trang : ""), { headers: { Authorization: "Bearer " + token }, muteHttpExceptions: true });
    if (r.getResponseCode() !== 200) return loi("Không đọc được danh sách học viên.");
    const j = JSON.parse(r.getContentText()); (j.documents || []).forEach(x => ds.push([decodeURIComponent(x.name.split("/").pop()), giaiTruong(x.fields)])); trang = j.nextPageToken || "";
  } while (trang);
  const khoa = LockService.getScriptLock(); khoa.waitLock(25000);
  try {
    ds.filter(([, h]) => !h.vaiTro || h.vaiTro === "hocvien").forEach(([m, h]) => {
      const id = thuMucHocVien(m, h.ten); MON.forEach(mon => thuMucCon(id, "mon", m + "|" + mon, mon));
    });
  } finally { khoa.releaseLock(); }
  return tra({ ok: true, soHocVien: ds.length, thuMuc: "https://drive.google.com/drive/folders/" + thuMucGoc() });
}
function giaiAnh(x) {
  const s = String(x || "").replace(/^data:image\/jpeg;base64,/, "");
  if (!s || s.length > TOI_DA_KY_TU || !/^[A-Za-z0-9+/=]+$/.test(s)) return null;
  const b = Utilities.base64Decode(s);
  return b.length > 100 && (b[0] & 255) === 0xff && (b[1] & 255) === 0xd8 ? b : null;   // đúng là ảnh JPEG
}
function thuMucGoc() {
  const p = PropertiesService.getScriptProperties(), id = p.getProperty("GOC");
  if (id) try { if (!Drive.Files.get(id, { fields: "id,trashed" }).trashed) return id; } catch (e) {}
  const moi = Drive.Files.create({ name: "Bài nộp học viên (web)", mimeType: "application/vnd.google-apps.folder" }, null, { fields: "id" }).id;
  p.setProperty("GOC", moi); return moi;
}
function thuMucCon(cha, loai, ma, ten) {
  const dau = Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, ma)).slice(0, 40);
  const co = Drive.Files.list({ q: "'" + cha + "' in parents and trashed=false and appProperties has { key='" + loai + "' and value='" + dau + "' }", pageSize: 1, fields: "files(id)" }).files || [];
  if (co.length) return co[0].id;
  const o = { name: String(ten).slice(0, 120), mimeType: "application/vnd.google-apps.folder", parents: [cha], appProperties: {} }; o.appProperties[loai] = dau;
  return Drive.Files.create(o, null, { fields: "id" }).id;
}
function tra(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function loi(t) { return tra({ ok: false, loi: t }); }

/* ---------- Mail tổng kết mỗi tối: ai nộp bài qua web hôm nay ---------- */
const GIO_BAO_CAO = 22;
const homNayVN = () => Utilities.formatDate(new Date(), "Asia/Ho_Chi_Minh", "yyyy-MM-dd");
// Ghi hỏng thì thôi, không được làm hỏng việc nộp bài của học viên.
// Google chỉ cho mỗi ô nhớ 9 KB, nên một ngày chia thành nhiều ô: NK-<ngày>, NK-<ngày>.1, NK-<ngày>.2…
function oNhatKy(p, nay) { const t = p.getProperties(), dau = "NK-" + nay; return Object.keys(t).filter(k => k === dau || k.indexOf(dau + ".") === 0).sort((a, b) => (Number(a.slice(dau.length + 1)) || 0) - (Number(b.slice(dau.length + 1)) || 0)).map(k => [k, t[k]]); }
function docNhatKy(p, nay) { return oNhatKy(p, nay).reduce((a, o) => a.concat(JSON.parse(o[1] || "[]")), []); }
function ghiNhatKy(ten, bai, soAnh) {
  const khoa = LockService.getScriptLock();
  try {
    khoa.waitLock(10000);
    const p = PropertiesService.getScriptProperties(), dau = "NK-" + homNayVN(), o = oNhatKy(p, homNayVN()), cuoi = o[o.length - 1];
    const day = !!cuoi && cuoi[1].length > 2800, k = !cuoi ? dau : day ? dau + "." + o.length : cuoi[0], ds = cuoi && !day ? JSON.parse(cuoi[1]) : [];
    ds.push([Utilities.formatDate(new Date(), "Asia/Ho_Chi_Minh", "HH:mm"), String(ten).slice(0, 40), String(bai).slice(0, 40), soAnh]);
    p.setProperty(k, JSON.stringify(ds));
  } catch (e) { console.error(e); } finally { khoa.releaseLock(); }
}
// Ngày thi chung mọi trường; năm thi theo khoá: 2K9 thi 2027, 2K10 thi 2028, 2K11 thi 2029 (năm sinh + 18).
const NGAY_THI = "05-23", KHOA_CHINH = [2009, 2010, 2011];
// Đọc cả bảng của web bằng quyền chủ dự án (anh Bình), chỉ dùng cho mail buổi tối.
function docBang(ten) {
  let trang = "", ds = [];
  do {
    const r = UrlFetchApp.fetch("https://firestore.googleapis.com/v1/projects/" + DU_AN + "/databases/(default)/documents/" + ten + "?pageSize=300" + (trang ? "&pageToken=" + trang : ""), { headers: { Authorization: "Bearer " + ScriptApp.getOAuthToken() }, muteHttpExceptions: true });
    if (r.getResponseCode() !== 200) throw new Error("Không đọc được " + ten + ": " + r.getResponseCode() + " " + r.getContentText().slice(0, 300));
    const j = JSON.parse(r.getContentText()); (j.documents || []).forEach(x => ds.push([decodeURIComponent(x.name.split("/").pop()), giaiTruong(x.fields)])); trang = j.nextPageToken || "";
  } while (trang);
  return ds;
}
// Học viên tạm nghỉ (hocvien.tamNghi = [{tu, den, lyDo}], den = ngày học lại, trống là chưa hẹn): không nhắc, không tính vắng hay nợ bài. Giống assets/js/tam-nghi.js.
const tamNghiNgay = (h, ngay) => (Array.isArray(h.tamNghi) ? h.tamNghi : []).filter(n => n && n.tu && ngay && n.tu <= ngay && (!n.den || ngay < n.den))[0] || null;
// Bài hết hạn trước ngày em được duyệt vào lớp thì không tính là nợ (giống tinhChoEm trên web)
const truocVaoLop = (h, han) => !!h.duyetLuc && han < new Date(Number(h.duyetLuc) + 7 * 36e5).toISOString().slice(0, 10);
// Gom theo khoá: còn bao nhiêu ngày thi, ai nộp hôm nay, ai còn nợ bài đã tới hạn
function tongHopKhoa(hvs, bais, tds, nay) {
  const homNay = Date.parse(nay + "T00:00:00+07:00"), tien = {}; tds.forEach(([m, t]) => { tien[m] = t.baitap || {}; });
  const namCua = h => Number(h.namSinh || String(h.ngaySinh || "").slice(0, 4)) || 0;
  const giao = (b, m, h) => (!(b.choHv || []).length || b.choHv.indexOf(m) >= 0) && (!(b.khoaHV || []).length || b.khoaHV.map(Number).indexOf(namCua(h)) >= 0) && (!b.coSo || String(h.coso || "").indexOf(b.coSo) >= 0);
  const nhom = {};
  hvs.filter(([, h]) => (!h.vaiTro || h.vaiTro === "hocvien") && !tamNghiNgay(h, nay)).forEach(([m, h]) => {
    const nam = namCua(h), k = KHOA_CHINH.indexOf(nam) >= 0 ? nam : 0, g = nhom[k] || (nhom[k] = { nop: [], no: [], soHv: 0 }); g.soHv++;
    const ten = h.ten || m, td = tien[m] || {}, coBai = bais.filter(([, b]) => giao(b, m, h));
    const nopNay = coBai.filter(([id]) => Number(td[id]) >= homNay).map(([, b]) => b.ten || "Bài tập");
    const no = coBai.filter(([id, b]) => !td[id] && b.han && !tamNghiNgay(h, b.han) && !truocVaoLop(h, b.han) && b.han <= nay && b.han >= Utilities.formatDate(new Date(homNay - 30 * 864e5), "Asia/Ho_Chi_Minh", "yyyy-MM-dd")).map(([, b]) => b.ten || "Bài tập");
    if (nopNay.length) g.nop.push([ten, nopNay.join(", ")]);
    if (no.length) g.no.push([ten, no.join(", ")]);
  });
  return Object.keys(nhom).map(Number).sort((x, y) => (x || 9999) - (y || 9999)).map(k => {
    const ngayThi = k ? (k + 18) + "-" + NGAY_THI : "", con = k ? Math.round((Date.parse(ngayThi + "T00:00:00+07:00") - homNay) / 864e5) : null;
    return { khoa: k ? "2K" + (k - 2000) : "Chưa có năm sinh", ngayThi, con, ...nhom[k] };
  });
}
const anChu = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]), KIEU_O = 'style="padding:6px 10px;border-bottom:1px solid #ddd;text-align:left;vertical-align:top"';
const bangMail = (dau, hang) => '<table style="border-collapse:collapse;font-family:sans-serif;font-size:14px"><tr>' + dau.map(t => "<th " + KIEU_O + ">" + t + "</th>").join("") + "</tr>" + hang.map(d => "<tr>" + d.map(x => "<td " + KIEU_O + ">" + anChu(x) + "</td>").join("") + "</tr>").join("") + "</table>";
function guiBaoCaoNgay() {
  const p = PropertiesService.getScriptProperties(), nay = homNayVN(), ds = docNhatKy(p, nay);
  const ngay = nay.split("-").reverse().slice(0, 2).join("/");
  const an = anChu, bang = bangMail;
  let khoa = null, loiDoc = "", hvHC = [], tdHC = [];
  try {
    const hvs = docBang("hocvien"), bais = docBang("baitap").filter(([id]) => !/^_de-/.test(id)), tds = docBang("tiendo"), bang = ds => { const o = {}; ds.forEach(([m, f]) => { o[m] = f; }); return o; };
    khoa = tongHopKhoa(hvs, bais, tds, nay); hvHC = hvs; tdHC = tds;
    try { tuVinhDanh(hvs, bais, bang(tds), bang(docBang("diemdanh")), bang(docBang("nhanxet"))); } catch (e) { console.error(e); }
  } catch (e) { console.error(e); loiDoc = String(e.message || e); }
  let html = "", tieuDe;
  const mua = muaHoaCuMai(nay, hvHC, tdHC), cong = baoCaoCong(nay);
  if (khoa) {
    const soNop = khoa.reduce((a, g) => a + g.nop.length, 0), soNo = khoa.reduce((a, g) => a + g.no.length, 0);
    tieuDe = "Bài nộp " + ngay + ": " + soNop + " bạn nộp, " + soNo + " bạn còn nợ bài";
    html = khoa.map(g => '<h3 style="font-family:sans-serif;margin:22px 0 6px">' + an(g.khoa) + (g.ngayThi ? " · thi " + g.ngayThi.split("-").reverse().join("/") + " · còn " + g.con + " ngày" : "") + '</h3><p style="font-family:sans-serif;margin:0 0 8px;color:#555">' + g.soHv + " học viên · " + g.nop.length + " bạn nộp hôm nay · " + g.no.length + " bạn còn nợ bài đã tới hạn</p>"
      + (g.nop.length ? "<p style=\"font-family:sans-serif;margin:8px 0 4px\"><b>Nộp hôm nay</b></p>" + bang(["Học viên", "Bài"], g.nop) : "")
      + (g.no.length ? "<p style=\"font-family:sans-serif;margin:8px 0 4px\"><b>Chưa nộp (đã tới hạn, trong 30 ngày)</b></p>" + bang(["Học viên", "Bài còn thiếu"], g.no) : "")).join("");
  } else {
    tieuDe = "Bài nộp " + ngay + ": " + ds.map(d => d[1]).filter((t, i, a) => a.indexOf(t) === i).length + " bạn, " + ds.length + " lượt qua Drive";
    html = '<p style="font-family:sans-serif;color:#b00">Chưa đọc được danh sách học viên trên web (' + an(loiDoc) + "), nên chưa tách theo khoá.</p>";
  }
  html += '<h3 style="font-family:sans-serif;margin:22px 0 6px">Ảnh gửi lên Drive hôm nay</h3>' + (ds.length ? bang(["Giờ", "Học viên", "Bài", "Số ảnh"], ds) : '<p style="font-family:sans-serif">Chưa có ảnh nào.</p>');
  MailApp.sendEmail({ to: Session.getEffectiveUser().getEmail(), subject: (mua ? mua.tieuDe + ". " : "") + (cong && cong.tieuDe ? cong.tieuDe + ". " : "") + tieuDe, htmlBody: (mua ? mua.html : "") + (cong ? cong.html : "") + html });
  Object.keys(p.getProperties()).filter(k => /^NK-/.test(k) && k < "NK-" + nay).forEach(k => p.deleteProperty(k));
}
// Chạy một lần để bật mail mỗi tối. Chạy lại không tạo trùng.
function batBaoCaoNgay() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === "guiBaoCaoNgay").forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("guiBaoCaoNgay").timeBased().everyDays(1).atHour(GIO_BAO_CAO).inTimezone("Asia/Ho_Chi_Minh").create();
}

/* ---------- Báo cáo mỗi sáng gửi anh Bình: tình hình học viên ---------- */
const GIO_BAO_CAO_SANG = 5;   // Google gửi trong khoảng 5h–6h
// Tính thuần từ dữ liệu, không gửi gì (có bài thử).
function tinhHinhSang(hvs, bais, td, dd, nx, nay) {
  const homNay = Date.parse(nay + "T00:00:00+07:00"), ngay = n => new Date(homNay - n * 864e5 + 7 * 36e5).toISOString().slice(0, 10), qua = ngay(1), truoc30 = ngay(30);
  const namCua = h => Number(h.namSinh || String(h.ngaySinh || "").slice(0, 4)) || 0;
  const giao = (b, m, h) => (!(b.choHv || []).length || b.choHv.indexOf(m) >= 0) && (!(b.khoaHV || []).length || b.khoaHV.map(Number).indexOf(namCua(h)) >= 0) && (!b.coSo || String(h.coso || "").indexOf(b.coSo) >= 0);
  const r = { soHv: 0, diHoc: [], vang: [], nop: [], choCham: [], chuY: [], tamNghi: [], hocLai: [] };
  hvs.filter(([, h]) => (!h.vaiTro || h.vaiTro === "hocvien") && h.nghiHoc !== true).forEach(([m, h]) => {
    const tam = tamNghiNgay(h, nay); if (tam) { r.tamNghi.push((h.ten || m) + (tam.den ? " (học lại " + tam.den.split("-").reverse().slice(0, 2).join("/") + ")" : " (chưa hẹn ngày)")); const b = (td[m] || {}).baitap || {}, n = nx[m] || {}, cho = bais.filter(([id]) => Number(b[id]) >= homNay - 30 * 864e5 && !n[id]).map(([, x]) => x.ten || "Bài tập"); if (cho.length) r.choCham.push([h.ten || m, cho.join(", ")]); return; }   // bài đã nộp trước khi nghỉ vẫn phải chấm
    if ((Array.isArray(h.tamNghi) ? h.tamNghi : []).some(x => x && x.den === nay)) r.hocLai.push(h.ten || m);
    const ten = h.ten || m, d = dd[m] || {}, nop = (td[m] || {}).baitap || {}, n = nx[m] || {}, lyDo = []; let nang = 0; r.soHv++;
    const buoi = Object.keys(d).filter(k => /^\d{4}-\d\d-\d\d/.test(k) && k.slice(0, 10) < nay && (["vang", "phep"].indexOf(d[k]) < 0 || !tamNghiNgay(h, k.slice(0, 10)))).sort(), oQua = buoi.filter(k => k.slice(0, 10) === qua).map(k => d[k]);
    if (oQua.some(x => ["co", "muon", "bu"].indexOf(x) >= 0)) r.diHoc.push(ten);
    else if (oQua.indexOf("vang") >= 0) r.vang.push([ten, "Không phép"]); else if (oQua.indexOf("phep") >= 0) r.vang.push([ten, "Có phép"]);
    let lien = 0; for (let i = buoi.length - 1; i >= 0; i--) { if ((Array.isArray(h.tamNghi) ? h.tamNghi : []).some(x => x && x.tu > buoi[i].slice(0, 10) && x.tu <= nay)) break; if (d[buoi[i]] === "vang") lien++; else if (d[buoi[i]] !== "phep") break; }
    if (lien >= 2) { lyDo.push("Vắng không phép " + lien + " buổi liền"); nang += lien * 2; }
    const cua = bais.filter(([, b]) => giao(b, m, h));
    const nopQua = cua.filter(([id]) => Number(nop[id]) >= homNay - 864e5 && Number(nop[id]) < homNay).map(([, b]) => b.ten || "Bài tập"); if (nopQua.length) r.nop.push([ten, nopQua.join(", ")]);
    const cho = cua.filter(([id]) => Number(nop[id]) >= homNay - 30 * 864e5 && !n[id]).map(([, b]) => b.ten || "Bài tập"); if (cho.length) r.choCham.push([ten, cho.join(", ")]);
    const no = cua.filter(([id, b]) => !nop[id] && b.han && !tamNghiNgay(h, b.han) && !truocVaoLop(h, b.han) && b.han < nay && b.han >= truoc30).length;
    if (no >= 2) { lyDo.push("Nợ " + no + " bài quá hạn"); nang += no; }
    const diem = Object.keys(n).map(k => n[k]).filter(x => x && typeof x === "object").map(x => [parseFloat(String(x.diem === undefined ? "" : x.diem).replace(",", ".")), x.luc || 0]).filter(([v]) => v >= 0 && v <= 10).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const tb = diem.length >= 2 ? diem.reduce((a, [v]) => a + v, 0) / diem.length : null;
    if (tb !== null && tb < DIEM_DAT) { lyDo.push("Điểm gần đây khoảng " + String(Math.round(tb * 10) / 10).replace(".", ",")); nang += 2; }
    if (lyDo.length) r.chuY.push([ten, lyDo.join("; "), nang]);
  });
  r.chuY.sort((a, b) => b[2] - a[2] || a[0].localeCompare(b[0])); r.chuY = r.chuY.map(x => x.slice(0, 2));
  return r;
}
function guiBaoCaoSang() {
  const nay = homNayVN(), dm = nay.split("-").reverse().slice(0, 2).join("/"), P = (t, mau) => '<p style="font-family:sans-serif;font-size:14px;margin:4px 0;color:' + (mau || "#222") + '">' + t + "</p>", H = t => '<h3 style="font-family:sans-serif;margin:22px 0 6px">' + anChu(t) + "</h3>";
  let tieuDe, html;
  try {
    const bang = t => { const o = {}; docBang(t).forEach(([m, f]) => { o[m] = f; }); return o; };
    const r = tinhHinhSang(docBang("hocvien"), docBang("baitap").filter(([id]) => !/^_de-/.test(id)), bang("tiendo"), bang("diemdanh"), bang("nhanxet"), nay), don = docBang("yeucau").length, coDD = r.diHoc.length + r.vang.length;
    tieuDe = "Tình hình lớp sáng " + dm + ": " + r.chuY.length + " bạn cần chú ý, " + r.choCham.length + " bạn chờ chấm bài";
    html = P("<b>" + r.soHv + "</b> học viên. Hôm qua: " + (coDD ? "<b>" + r.diHoc.length + "</b> bạn đi học, <b>" + r.vang.length + "</b> bạn vắng" : "chưa có điểm danh") + ", <b>" + r.nop.length + "</b> bạn nộp bài." + (don ? " Đang có <b>" + don + "</b> yêu cầu chờ duyệt." : ""))
      + (r.hocLai.length ? P("Hôm nay hết tạm nghỉ, đi học lại: <b>" + anChu(r.hocLai.join(", ")) + "</b>") : "") + (r.tamNghi.length ? P("Đang tạm nghỉ " + r.tamNghi.length + " bạn: " + anChu(r.tamNghi.join(", "))) : "")
      + H("Cần chú ý") + (r.chuY.length ? bangMail(["Học viên", "Lý do"], r.chuY) : P("Không có bạn nào."))
      + (r.vang.length ? H("Vắng hôm qua") + bangMail(["Học viên", "Loại"], r.vang) : "")
      + (r.choCham.length ? H("Bài chờ chấm (30 ngày gần đây)") + bangMail(["Học viên", "Bài"], r.choCham) : "")
      + (r.nop.length ? H("Nộp bài hôm qua") + bangMail(["Học viên", "Bài"], r.nop) : "")
      + raCaHomQua(congHC(nay, -1)) + P('<a href="' + WEB + '#tong-quan">Mở web lớp</a>') + P("Cần chú ý: vắng không phép từ 2 buổi liền, nợ từ 2 bài quá hạn, hoặc điểm gần đây dưới " + String(DIEM_DAT).replace(".", ",") + ".", "#777");
  } catch (e) { console.error(e); tieuDe = "Tình hình lớp sáng " + dm + ": chưa đọc được dữ liệu";
    html = /: 429 /.test(e.message) ? P("Web đã dùng hết lượt đọc miễn phí của Google hôm nay nên chưa lấy được danh sách học viên." + (henGuiLai(nay) ? " Google mở lượt mới lúc 15h, báo cáo sẽ tự gửi lại ngay sau đó." : ""), "#b00") : P(anChu(e.message || e), "#b00"); }
  MailApp.sendEmail({ to: Session.getEffectiveUser().getEmail(), subject: tieuDe, htmlBody: html });
}
// Hết lượt đọc trong ngày: hẹn gửi lại đúng một lần, sau 15h (0h giờ Thái Bình Dương Google tính lượt mới).
const boLich = ten => ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === ten).forEach(t => ScriptApp.deleteTrigger(t));
function henGuiLai(nay) {
  const luc = Date.parse(nay + "T15:10:00+07:00"); if (Date.now() >= luc) return false;
  boLich("guiLaiBaoCaoSang"); ScriptApp.newTrigger("guiLaiBaoCaoSang").timeBased().at(new Date(luc)).create(); return true;
}
function guiLaiBaoCaoSang() { boLich("guiLaiBaoCaoSang"); guiBaoCaoSang(); }
// Chạy một lần để bật báo cáo sáng (gửi luôn một thư để xem thử). Chạy lại không tạo trùng.
function batBaoCaoSang() {
  boLich("guiBaoCaoSang");
  ScriptApp.newTrigger("guiBaoCaoSang").timeBased().everyDays(1).atHour(GIO_BAO_CAO_SANG).inTimezone("Asia/Ho_Chi_Minh").create();
  guiBaoCaoSang();
}

/* ---------- Tự vinh danh học viên tiêu biểu trong tháng (lên trang chủ web) ----------
   Chạy cùng nhắc 6h, 20h và báo cáo 22h. Điểm chăm như XP trên web: đi học 10, nộp bài 15, bài từ 8 điểm +10.
   Cần từ 2 hoạt động trong tháng (buổi học + bài nộp) mới được xét. Ghi vào 5 ô cố định xephang/tu-<tháng>-1..5 nên không bị trùng, tháng mới tự tính lại.
   Chỉ ghi họ tên và số liệu chung, không ghi Gmail. Bạn nào quản lý chọn "Ẩn" (hocvien.anVinhDanh) thì bỏ qua. */
const SO_VINH_DANH = 5, VINH_DANH_TU = "2026-12-22", TOI_THIEU = 2;   // chỉ tính hoạt động từ ngày này trở đi (anh Bình chốt 22/12/2026)
function chonTieuBieu(hvs, bais, td, dd, nx, thang) {
  const dung = ngay => ngay.slice(0, 7) === thang && ngay >= VINH_DANH_TU, trongThang = t => Number(t) > 0 && dung(new Date(Number(t) + 7 * 36e5).toISOString().slice(0, 10)), baiCo = {}; bais.forEach(([id]) => { baiCo[id] = 1; });
  return hvs.filter(([, h]) => (!h.vaiTro || h.vaiTro === "hocvien") && h.ten && h.anVinhDanh !== true).map(([m, h]) => {
    const d = dd[m] || {}, nop = (td[m] || {}).baitap || {}, n = nx[m] || {};
    const buoi = Object.keys(d).filter(k => /^\d{4}-\d\d-\d\d_/.test(k) && dung(k.slice(0, 10)) && ["co", "muon", "bu"].indexOf(d[k]) >= 0).length;
    const bai = Object.keys(nop).filter(k => baiCo[k] && trongThang(nop[k])).length;
    const gioi = Object.keys(n).filter(k => n[k] && typeof n[k] === "object" && trongThang(n[k].luc) && parseFloat(String(n[k].diem === undefined ? "" : n[k].diem).replace(",", ".")) >= 8).length;
    return { ten: String(h.ten).trim().slice(0, 80), buoi, bai, gioi, diem: buoi * 10 + bai * 15 + gioi * 10 };
  }).filter(x => x.buoi + x.bai >= TOI_THIEU).sort((a, b) => b.diem - a.diem || b.gioi - a.gioi || a.ten.localeCompare(b.ten)).slice(0, SO_VINH_DANH);
}
function goiWeb(duong, method, o) {
  const f = {}; Object.keys(o || {}).forEach(k => { f[k] = typeof o[k] === "number" ? { integerValue: String(o[k]) } : { stringValue: o[k] }; });
  const r = UrlFetchApp.fetch("https://firestore.googleapis.com/v1/projects/" + DU_AN + "/databases/(default)/documents/" + duong, Object.assign({ method, headers: { Authorization: "Bearer " + ScriptApp.getOAuthToken() }, muteHttpExceptions: true }, o ? { contentType: "application/json", payload: JSON.stringify({ fields: f }) } : {}));
  if (r.getResponseCode() !== 200) throw new Error(method + " " + duong + ": " + r.getResponseCode() + " " + r.getContentText().slice(0, 200));
}
// Lỗi ở đây không được làm hỏng lời nhắc hay báo cáo.
function tuVinhDanh(hvs, bais, td, dd, nx) {
  try {
    const thang = homNayVN().slice(0, 7), ds = chonTieuBieu(hvs, bais, td, dd, nx, thang), luc = Date.now();
    for (let i = 0; i < SO_VINH_DANH; i++) {
      const x = ds[i], o = "xephang/tu-" + thang + "-" + (i + 1); if (!x) { goiWeb(o, "delete"); continue; }
      const d = { hocVien: x.ten, loai: "vinhdanh", luc, nguoi: "Tự động", ghiChu: [x.buoi && "Đi học " + x.buoi + " buổi", x.bai && "nộp " + x.bai + " bài", x.gioi && x.gioi + " bài từ 8 điểm"].filter(Boolean).join(" · ").replace(/^n/, "N") };
      if (i < 3) d.hang = i + 1; goiWeb(o, "patch", d);
    }
    console.log("Vinh danh " + thang + ": " + ds.length + " bạn"); return ds;
  } catch (e) { console.error("Vinh danh hỏng: " + e); return null; }
}
// Chạy tay một lần để cập nhật vinh danh ngay.
function capNhatVinhDanh() {
  const bang = t => { const o = {}; docBang(t).forEach(([m, f]) => { o[m] = f; }); return o; };
  return tuVinhDanh(docBang("hocvien"), docBang("baitap").filter(([id]) => !/^_de-/.test(id)), bang("tiendo"), bang("diemdanh"), bang("nhanxet"));
}

/* ---------- Lời nhắn sáng sớm (6h) và buổi tối (20h) cho từng học viên ----------
   Máy đã bật thông báo trên web (tiendo/<gmail>.dayTb.token) → gửi thông báo đẩy.
   Chưa bật → chỉ buổi sáng, chỉ bạn đang có chuyện (vắng, nợ bài, điểm thấp) mới nhận email; Gmail giới hạn ~100 thư/ngày. */
const DIEM_DAT = 7.5, GIO_SANG = 6, GIO_TOI = 20, WEB = "https://binhnguyen172003-ai.github.io/lop-ve-thach-that/";
const THU_VN = ["Chủ nhật", "thứ 2", "thứ 3", "thứ 4", "thứ 5", "thứ 6", "thứ 7"];
// Cùng nội dung với assets/js/loi-nhan.js trên web
function loiNhanAnh(o) {
  const noBai = o.noBai || [], thap = o.diemTB !== null && o.diemTB !== undefined && o.diemTB < DIEM_DAT;
  if (o.buoi !== "toi" && !o.vang && !noBai.length && !thap) return null;
  const goi = String(o.ten || "").trim().split(/\s+/).pop() || "em";
  const cau = [], so = x => String(x).replace(".", ",");
  if (o.vang) { const lech = Math.round((Date.parse(o.hom) - Date.parse(o.vang)) / 864e5);
    cau.push((lech === 0 ? "Hôm nay" : lech === 1 ? "Hôm qua" : THU_VN[new Date(o.vang + "T12:00:00+07:00").getUTCDay()].replace("thứ", "Thứ") + " vừa rồi") + " em vắng, có việc gì thì nhắn anh."); }
  if (noBai.length === 1) cau.push('Em còn thiếu bài "' + noBai[0] + '", làm xong nộp cho anh.');
  else if (noBai.length > 1) cau.push("Em còn thiếu " + noBai.length + " bài: " + noBai.slice(0, 3).join(", ") + (noBai.length > 3 ? "…" : "") + ". Làm xong bài nào nộp bài đó.");
  else if (o.buoi === "toi") cau.push("Tối nay làm bài rồi nộp cho anh nhé.");
  if (thap) cau.push("Mấy bài gần đây em được khoảng " + so(Math.round(o.diemTB * 10) / 10) + " điểm, cần lên " + so(DIEM_DAT) + ". Đi học đều để anh chữa thêm.");
  if (o.conNgay > 0) cau.push("Còn " + o.conNgay + " ngày nữa thi.");
  if (o.vang || noBai.length || thap) cau.push("Chỗ nào chưa hiểu thì hỏi anh.");
  return goi + " ơi. " + cau.join(" ");
}
/* ---------- Nhắc đặt hoạ cụ (Gmail, mỗi tuần một thư) ----------
   Lớp không bán sẵn: học viên đặt trên web trước 21h hôm trước ngày mua. Bật tắt và ngày mua ở web: Vận hành → Hoạ cụ (giaotrinh/_hoacu).
   Gửi 6h sáng, 3 ngày trước ngày mua đầu tiên của tuần; lỡ hôm đó (lớp nghỉ, bật muộn) thì gửi sáng kế tiếp. Mỗi đợt một thư, nhớ ở ô HC-NHAC. Bạn đã đặt thì thôi; bạn sáng đó có lời nhắn riêng thì ghép vào lời nhắn, không gửi hai thư. */
const THU_HC = ["Chủ nhật", "thứ Hai", "thứ Ba", "thứ Tư", "thứ Năm", "thứ Sáu", "thứ Bảy"];
const congHC = (iso, n) => new Date(Date.parse(iso) + n * 864e5).toISOString().slice(0, 10), thuHC = iso => new Date(iso + "T00:00:00Z").getUTCDay();
const ngayHC = iso => Number(iso.slice(8)) + "/" + Number(iso.slice(5, 7)), hoaHC = t => t[0].toUpperCase() + t.slice(1);
const tenNgayHC = iso => (thuHC(iso) === 1 ? "sáng " : "") + THU_HC[thuHC(iso)] + " " + ngayHC(iso);
const tenHanHC = dot => "21h " + THU_HC[thuHC(congHC(dot, -1))] + " " + ngayHC(congHC(dot, -1));
// Trong 3 ngày tới có ngày mua đầu tiên của tuần thì trả về các ngày mua đợt đó, không thì []. Trúng ngày lớp nghỉ thì bỏ ngày đó
function dotHoaCu(nay, ngayMua, nghi) {
  const mua = d => (ngayMua || []).map(Number).indexOf(thuHC(d)) >= 0 && (nghi || []).indexOf(d) < 0, d0 = [1, 2, 3].map(n => congHC(nay, n)).filter(mua)[0];
  return !d0 || mua(congHC(d0, -1)) || mua(congHC(d0, -2)) ? [] : [d0].concat([1, 2].map(i => congHC(d0, i)).filter(mua));
}
// Cùng nội dung với assets/js/hoa-cu.js trên web. Chưa điền thông tin chuyển khoản thì không nhắc chuyển khoản
function loiNhacHoaCu(dot, ds, coCK) {
  const ngay = dot.map(tenNgayHC).join(" và "), dung = (ds || []).filter(m => (m.can || []).length);
  return { tieuDe: hoaHC(tenNgayHC(dot[0])) + " lớp mua hoạ cụ",
    noiDung: "Chào các em.\n\n" + hoaHC(ngay) + " lớp đi mua hoạ cụ. Em nào cần thì đặt trên web hoặc nhắn anh trước " + tenHanHC(dot[0]) + (coCK ? " và chuyển khoản" : "") + ". Lớp không bán sẵn, đặt muộn thì chờ đợt sau.\n"
      + (dung.length ? "\nMón hay dùng (giá tham khảo):\n" + dung.map(m => "- " + m.ten + ": " + tienVN(m.gia)).join("\n") + "\n" : "") + "\nXem đủ danh sách và đặt tại: " };
}
const tienVN = n => String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+$)/g, ".") + "đ";
// Danh sách hoạ cụ đang dùng: bản gốc trên web (data/noi-dung.js) + phần quản lý sửa, cùng cách gộp với gopDS trong assets/js/hoa-cu.js. Không tải được bản gốc thì dùng bản đã lưu
function dsHoaCu(c) {
  let moi = [];
  try { const s = UrlFetchApp.fetch(WEB + "data/noi-dung.js?t=" + Date.now(), { muteHttpExceptions: true }).getContentText(), d = s.slice(s.indexOf("HOA_CU")).split("/*")[0], mau = /\{\s*ma:\s*("[^"]*"),\s*ten:\s*("[^"]*"),\s*loai:\s*("[^"]*"),\s*gia:\s*([\de]+),\s*can:\s*(\[[^\]]*\])\s*\}/g, tim = []; let x1;   // đọc được cả bản web đã nén
    while ((x1 = mau.exec(d))) tim.push(x1);
    moi = tim.map(x => ({ ma: JSON.parse(x[1]), ten: JSON.parse(x[2]), loai: JSON.parse(x[3]), gia: Number(x[4]), can: JSON.parse(x[5]) })); } catch (e) { console.error(e); }
  if (moi.length < 5) return c.ds || [];
  if (!(c.goc || []).length || !c.ds) return moi;
  const khac = (a, b) => ["ten", "loai", "gia"].some(k => a[k] !== b[k]), goc = {}, sua = {}, co = {}; c.goc.forEach(m => { goc[m.ma] = m; }); c.ds.forEach(m => { sua[m.ma] = m; }); moi.forEach(m => { co[m.ma] = 1; });
  return moi.filter(m => sua[m.ma] || !goc[m.ma] || khac(goc[m.ma], m)).map(m => sua[m.ma] && goc[m.ma] && !khac(goc[m.ma], m) ? sua[m.ma] : m).concat(c.ds.filter(m => !co[m.ma] && !goc[m.ma]));
}
function hoaCuHomNay(nay, buoi) {   // null khi chưa bật, chưa tới ngày nhắc hoặc đợt này đã nhắc; buổi tối: chỉ có khi sáng nay vừa nhắc
  try { const c = docWeb("giaotrinh/_hoacu", ScriptApp.getOAuthToken()) || {}, dot = c.nhac ? dotHoaCu(nay, c.ngayMua, cacNgayNghi()) : []; if (!dot.length) return null;
    const da = (PropertiesService.getScriptProperties().getProperty("HC-NHAC") || "").split("|");
    const cu = da[0] === dot[0], con = cu && da[2] ? da[2].split(",") : null;   // con: hôm trước hết lượt thư, sáng nay gửi nốt cho các bạn này
    return (buoi === "sang" ? !cu || con : cu && da[1] === nay) ? { dot, ds: buoi === "sang" ? dsHoaCu(c) : [], ck: !!c.tinCK, con: buoi === "sang" ? con : null, tu: cu ? da[1] : nay } : null; }
  catch (e) { console.error(e); return null; }
}
const daDatHC = (t, dot) => dot.some(d => { const x = (t.hoaCu || {})[d] || {}; return (x.mon || []).length > 0 || !!x.khong; });   // đã đặt, hoặc đã báo đợt này không cần
const MAIL_DUNG = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/;
function guiThuHoaCu(hc, ds, conThu) {   // trả về các bạn chưa gửi được vì hết lượt thư trong ngày
  const l = loiNhacHoaCu(hc.dot, hc.ds, hc.ck), minh = Session.getEffectiveUser().getEmail(); let gui = 0;
  while (ds.length && conThu > 1) { const nhom = ds.splice(0, Math.min(45, conThu - 1)); conThu -= nhom.length + 1; gui += nhom.length;   // Gmail nhận tối đa 50 người một thư
    const gui1 = o => MailApp.sendEmail(Object.assign({ subject: l.tieuDe, body: l.noiDung + WEB + "#hoa-cu", name: "Lớp vẽ Thạch Thất" }, o));
    try { gui1({ to: minh, bcc: nhom.join(",") }); }
    catch (e) { console.error(e); nhom.forEach(m => { try { gui1({ to: m }); } catch (e2) { gui--; console.error("hoạ cụ: không gửi được " + m); } }); } }   // một địa chỉ hỏng không làm cả nhóm mất thư
  console.log("hoạ cụ: gửi " + gui + ", hết lượt " + ds.length); return ds;
}
// Chạy tay trong trình soạn thảo: gửi bản thử CHỈ cho mình, không gửi học viên, không tính là đã nhắc. Xem số người sẽ nhận ở nhật ký
function thuThuHoaCu() {
  const c = docWeb("giaotrinh/_hoacu", ScriptApp.getOAuthToken()) || {}, mai = congHC(homNayVN(), 1), nghi = cacNgayNghi(), ngay = [0, 1, 2, 3, 4, 5, 6].map(i => congHC(mai, i)).filter(d => dotHoaCu(d, c.ngayMua, nghi).length)[0];
  if (!ngay) { console.log("chưa có ngày mua nào"); return; }
  const dot = dotHoaCu(ngay, c.ngayMua, nghi), l = loiNhacHoaCu(dot, dsHoaCu(c), !!c.tinCK), td = {}; docBang("tiendo").forEach(([m, f]) => { td[m] = f; });
  const nhan = docBang("hocvien").filter(([m, h]) => MAIL_DUNG.test(m) && (!h.vaiTro || h.vaiTro === "hocvien") && !tamNghiNgay(h, ngay) && !daDatHC(td[m] || {}, dot)).length;
  MailApp.sendEmail({ to: Session.getEffectiveUser().getEmail(), subject: "[Thử] " + l.tieuDe, body: l.noiDung + WEB + "#hoa-cu", name: "Lớp vẽ Thạch Thất" });
  console.log("đã gửi thử cho mình. Thư thật: sáng " + ngay + ", " + nhan + " học viên, đang " + (c.nhac ? "bật" : "tắt") + ", còn " + MailApp.getRemainingDailyQuota() + " lượt thư hôm nay");
}
// Tối trước ngày mua (đã hết hạn đặt lúc 21h): danh sách cần mua, ghép đầu thư báo cáo 22h. Mai không mua thì null
function muaHoaCuMai(nay, hvs, tds) {
  try {
    const c = docWeb("giaotrinh/_hoacu", ScriptApp.getOAuthToken()), mai = congHC(nay, 1); if (!c || (c.ngayMua || []).map(Number).indexOf(thuHC(mai)) < 0 || cacNgayNghi().indexOf(mai) >= 0) return null;
    const kho = docWeb("kho/_dat", ScriptApp.getOAuthToken()) || {}, ten = {}; hvs.forEach(([m, h]) => { ten[m] = h.ten || m; });
    const cua = d => tds.map(([m, t]) => [ten[m] || m, (t.hoaCu || {})[d], (((kho.d || {})[d] || {})[m] || {}).giao]).concat(Object.keys((kho.tay || {})[d] || {}).map(id => [kho.tay[d][id].ten || "", kho.tay[d][id], (((kho.d || {})[d] || {})["ho:" + id] || {}).giao])).filter(x => x[1] && (x[1].mon || []).length);
    const don = cua(mai), gop = {}, P = t => '<p style="font-family:sans-serif;margin:4px 0 8px">' + anChu(t) + "</p>"; let tong = 0;
    don.forEach(([ai, x]) => x.mon.forEach(m => { const g = gop[m.ten] = gop[m.ten] || { sl: 0, ai: [] }, sl = Number(m.sl) || 0; g.sl += sl; g.ai.push(ai + (sl > 1 ? " ×" + sl : "")); tong += sl * (Number(m.gia) || 0); }));
    const ghi = don.filter(([, x]) => x.ghi).map(([ai, x]) => [ai, x.ghi]), sot = [1, 2].map(n => congHC(mai, -n)).map(d => [d, cua(d).filter(x => !x[2]).length]).filter(x => x[1])[0];
    return { tieuDe: hoaHC(tenNgayHC(mai)) + " mua hoạ cụ: " + (don.length ? don.length + " em đặt" : "chưa em nào đặt"),
      html: '<h3 style="font-family:sans-serif;margin:0 0 6px">Mai mua hoạ cụ</h3>' + (don.length ? P(don.length + " em đặt, tạm tính " + tienVN(tong) + ".") + bangMail(["Món", "Số lượng", "Của"], Object.keys(gop).sort((a, b) => a.localeCompare(b, "vi")).map(t => [t, gop[t].sl, gop[t].ai.join(", ")])) + (ghi.length ? P("Các em ghi thêm:") + bangMail(["Học viên", "Ghi chú"], ghi) : "") : P("Chưa em nào đặt trên web."))
        + (sot ? P("Còn " + sot[1] + " đơn " + tenNgayHC(sot[0]) + " chưa đánh dấu giao. Hôm đó chưa đi mua thì mở web, tích ô Gộp để mua luôn một lần.") : "") + '<p style="font-family:sans-serif;margin:4px 0 18px"><a href="' + WEB + '#hoa-cu">Mở đơn hoạ cụ</a></p>' };
  } catch (e) { console.error(e); return null; }
}
/* ---------- Nhắc bạn chậm bài qua Gmail ----------
   Bật tắt trên web: Bài tập → Kiểm tra bài → Cần nhắc (giaotrinh/_nhacbai: { bat, tu }). Gửi 6h sáng ở mốc 3, 7, 14, 21, 28 ngày chưa nộp bài, mỗi mốc một thư, nhớ ở ô NB-NHAC.
   Khi bật: bạn chưa bật thông báo trên điện thoại không còn nhận cùng một thư nợ bài mỗi sáng nữa, chỉ nhận khi có chuyện mới (hôm qua vắng, hôm qua có bài tới hạn) hoặc tới mốc.
   tinhCham, thuCham: cùng nội dung với assets/js/nhac-cham.js trên web. */
const MOC_CHAM = [3, 7, 14, 21, 28], lechNB = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
function tinhCham(o) {
  const co = o.nop.concat(o.ve).filter(d => d && d <= o.hom).sort().pop() || "", cuoi = [co, o.tu, o.vao].concat(o.hocLai).filter(d => d && d <= o.hom).sort().pop() || ""; if (!cuoi) return null;
  const n = lechNB(cuoi, o.hom), tinh = n - o.ngayNghi.filter(d => d > cuoi && d <= o.hom).length;
  return { cuoi, n: co ? lechNB(co, o.hom) : 0, moc: MOC_CHAM.filter(m => m <= tinh).pop() || 0 };
}
function thuCham(o) {
  const goi = String(o.ten || "").trim().split(/\s+/).pop() || "em", n = o.n || 0, buoi = o.buoi, noBai = o.noBai || [], conNgay = o.conNgay || 0;
  const nha = ((buoi && buoi.nha) || []).filter(Boolean).slice(0, 4), bai = buoi ? buoi.mon + ", " + buoi.nhan.toLowerCase() + ": " + buoi.ten + (nha.length ? "\n" + nha.map(x => "- " + x).join("\n") : "") : "Bài đang học dở trong mục Giáo trình.";
  const no = noBai.length ? "\n\nEm còn thiếu " + noBai.length + " bài đã giao: " + noBai.slice(0, 4).join(", ") + (noBai.length > 4 ? "…" : "") + "." : "", thi = conNgay > 0 && conNgay <= 200 ? "\n\nCòn " + conNgay + " ngày nữa thi." : "";
  const dau = o.diHoc ? "Em vẫn đi học nhưng " + (n ? n + " ngày rồi chưa nộp bài về nhà lên web." : "chưa nộp bài về nhà nào lên web.") : n ? n + " ngày rồi anh chưa thấy bài mới của em trên web." : "Anh chưa thấy em nộp bài nào trên web.";
  if (o.moc >= 14) return { tieuDe: goi + " ơi, em đang vướng gì không?",
    noiDung: goi + " ơi.\n\n" + dau + " Em bận học ở trường, thấy bài khó hay thiếu hoạ cụ thì trả lời thư này hoặc nhắn anh, anh xếp lại bài cho vừa sức.\n\nMuốn học tiếp thì hôm nay làm trước một bài:\n" + bai + "\n\nNộp xong anh xem rồi chỉ bài tiếp theo. Bài nào em đã nộp ở lớp thì chụp lại gửi lên web giúp anh." };
  if (o.moc >= 7) return { tieuDe: goi + " ơi, em đang chậm bài 1 tuần",
    noiDung: goi + " ơi.\n\n" + dau + " Chưa đủ bài về nhà thì chưa lên chuyên đề mới được, để càng lâu càng chậm hơn các bạn." + no
      + "\n\nTuần này em làm theo thứ tự:\n1. Hôm nay làm một bài trước, xong nộp luôn.\n2. Từ mai mỗi ngày làm một bài còn thiếu.\n3. Bài nào khó thì mang tới lớp, anh chữa cho.\n\nBài làm hôm nay:\n" + bai + thi };
  return { tieuDe: goi + " ơi, hôm nay làm bài nhé",
    noiDung: goi + " ơi.\n\n" + dau + " Hôm nay em làm bài này cho kịp tiến độ:\n" + bai + no + "\n\nXong thì chụp ảnh nộp lên web. Chưa xong hẳn cũng nộp, anh xem rồi chỉ tiếp. Bài nào em đã nộp ở lớp thì chụp lại gửi lên web giúp anh." + thi };
}
// Các buổi của từng môn: { mã môn: [{ id, nhan, ten, nha }] }, bỏ buổi tự chọn. Hình hoạ cơ bản lấy từ data/buoi.json trên web, môn khác từ giáo trình quản lý đã nạp
const MON_NB = { hhcb: "Hình hoạ cơ bản", hhn: "Hình hoạ người", tuong: "Hình hoạ tượng", mau: "Màu & bố cục màu", mt2: "Mỹ thuật 2" };
function dsBuoiNB() {
  const o = {};
  try { const j = JSON.parse((docWeb("giaotrinh/_lotrinh", ScriptApp.getOAuthToken()) || {}).json || "{}").mon || {};
    Object.keys(MON_NB).forEach(ma => { let so = 0; const ds = []; ((j[ma] || {}).phan || []).forEach(p => { if (!p.tuChon) (p.buoi || []).forEach(b => ds.push({ id: b.id, nhan: "Buổi " + (++so), ten: b.ten, nha: b.nha || [] })); }); if (ds.length) o[ma] = ds; }); } catch (e) { console.error(e); }
  try { const r = UrlFetchApp.fetch(WEB + "data/buoi.json?t=" + Date.now(), { muteHttpExceptions: true }), ds = r.getResponseCode() === 200 ? JSON.parse(r.getContentText()) : []; if (ds.length) o.hhcb = ds; } catch (e) { console.error(e); }
  return o;
}
function khoaNB(h) {   // giống khoaCuaHv trên web
  const co = Array.isArray(h.khoaHoc) ? h.khoaHoc : [], ct = String(h.chuongTrinh || h.lop || ""), ma = Object.keys(MON_NB), theo = ma.filter(k => co.indexOf(MON_NB[k]) >= 0); if (theo.length) return theo;
  return /khối h/i.test(ct) ? ["hhcb", "hhn", "mau"] : /khối v/i.test(ct) ? ["hhcb", "tuong", "mt2"] : /cơ bản/i.test(ct) ? ["hhcb"] : ma;
}
// Bài tiếp theo: môn em học gần nhất, từ buổi em đánh dấu đang học, qua các buổi đã xong
function buoiTiepNB(ds, khoa, t) {
  const xong = t.buoi || {}, dang = t.dangMon || {}, luc = ma => (ds[ma] || []).reduce((a, b) => Math.max(a, Number(xong[b.id]) || 0), 0);
  const mon = khoa.filter(ma => ds[ma]).map((ma, i) => [ma, luc(ma), i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]).map(x => x[0]);
  for (let k = 0; k < mon.length; k++) { const d = ds[mon[k]], id = dang[mon[k]] || (mon[k] === "hhcb" ? t.buoiDang : ""), tu = Math.max(0, d.findIndex(b => b.id === id)), b = d.slice(tu).filter(x => !xong[x.id])[0] || d.filter(x => !xong[x.id])[0]; if (b) return { mon: MON_NB[mon[k]], nhan: b.nhan, ten: b.ten, nha: b.nha }; }
  return null;
}
const isoVN = ms => new Date(ms + 7 * 36e5).toISOString().slice(0, 10);
function chamCuaEm(h, t, d, nay, tu, nghi) {   // tình trạng một bạn, dùng cho cả gửi thật và gửi thử
  const c = tinhCham({ hom: nay, tu, nop: Object.keys(t.baitap || {}).map(k => t.baitap[k]).filter(v => typeof v === "number" && v > 1e12).map(isoVN), ve: Object.keys(t.veNgay || {}).filter(k => t.veNgay[k]), vao: h.duyetLuc ? isoVN(Number(h.duyetLuc)) : "", hocLai: (Array.isArray(h.tamNghi) ? h.tamNghi : []).map(x => x && x.den).filter(Boolean), ngayNghi: nghi });
  return c && Object.assign(c, { diHoc: Object.keys(d).some(k => ["co", "muon", "bu"].indexOf(d[k]) >= 0 && k.slice(0, 10) <= nay && lechNB(k.slice(0, 10), nay) <= 7) });
}
// Chạy tay trong trình soạn thảo: gửi 3 thư mẫu CHỈ cho mình, không gửi học viên
function thuThuNhacBai() {
  const ds = dsBuoiNB(), buoi = buoiTiepNB(ds, ["hhcb"], {}); [3, 7, 14].forEach(moc => { const l = thuCham({ ten: "Nguyễn An", moc, n: moc, buoi, noBai: moc === 7 ? ["Bài giao mẫu"] : [], conNgay: 150 }); MailApp.sendEmail({ to: Session.getEffectiveUser().getEmail(), subject: "[Thử] " + l.tieuDe, body: l.noiDung + "\n\nVào web lớp: " + WEB + "#giao-trinh", name: "Lớp vẽ Thạch Thất" }); });
}
function nhacSang() { try { nhacKPI(); } catch (e) { console.error(e); } guiNhacHocVien("sang"); }
function nhacToi() { guiNhacHocVien("toi"); }
function guiNhacHocVien(buoi) {
  const nay = homNayVN(), homNay = Date.parse(nay + "T00:00:00+07:00"), truoc30 = new Date(homNay - 30 * 864e5 + 7 * 36e5).toISOString().slice(0, 10);
  const bang = t => { const o = {}; docBang(t).forEach(([m, f]) => { o[m] = f; }); return o; };
  const hvs = docBang("hocvien"), bais = docBang("baitap").filter(([id]) => !/^_de-/.test(id)), td = bang("tiendo"), dd = bang("diemdanh"), nx = bang("nhanxet");
  tuVinhDanh(hvs, bais, td, dd, nx);
  const namCua = h => Number(h.namSinh || String(h.ngaySinh || "").slice(0, 4)) || 0;
  const giao = (b, m, h) => (!(b.choHv || []).length || b.choHv.indexOf(m) >= 0) && (!(b.khoaHV || []).length || b.khoaHV.map(Number).indexOf(namCua(h)) >= 0) && (!b.coSo || String(h.coso || "").indexOf(b.coSo) >= 0);
  const nghi = lopNghi(nay), hc = nghi ? null : hoaCuHomNay(nay, buoi), thuHoaCu = [];
  const nb = buoi === "sang" && !nghi ? docWeb("giaotrinh/_nhacbai", ScriptApp.getOAuthToken()) || {} : {}, nbBuoi = nb.bat ? dsBuoiNB() : {}, nbNghi = nb.bat ? cacNgayNghi() : [], nbO = PropertiesService.getScriptProperties(), nbNho = nb.bat ? JSON.parse(nbO.getProperty("NB-NHAC") || "{}") : {}, nbMoi = {}, qua = new Date(homNay - 864e5 + 7 * 36e5).toISOString().slice(0, 10);
  let conThu = Math.max(0, MailApp.getRemainingDailyQuota() - 5), day = 0, thu = 0, hong = 0, cham = 0;
  hvs.filter(([, h]) => (!h.vaiTro || h.vaiTro === "hocvien") && !tamNghiNgay(h, nay)).forEach(([m, h]) => {
    const t = td[m] || {}, nop = t.baitap || {}, d = dd[m] || {};
    const vang = Object.keys(d).filter(k => /^\d{4}-\d\d-\d\d/.test(k) && d[k] === "vang" && k.slice(0, 10) <= nay && (homNay - Date.parse(k.slice(0, 10) + "T00:00:00+07:00")) / 864e5 <= 3).sort().pop();
    const noBai = bais.filter(([id, b]) => giao(b, m, h) && !nop[id] && b.han && !tamNghiNgay(h, b.han) && !truocVaoLop(h, b.han) && b.han < nay && b.han >= truoc30).map(([, b]) => b.ten || "Bài tập");
    const diem = Object.keys(nx[m] || {}).map(k => nx[m][k]).filter(x => x && typeof x === "object").map(x => [parseFloat(String(x.diem === undefined ? "" : x.diem).replace(",", ".")), x.luc || 0]).filter(([n]) => n >= 0 && n <= 10).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const diemTB = diem.length >= 2 ? diem.reduce((a, [n]) => a + n, 0) / diem.length : null;
    const nam = namCua(h) ? namCua(h) + 18 : 2027, conNgay = Math.round((Date.parse(nam + "-" + NGAY_THI + "T00:00:00+07:00") - homNay) / 864e5);
    // Tới mốc chậm bài: một thư Gmail riêng, có việc làm cụ thể
    let daThu = false;
    if (nb.bat && h.nghiHoc !== true && MAIL_DUNG.test(m)) {
      const c = chamCuaEm(h, t, d, nay, String(nb.tu || nay), nbNghi), ma = maBam(m).slice(0, 10), cu = (nbNho[ma] || "").split("|");
      if (c) { const roi = cu[0] === c.cuoi ? Number(cu[1]) || 0 : 0; nbMoi[ma] = c.cuoi + "|" + roi;
        if (c.moc > roi && conThu > 0) { const l = thuCham({ ten: h.ten, moc: c.moc, n: c.n, diHoc: c.diHoc, buoi: buoiTiepNB(nbBuoi, khoaNB(h), t), noBai, conNgay });
          try { MailApp.sendEmail({ to: m, subject: l.tieuDe, body: l.noiDung + "\n\nVào web lớp: " + WEB + "#giao-trinh", name: "Lớp vẽ Thạch Thất" }); conThu--; cham++; daThu = true; nbMoi[ma] = c.cuoi + "|" + c.moc; nbO.setProperty("NB-NHAC", JSON.stringify(Object.assign({}, nbNho, nbMoi))); } catch (e) { console.error("chậm bài: không gửi được", e); } } }
    }
    let loi = loiNhanAnh({ ten: h.ten, vang: vang && vang.slice(0, 10), hom: nay, noBai, conNgay, namThi: nam, buoi, diemTB });
    const canHC = hc && !daDatHC(t, hc.dot) && (!hc.con || hc.con.indexOf(m) >= 0);
    if (canHC && buoi === "sang" && !loi && MAIL_DUNG.test(m)) thuHoaCu.push(m);
    if (!loi || (canHC && buoi === "toi")) return;   // sáng nay đã nhận thư hoạ cụ thì tối thôi, mỗi ngày một tin
    if (canHC) loi += " " + hoaHC(tenNgayHC(hc.dot[0])) + " lớp mua hoạ cụ, cần gì đặt trên web hoặc nhắn anh trước " + tenHanHC(hc.dot[0]) + ".";
    // Mỗi bạn tối đa một tin một ngày: bạn có chuyện nhận buổi sáng, các bạn còn lại nhận buổi tối. Ngày lớp nghỉ thì thôi.
    const coChuyen = vang || noBai.length || (diemTB !== null && diemTB < DIEM_DAT);
    if (nghi || (buoi === "toi" && coChuyen)) return;
    const tok = t.dayTb && t.dayTb.token;
    if (tok) {
      const r = UrlFetchApp.fetch("https://fcm.googleapis.com/v1/projects/" + DU_AN + "/messages:send", { method: "post", contentType: "application/json", headers: { Authorization: "Bearer " + ScriptApp.getOAuthToken() }, muteHttpExceptions: true,
        payload: JSON.stringify({ message: { token: tok, data: { title: buoi === "sang" ? "Anh nhắn em buổi sáng" : "Anh nhắn em buổi tối", body: loi, link: WEB + (noBai.length ? "#bai-tap" : "#tong-quan"), tag: "anh-nhan-" + buoi }, webpush: { headers: { Urgency: "high", TTL: "43200" } } } }) });
      if (r.getResponseCode() === 200) { day++; return; }
      hong++; console.error("Đẩy hỏng " + m + ": " + r.getResponseCode() + " " + r.getContentText().slice(0, 200));
    }
    const chuyenMoi = !nb.bat || (vang && vang.slice(0, 10) === qua) || bais.some(([id, b]) => b.han === qua && !nop[id] && giao(b, m, h));   // đã bật nhắc theo mốc thì thôi gửi lặp lại mỗi sáng
    if (buoi === "sang" && coChuyen && chuyenMoi && !daThu && conThu > 0 && /@/.test(m)) {
      MailApp.sendEmail({ to: m, subject: "Anh nhắn " + (String(h.ten || "").trim().split(/\s+/).pop() || "em"), body: loi + "\n\nVào web lớp: " + WEB, name: "Lớp vẽ Thạch Thất" }); conThu--; thu++;
    }
  });
  if (nb.bat) nbO.setProperty("NB-NHAC", JSON.stringify(nbMoi));
  const nhoHC = con => PropertiesService.getScriptProperties().setProperty("HC-NHAC", hc.dot[0] + "|" + hc.tu + "|" + con.join(","));
  if (hc && buoi === "sang") nhoHC([]);   // ghi trước khi gửi: lỗi giữa chừng cũng không gửi lại cả lớp
  if (thuHoaCu.length) { const con = guiThuHoaCu(hc, thuHoaCu, conThu); if (con.length) nhoHC(con); }
  console.log(buoi + ": đẩy " + day + ", email " + thu + ", chậm bài " + cham + ", máy hỏng " + hong);
}
// Chạy một lần để bật lời nhắn 6h sáng và 20h tối. Chạy lại không tạo trùng.
function batNhacHocVien() {
  ScriptApp.getProjectTriggers().filter(t => ["nhacSang", "nhacToi"].indexOf(t.getHandlerFunction()) >= 0).forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("nhacSang").timeBased().everyDays(1).atHour(GIO_SANG).inTimezone("Asia/Ho_Chi_Minh").create();
  ScriptApp.newTrigger("nhacToi").timeBased().everyDays(1).atHour(GIO_TOI).inTimezone("Asia/Ho_Chi_Minh").create();
}

/* ---------- Nhắc giáo viên chưa điểm danh (email) ----------
   Mỗi 15 phút kiểm tra một lần, chỉ đọc dữ liệu khi có ca tới giờ nhắc nên tốn rất ít lượt đọc.
   Lần 1: sau khi vào học 60 phút. Lần 2: trước khi hết giờ 15 phút, gửi thêm cho anh Bình.
   Ca đã xếp người dạy thì gửi người đó. Ca chưa xếp ai: lần 1 gửi mọi giáo viên, lần 2 chỉ gửi anh Bình.
   Coi là đã điểm danh khi có ít nhất 1 học viên của cơ sở được đánh dấu, hoặc giáo viên đã bấm "Xong điểm danh".
   Lớp nghỉ (lễ, Tết): quản lý bấm "Lớp nghỉ ngày này" ở trang Điểm danh, lưu tại giaotrinh/_nghi. */
const GIO_CA = { sang: ["Sáng", 540, 750], chieu: ["Chiều", 870, 1050], toi: ["Tối", 1095, 1260] };
function cacNgayNghi() { try { return (docWeb("giaotrinh/_nghi", ScriptApp.getOAuthToken()) || {}).ngay || []; } catch (e) { console.error(e); return []; } }
function lopNghi(nay) { return cacNgayNghi().indexOf(nay) >= 0; }
const NHAC_SAU = 60, NHAC_CUOI = 15, THU_MA = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
// Dùng khi quản lý chưa lưu thời gian biểu trên web (cauhinh/thoigianbieu). Giống data/noi-dung.js.
const TKB_GOC = { "Cơ sở Bình Phú": { sang: { CN: 1 }, chieu: { CN: 1 }, toi: { T2: 1, T3: 1, T4: 1, T5: 1, T6: 1, T7: 1, CN: 1 } },
  "Cơ sở Kim Quan": { sang: { CN: 1 }, chieu: { CN: 1 }, toi: { T3: 1, T5: 1, T6: 1, T7: 1, CN: 1 } } };
const gonCS = t => String(t || "").replace(/^Cơ sở\s*/, "").trim();
function lanNhac(phut) {   // ca nào đang tới giờ nhắc, lần mấy
  return Object.keys(GIO_CA).map(ma => { const [, tu, den] = GIO_CA[ma]; return phut >= den - NHAC_CUOI && phut < den + 45 ? { ma, lan: 2 } : phut >= tu + NHAC_SAU && phut < den - NHAC_CUOI ? { ma, lan: 1 } : null; }).filter(Boolean)[0] || null;
}
function daDiemDanh(khoa, cs, hvs, dd) {
  const nha = {}; hvs.forEach(([m, h]) => { nha[m] = h.coso; });
  return Object.keys(dd).some(m => ["co", "muon", "bu", "vang", "phep"].indexOf(dd[m][khoa]) >= 0 && gonCS(dd[m]["cs:" + khoa] || nha[m]) === cs);
}
function cauHinhTKB() {
  try { const t = (docWeb("cauhinh/thoigianbieu", ScriptApp.getOAuthToken()) || {}).tkb; if (t && Object.keys(t).length) return t; } catch (e) { console.error(e); }
  return TKB_GOC;
}
function caTrongNgay(nay) {
  const r = UrlFetchApp.fetch("https://firestore.googleapis.com/v1/projects/" + DU_AN + "/databases/(default)/documents:runQuery", { method: "post", contentType: "application/json", headers: { Authorization: "Bearer " + ScriptApp.getOAuthToken() }, muteHttpExceptions: true,
    payload: JSON.stringify({ structuredQuery: { from: [{ collectionId: "caday" }], where: { fieldFilter: { field: { fieldPath: "ngay" }, op: "EQUAL", value: { stringValue: nay } } } } }) });
  if (r.getResponseCode() !== 200) throw new Error("Không đọc được ca dạy: " + r.getResponseCode());
  return nguoiTheoLich(JSON.parse(r.getContentText()).filter(x => x.document).map(x => giaiTruong(x.document.fields)), lichDay(), nay);
}
// Lịch dạy cố định (caday/_bang.lich, giống nguoiBuoi trong assets/js/lich-day.js): thêm người theo lịch vào các buổi, trừ người nghỉ, người đã có người dạy thay, người đã chấm công
function lichDay() { try { return (docWeb("caday/_bang", ScriptApp.getOAuthToken()) || {}).lich || []; } catch (e) { console.error(e); return []; } }
function nguoiTheoLich(ds, lich, nay) {
  const thu = THU_MA[thuHC(nay)];
  return ds.concat(lich.filter(x => x.thu === thu && x.tu <= nay && (!x.den || x.den >= nay)).filter(x => !ds.some(c => c.ca === x.ca && c.coSo === x.coSo && (c.gv === x.gv || (c.cong !== 0 && c.thay === x.ten)))).map(x => ({ ngay: nay, ca: x.ca, coSo: x.coSo, gv: x.gv, gvTen: x.ten, theoLich: true })));
}

/* ---------- Chấm công giáo viên ----------
   Giáo viên bấm "Tôi dạy ca này" trên web → tờ báo trong doica (loai "cong"). Mỗi 15 phút duyetCong() tự ghi tờ báo đúng ngày, đúng lịch vào caday;
   tờ còn lại chờ anh Bình duyệt trên web. Quy tắc giống assets/js/bang-cong.js (canXem, nguoiDay). Bảng công ghi sang Google Trang tính
   "Chấm công giáo viên Dreamers" do mã này tạo: mỗi cơ sở mỗi tháng một tab, cột C:H từ dòng 3 xếp đúng như cột N:S trong file hạch toán.
   File hạch toán của lớp không bị mã này đụng tới. */
const CA3 = ["sang", "chieu", "toi"], CS2 = [["Bình Phú", "BP"], ["Kim Quan", "KQ"]], SOM_CONG = 120, TOI_DA_CONG = 2;
const boDau = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D");
const maCong = (ngay, ca, cs, gv) => [ngay, ca, boDau(cs).toLowerCase().replace(/[^a-z]+/g, "-"), gv].join("__");
const KH_GOC = { "do huu truong": "DT", "bui anh duc": "DB", "nguyen bao chau": "C", "nguyen dinh binh": "NB", "binh nguyen dinh": "NB" };   // ký hiệu đang dùng trong file hạch toán
const kyHieuGV = ten => KH_GOC[boDau(ten).toLowerCase().trim().replace(/\s+/g, " ")] || boDau(ten).toUpperCase().replace(/[^A-Z\s]/g, "").split(/\s+/).filter(Boolean).slice(-2).map(x => x[0]).join("") || "?";
const ngayBaoCong = luc => new Date(luc + 5 * 36e5).toISOString().slice(0, 10);   // giờ Việt Nam lùi 2 tiếng: báo tới 2h sáng vẫn tính cho hôm trước
const coLichCong = (tkb, ngay, ca, cs) => !!(((tkb["Cơ sở " + cs] || {})[ca] || {})[THU_MA[thuHC(ngay)]]);
function truyVan(bang, loc) {   // loc: [[trường, phép so, giá trị]…]
  const f = loc.map(([t, op, v]) => ({ fieldFilter: { field: { fieldPath: t }, op, value: { stringValue: v } } }));
  const r = UrlFetchApp.fetch("https://firestore.googleapis.com/v1/projects/" + DU_AN + "/databases/(default)/documents:runQuery", { method: "post", contentType: "application/json", headers: { Authorization: "Bearer " + ScriptApp.getOAuthToken() }, muteHttpExceptions: true,
    payload: JSON.stringify({ structuredQuery: { from: [{ collectionId: bang }], where: f.length === 1 ? f[0] : { compositeFilter: { op: "AND", filters: f } } } }) });
  if (r.getResponseCode() !== 200) throw new Error("Không đọc được " + bang + ": " + r.getResponseCode());
  return JSON.parse(r.getContentText()).filter(x => x.document).map(x => Object.assign(giaiTruong(x.document.fields), { id: decodeURIComponent(x.document.name.split("/").pop()) }));
}
function ghiDoc(duong, o) {   // chỉ ghi các trường có trong o, trường khác giữ nguyên
  const f = {}; Object.keys(o).forEach(k => { f[k] = typeof o[k] === "number" ? { integerValue: String(o[k]) } : { stringValue: String(o[k]) }; });
  const r = UrlFetchApp.fetch("https://firestore.googleapis.com/v1/projects/" + DU_AN + "/databases/(default)/documents/" + duong + "?" + Object.keys(o).map(k => "updateMask.fieldPaths=" + k).join("&"),
    { method: "patch", contentType: "application/json", headers: { Authorization: "Bearer " + ScriptApp.getOAuthToken() }, muteHttpExceptions: true, payload: JSON.stringify({ fields: f }) });
  if (r.getResponseCode() !== 200) throw new Error("Không ghi được " + duong + ": " + r.getResponseCode());
}
// Tài khoản thử của anh Bình (caday/_bang.thu): vào ca, ra ca như thật nhưng không vào trang tính, báo cáo, KPI, không nhận thư nhắc
const boThu = (ds, thu, truong) => thu && thu.length ? ds.filter(x => thu.indexOf(x[truong || "gv"]) < 0) : ds, dsThu = () => { try { return (docWeb("caday/_bang", ScriptApp.getOAuthToken()) || {}).thu || []; } catch (e) { console.error(e); return []; } };
function canXemCong(y, tkb, nghi, ca, thu) {   // vì sao phải chờ anh Bình xem; rỗng = tự ghi
  if (y.viec === "khong") return "Xin bỏ công";
  if (ngayBaoCong(y.luc) !== y.ngay) return "Báo khác ngày";
  if (nghi.indexOf(y.ngay) >= 0) return "Ngày lớp nghỉ";
  if (!coLichCong(tkb, y.ngay, y.caMa, y.coSo)) return "Không có trong lịch học";
  const cung = ca.filter(c => c.ngay === y.ngay && c.ca === y.caMa && c.cong !== 0 && (c.gv === y.tu || (thu || []).indexOf(c.gv) < 0));
  if (cung.some(c => c.gv === y.tu && c.coSo !== y.coSo)) return "Trùng giờ ở cơ sở kia";
  return cung.filter(c => c.coSo === y.coSo && c.gv !== y.tu).length >= TOI_DA_CONG ? "Ca đã đủ " + TOI_DA_CONG + " người" : "";
}
// Tự ghi các tờ báo công hợp lệ. Trả về { thang: các tháng vừa có công mới, cho: các tờ chờ anh Bình }
function duyetCong() {
  const to = truyVan("doica", [["trangThai", "EQUAL", "cho"]]).filter(y => y.loai === "cong"), thang = {}, cho = []; if (!to.length) return { thang: [], cho };
  const tkb = cauHinhTKB(), nghi = cacNgayNghi(), theo = {}, thu = dsThu();
  to.sort((a, b) => a.luc - b.luc).forEach(y => {
    const ca = theo[y.ngay] = theo[y.ngay] || truyVan("caday", [["ngay", "EQUAL", y.ngay]]), vi = canXemCong(y, tkb, nghi, ca, thu); if (vi) return thu.indexOf(y.tu) < 0 && cho.push(Object.assign({ vi }, y));
    try {
      const cu = ca.filter(c => c.gv === y.tu && c.ca === y.caMa && c.coSo === y.coSo)[0], id = cu ? cu.id : maCong(y.ngay, y.caMa, y.coSo, y.tu), moi = { ngay: y.ngay, ca: y.caMa, coSo: y.coSo, gv: y.tu, gvTen: y.tuTen || y.tu, cong: 1, thay: y.thay || "" };
      if (!cu) Object.assign(moi, { nguon: "bao", tao: Date.now() });
      ghiDoc("caday/" + encodeURIComponent(id), moi); if (cu) Object.assign(cu, moi); else ca.push(Object.assign({ id }, moi));
      if (y.thay) ca.filter(c => c.ca === y.caMa && c.coSo === y.coSo && c.gvTen === y.thay && typeof c.cong !== "number" && !c.vao).forEach(c => { ghiDoc("caday/" + encodeURIComponent(c.id), { cong: 0, thayBoi: moi.gvTen }); c.cong = 0; });
      if (y.lyDo) ghiDoc("doica/" + encodeURIComponent(y.id), { trangThai: "dongy", xuLy: "tu-dong", xuLyLuc: Date.now() });
      else UrlFetchApp.fetch("https://firestore.googleapis.com/v1/projects/" + DU_AN + "/databases/(default)/documents/doica/" + encodeURIComponent(y.id), { method: "delete", headers: { Authorization: "Bearer " + ScriptApp.getOAuthToken() }, muteHttpExceptions: true });   // công đã nằm trong bảng, tờ báo không cần giữ
      thang[y.ngay.slice(0, 7)] = 1;
    } catch (e) { console.error(e); }
  });
  return { thang: Object.keys(thang), cho };
}
const congThat = c => c.cong !== 0 && (typeof c.cong === "number" || (c.vao && c.ra));
function nguoiDayCong(ds, ngay, ca, cs) { const co = {}; return ds.filter(c => c.ngay === ngay && c.ca === ca && c.coSo === cs && congThat(c) && !co[c.gv] && (co[c.gv] = 1)); }
function congThang(thang) { return truyVan("caday", [["ngay", "GREATER_THAN_OR_EQUAL", thang + "-01"], ["ngay", "LESS_THAN_OR_EQUAL", thang + "-31"]]).sort((a, b) => (a.tao || 0) - (b.tao || 0)); }
// Một tab trang tính: 33 dòng × 14 cột
function bangCongTab(thang, cs, ds, kh, nghi) {
  const [y, m] = thang.split("-").map(Number), so = new Date(Date.UTC(y, m, 0)).getUTCDate(), dem = {}, K = c => kh[c.gv] || kyHieuGV(c.gvTen || c.gv), rong = n => Array.from({ length: n }, () => "");
  const hang = Array.from({ length: 31 }, (_, i) => { if (i >= so) return rong(9); const ngay = thang + "-" + ("0" + (i + 1)).slice(-2), chu = [], o = [];
    CA3.forEach(ma => { const p = nguoiDayCong(ds, ngay, ma, cs); p.forEach(c => { const g = dem[c.gv] = dem[c.gv] || { ten: c.gvTen || c.gv, kh: K(c), n: 0, thay: 0 }; g.n++; if (c.thay) { g.thay++; chu.push(GIO_CA[ma][0] + ": " + (c.gvTen || c.gv) + " dạy thay " + c.thay); } });
      o.push(p[0] ? K(p[0]) : "", p.slice(1).map(K).join(", ")); });
    if (nghi.indexOf(ngay) >= 0) chu.unshift("Lớp nghỉ");
    return [THU_MA[thuHC(ngay)], ("0" + (i + 1)).slice(-2) + "/" + ("0" + m).slice(-2)].concat(o, [chu.join("; ")]); });
  const gv = Object.keys(dem).map(k => dem[k]).sort((a, b) => b.n - a.n);
  return [["CHẤM CÔNG " + cs.toUpperCase() + " THÁNG " + m + "/" + y].concat(rong(9), ["Sửa công trên web lớp"], rong(3)), ["THỨ", "NGÀY", "SÁNG", "", "CHIỀU", "", "TỐI", "", "DẠY THAY, GHI CHÚ", "", "GIÁO VIÊN", "KÍ HIỆU", "SỐ BUỔI", "DẠY THAY"]]
    .concat(hang.map((h, i) => h.concat([""], gv[i] ? [gv[i].ten, gv[i].kh, gv[i].n, gv[i].thay] : rong(4))));
}
// Màu giống file hạch toán của lớp (MAU_GOC, mauCua trong assets/js/bang-cong.js); mở trang này chép C3:H33 dán sang N3 là đúng cả màu
const MAU_GOC = { HL: "#b6d7a8", NT: "#ffe599", C: "#ffe599", NB: "#f9cb9c", DC: "#ea9999", DT: "#b4a7d6", DB: "#a4c2f4", HA: "#a4c2f4" }, MAU_KHAC = ["#a2c4c9", "#d5a6bd", "#b7b7b7", "#9fc5e8", "#c9daf8", "#d9ead3"];
const mauCua = (kh, dat) => /^#[0-9a-f]{6}$/i.test(dat || "") ? dat.toLowerCase() : MAU_GOC[kh] || MAU_KHAC[String(kh).split("").reduce((a, c) => a + c.charCodeAt(0), 0) % MAU_KHAC.length], rgb = m => ({ red: parseInt(m.slice(1, 3), 16) / 255, green: parseInt(m.slice(3, 5), 16) / 255, blue: parseInt(m.slice(5, 7), 16) / 255 });
function mauCongTab(thang, cs, ds, kh, mau) {   // 31 dòng × 6 ô, cùng cách xếp với bangCongTab; ô trống là ""
  const [y, m] = thang.split("-").map(Number), so = new Date(Date.UTC(y, m, 0)).getUTCDate(), M = c => mauCua(kh[c.gv] || kyHieuGV(c.gvTen || c.gv), mau[c.gv]);
  return Array.from({ length: 31 }, (_, i) => CA3.reduce((a, ma) => { const p = i < so ? nguoiDayCong(ds, thang + "-" + ("0" + (i + 1)).slice(-2), ma, cs) : []; return a.concat([p[0] ? M(p[0]) : "", p[1] ? M(p[1]) : ""]); }, []));
}
function toMau(id, tab, thang, ds, kh, mau) {
  const ma = {}; Sheets.Spreadsheets.get(id, { fields: "sheets.properties(sheetId,title)" }).sheets.forEach(s => { ma[s.properties.title] = s.properties.sheetId; });
  const o = (sheetId, r1, r2, c1, c2) => ({ sheetId, startRowIndex: r1, endRowIndex: r2, startColumnIndex: c1, endColumnIndex: c2 }), nen = (r, m) => ({ repeatCell: { range: r, cell: { userEnteredFormat: { backgroundColor: rgb(m) } }, fields: "userEnteredFormat.backgroundColor" } });
  Sheets.Spreadsheets.batchUpdate({ requests: tab.reduce((a, t) => { const s = ma[t.ten]; return a.concat([nen(o(s, 0, 1, 0, 14), "#b7e1cd"), nen(o(s, 1, 2, 0, 14), "#d8f0e4"), nen(o(s, 2, 33, 0, 2), "#d8f0e4")], [2, 9, 16, 23, 30].map(r => nen(o(s, r, r + 1, 0, 1), "#fbbc04")),
    [{ updateCells: { range: o(s, 2, 33, 2, 8), fields: "userEnteredFormat(backgroundColor,textFormat,horizontalAlignment)", rows: mauCongTab(thang, t.cs, ds, kh, mau).map(h => ({ values: h.map(m => ({ userEnteredFormat: Object.assign({ horizontalAlignment: "CENTER", textFormat: { bold: !!m, fontSize: 10, fontFamily: "Arial" } }, m ? { backgroundColor: rgb(m) } : {}) })) })) } }]); }, []) }, id);
}
function trangCong() {   // mã trang tính, chưa có hoặc đã bị xoá thì tạo mới
  const p = PropertiesService.getScriptProperties(), id = p.getProperty("TRANG-CONG");
  if (id) { try { if (!Drive.Files.get(id, { fields: "id,trashed" }).trashed) return id; } catch (e) { console.error(e); } }
  const moi = Sheets.Spreadsheets.create({ properties: { title: "Chấm công giáo viên Dreamers", locale: "vi_VN", timeZone: "Asia/Ho_Chi_Minh" }, sheets: [{ properties: { title: "Dạy thay", gridProperties: { frozenRowCount: 1 } } }] }).spreadsheetId;
  p.setProperty("TRANG-CONG", moi); ghiDoc("caday/_bang", { trang: "https://docs.google.com/spreadsheets/d/" + moi + "/edit" }); return moi;
}
function ghiTrangCong(thang) {
  const khoa = LockService.getScriptLock(); khoa.waitLock(25000);
  try {
    const id = trangCong(), cu = Sheets.Spreadsheets.get(id, { fields: "sheets.properties(sheetId,title)" }).sheets.map(s => s.properties.title), bang = docWeb("caday/_bang", ScriptApp.getOAuthToken()) || {}, kh = bang.kh || {}, nghi = cacNgayNghi(), ds = boThu(congThang(thang), bang.thu), [y, m] = thang.split("-");
    const tab = CS2.map(([cs, t]) => ({ cs, ten: t + " " + m + "-" + y })), thieu = tab.filter(t => cu.indexOf(t.ten) < 0);
    if (thieu.length) {
      const them = Sheets.Spreadsheets.batchUpdate({ requests: thieu.map(t => ({ addSheet: { properties: { title: t.ten, index: 0, gridProperties: { rowCount: 40, columnCount: 14, frozenRowCount: 2 } } } })) }, id).replies.map(r => r.addSheet.properties.sheetId);
      const o = (sheetId, r1, r2, c1, c2) => ({ sheetId, startRowIndex: r1, endRowIndex: r2, startColumnIndex: c1, endColumnIndex: c2 }), rong = (sheetId, a, b, px) => ({ updateDimensionProperties: { range: { sheetId, dimension: "COLUMNS", startIndex: a, endIndex: b }, properties: { pixelSize: px }, fields: "pixelSize" } });
      Sheets.Spreadsheets.batchUpdate({ requests: them.reduce((a, s) => a.concat([
        { repeatCell: { range: o(s, 0, 40, 0, 14), cell: { userEnteredFormat: { horizontalAlignment: "CENTER", textFormat: { fontSize: 11 }, numberFormat: { type: "TEXT" } } }, fields: "userEnteredFormat(horizontalAlignment,textFormat,numberFormat)" } },
        { repeatCell: { range: o(s, 0, 2, 0, 14), cell: { userEnteredFormat: { horizontalAlignment: "CENTER", textFormat: { bold: true, fontSize: 11 }, backgroundColor: { red: 0.86, green: 0.95, blue: 0.95 } } }, fields: "userEnteredFormat(horizontalAlignment,textFormat,backgroundColor)" } },
        { repeatCell: { range: o(s, 2, 40, 8, 9), cell: { userEnteredFormat: { horizontalAlignment: "LEFT", wrapStrategy: "WRAP" } }, fields: "userEnteredFormat(horizontalAlignment,wrapStrategy)" } }, { repeatCell: { range: o(s, 2, 40, 10, 11), cell: { userEnteredFormat: { horizontalAlignment: "LEFT" } }, fields: "userEnteredFormat(horizontalAlignment)" } },
        { repeatCell: { range: o(s, 2, 40, 12, 14), cell: { userEnteredFormat: { numberFormat: { type: "NUMBER", pattern: "0" } } }, fields: "userEnteredFormat(numberFormat)" } }],
        [[0, 9], [2, 4], [4, 6], [6, 8]].map(([a, b], i) => ({ mergeCells: { range: o(s, i ? 1 : 0, i ? 2 : 1, a, b), mergeType: "MERGE_ALL" } })),
        [{ updateBorders: Object.assign({ range: o(s, 1, 33, 0, 9) }, ...["top", "bottom", "left", "right", "innerHorizontal", "innerVertical"].map(k => ({ [k]: { style: "SOLID", color: { red: 0.8, green: 0.8, blue: 0.8 } } }))) }, rong(s, 0, 8, 56), rong(s, 8, 9, 300), rong(s, 9, 10, 24), rong(s, 10, 11, 190), rong(s, 11, 14, 84)]), []) }, id);
    }
    const thay = truyVan("caday", [["thay", "GREATER_THAN", ""]]).filter(congThat).sort((a, b) => b.ngay.localeCompare(a.ngay) || CA3.indexOf(a.ca) - CA3.indexOf(b.ca)).slice(0, 498).map(c => [c.ngay.split("-").reverse().join("/"), (GIO_CA[c.ca] || [c.ca])[0], c.coSo, c.gvTen || c.gv, c.thay]);
    Sheets.Spreadsheets.Values.batchClear({ ranges: ["'Dạy thay'!A1:E500"] }, id);
    Sheets.Spreadsheets.Values.batchUpdate({ valueInputOption: "RAW", data: tab.map(t => ({ range: "'" + t.ten + "'!A1:N33", values: bangCongTab(thang, t.cs, ds, kh, nghi) })).concat([{ range: "'Dạy thay'!A1:E" + (thay.length + 1), values: [["NGÀY", "CA", "CƠ SỞ", "NGƯỜI DẠY", "DẠY THAY CHO"]].concat(thay) }]) }, id);
    try { toMau(id, tab, thang, ds, kh, bang.mau || {}); } catch (e) { console.error(e); }   // tô màu hỏng thì số vẫn đúng
    return "https://docs.google.com/spreadsheets/d/" + id + "/edit";
  } finally { khoa.releaseLock(); }
}
function ghiCongTuWeb(d) {   // quản lý vừa sửa bảng công trên web
  const mail = nguoiGui(String(d.token || "")); if (!mail) return loi("Phiên đăng nhập hết hạn. Tải lại trang rồi thử lại.");
  if (mail !== "binhnguyen172003@gmail.com" && !docWeb("admins/" + encodeURIComponent(mail), d.token)) return loi("Chỉ quản lý được ghi bảng công.");
  if (!/^20\d\d-(0[1-9]|1[0-2])$/.test(String(d.thang || ""))) return loi("Tháng chưa đúng.");
  duyetCong(); return tra({ ok: true, url: ghiTrangCong(d.thang) });
}
// Ghép đầu thư báo cáo 22h: hôm nay ai dạy, giờ vào ra, về sớm, việc chưa xong, ca nào trống, yêu cầu nào chờ duyệt. Hôm nay không có ca, không có yêu cầu thì null
// Vào ca, ra ca: cùng quy tắc với assets/js/vao-ra.js (phutSom)
const gioVN = t => Utilities.formatDate(new Date(t), "Asia/Ho_Chi_Minh", "HH:mm");
const phutSomCa = v => v.ra ? Math.max(0, Math.ceil((Date.parse(v.ngay + "T00:00:00+07:00") + GIO_CA[v.ca][2] * 6e4 - v.ra) / 6e4)) : 0;
const toRaCa = (ngay) => truyVan("kiemtra", [["ngay", "EQUAL", ngay]]).filter(v => v.loai === "ca" && !v.huy && v.vao);
function ghiChuCa(v) {   // những điều anh Bình cần biết về một lượt dạy
  const s = phutSomCa(v), thieu = v.raThieu || [], r = []; if (v.vaoThieu) r.push("Lúc vào: " + v.vaoThieu); if (s) r.push("Về sớm " + s + " phút" + (v.lyDo ? ": " + v.lyDo : "")); if (thieu.length) r.push("Chưa xong: " + thieu.join(", ") + (!s && v.lyDo ? ". " + v.lyDo : ""));
  if (v.oLai) r.push(v.oLai + " ở lại dọn nốt"); if (v.vs) r.push("Vệ sinh: " + v.vs); return r.join(". ");
}
function baoCaoCong(nay) {
  try {
    const kq = duyetCong(), nghi = cacNgayNghi(), tkb = cauHinhTKB(), bang = docWeb("caday/_bang", ScriptApp.getOAuthToken()) || {}, ds = boThu(truyVan("caday", [["ngay", "EQUAL", nay]]), bang.thu), dk = nguoiTheoLich(ds, bang.lich || [], nay).filter(c => c.theoLich || typeof c.cong !== "number" && !c.vao), P = t => '<p style="font-family:sans-serif;margin:4px 0 8px">' + anChu(t) + "</p>"; let trong = 0, vr = [];
    try { vr = toRaCa(nay); } catch (e) { console.error(e); }
    const hang = nghi.indexOf(nay) >= 0 ? [] : CA3.reduce((a, ma) => a.concat(CS2.map(x => x[0]).filter(cs => coLichCong(tkb, nay, ma, cs) || nguoiDayCong(ds, nay, ma, cs).length).map(cs => { const p = nguoiDayCong(ds, nay, ma, cs), lich = dk.filter(c => c.ca === ma && c.coSo === cs).map(c => c.gvTen || c.gv).join(", "); if (!p.length) trong++;
      const to = p.map(c => vr.filter(v => v.ai === c.gv && v.ca === ma && v.coSo === cs)[0]);
      return [GIO_CA[ma][0], cs, p.map(c => (c.gvTen || c.gv) + (c.thay ? " (thay " + c.thay + ")" : "")).join(", ") || (lich ? "Theo lịch " + lich + ", chưa vào ca" : "Chưa ai chấm công"), to.map(v => v ? gioVN(v.vao) + (v.ra ? " – " + gioVN(v.ra) : ", chưa ra") : "").filter(Boolean).join("; "), to.map((v, i) => { const t = v ? ghiChuCa(v) : ""; return t && p.length > 1 ? (p[i].gvTen || p[i].gv) + ": " + t : t; }).filter(Boolean).join("; ")]; })), []);
    try { [nay.slice(0, 7)].concat(kq.thang.filter(t => t !== nay.slice(0, 7))).forEach(ghiTrangCong); } catch (e) { console.error(e); }
    const kpi = baoCaoKPI(nay, bang); if (!hang.length && !kq.cho.length && !kpi) return null;
    return { tieuDe: trong || kq.cho.length ? "Chấm công: " + [trong ? trong + " ca chưa ai vào" : "", kq.cho.length ? kq.cho.length + " yêu cầu chờ duyệt" : ""].filter(Boolean).join(", ") : "",
      html: '<h3 style="font-family:sans-serif;margin:0 0 6px">Chấm công giáo viên hôm nay</h3>' + (hang.length ? bangMail(["Ca", "Cơ sở", "Người dạy", "Vào – ra", "Ghi chú"], hang) : P("Hôm nay không có ca."))
        + (kq.cho.length ? P("Yêu cầu sửa công chờ anh duyệt:") + bangMail(["Giáo viên", "Ca", "Xin", "Lý do"], kq.cho.map(y => [y.tuTen || y.tu, GIO_CA[y.caMa][0] + " " + y.ngay.split("-").reverse().slice(0, 2).join("/") + ", " + y.coSo, y.viec === "khong" ? "Bỏ công" : y.thay ? "Dạy thay " + y.thay : "Tính công", y.lyDo || y.vi])) : "")
        + kpi + '<p style="font-family:sans-serif;margin:4px 0 18px"><a href="' + WEB + '#cham-cong">Mở bảng công</a></p>' };
  } catch (e) { console.error(e); return null; }
}
// Thư sáng: ca hôm qua quên ra ca, về sớm hoặc còn việc (22h nhiều lớp chưa tan nên thư tối chưa đủ)
function raCaHomQua(qua) {
  try { const ds = boThu(toRaCa(qua), dsThu(), "ai").map(v => [v.ten || v.ai, GIO_CA[v.ca][0] + ", " + v.coSo, v.ra ? gioVN(v.vao) + " – " + gioVN(v.ra) : gioVN(v.vao) + ", quên ra ca", !v.ra || phutSomCa(v) || (v.raThieu || []).length || v.vaoThieu ? ghiChuCa(v) || "Chưa xác nhận dọn lớp" : ""]).filter(x => x[3]);
    return ds.length ? '<h3 style="font-family:sans-serif;margin:22px 0 6px">Ca dạy hôm qua cần xem lại</h3>' + bangMail(["Giáo viên", "Ca", "Vào – ra", "Ghi chú"], ds) : ""; } catch (e) { console.error(e); return ""; }
}

/* ---------- KPI tháng của giáo viên ----------
   Giáo viên nộp trên web (Vận hành → KPI), tờ nộp nằm trong doica loai "kpi". Thư nhắc đi cùng nhắc 6h sáng: trước hạn 3 ngày và đúng ngày hạn, mỗi người một thư riêng,
   chỉ gửi người chưa nộp. Cài đặt ở caday/_bang.kpi: tat (tắt tự nhắc), han (ngày trong tháng), bo (Gmail được miễn nộp). */
const hanKPI = (thang, c) => { const y = Number(thang.slice(0, 4)), m = Number(thang.slice(5)), het = new Date(Date.UTC(y, m, 0)).getUTCDate(); return thang + "-" + ("0" + Math.min(Number((c || {}).han) || 31, het)).slice(-2); }, dmKPI = iso => Number(iso.slice(8)) + "/" + Number(iso.slice(5, 7));
function chuaNopKPI(thang, c) {   // giáo viên phải nộp mà chưa nộp, hoặc bị trả lại chưa nộp lại
  const anh = Session.getEffectiveUser().getEmail().toLowerCase(), moi = {}; truyVan("doica", [["loai", "EQUAL", "kpi"]]).filter(d => d.thang === thang).sort((a, b) => a.luc - b.luc).forEach(d => { moi[d.tu] = d.trangThai; });
  const thu = dsThu(), can = docBang("giaovien").filter(([m]) => MAIL_DUNG.test(m) && thu.indexOf(m) < 0 && m.toLowerCase() !== anh && ((c || {}).bo || []).indexOf(m) < 0); return { can, chua: can.filter(([m]) => !moi[m] || moi[m] === "tuchoi") };
}
function loiNhacKPI(ten, thang, han, nay) {
  const t = Number(thang.slice(5)), con = Math.round((Date.parse(han) - Date.parse(nay)) / 864e5), goi = String(ten || "").trim().split(/\s+/).pop() || "Em";
  return { tieuDe: "Nộp báo cáo KPI tháng " + t + ", hạn " + dmKPI(han), noiDung: goi + " ơi, " + (con > 1 ? "còn " + con + " ngày nữa là hết hạn nộp báo cáo KPI tháng " + t + " (" + dmKPI(han) + ")." : con === 1 ? "mai là hết hạn nộp báo cáo KPI tháng " + t + "." : con === 0 ? "hôm nay là hạn nộp báo cáo KPI tháng " + t + "." : "báo cáo KPI tháng " + t + " quá hạn từ " + dmKPI(han) + ", em nộp sớm giúp anh nhé.")
    + "\n\nEm vào web lớp, mục Vận hành, thẻ KPI. Công và giờ vào ra web đã tính sẵn, em chỉ cần viết:\n- Học viên tiến bộ rõ, tiến bộ ở đâu\n- Học viên cần chú ý, vì sao\n- Lỗi chung của lớp tháng này\n- Link bài KPI, bài mẫu nếu có\n\nTháng này em không dạy buổi nào thì nhắn lại anh.\n\n" + WEB + "#kpi" };
}
function guiThuKPI(ds, thang, han, nay) { let so = 0; ds.forEach(([m, g]) => { const l = loiNhacKPI(g.ten, thang, han, nay); try { MailApp.sendEmail({ to: m, subject: l.tieuDe, body: l.noiDung, name: "Lớp vẽ Thạch Thất" }); so++; } catch (e) { console.error("KPI: không gửi được " + m, e); } }); return so; }
const ngayNhacKPI = (nay, c) => { const han = hanKPI(nay.slice(0, 7), c); return nay === han || congHC(nay, 3) === han; };
function nhacKPI() {
  const nay = homNayVN(), thang = nay.slice(0, 7), c = (docWeb("caday/_bang", ScriptApp.getOAuthToken()) || {}).kpi || {}; if (c.tat || !ngayNhacKPI(nay, c)) return;
  const p = PropertiesService.getScriptProperties(); if (p.getProperty("KPI-NHAC") === nay) return; p.setProperty("KPI-NHAC", nay);
  console.log("KPI: gửi " + guiThuKPI(chuaNopKPI(thang, c).chua, thang, hanKPI(thang, c), nay) + " thư");
}
function nhacKPITuWeb(d) {   // quản lý bấm nút trên web
  const mail = nguoiGui(String(d.token || "")); if (!mail) return loi("Phiên đăng nhập hết hạn. Tải lại trang rồi thử lại.");
  if (mail !== "binhnguyen172003@gmail.com" && !docWeb("admins/" + encodeURIComponent(mail), d.token)) return loi("Chỉ quản lý được gửi thư nhắc.");
  const thang = String(d.thang || ""); if (!/^20\d\d-(0[1-9]|1[0-2])$/.test(thang)) return loi("Tháng chưa đúng.");
  const p = PropertiesService.getScriptProperties(), truoc = Number(p.getProperty("KPI-TAY") || 0); if (Date.now() - truoc < 36e5) return loi("Vừa gửi trong vòng 1 tiếng, để lát nữa hãy gửi lại.");
  const c = (docWeb("caday/_bang", ScriptApp.getOAuthToken()) || {}).kpi || {}, ds = chuaNopKPI(thang, c).chua; if (!ds.length) return loi("Ai cũng nộp rồi, không có thư nào cần gửi.");
  p.setProperty("KPI-TAY", String(Date.now())); return tra({ ok: true, so: guiThuKPI(ds, thang, hanKPI(thang, c), homNayVN()) });
}
// Ghép vào thư 22h: từ 3 ngày trước hạn tới 5 ngày sau hạn, còn ai chưa nộp thì báo tên
function baoCaoKPI(nay, bang) {
  try { const c = (bang || {}).kpi || {}, thang = [congHC(nay.slice(0, 7) + "-01", -1).slice(0, 7), nay.slice(0, 7)].filter(t => { const h = hanKPI(t, c); return nay >= congHC(h, -3) && nay <= congHC(h, 5); })[0]; if (!thang) return "";
    const r = chuaNopKPI(thang, c); if (!r.chua.length) return ""; return '<p style="font-family:sans-serif;margin:4px 0 8px"><b>KPI tháng ' + Number(thang.slice(5)) + ":</b> " + (r.can.length - r.chua.length) + "/" + r.can.length + " người đã nộp, hạn " + dmKPI(hanKPI(thang, c)) + ". Chưa nộp: " + anChu(r.chua.map(([m, g]) => g.ten || m).join(", ")) + '. <a href="' + WEB + '#kpi">Mở KPI</a></p>';
  } catch (e) { console.error(e); return ""; }
}
function nhacDiemDanh() {
  const gio = Utilities.formatDate(new Date(), "Asia/Ho_Chi_Minh", "HH:mm").split(":").map(Number), n = lanNhac(gio[0] * 60 + gio[1]);
  if (gio[0] >= 7) try { duyetCong().thang.forEach(ghiTrangCong); } catch (e) { console.error(e); }   // công giáo viên vừa báo; hỏng thì vẫn nhắc điểm danh như thường
  if (!n) return;
  const nay = homNayVN();
  const p = PropertiesService.getScriptProperties(), khoa = nay + "_" + n.ma, da = JSON.parse(p.getProperty("DD-" + nay) || "{}"), dau = n.ma + n.lan;
  if (da[dau]) return;                                       // lần này đã xử lý xong
  const tkb = cauHinhTKB(), thu = THU_MA[new Date(nay + "T12:00:00+07:00").getUTCDay()];
  const cs = Object.keys(tkb).filter(k => ((tkb[k] || {})[n.ma] || {})[thu]).map(gonCS);
  if (cs.length && !lopNghi(nay)) {
    const hvs = docBang("hocvien"), dd = {}, thu = dsThu(), ca = boThu(caTrongNgay(nay), thu).filter(c => c.ca === n.ma && c.cong !== 0), anh = Session.getEffectiveUser().getEmail(); docBang("diemdanh").forEach(([m, f]) => { dd[m] = f; });
    const thieu = cs.filter(k => !daDiemDanh(khoa, k, hvs, dd) && !ca.some(c => gonCS(c.coSo) === k && c.ddXong));
    let gvs = null;
    thieu.forEach(k => {
      const day = ca.filter(c => gonCS(c.coSo) === k && /@/.test(c.gv || "")).map(c => String(c.gv).toLowerCase());
      if (!day.length && n.lan === 1 && !gvs) gvs = docBang("giaovien").map(([m]) => m).filter(m => /@/.test(m) && thu.indexOf(m) < 0);
      const toi = (day.length ? day : n.lan === 1 ? gvs : []).concat(n.lan === 2 || (!day.length && !gvs.length) ? [anh] : []).filter((m, i, a) => a.indexOf(m) === i);
      const ten = GIO_CA[n.ma][0].toLowerCase() + " nay, " + k;
      MailApp.sendEmail({ to: toi[0], bcc: toi.slice(1).join(","), name: "Lớp vẽ Thạch Thất", subject: "Chưa điểm danh: ca " + ten,
        body: "Ca " + ten + " chưa điểm danh.\n" + (day.length ? "Em vào điểm danh giúp anh nhé, xong thì bấm “Xong điểm danh”." : "Ca này chưa xếp người dạy trên web. Bạn nào đang đứng lớp thì điểm danh giúp anh.") + "\n\n" + WEB + "#diem-danh" });
    });
  }
  da[dau] = 1; p.setProperty("DD-" + nay, JSON.stringify(da));
  Object.keys(p.getProperties()).filter(k => /^DD-/.test(k) && k < "DD-" + nay).forEach(k => p.deleteProperty(k));
}
// Chạy một lần để bật nhắc điểm danh. Chạy lại không tạo trùng.
function batNhacDiemDanh() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === "nhacDiemDanh").forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("nhacDiemDanh").timeBased().everyMinutes(15).create();
}

// Chạy một lần sau khi dán mã: tạo thư mục gốc và in đường dẫn.
function caiDat() { const u = "https://drive.google.com/drive/folders/" + thuMucGoc(); console.log(u); return u; }
