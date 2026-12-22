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
    const hid = String(d.hid || ""), anh = Array.isArray(d.anh) ? d.anh : [];
    if (!/^[\w-]{1,128}$/.test(hid)) return loi("Không rõ bài tập.");
    if (!anh.length || anh.length > TOI_DA_MOI_LAN) return loi("Mỗi lần gửi từ 1 đến " + TOI_DA_MOI_LAN + " ảnh.");
    const mail = nguoiGui(String(d.token || ""));
    if (!mail) return loi("Phiên đăng nhập hết hạn. Tải lại web rồi gửi lại.");
    const hv = docWeb("hocvien/" + encodeURIComponent(mail), d.token), bai = hv && docWeb("baitap/" + hid, d.token);
    if (!hv || !bai) return loi("Không tìm thấy bài tập này trong tài khoản của em.");
    const cho = bai.choHv || [], coSo = bai.coSo || "", khoaHV = (bai.khoaHV || []).map(Number).filter(Boolean);
    const namHv = Number(hv.namSinh || String(hv.ngaySinh || "").slice(0, 4)) || 0;
    if ((cho.length && cho.indexOf(mail) < 0) || (coSo && String(hv.coso || "").indexOf(coSo) < 0) || (!cho.length && khoaHV.length && khoaHV.indexOf(namHv) < 0)) return loi("Bài này không giao cho em.");
    const tep = anh.map(giaiAnh);
    if (tep.some(x => !x)) return loi("Có ảnh không đọc được. Chọn ảnh khác nhé.");

    const khoa = LockService.getScriptLock(); khoa.waitLock(25000);
    let thuMuc, thuMucHv, daCo;
    const mon = monCua(bai), dauBai = Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, hid)).slice(0, 40);
    try {
      thuMucHv = thuMucHocVien(mail, hv.ten);
      thuMuc = thuMucCon(thuMucHv, "mon", mail + "|" + mon, mon);
      daCo = (Drive.Files.list({ q: "'" + thuMuc + "' in parents and trashed=false and appProperties has { key='bai' and value='" + dauBai + "' }", pageSize: 50, fields: "files(id)" }).files || []).length;
    } finally { khoa.releaseLock(); }
    if (daCo + tep.length > TOI_DA_MOI_BAI) return loi("Bài này đã đủ " + TOI_DA_MOI_BAI + " ảnh. Nhắn anh chị nếu cần gửi thêm.");
    const luc = ngayVN("dd-MM-yyyy HH'h'mm"), nhan = (sach(hv.ten) || mail) + " - " + luc + " - " + (sach(bai.ten) || "Bài tập");   // tải ảnh về vẫn biết của ai, ngày nào, bài nào
    tep.forEach((b, i) => Drive.Files.create({ name: nhan + " - " + (daCo + i + 1) + ".jpg", parents: [thuMuc], appProperties: { bai: dauBai } }, Utilities.newBlob(b, "image/jpeg"), { fields: "id" }));
    // Tên thư mục ghi ngày nộp gần nhất: mở Drive là thấy ngay ai vừa nộp, nộp môn gì
    doiTen(thuMucHv, (sach(hv.ten) || mail) + " · nộp " + ngayVN()); doiTen(thuMuc, mon + " · " + ngayVN());
    ghiNhatKy(hv.ten || mail, mon + ": " + (bai.ten || "Bài tập"), tep.length);
    return tra({ ok: true, thuMuc: "https://drive.google.com/drive/folders/" + thuMucHv, soAnh: tep.length });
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
// Đọc dữ liệu web bằng chính quyền của học viên, nên luật bảo mật của web vẫn áp dụng.
function docWeb(duong, token) {
  const r = UrlFetchApp.fetch("https://firestore.googleapis.com/v1/projects/" + DU_AN + "/databases/(default)/documents/" + duong, { headers: { Authorization: "Bearer " + token }, muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) return null;
  const f = JSON.parse(r.getContentText()).fields || {}, o = {};
  return giaiTruong(f);
}
function giaiTruong(f) {
  const v1 = v => v.stringValue !== undefined ? v.stringValue : v.integerValue !== undefined ? Number(v.integerValue) : v.doubleValue !== undefined ? v.doubleValue : v.booleanValue;
  const o = {}; Object.keys(f || {}).forEach(k => { o[k] = f[k].arrayValue ? (f[k].arrayValue.values || []).map(v1) : v1(f[k]); }); return o;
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
// shortcut: mỗi ngày chứa khoảng 100 lượt nộp (giới hạn 9 KB của Google), đông hơn thì chuyển sang bảng tính.
function ghiNhatKy(ten, bai, soAnh) {
  const khoa = LockService.getScriptLock();
  try {
    khoa.waitLock(10000);
    const p = PropertiesService.getScriptProperties(), k = "NK-" + homNayVN(), ds = JSON.parse(p.getProperty(k) || "[]");
    ds.push([Utilities.formatDate(new Date(), "Asia/Ho_Chi_Minh", "HH:mm"), String(ten).slice(0, 40), String(bai).slice(0, 40), soAnh]);
    p.setProperty(k, JSON.stringify(ds));
  } catch (e) { console.error(e); } finally { khoa.releaseLock(); }
}
function guiBaoCaoNgay() {
  const p = PropertiesService.getScriptProperties(), nay = homNayVN(), ds = JSON.parse(p.getProperty("NK-" + nay) || "[]");
  const ban = ds.map(d => d[1]).filter((t, i, a) => a.indexOf(t) === i).length, ngay = nay.split("-").reverse().slice(0, 2).join("/");
  const an = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]), o = 'style="padding:8px 12px;border-bottom:1px solid #ddd;text-align:left"';
  MailApp.sendEmail({ to: Session.getEffectiveUser().getEmail(), subject: "Bài nộp " + ngay + ": " + ban + " bạn, " + ds.length + " lượt",
    htmlBody: ds.length ? '<table style="border-collapse:collapse;font-family:sans-serif"><tr>' + ["Giờ", "Học viên", "Bài", "Số ảnh"].map(t => "<th " + o + ">" + t + "</th>").join("") + "</tr>" + ds.map(d => "<tr>" + d.map(x => "<td " + o + ">" + an(x) + "</td>").join("") + "</tr>").join("") + "</table>" : "Hôm nay chưa có bạn nào nộp bài qua web." });
  Object.keys(p.getProperties()).filter(k => /^NK-/.test(k) && k < "NK-" + nay).forEach(k => p.deleteProperty(k));
}
// Chạy một lần để bật mail mỗi tối. Chạy lại không tạo trùng.
function batBaoCaoNgay() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === "guiBaoCaoNgay").forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("guiBaoCaoNgay").timeBased().everyDays(1).atHour(GIO_BAO_CAO).inTimezone("Asia/Ho_Chi_Minh").create();
}

// Chạy một lần sau khi dán mã: tạo thư mục gốc và in đường dẫn.
function caiDat() { const u = "https://drive.google.com/drive/folders/" + thuMucGoc(); console.log(u); return u; }
