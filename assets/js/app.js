import { createSessionData } from "./session-data.js?v=20261014audit1";
import { giaoCho, khoaCua, tenKhoa, nhanKhoa, KHOA_CHINH, namThiCua, ngayThiKhoa } from "./giao-bai.js?v=20261222thi";
// Mốc thi của một học viên: ngày chung, năm theo khoá (2K9 → 2027, 2K10 → 2028…)
const ngayThiHV = hv => ngayThiKhoa(hv, (MUC_TIEU.ngayThi[khoiOf(hv)] || MUC_TIEU.ngayThi["Khối H"]).slice(5), NAM_THI);
import { MAU_DE, veDe, xuatDe } from "./de-thi.js?v=20261221khoa";
import { DRIVE_BAI_TAP, NOP_DRIVE_URL, NOP_DRIVE_THU_MUC, la2K9, driveURL } from "./drive-bai-tap.js?v=20261021drive";
import { taoTinhDiem, cachXet, chuyenKhoi, taoDiemNhanh } from "./diem-do.js?v=20261225e";
import { taoKiemBai, theTienDoEm, gomBai, tinhChoEm, loaiBai, LOAI_BAI as TEN_LOAI_BT, baiMoiNop, ngayVNCua } from "./kiem-bai.js?v=20261224f";
import { buoiCuaLop, buoiHomNay, maBuoi, veRoi, nhacHoc, nhacKipBai, bayNgay, suKienLich, linkGoogleLich, tepLich, tuDonHocThu } from "./nhac-hoc.js?v=20261222kip";
import { tinhNghi, goiYBai, nhacNghi, meoNgay } from "./dieu-chinh.js?v=20261222loi";
import { tinhCham } from "./nhac-cham.js?v=20261224b";
import { dangNghi, sapNghi, dotNghi, ngayTrongNghi, datNghi, hocLai, nhanNghi, congNgay } from "./tam-nghi.js?v=20261223";
import { loiNhanAnh, buoiCua } from "./loi-nhan.js?v=20261222mot";
import { batDay, trangThaiDay } from "./day-tb.js?v=20261222";
import { maPin, laPinNgan, fbTrongNhom, nhungFacebook, layPin } from "./lien-ket.js?v=20261221";
import { ngayVietNam, ngaySinhHopLe, hienNgaySinh, denSinhNhat } from "./sinh-nhat.js?v=20261011birthday";
// =====================================================================
//  LOGIC CỦA WEB — thường không cần sửa file này.
//  Nội dung (liên hệ, lịch thi, thời gian biểu, ảnh) nằm ở data/noi-dung.js
// =====================================================================
import { firebaseConfig, ADMIN_EMAIL, EMAIL_NHAN_THONG_BAO } from "../../config/firebase-config.js?v=20261009b";
import { FILE_LIMITS, FILE_TYPES, fileExt, fileSize, validateFiles, attachmentStorage, uploadError, validAttachmentPath } from "./attachments.js?v=20261009b";
import { MON_HOC } from "../../data/mon-hoc.js?v=20261222gop";
import { GIAO_TRINH_MAU as GT_LO_TRINH } from "../../data/giao-trinh-mau.js?v=20261010bf";
import { createResourceWorkspace, ADVANCED_SEEDS } from "./resource-workspace.js?v=20261223a";
import { createResourceCache } from "./resource-cache.js?v=20261013resourceFast";
import { soSanhTenHocVien } from "./ten-hoc-vien.js?v=20261010bs";
import { GO_KHOI_CA, thuocDanhSachCa, hayHocCa } from "./danh-sach-ca.js?v=20261223a";
import * as vanTay from "./van-tay.js?v=20261013removed";
import { NOI_QUY, NOI_QUY_BAN, LIEN_HE, NAM_THI, LICH_THI, BO_LOC_TRUONG, CA_HOC, THOI_GIAN_BIEU, BAI_VE, BANG_VANG, TRUONG, MUC_TIEU, GIAO_VIEN, VIDEO_BIA, BAI_NOI_BAT, THANH_TUU_TRAO, XP_THUONG, AVATAR, SO_DU_THI, HOA_CU, BAN_TIN, SAN_PHAM, LICH_THI_CAP_NHAT, DO_MANG, MANG_XA_HOI } from "../../data/noi-dung.js?v=20261225q";
// Mở từ biểu tượng app: nạp sẵn phần giáo trình (có trong bộ nhớ máy) rồi mới dựng trang, để khung hình đầu tiên đã đủ nội dung.
// Nếu để nạp sau, trang vẽ lại vài lần đúng lúc logo của máy đang mờ đi nên logo bị khựng. Chờ tối đa 1,2 giây.
const moTuBieuTuong = matchMedia("(display-mode: standalone)").matches || /[?&]app=1/.test(location.search);
const buoiSan = moTuBieuTuong ? await Promise.race([import("./theo-buoi.js?v=20261226g").catch(() => null), new Promise(r => setTimeout(r, 1200, null))]) : null;
document.documentElement.classList.remove("cho-app");

// Firebase được tải riêng, để phần giới thiệu vẫn chạy kể cả khi mạng chậm hoặc chưa cấu hình.
const FB = "https://www.gstatic.com/firebasejs/10.12.2/";
let initializeApp, getAuth, onAuthStateChanged, signOut;
let createUserWithEmailAndPassword, signInWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail, updateProfile, GoogleAuthProvider, signInWithPopup, linkWithPopup, unlink;
let getDocsFromServer, getFirestore, initializeFirestore, persistentLocalCache, persistentMultipleTabManager, collection, doc, getDoc, getDocFromCache, setDoc, addDoc, deleteDoc, writeBatch, onSnapshot, query, orderBy, where, limit, deleteField;
// Vai trò: isAdmin = quản lý (toàn quyền); isTeacher = giáo viên hoặc quản lý; approved = học viên đã duyệt.
// Khai báo ở đầu file để các phần trang chủ (bài vẽ, bản tin) biết ai đang xem ngay từ đầu.
let user = null, mail = "", isAdmin = false, isTeacher = false, approved = false, needVerify = false;
// Bài vẽ anh chị đăng trên web (Firestore: baive). Bài được quản lý chọn Top 1–5 thì thành "bài nổi bật".
let TIENBO_DONG = [];   // bài đầu cạnh bài gần đây (baive có kieu "tienbo"): mục riêng, không lẫn vào phòng tranh hay điểm thưởng
let BAIVE_DONG = [], BANTIN_DONG = [], baiVeLoi = false, banTinLoi = false, gallerySig = "", baiHen = 0;
// Biệt danh mặc định theo người vẽ trong danh sách giáo viên (ví dụ Cường: "Giáo viên Hình hoạ · Dạy tượng"); bài đăng không ghi biệt danh riêng thì dùng mặc định này
const GV_GOC = GIAO_VIEN.map(g => ({ ...g }));   // ảnh chân dung mặc định theo tên, khi danh sách trên máy chủ chưa có
const biDanhCua = b => b.biDanh || (GIAO_VIEN.find(g => g.ten === b.hocVien) || {}).biDanh || "";
const NB_DONG = () => BAIVE_DONG.filter(b => (b.hang >= 1 && b.hang <= 5) || b.mau).map(b => ({ ...b, ngay: b.ngayTop || b.ngay, dong: true }));
const nbAll = () => [...BAI_NOI_BAT, ...NB_DONG()];
async function loadFirebase() {
  const [a, au, fs] = await Promise.all([import(FB + "firebase-app.js"), import(FB + "firebase-auth.js"), import(FB + "firebase-firestore.js")]);
  ({ initializeApp } = a);
  ({ getAuth, onAuthStateChanged, signOut,
     createUserWithEmailAndPassword, signInWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail, updateProfile, GoogleAuthProvider, signInWithPopup, linkWithPopup, unlink } = au);
  ({ getDocsFromServer, getFirestore, initializeFirestore, persistentLocalCache, persistentMultipleTabManager, collection, doc, getDoc, getDocFromCache, setDoc, addDoc, deleteDoc, writeBatch, onSnapshot, query, orderBy, where, limit, deleteField } = fs);
  bocNhatKy();
}

/* ---------- Nhật ký sửa: ghi lại ai thêm/sửa/xoá dữ liệu quan trọng, kèm bản trước và sau ----------
   Chỉ ghi thao tác của giáo viên/quản lý. Quản lý xem và khôi phục ở Vận hành → Nhật ký sửa. */
const NK_BANG = new Set(["hocvien", "giaovien", "nhanxet", "diemdanh", "baitap", "giaotrinh", "lichnhac", "tiendo", "xephang", "baive", "bantin", "kho", "thongbao",
  "congviec", "doiten", "caday", "trucnhat", "thithu", "thithubai", "suco", "bangiao", "kiemtra", "doica", "luongdc", "bangluong", "suacong", "admins"]);
const nkGoc = {};
const nkCan = ref => isTeacher && ref && ref.parent && !ref.parent.parent && NK_BANG.has(ref.parent.id) && !String(ref.id).startsWith("_");
const nkJson = d => { try { const t = JSON.stringify(d); return t.length > 600000 ? "(quá lớn)" : t; } catch (e) { return "(quá lớn)"; } };
async function nkTruoc(ref) {
  // Các tài liệu đang xem đã có trong SDK: không đọc lại mạng trước mỗi lần lưu.
  try { const d = await getDocFromCache(ref); if (!d.metadata?.hasPendingWrites) return d.exists() ? d.data() : null; } catch {}
  try { const d = await nkGoc.getDoc(ref); return d.exists() ? d.data() : null; } catch { return undefined; }
}
let gtVuaGhi = null;   // sửa một bài giáo trình thì mở nghe trực tiếp để gói lại cho học viên
function nkGhi(ref, loai, truoc, sau, gop) {
  if (ref.parent.id === "giaotrinh") gtVuaGhi?.();
  if (truoc === undefined) return; // không đọc được bản trước (thiếu quyền/mạng) thì bỏ qua, không chặn thao tác chính
  nkGoc.addDoc(nkGoc.collection(db, "nhatky"), { col: ref.parent.id, ma: ref.id, loai, gop: !!gop, truoc: truoc ? nkJson(truoc) : "", sau: sau ? nkJson(sau) : "",
    ai: mail, ten: (user && user.displayName) || "", luc: Date.now() }).catch(() => {});
}
function bocNhatKy() {
  if (nkGoc.setDoc) return;
  Object.assign(nkGoc, { setDoc, deleteDoc, addDoc, getDoc, collection, writeBatch });
  setDoc = async (ref, data, opt) => {
    if (!nkCan(ref)) return nkGoc.setDoc(ref, data, opt);
    const truoc = await nkTruoc(ref), kq = await nkGoc.setDoc(ref, data, opt);
    nkGhi(ref, truoc ? "sua" : "tao", truoc, data, opt && opt.merge); return kq;
  };
  deleteDoc = async ref => {
    if (!nkCan(ref)) return nkGoc.deleteDoc(ref);
    const truoc = await nkTruoc(ref), kq = await nkGoc.deleteDoc(ref);
    if (truoc) nkGhi(ref, "xoa", truoc, null); return kq;
  };
  addDoc = async (col, data) => { const ref = await nkGoc.addDoc(col, data); if (nkCan(ref)) nkGhi(ref, "tao", null, data); return ref; };
  writeBatch = d => {
    const b = nkGoc.writeBatch(d), ops = [];
    const w = { set(ref, data, opt) { b.set(ref, data, opt); ops.push([ref, data, opt]); return w; },
      update(ref, data) { b.update(ref, data); ops.push([ref, data, { merge: true }]); return w; },
      delete(ref) { b.delete(ref); ops.push([ref, null]); return w; },
      async commit() {
        const can = ops.filter(o => nkCan(o[0])), truoc = await Promise.all(can.map(o => nkTruoc(o[0])));
        const kq = await b.commit();
        can.forEach((o, i) => { if (o[1] === null) { if (truoc[i]) nkGhi(o[0], "xoa", truoc[i], null); } else nkGhi(o[0], truoc[i] ? "sua" : "tao", truoc[i], o[1], o[2] && o[2].merge); });
        return kq;
      } };
    return w;
  };
}

const $ = s => document.querySelector(s);
// Ảnh bài vẽ lưu dạng chữ base64 rất dài. Đổi một lần sang địa chỉ blob để vẽ lại danh sách không phải đọc lại từng ảnh.
const anhBlob = new Map();
function anhNhe(u) {
  if (!u || u.length < 20000 || !/^data:image\/[\w+]+;base64,/.test(u)) return u || "";
  let b = anhBlob.get(u);
  if (!b) { try { const i = u.indexOf(","), t = atob(u.slice(i + 1)), a = new Uint8Array(t.length); for (let k = 0; k < t.length; k++) a[k] = t.charCodeAt(k);
    b = URL.createObjectURL(new Blob([a], { type: u.slice(5, u.indexOf(";")) })); anhBlob.set(u, b); } catch (e) { return u; } }
  return b;
}
// Máy đã bật khoá vân tay: che nội dung ngay khi web mở, trước khi dữ liệu đã lưu kịp hiện ra
vanTay.khoiDong({ dangXuat: () => document.getElementById("btn-switch")?.click() });
// Trợ lý (chat + nhắc việc) tải riêng, không làm chậm trang
// Cho trình duyệt vẽ giao diện trước khi chạy các tác vụ phụ lúc mở app.
const sauKhungDau = fn => requestAnimationFrame(() => requestAnimationFrame(() => {
  // Mở từ biểu tượng app: chờ logo của máy mờ hẳn (khoảng nửa giây) rồi mới chạy việc phụ, kẻo logo khựng
  if (moTuBieuTuong && performance.now() < 4000) setTimeout(fn, 900);
  else if ("requestIdleCallback" in window) window.requestIdleCallback(fn, { timeout: 2000 });
  else setTimeout(fn, 150);
}));
const troLyPromise = new Promise(resolve => sauKhungDau(() => resolve(import("./tro-ly.js?v=20261226d"))))
  .catch(e => console.warn("Chưa tải được trợ lý", e));
// Vận hành lớp: chỉ tải khi đã đăng nhập vào học
let vanHanhP = null, vanHanhM = null;
let tacVuP = null, tacVuM = null;
const taiTacVu = () => tacVuP ||= import("./tac-vu.js?v=20261014audit1").then(m => tacVuM = m).catch(e => { tacVuP = null; console.warn("Chưa tải được phần tác vụ", e); });
const taiVanHanh = () => vanHanhP ||= import("./van-hanh.js?v=20261225q").then(m => vanHanhM = m).catch(e => { vanHanhP = null; console.warn("Chưa tải được phần vận hành", e); });
window.__appOk = true;
document.querySelectorAll(".slow-bar").forEach(el => el.remove());

/* ---------- Thông báo nhỏ ở cuối màn hình: luôn cho người dùng biết đã lưu hay chưa ---------- */
function toast(text, kind = "") {
  let t = document.getElementById("toast");
  if (!t) {
    t = document.createElement("div"); t.id = "toast"; t.setAttribute("role", "status"); t.setAttribute("aria-live", "polite");
    document.body.appendChild(t);
  }
  t.onclick = () => t.hidden = true;
  t.textContent = text; t.className = kind; t.hidden = false;
  clearTimeout(toast.h); toast.h = setTimeout(() => t.hidden = true, kind === "err" ? 6000 : 2800);
}
/* ---------- Nút Quay lại (điện thoại) đóng cửa sổ đang mở thay vì rời trang ---------- */
// mo(dong): gọi lúc mở một lớp phủ; trả về hàm tha(diLink) để gọi khi lớp được đóng bằng nút ✕, Esc…
const lopMo = []; let boQuaPop = 0;
function voiQuayLai(dong) {
  const id = Date.now() + Math.random(); lopMo.push({ id, dong });
  try { history.pushState({ lop: id }, ""); } catch (e) {}
  return diLink => {
    const i = lopMo.findIndex(x => x.id === id); if (i < 0) return; lopMo.splice(i, 1);
    // Đóng vì bấm link sang mục khác: giữ lịch sử để không hủy bước chuyển trang
    if (!diLink && history.state && history.state.lop === id) { boQuaPop++; history.back(); }
  };
}
addEventListener("popstate", () => { if (boQuaPop) { boQuaPop--; return; } const l = lopMo.pop(); if (l) l.dong(); });
/* ---------- Mất mạng: báo rõ, không để người dùng tưởng web hỏng ---------- */
function netBar() {
  let b = document.getElementById("net-bar");
  if (!b) { b = document.createElement("div"); b.id = "net-bar"; b.setAttribute("role", "status"); document.body.prepend(b); }
  b.textContent = "Đang mất mạng. Em vẫn xem được những gì đã mở; việc em vừa làm sẽ tự lưu khi có mạng lại (đừng đóng trang).";
  b.hidden = navigator.onLine;
}
addEventListener("offline", netBar);
addEventListener("online", () => { netBar(); toast("Đã có mạng lại."); });
if (!navigator.onLine) netBar();
/* ---------- Lỗi bất ngờ: báo và cho tải lại, không để trang "đứng hình" ---------- */
addEventListener("error", e => {
  if (!e.filename || !e.filename.includes(location.host)) return;
  toast("Có lỗi nhỏ trên trang. Chạm vào đây để tải lại.", "err");
  $("#toast").onclick = () => location.reload();
});
/* ---------- Mở tức thì ở lần sau + dùng được khi mạng yếu ---------- */
if ("serviceWorker" in navigator && (location.protocol === "https:" || ["localhost", "127.0.0.1"].includes(location.hostname)) && !/[?&]khongcache/.test(location.search)) {
  let swRegistration = null, lastUpdateCheck = 0, editedForm = false, reloading = false, coBanMoi = false, chamCuoi = 0;
  const banTrang = new URL(import.meta.url).searchParams.get("v"), banWorker = () => { const w = navigator.serviceWorker.controller; return w ? new URL(w.scriptURL).searchParams.get("v") : ""; };
  ["pointerdown", "keydown"].forEach(t => addEventListener(t, () => { chamCuoi = Date.now(); }, { passive: true, capture: true }));
  const hadController = !!navigator.serviceWorker.controller;
  document.addEventListener("input", e => { if (e.target.closest?.("form")) editedForm = true; }, { passive: true });
  const canReload = () => !editedForm && !document.activeElement?.matches("input,textarea,select,[contenteditable=true]")
    && !document.querySelector('.hop-ov, form button[type="submit"]:disabled, form button:not([type]):disabled');
  // Tự tải lại khi vừa mở, khi không ai bấm gì 20 giây, hoặc khi app đang ở nền. Đang bấm dở thì chỉ hiện dòng báo
  const ranh = () => canReload() && (performance.now() < 15000 || document.hidden || Date.now() - chamCuoi > 20000);
  // Bản đang chạy trên web nằm ở ban.txt (pages.yml ghi lúc đưa lên). Khác bản đang mở thì cài bản đó rồi tải lại: app cài trên màn hình chính luôn mở bản đã lưu nên không tự biết có bản mới
  const xemBan = async () => {
    const r = await fetch("ban.txt?t=" + Date.now(), { cache: "no-store" }), ban = r.ok ? (await r.text()).trim() : "";
    if (!/^[0-9a-f]{8}$/.test(ban) || ban === banTrang) return;
    let cu = {}; try { cu = JSON.parse(sessionStorage.getItem("lvkv-ban") || "{}"); } catch (e) {}
    if (cu.ban === ban && Date.now() - cu.luc < 18e4) return;   // vừa thử bản này rồi: chờ 3 phút, tránh tải lại vòng tròn
    try { sessionStorage.setItem("lvkv-ban", JSON.stringify({ ban, luc: Date.now() })); } catch (e) { return; }
    coBanMoi = true;
    if (banWorker() === ban) return taiBanMoi();
    swRegistration = await navigator.serviceWorker.register("sw.js?v=" + ban, { updateViaCache: "none" });
  };
  const checkUpdate = () => {
    if (!swRegistration || !navigator.onLine || document.hidden || Date.now() - lastUpdateCheck < 60000) return;
    lastUpdateCheck = Date.now();
    swRegistration.update().catch(() => {}); xemBan().catch(() => {});
  };
  const reload = () => { if (reloading) return; reloading = true; location.reload(); };
  navigator.serviceWorker.addEventListener("controllerchange", () => { if ((hadController || coBanMoi) && !reloading && banWorker() !== banTrang) taiBanMoi(); });
  function taiBanMoi() {
    coBanMoi = true; if (ranh()) return reload();
    let banner = document.getElementById("app-update");
    if (!banner) {
      banner = document.createElement("div"); banner.id = "app-update"; banner.className = "slow-bar"; banner.setAttribute("role", "status");
      const message = document.createElement("span"); message.textContent = "Có bản mới. Xong việc đang làm thì bấm tải lại. ";
      const button = document.createElement("button"); button.type = "button"; button.className = "btn small"; button.textContent = "Tải bản mới"; button.onclick = reload;
      banner.append(message, button); document.body.prepend(banner);
    }
  }
  const register = () => navigator.serviceWorker.register("sw.js?v=20261222day", { updateViaCache: "none" })
    .then(reg => { swRegistration = reg; checkUpdate(); }).catch(() => {});
  sauKhungDau(register); // Kiểm tra bản mới sau khung hình đầu, không chờ ảnh/video.
  addEventListener("online", checkUpdate);
  addEventListener("pageshow", checkUpdate);
  document.addEventListener("visibilitychange", () => { if (document.hidden && coBanMoi && banWorker() !== banTrang && canReload()) return reload(); checkUpdate(); });
  setInterval(checkUpdate, 6e5);   // máy tính để mở cả buổi
}

/* ---------- Đo tốc độ: mở web kèm ?chandoan=1 để xem từng bước mất bao lâu ---------- */
const DIAG = /[?&]chandoan/.test(location.search);
const T0 = performance.now();
const diagLines = [];
function mark(label, since = T0) {
  if (!DIAG) return;
  const ms = Math.round(performance.now() - since);
  diagLines.push(`${label}: ${ms >= 1000 ? (ms / 1000).toFixed(1) + " giây" : ms + " ms"}`);
  let box = document.getElementById("diag");
  if (!box) {
    box = document.createElement("pre"); box.id = "diag";
    box.style.cssText = "position:fixed;left:8px;right:8px;bottom:8px;z-index:99;max-height:45vh;overflow:auto;margin:0;padding:10px 12px;background:#111;color:#9f9;font:12px/1.5 monospace;border-radius:8px;white-space:pre-wrap";
    document.body.appendChild(box);
  }
  box.textContent = "ĐO TỐC ĐỘ (chụp màn hình gửi Claude)\n" + navigator.userAgent.slice(0, 90) + "\n" + diagLines.join("\n");
}
/* ---------- Báo lỗi máy chủ rõ ràng, không để người dùng "đứng hình" ---------- */
function serverIssue(e) {
  const code = (e && e.code) || "";
  const msg = String((e && e.message) || "");
  let text;
  if (/does not exist|not-found/i.test(code + " " + msg) && /database/i.test(msg))
    text = "Máy chủ dữ liệu chưa được tạo. Anh chị vào Firebase → Firestore Database → bấm Tạo cơ sở dữ liệu.";
  else if (code === "permission-denied")
    text = isAdmin ? "Máy chủ từ chối: luật bảo mật chưa đúng. Anh chị vào Firebase → Firestore → Quy tắc, dán lại luật mới rồi bấm Xuất bản."
                   : "Tài khoản này chưa có quyền làm việc đó. Nếu em đã được anh chị duyệt, hãy tải lại trang.";
  else if (code === "unavailable" || /offline|network/i.test(code + msg))
    text = "Mạng đang chập chờn nên chưa lưu được. Kiểm tra wifi/4G rồi thử lại.";
  else if (code === "timeout")
    text = "Kết nối dữ liệu chậm · Web đang tự thử lại.";
  else if (code === "failed-precondition")
    text = "Máy chủ chưa sẵn sàng. Anh chị kiểm tra Firestore Database đã được tạo chưa.";
  else text = "Có lỗi khi kết nối máy chủ" + (code ? " (mã: " + code + ")" : "") + ". Tải lại trang rồi thử lại.";
  let bar = document.getElementById("server-issue");
  if (!bar) {
    bar = document.createElement("div"); bar.id = "server-issue"; bar.setAttribute("role", "alert");
    bar.innerHTML = `<span></span><button type="button" aria-label="Đóng">✕</button>`;
    bar.querySelector("button").onclick = () => bar.hidden = true;
    document.body.prepend(bar);
  }
  bar.dataset.issueCode = code;
  bar.querySelector("span").textContent = text; bar.hidden = false;
  clearTimeout(serverIssue.dismiss);
  if (code === "timeout") serverIssue.dismiss = setTimeout(() => { if (bar.dataset.issueCode === "timeout") bar.hidden = true; }, 10000);
  mark("✗ " + text);
}
// Đo thời gian chờ máy chủ của mọi thao tác ghi
const timed = (label, p) => { const t = performance.now(); Promise.resolve(p).then(() => mark("✓ " + label, t), e => { mark("✗ LỖI " + label, t); serverIssue(e); }); return p; };
addEventListener("load", () => mark("Trang tải xong"));
const $$ = s => Array.from(document.querySelectorAll(s));
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// Link người dùng nhập: chỉ nhận https:// (chặn javascript:, data:…)
const linkAnToan = u => /^https:\/\/[^\s"'<>]+$/i.test(String(u || "").trim()) ? String(u).trim() : "";
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
/* Public content renders from the last snapshot while Firebase connects. */
const PUBLIC_CACHE_KEY = "lvkv-public-content-v1";
const publicCached = store.get(PUBLIC_CACHE_KEY, null);
if (publicCached && Date.now() - publicCached.luc < 86400000) {
  if (Array.isArray(publicCached.baive)) BAIVE_DONG = publicCached.baive;
  if (Array.isArray(publicCached.tienbo)) TIENBO_DONG = publicCached.tienbo;
  if (Array.isArray(publicCached.bantin)) BANTIN_DONG = publicCached.bantin;
  if (Array.isArray(publicCached.doingu)) GIAO_VIEN.splice(0, GIAO_VIEN.length, ...publicCached.doingu);
}
let publicCacheTimer = 0, congKhaiCoSan = false;   // congKhaiCoSan: đã khôi phục đủ nội dung công khai từ máy
const publicLiveSections = new Set();
const publicImageDB = new Promise(resolve => {
  if (!window.indexedDB) return resolve(null);
  try {
    const request = indexedDB.open("lvkv-public-images", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("snapshots");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => resolve(null);
    request.onblocked = () => resolve(null);
  } catch (e) { resolve(null); }
});
const publicContentReady = publicImageDB.then(database => new Promise(resolve => {
  if (!database) return resolve();
  try {
    const request = database.transaction("snapshots").objectStore("snapshots").get("content");
    request.onsuccess = () => {
      const cache = request.result;
      if (!cache || Date.now() - cache.luc >= 86400000) return resolve();
      if (!publicLiveSections.has("baive") && Array.isArray(cache.baive)) { BAIVE_DONG = cache.baive; TIENBO_DONG = cache.tienbo || []; }
      if (!publicLiveSections.has("bantin") && Array.isArray(cache.bantin)) BANTIN_DONG = cache.bantin;
      if (!publicLiveSections.has("doingu") && Array.isArray(cache.doingu)) GIAO_VIEN.splice(0, GIAO_VIEN.length, ...cache.doingu);
      if (!publicLiveSections.has("xephang") && Array.isArray(cache.xephang)) try { apXepHang(cache.xephang); } catch (e) {}
      congKhaiCoSan = [cache.baive, cache.bantin, cache.xephang].every(Array.isArray);
      renderGallery(); renderBanTin(); renderGiaoVien(); veTienBo();
      dispatchEvent(new Event("baive-doi"));
      resolve();
    };
    request.onerror = () => resolve();
  } catch (e) { resolve(); }
}));
function savePublicContent(section) {
  if (section) publicLiveSections.add(section);
  clearTimeout(publicCacheTimer);
  publicCacheTimer = setTimeout(async () => {
    // Đợi đọc ảnh đã lưu trước khi ghi, tránh một mục về sớm xoá cache mục khác.
    await publicContentReady;
    const payload = { luc: Date.now(), baive: BAIVE_DONG, tienbo: TIENBO_DONG, bantin: BANTIN_DONG,
      doingu: GIAO_VIEN, xephang: xhDS };
    try {
      const json = JSON.stringify(payload);
      if (json.length < 1500000) try { localStorage.setItem(PUBLIC_CACHE_KEY, json); } catch (e) {}
      publicImageDB.then(database => {
        if (!database) return;
        try { const tx = database.transaction("snapshots", "readwrite"); tx.onerror = () => {}; tx.objectStore("snapshots").put(payload, "content"); } catch (e) {}
      });
    } catch (e) {}
  }, 300);
}

/* ---------- Tự lưu nháp biểu mẫu: lỡ tắt trang, mất mạng hay chuyển ứng dụng cũng không mất chữ đã gõ ---------- */
const formFields = form => Array.from(form.querySelectorAll("input[id], select[id], textarea[id]")).filter(i => i.type !== "checkbox" && i.type !== "hidden" && i.type !== "file");
const formValues = form => Object.fromEntries(formFields(form).map(i => [i.id, i.value]));
function fillForm(form, vals) {
  if (!vals) return;
  formFields(form).forEach(i => { if (vals[i.id] != null && vals[i.id] !== "") i.value = vals[i.id]; });
}
function keepDraft(form, keyFn) {
  let h;
  form.addEventListener("input", () => {
    clearTimeout(h);
    h = setTimeout(() => { const k = keyFn(); if (k) store.set(k, formValues(form)); }, 300);
  });
}
const dropDraft = k => { try { localStorage.removeItem(k); } catch (e) {} };
function copyText(text, statusEl, okMsg, selectEl) {
  const fallback = () => {
    const r = document.createRange(); r.selectNodeContents(selectEl);
    const s = getSelection(); s.removeAllRanges(); s.addRange(r);
    statusEl.textContent = "Đã chọn sẵn chữ, bấm giữ để sao chép.";
  };
  try { navigator.clipboard.writeText(text).then(() => statusEl.textContent = okMsg, fallback); } catch (e) { fallback(); }
}

/* ================= Điều hướng ================= */
const PAGES = ["goc-nghe-thuat", "tong-quan", "khoa-hoc", "ebook", "giao-trinh", "bai-tap", "theo-buoi", "tai-khoan", "duyet", "diem-danh", "lam-viec", "de-thi", "van-hanh"];
// Nhớ vị trí cuộn theo từng bước lịch sử: mở mục mới → lên đầu; bấm quay lại / tiến tới → về đúng chỗ đang xem
try { history.scrollRestoration = "manual"; } catch (e) {}
const viTriCuon = {}; let khoaCuon = null;
function khoaLichSu() {
  let k = history.state && history.state.k;
  if (!k) { k = Math.random().toString(36).slice(2, 10); try { history.replaceState({ ...(history.state || {}), k }, ""); } catch (e) {} }
  return k;
}
addEventListener("scroll", () => { if (khoaCuon) viTriCuon[khoaCuon] = scrollY; }, { passive: true });
// Điện thoại: nút Chì + chuông tự trượt ra mép khi cuộn xuống đọc, cuộn lên thì hiện lại (không che nội dung đang xem)
{ let yTruoc = scrollY;
  addEventListener("scroll", () => {
    const c = document.getElementById("tl-cum"), y = scrollY; if (!c) return;
    if (innerWidth > 760 || c.querySelector(".tl-khung:not([hidden])")) { c.classList.remove("tl-an"); yTruoc = y; return; }
    if (Math.abs(y - yTruoc) < 10) return;
    c.classList.toggle("tl-an", y > yTruoc && y > 160); yTruoc = y;
  }, { passive: true }); }
// Cuộn tới một mục rồi canh lại cho đúng: ảnh, bảng phía trên tải xong làm trang dài ra giữa chừng khiến mục bị "tụt".
// Trừ chiều cao thanh trên cùng đang ghim; người dùng chạm / cuộn thì thôi không canh nữa.
let cuonDang = null;   // chỉ một lệnh cuộn được sống: lệnh mới hoặc đổi trang thì huỷ lệnh cũ, không để hai lệnh kéo trang qua lại
function cuonToi(el, block = "start") {
  cuonDang?.abort(); if (!el) return; hienPhan(el);
  const lech = () => { let h = 0; document.querySelectorAll("body > nav, .acc-nav").forEach(n => { const st = getComputedStyle(n).position, b = n.getBoundingClientRect();
    if ((st === "sticky" || st === "fixed") && b.bottom > 0 && b.top < innerHeight / 4 && b.height < innerHeight / 3) h = Math.max(h, b.bottom); });
    const tc = $("#tc-phan"); if (tc && tc.offsetHeight && el.closest("#v-home > section")) h += tc.offsetHeight;   // điện thoại: thanh ba phần cũng dính ở đầu
    return h + 12; };
  const dich = () => { const b = el.getBoundingClientRect(); return block === "center" ? b.top + b.height / 2 - (innerHeight + lech()) / 2 : b.top - lech(); };
  const ac = cuonDang = new AbortController(); ["touchstart", "wheel", "keydown"].forEach(t => addEventListener(t, () => ac.abort(), { passive: true, signal: ac.signal }));
  // Mục ở xa hơn hai màn hình: tới thẳng, rồi trong 0,7 giây đầu giữ mục đứng yên từng khung hình trong lúc các phần phía trên vẽ xong.
  // Cuộn mượt qua cả nghìn điểm ảnh thì máy phải vẽ mọi thứ dọc đường và trang còn đổi chiều cao, nhìn như giật
  if (Math.abs(dich()) > innerHeight * 2) {
    const het = performance.now() + 700, giu = () => { if (ac.signal.aborted || !el.isConnected) return; const d = dich(); if (Math.abs(d) > 1) scrollBy({ top: d, behavior: "instant" }); if (performance.now() < het) requestAnimationFrame(giu); else canh(300); };
    return giu();
  }
  function canh(sau) { let lan = 0, sua = 0, yTruoc = -1;
    const kiem = () => { if (ac.signal.aborted) return; if (!el.isConnected || ++lan > 14 || sua >= 3) return ac.abort();   // khung đã vẽ lại (đổi môn, đổi trang) thì dừng
      const y = scrollY, d = dich(); if (y === yTruoc && Math.abs(d) > 24) { scrollBy({ top: d, behavior: "auto" }); sua++; } yTruoc = y; setTimeout(kiem, 180); };
    setTimeout(kiem, sau); }
  // Cuộn sau khi bố cục vẽ xong; ảnh / bảng phía trên tải xong làm trang dài ra thì canh lại khi trang đã đứng yên
  // (tối đa 3 lần, chỉ khi lệch > 24px, dừng ngay khi người dùng chạm hoặc cuộn) — không giật liên tục.
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (ac.signal.aborted || !el.isConnected) return;
    scrollBy({ top: dich(), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    canh(300);
  }));
}
window.__cuonToi = cuonToi;
/* Trang chủ chia 3 phần cho đỡ dài; mục Đăng ký luôn ở cuối. Bấm link tới mục nào thì phần chứa mục đó tự mở. */
const PHAN = [["noi", "Bài vẽ, bảng vàng"], ["lop", "Về lớp"], ["thi", "Điểm thi, lịch học"]];
function datPhan(p) {
  $$("#v-home > section[data-phan]").forEach(x => x.classList.toggle("phan-an", x.dataset.phan !== p));
  $$("#tc-phan [data-p], #nav-phan [data-p]").forEach(b => b.setAttribute("aria-pressed", b.dataset.p === p));
  dispatchEvent(new Event("resize"));   // vòng xoay ảnh đo lại khi vừa hiện ra
}
/* Điện thoại: mỗi mục gập còn một dòng tiêu đề, chạm để mở. Máy tính hiện đủ như cũ. */
const laDT = matchMedia("(max-width:640px)");
function gapMuc(s, moSan) {
  const dau = s && s.querySelector(":scope > .sec-head"); if (!dau) return;
  const ten = [...dau.querySelector("h2").childNodes].filter(x => x.nodeName !== "BUTTON").map(x => x.textContent).join("").trim(), nut = document.createElement("button");
  nut.type = "button"; nut.className = "gap-nut"; nut.setAttribute("aria-label", "Mở hoặc thu gọn: " + ten); dau.append(nut); s.classList.add("gap-duoc");
  const dat = mo => { s.classList.toggle("dang-gap", !mo); nut.setAttribute("aria-expanded", mo); if (mo) dispatchEvent(new Event("resize")); };
  s.moGap = () => dat(true); dat(moSan);
  dau.addEventListener("click", e => { if ((laDT.matches || s.classList.contains("gap-luon")) && !e.target.closest("a,input,select,button:not(.gap-nut)")) dat(s.classList.contains("dang-gap")); });
}
const GAP_SAN = ["moi-vao", "nganh-nghe", "lo-trinh", "truong-trung-nam"];
$$("#v-home > section[data-phan]").forEach(s => gapMuc(s, !GAP_SAN.includes(s.id)));   // mục chính mở sẵn; mục tra cứu dài thì gập trên điện thoại, chạm tiêu đề để mở
$$("[data-tiep]").forEach(b => b.onclick = () => { datPhan(b.dataset.tiep); veDauPhan(b.dataset.tiep); });
["lich-thi", "khoi"].forEach(i => $("#" + i)?.classList.add("gap-luon"));   // hai mục dài: gập cả trên máy tính
$$("[data-tr]").forEach(e => e.style.setProperty("--c", (TRUONG[e.dataset.tr] || {}).mau || "#6b7280"));
gapMuc($("#xep-hang"), false);
function hienPhan(el) { if (el.id === "xep-hang") { const n = $("#dash-nua"); if (n) n.open = true; $("#v-tong-quan").classList.remove("nua-dong"); } el.closest?.(".gap-duoc")?.moGap(); const s = el.closest?.("#v-home > section[data-phan]"); if (s && s.classList.contains("phan-an")) datPhan(s.dataset.phan); }
$("#tc-phan").innerHTML = PHAN.map(([k, t]) => `<button type="button" class="tab" data-p="${k}" aria-pressed="${k === "noi"}">${t}</button>`).join("");
$$("#tc-phan [data-p]").forEach(b => b.onclick = () => { datPhan(b.dataset.p); veDauPhan(b.dataset.p); });
// Đổi phần là về đầu phần đó (thanh ba phần đang dính nên không đo theo thanh được)
function veDauPhan(p) { $(`#v-home > section[data-phan="${p}"]:not([hidden])`)?.scrollIntoView({ block: "start" }); }
// Thanh trên cùng (máy tính): ba phần trang chủ. Đang ở trang khác thì về trang chủ rồi mở đúng phần.
$("#nav-phan").innerHTML = PHAN.map(([k, t]) => `<button type="button" class="link solo nav-p" data-p="${k}" aria-pressed="${k === "noi"}">${t}</button>`).join("");
$$("#nav-phan [data-p]").forEach(b => b.onclick = () => {
  if ($("#v-home").hidden) location.hash = "#gioi-thieu";
  requestAnimationFrame(() => { datPhan(b.dataset.p); veDauPhan(b.dataset.p); });
});
// Tài khoản: đã đăng nhập thì bấm vào hiện bảng các mục của mình; chưa đăng nhập thì vào trang đăng nhập như cũ
{ const na = $("#nav-acct"), p = $("#acct-p");
  const dong = () => { p.hidden = true; na.setAttribute("aria-expanded", "false"); };
  na.addEventListener("click", e => {
    if (!na.classList.contains("has-ka")) return;
    if (document.body.classList.contains("co-tab") && matchMedia("(max-width:760px)").matches) return;   // điện thoại: các mục đã ở thanh dưới và nút Thêm, ảnh đại diện chỉ mở Tài khoản
    e.preventDefault();
    if (!p.hidden) return dong();
    p.innerHTML = $$("#acc-nav [data-acc]").filter(a => !a.hidden).map(a => `<a role="menuitem" href="${a.getAttribute("href")}">${a.innerHTML}</a>`).join("");
    p.hidden = false; na.setAttribute("aria-expanded", "true");
  });
  p.addEventListener("click", e => { if (e.target.closest("a")) dong(); });
  document.addEventListener("click", e => { if (!e.target.closest("#acct-p, #nav-acct")) dong(); });
  addEventListener("keydown", e => { if (e.key === "Escape") dong(); });
  addEventListener("hashchange", dong); }
// Trang đang ẩn thì không vẽ: ghi lại việc cần vẽ, mở trang đó mới làm. Trước đây mỗi lần có ai điểm danh hay nộp bài, web vẽ lại mọi trang nên giật.
var veSau = new Map();
function deSau(trang, fn) { const v = document.getElementById("v-" + trang); if (!v || !v.hidden) return false; veSau.set(fn, trang); return true; }
// Bấm chuyển mục: trình duyệt hiện mục mới trước, việc vẽ nặng làm ngay sau đó, nên tay bấm không thấy khựng
const sauKhiVe = fn => requestAnimationFrame(() => setTimeout(fn, 0));
var daMo = false;
function veNot(trang) { [...veSau].filter(([, t]) => t === trang).forEach(([fn]) => { veSau.delete(fn); try { fn(); } catch (e) { console.warn(e); } }); }
function route() {
  cuonDang?.abort();
  const kCu = khoaCuon, k = khoaLichSu(), yCu = kCu !== k ? viTriCuon[k] : undefined; khoaCuon = k;
  const h = location.hash.replace("#", "");
  if (h === "thi-thu") { history.replaceState(history.state, "", "#de-thi"); return route(); }   // phần Thi thử đã bỏ
  // Bài theo buổi đã gộp vào Giáo trình: link cũ mở Giáo trình, phần Theo buổi
  if (h === "quen-mat-khau") { window.__quenMK = true; window.moQuenMK?.(); history.replaceState(history.state, "", "#tai-khoan"); return route(); }   // link anh chị gửi cho em quên mật khẩu
  if (h === "nop-bai") { window.__nopNhanh = true; history.replaceState(history.state, "", "#tong-quan"); return route(); }   // biểu tượng app "Nộp bài"
  // Đặt hoạ cụ: học viên mở hộp đặt ở Tổng quan, quản lý mở thẻ Hoạ cụ trong Vận hành (link trong thư nhắc)
  if (h === "hoa-cu" && !isAdmin) { window.__moHoaCu = true; history.replaceState(history.state, "", "#tong-quan"); return route(); }
  if (h === "cham-cong" || h === "kpi") { try { sessionStorage.setItem("vh-mo", h === "kpi" ? "kpi" : "cc"); } catch (e) {} if (vanHanhM) vanHanhM.moThe(); history.replaceState(history.state, "", "#van-hanh"); return route(); }
  if (h === "hoa-cu" || h === "kho") { try { sessionStorage.setItem("vh-mo", "hc"); } catch (e) {} if (vanHanhM) vanHanhM.moThe(); history.replaceState(history.state, "", "#van-hanh"); return route(); }
  if (h === "theo-buoi") { window.__gtChe = "buoi"; window.__gtMoBuoi = true; history.replaceState(history.state, "", "#giao-trinh"); return route(); }
  if (h && !PAGES.includes(h)) {
    // Hash không phải trang cấp cao nhất: có thể là link "đi nhanh" tới một mục trong trang đang mở
    // (VD #ql-duyet-h trong Quản lý). Nhảy tới mục đó thay vì coi là trang lạ rồi quay về trang chủ.
    const el = document.getElementById(h);
    const trongTrangDangMo = el && el.closest("main[id^='v-']") && !el.closest("main[id^='v-']").hidden;
    if (trongTrangDangMo) { cuonToi(el); return; }
    // Mục nằm trong một trang khác (VD #nang-cao trong Khóa học): mở trang đó rồi cuộn tới mục
    const trang = el && el.closest("main[id^='v-']");
    if (trang && trang.id !== "v-home" && PAGES.includes(trang.id.slice(2))) {
      history.replaceState(history.state, "", "#" + trang.id.slice(2)); route();
      // mục có thể còn ẩn tới khi dữ liệu / quyền tải xong: chờ tối đa 4 giây rồi mới cuộn
      let lan = 0; const cho = () => { if (location.hash !== "#" + trang.id.slice(2)) return; if (!el.offsetParent) hienPhan(el);   // mục nằm trong phần đang gập (Hạng của em trên điện thoại) thì mở phần đó ra
        if (el.offsetParent) cuonToi(el); else if (++lan < 20) setTimeout(cho, 200); };
      requestAnimationFrame(() => setTimeout(cho, 60));
      return;
    }
  }
  const page = PAGES.includes(h) ? h : "home";
  $("#dang-mo")?.remove();
  $("#v-home").hidden = page !== "home";
  PAGES.forEach(p => $("#v-" + p).hidden = page !== p);
  if (yCu !== undefined || !daMo || (page === "home" && h)) veNot(page);   // tới thẳng một mục trên trang chủ thì vẽ đủ trước, để mục không bị đẩy xuống sau khi đã hiện
  else sauKhiVe(() => { if (!$("#v-" + page).hidden) veNot(page); });
  daMo = true;
  $$("nav a.link").forEach(a => {
    const on = page === "home" ? a.getAttribute("href") === "#" + (h || "gioi-thieu") : a.dataset.nav === page;
    if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  $("#acc-nav").dataset.page = page;
  danhDauTab(page);
  viTriTab();
  $$("#acc-nav [data-acc]").forEach(a => { if (a.dataset.acc === page || (a.dataset.gom || "").split(" ").includes(page) || (page === "home" && a.getAttribute("href") === location.hash)) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  dongNhom();
  // Thanh tài khoản cuộn ngang: luôn kéo mục đang mở vào giữa, không để bị cắt nửa chữ
  { const on = $("#acc-nav [aria-current='page']"), w = $("#acc-nav .wrap"); if (on && w) requestAnimationFrame(() => (matchMedia("(max-width:760px)").matches && document.body.classList.contains("co-tab")) || w.scrollTo({ left: on.offsetLeft - (w.clientWidth - on.offsetWidth) / 2, behavior: "smooth" })); }
  if (page === "home") $("#nav-acct").removeAttribute("aria-current"); else $("#nav-acct").setAttribute("aria-current", "page");
  if (window.__lvReady) { renderAccNav(); if (page === "lam-viec") lvOnShow(); }
  if (yCu !== undefined) requestAnimationFrame(() => window.scrollTo(0, yCu));
  else if (page !== "home") window.scrollTo(0, 0);
  else if (h) { const el = document.getElementById(h); if (el) cuonToi(el); }
}
addEventListener("hashchange", route);
addEventListener("hashchange", () => { if (location.hash === "#giao-trinh") sauKhiVe(() => { if (location.hash === "#giao-trinh") renderLessons(); }); });
route();

/* ================= Lịch thi 2027 ================= */
const MONTH = {};
[...new Set(LICH_THI.map(e => e.ngay.slice(5, 7)))].sort().forEach(m => MONTH[m] = "Tháng " + Number(m));
// Hạn nộp bài tính theo ngày Việt Nam: hạn hôm nay thì cả hôm nay vẫn là 0. (daysUntil dành cho lịch thi, chốt lúc 7 giờ sáng.)
const ngayConLai = iso => Math.round((Date.parse(iso) - Date.parse(todayVN())) / 864e5);
function daysUntil(iso) {
  const [y, m, d] = String(iso).split("-").map(Number);
  // Cùng mốc 7h sáng giờ Việt Nam như đồng hồ trong form đăng ký.
  return Math.floor((Date.UTC(y, m - 1, d) - Date.now()) / 86400000);
}
function updateExamClock() {
  const clock = document.querySelector(".exam-clock"); if (!clock || !clock.getClientRects().length) return;
  const seconds = Math.floor(Math.max(0, Number(clock.dataset.examTarget) - Date.now()) / 1000);
  const d = Math.floor(seconds / 86400), values = [Math.floor(seconds % 86400 / 3600), Math.floor(seconds % 3600 / 60), seconds % 60];
  ["h", "m", "s"].forEach((k, i) => { const el = clock.querySelector("[data-exam-" + k + "]"), value = String(values[i]).padStart(2, "0"); if (el && el.textContent !== value) el.textContent = value; });
  const days = document.querySelector("[data-exam-days]"); if (days && days.textContent !== String(d)) days.textContent = d;
}
setInterval(() => { if (!document.hidden) updateExamClock(); }, 1000);
let examFilter = "all";
let lichGon = true;
function renderExams() {
  const list = LICH_THI.map(e => ({ t: e.truong, truong: e.ten, dot: e.dot, ngay: e.ngay, hien: e.hienThi, n: daysUntil(e.ngay), ct: !!e.chinhThuc, nguon: e.nguon || "" }));
  const shown = list.filter(e => examFilter === "all" || e.t === examFilter || e.t === "THPT");
  const next = shown.filter(e => e.n >= 0 && e.t !== "THPT").sort((a, b) => a.n - b.n)[0];
  if (next) {
    const w = Math.floor(next.n / 7);
    $("#cd-lead").innerHTML =
      `<div class="exam-time-summary">
       <p class="eyebrow">${examFilter === "all" ? "Kỳ thi năng khiếu gần nhất" : "Kỳ thi gần nhất của trường này"}</p>
       <h3>${esc(next.truong)}</h3><span class="chip">${esc(next.dot)}</span>
       <div class="exam-time-points">
         <div><span>Thời gian còn lại</span><b class="exam-days"><em data-exam-days>${next.n}</em><small> ngày</small></b></div>
         <div><span>Ngày thi ${next.ct ? "chính thức" : "dự kiến"}</span><b class="exam-date">${esc(next.hien)}/${NAM_THI}</b><small>Mốc đếm ngược: 7h sáng</small></div>
       </div>
       <div class="exam-clock" data-exam-target="${Date.parse(next.ngay + "T07:00:00+07:00")}" role="timer" aria-label="Thời gian còn lại đến kỳ thi"><div><b data-exam-h>00</b><span>Giờ</span></div><div><b data-exam-m>00</b><span>Phút</span></div><div><b data-exam-s>00</b><span>Giây</span></div></div>
       <p class="exam-practice">≈ <b>${w * 4} buổi luyện</b> trong ${w} tuần, nếu học 4 buổi mỗi tuần.</p></div>`;
  } else {
    $("#cd-lead").innerHTML = `<p>Mùa thi này đã kết thúc. Lớp sẽ cập nhật lịch năm sau.</p>`;
  }

  updateExamClock();
  const MA = { XD: "HUCE", QG: "SIS", SP: "NUAE", MTCN: "MTCN", HAU: "HAU" };
  const mau = t => t === "THPT" ? "#8a919c" : (TRUONG[MA[t]] || {}).mau || "#5b6068";
  const tenGon = s => s.replace("ĐHQG Hà Nội · Trường KH Liên ngành & Nghệ thuật", "ĐHQG Hà Nội · KH Liên ngành & Nghệ thuật");
  const box = $("#months");
  box.className = "months lth";
  const ngays = [...new Set(shown.map(e => e.ngay))].sort();
  if (!ngays.length) { box.innerHTML = `<p class="muted">Chưa có lịch thi cho lựa chọn này.</p>`; return; }
  // Điện thoại: chỉ hiện 3 kỳ gần nhất, bấm nút mới xem cả lịch
  const gan = new Set(shown.filter(e => e.n >= 0).sort((a, b) => a.n - b.n).slice(0, 3));
  const dong = (e0, g, qua) => `<div class="lth-d"><b class="num">${esc(e0.hien)}</b><span class="num">${qua ? "Đã thi" : "Còn " + e0.n + " ngày"}</span></div>
      <ul>${g.map(e => `<li style="--c:${mau(e.t)}"><i>${esc(e.t === "THPT" ? "THPT" : MA[e.t] || e.t)}</i><span>${esc(tenGon(e.truong))}<em>${esc(e.dot)} · ${e.ct ? "✓ Chính thức" : "Dự kiến"}${e.nguon && /^https?:\/\//.test(e.nguon) ? ` · <a href="${esc(e.nguon)}" target="_blank" rel="noopener">Nguồn</a>` : ""}</em></span></li>`).join("")}</ul>`;

  // ---- Điện thoại: sơ đồ cây DỌC, thân ở giữa (hoặc bên trái khi màn hẹp) ----
  let side = 0;
  const doc = Object.keys(MONTH).map(m => {
    const evs = shown.filter(e => e.ngay.slice(5, 7) === m);
    if (!evs.length) return "";
    const ngs = [...new Set(evs.map(e => e.ngay))].sort();
    return `<div class="tl-m${evs.some(e => gan.has(e)) ? "" : " xa"}"><span>${esc(MONTH[m])}</span></div>` + ngs.map(ng => {
      const g = evs.filter(e => e.ngay === ng), e0 = g[0], qua = e0.n < 0;
      return `<div class="tl-n ${side++ % 2 ? "R" : "L"}${qua ? " past" : ""}${g.some(e => gan.has(e)) ? "" : " xa"}">
        <i class="tl-dot" style="--c:${mau(e0.t)}"></i>
        <div class="tl-card">${dong(e0, g, qua)}</div></div>`;
    }).join("");
  }).join("");

  // ---- Máy tính: dòng thời gian NẰM NGANG, thẻ so le trên – dưới trục ----
  let thangDaRa = "";
  const cot = ngays.map((ng, i) => {
    const g = shown.filter(e => e.ngay === ng), e0 = g[0], qua = e0.n < 0, tren = i % 2 === 0;
    const thang = ng.slice(5, 7);
    const nhan = thang !== thangDaRa ? (thangDaRa = thang, `<span class="lth-thang">${esc(MONTH[thang] || "")}</span>`) : "";
    const the = `<article class="lth-the">${dong(e0, g, qua)}</article>`;
    return `<div class="lth-cot${qua ? " qua" : ""}">
        <div class="lth-tren">${tren ? the + `<i class="lth-can"></i>` : ""}</div>
        <div class="lth-truc"><i class="lth-cham" style="--c:${mau(e0.t)}"></i>${nhan}</div>
        <div class="lth-duoi">${tren ? "" : `<i class="lth-can"></i>` + the}</div>
      </div>`;
  }).join("");

  const con = shown.length - gan.size;
  box.innerHTML =
    `<div class="tl lth-doc${lichGon ? " gon" : ""}">${doc}</div>
     <div class="lth-doc-more"${con > 0 ? "" : " hidden"}><button class="btn" type="button" id="lth-more">${lichGon ? `Xem cả lịch (${shown.length} kỳ thi) ▼` : "Thu gọn ▲"}</button></div>
     <div class="lth-ngang"><div class="lth-cuon" id="lth-cuon" tabindex="0" role="group" aria-label="Dòng thời gian các kỳ thi"><div class="lth-hang">${cot}</div></div>
       <p class="lth-goiy muted">Vuốt ngang hoặc giữ Shift và lăn chuột để xem hết dòng thời gian.</p></div>`;
  const nut = $("#lth-more"); if (nut) nut.onclick = () => { lichGon = !lichGon; renderExams(); };
  // Mở ra là cuộn tới kỳ thi gần nhất cho dễ nhìn
  const cuon = $("#lth-cuon"), toi = [...box.querySelectorAll(".lth-cot")].find(c => !c.classList.contains("qua"));
  if (cuon && toi) cuon.scrollLeft = Math.max(0, toi.offsetLeft - 16);
}
$("#exam-filters").innerHTML = [{ truong: "all", ten: "Tất cả" }, ...BO_LOC_TRUONG]
  .map(f => `<button class="tab" data-f="${esc(f.truong)}" aria-selected="${f.truong === "all"}">${esc(f.ten)}</button>`).join("");
$$("#exam-filters .tab").forEach(b => b.onclick = () => {
  examFilter = b.dataset.f;
  $$("#exam-filters .tab").forEach(x => x.setAttribute("aria-selected", x === b));
  renderExams();
});
renderExams();
setInterval(renderExams, 3600000);
if (LICH_THI_CAP_NHAT) { const [y, m, d] = LICH_THI_CAP_NHAT.split("-"); $("#thi-cap-nhat").textContent = ` Cập nhật ngày ${+d}/${+m}/${y}.`; }

/* ================= Thời gian biểu ================= */
const SLOT = { "Mỹ thuật 2 – Hình hoạ": "mt2", "Hình hoạ": "hh", "Màu": "mau", "Mỹ thuật 2": "mt2" };
const DAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const CO_SO = Object.keys(THOI_GIAN_BIEU);
$("#ca-hoc-text").textContent = CA_HOC.map(c => `Ca ${c.ten.toLowerCase()} ${c.gio}`).join(" · ") + ".";
const TEN_NGAY = { T2: "Thứ 2", T3: "Thứ 3", T4: "Thứ 4", T5: "Thứ 5", T6: "Thứ 6", T7: "Thứ 7", CN: "Chủ nhật" };
function todayKey() {
  const now = new Date(); const vn = new Date(now.getTime() + (now.getTimezoneOffset() + 420) * 60000);
  return DAYS[(vn.getDay() + 6) % 7];
}
function renderSched(k) {
  const tkb = THOI_GIAN_BIEU[k] || {}; const today = todayKey();
  const chip = mon => `<span class="slot ${SLOT[mon] || "mt2"}">${esc(mon)}</span>`;
  $("#sched").innerHTML = `<thead><tr><th>Ca học</th>${DAYS.map(d => `<th class="${d === today ? "today" : ""}">${TEN_NGAY[d]}${d === today ? "<br><small>Hôm nay</small>" : ""}</th>`).join("")}</tr></thead>
    <tbody>${CA_HOC.map(c => `<tr><td><b>${esc(c.ten)}</b><br><span class="muted num">${esc(c.gio)}</span></td>${DAYS.map(d => {
      const mon = (tkb[c.ma] || {})[d]; return `<td class="${d === today ? "today" : ""}">${mon ? chip(mon) : ""}</td>`;
    }).join("")}</tr>`).join("")}</tbody>`;
  // Điện thoại: mỗi ngày một dòng, không phải kéo ngang
  $("#sched-days").innerHTML = DAYS.map(d => {
    const ca = CA_HOC.filter(c => (tkb[c.ma] || {})[d]);
    return `<div class="sd ${d === today ? "today" : ""} ${ca.length ? "" : "off"}"><b>${TEN_NGAY[d]}${d === today ? ' <span class="chip">Hôm nay</span>' : ""}</b>
      <div>${ca.length ? ca.map(c => `<span class="sd-ca">${chip(tkb[c.ma][d])}<span class="sd-time"><span>${esc(c.ten)}</span><span class="muted num">${esc(c.gio)}</span></span></span>`).join("") : '<span class="muted">Nghỉ</span>'}</div></div>`;
  }).join("");
}
// Thẻ "Hôm nay học gì?": gom cả hai cơ sở; hôm nay nghỉ thì báo buổi gần nhất
function renderHomNay() {
  const box = $("#hom-nay"); if (!box) return;
  const buoi = d => CO_SO.flatMap(k => CA_HOC.filter(c => ((THOI_GIAN_BIEU[k] || {})[c.ma] || {})[d]).map(c => ({ cs: k, ca: c, mon: THOI_GIAN_BIEU[k][c.ma][d] })));
  const hom = todayKey(); let d = hom, ds = buoi(d), i = DAYS.indexOf(hom);
  for (let n = 1; !ds.length && n < 7; n++) { d = DAYS[(i + n) % 7]; ds = buoi(d); }
  const mon = [...new Set(ds.map(x => x.mon))];
  box.innerHTML = `<p class="eyebrow">${d === hom ? "Hôm nay · " + TEN_NGAY[d] : "Hôm nay nghỉ · buổi gần nhất " + TEN_NGAY[d]}</p>
    <ul>${ds.map(x => `<li><span class="slot ${SLOT[x.mon] || "mt2"}">${esc(x.mon)}</span> <b>${esc(x.cs.replace("Cơ sở ", ""))}</b> · ca ${esc(x.ca.ten.toLowerCase())} <span class="num muted">${esc(x.ca.gio)}</span></li>`).join("")}</ul>
    ${mon.some(m => DO_MANG[m]) ? `<p class="muted hn-mang"><b>Mang theo:</b> ${mon.filter(m => DO_MANG[m]).map(m => esc(DO_MANG[m])).join(" · ")}</p>` : ""}`;
}
renderHomNay();
$("#sched-tabs").innerHTML = CO_SO.map((k, i) => `<button class="tab" role="tab" data-s="${esc(k)}" aria-selected="${i === 0}">${esc(k)}</button>`).join("");
$$("#sched-tabs .tab").forEach(b => b.onclick = () => {
  $$("#sched-tabs .tab").forEach(x => x.setAttribute("aria-selected", x === b));
  renderSched(b.dataset.s);
});
renderSched(CO_SO[0]); setTimeout(() => { try { veTinhDiem(); } catch (e) {} }, 0);
// Thời gian biểu quản lý sửa trên web (Vận hành → Lịch phân công → Sửa thời gian biểu) đè lên bản trong file dữ liệu.
// Sửa thẳng vào THOI_GIAN_BIEU dùng chung nên lịch học, "Hôm nay học gì", lịch phân công, trợ lý đều đổi theo.
const TKB_KHOA = "lvkv-tkb";
function apTKB(d, luu) {
  if (!d || typeof d !== "object") return;
  CO_SO.forEach(cs => { const moi = d[cs]; if (!moi || typeof moi !== "object") return; CA_HOC.forEach(c => { THOI_GIAN_BIEU[cs][c.ma] = { ...(moi[c.ma] || {}) }; }); });
  if (luu) try { localStorage.setItem(TKB_KHOA, JSON.stringify(d)); } catch (e) {}
  const s = $("#sched-tabs [aria-selected=\"true\"]"); renderSched(s ? s.dataset.s : CO_SO[0]); renderHomNay();
  try { vanHanhM && vanHanhM.veLai(); } catch (e) {}
}
try { apTKB(JSON.parse(localStorage.getItem(TKB_KHOA) || "null")); } catch (e) {}

/* ================= Liên hệ & mạng xã hội ================= */
const ZALO_LOP = String(LIEN_HE.zalo || LIEN_HE.sdt || "").replace(/\D/g, "");
const ZALO_LINK = LIEN_HE.zaloLink || "https://zalo.me/" + ZALO_LOP;
const MXH = (MANG_XA_HOI || []).filter(m => m && m.link);
const mapCua = c => c.map || "https://maps.google.com/?q=" + encodeURIComponent(c.diaChi || "");
const PINTEREST = (MXH.find(m => m.loai === "pinterest") || {}).link || "#bai-ve", NHOM_FB = (MXH.find(m => m.loai === "facebook" && /\/groups\//.test(m.link)) || {}).link;
{ const ngoai = ' target="_blank" rel="noopener"', ic = {"lich": "<rect x=\"4\" y=\"5\" width=\"16\" height=\"15\" rx=\"2\"/><path d=\"M4 10h16M9 3v4M15 3v4\"/>", "pin": "<rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"2\"/><circle cx=\"9\" cy=\"9\" r=\"1.6\"/><path d=\"m4 17 5-5 4 4 2-2 5 5\"/>", "map": "<path d=\"M12 21s-6-5.4-6-11a6 6 0 0 1 12 0c0 5.6-6 11-6 11z\"/><circle cx=\"12\" cy=\"10\" r=\"2.2\"/>", "zalo": "<path d=\"M4 5h16v11H9l-4 4v-4H4z\"/>", "fb": "<circle cx=\"9\" cy=\"9\" r=\"3\"/><circle cx=\"17\" cy=\"10\" r=\"2.4\"/><path d=\"M3 19c0-3.3 2.7-5 6-5s6 1.7 6 5M15 15c3 0 6 1 6 4\"/>"}, o = (href, t, d, k) => `<a href="${esc(href)}"${/^https/.test(href) ? ngoai : ""}><svg viewBox="0 0 24 24" aria-hidden="true">${ic[k]}</svg><b>${esc(t)}</b><span>${esc(d)}</span></a>`;
  // Hàng trên: việc học. Hàng dưới: liên hệ, chỉ đường.
  $("#tt-lop").innerHTML = o("#lich-hoc", "Lịch học", "Các buổi trong tuần", "lich") + o(PINTEREST, "Bài mẫu", "Bộ sưu tập Pinterest", "pin")
    + (NHOM_FB ? o(NHOM_FB, "Nhóm Facebook", "Hỏi đáp, chữa bài", "fb") : "")
    + o(ZALO_LINK, "Nhắn Zalo", LIEN_HE.zaloHienThi || LIEN_HE.zalo, "zalo")
    + LIEN_HE.coSo.map(c => o(mapCua(c), "Cơ sở " + c.ten.split("·").pop().trim(), "Chỉ đường", "map")).join("");
  const m = $("#nav-pin"); m.href = PINTEREST; }
$("#lien-he").innerHTML = `<h3>Cần hỏi nhanh?</h3>
  <div class="lh-nut"><a class="btn primary" href="tel:${esc(String(LIEN_HE.sdt || "").replace(/\D/g, ""))}"><span>Gọi quản lý</span><b class="num">${esc(LIEN_HE.sdt)}</b></a>
    <a class="btn" href="${esc(ZALO_LINK)}" target="_blank" rel="noopener"><span>Nhắn Zalo</span><b class="num">${esc(LIEN_HE.zaloHienThi || LIEN_HE.zalo)}</b></a></div>
  <ul class="lh-cs">${LIEN_HE.coSo.map(c => `<li><div><b>${esc(c.ten)}</b><span class="muted">${esc(c.diaChi)}</span></div><a class="btn small" href="${esc(mapCua(c))}" target="_blank" rel="noopener" aria-label="Chỉ đường tới ${esc(c.ten)}">Chỉ đường</a></li>`).join("")}</ul>
  <p class="lh-kenh">${MXH.map(m => `<a href="${esc(m.link)}" target="_blank" rel="noopener">${esc(m.ten)}</a>`).join("")}<a href="mailto:${esc(LIEN_HE.email)}">Email</a></p>`;

/* ---------- Ghim mới nhất trên Pinterest: tự cập nhật, chỉ tải khi cuộn gần tới ---------- */
function batPin() {
  const box = $("#pin-moi"), ten = /pinterest\.[a-z.]+\/([\w-]+)\/?$/.exec(PINTEREST)?.[1]; if ($("#pin-cta")) $("#pin-cta").href = PINTEREST; if (!box || !ten || !("IntersectionObserver" in window)) return;
  const chu = t => { const e = document.createElement("textarea"); e.innerHTML = t || ""; return e.value; };
  new IntersectionObserver(async (es, ob) => { if (!es.some(e => e.isIntersecting)) return; ob.disconnect();
    try {
      const d = (await (await fetch(`https://widgets.pinterest.com/v3/pidgets/users/${ten}/pins/`)).json()).data, ds = d.pins.filter(p => /^\d+$/.test(p.id) && /^https:\/\/i\.pinimg\.com\//.test(p.images?.["237x"]?.url || "")).slice(0, 16);
      if (!ds.length) return;
      box.innerHTML = `<div class="pin-dau"><h3>Mới đăng</h3><a class="btn small" href="${esc(PINTEREST)}" target="_blank" rel="noopener">Xem tất cả ${Number(d.user?.pin_count) || ""} bài trên Pinterest ↗</a></div>
        <ul class="pin-ds">${ds.map(p => { const b = chu(p.board?.name), n = /ghim của bạn/i.test(b) ? "" : b; return `<li><a href="https://www.pinterest.com/pin/${p.id}/" target="_blank" rel="noopener"><img src="${esc(p.images["237x"].url)}" alt="${esc("Bài mẫu " + n)}" loading="lazy" decoding="async" width="237" height="300">${n ? `<span>${esc(n)}</span>` : ""}</a></li>`; }).join("")}</ul>`; box.hidden = false;
    } catch (e) { /* Pinterest không trả lời thì thôi, lối vào Pinterest vẫn còn ở đầu trang */ }
  }, { rootMargin: "600px" }).observe(box);
}
batPin();
/* ---------- Fanpage: điền link trang trong noi-dung.js là bài mới trên Facebook tự hiện ở mục Bản tin ---------- */
{ const o = $("#fb-trang"), u = LIEN_HE.fanpage || "";
  if (o && /^https:\/\/www\.facebook\.com\//.test(u)) { o.hidden = false; o.innerHTML = `<summary>Bài mới trên trang Facebook của lớp</summary><iframe title="Trang Facebook của lớp" loading="lazy" src="${esc("https://www.facebook.com/plugins/page.php?" + new URLSearchParams({ href: u, tabs: "timeline", width: "340", height: "600", small_header: "true" }))}"></iframe>`; } }
/* ---------- Kênh của lớp: thẻ nhỏ vuốt ngang; chạm TikTok/Instagram mở khung xem bài thật của nền tảng, Facebook mở thẳng link ---------- */
function batMxh(MXH_TAT = MXH) {
  const box = $("#mxh"), truot = $("#mxh-truot"), hop = $("#mxh-hop"), khung = $("#mxh-khung"); if (!box) return;
  const MXH = MXH_TAT.filter(m => m.loai !== "pinterest");   // Pinterest đã hiện ở mục Bài vẽ của lớp
  if (!MXH.length) { box.hidden = true; return; }
  const ICON = {
    tiktok: '<path d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 4c.4 2.4 2 4 4.5 4.3"/>',
    facebook: '<path d="M14 8h2.5V4.5H14a3.5 3.5 0 0 0-3.5 3.5v2.5H8V14h2.5v6.5H14V14h2.5l.5-3.5h-3V8.5c0-.3.2-.5.5-.5z"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8"/>',
    youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.5v5l4.5-2.5z"/>' };
  const ten = u => (u.match(/(?:tiktok|instagram)\.com\/@?([^/?#]+)/) || [])[1] || "";
  const nhung = m => ["tiktok", "instagram"].includes(m.loai) && ten(m.link);
  truot.innerHTML = MXH.map((m, i) => `<a class="mxh-the mxh-${esc(m.loai)}" href="${esc(m.link)}" target="_blank" rel="noopener" data-i="${i}">
    <span class="mxh-ico"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[m.loai] || ICON.instagram}</svg></span>
    <span class="mxh-chu"><b>${esc(m.ten)}</b><small>${esc(m.tk || "")}</small><span>${esc(m.moTa || "")}</span></span>
    <span class="go">${nhung(m) ? "Xem bài mới" : esc(m.nut || "Mở")} ›</span></a>`).join("");
  const nap = (src, cu) => { document.querySelector(`script[data-mxh="${cu}"]`)?.remove(); const sc = document.createElement("script"); sc.src = src; sc.async = true; sc.dataset.mxh = cu; document.body.append(sc); };
  const mo = m => `<a class="btn mxh-mo" href="${esc(m.link)}" target="_blank" rel="noopener">Mở ${esc(m.ten)} ↗</a>`;
  $$("#mxh-truot .mxh-the").forEach(a => a.addEventListener("click", e => {
    const m = MXH[+a.dataset.i], u = ten(m.link); if (!nhung(m) || !hop.showModal) return;   // Facebook: mở link như thường
    e.preventDefault(); $("#mxh-hop-ten").textContent = `${m.ten} · ${m.tk || ""}`;
    if (m.loai === "tiktok") { khung.innerHTML = `<blockquote class="tiktok-embed" cite="https://www.tiktok.com/@${esc(u)}" data-unique-id="${esc(u)}" data-embed-type="creator" style="max-width:780px;min-width:288px;margin:0 auto"><section><a target="_blank" rel="noopener" href="${esc(m.link)}">@${esc(u)}</a> đang tải video mới…</section></blockquote>` + mo(m); nap("https://www.tiktok.com/embed.js", "tt"); }
    else khung.innerHTML = `<iframe class="mxh-nhung" src="https://www.instagram.com/${esc(u)}/embed" title="Bài mới trên Instagram của lớp" scrolling="no"></iframe>` + mo(m);
    hop.showModal();
  }));
  $("#mxh-dong").onclick = () => hop.close();
  hop.addEventListener("click", e => { if (e.target === hop) hop.close(); });
  hop.addEventListener("close", () => { khung.innerHTML = ""; });   // dừng video khi đóng
}
batMxh();

/* ================= Bài vẽ học viên ================= */
const LOAI_BAI = [
  { ten: "Cơ bản", art: "v-khoi", moTa: "Khối cơ bản, tĩnh vật, sáng tối" },
  { ten: "Hình hoạ người", img: "assets/img/hinh-hoa-nguoi.png", moTa: "Chân dung, bán thân, toàn thân" },
  { ten: "Tượng", img: "assets/img/hinh-hoa-tuong.png", moTa: "Tượng thạch cao theo các góc thi" },
  { ten: "Màu", art: "v-mau", moTa: "Bố cục trang trí màu Khối H" },
  { ten: "Mỹ thuật 2", art: "v-mt2", moTa: "Bố cục tạo hình Khối V" },
  { ten: "Tĩnh vật", art: "v-khoi", moTa: "Tĩnh vật: bình, chai, vải, trái cây" },
  { ten: "Bút sắt", art: "v-mt2", moTa: "Ký hoạ bút sắt, nét mảnh, đan nét" },
  { ten: "Mực nho", art: "v-khoi", moTa: "Mực nho: mảng đậm nhạt, loang nước" },
  { ten: "Màu nước", art: "v-mau", moTa: "Màu nước: loang, chồng lớp, giữ sáng" },
];
let galFilter = "all", galList = [], galCur = 0;
const artCard = (l, note) => `<div class="gal-art">${l.img ? `<span class="art art-img" style="-webkit-mask-image:url(${l.img});mask-image:url(${l.img})" aria-hidden="true"></span>` : `<svg class="art" aria-hidden="true"><use href="#${l.art}"/></svg>`}
  <b>${esc(l.ten)}</b><span class="muted">${esc(l.moTa)}</span><span class="soon">${note}</span></div>`;
function galTatCa() {
  // Bài anh chị đăng trên web (mới nhất trước) + bài có sẵn trong file data
  // Bài viết sẵn đã chuyển thành bài web (mã seed-ve-i) thì không hiện lần nữa
  // Bản chuyển tự động (seed-…) không hiện; bài viết sẵn trong file dữ liệu hiện như trước
  return [...BAIVE_DONG.filter(b => !String(b.id).startsWith("seed-")).sort((x, y) => (y.luc || 0) - (x.luc || 0)), ...BAI_VE];
}
// Tìm bài đăng trùng: cùng học viên + loại + ảnh (bài vẽ), hoặc cùng tiêu đề (bản tin).
// Trong mỗi nhóm giữ một bản: ưu tiên bản chuyển tự động (seed-…), không bao giờ xoá bản seed-…
function timBaiTrung() {
  const laSeed = x => String(x.id).startsWith("seed-");
  const khoa = x => String(x.hocVien || "").trim().toLowerCase() + "|" + (x.loai || "");
  const ve = BAIVE_DONG.map(b => ({ ...b, kind: "baive" }));
  // Bài đăng tay trùng với bản chuyển tự động (cùng học viên + loại) thì xoá bản đăng tay
  const coSeed = new Set(ve.filter(laSeed).map(khoa));
  const xoa = ve.filter(x => !laSeed(x) && coSeed.has(khoa(x)));
  // Bản chuyển từ danh sách "nổi bật" trùng với bản chuyển từ danh sách "bài vẽ" thì xoá bản seed-nb
  const seedVe = new Set(ve.filter(x => String(x.id).startsWith("seed-ve-")).map(khoa));
  ve.filter(x => String(x.id).startsWith("seed-nb-") && seedVe.has(khoa(x))).forEach(x => xoa.push(x));
  // Còn lại: cùng học viên + loại + cùng ảnh thì giữ bản mới nhất
  const nhom = new Map();
  ve.filter(x => !laSeed(x) && !coSeed.has(khoa(x))).forEach(x => {
    const k = khoa(x) + "|" + (x.anh ? x.anh.length : 0);
    if (!nhom.has(k)) nhom.set(k, []); nhom.get(k).push(x);
  });
  for (const ds of nhom.values()) if (ds.length > 1) ds.sort((a, b) => (b.luc || 0) - (a.luc || 0)).slice(1).forEach(x => xoa.push(x));
  // Bản tin trùng tiêu đề: giữ bản chuyển tự động, không thì giữ bản mới nhất
  const tin = BANTIN_DONG.map(t => ({ ...t, kind: "bantin" }));
  const tenTin = t => String(t.tieuDe || "").trim().toLowerCase();
  const tinSeed = new Set(tin.filter(laSeed).map(tenTin));
  tin.filter(t => !laSeed(t) && tinSeed.has(tenTin(t))).forEach(t => xoa.push(t));
  const nhomTin = new Map();
  tin.filter(t => !laSeed(t) && !tinSeed.has(tenTin(t))).forEach(t => { const k = tenTin(t); if (!nhomTin.has(k)) nhomTin.set(k, []); nhomTin.get(k).push(t); });
  for (const ds of nhomTin.values()) if (ds.length > 1) ds.sort((a, b) => (b.luc || 0) - (a.luc || 0)).slice(1).forEach(x => xoa.push(x));
  return xoa;
}
function renderEmptyGallery(types) {
  gallerySig = "";
  galList = [];
  const canAdd = !!(user && isTeacher);
  $("#gallery").className = "gallery";
  $("#gallery").innerHTML = types.filter(Boolean).map(l => `<div class="gal-o">${canAdd
    ? `<button type="button" class="gal-b gal-them" data-empty-type="${esc(l.ten)}" aria-label="Thêm ảnh ${esc(l.ten)}">`
    : '<div class="gal-b gal-them" style="cursor:default">'}
    <span class="gal-plus" aria-hidden="true">+</span><b>${canAdd ? "Thêm ảnh" : "Chưa có ảnh"}</b><small>${esc(l.ten)}</small>
    ${canAdd ? "</button>" : "</div>"}</div>`).join("");
  $$("#gallery [data-empty-type]").forEach(button => button.onclick = () => {
    moDangBai();
    $$('input[name="bv-loai"]').forEach(input => { input.checked = input.value === button.dataset.emptyType; });
  });
}

function scrollArtworkPage(direction) {
  const gallery = $("#gallery");
  gallery.scrollBy({top: direction * (gallery.clientHeight * .85), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"});
}
$("#gallery-prev").onclick = () => scrollArtworkPage(-1);
$("#gallery-next").onclick = () => scrollArtworkPage(1);

function renderGallery() {
  const all = galTatCa(), has = all.length > 0;
  const count = t => all.filter(b => b.loai === t).length;
  $("#gal-filters").hidden = !has;
  if (has) $("#gal-filters").innerHTML = [`<button class="tab" data-g="all" aria-selected="${galFilter === "all"}">Tất cả <span class="num">${all.length}</span></button>`]
    .concat(LOAI_BAI.filter(l => count(l.ten) || isTeacher || galFilter === l.ten).map(l => `<button class="tab" data-g="${esc(l.ten)}" aria-selected="${galFilter === l.ten}">${esc(l.ten)} <span class="num">${count(l.ten)}</span></button>`)).join("");
  $$("#gal-filters .tab").forEach(b => b.onclick = () => { galFilter = b.dataset.g; renderGallery(); });
  // Quản lý: nút dọn bài đăng trùng (giữ bản chuyển tự động "seed-…", xoá bản đăng tay trùng; bấm 2 lần mới xoá)
  if (false && isAdmin && has) { // tạm tắt nút dọn bài trùng: không tự xoá bài của quản lý
    const trung = timBaiTrung(), n = trung.length;
    if (n) {
      $("#gal-filters").insertAdjacentHTML("beforeend", `<button type="button" class="tab" id="gal-dontrung">🧹 Xoá ${n} bài trùng</button>`);
      confirmButton($("#gal-dontrung"), async () => {
        const xoa = timBaiTrung(); if (!xoa.length) return;
        const lo = writeBatch(db);
        xoa.forEach(x => {
          // Bản trùng đang giữ hạng Top: chuyển hạng sang bản còn lại trước khi xoá
          if (String(x.id).startsWith("seed-nb-") && x.hang) {
            const giu = BAIVE_DONG.find(y => String(y.id).startsWith("seed-ve-") && String(y.hocVien).trim().toLowerCase() === String(x.hocVien).trim().toLowerCase() && y.loai === x.loai);
            if (giu) lo.set(doc(db, "baive", giu.id), { hang: x.hang, ngayTop: x.ngayTop || x.ngay || "" }, { merge: true });
          }
          lo.delete(doc(db, x.kind, x.id));
        });
        await lo.commit(); toast(`Đã xoá ${xoa.length} bài trùng.`);
      }, `Bấm lần nữa để xoá ${n} bài trùng`);
    }
  }
  if (!has) { renderEmptyGallery(galFilter === "all" ? LOAI_BAI : LOAI_BAI.filter(l => l.ten === galFilter)); return; }
  galList = all.filter(b => galFilter === "all" || b.loai === galFilter);
  if (!galList.length) { renderEmptyGallery(LOAI_BAI.filter(l => l.ten === galFilter)); return; }
  $("#gallery").className = "gallery";
  const xoaDuoc = b => b.id && user && (isAdmin || (isTeacher && b.nguoi === mail));
  // Không dựng lại lưới khi dữ liệu không đổi (mỗi lần tải lại trang Firestore gửi dữ liệu 2 lần, tránh phân tích lại ảnh base64 nhiều lần)
  const gSig = [galFilter, !!user, isAdmin, !!isTeacher,galList.map(b => [b.id || "", b.luc || 0, b.anh ? b.anh.length : 0, b.hang, b.hocVien, b.loai, b.moTa, b.ghiChu, b.biDanh, biDanhCua(b), b.chucVu, b.mau].join("~")).join("|")].join("#");
  if (gSig === gallerySig) return; gallerySig = gSig;
  $("#gallery").innerHTML = galList.map((b, i) =>
    `<div class="gal-o"><button type="button" class="gal-b" data-gi="${i}" aria-label="Xem lớn bài vẽ ${i + 1}"><img src="${esc(anhNhe(b.anh))}" alt="${esc(b.moTa || b.ghiChu || "Bài vẽ học viên")}" loading="lazy" decoding="async" width="300" height="400">
      <span class="cap">${esc(b.hocVien || "")}${biDanhCua(b) ? `<em class="bd">${esc(biDanhCua(b))}</em>` : ""}${b.loai ? `<small>${esc(b.loai)}</small>` : ""}</span>${b.hang ? `<span class="gal-top">TOP ${Number(b.hang)}</span>` : ""}</button>
      ${linkAnToan(b.link) ? `<a class="gal-link" href="${esc(linkAnToan(b.link))}" target="_blank" rel="noopener" aria-label="Mở link kèm bài">↗</a>` : ""}
      ${isAdmin && b.id ? `<button type="button" class="nb-more gal-more" data-mn="${esc(b.id)}" aria-label="Tuỳ chọn: sửa thông tin, xoá bài">⋮</button>` : xoaDuoc(b) ? `<button type="button" class="gal-x" data-xbv="${esc(b.id)}" aria-label="Xoá bài này">Xoá</button>` : ""}</div>`).join("");
  // Ô dấu cộng cuối lưới: giáo viên và quản lý bấm để đăng bài vẽ mới
  if (user && isTeacher) $("#gallery").insertAdjacentHTML("beforeend", `<div class="gal-o"><button type="button" class="gal-b gal-them" data-them aria-label="Thêm bài vẽ mới"><span class="gal-plus" aria-hidden="true">+</span><b>Thêm bài vẽ</b></button></div>`);
  $$("#gallery [data-them]").forEach(b => b.onclick = () => moDangBai());
  const ds = galList;
  $$("#gallery [data-gi]").forEach(b => b.onclick = () => { galList = ds; showLb(Number(b.dataset.gi)); });
  // Nút ⋮ của quản lý trong lưới bài vẽ: mở menu sửa thông tin/link hoặc xoá
  $$("#gallery .gal-more").forEach(bt => {
    bt.addEventListener("click", e => { e.stopPropagation(); moMenuBai(bt, BAIVE_DONG.find(y => y.id === bt.dataset.mn)); });
  });
  $$("#gallery [data-xbv]").forEach(b => confirmButton(b, () => deleteDoc(doc(db, "baive", b.dataset.xbv)), "Xoá?"));
}

/* Zoom riêng trong khung ảnh: không phóng cả trang khi dùng hai ngón. */
const lbZoom = (() => {
  const img = $("#lb-img"), points = new Map();
  let scale = 1, x = 0, y = 0, frame = 0, start = null;
  const paint = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      img.style.transform = `translate3d(${x}px,${y}px,0) scale(${scale})`;
    });
  };
  const snapshot = () => {
    const p = [...points.values()], rect = img.getBoundingClientRect();
    const center = p.length > 1
      ? { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 } : p[0];
    start = center ? { center, scale, x, y,
      width: rect.width / scale, height: rect.height / scale,
      origin: { x: rect.left + rect.width / 2 - x, y: rect.top + rect.height / 2 - y },
      distance: p.length > 1 ? Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y) : 0 } : null;
  };
  const reset = () => {
    points.clear(); start = null; scale = 1; x = y = 0;
    if (frame) cancelAnimationFrame(frame);
    frame = 0; img.style.transform = "";
  };
  img.draggable = false;
  img.addEventListener("pointerdown", e => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (points.size >= 2) return;
    // Flush the pending transform before measuring the gesture origin.
    if (frame) { cancelAnimationFrame(frame); frame = 0;
      img.style.transform = `translate3d(${x}px,${y}px,0) scale(${scale})`; }
    points.set(e.pointerId, { x: e.clientX, y: e.clientY });
    img.setPointerCapture(e.pointerId); snapshot(); e.preventDefault();
  });
  img.addEventListener("pointermove", e => {
    if (!points.has(e.pointerId) || !start) return;
    points.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const p = [...points.values()];
    if (p.length > 1 && start.distance > 0) {
      const center = { x: (p[0].x+p[1].x)/2, y: (p[0].y+p[1].y)/2 };
      scale = Math.max(1, Math.min(5, start.scale *
        Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y) / start.distance));
      const ratio = scale / start.scale;
      x = center.x-start.origin.x-(start.center.x-start.origin.x-start.x)*ratio;
      y = center.y-start.origin.y-(start.center.y-start.origin.y-start.y)*ratio;
    } else if (scale > 1) {
      x = start.x + p[0].x-start.center.x;
      y = start.y + p[0].y-start.center.y;
    }
    // Co giới hạn kéo liên tục theo tỷ lệ zoom, tránh nhảy tâm ở mức 1x.
    const limitX = start.width * (scale - 1) / 2;
    const limitY = start.height * (scale - 1) / 2;
    x = Math.max(-limitX, Math.min(limitX, x));
    y = Math.max(-limitY, Math.min(limitY, y));
    paint(); e.preventDefault();
  });
  const end = e => {
    if (!points.delete(e.pointerId)) return;
    if (frame) { cancelAnimationFrame(frame); frame = 0;
      img.style.transform = `translate3d(${x}px,${y}px,0) scale(${scale})`; }
    snapshot();
  };
  ["pointerup","pointercancel","lostpointercapture"].forEach(name => img.addEventListener(name,end));
  img.addEventListener("dblclick", reset);
  return { reset };
})();

function showLb(i) {
  lbZoom.reset();
  galCur = (i + galList.length) % galList.length; const b = galList[galCur];
  $("#lb-img").src = anhNhe(b.anh); $("#lb-img").alt = b.moTa || "";
  $("#lb-mota").textContent = b.moTa || ""; $("#lb-mota").hidden = !b.moTa;
  $("#lb-cap").textContent = `${galCur + 1} / ${galList.length} · ${[b.hocVien, biDanhCua(b), b.loai, b.ghiChu, b.gvhd && "GVHD: " + b.gvhd, b.tgiang && "Trợ giảng: " + b.tgiang, b.chucVu && b.chucVu !== "Học viên" && "Người vẽ: " + b.chucVu, b.mau && "Bài mẫu giáo viên"].filter(Boolean).join(" · ")}`;
  if ($("#lb").hidden) lbTha = voiQuayLai(() => { lbTha = null; dongLb(); });
  $("#lb").hidden = false; document.body.classList.add("lb-mo"); // bong bóng Chì dời lên trên, không đè chữ mô tả
  window.__troLy?.goiYBai(b.hocVien ? `bài của ${b.hocVien}` : (b.loai || "bài vẽ này"));
}
$("#lb-prev").onclick = () => showLb(galCur - 1);
$("#lb-next").onclick = () => showLb(galCur + 1);
let lbTha = null;
const dongLb = () => { lbZoom.reset(); $("#lb").hidden = true; document.body.classList.remove("lb-mo"); window.__troLy?.anGoiYBai(); if (lbTha) { const f = lbTha; lbTha = null; f(); } };
$("#lb-close").onclick = dongLb;
$("#lb").addEventListener("click", e => { if (e.target === $("#lb")) dongLb(); });
document.addEventListener("keydown", e => {
  if ($("#lb").hidden) return;
  if (e.key === "Escape") dongLb();
  if (e.key === "ArrowLeft") showLb(galCur - 1);
  if (e.key === "ArrowRight") showLb(galCur + 1);
});
renderGallery();

/* ================= Vòng xoay 3D dùng chung (Giáo viên, Khoá học) =================
   Thẻ giữa to nhất, hai bên xoay nghiêng và lùi ra sau, tự quay mỗi 3,5 giây.
   Dừng khi người xem chạm / để chuột / đang xem ảnh; vuốt hoặc bấm mũi tên để chuyển. */
function vongXoay(box, st, cards, dots, prev, next, onCenter) {
  box.__vongCleanup?.();
  const lifecycle = new AbortController();
  const n = cards.length;
  let cur = 0, timer = 0, paused = false, inView = false, gan = false;   // gan: vòng xoay sắp hiện ra trong màn hình
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const draw = () => {
    const mob = innerWidth < 640;
    cards.forEach((c, i) => {
      let d = i - cur; if (d > n / 2) d -= n; if (d < -n / 2) d += n;
      const a = Math.abs(d);
      c.style.transform = `translateX(${d * (mob ? 62 : 72)}%) translateZ(${-a * (mob ? 140 : 180)}px) rotateY(${-d * 28}deg)`;
      c.style.opacity = a > 2 ? 0 : a === 2 ? .45 : a === 1 ? .85 : 1;
      c.style.zIndex = 10 - a; c.style.pointerEvents = a > 2 ? "none" : "";
      c.classList.toggle("on", d === 0); c.setAttribute("aria-hidden", a > 2);
    });
    dots.forEach((d, i) => d.setAttribute("aria-current", i === cur));
  };
  const go = i => { cur = (i + n) % n; draw(); };
  const tick = () => { clearTimeout(timer); if (!reducedMotion.matches && !paused && inView && !document.hidden) timer = setTimeout(() => { go(cur + 1); tick(); }, 3500); };
  const pause = p => { paused = p; tick(); };
  prev.onclick = () => { go(cur - 1); tick(); };
  next.onclick = () => { go(cur + 1); tick(); };
  dots.forEach(d => d.onclick = () => { go(Number(d.dataset.i)); tick(); });
  cards.forEach((c, i) => c.addEventListener("click", () => {
    if (i !== cur) { go(i); tick(); return; }   // bấm thẻ bên cạnh: xoay tới thẻ đó
    if (onCenter) onCenter(c);
  }));
  let x0 = null, moved = false;
  st.addEventListener("pointerdown", e => { x0 = e.clientX; moved = false; pause(true); });
  st.addEventListener("pointermove", e => { if (x0 !== null && Math.abs(e.clientX - x0) > 8) moved = true; });
  st.addEventListener("pointerup", e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1)); setTimeout(() => pause(false), 4000); });
  st.addEventListener("pointercancel", () => { x0 = null; pause(false); });
  st.addEventListener("click", e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  // Thẻ bên cạnh nằm "lùi sâu" trong không gian 3D nên chuột hay trúng lớp nền → tự tìm thẻ dưới con trỏ
  const theDuoiChuot = (x, y) => cards.map((c, i) => ({ c, i, z: +c.style.zIndex || 0, r: c.getBoundingClientRect() }))
    .filter(o => o.c.style.pointerEvents !== "none" && x >= o.r.left && x <= o.r.right && y >= o.r.top && y <= o.r.bottom)
    .sort((a, b) => b.z - a.z)[0];
  st.addEventListener("click", e => {
    if (cards.some(c => c.contains(e.target))) return;
    const o = theDuoiChuot(e.clientX, e.clientY); if (o) o.c.click();
  });
  st.addEventListener("dragstart", e => e.preventDefault());
  box.addEventListener("mouseenter", () => pause(true), { signal: lifecycle.signal }); box.addEventListener("mouseleave", () => pause(false), { signal: lifecycle.signal });
  box.addEventListener("focusin", () => pause(true), { signal: lifecycle.signal }); box.addEventListener("focusout", () => pause(false), { signal: lifecycle.signal });
  box.tabIndex = 0;
  box.addEventListener("keydown", e => {
    if (e.key === "ArrowRight") { go(cur + 1); e.preventDefault(); }
    if (e.key === "ArrowLeft") { go(cur - 1); e.preventDefault(); }
    if (e.key === "Enter" && e.target === box) cards[cur].click();
  }, { signal: lifecycle.signal });
  document.addEventListener("visibilitychange", tick, { signal: lifecycle.signal });
  addEventListener("resize", () => { if (gan) draw(); }, { passive: true, signal: lifecycle.signal });
  const observer = new IntersectionObserver(es => { inView = es[0].isIntersecting; tick(); }, { threshold: .3 });
  observer.observe(box);
  // Chỉ xếp thẻ khi vòng xoay sắp vào màn hình: lúc mở web khỏi phải tính cả sáu vòng đang ẩn
  const ganToi = new IntersectionObserver(es => { gan = es[es.length - 1].isIntersecting; if (gan) draw(); }, { rootMargin: "600px 0px" });
  ganToi.observe(box);
  box.__vongCleanup = () => { paused = true; clearTimeout(timer); lifecycle.abort(); observer.disconnect(); ganToi.disconnect(); };
  return { pause, go };
}

/* ================= Hạng học viên (F → SSS+): leo hạng nhờ đi học, làm bài, có bài nổi bật ================= */
// XP thưởng / thành tựu anh chị trao trên web (Firestore: xephang) — gộp với dữ liệu trong file
let XP_DONG = [], TT_DONG = [];
// Mốc XP từng hạng — đã tăng độ khó gấp 5 lần (10/10/2026)
const RANK = [
  { ma: "F", xp: 0, mau: "#9aa3ad", kim: "Sắt", ten: "Người Mới", mo: "Vừa vào lớp, bắt đầu hành trình." },
  { ma: "E", xp: 500, mau: "#3fcf5b", kim: "Đồng", ten: "Tập Sự", mo: "Đã có bài đầu tiên được chọn hoặc đi học đều." },
  { ma: "D", xp: 1000, mau: "#20c9a6", kim: "Thép", ten: "Học Việc", mo: "Đi học đều, bắt đầu có bài tốt." },
  { ma: "C", xp: 2000, mau: "#3ec6e0", kim: "Bạc", ten: "Chăm Chỉ", mo: "Tiềm năng bắt đầu lộ rõ." },
  { ma: "B", xp: 3500, mau: "#3d6bff", kim: "Vàng", ten: "Dân Chuyên", mo: "Nền tảng chắc, làm bài đầy đủ." },
  { ma: "A", xp: 7000, mau: "#9b5cff", kim: "Bạch Kim", ten: "Lão Làng", mo: "Trên mức trung bình của lớp." },
  { ma: "S", xp: 17000, mau: "#ffc400", kim: "Kim Cương", ten: "Cao Thủ", mo: "Được cả lớp công nhận." },
  { ma: "SS", xp: 27000, mau: "#ff8a1f", kim: "Tinh Anh", ten: "Đại Cao Thủ", mo: "Nhóm học viên giỏi nhất." },
  { ma: "SSS", xp: 37000, mau: "#ff3b3b", kim: "Huyền Thoại", ten: "Bậc Thầy", mo: "Rất ít người đạt được." },
  { ma: "SSS+", xp: 47000, mau: "rainbow", kim: "Thách Đấu", ten: "Huyền Thoại Thạch Thất", mo: "Đỉnh cao tuyệt đối — vượt mọi giới hạn." },
];
// Cách tính điểm kinh nghiệm (XP) — anh chị sửa số ở đây nếu muốn
const XP = { buoi: 10, baiTap: 15, baiHoc: 5, diemGioi: 10, dangWeb: 20 };
const DANG_WEB_TU = "2026-12-22"; // điểm "bài được đăng lên web" chỉ tính từ ngày này, để hạng cũ không nhảy
const laHocVien = b => !b.tg && (!b.chucVu || b.chucVu === "Học viên");
// Mùa xếp hạng bắt đầu: mọi học viên khởi đầu ở hạng F (1 sao), chỉ tính hoạt động SAU ngày này
const RANK_BAT_DAU = "2026-10-09";
const laBaiHV = b => !!b.hocVien && !b.tg && !b.mau && (!b.chucVu || b.chucVu === "Học viên");   // không tính bài của giáo viên, trợ giảng, bài mẫu
function tinhRank(dd, prog, fb, ten) {
  const moc = new Date(RANK_BAT_DAU + "T23:59:59+07:00").getTime();
  const sau = v => typeof v === "number" && v > moc;
  const buoi = Object.entries(dd || {}).filter(([k, v]) => /^\d{4}-\d{2}-\d{2}_/.test(k) && coMat(v) && k.slice(0, 10) > RANK_BAT_DAU).length;
  const baiTap = Object.values((prog || {}).baitap || {}).filter(sau).length;
  const baiHoc = [...Object.values((prog || {}).bai || {}), ...Object.values((prog || {}).buoi || {})].filter(sau).length;   // bài giáo trình cũ + buổi học xong
  const gioi = Object.values(fb || {}).filter(x => x && sau(x.luc) && soDiem(x.diem) !== null && soDiem(x.diem) >= 8).length;
  // Bài vẽ nổi bật là bài của lớp, không cộng XP riêng cho học viên (22/12/2026). XP tính độ chăm: đi học, nộp bài, học bài, bài điểm cao, bài được đăng.
  // Mỗi bài của học viên được đăng lên web: +20. Lọt Top không cộng thêm.
  const dang = ten ? BAIVE_DONG.filter(b => laBaiHV(b) && String(b.ngay || "") >= DANG_WEB_TU && cungNguoi(ten, b.hocVien)).length : 0, nb = [], top1 = 0;
  const thuongDs = ten ? [...(XP_THUONG || []), ...XP_DONG].filter(x => x.hocVien && cungNguoi(ten, x.hocVien)) : [];
  const thuong = thuongDs.reduce((a, x) => a + (Number(x.xp) || 0), 0);
  const xp = buoi * XP.buoi + baiTap * XP.baiTap + baiHoc * XP.baiHoc + gioi * XP.diemGioi + dang * XP.dangWeb + thuong;
  let i = 0; RANK.forEach((r, j) => { if (xp >= r.xp) i = j; });
  const r = RANK[i], next = RANK[i + 1] || null;
  const pct = next ? Math.round((xp - r.xp) / (next.xp - r.xp) * 100) : 100;
  return { xp, r, i, next, pct, buoi, baiTap, baiHoc, gioi, dang, nb: nb.length, top1, thuong, thuongDs, huyenThoai: thuongDs.some(x => x.huyenThoai) };
}
const huyHieu = (r, i, cls = "", ten = "") => cls === "xs"
  ? `<span class="rk-chip t${i}${r.mau === "rainbow" ? " rb" : ""}" data-rk="${esc(ten)}" role="button" tabindex="0" style="--rc:${r.mau === "rainbow" ? "#ffd6ff" : r.mau}" title="Hạng ${r.ma} · ${r.kim} · ${r.ten} — xem cách leo hạng">
  <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 6l20 9v16c0 13-9 22-20 27C21 53 12 44 12 31V15z"/></svg><small>RANK</small><b>${r.ma}</b><i>${i >= 3 ? (i + 1) + "★" : "★".repeat(i + 1)}</i><em>${r.ten}</em></span>`
  : `<span class="rk-badge t${i} ${cls}${r.mau === "rainbow" ? " rb" : ""}" data-rk="${esc(ten)}" style="--rc:${r.mau === "rainbow" ? "#ffd6ff" : r.mau}" title="Hạng ${r.ma} · ${r.kim} · ${r.ten}">
  <svg viewBox="0 0 64 64" aria-hidden="true"><path class="w" d="M6 22c6 2 10 6 12 12-6-1-10-5-12-12zM58 22c-6 2-10 6-12 12 6-1 10-5 12-12z"/><path class="s" d="M32 6l20 9v16c0 13-9 22-20 27C21 53 12 44 12 31V15z"/></svg>
  <b>${r.ma}</b><i>${"★".repeat(i + 1)}</i></span>`;
function theRank(t) {
  return `<div class="rk-card t${t.i}" style="--rc:${t.r.mau === "rainbow" ? "#ffd6ff" : t.r.mau}">
    ${khungAvatar(t.r, t.i, (myHv && myHv.ten) || (user && user.displayName), myAvatar || (user && user.photoURL), "lg")}
    <div class="rk-in"><p class="eyebrow">Hạng của em</p><h3>Hạng ${t.r.ma} <span>· ${t.r.kim} · ${t.r.ten}</span></h3>
      <div class="rk-bar"><i style="width:${t.pct}%"></i></div>
      <p class="rk-sub"><b class="num">${t.xp} XP</b>${t.next ? ` · còn <b class="num">${t.next.xp - t.xp} XP</b> nữa lên hạng ${t.next.ma}` : " · đã đạt hạng cao nhất!"}</p>
      <ul class="rk-chi"><li>${t.buoi} buổi đi học</li><li>${t.baiTap} bài tập đã nộp</li><li>${t.baiHoc} buổi giáo trình</li><li>${t.gioi} bài điểm ≥ 8</li>${t.dang ? `<li>${t.dang} bài được đăng lên web</li>` : ""}<li>${t.nb} bài nổi bật</li>${t.thuong ? `<li>+${t.thuong} XP thưởng</li>` : ""}</ul>
      <button class="btn small rk-mo" type="button" data-rk="">Xem bảng hạng & cách leo rank</button>
      <details class="rk-cach"><summary>Cách leo hạng ▾</summary>
        <p>Mỗi buổi đi học +${XP.buoi} XP · nộp 1 bài tập +${XP.baiTap} · học xong 1 buổi giáo trình +${XP.baiHoc} · bài được chấm từ 8 điểm +${XP.diemGioi} · bài vẽ được anh chị đăng lên web +${XP.dangWeb}.</p>
        <div class="rk-list">${RANK.map((r, j) => `<span class="${j === t.i ? "on" : ""}">${huyHieu(r, j, "sm")}<small>${r.xp}+</small></span>`).join("")}</div>
      </details></div></div>`;
}

const KIM_LOAI = [["#f2f4f7", "#8c939d", "#3a3f47"], ["#ffe2c4", "#b9774a", "#4a2a17"], ["#e6fff9", "#5fb3a3", "#1f4a42"], ["#ffffff", "#b9c3cf", "#4b535e"], ["#fff3c4", "#d9a63a", "#5a3c0c"],
  ["#ffffff", "#c9c2e8", "#4a4366"], ["#fff6cf", "#f0b72e", "#6b4300"], ["#ffe6c7", "#f08a2a", "#5c2200"], ["#ffe1d6", "#e0473f", "#4a0508"], ["#ffffff", "#f3b6ff", "#5b2a6e"]];
/* Khung thẻ bài nổi bật theo hạng: viền, góc móc, thanh ngang giữa ảnh và tên (tự vẽ) */
function khungThe(r, i) {
  const id = "kt" + Math.random().toString(36).slice(2, 8), c = r.mau === "rainbow" ? "#ff9cf5" : r.mau, KL = KIM_LOAI[i];
  const M = `url(#${id}m)`, A = `url(#${id}a)`;
  const defs = `<defs><linearGradient id="${id}m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${KL[0]}"/><stop offset=".5" stop-color="${KL[1]}"/><stop offset="1" stop-color="${KL[2]}"/></linearGradient>
    <linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity=".75"/></linearGradient>${r.mau === "rainbow" ? `<linearGradient id="${id}r"><stop offset="0" stop-color="#ff5a5a"/><stop offset=".25" stop-color="#ffc400"/><stop offset=".5" stop-color="#3fcf5b"/><stop offset=".75" stop-color="#3ec6e0"/><stop offset="1" stop-color="#9b5cff"/></linearGradient>` : ""}</defs>`;
  // thanh ngang (càng cao càng nhiều chi tiết)
  const t = [];
  t.push(`<rect x="8" y="13.5" width="284" height="${i >= 3 ? 3.5 : 2.2}" rx="1" fill="${M}"/>`);
  if (i >= 2) t.push(`<rect x="34" y="19" width="232" height="1.2" fill="${M}" opacity=".8"/><path d="M8 13.5l-6 4 6 4M292 13.5l6 4-6 4" fill="none" stroke="${M}" stroke-width="2"/>`);
  if (i >= 1) t.push(`<path d="M128 13l22 13 22-13h-7l-15 8-15-8z" fill="${M}"/>`);
  if (i >= 4) t.push(`<path d="M116 15l16 8 18 11 18-11 16-8z" fill="${A}" opacity=".9"/><path d="M58 15l6-6 6 6-6 6zM230 15l6-6 6 6-6 6z" fill="${A}" stroke="#fff" stroke-width=".6"/>`);
  if (i >= 3) t.push(`<path d="M150 3l8 11-8 11-8-11z" fill="${A}" stroke="#fff" stroke-width=".8"/><path d="M150 3l3 11-3 11" fill="#fff" opacity=".4"/>`);
  if (i >= 5) t.push(`<circle cx="36" cy="15" r="5" fill="${A}" stroke="${M}" stroke-width="2"/><circle cx="264" cy="15" r="5" fill="${A}" stroke="${M}" stroke-width="2"/><path d="M84 15c20-10 40-12 54-10M216 15c-20-10-40-12-54-10" fill="none" stroke="${M}" stroke-width="2"/>`);
  if (i >= 6) t.push(`<path d="M132 24l18 14 18-14-8 1-10 7-10-7zM96 18l-14 8h20zM204 18l14 8h-20z" fill="${M}"/>`);
  if (i >= 7) t.push(`<path d="M2 15C-2 6 4-2 14-4c-6 5-8 12-4 19zM298 15c4-9-2-17-12-19 6 5 8 12 4 19z" fill="${M}" stroke="${c}" stroke-width=".6"/>`);
  if (r.mau === "rainbow") t.push(`<rect x="8" y="13.5" width="284" height="3.5" rx="1" fill="url(#${id}r)" opacity=".65"/>`);
  const thanh = `<svg class="kt-thanh" viewBox="-6 -8 312 48" aria-hidden="true">${defs}${t.join("")}</svg>`;
  // góc trên (trái, phải đối xứng) — kim loại 2 tông (mép sáng + mép tối), dải màu khảm, mũi móc vuốt nhọn
  const g = [], d = [], k0 = KL[0], k2 = KL[2], W = i >= 4 ? 7 : 5, L = i >= 4 ? 92 : 70;
  if (i >= 1) {
    g.push(`<path d="M0 ${L}V22C0 9 9 0 22 0H${L}v${W}H24C13 ${W} ${W} 13 ${W} 24V${L}z" fill="${M}"/>`);
    g.push(`<path d="M.8 ${L}V22C.8 9.5 9.5 .8 22 .8H${L}" fill="none" stroke="${k0}" stroke-width=".9" opacity=".9"/>`);
    g.push(`<path d="M${W - .6} ${L}V24C${W - .6} 14 14 ${W - .6} 24 ${W - .6}H${L}" fill="none" stroke="${k2}" stroke-width=".9"/>`);
  }
  if (i >= 2) g.push(`<path d="M${W / 2} ${L - 2}V23C${W / 2} 12 12 ${W / 2} 23 ${W / 2}H${L - 2}" fill="none" stroke="${c}" stroke-width="${i >= 4 ? 1.8 : 1.3}"/>`);
  if (i >= 3) g.push(`<path d="M${L} 0c6 0 10 2 13 6-1 5-4 9-9 12 2-4 2-7 0-9-1-2-3-3-4-3z" fill="${M}" stroke="${k2}" stroke-width=".5"/><path d="M0 ${L}c0 6 2 10 6 13 5-1 9-4 12-9-4 2-7 2-9 0-2-1-3-3-3-4z" fill="${M}" stroke="${k2}" stroke-width=".5"/>`);
  if (i >= 5) g.push(`<path d="M9 40C10 24 22 10 40 8c-6 4-10 8-12 13-9 3-15 10-19 19z" fill="${M}" stroke="${k2}" stroke-width=".5"/><path d="M14 31c4-8 10-13 18-15" fill="none" stroke="${c}" stroke-width="1.2"/><path d="M9 9l7-2-2 7-7 2z" fill="${A}" stroke="#fff" stroke-width=".6"/>`);
  if (i >= 7) g.push(`<path d="M30 8c12-3 24 0 32 8-9-3-19-4-30-1z" fill="${A}"/>`);
  // lưỡi trăng khuyết vươn lên từ hai góc dưới (A+)
  if (i >= 4) {
    d.push(`<path d="M0 30C4 58 22 80 56 94H40C18 86 4 66 0 46z" fill="${M}"/><path d="M1 36C6 60 22 80 50 92" fill="none" stroke="${c}" stroke-width="1.6"/><path d="M0 30C4 58 22 80 56 94" fill="none" stroke="${k0}" stroke-width=".8" opacity=".85"/>`);
    if (i >= 6) d.push(`<path d="M0 62C8 78 20 88 36 94H24C12 88 4 80 0 72z" fill="#14161d" stroke="${M}" stroke-width="1"/>`);
  }
  const goc = (g.length ? `<svg class="kt-goc l" viewBox="0 0 110 110" aria-hidden="true">${defs}${g.join("")}</svg><svg class="kt-goc r" viewBox="0 0 110 110" aria-hidden="true">${defs.replaceAll(id, id + "b")}${g.join("").replaceAll(id, id + "b")}</svg>` : "")
    + (d.length ? `<svg class="kt-duoi l" viewBox="0 0 96 96" aria-hidden="true">${defs.replaceAll(id, id + "d")}${d.join("").replaceAll(id, id + "d")}</svg><svg class="kt-duoi r" viewBox="0 0 96 96" aria-hidden="true">${defs.replaceAll(id, id + "e")}${d.join("").replaceAll(id, id + "e")}</svg>` : "");
  // huy hiệu tròn ở đáy (S+)
  const day = i >= 5 ? `<svg class="kt-day" viewBox="0 0 40 40" aria-hidden="true">${defs.replaceAll(id, id + "c")}<circle cx="20" cy="20" r="15" fill="#0b0d14" stroke="${M.replace(id, id + "c")}" stroke-width="3"/><path d="M20 9l6 11-6 11-6-11z" fill="${A.replace(id, id + "c")}"/></svg>` : "";
  return `<span class="kt t${i}${r.mau === "rainbow" ? " rb" : ""}" style="--rc:${c};--k0:${KL[0]};--k1:${KL[1]};--k2:${KL[2]}" aria-hidden="true">${goc}${thanh}${day}</span>`;
}
/* Huy hiệu riêng "HUYỀN THOẠI CỦA LỚP" (tự vẽ): khiên đỏ thẫm, vương miện vàng, đôi cánh, dải băng */
function logoHuyenThoai(cls = "") {
  const id = "ht" + Math.random().toString(36).slice(2, 8);
  const canh = `<path d="M78 30C56 17 30 13 4 19c22 6 44 13 68 22z"/><path d="M76 41C54 34 30 33 8 41c22 5 44 8 66 10z"/><path d="M76 52c-18 0-38 4-54 13 19-1 37-3 52-6z"/>`;
  return `<span class="ht-logo ${cls}" title="Huyền thoại của lớp Thạch Thất"><svg viewBox="0 -4 200 96" aria-hidden="true">
    <defs><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6cf"/><stop offset=".5" stop-color="#f0b72e"/><stop offset="1" stop-color="#7a4a00"/></linearGradient>
      <linearGradient id="${id}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6b6b"/><stop offset=".55" stop-color="#b3101e"/><stop offset="1" stop-color="#3a0006"/></linearGradient>
      <radialGradient id="${id}d" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#4a0a12"/><stop offset="1" stop-color="#12030a"/></radialGradient></defs>
    <g fill="url(#${id}g)" stroke="#3a2400" stroke-width=".8">${canh}<g transform="matrix(-1 0 0 1 200 0)">${canh}</g></g>
    <path d="M87 20l3-13 6 7 4-10 4 10 6-7 3 13q-13-4-26 0z" fill="url(#${id}g)" stroke="#3a2400" stroke-width=".8"/>
    <circle cx="100" cy="2.5" r="2.4" fill="#ff4d5e" stroke="#fff6cf" stroke-width=".6"/>
    <circle cx="100" cy="43" r="24" fill="url(#${id}d)" stroke="url(#${id}g)" stroke-width="4"/>
    <circle cx="100" cy="43" r="19.5" fill="none" stroke="#f0b72e" stroke-width=".8" opacity=".8"/>
    <path d="M100 63c-11-4-16-13-13-24 4 7 8 11 13 13zM100 63c11-4 16-13 13-24-4 7-8 11-13 13z" fill="url(#${id}g)" stroke="#3a2400" stroke-width=".6"/>
    <path d="M100 19l9 18-9 24-9-24z" fill="url(#${id}r)" stroke="url(#${id}g)" stroke-width="1.4"/>
    <path d="M100 19v42M91 37h18M100 19l-4 18 4 24M100 19l4 18-4 24" fill="none" stroke="#fff" stroke-width=".55" opacity=".55"/>
    <path d="M100 21l3 15h-6z" fill="#fff" opacity=".45"/>
    <path d="M46 70h108l-7 8 7 8H46l7-8z" fill="url(#${id}r)" stroke="url(#${id}g)" stroke-width="1.8"/>
    <text x="100" y="81.5" text-anchor="middle" class="ht-chu">HUYỀN THOẠI</text></svg></span>`;
}
/* Khung avatar theo hạng — tự vẽ, hạng càng cao khung càng cầu kỳ */
const chuCai = t => String(t || "").trim().split(/\s+/).slice(-2).map(w => w[0] || "").join("").toUpperCase() || "?";
/* Ảnh đại diện: ảnh em tự đổi (Tài khoản) → ảnh Google → ảnh anh chị đặt sẵn trong data */
// Mỗi tài khoản một ảnh riêng: lưu theo Gmail (máy dùng chung không bị lẫn ảnh của người khác)
let myAvatar = "";
const AVA_KEY = m => "lvtt-avatar:" + String(m || "").toLowerCase();
try { localStorage.removeItem("lvtt-avatar"); } catch (e) {} // khoá cũ dùng chung cho mọi tài khoản — bỏ
function napAvatarMay(m) { myAvatar = ""; if (!m) return; try { myAvatar = localStorage.getItem(AVA_KEY(m)) || ""; } catch (e) {} }
const boDau = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").toLowerCase().trim();
function anhCua(ten) {
  try { // myHv/user khai báo phía sau: lúc trang mới mở thì bỏ qua
    const me = (myHv && myHv.ten) || (user && user.displayName);
    if (ten && me && boDau(ten) === boDau(me) && (myAvatar || (user && user.photoURL))) return myAvatar || user.photoURL;
  } catch (e) {}
  const k = Object.keys(AVATAR || {}).find(n => boDau(n) === boDau(ten));
  return k ? AVATAR[k] : "";
}
function khungAvatar(r, i, ten = "", anh = "", cls = "") {
  const id = "ka" + Math.random().toString(36).slice(2, 8), c = r.mau === "rainbow" ? "#ff9cf5" : r.mau;
  // kim loại của khung theo hạng: thép → đồng → bạc → vàng → bạch kim → vàng ròng…
  const KL = KIM_LOAI[i];
  const M = `url(#${id}m)`, A = `url(#${id}a)`, g = [];
  const la = (cx, cy, rot, s = 1) => `<ellipse cx="${cx}" cy="${cy}" rx="${6.6 * s}" ry="${2.6 * s}" transform="rotate(${rot} ${cx} ${cy})"/>`;
  // nhành nguyệt quế hai bên (E+)
  if (i >= 1) { const L = []; for (let k = 0; k < 5; k++) { const t = (118 + k * 11) * Math.PI / 180, x = 50 + 47 * Math.cos(t), y = 48 + 47 * Math.sin(t), rot = (118 + k * 11) + 90 + 28;
      L.push(la(x.toFixed(1), y.toFixed(1), rot, 1 - k * .08), la((100 - x).toFixed(1), y.toFixed(1), 180 - rot, 1 - k * .08)); }
    g.push(`<g fill="${M}" stroke="${KL[2]}" stroke-width=".4">${L.join("")}</g>`); }
  // mũi giáo + ngọc trên đỉnh (C+)
  if (i >= 2) g.push(`<path d="M50-10l4 9-4 10-4-10z" fill="${M}" stroke="${KL[2]}" stroke-width=".5"/><path d="M44 6q6-5 12 0" fill="none" stroke="${M}" stroke-width="2"/><circle cx="50" cy="3" r="2.6" fill="${A}" stroke="#fff" stroke-width=".5"/>`);
  // ngọc hai bên trong giá đỡ (B+)
  if (i >= 3) g.push(`<g><path d="M3 41q-6 7 0 14M97 41q6 7 0 14" fill="none" stroke="${M}" stroke-width="2.2"/><path d="M2 48l5-6 5 6-5 6zM88 48l5-6 5 6-5 6z" fill="${A}" stroke="#fff" stroke-width=".6"/></g>`);
  // lưỡi cánh hai lớp (A+)
  if (i >= 4) g.push(`<path d="M6 30C-7 42-8 62 4 76c-5-14-4-30 2-46zM94 30c13 12 14 32 2 46 5-14 4-30-2-46z" fill="${M}" stroke="${KL[2]}" stroke-width=".5"/><path d="M-1 22c-15 16-15 44 1 62-9-19-9-41-1-62zM101 22c15 16 15 44-1 62 9-19 9-41 1-62z" fill="${M}" opacity=".75"/>`);
  // vương miện (S+)
  if (i >= 5) g.push(`<path d="M31 11l1-12 8 7 10-12 10 12 8-7 1 12q-19-6-38 0z" fill="${M}" stroke="${KL[2]}" stroke-width=".6"/><circle cx="32" cy="-1" r="1.8" fill="${A}"/><circle cx="68" cy="-1" r="1.8" fill="${A}"/><circle cx="50" cy="-6" r="2.4" fill="${A}" stroke="#fff" stroke-width=".5"/>`);
  // lưỡi lửa phía dưới (SS+)
  if (i >= 6) g.push(`<path d="M20 84C8 82 2 70 5 58c3 8 8 12 14 12-3 5-2 10 1 14zM80 84c12-2 18-14 15-26-3 8-8 12-14 12 3 5 2 10-1 14z" fill="${A}" opacity=".9"/><path d="M27 92c-8 1-14-3-17-9 6 2 11 1 15-3z M73 92c8 1 14-3 17-9-6 2-11 1-15-3z" fill="${M}"/>`);
  // sừng + ngọc đáy (SS+)
  if (i >= 7) g.push(`<path d="M28 14C15 9 9-2 12-14c3 11 10 17 20 19zM72 14c13-5 19-16 16-28-3 11-10 17-20 19z" fill="${M}" stroke="${KL[2]}" stroke-width=".6"/><circle cx="50" cy="101" r="5.5" fill="#07080c" stroke="${M}" stroke-width="2"/><circle cx="50" cy="101" r="2.4" fill="${A}"/>`);
  anh = anh || anhCua(ten);
  const nen = anh ? `<image href="${esc(anh)}" x="14" y="12" width="72" height="72" clip-path="url(#${id}c)" preserveAspectRatio="xMidYMid slice"/>`
    : `<text x="50" y="56.5" text-anchor="middle" class="ka-chu" fill="${M}">${esc(chuCai(ten))}</text>`;
  const notch = i >= 3 ? [...Array(12)].map((_, k) => `<circle cx="50" cy="8.6" r=".9" transform="rotate(${k * 30 + 15} 50 48)"/>`).join("") : "";
  return `<span class="ka t${i}${r.mau === "rainbow" ? " rb" : ""} ${cls}" style="--rc:${c}" title="Khung hạng ${r.ma} · ${r.kim}"><svg viewBox="-18 -18 136 132" aria-hidden="true">
    <defs><clipPath id="${id}c"><circle cx="50" cy="48" r="36"/></clipPath>
      <linearGradient id="${id}m" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="${KL[0]}"/><stop offset=".5" stop-color="${KL[1]}"/><stop offset="1" stop-color="${KL[2]}"/></linearGradient>
      <linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity=".7"/></linearGradient>
      <radialGradient id="${id}b" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#1b2030"/><stop offset=".8" stop-color="#090b11"/><stop offset="1" stop-color="${c}" stop-opacity=".35"/></radialGradient></defs>
    ${g.join("")}
    <circle cx="50" cy="48" r="36" fill="url(#${id}b)"/>${nen}
    <circle cx="50" cy="48" r="43.4" fill="none" stroke="${KL[0]}" stroke-width=".6" opacity=".55"/>
    <circle cx="50" cy="48" r="40" fill="none" stroke="${M}" stroke-width="${i >= 5 ? 6.5 : 5.5}"/>
    <circle cx="50" cy="48" r="40" fill="none" stroke="#000" stroke-width=".6" stroke-dasharray="1 5.3" opacity=".35"/>
    <g fill="${KL[0]}" opacity=".8">${notch}</g>
    <circle cx="50" cy="48" r="36.6" fill="none" stroke="${i ? c : KL[1]}" stroke-width="1.1"/>
    <path d="M31 84h38l5 6.5-5 6.5H31l-5-6.5z" fill="#07080c" stroke="${M}" stroke-width="1.6"/>
    <text x="50" y="93.6" text-anchor="middle" class="ka-ma" fill="${i ? A : KL[0]}">${r.ma}</text></svg></span>`;
}

/* ================= Thành tựu (trọn đời, 4 cấp Đồng → Bạc → Vàng → Kim Cương) ================= */
const G = { // biểu tượng tự vẽ cho từng thành tựu
  mau: '<path d="M32 12c-12 0-22 8-22 19 0 8 6 12 12 12 3 0 4 2 4 4 0 4 3 6 7 6 12 0 21-9 21-21S45 12 32 12z"/><circle cx="21" cy="28" r="3.6" class="h"/><circle cx="30" cy="20" r="3.6" class="h"/><circle cx="41" cy="21" r="3.6" class="h"/><circle cx="46" cy="31" r="3.6" class="h"/>',
  hinhhoa: '<path d="M44 8l12 12-28 28-15 3 3-15z"/><path d="M16 36l12 12" class="h2"/><path d="M40 12l12 12" class="h2"/><path d="M8 56c8-2 14-2 20 0" class="h2"/>',
  bocuc: '<circle cx="19" cy="19" r="11"/><rect x="36" y="8" width="20" height="20" rx="2" opacity=".75"/><path d="M32 30l20 26H12z" opacity=".9"/><path d="M6 60h52" class="h2"/>',
  chuyencan: '<path d="M33 6c2 10 14 14 14 28 0 10-7 18-15 18s-15-8-15-17c0-8 5-12 7-17 2 5 4 7 7 8-1-8 0-14 2-20z"/><path d="M32 52c-5 0-8-4-8-8 0-5 4-7 5-11 3 4 11 7 11 12 0 4-3 7-8 7z" class="h"/>',
  diemvang: '<circle cx="30" cy="34" r="20"/><circle cx="30" cy="34" r="13" class="h"/><circle cx="30" cy="34" r="6"/><path d="M30 34L54 10M46 10h8v8" class="h2"/>',
  noibat: '<rect x="8" y="12" width="48" height="40" rx="3"/><rect x="14" y="18" width="36" height="28" rx="1" class="h"/><path d="M32 22l3.2 6.6 7.2 1-5.2 5 1.3 7.2L32 38.4 25.5 41.8l1.3-7.2-5.2-5 7.2-1z"/>',
  quanquan: '<path d="M8 22l12 10 12-20 12 20 12-10-5 26H13z"/><rect x="13" y="50" width="38" height="6" rx="2"/><circle cx="8" cy="20" r="4"/><circle cx="32" cy="10" r="4"/><circle cx="56" cy="20" r="4"/>',
  chamchi: '<path d="M18 50C8 42 6 28 12 16M46 50c10-8 12-22 6-34" class="h2"/><path d="M12 22l-5-3M10 30l-6 0M12 38l-6 3M52 22l5-3M54 30l6 0M52 38l6 3" class="h2"/><path d="M34 10L22 34h10l-4 20 14-26H32z"/>',
  thithu: '<path d="M32 12L4 24l28 12 28-12z"/><path d="M16 30v12c0 5 8 9 16 9s16-4 16-9V30L32 37z" opacity=".85"/><path d="M56 26v16" class="h2"/><circle cx="56" cy="44" r="3"/>',
};
const THANH_TUU = [
  { ma: "mau", ten: "Hoạ Sĩ Sắc Màu", mo: "Nộp bài tập màu / trang trí màu", dv: "bài màu", moc: [25, 75, 150, 250], mau: "#ff5fa2" },
  { ma: "hinhhoa", ten: "Bàn Tay Than Chì", mo: "Nộp bài hình hoạ: tượng, chân dung, tĩnh vật", dv: "bài hình hoạ", moc: [25, 75, 150, 250], mau: "#c9d1dc" },
  { ma: "bocuc", ten: "Kiến Trúc Sư Bố Cục", mo: "Nộp bài bố cục, sắc độ, Mỹ thuật 2", dv: "bài bố cục", moc: [25, 75, 150, 250], mau: "#57a6ff" },
  { ma: "chuyencan", ten: "Ngọn Lửa Chuyên Cần", mo: "Đi học đầy đủ (anh chị điểm danh có mặt)", dv: "buổi", moc: [50, 150, 300, 500], mau: "#ff7a2f" },
  { ma: "diemvang", ten: "Điểm Vàng", mo: "Bài được anh chị chấm từ 8 điểm", dv: "bài ≥ 8đ", moc: [15, 50, 125, 250], mau: "#ffd23f" },
  { ma: "noibat", ten: "Ngôi Sao Phòng Tranh", mo: "Có bài lên mục Bài vẽ nổi bật", dv: "bài nổi bật", moc: [5, 15, 50, 100], mau: "#b98cff" },
  { ma: "quanquan", ten: "Quán Quân Tuần", mo: "Bài đạt Top 1 Bài vẽ nổi bật", dv: "lần Top 1", moc: [5, 15, 25, 50], mau: "#ffc400" },
  { ma: "chamchi", ten: "Top Chăm Chỉ", mo: "Anh chị trao cho học viên chăm nhất tháng", dv: "lần được trao", moc: [5, 15, 30, 50], mau: "#4fe0a6", trao: true },
  { ma: "thithu", ten: "Thủ Khoa Thi Thử", mo: "Điểm cao nhất một đợt thi thử", dv: "lần thủ khoa", moc: [5, 10, 15, 25], mau: "#ff4d5e", trao: true },
];
const CAP = [{ ten: "Chưa mở", mau: "#3a3f4b" }, { ten: "Đồng", mau: "#d08a52" }, { ten: "Bạc", mau: "#dfe6f0" }, { ten: "Vàng", mau: "#ffcf3a" }, { ten: "Kim Cương", mau: "#7ff3ff" }];
// Cùng một người? Khớp cả tên (không phân biệt dấu, hoa thường). Bản ghi từ 2 chữ trở lên được là phần cuối
// họ tên đầy đủ ("Văn Bảo" ↔ "Nguyễn Văn Bảo"); tên 1 chữ ("Linh") chỉ khớp đúng "Linh" — không cộng nhầm cho mọi bạn tên …Linh
function cungNguoi(day, ghi) {
  const chuan = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "d").toLowerCase().replace(/\s+/g, " ").trim();
  const a = chuan(day), b = chuan(ghi); if (!a || !b) return false;
  return a === b || (b.includes(" ") && a.endsWith(" " + b));
}
function tinhThanhTuu(dd, prog, fb, ten, hw = []) {
  const bo = t => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").toLowerCase().trim();
  const cua = x => ten && x && cungNguoi(ten, x);
  const loai = t => { t = bo(t); return /bo cuc|my thuat 2|\bmt2\b|sac do/.test(t) ? "bocuc" : /\bmau\b|trang tri/.test(t) ? "mau" : /hinh hoa|tuong|chan dung|tinh vat|ky hoa|dung hinh|khoi|than chi/.test(t) ? "hinhhoa" : ""; };
  const dem = { mau: 0, hinhhoa: 0, bocuc: 0, chuyencan: 0, diemvang: 0, noibat: 0, quanquan: 0, chamchi: 0, thithu: 0 };
  const nop = (prog || {}).baitap || {};
  hw.forEach(h => { if (nop[h.id]) { const l = loai([h.ten, h.khoa, h.lop].join(" ")); if (l) dem[l]++; } });
  const nb = nbAll().filter(b => !b.tg && cua(b.hocVien));
  nb.forEach(b => { const l = loai(b.loai + " " + (b.ghiChu || "")); if (l) dem[l]++; });
  dem.noibat = nb.length; dem.quanquan = nb.filter(b => b.hang === 1).length;
  dem.chuyencan = Object.entries(dd || {}).filter(([k, v]) => /^\d{4}-\d{2}-\d{2}_/.test(k) && coMat(v)).length;
  dem.diemvang = Object.values(fb || {}).filter(x => x && soDiem(x.diem) !== null && soDiem(x.diem) >= 8).length;
  const trao = [...(THANH_TUU_TRAO || []), ...TT_DONG].filter(x => cua(x.hocVien));
  trao.forEach(x => { if (x.ma in dem) dem[x.ma] += Number(x.so) || 1; });
  return THANH_TUU.map(a => {
    const n = dem[a.ma], cap = a.moc.filter(m => n >= m).length, toi = a.moc[cap] || null;
    return { ...a, n, cap, toi, pct: toi ? Math.round(n / toi * 100) : 100, ghi: trao.filter(x => x.ma === a.ma).map(x => x.ghiChu).filter(Boolean) };
  });
}
const UU_TIEN = ["thithu", "quanquan", "chamchi", "noibat", "diemvang", "chuyencan", "mau", "hinhhoa", "bocuc"];
const ttNoiNhat = ten => tinhThanhTuu(null, null, null, ten).filter(a => a.cap).sort((a, b) => b.cap - a.cap || UU_TIEN.indexOf(a.ma) - UU_TIEN.indexOf(b.ma)).slice(0, 1);
const huyHieuTT = (a, cap, cls = "") => `<span class="tt-em ${cls}${cap ? "" : " khoa"}" style="--tc:${a.mau};--cc:${CAP[cap].mau}" title="${a.ten}${cap ? " · " + CAP[cap].ten : " · chưa mở khoá"}">
  <svg viewBox="0 0 64 64" aria-hidden="true"><g class="ray">${[...Array(12)].map((_, k) => `<path d="M32 1l2 7h-4z" transform="rotate(${k * 30} 32 32)"/>`).join("")}</g><circle class="ring" cx="32" cy="32" r="25"/><g class="gl" transform="translate(13.5 13.5) scale(.58)">${G[a.ma]}</g></svg>${cap ? `<i>${["", "I", "II", "III", "IV"][cap]}</i>` : ""}</span>`;
function theThanhTuu(ds) {
  const mo = ds.filter(a => a.cap).length;
  return `<div class="tt-card"><div class="tt-head"><p class="eyebrow">Thành tựu của em</p><b class="num">${mo}/${ds.length}</b></div>
    <div class="tt-grid">${ds.map(a => `<div class="tt-it${a.cap ? " mo" : ""}">${huyHieuTT(a, a.cap)}<b>${a.ten}</b>
      <span class="tt-cap" style="--cc:${CAP[a.cap].mau}">${a.cap ? "Cấp " + CAP[a.cap].ten : "Chưa mở"}</span>
      <small>${a.toi ? `${a.n}/${a.toi} ${a.dv} → ${CAP[a.cap + 1].ten}` : "Đã đạt cấp cao nhất"}</small>
      <span class="tt-bar"><i style="width:${Math.min(100, a.pct)}%"></i></span>${a.ghi.length ? `<em>${a.ghi.map(esc).join(" · ")}</em>` : ""}</div>`).join("")}</div></div>`;
}

/* Bảng xếp hạng công khai trên trang chủ */
const bangRankHTML = () => `<div class="xh-row xh-th" role="row"><span>Hạng</span><span>Huy hiệu</span><span>Mô tả</span><span>Cần</span></div>` +
    RANK.map((r, i) => `<div class="xh-row t${i}" role="row" style="--rc:${r.mau === "rainbow" ? "#ffd6ff" : r.mau}">
      <b class="xh-ma${r.mau === "rainbow" ? " rb" : ""}">${r.ma}<small> RANK</small></b>${huyHieu(r, i, "sm")}
      <span class="xh-mo"><b><span class="xh-kim">${r.kim}</span> ${r.ten}</b><span>${r.mo}</span><i>${"★".repeat(i + 1)}</i></span><span class="xh-xp num">${r.xp} XP</span></div>`).join("");
// Các hạng trên trang Xếp hạng: một vòng xoay thẻ (gọn hơn bảng dài)
const bangVongHTML = () => `<div class="gv-ring rk-ring" aria-roledescription="vòng xoay" aria-label="Các hạng">
    <div class="gv-stage rk-stage">${RANK.map((r, i) => `<article class="gv rk-card" data-i="${i}" style="--rc:${r.mau === "rainbow" ? "#ffd6ff" : r.mau}" aria-roledescription="thẻ" aria-label="${i + 1} / ${RANK.length}: ${esc(r.kim)} ${esc(r.ten)}">
      <div class="gv-in rk-in">
        <span class="rk-top"><b class="xh-ma${r.mau === "rainbow" ? " rb" : ""}">${r.ma}<small> RANK</small></b>${huyHieu(r, i, "sm")}</span>
        <b class="rk-ten"><span class="xh-kim">${esc(r.kim)}</span> ${esc(r.ten)}</b>
        <span class="rk-mo">${esc(r.mo)}</span>
        <i class="rk-star">${"★".repeat(i + 1)}</i>
        <span class="rk-xp num">${r.xp} XP</span>
      </div></article>`).join("")}</div>
    <div class="gv-ctl">
      <button type="button" class="gv-nav" id="rk-prev" aria-label="Hạng trước">‹</button>
      <div class="gv-dots" id="rk-dots">${RANK.map((r, i) => `<button type="button" data-i="${i}" aria-label="${esc(r.kim)} ${esc(r.ten)}"></button>`).join("")}</div>
      <button type="button" class="gv-nav" id="rk-next" aria-label="Hạng sau">›</button>
    </div></div>`;
const cachXpHTML = () => `<ul class="xh-xpl">
    <li><b>+${XP.buoi}</b><span>Mỗi buổi đi học (anh chị điểm danh có mặt)</span></li>
    <li><b>+${XP.baiTap}</b><span>Mỗi bài tập đã nộp</span></li>
    <li><b>+${XP.baiHoc}</b><span>Mỗi buổi giáo trình học xong</span></li>
    <li><b>+${XP.diemGioi}</b><span>Mỗi bài được chấm từ 8 điểm</span></li>
    <li><b>+${XP.dangWeb}</b><span>Mỗi bài vẽ được anh chị đăng lên web (từ ${DANG_WEB_TU.split("-").reverse().join("/")})</span></li></ul>`;
const ttCardHTML = a => `${huyHieuTT(a, 4, "lg")}<b>${a.ten}</b><span>${a.mo}</span>
      <ol>${a.moc.map((m, j) => `<li style="--cc:${CAP[j + 1].mau}"><i>${CAP[j + 1].ten}</i>${m} ${a.dv}</li>`).join("")}</ol>${a.trao ? `<small>Anh chị trao</small>` : ""}`;
// Thành tựu cần săn trên trang Xếp hạng: vòng xoay thẻ (giống các hạng)
const thanhTuuVongHTML = () => `<h3>Thành tựu cần săn</h3><p class="muted">Thành tựu giữ trọn đời. Mỗi thành tựu có 4 cấp: <b style="color:${CAP[1].mau}">Đồng</b> → <b style="color:${CAP[2].mau}">Bạc</b> → <b style="color:${CAP[3].mau}">Vàng</b> → <b style="color:${CAP[4].mau}">Kim Cương</b>.</p>
    <div class="gv-ring tt-ring" aria-roledescription="vòng xoay" aria-label="Thành tựu cần săn">
      <div class="gv-stage tt-stage">${THANH_TUU.map((a, i) => `<article class="gv tt-s tt-car" data-i="${i}" style="--tc:${a.mau}" aria-roledescription="thẻ" aria-label="${i + 1} / ${THANH_TUU.length}: ${esc(a.ten)}">${ttCardHTML(a)}</article>`).join("")}</div>
      <div class="gv-ctl">
        <button type="button" class="gv-nav" id="tt-prev" aria-label="Thành tựu trước">‹</button>
        <div class="gv-dots" id="tt-dots">${THANH_TUU.map((a, i) => `<button type="button" data-i="${i}" aria-label="${esc(a.ten)}"></button>`).join("")}</div>
        <button type="button" class="gv-nav" id="tt-next" aria-label="Thành tựu sau">›</button>
      </div></div>`;
const thanhTuuSanHTML = () => `<h3>Thành tựu cần săn</h3><p class="muted">Thành tựu giữ trọn đời. Mỗi thành tựu có 4 cấp: <b style="color:${CAP[1].mau}">Đồng</b> → <b style="color:${CAP[2].mau}">Bạc</b> → <b style="color:${CAP[3].mau}">Vàng</b> → <b style="color:${CAP[4].mau}">Kim Cương</b>.</p>
    <div class="tt-show">${THANH_TUU.map(a => `<div class="tt-s" style="--tc:${a.mau}">${huyHieuTT(a, 4, "lg")}<b>${a.ten}</b><span>${a.mo}</span>
      <ol>${a.moc.map((m, j) => `<li style="--cc:${CAP[j + 1].mau}"><i>${CAP[j + 1].ten}</i>${m} ${a.dv}</li>`).join("")}</ol>${a.trao ? `<small>Anh chị trao</small>` : ""}</div>`).join("")}</div>`;
/* Bấm vào huy hiệu / chip hạng ở bất kỳ đâu → mở bảng ghi chú, bảng hạng và cách leo rank */
function moBangRank(ten) {
  let dlg = $("#rk-dlg");
  if (!dlg) { dlg = document.createElement("dialog"); dlg.id = "rk-dlg"; dlg.className = "rk-dlg"; document.body.append(dlg);
    dlg.addEventListener("click", e => { if (e.target === dlg || e.target.closest("[data-dong]")) dlg.close(); }); }
  const t = ten ? tinhRank(null, null, null, ten) : null;
  dlg.innerHTML = `<div class="rk-dlg-in">
    <button class="rk-x" type="button" data-dong aria-label="Đóng">✕</button>
    <p class="eyebrow">Hệ thống hạng lớp Thạch Thất</p><h2>Bảng hạng & cách leo rank</h2>
    ${t ? `<div class="rk-ai t${t.i}" style="--rc:${t.r.mau === "rainbow" ? "#ffd6ff" : t.r.mau}">${khungAvatar(t.r, t.i, ten, "", "lg")}<div><b>${esc(ten)}</b>
      <span>Hạng ${t.r.ma} · ${t.r.kim} · ${t.r.ten} · <b class="num">${t.xp} XP</b></span>
      <div class="rk-bar"><i style="width:${t.pct}%"></i></div>
      <small>${t.next ? `Còn <b class="num">${t.next.xp - t.xp} XP</b> nữa lên hạng ${t.next.ma} · ${t.next.kim} · ${t.next.ten}` : "Đã đạt hạng cao nhất!"}</small>
      ${t.thuongDs.length ? `<small class="rk-th">XP thưởng: ${t.thuongDs.map(x => `+${x.xp} — ${esc(x.ghiChu || "")}`).join(" · ")}</small>` : ""}</div></div>` : ""}
    ${ten ? (m => `<div class="rk-ttd"><b>🏆 Thành tựu đã đạt</b>${m.length ? `<ul>${m.map(a => `<li>${huyHieuTT(a, a.cap, "sm")}<span><b>${esc(a.ten)} <i style="color:${CAP[a.cap].mau}">· Cấp ${CAP[a.cap].ten}</i></b><small>Cách đạt: ${esc(a.mo)} — đã có <b>${a.n} ${esc(a.dv)}</b>${a.toi ? ` · cần ${a.toi} để lên ${CAP[a.cap + 1].ten}` : " · cấp cao nhất"}</small></span></li>`).join("")}</ul>` : `<p class="muted">Chưa có thành tựu nào. Nộp bài, đi học đều và có bài lên nổi bật để mở khoá!</p>`}</div>`)(tinhThanhTuu(null, null, null, ten).filter(a => a.cap)) : ""}
    <div class="rk-note"><b>📌 Ghi chú</b><ul>
      <li>Mùa xếp hạng bắt đầu từ <b>${fmtDate(new Date(RANK_BAT_DAU + "T00:00"))}</b>. Mọi học viên khởi đầu ở <b>hạng F · Sắt · Người Mới</b>.</li>
      <li>Hạng càng cao, huy hiệu càng rực rỡ: từ Sắt xám → Đồng → Thép → Bạc → Vàng → Bạch Kim → Kim Cương → Tinh Anh → Huyền Thoại đỏ rực → <b>Thách Đấu cầu vồng</b>.</li>
      <li><b>Càng lên cao càng khó:</b> mỗi hạng cần nhiều XP hơn hẳn hạng trước (F→E chỉ 100 XP). <b>Từ Lão Làng (A) trở lên, mỗi hạng cần thêm 2.000 XP</b>: A 1.400 → S 3.400 → SS 5.400 → SSS 7.400 → SSS+ 9.400. Chỉ những bạn chăm chỉ bền bỉ cả năm mới chạm tới SSS+ · Thách Đấu.</li>
      <li>XP cộng tự động khi em đi học, nộp bài, được chấm điểm cao hoặc có bài lên Bài vẽ nổi bật. Anh chị có thể thưởng thêm XP cho bài xuất sắc.</li>
      <li>Hạng đầy đủ của em (gồm đi học, bài tập) xem trong mục <b>Tài khoản</b>.</li></ul></div>
    <h3>Cách kiếm XP</h3>${cachXpHTML()}
    <div class="rk-dlg-tt">${thanhTuuSanHTML()}</div>
    <h3>Các hạng</h3><div class="xh-bang">${bangRankHTML()}</div></div>`;
  dlg.showModal ? dlg.showModal() : dlg.setAttribute("open", "");
}
document.addEventListener("click", e => {
  const el = e.target.closest && e.target.closest("[data-rk]"); if (!el || el.closest("#rk-dlg")) return;
  e.stopPropagation(); e.preventDefault(); moBangRank(el.dataset.rk);
}, true);
document.addEventListener("keydown", e => {
  if (e.key !== "Enter" && e.key !== " ") return;
  const el = e.target.closest && e.target.closest("[data-rk]"); if (!el || el.closest("#rk-dlg")) return;
  e.preventDefault(); e.stopPropagation(); moBangRank(el.dataset.rk);
}, true);
(function bangXepHang() {
  const bang = $("#xh-bang"); if (!bang || deSau("tong-quan", bangXepHang)) return;
  bang.classList.add("rk-box");
  bang.innerHTML = bangVongHTML();
  vongXoay(bang, bang.querySelector(".rk-stage"), [...bang.querySelectorAll(".rk-card")], [...bang.querySelectorAll("#rk-dots button")], bang.querySelector("#rk-prev"), bang.querySelector("#rk-next"), null);
  $("#xh-cach").innerHTML = `<h3>Cách kiếm XP</h3>${cachXpHTML()}
    <p class="muted">Mùa xếp hạng bắt đầu từ ${fmtDate(new Date(RANK_BAT_DAU + "T00:00"))}. Mọi học viên khởi đầu ở hạng F.</p>`;
  // Học viên có hạng nổi bật (từ Bài vẽ nổi bật)
  const ten = [...new Set(nbAll().filter(b => !b.tg && b.hocVien).map(b => b.hocVien))];
  const ds = ten.map(t => ({ t, k: tinhRank(null, null, null, t) })).sort((a, b) => b.k.xp - a.k.xp);
  $("#xh-top").innerHTML = ds.length ? `<h3>Học viên đang leo hạng</h3><div class="xh-hv">${ds.map(({ t, k }) => `<div class="t${k.i}" data-rk="${esc(t)}" role="button" tabindex="0" style="--rc:${k.r.mau === "rainbow" ? "#ffd6ff" : k.r.mau}">${huyHieu(k.r, k.i, "sm", t)}<b>${esc(t)}</b><span>Hạng ${k.r.ma} · ${k.r.kim} · ${k.r.ten} · ${k.xp} XP</span>${(m => m.length ? `<span class="xh-tt">${m.map(a => huyHieuTT(a, a.cap, "xs")).join("")}</span>` : "")(tinhThanhTuu(null, null, null, t).filter(a => a.cap))}</div>`).join("")}</div>
    <p class="muted xh-note">Tính từ bài vẽ nổi bật. Hạng đầy đủ (gồm đi học, bài tập) xem trong Tài khoản của từng em.</p>` : "";
  const tt = $("#xh-thanhtuu");
  if (tt) { tt.innerHTML = thanhTuuVongHTML(); vongXoay(tt, tt.querySelector(".tt-stage"), [...tt.querySelectorAll(".tt-car")], [...tt.querySelectorAll("#tt-dots button")], tt.querySelector("#tt-prev"), tt.querySelector("#tt-next"), null); }
})();
/* Top rank trên trang chủ đã bỏ (22/12/2026); giữ hàm để chỗ khác gọi không lỗi */
function veTopRank() {
  const box = $("#tr-list"); if (!box) return;
  const ten = [...new Set([...nbAll().filter(b => !b.tg && b.hocVien).map(b => b.hocVien), ...(XP_THUONG || []).map(x => x.hocVien), ...XP_DONG.map(x => x.hocVien)].filter(Boolean))];
  const ds = ten.map(t => ({ t, k: tinhRank(null, null, null, t) })).sort((a, b) => b.k.xp - a.k.xp || b.k.i - a.k.i).slice(0, 5);
  box.innerHTML = ds.map(({ t, k }, j) => `<li class="t${k.i}${j < 3 ? " p" + (j + 1) : ""}" data-rk="${esc(t)}" role="button" tabindex="0" style="--rc:${k.r.mau === "rainbow" ? "#ffd6ff" : k.r.mau}">
    <span class="tr-so num">${j + 1}</span>${khungAvatar(k.r, k.i, t, "", "md")}
    <span class="tr-ten"><b>${esc(t)}</b><small>Hạng ${k.r.ma} · ${k.r.kim} · ${k.r.ten}</small></span><span class="tr-xp num">${k.xp} XP</span></li>`).join("");
  $("#top-rank").hidden = !ds.length;
}
veTopRank(); try { veVinhDanh(); } catch (e) {}
/* ================= Lộ trình học: dựng thẳng từ giáo trình (data/bai-tap-buoi.js, data/buoi-mon.js), sửa giáo trình là lộ trình đổi theo ================= */
let veLoTrinh = () => {};
(function loTrinh() {
  const tabs = $("#lt-tabs"), body = $("#lt-body"); if (!tabs || !body) return;
  const CHO = { hhcb: ["Người mới bắt đầu, nền tảng cho cả Khối H và V", "#c9d1dc"], tuong: ["Khối V, thi Kiến trúc, Xây dựng", "#e0b97a"], hhn: ["Khối H, thi Mỹ thuật Công nghiệp, Sư phạm", "#f39b6d"], mau: ["Khối H, bố cục trang trí màu", "#ff5fa2"], mt2: ["Khối V, tư duy sáng tạo, bố cục", "#57a6ff"] };
  const MON = ["hhcb", "tuong", "hhn", "mau", "mt2"].map(ma => MON_HOC.find(m => m.ma === ma)).filter(Boolean).map(m => ({ ...m, ten: m.khoa.split(" · ")[0] }));
  let chon = 0, moiTuan = 3, mod = null, tai = null;
  const hv = () => approved && !isTeacher, tuan = x => x.tu === x.den ? `Tuần ${x.tu}` : `Tuần ${x.tu}–${x.den}`;
  const ve = () => {
    const m = MON[chon], [cho, mau] = CHO[m.ma], khoa = hv() ? khoaDuocCap().find(k => cungMon(k, m.khoa)) : "";
    tabs.innerHTML = MON.map((x, i) => `<button type="button" role="tab" aria-selected="${i === chon}" style="--lc:${CHO[x.ma][1]}" data-i="${i}">${esc(x.ten)}</button>`).join("");
    tabs.querySelectorAll("button").forEach(b => b.onclick = () => { chon = +b.dataset.i; ve(); });
    if (!mod) { body.innerHTML = `<p class="muted" role="status">Đang tải lộ trình…</p>`; return; }
    const t = mod.loTrinhMon(m.ma, moiTuan, khoa ? myProgress : null);
    body.innerHTML = `<div class="lt-head" style="--lc:${mau}"><div><b>${esc(m.ten)}</b><span>${esc(cho)}</span></div><em>${t.tong} buổi · khoảng ${t.tuan} tuần</em></div>
      <div class="lt-nhip" role="group" aria-label="Số buổi mỗi tuần"><span>Mỗi tuần học môn này</span>${[2, 3, 4].map(n => `<button type="button" class="tab" data-lt-n="${n}" aria-pressed="${n === moiTuan}" aria-selected="${n === moiTuan}">${n} buổi</button>`).join("")}</div>
      ${khoa ? `<p class="lt-toi">Em đã xong <b>${t.xong}/${t.tong} buổi</b>.</p>` : ""}
      <ol class="lt-cd" style="--lc:${mau}">${t.ds.map(x => `<li class="${x.dang && khoa ? "dang" : ""}${x.tuChon ? " tc" : ""}"><span class="lt-t">${x.tuChon ? "Tự chọn" : tuan(x)}</span><span class="lt-n"><b>${esc(x.ten)}</b>${x.ghiChu && !/^tự chọn/i.test(x.ghiChu) ? `<small>${esc(x.ghiChu)}</small>` : ""}${x.dang && khoa ? "<em>Em đang ở đây</em>" : ""}</span><span class="lt-s num">${khoa && x.xong >= x.so ? "✓ " : khoa && x.xong ? x.xong + "/" : ""}${x.so} buổi</span></li>`).join("")}</ol>
      <p class="lt-dan">Mỗi buổi có một bài trên lớp và một bài về nhà. Làm đủ bài về nhà thì mới lên chuyên đề sau đúng tuần.</p>
      <p class="lt-cta">${khoa ? `<button type="button" class="btn primary" data-lt-mo>Mở giáo trình ${esc(m.ten)}</button>` : `Muốn biết em nên bắt đầu từ đâu? <a href="#dang-ky">Đăng ký học thử để anh chị xếp lộ trình riêng</a>`}</p>`;
    body.querySelectorAll("[data-lt-n]").forEach(b => b.onclick = () => { moiTuan = +b.dataset.ltN; ve(); body.querySelector(`[data-lt-n="${moiTuan}"]`).focus({ preventScroll: true }); });
    const mo = body.querySelector("[data-lt-mo]"); if (mo) mo.onclick = () => { khoaMuon = khoa.split(" · ")[0]; if (lessonId) dongBai(true); lessonId = null; gtLoc = "tat"; location.hash = "#giao-trinh"; requestAnimationFrame(renderLessons); };
  };
  // Giáo trình nặng khoảng 100 KB nên chỉ tải khi kéo tới mục này
  const nap = () => tai = tai || import("./theo-buoi.js?v=20261226g").then(m => { mod = m; buoiMod = buoiMod || m; ve(); body.classList.remove("giu-cho"); }).catch(() => { tai = null; body.classList.remove("giu-cho"); body.innerHTML = `<p>Chưa tải được lộ trình. <button type="button" class="btn small" data-lt-lai>Tải lại</button></p>`; body.querySelector("[data-lt-lai]").onclick = nap; });
  veLoTrinh = () => { if (mod && !$("#lo-trinh").hidden) ve(); };
  const moThe = () => { if (location.hash === "#lo-trinh") { $("#lt-wrap").open = true; nap(); } };
  addEventListener("hashchange", moThe);
  document.addEventListener("click", e => { const a = e.target.closest && e.target.closest('a[href="#lo-trinh"]'); if (a) $("#lt-wrap").open = true; });
  tabs.addEventListener("keydown", e => { if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return; chon = (chon + (e.key === "ArrowRight" ? 1 : MON.length - 1)) % MON.length; ve(); tabs.querySelectorAll("button")[chon].focus(); });
  setTimeout(() => { ve(); moThe(); if ("IntersectionObserver" in window) { const io = new IntersectionObserver(x => { if (x.some(y => y.isIntersecting)) { io.disconnect(); nap(); } }, { rootMargin: "600px" }); io.observe(body); } else nap(); }, 0);   // chờ cả tệp chạy xong: phần đăng nhập, môn học khai báo ở dưới
})();
/* ================= Dấu "!" giải thích từng mục cho người mới — tự hiện khi lướt tới ================= */
const GHI_CHU = {
  "h-nb": "Những bài vẽ đẹp nhất do anh chị chọn. Bài mới vào Top Tuần, để lâu sẽ tự chuyển sang Top Tháng rồi Top Năm. Vuốt hoặc bấm vào ảnh bên cạnh để xem bài khác. Bấm vào RANK để xem hạng của bạn đó.",
  "h-tr": "5 học viên có hạng cao nhất lớp. Đi học đều, nộp bài, có bài lên mục nổi bật là được cộng XP để lên hạng. Bấm vào từng bạn để xem chi tiết.",
  "h-ve-lop": "Cách lớp dạy: học có mục tiêu theo trường em muốn thi, đi từ nền tảng đến luyện đề.",
  "h-lt": "Lộ trình chi tiết từng môn: tuần nào học gì, bao nhiêu bài. Bấm tên môn ở trên để đổi. Bấm “Quy trình…” ở cuối để xem các bước làm một bài.",
  "h-khoa": "Các khoá học của lớp. Vuốt sang hai bên để xem từng khoá, bấm vào khoá để xem chi tiết.",
  "h-bv": "Điểm thi năng khiếu của học viên lớp ở các trường đại học. Chọn năm hoặc trường để lọc, bấm “Xem điểm từng trường” để xem kỹ hơn. Huy hiệu cạnh tên đổi màu theo điểm: 8 · 8,5 · 9 · 9,5.",
  "h-gv": "Anh chị và trợ giảng đang dạy ở lớp. Vuốt để xem từng người, trường đang học và môn phụ trách.",
  "h-baive": "Bài vẽ của học viên trong quá trình học. Bấm vào ảnh để xem to.",
  "h-qloi": "Những gì em nhận được khi học ở lớp.",
  "h-thi": "Lịch thi năng khiếu dự kiến của các trường. Ngày chính xác sẽ cập nhật khi trường công bố.",
  "h-lich": "Giờ học ở hai cơ sở. Chọn ca phù hợp rồi đăng ký học thử ở cuối trang.",
  "h-khoi": "Giải thích Khối H và Khối V thi môn gì, vào ngành nào, để em chọn đúng khối.",
  "h-dk": "Điền họ tên, lớp và số điện thoại để đăng ký học thử 1 tuần. Anh chị sẽ gọi lại tư vấn. Trang cũng đếm ngược còn bao nhiêu ngày đến kỳ thi của em.",
  "h-xh": "Bảng hạng F → SSS+, cách kiếm XP và các thành tựu. Hạng của em tự cập nhật khi đi học, nộp bài và có bài nổi bật.",
};
(function ghiChu() {
  let daXem = {}; try { daXem = JSON.parse(sessionStorage.getItem("lvtt-gc") || "{}"); } catch (e) {}
  // ô ghi chú nằm trên lớp cao nhất của trang (gắn vào body) để không bị ảnh / vòng xoay đè
  const pop = document.createElement("div"); pop.className = "gc-pop"; pop.setAttribute("role", "tooltip"); document.body.append(pop);
  let dang = null, hen = 0;
  const dat = () => { if (!dang) return; const r = dang.getBoundingClientRect(), m = 12, w = pop.offsetWidth;
    let x = r.left + r.width / 2 - 26; x = Math.max(m, Math.min(x, innerWidth - m - w));
    const hr = (dang.closest("h2") || dang).getBoundingClientRect();
    let y = hr.bottom + 10; if (y + pop.offsetHeight > innerHeight - 90 && r.top - pop.offsetHeight - 10 > 60) { y = r.top - pop.offsetHeight - 10; pop.classList.add("tren"); } else pop.classList.remove("tren");
    pop.style.left = x + "px"; pop.style.top = y + "px"; pop.style.setProperty("--ax", (r.left + r.width / 2 - x - 5) + "px");
    if (r.bottom < 0 || r.top > innerHeight) dong(); };
  const dong = () => { if (dang) dang.setAttribute("aria-expanded", "false"); dang = null; pop.classList.remove("mo"); clearTimeout(hen); };
  const mo = (b, tu) => { dang = b; b.setAttribute("aria-expanded", "true"); pop.innerHTML = `<b>Mục này là gì?</b>${esc(b.dataset.gc)}`;
    pop.classList.add("mo"); dat(); clearTimeout(hen); if (tu) hen = setTimeout(dong, 6000); };
  addEventListener("scroll", dat, { passive: true }); addEventListener("resize", dat, { passive: true });
  // Khi lướt tới mục (dấu ! nằm trong vùng giữa màn hình) thì tự hiện giải thích, mỗi mục một lần mỗi phiên
  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; const b = e.target.querySelector(".gc-i"), key = e.target.dataset.gcKey;
    if (!b || daXem[key]) return; io.unobserve(e.target); daXem[key] = 1; try { sessionStorage.setItem("lvtt-gc", JSON.stringify(daXem)); } catch (x) {}
    // Điện thoại: chỉ nhấp nháy dấu ?, không tự bật hộp che nội dung; máy tính mới tự mở gợi ý một lần
    // Chỉ mở hướng dẫn khi bấm hoặc rê chuột; không tự bật che chữ khi cuộn.
  }), { threshold: 0.5, rootMargin: "-15% 0px -25% 0px" }) : null;
  Object.entries(GHI_CHU).forEach(([id, nd]) => {
    const h = document.getElementById(id); if (!h || h.querySelector(".gc")) return;
    const w = document.createElement("span"); w.className = "gc";
    w.innerHTML = `<button type="button" class="gc-i" aria-label="Hướng dẫn mục này" aria-expanded="false">?</button>`;
    h.append(w);
    const b = w.querySelector(".gc-i"); b.dataset.gc = nd;
    b.addEventListener("click", e => { e.stopPropagation(); dang === b ? dong() : mo(b); });
    // rê chuột (máy tính) mới hiện khi rê; chạm trên điện thoại chỉ dùng click để không mở rồi đóng ngay
    b.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") mo(b); });
    b.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") dong(); });
    w.dataset.gcKey = id;
    if (io) io.observe(w);
  });
  document.addEventListener("click", e => { if (!e.target.closest(".gc")) dong(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") dong(); });
})();
/* ================= Bài vẽ nổi bật: tuần / tháng / năm, vòng xoay 3D =================
   Chỉ hiện TOP 5 do quản lý chọn (hạng 1–5). Bài khác nằm ở mục "Bài vẽ học viên".
   Anh chị thấy nút "+" ở cuối vòng xoay để đăng bài vẽ của học viên. */
(function noiBat() {
  const box = $("#nb-ring"); if (!box) return;
  const TEN = { tuan: "tuần", thang: "tháng", nam: "năm" };
  let ky = "tuan", vx = null, daChon = false;
  // Tự chuyển mục theo ngày chọn bài: 0–7 ngày = tuần, 8–30 = tháng, 31–365 = năm
  const KHOANG = { tuan: [0, 7], thang: [7, 30], nam: [30, 365] };
  const tuoi = b => b.ngay ? (Date.now() - new Date(b.ngay + "T00:00:00+07:00").getTime()) / 864e5 : null;
  const mucCua = b => { const t = tuoi(b); if (t === null) return b.ky || "tuan"; return Object.keys(KHOANG).find(k => t >= KHOANG[k][0] - 1 && t < KHOANG[k][1]) || ""; };
  // Mỗi vị trí Top chỉ 1 bài: bài quản lý chọn trên web được ưu tiên hơn bài có sẵn trong file
  // Tối đa 10 ảnh mỗi mục, trong đó chỉ 5 bài mang huy chương TOP 1–5 (mỗi hạng 1 bài, bài quản lý chọn trên web được ưu tiên)
  // Bài của trợ giảng, giáo viên, quản lý (hoặc bài mẫu giáo viên): không có hạng, có khung riêng
  const nhanVienBai = b => ["Trợ giảng", "Giáo viên", "Quản lý"].includes(b.chucVu) || !!b.mau;
  // Nhãn trên góc ảnh chỉ ghi vai trò ngắn gọn; biệt danh chuyển xuống dưới tên
  const nhanVienTen = b => (b.chucVu && b.chucVu !== "Học viên" ? b.chucVu : "Giáo viên");
  const nhanVienLop = b => ({ "Trợ giảng": "tg", "Quản lý": "ql" })[b.chucVu] || "gv"; // mỗi vai trò một khung màu
  const locNoiBat = k => { const daCo = new Set();
    const ds = [...BAI_NOI_BAT, ...BAIVE_DONG.filter(b => !String(b.id).startsWith("seed-")).map(b => ({ ...b, ngay: (b.hang >= 1 && b.hang <= 5 && b.ngayTop) || b.ngay, dong: true }))].filter(b => mucCua(b) === k)
      .map(b => ({ ...b, nv: nhanVienBai(b), top: !b.tg && !nhanVienBai(b) && b.hang >= 1 && b.hang <= 5 ? b.hang : 0 }))
      .sort((a, b) => (a.top || 99) - (b.top || 99) || (b.dong ? 1 : 0) - (a.dong ? 1 : 0) || (tuoi(a) || 0) - (tuoi(b) || 0) || (b.luc || 0) - (a.luc || 0));
    ds.forEach(b => { if (b.top) { if (daCo.has(b.top)) b.top = 0; else daCo.add(b.top); } });
    // Bài của trợ giảng, giáo viên, quản lý: không xếp hạng, đứng trước Top 1 và có khung riêng
    const thu = x => x.nv ? 0 : (x.top || 99);
    return ds.sort((a, b) => thu(a) - thu(b)).slice(0, 10).map(b => b.nv ? { ...b, tg: true, top: 0 } : b); };
  const coThem = () => !!(user && isTeacher);
  const theThem = i => `<figure class="nb-card nb-add" data-i="${i}" data-add="1" role="button" tabindex="0" aria-label="Thêm bài vẽ mới"><div class="nb-add-in"><span class="nb-plus" aria-hidden="true">+</span><b>Thêm bài vẽ</b><small>Đăng ảnh bài học viên</small></div></figure>`;
  let sig = "";
  const ve = () => {
    const ds = locNoiBat(ky).slice(0, 10);
    // Khoá so sánh nhẹ: không ghép cả chuỗi ảnh base64 (rất nặng) mỗi lần tải lại, chỉ dùng độ dài + thời điểm đăng
    const k = [ky, !!user && isTeacher, isAdmin, XP_DONG.length, TT_DONG.length, ...ds.map(b => [b.id || "", b.luc || 0, b.anh ? b.anh.length : 0, b.top, b.hocVien, b.loai, b.ghiChu, b.chucVu, b.biDanh, biDanhCua(b), b.mau, b.hang].join("~"))].join("|");
    if (k === sig) return; sig = k;
    if (!ds.length && !coThem()) { box.__vongCleanup?.(); box.innerHTML = `<p class="nb-rong">Chưa có Top 5 ${TEN[ky]} này. Xem bài mới đăng ngay bên dưới.</p>`; return; }
    const soThe = ds.length + (coThem() ? 1 : 0);
    box.innerHTML = `<div class="gv-stage nb-stage">${ds.map((b, i) => `<figure class="nb-card nb-tran${b.nv ? " nb-nv nv-" + nhanVienLop(b) : ""}" data-i="${i}">
        ${b.nv ? `<span class="nb-nv-tag">${esc(nhanVienTen(b))}</span>` : ""}
        ${isAdmin && b.id ? `<button type="button" class="nb-more" data-mn="${esc(b.id)}" aria-label="Tuỳ chọn: sửa link, xoá bài">⋮</button>` : ""}
        <img src="${esc(anhNhe(b.anh))}" alt="${esc((b.loai || "Bài vẽ") + " · " + (b.hocVien || ""))}" loading="lazy" decoding="async" draggable="false">
        ${b.top ? `<span class="nb-medal h${b.top}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2h4l1 5-3 1zM17 2h-4l-1 5 3 1z" class="rb"/><circle cx="12" cy="15" r="6.5" class="md"/><text x="12" y="18.2" text-anchor="middle">${b.top}</text></svg><b>TOP ${b.top}</b><i>${TEN[ky]}</i></span>` : ""}
        ${b.tg ? "" : (m => m.length ? (a => `<span class="nb-tt" data-rk="${esc(b.hocVien)}" role="button" tabindex="0" title="${esc(a.ten)} · ${CAP[a.cap].ten} — ${esc(a.mo)}">${huyHieuTT(a, a.cap, "sm")}<span class="nb-ttx"><b>${esc(a.ten)}</b><small>${a.n} ${esc(a.dv)} · ${CAP[a.cap].ten}</small></span></span>`)(m[0]) : "")(ttNoiNhat(b.hocVien))}
        ${b.tg ? "" : (t => khungThe(t.r, t.i))(tinhRank(null, null, null, b.hocVien))}
        <figcaption><b class="nb-name">${esc(b.hocVien || "")}</b>${b.tg ? "" : (t => huyHieu(t.r, t.i, "xs", b.hocVien))(tinhRank(null, null, null, b.hocVien))}${b.nv && biDanhCua(b) ? `<em class="nb-bd">${esc(biDanhCua(b))}</em>` : ""}<span class="nb-description">${esc([b.loai, b.ghiChu].filter(Boolean).join(" · "))}</span></figcaption></figure>`).join("")}${coThem() ? theThem(ds.length) : ""}</div>
      <div class="gv-ctl"><button type="button" class="gv-nav" aria-label="Bài trước">‹</button>
        <div class="gv-dots">${Array.from({ length: soThe }, (_, i) => `<button type="button" data-i="${i}" aria-label="${i === ds.length ? "Thêm bài vẽ" : `Bài ${i + 1}`}"></button>`).join("")}</div>
        <button type="button" class="gv-nav" aria-label="Bài sau">›</button></div>`;
    box.querySelector("[data-add]")?.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.currentTarget.click(); }
    });
    const [p, n] = box.querySelectorAll(".gv-nav");
    // Nút ⋮ (chỉ quản lý thấy): sửa link/thông tin hoặc xoá bài; bấm ⋮ không được kéo hay mở ảnh
    box.querySelectorAll(".nb-more").forEach(bt => {
      const stop = e => e.stopPropagation();
      bt.addEventListener("pointerdown", stop); bt.addEventListener("click", e => { e.stopPropagation(); e.preventDefault(); moMenuBai(bt, BAIVE_DONG.find(y => y.id === bt.dataset.mn)); });
    });
    const cards = [...box.querySelectorAll(".nb-card")];
    vx = vongXoay(box, box.querySelector(".nb-stage"), cards, [...box.querySelectorAll(".gv-dots button")], p, n, c => {
      if (c.dataset.add) { moDangBai(); return; }
      galList = ds; showLb(Number(c.dataset.i));
    });
    // Chừa đủ chỗ cho thẻ có tên/mô tả dài nhất, kể cả khi đổi font hoặc xoay máy.
    const stage = box.querySelector(".nb-stage");
    const fitStage = () => {
      const artworkCards = cards.filter(c => !c.dataset.add);
      const height = Math.max(400, ...artworkCards.map(c => c.offsetHeight));
      stage.style.setProperty("--nb-card-height", `${height}px`);
      if (height) stage.style.height = `${height + 20}px`;
    };
    const captionObserver = new ResizeObserver(fitStage);
    cards.filter(c => !c.dataset.add).forEach(c => captionObserver.observe(c));
    const cleanup = box.__vongCleanup;
    box.__vongCleanup = () => { captionObserver.disconnect(); cleanup?.(); };
  };
  const chonKy = () => { if (daChon) return; ky = ["tuan", "thang", "nam"].find(k => locNoiBat(k).length) || "tuan"; $$("#nb-tabs [data-k]").forEach(x => x.setAttribute("aria-selected", x.dataset.k === ky)); if (typeof vePin === "function") vePin(); };
  addEventListener("xephang-doi", () => ve());
  addEventListener("baive-doi", () => { chonKy(); ve(); });
  addEventListener("vaitro-doi", () => ve());
  $$("#nb-tabs [data-k]").forEach(t => t.onclick = () => { daChon = true; ky = t.dataset.k; $$("#nb-tabs [data-k]").forEach(x => x.setAttribute("aria-selected", x === t)); ve(); vePin(); });
  // Bài mới đăng trên Pinterest của lớp trong tuần / tháng / năm đang chọn (data/pin-moi.json do GitHub cập nhật 3 giờ một lần)
  const pinBox = $("#nb-pin"), SO_NGAY = { tuan: 7, thang: 31, nam: 366 };
  let pins = null;
  // Cả mục chỉ còn bài trên Pinterest (anh chỉ đăng bài đẹp lên đó): lọc theo bảng, mới đăng trước, xem thêm dần
  let bang = "", soHien = 24;
  function vePin() {
    if (!pinBox || !pins || !pins.ghim.length) return;
    const tatCa = pins.ghim, cacBang = [...new Set(tatCa.map(g => g.bang).filter(Boolean))], ds = tatCa.filter(g => !bang || g.bang === bang), link = pins.link || PINTEREST;
    const tenBang = t => { const w = String(t).toLowerCase().split(/\s+/).map(x => /^(hau|mtcn|sis|huce|nuae|mt2|mt1)$/.test(x) ? x.toUpperCase() : x).join(" "); return w.charAt(0).toUpperCase() + w.slice(1); };
    const ngay = g => g.ngay ? new Date(g.ngay).toLocaleDateString("vi-VN", { day: "numeric", month: "numeric", timeZone: "Asia/Ho_Chi_Minh" }) : "";
    // 5 bài mới nhất hiện to, các bài trước hiện ô nhỏ bên dưới
    const o = (g, nhanh, so) => `<li><a href="https://www.pinterest.com/pin/${esc(g.id)}/" target="_blank" rel="noopener">${so ? `<span class="nb-medal h${so}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2h4l1 5-3 1zM17 2h-4l-1 5 3 1z" class="rb"/><circle cx="12" cy="15" r="6.5" class="md"/><text x="12" y="18.2" text-anchor="middle">${so}</text></svg><b>TOP ${so}</b></span>` : ""}<img src="${esc(g.anhLon || g.anh)}" alt="${esc("Bài vẽ " + (g.bang || "của lớp"))}" ${nhanh ? 'loading="eager"' : 'loading="lazy"'} decoding="async" width="300" height="300"><span>${esc([g.bang && tenBang(g.bang), ngay(g)].filter(Boolean).join(" · "))}</span></a></li>`;
    pinBox.hidden = false;
    pinBox.innerHTML = `<div class="nb-pin-dau"><div class="filters" role="group" aria-label="Lọc theo chủ đề">${[["", "Tất cả"], ...cacBang.map(b => [b, tenBang(b)])].map(([v, t]) => `<button type="button" class="chip-btn" data-pb="${esc(v)}" aria-pressed="${v === bang}">${esc(t)}</button>`).join("")}</div>
        <a class="btn small" href="${esc(link)}" target="_blank" rel="noopener">Xem tất cả${pins.tong ? " " + pins.tong : ""} bài ↗</a></div>
      <h3 class="nb-pin-top">Top 5 gần đây${bang ? ` · ${esc(tenBang(bang))}` : ""}</h3>
      <ul class="nb-pin-moi">${ds.slice(0, 5).map((g, i) => o(g, i < 2, i + 1)).join("")}</ul>
      ${ds.length > 5 ? `<div class="nb-pin-truoc"><h3>Các bài trước <span class="muted">· ${ds.length - 5} bài</span></h3><span class="nb-pin-nut"><button type="button" class="gv-nav" data-pin-cuon="-1" aria-label="Xem bài mới hơn">‹</button><button type="button" class="gv-nav" data-pin-cuon="1" aria-label="Xem bài cũ hơn">›</button></span></div>
        <ul class="nb-pin-luoi" tabindex="0" aria-label="Các bài trước, vuốt ngang để xem">${ds.slice(5).map(g => o(g)).join("")}</ul>` : ""}`;
    pinBox.querySelectorAll("[data-pb]").forEach(b => b.onclick = () => { bang = b.dataset.pb; soHien = 24; vePin(); pinBox.querySelector(`[data-pb="${CSS.escape(bang)}"]`)?.focus(); });
    const hang = pinBox.querySelector(".nb-pin-luoi");
    pinBox.querySelectorAll("[data-pin-cuon]").forEach(b => b.onclick = () => hang?.scrollBy({ left: Number(b.dataset.pinCuon) * hang.clientWidth * .8, behavior: "smooth" }));
  }
  if (pinBox) new IntersectionObserver((es, ob) => { if (!es.some(e => e.isIntersecting)) return; ob.disconnect();
    fetch("data/pin-moi.json", { cache: "no-cache" }).then(r => r.json()).then(d => { pins = d; vePin(); }).catch(() => {}).finally(() => pinBox.parentElement.classList.remove("giu-cho")); }, { rootMargin: "600px" }).observe(pinBox.parentElement);
  // Mặc định mở mục có bài gần nhất (tuần → tháng → năm)
  chonKy();
  ve();
})();

/* Khoá học: biến 6 thẻ khoá học thành vòng xoay giống phần Giáo viên */
(function khoaHocXoay() {
  const box = $("#lo-trinh-khoa-hoc .courses"); if (!box) return;
  const cards = $$("#lo-trinh-khoa-hoc .courses > .course"); if (cards.length < 3) return;
  const stage = document.createElement("div"); stage.className = "gv-stage cs-stage";
  cards.forEach((c, i) => { c.dataset.i = i; stage.appendChild(c); });
  box.className = "gv-ring cs-ring"; box.setAttribute("aria-roledescription", "vòng xoay"); box.setAttribute("aria-label", "Các khoá học");
  box.appendChild(stage);
  const ctl = document.createElement("div"); ctl.className = "gv-ctl";
  ctl.innerHTML = `<button type="button" class="gv-nav" aria-label="Khoá trước">‹</button>
    <div class="gv-dots">${cards.map((c, i) => `<button type="button" data-i="${i}" aria-label="${esc((c.querySelector("h3") || {}).textContent || "")}"></button>`).join("")}</div>
    <button type="button" class="gv-nav" aria-label="Khoá sau">›</button>`;
  box.appendChild(ctl);
  const [prev, next] = ctl.querySelectorAll(".gv-nav");
  vongXoay(box, stage, cards, [...ctl.querySelectorAll(".gv-dots button")], prev, next, c => moTheKhoa(c));
})();


async function luuDoiNgu(ds) {
  if (!isAdmin || !db) throw new Error("permission-denied");
  await setDoc(doc(db, "cauhinh", "doingu"), { ds, luc: Date.now(), nguoi: mail });
}
function suaTheGiaoVien(index) {
  if (!isAdmin) return;
  const g = index === undefined ? {} : GIAO_VIEN[index];
  const { el, dong } = moHop(`<h3>${index === undefined ? "Thêm giáo viên" : "Sửa giáo viên"}</h3><form id="gv-profile">
    <label>Họ tên<input name="ten" required maxlength="80" value="${esc(g.ten || "")}"></label>
    <label>Vai trò<input name="vaiTro" maxlength="80" value="${esc(g.vaiTro || "Giáo viên")}"></label>
    <label>Khối / môn phụ trách<input name="khoi" maxlength="80" value="${esc(g.khoi || "")}"></label>
    <label>Trường<input name="truong" maxlength="80" value="${esc(g.truong || "")}"></label>
    <label>Ngành / giới thiệu<input name="nganh" maxlength="200" value="${esc(g.nganh || "")}"></label>
    <label>Link ảnh đại diện<input name="avatar" type="url" value="${esc(g.avatar || "")}"></label>
    <label>Link ảnh bài vẽ<input name="bai" type="url" value="${esc(g.bai || "")}"></label>
    <p class="muted">Thẻ giới thiệu trên web. Quyền tài khoản được quản lý trong mục Quản lý lớp.</p>
    <button type="submit" class="btn primary">Lưu giáo viên</button><p class="status" role="status"></p></form>`, "Thông tin giáo viên");
  el.querySelector("form").onsubmit = async e => {
    e.preventDefault(); const form = e.target, data = Object.fromEntries(new FormData(form));
    data.ten = data.ten.trim(); if (!data.ten) return;
    for (const k of ["avatar", "bai"]) if (data[k] && !/^https?:\/\//i.test(data[k])) { form.querySelector(".status").textContent = "Ảnh cần link http hoặc https."; return; }
    const next = { ...g, ...data, anh: g.anh || (data.avatar || data.bai ? "custom" : "") };
    const ds = [...GIAO_VIEN]; if (index === undefined) ds.push(next); else ds[index] = next;
    const btn = form.querySelector("button"); btn.disabled = true;
    try { await luuDoiNgu(ds); dong(); toast("Đã lưu đội ngũ giáo viên."); }
    catch (err) { form.querySelector(".status").textContent = err.code === "permission-denied" ? "Cần cập nhật luật Firestore cho mục đội ngũ giáo viên." : "Chưa lưu được, vui lòng thử lại."; }
    finally { btn.disabled = false; }
  };
}

/* ================= Đội ngũ giáo viên ================= */
const anhCD = g => g.chanDung || g.avatar || (GV_GOC.find(x => x.ten === g.ten) || {}).chanDung || "";
function hoSoGiaoVien(g, xong) {
  if (!g) return;
  const t = g.truong ? TRUONG[g.truong] : null, cd = anhCD(g);
  const h = moHop(`<div class="gv-hs">${cd ? `<img class="gv-hs-anh" src="${esc(cd)}" alt="Ảnh ${esc(g.ten)}">` : `<span class="gv-hs-anh gv-hs-chu">${esc(initials(g.ten))}</span>`}
    <div><p class="eyebrow">${esc(g.vaiTro || "")}${g.khoi ? " · " + esc(g.khoi) : ""}</p><h3>${esc(g.ten)}</h3>
    ${t ? `<p class="gv-hs-tr"><i class="gv-tr" style="--c:${esc(t.mau)}">${esc(g.truong)}</i>${esc(t.ten)}</p>` : ""}
    ${g.nganh ? `<p class="muted">${esc(g.nganh)}</p>` : ""}</div></div>`, "Hồ sơ giáo viên");
  h.khiDong = xong;
}
function renderGiaoVien() {
  const box = $("#gv-grid"); if (!box) return;
  $("#giao-vien").hidden = false;
  // Quản lý thấy thêm trong vòng xoay: giáo viên đã nghỉ (thẻ mờ) và thẻ Thêm giáo viên ở cuối. Người xem chỉ thấy đội ngũ đang dạy.
  const coSTT = GIAO_VIEN.map((g, i) => [g, i]), dangDay = coSTT.filter(([g]) => !g.nghi).concat(isAdmin ? coSTT.filter(([g]) => g.nghi) : []);
  if (!dangDay.length && !isAdmin) { box.innerHTML = '<p class="muted">Chưa có giáo viên trong đội ngũ.</p>'; return; }
  const IMG = "assets/img/giao-vien/", n = dangDay.length + (isAdmin ? 1 : 0);
  box.innerHTML = `<div class="gv-stage" id="gv-stage">${dangDay.map(([g, i], vt) => {
    const t = g.truong ? TRUONG[g.truong] : null;
    return `<article class="gv${g.chinh ? " chinh" : ""}${g.nghi ? " da-nghi" : ""}" data-i="${i}" aria-roledescription="thẻ" aria-label="${vt + 1} / ${n}: ${esc(g.ten)}">
      <button type="button" class="gv-in" data-i="${i}" tabindex="-1">
        ${anhCD(g) ? `<img class="gv-bai gv-cd" src="${esc(anhCD(g))}" alt="Ảnh ${esc(g.ten)}" loading="lazy" decoding="async" width="480" height="480" draggable="false">`
          : g.anh ? `<img class="gv-bai${g.bai ? " gv-art-full" : ""}" src="${esc(g.bai || IMG + g.anh + "-bai.jpg")}" alt="Bài vẽ của ${esc(g.ten)}" loading="lazy" decoding="async" width="348" height="234" draggable="false">`
          : g.chinh ? `<span class="gv-bai gv-bai-trong"><b>6</b><small>năm đứng lớp<br>luyện thi năng khiếu</small></span>`
          : `<span class="gv-bai gv-bai-trong alt"><b>${esc(String(g.khoi || "").replace("Khối ", ""))}</b><small>${esc(g.vaiTro)} ${esc(g.khoi)}</small></span>`}
        ${anhCD(g) ? "" : `<span class="gv-ava">${g.anh ? `<img src="${esc(g.avatar || IMG + g.anh + ".jpg")}" alt="" loading="lazy" decoding="async" width="96" height="96" draggable="false">` : `<i>${esc(initials(g.ten))}</i>`}</span>`}
        <span class="gv-txt">
          <span class="gv-vt">${g.nghi ? "Đã nghỉ · chỉ quản lý thấy" : `${esc(g.vaiTro)} · ${esc(g.khoi)}`}</span>
          <b class="gv-ten">${esc(g.ten)}</b>
          <span class="gv-ng">${t ? `<i class="gv-tr" style="--c:${esc(t.mau)}" title="${esc(t.ten)}">${esc(g.truong)}</i>` : ""}${esc(g.nganh)}</span>
        </span>
      </button>${isAdmin ? `<div class="gv-edit-tools"><button type="button" class="btn small" data-gv-edit="${i}">Sửa</button>${g.nghi ? `<button type="button" class="btn small" data-gv-lai="${i}">Cho dạy lại</button>` : `<button type="button" class="btn small" data-gv-remove="${i}" aria-label="Cho ${esc(g.ten)} nghỉ">Cho nghỉ</button>`}</div>` : ""}</article>`;
  }).join("")}${isAdmin ? `<article class="gv gv-them" data-them aria-roledescription="thẻ" aria-label="${n} / ${n}: Thêm giáo viên"><button type="button" class="gv-in" id="gv-add" tabindex="-1"><span class="gv-cong" aria-hidden="true">+</span><b>Thêm giáo viên</b></button></article>` : ""}</div>
  <div class="gv-ctl">
    <button type="button" class="gv-nav" id="gv-prev" aria-label="Anh chị trước">‹</button>
    <div class="gv-dots" id="gv-dots">${dangDay.map(([g]) => g.ten).concat(isAdmin ? ["Thêm giáo viên"] : []).map((ten, vt) => `<button type="button" data-i="${vt}" aria-label="${esc(ten)}"></button>`).join("")}</div>
    <button type="button" class="gv-nav" id="gv-next" aria-label="Anh chị sau">›</button>
  </div>`;

  $$("#gv-grid .gv-edit-tools").forEach(t => t.addEventListener("click", e => e.stopPropagation()));   // bấm Sửa / Cho nghỉ không mở ảnh to của thẻ
  $$("#gv-grid [data-gv-edit]").forEach(b => b.onclick = e => { e.stopPropagation(); suaTheGiaoVien(Number(b.dataset.gvEdit)); });
  $$("#gv-grid [data-gv-lai]").forEach(b => b.onclick = () => luuDoiNgu(GIAO_VIEN.map((g, i) => i === Number(b.dataset.gvLai) ? { ...g, nghi: false } : g)).then(() => toast("Đã đưa lại lên đội ngũ.")).catch(() => toast("Chưa lưu được, thử lại.", "err")));
  $$("#gv-grid [data-gv-remove]").forEach(b => confirmButton(b, () => luuDoiNgu(GIAO_VIEN.map((g, i) => i === Number(b.dataset.gvRemove) ? { ...g, nghi: true } : g)), "Chắc chắn?"));
  const vx = vongXoay(box, $("#gv-stage"), $$("#gv-stage .gv"), $$("#gv-dots button"), $("#gv-prev"), $("#gv-next"), (c) => {
    if ("them" in c.dataset) return suaTheGiaoVien();
    vx.pause(true); hoSoGiaoVien(GIAO_VIEN[Number(c.dataset.i)], () => vx.pause(false));   // bấm thẻ giữa: xem hồ sơ
  });
  $("#lb-close").addEventListener("click", () => vx.pause(false));
}

/* ================= Bảng vàng thi năng khiếu ================= */
const BV_NAM = [...new Set(BANG_VANG.map(x => Number(x.nam)))].filter(Boolean).sort((a, b) => b - a);
let bvYear = 0, bvSchool = "", bvMore = false; // chỉ hiện top 3 có ảnh + 7 bạn tiếp theo
const initials = t => String(t || "").trim().split(/\s+/).slice(-2).map(w => w[0] || "").join("").toUpperCase();
const fmtDiem = d => Number(d).toLocaleString("vi-VN", { minimumFractionDigits: Number(d) % 1 ? 1 : 1, maximumFractionDigits: 2 });
const tr = k => TRUONG[k] || { ten: k, mau: "#5b6068" };
const hopNam = (x, nam) => !nam || Number(x.nam) === nam;
const chipTr = k => `<span class="trc" style="--c:${esc(tr(k).mau)}" title="${esc(tr(k).ten)}">${esc(k)}</span>`;
// Gộp các dòng của cùng một bạn; xếp theo điểm vẽ cao nhất, rồi tổng 2 điểm cao nhất.
function gomHocVien(nam, truong) {
  const map = new Map();
  BANG_VANG.filter(x => hopNam(x, nam) && (!truong || x.truong === truong)).forEach(r => {
    const k = r.ten.trim().toLowerCase() + "|" + r.nam;
    if (!map.has(k)) map.set(k, { ten: r.ten.trim(), nam: Number(r.nam), anh: r.anh, kq: [] });
    const s = map.get(k); s.kq.push(r); if (r.anh) s.anh = r.anh;
  });
  return [...map.values()].map(s => {
    const ve = s.kq.flatMap(r => Object.entries(r.diem || {}).filter(([m]) => !/phỏng vấn/i.test(m)).map(([m, d]) => ({ m, d: Number(d), tr: r.truong })))
      .filter(x => !isNaN(x.d)).sort((a, b) => b.d - a.d);
    return { ...s, top: ve[0] || null, sum: (ve[0] ? ve[0].d : 0) + (ve[1] ? ve[1].d : 0), truongs: [...new Set(s.kq.map(r => r.truong))] };
  }).sort((a, b) => ((b.top ? b.top.d : -1) - (a.top ? a.top.d : -1)) || (b.sum - a.sum) || a.ten.localeCompare(b.ten, "vi"));
}
/* Huy hiệu "Thợ săn danh hiệu" cạnh tên Bảng vàng — theo điểm cao nhất: 8 · 8,5 · 9 · 9,5 (tự vẽ) */
const THO_SAN = [
  { tu: 9.5, ten: "Huyền Thoại", mau: "#ff3b4e", kl: ["#fff6cf", "#f0b72e", "#6b4300"] },
  { tu: 9, ten: "Vàng", mau: "#ffcf3a", kl: ["#fff6cf", "#e2a92c", "#5a3c0c"] },
  { tu: 8.5, ten: "Bạc", mau: "#7fe3ff", kl: ["#ffffff", "#c3ccd8", "#4b535e"] },
  { tu: 8, ten: "Đồng", mau: "#e08a4c", kl: ["#ffe2c4", "#b9774a", "#4a2a17"] },
];
function thoSan(d, cls = "") {
  const n = Number(d); if (!(n >= 8)) return "";
  const k = THO_SAN.findIndex(x => n >= x.tu), t = THO_SAN[k], cap = 4 - k, id = "ts" + Math.random().toString(36).slice(2, 8), c = t.mau;
  const M = `url(#${id}m)`, x = [];
  if (cap >= 4) x.push(`<g fill="${c}" opacity=".85">${[...Array(8)].map((_, j) => `<path d="M24 -4l1.6 6h-3.2z" transform="rotate(${j * 45} 24 24)"/>`).join("")}</g>`);
  if (cap >= 2) x.push(`<g fill="${M}" stroke="${t.kl[2]}" stroke-width=".4">${[0, 1, 2].map(j => `<ellipse cx="${5 - j * .6}" cy="${30 - j * 7}" rx="4.4" ry="1.8" transform="rotate(${-60 - j * 12} ${5 - j * .6} ${30 - j * 7})"/><ellipse cx="${43 + j * .6}" cy="${30 - j * 7}" rx="4.4" ry="1.8" transform="rotate(${60 + j * 12} ${43 + j * .6} ${30 - j * 7})"/>`).join("")}</g>`);
  if (cap >= 3) x.push(`<path d="M24 0l4 5-4 4-4-4z" fill="${c}" stroke="#fff" stroke-width=".6"/>`);
  x.push(`<path d="M24 5l16 9v20l-16 9-16-9V14z" fill="#0d0f16" stroke="${M}" stroke-width="${cap >= 3 ? 3 : 2.4}"/>`);
  x.push(`<path d="M24 9l12.5 7v16L24 39l-12.5-7V16z" fill="none" stroke="${c}" stroke-width=".8" opacity=".7"/>`);
  // tâm ngắm + mũi tên: biểu tượng thợ săn
  x.push(`<circle cx="24" cy="24" r="7.5" fill="none" stroke="${c}" stroke-width="1.6"/><path d="M24 14v4M24 30v4M14 24h4M30 24h4" stroke="${c}" stroke-width="1.4"/>`);
  x.push(`<path d="M15 33l15-15" stroke="${M}" stroke-width="2.2" stroke-linecap="round"/><path d="M32.5 15.5l-7.5 1.2 6.3 6.3z" fill="${M}"/><path d="M15 33l-3 .5M15 33l-.5 3M17 31l-3 .6M17 31l-.6 3" stroke="${c}" stroke-width="1.2" stroke-linecap="round"/>`);
  if (cap >= 4) x.push(`<path d="M15 3l2-7 4 4 3-6 3 6 4-4 2 7q-9-2.5-18 0z" fill="${M}" stroke="${t.kl[2]}" stroke-width=".5"/>`);
  return `<span class="tsd c${cap} ${cls}" style="--tc:${c}" title="Thợ săn danh hiệu · ${t.ten} (từ ${String(t.tu).replace(".", ",")} điểm)"><svg viewBox="-4 -10 56 60" aria-hidden="true"><defs><linearGradient id="${id}m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.kl[0]}"/><stop offset=".5" stop-color="${t.kl[1]}"/><stop offset="1" stop-color="${t.kl[2]}"/></linearGradient></defs>${x.join("")}</svg><i>${t.ten}</i></span>`;
}
function renderHonor() {
  if (!BANG_VANG.length) {
    $("#bv-years").hidden = true;
    $("#bv-body").innerHTML = `<div class="bv-empty"><svg class="art" aria-hidden="true"><use href="#v-cup"/></svg>
      <div><h3>Bảng vàng mùa thi đang được cập nhật</h3><p class="muted">Lớp sẽ đăng điểm năng khiếu của học viên ngay khi các trường công bố kết quả.</p>
      <a class="btn primary" href="#dang-ky">Đăng ký học để có tên ở đây</a></div></div>`;
    return;
  }
  $("#bv-years").hidden = false;
  $("#bv-years").innerHTML = `<button class="tab" data-y="0" aria-selected="${!bvYear && !bvSchool}">Tất cả các khoá</button>` + BV_NAM.map(y => `<button class="tab" data-y="${y}" aria-selected="${y === bvYear && !bvSchool}">Mùa thi ${y}</button>`).join("")
    + `<span class="bv-sep"></span>` + Object.keys(TRUONG).filter(k => BANG_VANG.some(x => hopNam(x, bvYear) && x.truong === k))
      .map(k => `<button class="tab trtab" data-t="${esc(k)}" style="--c:${esc(tr(k).mau)}" aria-selected="${bvSchool === k}">${esc(k)}</button>`).join("");
  $$("#bv-years [data-y]").forEach(b => b.onclick = () => { bvYear = Number(b.dataset.y); bvSchool = ""; bvMore = false; renderHonor(); });
  $$("#bv-years [data-t]").forEach(b => b.onclick = () => { bvSchool = bvSchool === b.dataset.t ? "" : b.dataset.t; renderHonor(); });

  const all = gomHocVien(bvYear, "");
  const list = bvSchool ? gomHocVien(bvYear, bvSchool) : all;
  const scored = list.filter(x => x.top);
  const luot = BANG_VANG.filter(x => hopNam(x, bvYear)).length;
  const tatCa = !bvYear, nhanNam = x => tatCa ? ` · Khoá ${x.nam}` : "";
  const ava = x => x.anh ? `<img src="${esc(x.anh)}" alt="" loading="lazy" decoding="async" width="96" height="96">` : `<span>${esc(initials(x.ten))}</span>`;
  const diemCua = x => x.top ? `<b class="sc num">${fmtDiem(x.top.d)}</b><span class="sm">${esc(x.top.m)} · ${esc(x.top.tr)}</span>` : `<span class="sm">Đỗ ${esc(x.truongs.join(", "))}</span>`;
  const chiTiet = x => x.kq.map(r => `<li>${chipTr(r.truong)} <span>${esc(tr(r.truong).ten)}</span>
      <span class="ds">${Object.entries(r.diem || {}).map(([m, d]) => `${esc(m)} <b class="num">${fmtDiem(d)}</b>`).join(" · ") || "Đỗ"}</span></li>`).join("");
  // Kiểu MotoGP "Top 9": bục 3 thẻ (vàng – đỏ – xanh lá) + danh sách hạng 4–9, còn lại bấm "Xem tất cả"
  const rankOf = new Map(scored.map((x, i) => [x, i + 1]));
  const cards = scored.slice(0, 3);
  const VT = { "Hình hoạ": "HH", "Bố cục màu": "BCM", "Bố cục": "BC", "Ký hoạ": "KH", "Phỏng vấn": "PV", "Khối V": "KV" };
  const tachTen = t => { const w = String(t).trim().split(/\s+/); return [w.slice(0, -1).join(" "), w.slice(-1)[0] || ""]; };
  const mgCard = x => {
    const r = rankOf.get(x), [ho, ten] = tachTen(x.ten);
    return `<li class="mg-card c${r}">${r === 1 ? `<span class="mg-crown" aria-hidden="true"><svg viewBox="0 0 64 44"><path d="M6 14l14 12 12-22 12 22 14-12-6 26H12z"/><rect x="12" y="38" width="40" height="5" rx="2"/><circle cx="6" cy="12" r="4"/><circle cx="32" cy="4" r="4"/><circle cx="58" cy="12" r="4"/></svg></span>` : ""}
      <div class="mg-top">
        <span class="mg-big num" aria-hidden="true">${r}</span>
        ${x.anh ? `<img src="${esc(x.anh)}" alt="${esc(x.ten)}" loading="lazy" decoding="async" width="240" height="240">` : `<span class="mg-ini">${esc(initials(x.ten))}</span>`}
        <span class="mg-badge">${x.truongs.map(k => `<i style="--c:${esc(tr(k).mau)}">${esc(k)}</i>`).join("")}</span>
        <span class="mg-pts"><b class="num">${x.top ? fmtDiem(x.top.d) : "–"}</b><small>${x.top ? esc(VT[x.top.m] || x.top.m) : ""}</small></span>
      </div>
      <div class="mg-name"><span>${esc(ho)}</span><b>${esc(ten)}${x.top ? thoSan(x.top.d) : ""}</b>${tatCa ? `<em class="mg-yr">Khoá ${x.nam}</em>` : ""}
        <span class="mg-sub2">${x.top ? `${esc(x.top.m)} · ${esc(x.top.tr)}` : `Đỗ ${esc(x.truongs.join(", "))}`}</span>
        <details class="mg-kq"><summary>Xem điểm từng trường ▾</summary><ul class="kq">${chiTiet(x)}</ul></details></div></li>`;
  };
  const rest = list.filter(x => !cards.includes(x));
  $("#bv-body").innerHTML = `
    <div class="bv-stats">
      <div><b class="num">${all.length}</b><span>học viên được vinh danh</span></div>
      <div><b class="num">${luot}</b><span>lượt điểm thi các trường</span></div>
      <div><b class="num">${all[0] && all[0].top ? fmtDiem(all[0].top.d) : "–"}</b><span>điểm vẽ cao nhất</span></div>
      <div><b class="num">${all.filter(x => x.top && x.top.d >= 8.5).length}</b><span>bạn đạt từ 8,5 điểm</span></div>
    </div>
    ${bvSchool ? `<p class="bv-filter">Đang xem: <b>${esc(tr(bvSchool).ten)}</b> <button type="button" class="linkish" id="bv-clear">Xem tất cả</button></p>` : ""}
    <div class="mg-board">
      <h3 class="mg-title">TOP ${Math.min(9, list.length)} <span>· ${tatCa ? "Tất cả các khoá" : `Mùa thi ${bvYear}`}</span></h3>
      <ol class="mg-pod">${cards.map(mgCard).join("")}</ol>
      <ol class="mg-rows ${bvMore ? "" : "gon"}">${(bvMore ? rest : rest.slice(0, 6)).map((x, i) => `<li class="${i >= 6 ? "them" : ""}"><details>
        <summary><span class="mg-rk num">${x.top ? rankOf.get(x) : "–"}</span>
          <span class="mg-tr">${x.truongs.map(k => `<i style="--c:${esc(tr(k).mau)}">${esc(k)}</i>`).join("")}</span>
          <b class="mg-nm">${esc(x.ten)}</b><span class="mg-award">${x.top ? thoSan(x.top.d, "sm") : ""}</span>
          <span class="mg-sub">${x.top ? `${esc(x.top.m)} · ${esc(x.top.tr)}${nhanNam(x)}` : `Đỗ ${esc(x.truongs.join(", "))}${nhanNam(x)}`}</span>
          <span class="mg-sc"><b class="num">${x.top ? fmtDiem(x.top.d) : "–"}</b><small>Đ</small></span></summary>
        <ul class="kq">${chiTiet(x)}</ul></details></li>`).join("")}</ol>
      ${rest.length > 6 ? `<button type="button" class="mg-more" id="bv-more">${bvMore ? "Thu gọn ▲" : `Xem tất cả ${list.length} học viên ▼`}</button>` : ""}
    </div>
    <p class="muted bv-note">Bấm vào tên để xem điểm từng trường. Xếp theo điểm môn vẽ cao nhất của mỗi bạn.</p>`;
  // Phân tích tỷ lệ đỗ (tính từ dữ liệu Bảng vàng; % đỗ cần số học viên dự thi ở SO_DU_THI)
  {
    const ds = BANG_VANG.filter(x => hopNam(x, bvYear)), nam = bvYear ? [bvYear] : BV_NAM;
    const duThi = nam.reduce((a, y) => a + (Number((SO_DU_THI || {})[y]) || 0), 0);
    const hvDo = new Set(ds.map(x => x.ten.trim().toLowerCase() + "|" + x.nam)).size;
    const theoTr = Object.keys(TRUONG).map(k => ({ k, n: ds.filter(x => x.truong === k).length })).filter(x => x.n).sort((a, b) => b.n - a.n);
    const diem = all.filter(x => x.top).map(x => x.top.d);
    const MUC = [["Từ 9", d => d >= 9, "#ffcf3a"], ["8,5 – 8,9", d => d >= 8.5 && d < 9, "#7fe3ff"], ["8 – 8,4", d => d >= 8 && d < 8.5, "#e08a4c"], ["7 – 7,9", d => d >= 7 && d < 8, "#9aa3ad"], ["Dưới 7", d => d < 7, "#5b6170"]];
    const tb = diem.length ? diem.reduce((a, b) => a + b, 0) / diem.length : 0;
    const max = Math.max(1, ...theoTr.map(x => x.n));
    const bar = (nhan, n, tong, mau) => `<div class="pt-r"><span>${nhan}</span><i style="--w:${Math.round(n / tong * 100)}%;--c:${mau}"></i><b class="num">${n}${tong ? ` · ${Math.round(n / (diem.length || 1) * 100)}%` : ""}</b></div>`;
    $("#bv-body").insertAdjacentHTML("beforeend", `<details class="bv-pt"><summary>📊 Phân tích điểm Bảng vàng ${tatCa ? "· tất cả các khoá" : "· mùa thi " + bvYear}</summary></details>`);
    const pt = $("#bv-body > .bv-pt"); pt.addEventListener("toggle", () => pt.insertAdjacentHTML("beforeend", `
      <div class="pt-grid">
        <div class="pt-o pt-lon">${duThi ? `<b class="num">${Math.round(hvDo / duThi * 100)}%</b><span>tỷ lệ đỗ (${hvDo}/${duThi} học viên dự thi)</span>` : `<b class="num">${hvDo}</b><span>học viên trên Bảng vàng</span>`}</div>
        <div class="pt-o"><b class="num">${fmtDiem(Math.round(tb * 100) / 100)}</b><span>điểm vẽ trung bình (môn cao nhất)</span></div>
        <div class="pt-o"><b class="num">${diem.length ? Math.round(diem.filter(d => d >= 8).length / diem.length * 100) : 0}%</b><span>bạn trên bảng đạt từ 8 điểm</span></div>
        <div class="pt-o"><b class="num">${diem.length ? Math.round(diem.filter(d => d >= 9).length / diem.length * 100) : 0}%</b><span>bạn trên bảng đạt từ 9 điểm</span></div>
      </div>
      <div class="pt-2"><div><h4>Lượt điểm theo trường</h4>${theoTr.map(x => `<div class="pt-r"><span>${esc(x.k)}</span><i style="--w:${Math.round(x.n / max * 100)}%;--c:${esc(tr(x.k).mau)}"></i><b class="num">${x.n} · ${Math.round(x.n / ds.length * 100)}%</b></div>`).join("")}</div>
        <div><h4>Phân bố điểm vẽ cao nhất</h4>${MUC.map(([nhan, f, mau]) => bar(nhan, diem.filter(f).length, Math.max(1, ...MUC.map(m => diem.filter(m[1]).length)), mau)).join("")}</div></div>
      <p class="muted pt-note">Tính từ ${ds.length} lượt điểm của các bạn được vinh danh, không phải toàn bộ học viên dự thi.</p>`), { once: true });
  }
  if ($("#bv-clear")) $("#bv-clear").onclick = () => { bvSchool = ""; renderHonor(); };
  if ($("#bv-more")) $("#bv-more").onclick = () => { bvMore = !bvMore; renderHonor(); if (!bvMore) $("#bang-vang").scrollIntoView({ block: "start" }); };
}
renderHonor();
renderGiaoVien();

/* ================= Đăng ký học thử ================= */
// Gửi thẳng cho anh chị qua email (không bắt phụ huynh tự sao chép), kèm nút Gọi / Zalo dự phòng.
if ($("#lo-dk")) $("#lo-dk").addEventListener("click", () => { $("#dk-hinh").value = "Học online"; });
// Mục "Mới vào lớp": chuyển tab
{ const t = [...document.querySelectorAll(".mv-tabs .tab")];
  t.forEach(b => b.addEventListener("click", () => t.forEach(x => { const on = x === b; x.setAttribute("aria-selected", on); document.getElementById(x.getAttribute("aria-controls")).hidden = !on; }))); }
const SDT_LOP = String(LIEN_HE.sdt || "").replace(/\D/g, "");
$("#dk-call").href = "tel:" + SDT_LOP;
$("#dk-zalo").href = ZALO_LINK;

/* ================= Đếm ngược tới ngày thi ngay trong form đăng ký =================
   Chọn "Trường muốn thi" là đồng hồ đổi sang kỳ thi của trường đó (tính tới 7h sáng ngày thi). */
(function demNguoc() {
  const sel = $("#dk-truong"), lop = $("#dk-lop"); if (!sel || !lop) return;
  const TEN = {}; LICH_THI.forEach(e => { if (e.truong !== "THPT") TEN[e.truong] = TEN[e.truong] || e.ten; });
  sel.insertAdjacentHTML("beforeend", BO_LOC_TRUONG.filter(b => TEN[b.truong]).map(b => `<option value="${esc(TEN[b.truong])}" data-t="${esc(b.truong)}">${esc(TEN[b.truong])}</option>`).join("")
    + `<option value="Trường khác">Trường khác</option>`);
  // Mỗi lớp thi một năm khác nhau: lớp 12 (2k9) thi năm NAM_THI, lớp 11 thi năm sau, lớp 10 sau 2 năm…
  // Năm sau chưa có lịch chính thức nên lấy theo ngày của mùa thi NAM_THI, ghi rõ "dự kiến".
  const SAU = { "Lớp 12": 0, "Thi lại": 0, "Lớp 11": 1, "Lớp 10": 2, "Lớp 9": 3, "Lớp 6–8": 4 };
  const moc = (e, them) => { const [y, m, d] = e.ngay.split("-").map(Number); return Date.UTC(y + them, m - 1, d, 0, 0, 0); }; // 7h sáng giờ VN
  const chon = () => {
    const them = lop.value in SAU ? SAU[lop.value] : 0;
    if (lop.value === "Người lớn học vẽ") return null;
    const t = sel.selectedOptions[0] && sel.selectedOptions[0].dataset.t;
    const ds = LICH_THI.filter(e => e.truong !== "THPT" && (!t || e.truong === t) && moc(e, them) > Date.now()).sort((a, b) => moc(a, them) - moc(b, them));
    return ds[0] ? { ...ds[0], them, nam: Number(ds[0].ngay.slice(0, 4)) + them } : null;
  };
  let ky = chon(), timer = 0, thay = false, noiDungCu = "";
  const hai = n => String(n).padStart(2, "0");
  const ve = () => {
    if (!ky) { $("#dk-cd").hidden = true; return; }
    $("#dk-cd").hidden = false;
    const con = Math.max(0, moc(ky, ky.them) - Date.now()), s = Math.floor(con / 1000);
    const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), giay = s % 60;
    [["#cd-d", String(d)], ["#cd-h", hai(h)], ["#cd-m", hai(m)], ["#cd-s", hai(giay)]].forEach(([id, value]) => { const el = $(id); if (el.textContent !== value) el.textContent = value; });
    const ai = lop.value && lop.value in SAU ? `${lop.value} · thi ${lop.value === "Lớp 6–8" ? "từ năm" : "năm"} ${ky.nam}` : `Học sinh lớp 12 · thi năm ${ky.nam}`;
    const truong = sel.value && sel.value !== "Trường khác" ? ky.ten : "kỳ thi năng khiếu đầu tiên · " + ky.ten;
    const title = `${ai} · ${truong} · ${ky.them ? "dự kiến " : ""}${ky.hienThi}/${ky.nam}`;
    if ($("#dk-cd-t").textContent !== title) $("#dk-cd-t").textContent = title;
    const buoi = Math.floor(d / 7) * 4;
    const noiDung = ky.them
      ? `≈ <b>${buoi} buổi học</b> nếu học 4 buổi mỗi tuần. Học sớm từ ${lop.value.toLowerCase()} là lợi thế lớn: <b>vững hình hoạ trước, năm cuối chỉ cần luyện đề</b>.`
      : `≈ <b>${buoi} buổi học</b> nếu học 4 buổi mỗi tuần. Mỗi tuần chậm trễ là bớt 4 buổi luyện, <b>đăng ký học thử ngay hôm nay</b>.`;
    // Giữ nguyên DOM khi nội dung không đổi; chỉ giây cần cập nhật mỗi nhịp.
    if (noiDung !== noiDungCu) { $("#dk-cd-f").innerHTML = noiDung; noiDungCu = noiDung; }
  };
  const chay = () => { clearInterval(timer); if (thay && !document.hidden) timer = setInterval(ve, 1000); };
  const doi = () => { ky = chon(); ve(); };
  sel.addEventListener("change", doi); lop.addEventListener("change", doi);
  document.addEventListener("visibilitychange", chay);
  if ("IntersectionObserver" in window) new IntersectionObserver(es => { thay = es[0].isIntersecting; if (thay) ve(); chay(); }).observe($("#dk-cd"));
  else { thay = true; chay(); }
  ve();
})();

/* ================= Tìm kiếm nhanh trên toàn web (Ctrl + K hoặc nút kính lúp) ================= */
(function timKiem() {
  const ov = $("#tk-ov"), q = $("#tk-q"), ul = $("#tk-kq"); if (!ov) return;
  const bo = t => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
  let idx = null, sel = 0, kq = [];
  const lap = () => {
    const ds = [];
    const them = (loai, ten, mo, url, chu) => ds.push({ loai, ten, mo, url, k: bo(ten + " " + mo + " " + (chu || "")), kt: bo(ten) });
    $$("#v-home > section[id], #v-home > header[id]").forEach(sec => {
      const h = sec.querySelector("h2, h1"); if (!h) return;
      // Bỏ nút hướng dẫn "?" nằm trong tiêu đề, kẻo tên mục trong kết quả tìm kiếm dính dấu "?" thừa;
      // chèn khoảng trắng giữa các phần của tiêu đề (tiêu đề trang đầu tách dòng nên dễ dính "Học VẽKhông Vui").
      const tieuDe = h.cloneNode(true); tieuDe.querySelectorAll("button").forEach(x => x.remove());
      tieuDe.querySelectorAll("*").forEach(x => x.after(" "));
      them("Mục", tieuDe.textContent.replace(/\s+/g, " ").trim(), (sec.querySelector(".sec-head p.muted, .cine-lede") || {}).textContent || "", "#" + sec.id, sec.textContent.slice(0, 900));
    });
    $$(".course").forEach(c => them("Khoá học", (c.querySelector("h3") || {}).textContent || "", [(c.querySelector(".eyebrow") || {}).textContent, (c.querySelector(".len") || {}).textContent].filter(Boolean).join(" · "), "#khoa-hoc", c.textContent));
    GIAO_VIEN.filter(g => !g.nghi).forEach(g => them("Giáo viên", g.ten, `${g.vaiTro} · ${g.khoi}${g.truong ? " · " + g.truong : ""}`, "#giao-vien", g.nganh));
    const hv = new Map();
    BANG_VANG.forEach(r => { const k = r.ten + "|" + r.nam; const d = Object.entries(r.diem || {}).map(([m, v]) => `${m} ${fmtDiem(v)}`).join(", ");
      hv.set(k, (hv.get(k) || []).concat(`${r.truong}${d ? ": " + d : ""}`)); });
    hv.forEach((v, k) => { const [ten, nam] = k.split("|"); them("Bảng vàng", ten, `Khoá ${nam} · ${v.join(" · ")}`, "#bang-vang"); });
    LICH_THI.forEach(e => them("Lịch thi", e.ten, `${e.dot} · ${e.hienThi}/${e.ngay.slice(0, 4)}`, "#lich-thi", e.truong));
    them("Trang", "Tính điểm thi", "Chọn trường, ngành, nhập điểm để biết còn thiếu bao nhiêu", "#tinh-diem", "tinh diem diem chuan diem thi do dai hoc thieu bao nhieu");
    them("Trang", "Bài tập", "Xem bài được giao, nộp ảnh, xem nhận xét", "#bai-tap", "nop bai bai tap nhan xet bai chua");
    them("Trang", "Giáo trình", "Bài học theo từng buổi", "#giao-trinh", "giao trinh buoi hoc hinh hoa mau");
    them("Trang", "Đăng ký học thử", "Gửi thông tin, anh chị gọi lại tư vấn · đếm ngược ngày thi", "#dang-ky", "dang ky hoc thu tu van hoc phi lien he so dien thoai zalo");
    them("Trang", "Tài khoản học viên", "Đăng nhập, giáo trình, bài tập, nhắn tin anh chị", "#tai-khoan", "dang nhap dang ky tai khoan giao trinh bai tap");
    them("Trang", "Bài mẫu trên Pinterest", "Bộ sưu tập bài mẫu theo chủ đề", PINTEREST, "pinterest bai mau tham khao anh mau pin");
    them("Liên hệ", "Gọi " + (LIEN_HE.sdt || "") + " · Zalo " + (LIEN_HE.zaloHienThi || LIEN_HE.zalo || ""), "Cơ sở Bình Phú · Kim Quan, Thạch Thất", "#dang-ky", "lien he dien thoai zalo dia chi co so");
    return ds;
  };
  const tim = s => {
    idx = idx || lap();
    const tu = bo(s).split(/\s+/).filter(Boolean);
    if (!tu.length) return idx.filter(x => x.loai === "Mục" || x.loai === "Trang").slice(0, 8);
    return idx.map(x => ({ x, d: tu.every(t => x.k.includes(t)) ? (tu.every(t => x.kt.includes(t)) ? 2 : 1) + (x.kt.startsWith(tu[0]) ? 1 : 0) : 0 }))
      .filter(r => r.d).sort((a, b) => b.d - a.d).slice(0, 12).map(r => r.x);
  };
  const to = (t, s) => { // tô đậm chữ khớp
    const tu = bo(s).split(/\s+/).filter(Boolean); if (!tu.length) return esc(t);
    const b = bo(t); let out = "", i = 0;
    while (i < t.length) { const m = tu.find(w => b.startsWith(w, i)); if (m) { out += "<mark>" + esc(t.substr(i, m.length)) + "</mark>"; i += m.length; } else { out += esc(t[i]); i++; } }
    return out;
  };
  const ve = () => {
    kq = tim(q.value); sel = Math.min(sel, Math.max(0, kq.length - 1));
    ul.innerHTML = kq.length ? kq.map((x, i) => `<li role="option" aria-selected="${i === sel}"><a href="${x.url}" data-i="${i}"><i>${esc(x.loai)}</i><b>${to(x.ten, q.value)}</b><span>${to(x.mo, q.value)}</span></a></li>`).join("")
      : `<li class="tk-rong">Không tìm thấy “${esc(q.value)}”. Thử từ khác, hoặc <a href="#dang-ky">nhắn anh chị</a>.</li>`;
    $("#tk-goi").textContent = q.value ? `${kq.length} kết quả · ↑↓ để chọn · Enter để mở` : "Gợi ý: “hình hoạ”, “kiến trúc”, “9,5”, “Kim Quan”, tên học viên…";
  };
  let tha = null;
  const mo = () => { if (ov.hidden) tha = voiQuayLai(() => { tha = null; dong(); }); ov.hidden = false; document.body.style.overflow = "hidden"; q.value = ""; sel = 0; ve(); setTimeout(() => q.focus(), 20); };
  const dong = diLink => { ov.hidden = true; document.body.style.overflow = ""; if (tha) { const f = tha; tha = null; f(diLink === true); } };
  $("#nav-search").onclick = mo; $("#tk-x").onclick = dong;
  ov.addEventListener("click", e => { if (e.target === ov) dong(); if (e.target.closest("a")) dong(true); });
  q.addEventListener("input", () => { sel = 0; ve(); });
  q.addEventListener("keydown", e => {
    if (e.key === "ArrowDown") { sel = Math.min(kq.length - 1, sel + 1); ve(); e.preventDefault(); }
    if (e.key === "ArrowUp") { sel = Math.max(0, sel - 1); ve(); e.preventDefault(); }
    if (e.key === "Enter" && kq[sel]) { dong(true); location.hash = kq[sel].url; }
  });
  addEventListener("keydown", e => {
    if (e.key === "Escape" && !ov.hidden) dong();
    const go = e.target.matches && e.target.matches("input, textarea, select, [contenteditable]");
    if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") || (e.key === "/" && !go)) { e.preventDefault(); ov.hidden ? mo() : dong(); }
  });
})();

/* ================= Giao diện điện ảnh: hero, menu, thanh gọi nhanh ================= */
(function cine() {
  const nav = $("nav"), hero = $("#gioi-thieu"), root = document.documentElement;
  // Số liệu trên hero lấy thẳng từ Bảng vàng + lịch thi, anh chị không phải sửa tay
  if (BANG_VANG.length) {
    const diem = BANG_VANG.flatMap(r => Object.entries(r.diem || {}).filter(([m]) => !/phỏng vấn/i.test(m)).map(([, d]) => Number(d))).filter(d => !isNaN(d));
    if (diem.length) $("#hs-top").textContent = fmtDiem(Math.max(...diem));
    const co = new Set(BANG_VANG.map(r => r.truong));
    $("#hero-schools").innerHTML = Object.keys(TRUONG).filter(k => co.has(k)).map(k => `<a href="#bang-vang" data-t="${esc(k)}" style="--c:${esc(TRUONG[k].mau)}" title="Xem học viên đỗ ${esc(TRUONG[k].ten)}">${esc(k)}</a>`).join("");
    // Bấm tên trường ở trang đầu → mở Bảng vàng, lọc sẵn học viên đỗ trường đó
    $$("#hero-schools a").forEach(a => a.addEventListener("click", () => { bvYear = 0; bvSchool = a.dataset.t; bvMore = false; renderHonor(); }));
  }
  const sap = LICH_THI.map(e => ({ ...e, n: daysUntil(e.ngay) })).filter(e => e.n >= 0).sort((a, b) => a.n - b.n)[0];
  if (sap && !store.get("lvkv-moc-thi", null)) datBadgeThi(sap, "đầu tiên");

  // Menu trong suốt khi nằm trên hero, có nền khi cuộn xuống
  // Đổi biến trên <html> buộc máy tính lại kiểu cả trang, nên chỉ ghi khi chiều cao thanh đầu thật sự đổi
  let navH = 0;
  const setNavH = () => { const h = nav.offsetHeight; if (h && h !== navH) root.style.setProperty("--nav-h", (navH = h) + "px"); };
  new ResizeObserver(setNavH).observe(nav);
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const home = !$("#v-home").hidden;
    if (!home) {   // không ở trang chủ: không có ảnh bìa hay ô đăng ký để đo, thoát sớm cho cuộn mượt
      nav.classList.remove("on-hero"); const d = $("#dock"); d.classList.remove("show"); if (!d.hidden) { d.hidden = true; dispatchEvent(new Event("resize")); } return; }
    const y = scrollY, h = hero.offsetHeight;
    nav.classList.toggle("on-hero", home && y < Math.min(60, h - nav.offsetHeight - 10) && !$("#menu-ov").classList.contains("open"));
    const dk = $("#dang-ky").getBoundingClientRect();
    const dock = $("#dock");
    if (dock.hidden !== !home) { dock.hidden = !home; dispatchEvent(new Event("resize")); } // nút Chì tự né thanh dưới
    dock.classList.toggle("show", home && y > h * .6 && !(dk.top < innerHeight && dk.bottom > 0));
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("hashchange", () => requestAnimationFrame(onScroll));
  requestAnimationFrame(onScroll); // đọc kích thước sau khi trang vẽ xong, không làm chậm lần mở đầu

  // Sản phẩm thêm (khoá học nâng cao, ebook): đổ từ SAN_PHAM vào menu trên web và menu ☰ (điện thoại)
  { const box = $("#sp-p");
    if (box) box.innerHTML = SAN_PHAM.map(p => {
      const coLink = !!p.link, ngoai = coLink && !p.link.startsWith("#");
      return `<a class="link" href="${esc(p.link || "#dang-ky")}"${ngoai ? ' target="_blank" rel="noopener"' : ""}><b>${esc(p.ten)}</b><small>${esc(coLink ? p.moTa : "Sắp ra mắt · hỏi anh chị")}</small></a>`;
    }).join(""); }

  // Menu toàn màn hình trên điện thoại
  const ov = $("#menu-ov"), burger = $("#nav-burger");
  // Menu điện thoại: chia 3 nhóm, mỗi mục một ô gọn (tên + mô tả nhỏ), dễ nhìn, dễ bấm
  { let i = 0;
    const o = (href, t, d) => `<a href="${esc(href)}"${/^https/.test(href) ? ' target="_blank" rel="noopener"' : ""} style="--i:${i++}"><b>${esc(t)}</b>${d ? `<small>${esc(d)}</small>` : ""}</a>`;
    $("#menu-links").innerHTML = $$("nav .dd").map(dd => `<div class="mn-g"><h4>${esc(dd.querySelector(".dd-t").textContent.trim())}</h4><div class="mn-ds">${
      [...dd.querySelectorAll("a.link")].map(a => o(a.getAttribute("href"), (a.querySelector("b") || a).textContent.trim(), (a.querySelector("small") || {}).textContent || "")).join("")}</div></div>`).join("")
      + `<div class="mn-g"><h4>Khác</h4><div class="mn-ds">${o("#tai-khoan", "Tài khoản", "Học viên · Giáo viên")}${o(ZALO_LINK, "Liên hệ", "Nhắn Zalo cho lớp")}</div></div>`; }
  let menuTha = null;
  const setMenu = (open, diLink) => {
    if (open && !ov.classList.contains("open")) menuTha = voiQuayLai(() => { menuTha = null; setMenu(false); });
    if (!open && menuTha) { const f = menuTha; menuTha = null; f(diLink === true); }
    ov.classList.toggle("open", open); ov.setAttribute("aria-hidden", !open); burger.setAttribute("aria-expanded", open);
    document.body.style.overflow = open ? "hidden" : ""; onScroll();
  };
  burger.onclick = () => setMenu(true);
  $("#menu-x").onclick = () => setMenu(false);
  ov.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false, true); });
  addEventListener("keydown", e => { if (e.key === "Escape" && ov.classList.contains("open")) setMenu(false); });

  // Menu thả xuống (máy tính): rê chuột hoặc bấm để mở, bấm ra ngoài / Esc để đóng
  const dds = $$("nav .dd"), dong = except => dds.forEach(d => { if (d !== except) { d.classList.remove("open"); d.querySelector(".dd-t").setAttribute("aria-expanded", "false"); } });
  dds.forEach(d => {
    const t = d.querySelector(".dd-t"); let hide;
    const mo = v => { clearTimeout(hide); if (v) dong(d); d.classList.toggle("open", v); t.setAttribute("aria-expanded", v); };
    d.addEventListener("mouseenter", () => { if (matchMedia("(hover:hover)").matches) mo(true); });
    d.addEventListener("mouseleave", () => { hide = setTimeout(() => mo(false), 160); });
    t.addEventListener("click", e => mo(e.detail > 0 && matchMedia("(hover:hover)").matches ? true : !d.classList.contains("open")));
    d.querySelectorAll("a").forEach(a => a.addEventListener("click", () => mo(false)));
  });
  document.addEventListener("click", e => { if (!e.target.closest("nav .dd")) dong(); });
  addEventListener("keydown", e => { if (e.key === "Escape") dong(); });

  // Hình trang trí mờ hai bên cho các phần khác (giống phần "Về lớp")
  const DECO = { "lo-trinh-khoa-hoc": ["deco/khoi.svg", "deco/captoc.svg"], "bang-vang": [null, "deco/cup.svg"], "giao-vien": ["hinh-hoa-nguoi.png", null],
    "bai-ve": [null, "deco/mau.svg"], "lich-thi": ["deco/captoc-lich-thi.svg", null], "lich-hoc": [null, "deco/khoi.svg"], "khoi": ["hinh-hoa-tuong.png", null], "dang-ky": [null, "deco/mt2.svg"] };
  Object.entries(DECO).forEach(([id, [l, r]]) => {
    const sec = document.getElementById(id); if (!sec) return;
    sec.classList.add("has-deco");
    [[l, "deco-l"], [r, "deco-r"]].forEach(([f, c]) => { if (!f) return;
      const el = document.createElement("span"); el.className = "deco " + c; el.setAttribute("aria-hidden", "true");
      el.style.webkitMaskImage = el.style.maskImage = `url(assets/img/${f})`; sec.prepend(el); });
  });

  // Hình trang trí phần "Về lớp" trượt vào khi cuộn tới
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .2 });
    $$(".deco").forEach(d => io.observe(d));
  } else $$(".deco").forEach(d => d.classList.add("in"));

  // Content stays visible immediately; avoid delayed reveal and repeated DOM scans.

  // Tiêu đề các phần "nổi lên" và nhích theo con trỏ chuột khi rê tới (máy tính)
  if (matchMedia("(hover:hover) and (pointer:fine)").matches && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
    $$("#v-home .sec-head, .mg-title").forEach(head => {
      const t = head.querySelector("h2") || head;
      head.addEventListener("pointermove", e => {
        const r = head.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        t.style.transform = `translate(${x * 14}px, ${y * 8 - 4}px) scale(1.03)`; t.classList.add("noi");
      });
      head.addEventListener("pointerleave", () => { t.style.transform = ""; t.classList.remove("noi"); });
    });
  }

  // Thanh gọi nhanh
  $("#dock-call").href = "tel:" + SDT_LOP;
  $("#dock-zalo").href = ZALO_LINK;

  // Khối H/V: trên điện thoại thu gọn phần chi tiết
  if (matchMedia("(max-width:640px)").matches) $$(".khoi-dl").forEach(d => d.open = false);

  // Video nền (nếu anh chị đã điền VIDEO_BIA): mờ dần vào/ra mỗi vòng lặp, chạy bằng requestAnimationFrame
  const conn = navigator.connection || {};
  if (VIDEO_BIA && !conn.saveData && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
    const v = document.createElement("video");
    Object.assign(v, { muted: true, playsInline: true, preload: "auto", src: VIDEO_BIA });
    v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
    $(".cine-bg").appendChild(v);
    let raf = 0, fadingOut = false;
    const fadeTo = (to, ms = 500) => {
      cancelAnimationFrame(raf);
      const from = parseFloat(v.style.opacity || 0), t0 = performance.now();
      const step = t => { const k = Math.min(1, (t - t0) / ms); v.style.opacity = from + (to - from) * k; if (k < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    };
    v.addEventListener("loadeddata", () => { v.style.opacity = 0; v.play().catch(() => {}); fadeTo(1); });
    v.addEventListener("timeupdate", () => { const left = v.duration - v.currentTime; if (!fadingOut && left > 0 && left <= .55) { fadingOut = true; fadeTo(0); } });
    v.addEventListener("ended", () => { v.style.opacity = 0; setTimeout(() => { v.currentTime = 0; v.play().catch(() => {}); fadingOut = false; fadeTo(1); }, 100); });
  }
})();
keepDraft($("#f-dk"), () => "nhap-hocthu");
fillForm($("#f-dk"), store.get("nhap-hocthu", null));
let dkSent = "";
const DON_THU = "don-hocthu";
const donThu = () => { const d = store.get(DON_THU, null); if (d && Date.now() - d.luc < 60 * 864e5) return tuDonHocThu(d.don); if (d) dropDraft(DON_THU); return {}; };
const dienTenMoi = () => { const t = donThu()["nw-ten"]; if (t && !$("#nw-ten").value) $("#nw-ten").value = t; };
$("#f-dk").addEventListener("submit", ev => {
  ev.preventDefault();
  const v = id => $(id).value.trim();
  const st = $("#dk-send"); st.classList.remove("err");
  // Ô họ tên chỉ gõ dấu cách vẫn qua được kiểm tra "bắt buộc" của trình duyệt, nên kiểm tra lại sau khi bỏ khoảng trắng.
  if (!v("#dk-ten")) { st.textContent = "Em chưa điền họ tên học sinh."; st.classList.add("err"); $("#dk-ten").value = ""; $("#dk-ten").focus(); return; }
  const sdt = String(v("#dk-sdt")).replace(/[\s.\-()]/g, "");
  if (!/^(0|\+84)\d{9,10}$/.test(sdt)) {
    st.textContent = "Số điện thoại chưa đúng. Viết 10 số, bắt đầu bằng số 0."; st.classList.add("err"); $("#dk-sdt").focus(); return;
  }
  const lines = ["Chào anh chị, em muốn đăng ký học thử / tư vấn:",
    "- Học sinh: " + v("#dk-ten"), "- SĐT phụ huynh: " + sdt, "- Đang học: " + (v("#dk-lop") || "chưa điền"),
    "- Muốn học: " + v("#dk-khoi"), "- Muốn học ở: " + (v("#dk-hinh") || "chưa chọn")];
  if (v("#dk-ranh")) lines.push("- Lúc rảnh để học thử: " + v("#dk-ranh"));
  if (v("#dk-truong")) lines.push("- Trường muốn thi: " + v("#dk-truong"));
  if (v("#dk-ghichu")) lines.push("- Câu hỏi: " + v("#dk-ghichu"));
  const text = lines.join("\n");
  $("#dk-text").textContent = text;
  $("#dk-status").textContent = ""; st.textContent = "";
  const btn = $("#dk-btn"), xong = (msg, ok) => {
    btn.disabled = false; btn.textContent = "Gửi đăng ký cho anh chị";
    $("#dk-ok").textContent = msg; $("#dk-ok").classList.toggle("err", !ok);
    st.textContent = msg; st.classList.toggle("err", !ok);
    $("#dk-out").hidden = false;
  };
  if (dkSent === text) { xong("Đăng ký này đã gửi rồi, anh chị sẽ gọi lại sớm. Cần gấp thì gọi hoặc nhắn Zalo bên dưới.", true); return; } // bấm 2 lần không gửi trùng
  if (!EMAIL_NHAN_THONG_BAO) { xong("Bấm Gọi quản lý hoặc Nhắn Zalo (dán tin nhắn bên dưới) để gửi đăng ký cho anh chị nhé.", true); return; }
  // Chỉ báo "đã gửi" khi máy chủ nhận xong; quá 15 giây coi như mạng yếu.
  btn.disabled = true; btn.textContent = "Đang gửi…";
  const huy = new AbortController(), hen = setTimeout(() => huy.abort(), 15000);
  fetch("https://formsubmit.co/ajax/" + EMAIL_NHAN_THONG_BAO, {
    method: "POST", signal: huy.signal, headers: { "Content-Type": "application/json", "Accept": "application/json" },
    body: JSON.stringify({ _subject: `Đăng ký học thử: ${v("#dk-ten")} · ${sdt}`, _template: "table", _captcha: "false",
      "Học sinh": v("#dk-ten"), "SĐT phụ huynh": sdt, "Đang học": v("#dk-lop") || "chưa điền", "Muốn học": v("#dk-khoi"),
      "Hình thức": v("#dk-hinh") || "chưa chọn", "Lúc rảnh": v("#dk-ranh"), "Trường muốn thi": v("#dk-truong"), "Câu hỏi": v("#dk-ghichu") })
  }).then(r => { if (!r.ok) throw 0; }).then(() => {
    // Giữ lại trên máy này để điền sẵn khi em tạo tài khoản, xoá khi em gửi xong đơn vào lớp
    store.set(DON_THU, { luc: Date.now(), don: formValues($("#f-dk")) }); dienTenMoi(); $("#dk-tao").hidden = !!user;
    dkSent = text; dropDraft("nhap-hocthu");
    xong("Đã gửi cho anh chị! Anh chị sẽ gọi lại cho bố mẹ em sớm. Cần gấp thì gọi hoặc nhắn Zalo ngay bên dưới.", true);
  }, () => {
    xong("Mạng yếu nên chưa gửi được. Thông tin em nhập vẫn giữ nguyên: bấm Gửi lại, hoặc Gọi quản lý / Nhắn Zalo (dán tin nhắn bên dưới).", false);
  }).finally(() => clearTimeout(hen));
});
$("#dk-copy").onclick = () => copyText($("#dk-text").textContent, $("#dk-status"), "Đã sao chép. Dán vào Zalo hoặc Messenger để gửi cho lớp.", $("#dk-text"));

/* ================= Firebase ================= */
const configured = !String(firebaseConfig.apiKey || "").startsWith("DAN_");
let app, auth, db;

let quanLy = [], quanLyLoi = "", teachers = [], feedbackAll = {}, myFeedback = {};
let diemdanhAll = {}, myDiemdanh = {}, myHv = null, hvTuMayChu = false, myChucVu = "", myGvDoc = null;
let troLyDaTai = { diemDanh: false, diem: false, bai: false, tienDo: false };
const fastData = createSessionData();
let staffReady = new Set(), staffSynced = new Set(), staffSaveTimer = 0, staffRenderFrame = 0;
const staffRole = () => isAdmin ? "admin" : "teacher";
function restoreStaffData() {
  if (!mail || !isTeacher) return;
  const d = fastData.read(mail, staffRole(), "staff");
  if (!d) return;
  roster = d.roster || []; diemdanhAll = d.diemdanhAll || {}; progressAll = d.progressAll || {}; feedbackAll = d.feedbackAll || {}; teachers = d.teachers || []; requests = d.requests || []; doiTen = d.doiTen || [];
  staffReady = new Set(d.ready || []); window.__rosterReady = staffReady.has("roster");
}
function saveStaffData() {
  clearTimeout(staffSaveTimer);
  const account = mail, role = staffRole();
  staffSaveTimer = setTimeout(() => { if (isTeacher && mail === account) fastData.write(account, role, "staff", { roster, diemdanhAll, progressAll, feedbackAll, teachers, requests, doiTen, ready: [...staffReady] }); }, 2500);   // ghi cả lớp xuống máy khá nặng, chờ yên mới ghi
}
function refreshStaffData() {
  saveStaffData(); clearTimeout(staffRenderFrame);   // nhiều thay đổi dồn dập thì gộp vẽ một lần
  staffRenderFrame = setTimeout(() => { if (!isTeacher) return; renderHomework(); renderTheoBuoi(); if (Date.now() - ddBam < 1300) henVeDD(); else renderAttend(); if (isAdmin) { renderRoster(); renderResources(); } renderLV(); if (vanHanhM) vanHanhM.veLai(); }, 180);
}
const gradeOpen = new Set(), gradeDraft = {};
let needRedraw = false;
// Khi giáo viên gõ xong (rời ô nhập), vẽ lại nếu trong lúc gõ có dữ liệu mới.
document.addEventListener("focusout", () => setTimeout(() => { if (needRedraw) renderHomework(); }, 0));
let khoMau = [];   // link Kho ảnh mẫu
let lessons = [], homework = [], roster = [], requests = [], progressAll = {};
let myProgress = { bai: {}, baitap: {} };
let course = null, lessonId = null, hwView = "open";
let hinhBai = null, hinhBaiDang = false;
let lichNhac = []; // khung giờ nhắc cố định do quản lý đặt
const lichDaBao = new Set(); // nhắc đã hiện một lần trong phiên, tránh báo lặp mỗi phút
let myAnhBT = {}, anhBaiTapAll = {};   // ảnh bài học viên đã tải lên: { [hwId]: [đường dẫn kho] }
let unsubs = [];
// Khu Làm việc
let lvTB = [], lvCV = [], lvKenh = [], lvMine = null, lvErr = "", lvTab = "tin", lvOpen = "", lvMsgs = [], lvMsgUnsub = null, lvPending = [];
let cvView = "mo", chatFilter = "hocvien", reqCount = 0;
window.__lvReady = true;

let resourceDocs = [], resourceCacheRevision = 0;
const resourceCache = createResourceCache();
function restoreResourceData(account) {
  if (!account || !user || !(isTeacher || approved)) return;
  const revision = resourceCacheRevision;
  resourceCache.read(account).then(rows => {
    if (!rows || mail !== account || !user || !(isTeacher || approved) || revision !== resourceCacheRevision) return;
    resourceDocs = rows;
    renderResources();
  });
}
const saveResource = async (id, data) => {
  if (!isAdmin || !db) throw new Error("Chỉ quản lý được sửa nội dung.");
  const account = mail;
  const result = id ? await setDoc(doc(db, "giaotrinh", id), data, { merge: true }) : await addDoc(collection(db, "giaotrinh"), data);
  const savedId = id || result?.id;
  if (savedId && isAdmin && mail === account) {
    resourceCacheRevision++;
    const existing = resourceDocs.some(row => row.id === savedId);
    resourceDocs = existing ? resourceDocs.map(row => row.id === savedId ? { ...row, ...data } : row) : [...resourceDocs, { ...data, id: savedId }];
    resourceCache.write(account, resourceDocs);
  }
  return result;
};
async function updateEbookGroup(action, name, metadata = null) {
  if (!isAdmin || !db) throw new Error("Chỉ quản lý được sửa eBook.");
  const account = mail;
  const snapshot = await getDocsFromServer(query(collection(db, "giaotrinh"), where("phan", "==", "ebook"), where("khoa", "==", name)));
  const rows = snapshot.docs.filter(item => !item.id.startsWith("_")).map(item => ({ id: item.id, ...item.data() }));
  if (!rows.length) throw new Error("eBook đã thay đổi. Tải lại trang rồi thử.");
  if (mail !== account || !isAdmin) throw new Error("Tài khoản đã thay đổi.");
  const meta = rows.find(row => row.loai === "khoa"), metaRef = meta ? doc(db, "giaotrinh", meta.id) : doc(collection(db, "giaotrinh"));
  if (rows.length + (meta ? 0 : 1) > 500) throw new Error("eBook có quá nhiều mục để cập nhật cùng lúc.");
  if (action === "rename") {
    const duplicate = resourceDocs.some(row => row.phan === "ebook" && row.khoa !== name && String(row.khoa || "").normalize("NFC").toLocaleLowerCase("vi") === metadata.khoa.normalize("NFC").toLocaleLowerCase("vi"));
    if (duplicate) throw new Error("Tên eBook đã có. Chọn tên khác.");
  }
  const batch = writeBatch(db), updated = rows.map(row => {
    const patch = action === "rename" ? { khoa: metadata.khoa, ...(row.loai === "khoa" ? metadata : {}) }
      : action === "delete" ? { an: true, bookDeleted: true, bookWasHidden: row.bookDeleted ? !!row.bookWasHidden : !!row.an }
      : row.bookDeleted ? { an: !!row.bookWasHidden, bookDeleted: false } : {};
    if (Object.keys(patch).length) batch.set(doc(db, "giaotrinh", row.id), patch, { merge: true });
    return { ...row, ...patch };
  });
  if (!meta) {
    const data = { phan: "ebook", khoa: action === "rename" ? metadata.khoa : name, ten: action === "rename" ? metadata.ten : name, loai: "khoa", thutu: 0,
      ...(action === "rename" ? metadata : { an: action === "delete", bookDeleted: action === "delete", bookWasHidden: false }) };
    batch.set(metaRef, data); updated.push({ ...data, id: metaRef.id });
  }
  await batch.commit();
  if (mail !== account || !isAdmin) return { id: metaRef.id };
  resourceCacheRevision++;
  resourceDocs = [...resourceDocs.filter(row => !(row.phan === "ebook" && row.khoa === name)), ...updated];
  resourceCache.write(account, resourceDocs);
  return { id: metaRef.id, rows: resourceDocs };
}
const resourceOptions = (phan, ebook) => ({ phan, ebook, seeds: ebook ? [] : ADVANCED_SEEDS,
  requestUnlock: async name => {
    if (!user || !approved || !db || !mail || isTeacher) throw new Error("Tài khoản chưa được phép gửi yêu cầu.");
    const meta = resourceDocs.find(row => row.phan === phan && row.loai === "khoa" && row.khoa === name && !row.an);
    if (!meta || meta.access !== "selected" || (meta.viewers || []).includes(mail)) throw new Error("Quyền xem đã thay đổi. Tải lại nội dung rồi thử.");
    await window.__guiTinThay(`Yêu cầu mở khóa ${ebook ? "eBook" : "khóa học"}: ${name}\nAnh chị kiểm tra và cấp quyền xem cho em nhé.`);
  },
  openConversation: () => {
    if (!user || !approved || isTeacher || !mail) return;
    setLvTab("tin");
    location.hash = "#lam-viec";
    if (lvOpen !== mail || !lvMsgUnsub) moKenh(mail, false);
  },
  save: (id, data) => saveResource(id, { ...(phan === "nang-cao" ? ADVANCED_SEEDS.find(row => row.id === id) : null), phan, ...data }),
  markdown: mdHTML, notify: toast,
  prepareImage: file => nenAnh(file, 1100, 350000),
  ...(ebook ? { renameCategory: (name, data) => updateEbookGroup("rename", name, data), removeCategory: name => updateEbookGroup("delete", name), restoreCategory: name => updateEbookGroup("restore", name) } : {}),
  markSeen: id => {
    if (!approved || isTeacher || myProgress.xem?.[id]) return;
    myProgress.xem ||= {}; myProgress.xem[id] = Date.now();
    saveData();
    if (db && mail) setDoc(doc(db, "tiendo", mail), { xem: { [id]: myProgress.xem[id] } }, { merge: true }).catch(() => toast("Chưa đồng bộ trạng thái đang học.", "err"));
    renderResources();
  },
  mark: async id => { if (!approved || isTeacher) return; await toggleProgress("bai", id); renderResources(); }
});
const advancedWorkspace = createResourceWorkspace($("#nang-cao"), resourceOptions("nang-cao", false));
let artRows = [], artUnsub = null, artManage = null;
// Chưa có bài nào thì chỉ quản lý thấy mục này để đăng; nhớ lần trước để mở trang không nháy
function coArt() { return isAdmin || store.get("lvkv-art-co", 0) === 1; }
function ghiArt() { const co = artRows.some(r => !r.an && r.loai !== "khoa") ? 1 : 0; if (store.get("lvkv-art-co", 0) === co) return; store.set("lvkv-art-co", co); try { renderAccNav(); renderTiles(); } catch (e) {} }
const artSeeds = ["Kiến thức mỹ thuật", "Tài liệu miễn phí", "Phim & nghệ thuật", "Nghệ thuật đời sống"].map((name, i) => ({
  id: `art-topic-${i}`, phan: "goc-nghe-thuat", khoa: name, ten: name, loai: "khoa", thutu: i, an: false,
  moTa: ["Kỹ thuật vẽ, màu sắc và bố cục.", "Sách, bài đọc và tài liệu tham khảo được chia sẻ miễn phí.", "Khám phá hình ảnh, màu sắc và góc quay qua phim, video.", "Quan sát nghệ thuật trong kiến trúc, thời trang và cuộc sống hằng ngày."][i]
}));
const artWorkspace = createResourceWorkspace($("#art-list"), {
  phan: "goc-nghe-thuat", publicMode: true, dau: /phim/i, seeds: artSeeds, markdown: mdHTML, notify: toast,
  prepareImage: file => nenAnh(file, 1100, 350000),
  save: async (id, data) => {
    if (!isAdmin || !db) throw new Error("Chỉ quản lý được sửa nội dung.");
    const clean = { ...data, phan: "goc-nghe-thuat", access: "all", viewers: [], dieuKienMoKhoa: "" };
    const result = id ? await setDoc(doc(db, "gocnghethuat", id), clean, { merge: true }) : await addDoc(collection(db, "gocnghethuat"), clean);
    return { id: id || result.id };
  },
  markSeen: () => {}, mark: async () => toast("Nội dung miễn phí, em có thể xem và đọc tự do.")
});
function renderArt() {
  artWorkspace.update({ rows: artRows, canManage: isAdmin, staff: true, mail, marks: {}, seen: {}, viewers: [] });
  if (!db || (artUnsub && artManage === isAdmin)) return;
  if (artUnsub) artUnsub();
  artManage = isAdmin;
  const source = collection(db, "gocnghethuat");
  artUnsub = onSnapshot(isAdmin ? source : query(source, where("an", "==", false)), snap => {
    artRows = snap.docs.map(d => ({ ...d.data(), id: d.id }));
    $("#art-status").textContent = ""; ghiArt();
    artWorkspace.update({ rows: artRows, canManage: isAdmin, staff: true, mail, marks: {}, seen: {}, viewers: [] });
  }, () => {
    artRows = [];
    artWorkspace.update({ rows: [], canManage: isAdmin, staff: true, mail, marks: {}, seen: {}, viewers: [] });
    $("#art-status").textContent = "Chưa tải được nội dung chia sẻ. Vui lòng thử lại sau.";
  });
}
renderArt();
const ebookWorkspace = createResourceWorkspace($("#ebook-list"), resourceOptions("ebook", true));
function renderResources() {
  const state = { rows: resourceDocs, marks: myProgress.bai || {}, canManage: isAdmin, staff: isTeacher, mail, seen: myProgress.xem || {}, viewers: roster };
  advancedWorkspace.update(state); ebookWorkspace.update(state); renderArt();
}

function renderAccountIntro() {
  const isNew = $("#tab-new").getAttribute("aria-selected") === "true";
  const showSteps = !user && isNew;
  $("#stepper").hidden = !showSteps;
  $("#v-tai-khoan > .page-head > p.muted").hidden = !showSteps;
  $("#v-tai-khoan > .page-head > h1").textContent = user ? (isTeacher ? "Tài khoản" : "Tài khoản của em") : isNew ? "Vào lớp học" : "Đăng nhập";
  $("#card-login > .who").hidden = !user && !isNew;
  $("#tk-hoc-thu").hidden = !!user && (approved || isTeacher);
}

// Đề thi các năm và Thi thử: chỉ tải khi mở mục này
let deThiM = null, thiThuM = null;
// Bài thi thử nộp chung đường Drive với bài tập; tiendo.thi[mã] giữ tên đề, trường, số phút để hiện lại
const nopThi = {
  duoc: () => approved && !isTeacher && nopDrive(), buoc: ma => buocNop[ma] || "",
  gui: async (ma, files, bai, thi) => {
    const truoc = nopLuc(myProgress.baitap[ma]); baiBuoi[ma] = bai;
    if (!files && choGhiDrive[ma]) await ghiNopDrive(ma, choGhiDrive[ma]); else await nopAnhDrive(ma, files);
    if (!(nopLuc(myProgress.baitap[ma]) > truoc)) return false;
    myProgress.thi = { ...myProgress.thi, [ma]: thi }; saveData(); luuTienDo({ thi: { [ma]: thi } }).catch(() => {}); return true;
  },
  xem: ma => { const luc = nopLuc(myProgress.baitap[ma]); return { luc, html: luc ? thiHtml(ma, mail) : "" }; },
  ds: () => (isTeacher ? roster.map(r => [r.id, r.ten, progressAll[r.id]]) : [[mail, "", myProgress]]).flatMap(([uid, ten, p]) => Object.entries((p && p.thi) || {}).filter(([ma]) => nopLuc((p.baitap || {})[ma])).map(([ma, thi]) => ({ ma, ten: ten || uid, thi, luc: nopLuc(p.baitap[ma]), html: thiHtml(ma, uid) })))
};
document.addEventListener("change", async e => {   // giáo viên ghi điểm bài thi thử: lưu ngay khi rời ô
  const o = e.target.closest?.("[data-tt-diem]"); if (!o || !isTeacher) return; const [ma, uid] = o.dataset.ttDiem.split("|"), n = Number(o.value.trim().replace(",", ".")), cu = (feedbackAll[uid] || {})[ma];
  if (!o.value.trim() || !(n >= 0 && n <= 10)) return toast("Điểm từ 0 đến 10.", "err");
  try { await timed("Điểm thi thử", setDoc(doc(db, "nhanxet", uid), { [ma]: { diem: n, nguoiCham: tenToi(), ...(cu?.luc ? {} : { luc: Date.now(), trangThai: "dat" }) } }, { merge: true })); (feedbackAll[uid] ||= {})[ma] = { ...cu, diem: n }; toast("Đã lưu điểm ✓"); } catch (x) { toast("Chưa lưu được điểm. Kiểm tra mạng rồi nhập lại.", "err"); }
});
function thiHtml(ma, uid) {
  const f = ((isTeacher ? feedbackAll[uid] : myFeedback) || {})[ma], diem = f && f.diem !== undefined && f.diem !== "" ? `<b class="num">${esc(String(f.diem).replace(".", ","))} điểm</b>` : "", nx = f && (f.nhanXet || f.nx) ? `<small>${esc(f.nhanXet || f.nx)}</small>` : "";
  if (isTeacher) return `<label class="tt-diem">Điểm<input inputmode="decimal" maxlength="4" data-tt-diem="${esc(ma)}|${esc(uid)}" value="${esc(String(f?.diem ?? "").replace(".", ","))}"></label>` + nutChua(uid, ma);
  return f && f.trangThai === "lamlai" ? diem + '<i class="chip line">Cần sửa</i>' + nx + (coVe(f) ? `<button type="button" class="btn small" data-xem-chua="${esc(ma)}">Xem bài chữa</button>` : "") : diem + nx + (coVe(f) ? `<button type="button" class="btn small" data-xem-chua="${esc(ma)}">Xem bài chữa</button>` : f ? "" : '<i class="chip line">Chờ chữa</i>');
}
function veDeThi() {
  if ($("#dt-body").hidden) { thiThuM?.nghi(); return; }
  if (deSau("de-thi", veDeThi)) return;
  if (deThiM) { deThiM.ve(); thiThuM.mo(); return; }
  Promise.all([import("./de-thi-nam.js?v=20261225z"), import("./thi-thu.js?v=20261225z")]).then(([m, t]) => {
    if (deThiM) return;
    deThiM = m.taoDeThi($("#dt-body"), { esc, thi: { batDau: (d, p) => thiThuM.batDau(d, p), theoTruong: (...a) => thiThuM.theoTruong(...a) } });
    thiThuM = t.taoThiThu($("#tt-body"), { esc, moHop, toast, nenAnh, de: deThiM.kho, nop: nopThi, ai: () => ({ mail, ten: (myHv && myHv.ten) || user?.displayName || mail, laGV: isTeacher, laQL: isAdmin }), fs: () => ({ db, collection, doc, getDoc, setDoc, deleteDoc, onSnapshot, query, orderBy, where, limit, lay: getDocsFromServer }) });
    deThiM.ve(); thiThuM.mo();
  }).catch(e => { console.warn(e); $("#dt-body").innerHTML = `<p class="muted">Chưa tải được đề thi. Kiểm tra mạng rồi mở lại trang.</p>`; });
}
addEventListener("hashchange", () => { if (location.hash !== "#de-thi") thiThuM?.nghi(); else if (thiThuM && !$("#dt-body").hidden) thiThuM.mo(); });

function renderLocks(state) {
  renderArt();
  const msg = {
    checking: ["Đang kiểm tra tài khoản…", "Chờ một chút nhé."],
    setup: ["Web chưa được kết nối Firebase", "Giáo viên cần dán cấu hình Firebase vào file firebase-config.js."],
    out: ["Em cần đăng nhập để xem mục này", "Mục này chỉ dành cho học viên chính thức đã được anh chị duyệt Gmail."],
    pending: ["Gmail của em chưa được duyệt", "Em đã đăng nhập nhưng anh chị chưa duyệt Gmail này."]
  }[state];
  $$("[data-lock]").forEach(el => {
    el.hidden = state === "ok";
    if (state === "ok") return;
    el.innerHTML = `<svg viewBox="0 0 24 24"><use href="#i-lock"/></svg><h3>${msg[0]}</h3><p class="muted">${msg[1]}</p>
      ${state === "checking" || state === "setup" ? "" : `<ol><li>Đăng nhập (lần đầu thì tạo tài khoản) bằng Gmail em dùng để học.</li><li>Gửi yêu cầu duyệt ở trang Đăng nhập / Đăng ký.</li><li>Khi anh chị duyệt xong, mở lại trang này.</li></ol>
      <div class="ctas"><a class="btn primary" href="#tai-khoan">Đăng nhập / Đăng ký</a><a class="btn" href="#dang-ky">Chưa là học viên? Đăng ký học</a></div>`}`;
  });
  $("#gt-body").hidden = state !== "ok";
  $("#khoa-body").hidden = state !== "ok";
  $("#ebook-body").hidden = state !== "ok";
  $("#dt-body").hidden = state !== "ok"; veDeThi();
  if (state === "ok") renderResources();
  renderAccountIntro();
  $("#bt-body").hidden = state !== "ok";
  $("#tbuoi-body").hidden = state !== "ok";
  if (state === "ok") try { renderLessons(); } catch (e) {}
  $("#lv-body").hidden = state !== "ok";
  capNhatTheKhoa();
  renderHvInfo();
}

let pendingReq = null, editingReq = false, regDraftFor = null;
function setStep(n) {
  $$("#stepper li").forEach(li => {
    const k = Number(li.dataset.step);
    li.className = k < n ? "done" : k === n ? "now" : "";
  });
}
let accountShownMail = "";
function accountTop() {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (location.hash !== "#tai-khoan") return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }));
}
document.addEventListener("click", e => {
  if (location.hash === "#tai-khoan" && e.target.closest?.('a[href="#tai-khoan"]')) accountTop();
});
function renderAccount(pending) {
  renderAccountIntro();
  const justSignedIn = !!user && accountShownMail !== mail;
  accountShownMail = user ? mail : "";
  // Đóng bàn phím trước khi ẩn form, tránh giữ vị trí ở cuối ô mật khẩu.
  if (justSignedIn && $("#pw-box")?.contains(document.activeElement)) document.activeElement.blur();
  if (justSignedIn && location.hash === "#tai-khoan") accountTop();
  const trialButton = $("#menu-ov .menu-cta");
  if (trialButton) trialButton.hidden = !!user;
  if (typeof pending === "object") pendingReq = pending; else if (pending === false) pendingReq = null;
  $$("[data-teacher]").forEach(el => el.hidden = !isTeacher);
  $$("[data-admin]").forEach(el => el.hidden = !isAdmin);
  renderAccNav(); renderTiles();
  // Phiên quản lý đã lưu vẫn phải có bảng ngay, không phụ thuộc callback máy chủ.
  if (isAdmin) queueMicrotask(() => renderQL());
  $("#dd-lock").hidden = isTeacher;
  $("#duyet-lock").hidden = isAdmin;
  $("#pw-box").hidden = !!user || !configured;
  $("#card-verify").hidden = !(user && needVerify);
  $("#btn-switch").hidden = !user;
  $("#btn-learn").hidden = !(user && (approved || isTeacher));
  const canReg = !!user && !approved && !isTeacher && !needVerify;
  $("#card-reg").hidden = !(canReg && (!pendingReq || editingReq));
  $("#card-wait").hidden = !(canReg && pendingReq && !editingReq);
  if (!configured) {
    $("#who-name").textContent = "Web chưa kết nối Firebase";
    $("#who-mail").textContent = "Anh chị cần dán mã kết nối vào config/firebase-config.js.";
    $("#who-status").innerHTML = ""; setStep(1); return;
  }
  if (!user) {
    $("#who-name").textContent = "Bước 1: Tạo tài khoản hoặc đăng nhập";
    $("#who-mail").textContent = "Dùng Gmail của em (hoặc của bố mẹ). Chưa có tài khoản thì chọn “Lần đầu: Tạo tài khoản”.";
    $("#who-status").innerHTML = ""; $("#who-avatar").hidden = true; $("#who-ava").hidden = true; $("#btn-ql").hidden = true;
    $("#nav-acct-t").textContent = "Vào lớp học";
    { const k = $("#nav-ka"); if (k) { k.remove(); $("#nav-acct").classList.remove("has-ka"); } }
    baoTroLy(false);
    setStep(1); return;
  }
  $("#who-name").textContent = user.displayName || "Xin chào";
  $("#who-mail").textContent = mail;
  $("#nav-acct-t").textContent = "Tài khoản";
  $("#btn-learn").textContent = isTeacher ? "Xem giáo trình" : "Vào học →";
  { const q = $("#btn-ql"); q.hidden = !isTeacher || needVerify; q.href = isAdmin ? "#duyet" : "#diem-danh"; }
  if (needVerify) {
    $("#who-status").innerHTML = `<span class="chip line">Chưa xác nhận Gmail</span>`;
    $("#verify-text").textContent = `Anh chị đã gửi một thư xác nhận vào ${mail}. Em bấm link trong thư để chứng minh Gmail này là của em.`;
    setStep(1); return;
  }
  const quyen = ds => `<ul class="quyen">${ds.map(x => `<li>${x}</li>`).join("")}</ul>`;
  if (isAdmin) { $("#who-status").innerHTML = `<span class="chip">Quản lý</span>` + quyen(["Quản lý học viên: đi học, tiến độ, % đỗ", "Duyệt tài khoản, cộng XP, gộp đơn hoạ cụ", "Sửa giáo trình, đăng bài vẽ, bản tin"]); setStep(4); return; }
  if (isTeacher) { $("#who-status").innerHTML = `<span class="chip">${esc(myChucVu || "Giáo viên")}</span>` + quyen(["Điểm danh học viên", "Giao bài & chấm bài tập", "Đăng ảnh bài vẽ học viên", "Đăng bản tin nổi bật tuần"]) ; setStep(4); return; }
  if (approved) { $("#who-status").innerHTML = ""; setStep(4); return; }
  if (pendingReq && !editingReq) {
    $("#who-status").innerHTML = `<span class="chip line">Chờ duyệt</span>`;
    $("#wait-text").textContent = `Em đã gửi ngày ${fmtDate(pendingReq.guiLuc)}. Anh chị duyệt xong, trang này tự mở khoá, em không cần làm gì thêm.`;
    $("#wait-nq").hidden = !(pendingReq.vaiTro === "hocvien" && !nqCua(pendingReq));   // bản lưu trên máy không có vaiTro: chưa đọc được phiếu thật thì chưa hỏi
    if (!$("#wait-nq").hidden) $("#wait-text").textContent = `Em đã gửi ngày ${fmtDate(pendingReq.guiLuc)}.`;
    setStep(3); return;
  }
  $("#who-status").innerHTML = `<span class="chip line">Chưa gửi thông tin</span> Làm tiếp bước 2 ở bên dưới.`;
  // Lỡ tắt trang giữa chừng: điền lại những gì em đã gõ.
  if (regDraftFor !== mail) {
    regDraftFor = mail;
    const d = store.get("nhap-tk-" + mail, null) || donThu();
    if (Object.keys(d).length) { fillForm($("#f-reg"), d); applyRoleFields(); }
  }
  if (!$("#rg-ten").value && user.displayName) $("#rg-ten").value = user.displayName;
  setStep(2);
}

/* ---------- Khoá được cấp ----------
   Học viên đã duyệt được cấp một số khoá (hocvien/<gmail>.khoaHoc, quản lý chọn lúc duyệt hoặc sửa trong danh sách).
   Hồ sơ cũ chưa có khoaHoc thì suy ra từ lớp vẽ em đăng ký. Thẻ khoá ở trang chủ đổi thành "Vào học →". */
const KHOA_GOC = ["Hình hoạ cơ bản", "Hình hoạ người", "Hình hoạ tượng", "Màu & bố cục màu", "Mỹ thuật 2", "Ôn thi cấp tốc"];
const goc = k => String(k || "").split(" · ")[0].trim();
let khoaMuon = null; // khoá học viên vừa bấm "Vào học" khi giáo trình chưa tải xong
function khoaTuChuongTrinh(ct) {
  const s = String(ct || "");
  if (/khối h/i.test(s)) return ["Hình hoạ cơ bản", "Hình hoạ người", "Màu & bố cục màu"];
  if (/khối v/i.test(s)) return ["Hình hoạ cơ bản", "Hình hoạ tượng", "Mỹ thuật 2"];
  if (/cơ bản/i.test(s)) return ["Hình hoạ cơ bản"];
  return KHOA_GOC.slice(); // học online, cấp tốc, chưa rõ: mở hết, anh chị bớt sau
}
const khoaCuaHv = hv => {
  const k = hv && Array.isArray(hv.khoaHoc) ? hv.khoaHoc.filter(x => KHOA_GOC.includes(x)) : [];
  return k.length ? k : khoaTuChuongTrinh(hv && (hv.chuongTrinh || hv.lop));
};
function khoaDuocCap() {
  if (isTeacher) return KHOA_GOC.slice();
  return approved ? khoaCuaHv(myHv) : [];
}
const oChonKhoa = (id, chon) => `<div class="khoa-cap" data-kc="${esc(id)}">${KHOA_GOC.map(k =>
  `<label><input type="checkbox" value="${esc(k)}"${chon.includes(k) ? " checked" : ""}><span>${esc(k)}</span></label>`).join("")}</div>`;
const khoaDaChon = id => $$(`[data-kc="${CSS.escape(id)}"] input:checked`).map(i => i.value);
function capNhatTheKhoa() {
  const cap = khoaDuocCap(), daVao = !!user && !needVerify;
  $$("#lo-trinh-khoa-hoc .course").forEach(c => {
    const vao = cap.includes(goc((c.querySelector("h3") || {}).textContent));
    c.dataset.cta = vao ? "Vào học →" : approved ? "Nhắn anh chị để học thêm khoá này →" : daVao ? "Xem tình trạng duyệt tài khoản →" : "Đăng ký học thử →";
    c.classList.toggle("vao", vao);
  });
}
function moTheKhoa(c) {
  const ten = goc((c.querySelector("h3") || {}).textContent);
  if (khoaDuocCap().includes(ten)) {
    khoaMuon = ten; if (lessonId) dongBai(true); lessonId = null; gtLoc = "tat";
    if (location.hash !== "#giao-trinh") location.hash = "#giao-trinh";
    if (lessons.length) {
      renderLessons();
      if (!lessons.some(l => goc(l.khoa) === ten)) toast(`Khoá ${ten} chưa có bài trên giáo trình, anh chị sẽ cập nhật sớm.`);
      else { toast(`Đã chuyển sang môn ${ten}.`); setTimeout(() => $("#gt-wrap")?.scrollIntoView({ behavior: "smooth", block: "start" }), 60); }
    }
    return;
  }
  location.hash = approved ? "#lam-viec" : user && !needVerify ? "#tai-khoan" : "#dang-ky";
}

/* ---------- Bài học đầy đủ: hiển thị nội dung viết bằng markdown (tiêu đề, bảng, danh sách, trích dẫn) ---------- */
function mdHTML(md) {
  const inl = t => esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(^|[^*])\*([^*\s][^*]*?)\*(?!\*)/g, "$1<i>$2</i>").replace(/`([^`]+)`/g, "<code>$1</code>");
  const L = String(md || "").split("\n"), out = [];
  for (let i = 0; i < L.length;) {
    const l = L[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if ((m = l.match(/^(#{2,4})\s+(.*)/))) { const h = Math.min(m[1].length + 1, 5); out.push(`<h${h}>${inl(m[2])}</h${h}>`); i++; continue; }
    if (l.trim().startsWith("|")) {
      const rows = []; while (i < L.length && L[i].trim().startsWith("|")) rows.push(L[i++]);
      const cells = r => r.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map(c => c.trim().replace(/\\\|/g, "|"));
      const hasHead = rows[1] && /^\s*\|?\s*:?-{3}/.test(rows[1]);
      const head = hasHead ? `<thead><tr>${cells(rows[0]).map(c => `<th>${inl(c)}</th>`).join("")}</tr></thead>` : "";
      const body = (hasHead ? rows.slice(2) : rows).map(r => `<tr>${cells(r).map(c => `<td>${inl(c)}</td>`).join("")}</tr>`).join("");
      out.push(`<div class="bai-bang"><table>${head}<tbody>${body}</tbody></table></div>`); continue;
    }
    if (l.startsWith(">")) { const q = []; while (i < L.length && L[i].startsWith(">")) q.push(L[i++].replace(/^>\s?/, "")); out.push(`<blockquote>${q.map(inl).join("<br>")}</blockquote>`); continue; }
    if (/^\s*(?:[-*]|\d+\.)\s/.test(l)) {
      const so = /^\s*\d+\./.test(l), it = [];
      while (i < L.length && /^\s*(?:[-*]|\d+\.)\s/.test(L[i])) {
        const t = L[i++].replace(/^\s*(?:[-*]|\d+\.)\s/, ""), con = /^\s{2,}/.test(L[i - 1]);
        const ck = t.match(/^\[( |x)\]\s*(.*)/i);
        it.push(`<li${con || ck ? ` class="${[con && "con", ck && "ck"].filter(Boolean).join(" ")}"` : ""}>${ck ? `<span class="o${ck[1].trim() ? " x" : ""}"></span><span class="ck-text">${inl(ck[2])}</span>` : inl(t)}</li>`);
      }
      out.push(so ? `<ol>${it.join("")}</ol>` : `<ul>${it.join("")}</ul>`); continue;
    }
    const p = []; while (i < L.length && L[i].trim() && !/^(#{2,4}\s|\||>|\s*(?:[-*]|\d+\.)\s)/.test(L[i])) p.push(L[i++]);
    out.push(`<p>${p.map(inl).join("<br>")}</p>`);
  }
  return out.join("");
}
/* Bài học chi tiết chỉ nằm trong Firestore (giaotrinh), không đặt trong kho mã công khai. */
const MAU_ID = id => /^bai-/.test(id) || GT_LO_TRINH.some(x => x[0] === id);
async function ghiDaXoa(id) {
  if (!MAU_ID(id)) return;
  try {
    const meta = (await getDoc(doc(db, "giaotrinh", "_meta"))).data() || {};
    await setDoc(doc(db, "giaotrinh", "_meta"), { daxoa: [...new Set([...(meta.daxoa || []), id])] }, { merge: true });
  } catch (e) {}
}

/* ---------- Giáo trình ---------- */
function courses() { return [...new Set(lessons.map(l => l.khoa))]; }
// Kho ảnh mẫu: chỉ là link sang Drive, lưu ở "giaotrinh" với phan = "kho" nên chỉ người đã duyệt mới thấy.
function veKhoMau() {
  const o = $("#kho-mau"); if (!o) return;
  o.hidden = !khoMau.length && !isAdmin; $("#kho-them").hidden = !isAdmin;
  $("#kho-ds").innerHTML = khoMau.map(k => { const u = driveURL(k.link); return u ? `<li><a href="${esc(u)}" target="_blank" rel="noopener noreferrer"><span><b>${esc(k.ten)}</b>${k.moTa ? `<small>${esc(k.moTa)}</small>` : ""}</span><span aria-hidden="true">↗</span></a>${isAdmin ? `<button type="button" class="linkish" data-kho-xoa="${esc(k.id)}" aria-label="Xoá link ${esc(k.ten)}">Xoá</button>` : ""}</li>` : ""; }).join("");
  $$("#kho-ds [data-kho-xoa]").forEach(b => b.onclick = () => { if (!b.dataset.chac) { b.dataset.chac = "1"; b.textContent = "Bấm lại để xoá"; return; } deleteDoc(doc(db, "giaotrinh", b.dataset.khoXoa)).catch(() => toast("Chưa xoá được, thử lại sau.", "err")); });
}
function renderLessons() {
  napTuMay();
  const csAll = courses();
  $("#khoa-list").innerHTML = csAll.map(c => `<option value="${esc(c)}">`).join("");
  const selectedCourse = $("#bt-khoa").value || store.get(homeworkDraftKey(), {})?.["bt-khoa"];
  $("#bt-khoa").innerHTML = csAll.concat(["Chung"]).map(c => `<option>${esc(c)}</option>`).join("");
  if (csAll.concat(["Chung"]).includes(selectedCourse)) $("#bt-khoa").value = selectedCourse;
  // Học viên chỉ thấy các khoá được cấp (không khớp khoá nào thì vẫn hiện hết để em không bị trống trang).
  const cap = khoaDuocCap(), csGT = MON_HOC.map(m => m.khoa).concat(csAll.filter(c => !monCua(c)));
  let cs = isTeacher ? csGT : csGT.filter(c => cap.some(k => cungMon(k, c)));
  if (!cs.length) cs = csGT;
  if (khoaMuon && (csAll.length || monCua(khoaMuon))) { const k = cs.find(c => goc(c) === khoaMuon); if (k) course = k; khoaMuon = null; }
  const hien = lessons.filter(l => cs.includes(l.khoa));
  // Quản lý luôn thấy khung này: lần đầu để nạp, về sau để cập nhật bài có sẵn (bài tự thêm không bị đụng tới).
  $("#seed-box").hidden = !isAdmin;
  $("#seed-title").textContent = lessons.length ? "Cập nhật giáo trình có sẵn" : "Giáo trình đang trống";
  $("#btn-seed").textContent = lessons.length ? "Cập nhật giáo trình có sẵn" : "Nạp giáo trình có sẵn";
  if (window.__gtMoBuoi) { const k = cs.find(c => /hình ho[aạ]\s*cơ bản/i.test(goc(c))); if (k) course = k; window.__gtMoBuoi = false; }
  if (!cs.includes(course)) course = cs.find(c => cungMon(c, course || "")) || cs[0];
  // Bảng thuật ngữ Trung – Việt (assets/js/hinh-bai.js): tải riêng lần đầu mở giáo trình, xong thì vẽ lại
  if (!hinhBai && !hinhBaiDang) { hinhBaiDang = true; import("./hinh-bai.js?v=20261010bf").then(m => { hinhBai = m; renderLessons(); }).catch(() => { hinhBaiDang = false; }); }
  const tenMon = c => goc(c).replace("Màu & bố cục màu", "Màu & Bố cục màu");
  $("#course-tabs").innerHTML = cs.map(c => { const m = monCua(c), ds = lessons.filter(l => cungMon(l.khoa, c) && !laLoTrinh(l)), xong = ds.filter(l => myProgress.bai[l.id]).length;
    const nho = m ? (buoiMod ? `${buoiMod.soBuoi(m.ma, true)} buổi` : "") : isTeacher ? ds.length + " bài" : `${xong}/${ds.length} bài`;
    return `<button type="button" class="gt-mon-nut" data-c="${esc(c)}" aria-pressed="${c === course}"><b>${esc(tenMon(c))}</b><small class="num">${nho}</small></button>`; }).join("");
  $("#course-tabs").hidden = cs.length <= 1;
  $$("#course-tabs button").forEach(b => b.onclick = () => { if (course === b.dataset.c && !lessonId) return;
    const y0 = b.getBoundingClientRect().top; course = b.dataset.c; dongBai(true); gtLoc = "tat"; renderLessons();
    // Giữ nút môn đứng yên trên màn hình, trang không nhảy khi đổi môn
    const nut = $(`#course-tabs [data-c="${CSS.escape(course)}"]`); if (nut) { const d = nut.getBoundingClientRect().top - y0; if (Math.abs(d) > 2) scrollBy({ top: d, behavior: "instant" }); nut.focus({ preventScroll: true }); } });
  const list = lessons.filter(l => cungMon(l.khoa, course));
  const baiSo = list.filter(l => !laLoTrinh(l));                       // bài đánh số (thẻ Lộ trình đứng riêng ở đầu)
  const trangThai = l => myProgress.bai[l.id] ? "xong" : (myProgress.xem || {})[l.id] ? "dang" : "chua";
  // Học theo thứ tự: bài trước hoàn thành mới mở bài sau (giáo viên, quản lý xem được hết)
  const moKhoa = l => { if (isTeacher) return true; const k = baiSo.indexOf(l); return k <= 0 || !!myProgress.bai[l.id] || !!myProgress.bai[baiSo[k - 1].id]; };
  gtMoKhoa = l => !baiSo.includes(l) || moKhoa(l);
  // ---- Thẻ tiến độ: số liệu thật từ dữ liệu tiến độ (bấm "Đã hoàn thành" mới tính xong; mở bài chỉ là "đang học")
  const xong = baiSo.filter(l => trangThai(l) === "xong").length, dang = baiSo.filter(l => trangThai(l) === "dang").length;
  const pt = baiSo.length ? Math.round(xong / baiSo.length * 100) : 0, tiep = baiSo.find(l => trangThai(l) !== "xong");
  if (isTeacher) {
    const hv = roster.filter(x => x.vaiTro !== "giaovien"), tb = hv.length && baiSo.length ? Math.round(hv.reduce((a, x) => a + baiSo.filter(l => progressAll[x.id]?.bai?.[l.id]).length, 0) / (hv.length * baiSo.length) * 100) : 0;
    $("#gt-td").innerHTML = `<p class="eyebrow">${esc(tenMon(course))}</p><div class="gt-td-so"><b class="num">${baiSo.length}</b><span>bài trong môn</span></div>
      <p>Lớp <b class="num">${hv.length}</b> học viên · trung bình hoàn thành <b class="num">${tb}%</b></p><div class="gt-bar" role="progressbar" aria-valuenow="${tb}" aria-valuemin="0" aria-valuemax="100"><i style="width:${tb}%"></i></div>
      <p class="muted">Mỗi thẻ bài ghi số học viên đã hoàn thành.</p>`;
  } else {
    $("#gt-td").innerHTML = `<p class="eyebrow">Tiến độ · ${esc(tenMon(course))}</p>
      <div class="gt-td-so"><b class="num">${xong}/${baiSo.length}</b><span>bài đã hoàn thành</span><b class="num gt-pt">${pt}%</b></div>
      <div class="gt-bar" role="progressbar" aria-valuenow="${pt}" aria-valuemin="0" aria-valuemax="100" aria-label="Tiến độ môn"><i style="width:${pt}%"></i></div>
      <ul class="gt-td-ds"><li><span class="gt-dot xong"></span>Hoàn thành <b class="num">${xong}</b></li><li><span class="gt-dot dang"></span>Đang học <b class="num">${dang}</b></li><li><span class="gt-dot chua"></span>Chưa học <b class="num">${baiSo.length - xong - dang}</b></li></ul>
      ${tiep ? `<button type="button" class="btn primary gt-tiep" data-mo="${esc(tiep.id)}"><small>Bài tiếp theo</small><span>Bài ${pad2b(baiSo.indexOf(tiep) + 1)} · ${esc(tiep.ten.replace(/^(Bài|Chuyên đề)\s*[\d–-]+\s*[–-]\s*/i, ""))}</span><i aria-hidden="true">→</i></button>` : `<p class="gt-xong-het">🎉 Em đã hoàn thành cả môn này!</p>`}`;
  }
  // ---- Môn có lộ trình theo buổi: chỉ một chỗ, lý thuyết viết trong chuyên đề và buổi (data/buoi-mon.js).
  // Bài lý thuyết có sẵn (giao-trinh-mau.js) đã viết lại vào buổi nên không hiện nữa; bài quản lý tự thêm thì gắn vào chuyên đề theo tên.
  const monDang = monCua(course);
  $("#gt-che").hidden = true;
  $("#gt-buoi").hidden = !monDang;
  $("#gt-wrap").classList.toggle("che-buoi", !!monDang);
  if (monDang) {
    const coSan = new Set(GT_LO_TRINH.map(x => x[0]));
    gtBuoi = { ma: monDang.ma, quanLy: isAdmin, lt: baiSo.filter(l => !coSan.has(l.id)).map(l => ({ id: l.id, ten: l.ten })) };
    lessonId = null; $("#gt-loc").hidden = true; $("#gt-ds").innerHTML = ""; $("#lesson").hidden = true; $("#gt-wrap").classList.remove("dang-doc"); renderTheoBuoi(); return;
  }
  // ---- Bộ lọc trạng thái
  const LOC = isTeacher ? [] : [["tat", "Tất cả", baiSo.length], ["dang", "Đang học", dang], ["chua", "Chưa học", baiSo.length - xong - dang], ["xong", "Hoàn thành", xong]];
  $("#gt-loc").innerHTML = LOC.map(([k, t, n]) => `<button type="button" class="tab" data-loc="${k}" aria-selected="${gtLoc === k}">${t} <span class="num">${n}</span></button>`).join("");
  $("#gt-loc").hidden = !LOC.length;
  $$("#gt-loc button").forEach(b => b.onclick = () => { gtLoc = b.dataset.loc; renderLessons(); });
  // ---- Danh sách thẻ bài
  const loTrinh = list.filter(laLoTrinh);
  const hien2 = baiSo.filter(l => gtLoc === "tat" || trangThai(l) === gtLoc);
  const hvXong = l => roster.filter(x => x.vaiTro !== "giaovien" && progressAll[x.id]?.bai?.[l.id]).length;
  const TT = { xong: ["Hoàn thành", "✓"], dang: ["Đang học", "◐"], chua: ["Chưa học", "○"] };
  const the = l => { const k = baiSo.indexOf(l), tt = trangThai(l), khoa = !moKhoa(l);
    return `<button type="button" class="gt-the tt-${isTeacher ? "gv" : khoa ? "khoa" : tt}" data-mo="${esc(l.id)}"${khoa ? ` aria-disabled="true" data-truoc="${esc(baiSo[k - 1].ten)}"` : ""}>
      <span class="gt-anh">${anhBai(l)}</span>
      <span class="gt-noi"><small class="gt-so">Bài ${pad2b(k + 1)}</small><b class="gt-ten">${esc(l.ten)}</b><span class="gt-mota">${esc(moTaBai(l))}</span>
      <span class="gt-tt">${isTeacher ? `<span class="chip">${hvXong(l)}/${roster.filter(x => x.vaiTro !== "giaovien").length} học viên đã xong</span>` : `${khoa ? `<span class="gt-chip khoa"><i aria-hidden="true">🔒</i>Chưa mở khoá</span>` : `<span class="gt-chip ${tt}"><i aria-hidden="true">${TT[tt][1]}</i>${TT[tt][0]}</span>`}`}</span></span></button>`; };
  $("#gt-ds").innerHTML = (gtLoc === "tat" && loTrinh.length ? loTrinh.map(l => `<button type="button" class="gt-lt" data-mo="${esc(l.id)}"><span>🗺️</span><span><b>${esc(l.ten)}</b><small class="muted">Xem lộ trình cả khoá trước khi học</small></span><span aria-hidden="true">›</span></button>`).join("") : "")
    + (hien2.length ? `<div class="gt-luoi">${hien2.map(the).join("")}</div>` : `<p class="muted gt-trong">Không có bài nào ở mục này.</p>`);
  $$("#gt-ds [data-mo], #gt-td [data-mo]").forEach(b => b.onclick = () => b.dataset.truoc ? toast(`Hoàn thành bài “${b.dataset.truoc}” trước để mở bài này nhé.`) : moBai(b.dataset.mo));
  // ---- Trang chi tiết bài
  const dangMo = lessonId && list.find(l => l.id === lessonId && moKhoa(l));
  $("#gt-wrap").classList.toggle("dang-doc", !!dangMo);
  $("#lesson").hidden = !dangMo;
  if (!dangMo) return;
  const l = dangMo, k = baiSo.indexOf(l), tt = trangThai(l);
  const tnHTML = hinhBai && hinhBai.THUAT_NGU && hinhBai.THUAT_NGU_BAI.includes(l.id) ? `<details class="bai-tn"><summary><b>Bảng dịch thuật ngữ giải phẫu Trung – Việt</b> <small class="muted">· dùng khi đọc sách vẽ tiếng Trung</small></summary>
    <div class="bai-tn-cuon"><table><thead><tr><th>Chữ Trung</th><th>Tiếng Việt</th><th>Khi vẽ, nhìn ở đâu</th></tr></thead><tbody>${hinhBai.THUAT_NGU.map(x => `<tr class="tn-${x.nhom === "Xương" ? "x" : x.nhom === "Cơ" ? "c" : "k"}"><td lang="zh">${esc(x.trung)}</td><td><b>${esc(x.viet)}</b></td><td>${esc(x.ve)}</td></tr>`).join("")}</tbody></table></div></details>` : "";
  const coAnh = l.anh && /^(https:|data:image\/|assets\/)/.test(l.anh);
  const anhMH = coAnh ? `<img class="gtb-anh" src="${esc(l.anh)}" alt="${esc(l.ten)}" loading="lazy" decoding="async">` : isAdmin ? `<p class="muted">Bài này chưa có ảnh. Bấm <b>Sửa tên, mô tả, ảnh</b> ở cuối bài để tải lên.</p>` : "";
  const truoc = k > 0 ? baiSo[k - 1] : null, sau = k >= 0 && k < baiSo.length - 1 ? baiSo[k + 1] : null, sauKhoa = sau && !moKhoa(sau);
  const nutXong = isTeacher ? "" : `<button type="button" class="btn ${tt === "xong" ? "" : "primary"} gtb-xong" id="mark">${tt === "xong" ? "✓ Đã hoàn thành · bấm để bỏ" : "Đánh dấu đã hoàn thành bài này"}</button>`;
  $("#lesson").innerHTML = `<button type="button" class="gtb-ve" id="gtb-ve">‹ Tất cả bài · ${esc(tenMon(course))}</button>
    <header class="gtb-dau"><p class="eyebrow">${k >= 0 ? `Bài ${pad2b(k + 1)}/${baiSo.length}` : "Lộ trình"} · ${esc(tenMon(l.khoa))}</p><h2>${esc(l.ten)}</h2>
      ${isTeacher ? `<span class="chip">${hvXong(l)} học viên đã hoàn thành</span>` : `<span class="gt-chip ${tt}"><i aria-hidden="true">${TT[tt][1]}</i>${TT[tt][0]}</span>`}</header>
    ${noiDungBai(l, tnHTML, anhMH, nutXong ? `<p class="muted gtb-ghichu">Làm xong bài và tự kiểm theo các ý trên rồi mới bấm hoàn thành. Mở bài chỉ được tính là “Đang học”.</p>${nutXong}` : "")}
    <div class="gtb-chuyen${!truoc || !sau ? " gtb-chuyen-don" : ""}" role="navigation" aria-label="Chuyển bài">${truoc ? `<button type="button" data-mo="${esc(truoc.id)}"><small>‹ Bài trước</small><b>${esc(truoc.ten)}</b></button>` : "<span></span>"}${sau ? `<button type="button" data-mo="${esc(sau.id)}" class="sau${sauKhoa ? " khoa" : ""}"${sauKhoa ? ` data-truoc="${esc(l.ten)}"` : ""}><small>${sauKhoa ? "🔒 Hoàn thành bài này để mở" : "Bài tiếp theo ›"}</small><b>${esc(sau.ten)}</b></button>` : "<span></span>"}</div>
    ${isAdmin ? `<div class="gtb-ql"><b>Quản lý bài</b><button class="btn small" type="button" id="gtb-sua">Sửa tên, mô tả, ảnh</button><button class="btn small" type="button" id="gtb-len" ${k <= 0 ? "disabled" : ""}>↑ Lên</button><button class="btn small" type="button" id="gtb-xuong" ${k < 0 || k >= baiSo.length - 1 ? "disabled" : ""}>↓ Xuống</button><button class="btn small" type="button" id="del-l">Xoá bài này</button></div>` : ""}`;
  $("#gtb-ve").onclick = () => dongBai();
  $$("#lesson [data-mo]").forEach(b => b.onclick = () => b.dataset.truoc ? toast(`Hoàn thành bài “${b.dataset.truoc}” trước để mở bài tiếp theo nhé.`) : moBai(b.dataset.mo));
  if ($("#mark")) $("#mark").onclick = () => toggleProgress("bai", l.id).then(renderLessons);
  if (isAdmin) {
    confirmButton($("#del-l"), () => { ghiDaXoa(l.id); dongBai(true); return deleteDoc(doc(db, "giaotrinh", l.id)); });
    const doi = d => { const o = baiSo[k + d]; if (!o) return; const a = l.thutu, b = o.thutu; const bt = writeBatch(db);
      bt.set(doc(db, "giaotrinh", l.id), { thutu: b }, { merge: true }); bt.set(doc(db, "giaotrinh", o.id), { thutu: a === b ? b + d * 0.001 : a }, { merge: true });
      timed("Đổi thứ tự bài", bt.commit()).then(() => toast("Đã đổi thứ tự ✓"), () => toast("Chưa đổi được thứ tự. Thử lại.", "err")); };
    $("#gtb-len").onclick = () => doi(-1); $("#gtb-xuong").onclick = () => doi(1);
    $("#gtb-sua").onclick = () => suaBai(l);
  }
}
// Nội dung một bài lý thuyết (dùng ở thẻ bài và trong giáo trình theo buổi)
function noiDungBai(l, tnHTML = "", anhMH = "", cuoi = "") {
  // Sắp các đoạn có sẵn của bài vào đúng phần (không đổi chữ)
  const P = chiaPhanBai(l.noidung || "");
  const items = Array.isArray(l.buoc) ? l.buoc : [];
  if (items.length) (l.loai === "noi-dung" ? P.kienthuc : P.quytrinh).push(l.loai === "noi-dung" ? items.map(x => "- " + x).join("\n") : items.map((x, q) => `${q + 1}. ${x}`).join("\n"));
  const phan = (icon, ten, noi) => noi ? `<section class="gtb-phan"><h3><span aria-hidden="true">${icon}</span>${ten}</h3>${noi}</section>` : "";
  const md = a => a.length ? `<div class="bai-md">${a.map(mdHTML).join("")}</div>` : "";
  return `${phan("🎯", "Mục tiêu cần đạt", md(P.muctieu))}${phan("📘", "Kiến thức cần nắm", md(P.kienthuc) + tnHTML)}${phan("🖼️", "Hình ảnh minh hoạ", anhMH)}${phan("🪜", "Quy trình thực hiện", md(P.quytrinh))}${phan("⚠️", "Lỗi thường gặp & cách sửa", md(P.loi))}${phan("✅", "Yêu cầu hoàn thành", md(P.yeucau) + (l.ghichu ? `<p class="gc"><b>Anh chị dặn:</b> ${esc(l.ghichu)}</p>` : "") + cuoi)}`;
}
const nhoMon = new Map();   // vài tên môn mà so hàng nghìn lần mỗi lượt vẽ: chuẩn hoá một lần rồi nhớ
const chuanMon = k => { let v = nhoMon.get(k); if (v === undefined) nhoMon.set(k, v = goc(k).normalize("NFC").toLowerCase().replace(/họa/g, "hoạ").replace(/\s+/g, " ")); return v; };
const cungMon = (a, b) => chuanMon(a) === chuanMon(b);
const monCua = c => MON_HOC.find(m => cungMon(m.khoa, c));
let gtBuoi = null, buoiMod = buoiSan, noiDungCua = "";
/* Nội dung giáo trình theo buổi: lưu dạng chuỗi JSON trong giaotrinh/_lotrinh (luật sẵn có: đã duyệt mới đọc, quản lý mới ghi).
   Không có trường thutu nên không lẫn vào danh sách bài lý thuyết. */
// Lần sau mở thì lấy bản lưu trên máy hiện ngay, máy chủ trả về bản khác mới vẽ lại. Khoá nằm trong nhóm lvkv-dulieu- nên đăng xuất là xoá.
let mayCua = "", mayJson = "";
const khoaLoTrinh = m => DATA_KEY + "lotrinh-" + m;
function napTuMay() {
  if (!buoiMod) return;
  if (mayCua && mayCua !== mail) { buoiMod.napDayDu(null); mayCua = mayJson = ""; }
  if (!mail || mayCua === mail || (!approved && !isTeacher)) return;
  mayCua = mail;
  try { const j = localStorage.getItem(khoaLoTrinh(mail)); if (j && buoiMod.napDayDu(JSON.parse(j))) mayJson = j; } catch (e) {}
}
async function taiNoiDungBuoi(lai) {
  napTuMay();
  if (!buoiMod || !db || !mail || (!approved && !isTeacher) || (noiDungCua === mail && !lai)) return;
  const chu = mail; noiDungCua = mail;
  try {
    const d = (await getDoc(doc(db, "giaotrinh", "_lotrinh"))).data();
    if (mail !== chu) return;
    const j = (d && d.json) || ""; if (j && j === mayJson) return;   // giống bản trên máy: khỏi dựng lại trang
    buoiMod.napDayDu(j ? JSON.parse(j) : null); mayJson = j;
    try { if (j) localStorage.setItem(khoaLoTrinh(chu), j); else localStorage.removeItem(khoaLoTrinh(chu)); } catch (e) { try { localStorage.removeItem(khoaLoTrinh(chu)); } catch (e2) {} }
    renderLessons();
  } catch (e) { if (mail === chu) setTimeout(() => { if (noiDungCua === chu) noiDungCua = ""; }, 15000); }
}
async function napNoiDungBuoi(tep) {
  const st = $("#nd-buoi-st"); st.textContent = "Đang kiểm tra tệp…";
  try {
    const chuoi = await tep.text(); let d = null; try { d = JSON.parse(chuoi); } catch (e) {}
    buoiMod = buoiMod || await import("./theo-buoi.js?v=20261226g");
    if (!buoiMod.hopLe(d)) { st.textContent = "Tệp này không phải tệp nội dung giáo trình. Chọn lại đúng tệp."; return; }
    if (chuoi.length > 600000) { st.textContent = "Tệp quá lớn, chưa nạp được."; return; }
    await timed("Nạp nội dung theo buổi", setDoc(doc(db, "giaotrinh", "_lotrinh"), { json: chuoi, luc: Date.now(), nguoi: mail }));
    st.textContent = "Đã nạp xong. Học viên mở lại trang là thấy."; await taiNoiDungBuoi(true);
  } catch (e) { st.textContent = "Chưa nạp được. Kiểm tra mạng rồi thử lại."; }
}
const laLoTrinh = l => /^lộ trình/i.test(String(l.ten || ""));
let gtLoc = "tat", gtTha = null, gtMoKhoa = () => true;
// Mở một bài: ghi "đang học" (chưa phải hoàn thành), có nút Quay lại để về danh sách
function moBai(id) {
  const lb = lessons.find(x => x.id === id); if (lb && !gtMoKhoa(lb)) { toast("Hoàn thành bài trước để mở bài này nhé."); return; }
  const moi = !lessonId; lessonId = id;
  if (!isTeacher && approved && !myProgress.bai[id] && !(myProgress.xem || {})[id]) {
    const v = Date.now(); myProgress.xem = { ...(myProgress.xem || {}), [id]: v }; saveData(); try { luuTienDo({ xem: { [id]: v } }).catch(() => {}); } catch (e) {}
  }
  if (moi && !gtTha) gtTha = voiQuayLai(() => { gtTha = null; lessonId = null; renderLessons(); });
  renderLessons();
  requestAnimationFrame(() => { const el = $("#lesson"); if (el && !el.hidden) el.scrollIntoView({ block: "start", behavior: "smooth" }); });
}
function dongBai(khongVe) {
  lessonId = null; if (gtTha) { const f = gtTha; gtTha = null; f(); }
  if (!khongVe) { renderLessons(); requestAnimationFrame(() => $("#gt-wrap")?.scrollIntoView({ block: "start" })); }
}
const pad2b = n => String(n).padStart(2, "0");
// Ảnh của thẻ: chỉ ảnh quản lý tải lên (nút Sửa), chưa có thì để ô trống
function anhBai(l) {
  return l.anh && /^(https:|data:image\/|assets\/)/.test(l.anh) ? `<img src="${esc(l.anh)}" alt="${esc(l.ten)}" loading="lazy" decoding="async">` : `<span class="gt-ph" aria-hidden="true">🖼️</span>`;
}
// Mô tả ngắn: câu đầu tiên của bài (bỏ bảng, tiêu đề, định dạng)
function moTaBai(l) {
  if (l.moTa) return l.moTa;
  const t = String(l.noidung || "").split("\n").filter(x => x.trim() && !/^(#|\||>|-{3})/.test(x.trim())).map(x => x.replace(/\*\*|\*|`/g, "").replace(/^\s*(?:[-*]|\d+\.)\s+/, "").trim())[0]
    || (Array.isArray(l.buoc) ? l.buoc.slice(0, 3).join(" · ") : "");
  return t.length > 120 ? t.slice(0, 118).replace(/\s+\S*$/, "") + "…" : t;
}
// Chia nội dung bài thành các phần theo nhãn có sẵn trong bài (Em sẽ làm được, Lỗi hay gặp, Tự kiểm tra…)
function chiaPhanBai(md) {
  const P = { muctieu: [], kienthuc: [], quytrinh: [], loi: [], yeucau: [] };
  const loaiNhan = t => /em sẽ làm được|mục tiêu|đọc nhanh/i.test(t) ? "muctieu" : /lỗi/i.test(t) ? "loi" : /tự kiểm|đạt khi|qua cổng|bài về nhà|tự hỏi|yêu cầu/i.test(t) ? "yeucau" : null;
  const loaiDe = t => /lỗi/i.test(t) ? "loi" : /quy trình|các bước|\d+ bước/i.test(t) ? "quytrinh" : /phiếu tự kiểm|tiến độ của em|các cổng/i.test(t) ? "yeucau" : null;
  const phan = []; let cur = { de: null, dong: [] };
  String(md).split("\n").forEach(d => { if (/^#{2,5}\s/.test(d)) { phan.push(cur); cur = { de: d, dong: [] }; } else cur.dong.push(d); });
  phan.push(cur);
  phan.forEach(({ de, dong }) => {
    const ld = de && loaiDe(de.replace(/^#+\s*/, ""));
    if (ld) { P[ld].push([de, ...dong].join("\n")); return; }
    const khoi = dong.join("\n").split(/\n\s*\n/).filter(x => x.trim()); const giu = [];
    for (let q = 0; q < khoi.length; q++) {
      let b = khoi[q]; const m = b.trim().match(/^\*\*([^*]+?)\*\*/), ln = m && loaiNhan(m[1]);
      if (ln) { if (/^\*\*[^*]+\*\*\s*$/.test(b.trim()) && khoi[q + 1]) b += "\n\n" + khoi[++q]; P[ln].push(b); } else giu.push(b);
    }
    if (giu.length || de) P.kienthuc.push([de, ...giu].filter(Boolean).join("\n\n"));
  });
  P.kienthuc = P.kienthuc.filter(x => x.replace(/^#+.*$/m, "").trim() || x.split("\n").length > 1);
  return P;
}
function suaBai(l) {
  let anh = l.anh || "";
  const h = moHop(`<h3>Sửa bài</h3><label>Tên bài<input id="sb-ten" maxlength="120" value="${esc(l.ten)}"></label>
    <label>Mô tả ngắn trên thẻ (để trống = lấy câu đầu của bài)<input id="sb-mt" maxlength="160" value="${esc(l.moTa || "")}"></label>
    <label class="btn small">🖼️ Chọn ảnh minh hoạ (bài vẽ thật)<input type="file" id="sb-anh" accept="image/*" hidden></label>
    <label>Hoặc dán link ảnh (https://…)<input id="sb-link" value="${esc(/^https:/.test(anh) ? anh : "")}"></label>
    <div class="tt-xem" id="sb-xem"></div>
    <div class="hop-nut"><button class="btn" type="button" data-dong>Huỷ</button><button class="btn primary" type="button" id="sb-luu">Lưu</button></div>`, "Sửa bài");
  const xem = () => { $("#sb-xem").innerHTML = anh ? `<figure><img src="${esc(anh)}" alt="Ảnh minh hoạ"><button type="button" class="btn small" id="sb-bo">Bỏ ảnh</button></figure>` : ""; if ($("#sb-bo")) $("#sb-bo").onclick = () => { anh = ""; $("#sb-link").value = ""; xem(); }; };
  xem();
  $("#sb-anh").onchange = async e => { try { anh = await nenAnh(e.target.files[0], 900, 300000); xem(); } catch (er) { toast(er.message || "Ảnh lỗi", "err"); } };
  $("#sb-link").oninput = e => { const v = e.target.value.trim(); if (!v || /^https:\/\/\S+$/.test(v)) { anh = v; xem(); } };
  $("#sb-luu").onclick = e => {
    const ten = $("#sb-ten").value.trim(); if (!ten) return toast("Tên bài không được trống.", "err");
    e.target.disabled = true;
    timed("Sửa bài", setDoc(doc(db, "giaotrinh", l.id), { ten, moTa: $("#sb-mt").value.trim(), anh }, { merge: true }))
      .then(() => { toast("Đã lưu bài ✓"); h.dong(); }, () => { e.target.disabled = false; toast("Chưa lưu được. Kiểm tra mạng rồi thử lại.", "err"); });
  };
}

/* ---------- Bài tập ---------- */
function driveBaiLink(p, hid) {
  const url = driveURL(p?.driveBai?.[hid]);
  const seen = new Set([url]);
  const history = Object.entries(p?.driveHistory?.[hid] || {}).sort(([a], [b]) => Number(b) - Number(a)).filter(([, v]) => { const link = driveURL(v); if (!link || seen.has(link)) return false; seen.add(link); return true; });
  return (url ? `<a class="btn small" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Xem bài trên Drive ↗</a>` : "") + (history.length ? `<details><summary class="muted">Bản trước (${history.length})</summary>${history.map(([t, v]) => `<a class="btn small" href="${esc(driveURL(v))}" target="_blank" rel="noopener noreferrer">${Number(t) > 0 ? esc(new Date(Number(t)).toLocaleString("vi-VN", {timeZone:"Asia/Ho_Chi_Minh"})) : "Bản cũ"} ↗</a>`).join(" ")}</details>` : "");
}
function renderDriveBaiTap() {
  const box = $("#drive-bai-tap"); if (!box) return;
  if (nopDrive()) {   // nộp thẳng vào Drive: học viên không cần khung này, giáo viên chỉ cần nút mở thư mục
    box.hidden = !isTeacher; const u = driveURL(NOP_DRIVE_THU_MUC, true);
    box.innerHTML = isTeacher ? `<b>Ảnh bài nộp trên Drive</b><p>Học viên gửi ảnh ngay trên web. Trên Drive mỗi bạn một thư mục theo tên, trong đó chia Hình hoạ, Màu, Mỹ thuật 2. Tên thư mục ghi ngày nộp gần nhất. Duyệt bài ở mục Kiểm tra bài bên dưới.</p><div class="acts">${u ? `<a class="btn small" href="${esc(u)}" target="_blank" rel="noopener noreferrer">Mở thư mục bài nộp ↗</a>` : ""}${isAdmin ? '<button type="button" class="btn small" id="drive-tao">Tạo thư mục cho tất cả học viên</button>' : ""}</div><p class="muted" id="drive-tao-st" role="status"></p>` : "";
    const nut = $("#drive-tao");
    if (nut) nut.onclick = async () => {
      nut.disabled = true; const st = $("#drive-tao-st"); st.textContent = "Đang tạo thư mục, chờ khoảng 1 phút…";
      try { const r = await (await fetch(nopDriveUrl, { method: "POST", body: JSON.stringify({ viec: "tao-thu-muc", token: await user.getIdToken() }) })).json();
        st.textContent = r.ok ? `Đã có thư mục cho ${r.soHocVien} học viên. Bạn mới vào lớp sẽ tự có thư mục khi nộp bài đầu tiên.` : (r.loi || "Chưa tạo được, thử lại sau.");
      } catch (e) { st.textContent = "Chưa tạo được. Kiểm tra mạng rồi bấm lại."; } finally { nut.disabled = false; }
    };
    return;
  }
  box.hidden = !isTeacher && !la2K9(myHv);
  if (box.hidden) { box.innerHTML = ""; return; }
  const folder = driveURL(myHv?.driveBaiTap, true);
  box.innerHTML = isTeacher
    ? `<b>Nộp bài Drive · 2K9</b><p>Học viên tải bài vào thư mục cá nhân rồi gửi link theo từng đề. Trạng thái nộp bài và nhận xét được lưu trên web.</p><div class="acts"><a class="btn small" href="${DRIVE_BAI_TAP}" target="_blank" rel="noopener noreferrer">Mở Drive lớp ↗</a>${isAdmin ? '<button class="btn small" id="drive-gan">Gắn thư mục học viên 2K9</button>' : ""}</div>`
    : `<b>Thư mục bài của em · 2K9</b><p>${folder ? 'Tải ảnh vào đúng thư mục, đặt tên: Ngày_HọTên_TênĐề. Sau đó chọn “Nộp bài từ Drive” ở đề tương ứng.' : 'Anh chị đang gắn thư mục cá nhân. Em vẫn có thể gửi link bài từ Drive ở từng đề.'}</p>${folder ? `<a class="btn small" href="${esc(folder)}" target="_blank" rel="noopener noreferrer">Mở thư mục của em ↗</a>` : ""}`;
  if ($("#drive-gan")) $("#drive-gan").onclick = ganThuMucDrive;
}
function ganThuMucDrive() {
  if (!isAdmin) return;
  const ds = roster.filter(r => la2K9(r) && !teachers.some(t => t.id === r.id)).sort(soSanhTenHocVien);
  const h = moHop(`<h3>Thư mục Drive · 2K9</h3><p>Chọn đúng hồ sơ trên web, rồi dán link thư mục cá nhân trong Drive lớp. Không thay đổi quyền chia sẻ.</p><label>Học viên<select id="drive-hv"><option value="">Chọn học viên</option>${ds.map(r => `<option value="${esc(r.id)}">${esc(r.ten)} · ${esc(r.coso || "Chưa có cơ sở")} · ${esc(r.id)}</option>`).join("")}</select></label><label>Link thư mục cá nhân<input id="drive-folder" type="url" placeholder="https://drive.google.com/drive/folders/…"></label><p class="status" id="drive-status" role="status"></p><button class="btn primary" id="drive-save">Lưu liên kết</button>`, "Gắn thư mục Drive");
  $("#drive-hv").onchange = e => { $("#drive-folder").value = driveURL(ds.find(r => r.id === e.target.value)?.driveBaiTap, true); };
  $("#drive-save").onclick = async e => {
    const r = ds.find(r => r.id === $("#drive-hv").value), url = driveURL($("#drive-folder").value, true);
    const st = $("#drive-status");
    if (!r || !url) { st.textContent = "Chọn học viên và dán đúng link thư mục Google Drive."; return; }
    e.target.disabled = true;
    try { await timed("Gắn thư mục Drive", setDoc(doc(db, "hocvien", r.id), { driveBaiTap: url }, { merge: true })); r.driveBaiTap = url; h.dong(); renderDriveBaiTap(); toast("Đã gắn thư mục ✓"); }
    catch { st.textContent = "Chưa lưu được. Kiểm tra mạng và thử lại."; e.target.disabled = false; }
  };
}
function nopBaiDrive(hid) {
  if (isTeacher || !la2K9(myHv) || !homework.some(h => h.id === hid && giaoCho(h, { ...myHv, id: mail }))) return;
  const folder = driveURL(myHv.driveBaiTap, true);
  const h = moHop(`<h3>Nộp bài từ Drive</h3><p>Tải bài lên Drive trước, sau đó dán link ảnh hoặc thư mục riêng của bài này. Giáo viên cần có quyền xem link. Khi sửa bài, tải lên file mới để giữ bản trước; KPI vẫn tính một bài.</p>${folder ? `<a class="btn small" href="${esc(folder)}" target="_blank" rel="noopener noreferrer">Mở thư mục của em ↗</a>` : ""}<label>Link bài trên Drive<input type="url" id="drive-nop-url" value="${esc(driveURL(myProgress.driveBai?.[hid]))}" placeholder="https://drive.google.com/…"></label><p class="status" id="drive-nop-st" role="status"></p><button class="btn primary" id="drive-nop-save">Gửi bài</button>`, "Nộp bài từ Drive");
  $("#drive-nop-save").onclick = async e => {
    const url = driveURL($("#drive-nop-url").value), st = $("#drive-nop-st");
    if (!url) { st.textContent = "Dán link ảnh hoặc thư mục Google Drive hợp lệ."; return; }
    const owner = mail, uid = user?.uid, luc = Date.now(); e.target.disabled = true;
    try {
      const previous = driveURL(myProgress.driveBai?.[hid]);
      const versions = { [luc]: url };
      if (previous && previous !== url) versions[nopLuc(myProgress.baitap?.[hid]) || 0] = previous;
      await timed("Nộp bài Drive", luuTienDo({ driveBai: { [hid]: url }, driveHistory: { [hid]: versions }, baitap: { [hid]: luc } }));
      if (mail !== owner || user?.uid !== uid) return;
      myProgress.driveBai = { ...myProgress.driveBai, [hid]: url }; myProgress.driveHistory = { ...myProgress.driveHistory, [hid]: { ...myProgress.driveHistory?.[hid], ...versions } }; myProgress.baitap[hid] = luc;
      saveData(); h.dong(); renderHomework(); toast("Đã gửi link bài ✓");
    } catch { st.textContent = "Chưa gửi được. Link chưa được ghi nhận; hãy thử lại."; e.target.disabled = false; }
  };
}
/* ---------- Nộp ảnh thẳng vào Drive của lớp ---------- */
let nopDriveUrl = NOP_DRIVE_URL;                    // biến riêng để kiểm thử được
const nopDrive = () => /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(nopDriveUrl);
const dangNopDrive = new Set(), choGhiDrive = {};   // choGhiDrive: ảnh đã lên Drive nhưng chưa ghi nhận được trên web
const baiBuoi = {};                                 // tên bài và môn của bài nộp theo buổi (mã "buoi-<id>-lop|nha"), để đặt tên ảnh trên Drive
const maLanNop = {};                                // mã của lần nộp: gửi lại cùng mã thì Drive không lưu trùng ảnh
const anhCho = {}, buocNop = {};                    // ảnh đã thu nhỏ đang chờ gửi (gửi hỏng thì bấm gửi lại, khỏi chọn lại) và bước đang làm
function nutNopDrive(h) {
  const id = esc(h.id), dang = dangNopDrive.has(h.id), da = myProgress.baitap[h.id], sua = canLamLai(myFeedback[h.id], da), cho = anhCho[h.id];
  if (choGhiDrive[h.id]) return `<button class="btn small primary" type="button" data-nd-ghi="${id}" ${dang ? "disabled" : ""}>${dang ? "Đang ghi nhận…" : "Ảnh đã gửi · bấm để ghi nhận"}</button>`;
  const xem = cho ? `<span class="nd-xem">${cho.map((u, i) => `<img src="${esc(anhNhe(u))}" alt="Ảnh bài ${i + 1}">`).join("")}</span>` : "", lai = cho && !dang;
  return `${xem}${lai ? `<button class="btn small primary" type="button" data-nd-lai="${id}">Gửi lại ${cho.length} ảnh</button>` : ""}<label class="btn small ${da && !sua || lai ? "" : "primary"} bt-anh-chon${dang ? " dang-nop" : ""}"><span role="status">${dang ? esc(buocNop[h.id] || "Đang gửi ảnh…") : lai ? "Chọn ảnh khác" : sua ? "📷 Nộp lại bằng ảnh mới" : da ? "📷 Gửi thêm ảnh" : "📷 Nộp ảnh bài"}</span><input type="file" accept="image/*" multiple data-nd="${id}" ${dang ? "disabled" : ""} hidden></label>${da ? `<span class="chip ok">Đã nộp ✓</span><span class="muted">+${XP.baiTap} XP</span>` : lai || dang ? "" : `<span class="muted">Chọn tối đa 3 ảnh, web tự gửi. Nộp bài +${XP.baiTap} XP</span>`}`;
}
// Báo điểm ngay khi nộp để em thấy nộp bài là được cộng
function baoNop(lanDau) {
  const t = tinhRank(myDiemdanh, myProgress, myFeedback, (myHv && myHv.ten) || (user && user.displayName) || "");
  toast(lanDau ? `Đã nộp bài ✓ +${XP.baiTap} XP${t.next ? `, còn ${t.next.xp - t.xp} XP lên hạng ${t.next.ma}` : ""}` : "Đã nộp bài ✓");
}
async function ghiNopDrive(hid, url) {
  const luc = Date.now(), chu = mail, lanDau = !myProgress.baitap[hid];
  const bt = /^buoi-(.+)-(lop|nha)$/.exec(hid), xong = bt && myProgress.baitap[`buoi-${bt[1]}-${bt[2] === "lop" ? "nha" : "lop"}`];   // nộp đủ bài lớp và bài nhà thì buổi đó xong
  await timed("Ghi nhận bài nộp", luuTienDo({ driveBai: { [hid]: url }, baitap: { [hid]: luc }, ...(xong ? { buoi: { [bt[1]]: luc } } : {}) }));
  if (mail !== chu) return;
  delete choGhiDrive[hid]; myProgress.driveBai = { ...myProgress.driveBai, [hid]: url }; myProgress.baitap[hid] = luc; if (xong) myProgress.buoi = { ...myProgress.buoi, [bt[1]]: luc }; saveData(); if (bt) renderTheoBuoi();
  baoNop(lanDau);
}
/* ---------- Nộp nhanh: chụp → chọn bài → gửi, mở được từ Tổng quan, thanh nhắc và biểu tượng app ---------- */
// Thứ tự nên làm của học viên: bài phải vẽ lại → bài còn hạn (gần trước) → bài quá hạn (mới trước)
const thuTuLam = (a, b) => { const hom = todayVN(), nhom = h => canLamLai(myFeedback[h.id], myProgress.baitap[h.id]) ? 0 : !h.han || h.han >= hom ? 1 : 2, na = nhom(a), nb = nhom(b), ha = String(a.han || "9999"), hb = String(b.han || "9999"); return na - nb || (na === 2 ? hb.localeCompare(ha) : ha.localeCompare(hb)); };
const baiCanNop = () => { const hom = todayVN(); return homework.filter(h => canLamLai(myFeedback[h.id], myProgress.baitap[h.id]) || (!myProgress.baitap[h.id] && (!h.han || h.han >= hom)))
  .sort((a, b) => String(a.han || "9999").localeCompare(String(b.han || "9999"))); };
function moNopNhanh(hid = "") {
  if (!user || isTeacher || !approved) { location.hash = "#tai-khoan"; return; }
  if (!nopDrive()) { location.hash = "#bai-tap"; return; }
  const can = baiCanNop(), tre = homework.filter(h => !can.includes(h) && !myProgress.baitap[h.id]).reverse(), da = homework.filter(h => !can.includes(h) && myProgress.baitap[h.id]);
  if (!homework.length) return toast("Anh chị chưa giao bài nào cho em.");
  const o = (ds, nhan) => ds.length ? `<optgroup label="${nhan}">${ds.map(h => `<option value="${esc(h.id)}"${h.id === hid ? " selected" : ""}>${esc(h.ten)}${h.han ? ` · hạn ${h.han.split("-").reverse().slice(0, 2).map(Number).join("/")}` : ""}</option>`).join("")}</optgroup>` : "";
  let anh = [], gui = false, moi = false; const urls = [];   // moi: vừa chọn ảnh, chưa gửi lần nào
  const h = moHop(`<form class="nn" id="f-nn"><h3>Nộp bài</h3>
    <label>Bài nào<select id="nn-bai">${o(can, "Cần nộp")}${o(tre, "Quá hạn, vẫn nộp được")}${o(da, "Đã nộp, gửi thêm ảnh")}</select></label>
    <label class="nn-chup" for="nn-anh"><b>📷 Chụp hoặc chọn ảnh</b><span class="muted">Tối đa 3 ảnh. Chụp thẳng, đủ sáng, thấy hết tờ giấy.</span></label><input type="file" id="nn-anh" accept="image/*" multiple class="nn-an">
    <div class="nn-xem" id="nn-xem"></div>
    <button class="btn primary big" type="submit" id="nn-gui" disabled>Gửi bài</button><p class="status" id="nn-st" role="status"></p></form>`, "Nộp bài");
  const st = $("#nn-st"), nut = $("#nn-gui"), bai = $("#nn-bai");
  h.khiDong = () => urls.forEach(u => URL.revokeObjectURL(u)); h.chanDong = () => gui ? "Ảnh đang gửi." : "";
  $("#nn-anh").onchange = e => { const f = [...e.target.files]; if (!f.length) return; st.textContent = f.length > 3 ? "Mỗi lần gửi tối đa 3 ảnh, web lấy 3 ảnh đầu." : ""; anh = f.slice(0, 3); moi = true;
    $("#nn-xem").innerHTML = anh.map((x, i) => { const u = URL.createObjectURL(x); urls.push(u); return `<img src="${u}" alt="Ảnh ${i + 1}">`; }).join(""); nut.disabled = false; $(".nn-chup b").textContent = "📷 Đổi ảnh khác"; };
  $("#f-nn").onsubmit = async e => {
    e.preventDefault(); if (gui || !anh.length) return; const id = bai.value, truoc = nopLuc(myProgress.baitap[id]);
    if (dangNopDrive.has(id)) { st.textContent = "Bài này đang gửi dở, chờ một chút nhé."; return; }
    gui = true; nut.disabled = bai.disabled = $("#nn-anh").disabled = true; const hen = setInterval(() => { if (st.isConnected && buocNop[id]) st.textContent = buocNop[id]; }, 250);
    const lai = !moi; moi = false;
    try { if (lai && choGhiDrive[id]) await ghiNopDrive(id, choGhiDrive[id]); else await nopAnhDrive(id, lai && anhCho[id] ? null : anh); } catch (x) {} finally { clearInterval(hen); gui = false; }
    if (nopLuc(myProgress.baitap[id]) > truoc) { if (h.el.isConnected) h.dong(); renderTiles(); return; }
    if (!st.isConnected) return; nut.disabled = $("#nn-anh").disabled = false; nut.textContent = "Gửi lại"; st.textContent = choGhiDrive[id] ? "Ảnh đã lên Drive nhưng chưa ghi nhận được. Bấm Gửi lại, không cần chụp lại." : "Chưa gửi được. Ảnh vẫn giữ ở đây, có mạng thì bấm Gửi lại.";
  };
}
/* ---------- Chữa bài trên ảnh + album tiến bộ (chỉ tải mã khi bấm) ---------- */
let chuaBaiM = null;
const layChuaBai = async () => chuaBaiM ||= (await import("./chua-bai.js?v=20261222b")).taoChuaBai({ esc, toast, moHop, tieuChi: TIEU_CHI,
  goi: async o => { const cat = new AbortController(), hen = setTimeout(() => cat.abort(), 60000); try { return await (await fetch(nopDriveUrl, { method: "POST", body: JSON.stringify({ ...o, token: await user.getIdToken() }), signal: cat.signal })).json(); } finally { clearTimeout(hen); } },
  luu: (hid, uid, d) => luuDuyetBai(hid, uid, d) });
const luuDuyetBai = (hid, uid, d) => timed("Duyệt bài", setDoc(doc(db, "nhanxet", uid), { [hid]: { ...d, hanLamLai: d.trangThai === "dat" ? "" : new Date(Date.now() + 3 * 864e5 + 7 * 36e5).toISOString().slice(0, 10), nguoiCham: tenToi(), luc: Date.now() } }, { merge: true }));
const nutChua = (uid, hid) => nopDrive() && driveURL(progressAll[uid]?.driveBai?.[hid]) ? `<button type="button" class="btn small" data-chua="${esc(hid)}|${esc(uid)}">🖍 Chữa trên ảnh</button>` : "";
const coVe = fb => Object.values((fb && fb.ve) || {}).some(Boolean);
document.addEventListener("click", async e => {
  const b = e.target.closest?.("[data-chua],[data-xem-chua],[data-album],[data-nop-nhanh]"); if (!b) return;
  if (b.dataset.nopNhanh !== undefined) return moNopNhanh(b.dataset.nopNhanh);
  if (!user) return; b.disabled = true;
  try {
    const m = await layChuaBai();
    if (b.dataset.chua) { const i = b.dataset.chua.indexOf("|"), hid = b.dataset.chua.slice(0, i), uid = b.dataset.chua.slice(i + 1); m.chua(hid, uid, homework.find(h => h.id === hid)?.ten || progressAll[uid]?.thi?.[hid]?.ten || "Bài tập", roster.find(r => r.id === uid)?.ten || uid, (feedbackAll[uid] || {})[hid]); }
    else if (b.dataset.xemChua) m.xem(b.dataset.xemChua, mail, homework.find(h => h.id === b.dataset.xemChua)?.ten || myProgress.thi?.[b.dataset.xemChua]?.ten || "Bài tập", myFeedback[b.dataset.xemChua] || {});
    else m.album(mail);
  } catch (x) { toast("Chưa mở được. Kiểm tra mạng rồi thử lại.", "err"); } finally { b.disabled = false; }
});
// files rỗng = gửi lại ảnh đang chờ
async function nopAnhDrive(hid, files) {
  if (dangNopDrive.has(hid) || !(files && files.length || anhCho[hid]) || !user) return;
  const chu = mail, veLai = () => baiBuoi[hid] ? renderTheoBuoi() : renderHomework(), buoc = t => { buocNop[hid] = t; if (mail === chu) veLai(); };
  if (files && files.length > 3) toast("Mỗi lần gửi tối đa 3 ảnh, web lấy 3 ảnh đầu.");
  dangNopDrive.add(hid);
  try {
    if (files && files.length) {
      const ds = [...files].slice(0, 3), anh = []; delete anhCho[hid];
      for (const f of ds) { buoc(`Đang thu nhỏ ảnh ${anh.length + 1}/${ds.length}…`); anh.push(await nenAnh(f, 1600, 650000, true)); }
      if (mail !== chu) return; anhCho[hid] = anh; maLanNop[hid] = Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12).padEnd(10, "0");
    }
    const anh = anhCho[hid]; buoc(`Đang gửi ${anh.length} ảnh…`);
    const token = await user.getIdToken(), cat = new AbortController(), hen = setTimeout(() => cat.abort(), 90000);
    let r; try { r = await (await fetch(nopDriveUrl, { method: "POST", body: JSON.stringify({ token, hid, anh, lan: maLanNop[hid], ...baiBuoi[hid] }), signal: cat.signal })).json(); } finally { clearTimeout(hen); }
    if (mail !== chu) return;
    const url = r.ok && driveURL(r.thuMuc, true);
    if (!url) { toast(r.loi || "Chưa gửi được ảnh. Bấm Gửi lại nhé.", "err"); return; }
    choGhiDrive[hid] = url; delete anhCho[hid];
    await ghiNopDrive(hid, url);
  } catch (e) { if (mail === chu) toast(choGhiDrive[hid] ? "Ảnh đã lên Drive nhưng chưa ghi nhận được. Bấm nút ghi nhận ở bài đó." : anhCho[hid] ? "Chưa gửi được ảnh. Ảnh vẫn giữ ở bài đó, có mạng thì bấm Gửi lại." : e.message || "Không mở được ảnh này, thử ảnh khác.", "err"); }
  finally { dangNopDrive.delete(hid); delete buocNop[hid]; if (mail === chu) veLai(); }
}
/* ---------- Chấm theo 3 tiêu chí: chưa đạt thì học viên phải nộp lại ---------- */
const TIEU_CHI = [["hinh", "Hình cơ bản"], ["sacdo", "Sắc độ"], ["tongthe", "Tổng thể"]];
const nopLuc = v => typeof v === "number" ? v : (v ? 1 : 0);          // thời điểm học viên bấm nộp (bản cũ lưu true)
const canLamLai = (fb, nop) => fb && fb.trangThai === "lamlai" && !(nopLuc(nop) > (fb.luc || 0));
const daNopLai = (fb, nop) => fb && fb.trangThai === "lamlai" && nopLuc(nop) > (fb.luc || 0);
const chuaDat = fb => TIEU_CHI.filter(([k]) => fb && fb.tieuChi && fb.tieuChi[k] === false).map(([, t]) => t);
function nopLai(id) {
  const v = Date.now(); myProgress.baitap[id] = v; saveData();
  timed("Nộp lại bài", luuTienDo({ baitap: { [id]: v } }))
    .then(() => toast("Đã báo anh chị: em đã nộp lại bài. Cố lên!"))
    .catch(() => alertStatus("Chưa gửi được. Kiểm tra mạng rồi bấm lại."));
  renderHomework(); if (typeof capNhatNhac === "function") capNhatNhac();
}
function renderHomework() {
  if (isTeacher) veKhoaHV();
  renderDriveBaiTap();
  try { capNhatNhac(); } catch (e) {}
  if (deSau("bai-tap", renderHomework)) return;
  // Không vẽ lại khi giáo viên đang gõ điểm/nhận xét, tránh mất chữ đang gõ.
  const ae = document.activeElement;
  if (ae && ae.closest && ae.closest(".grade") && ae.matches("input")) { needRedraw = true; return; }
  needRedraw = false;
  $("#hw-workspace").classList.toggle("staff", isTeacher);
  $("#hw-intro").textContent = isTeacher ? "Giao đề, chia sẻ tài liệu và theo dõi bài nộp của học viên trong một không gian." : nopDrive() ? "Đọc đề, tải tài liệu rồi chụp bài gửi ngay tại đây. Gửi ảnh xong là bài được tính đã nộp." : "Đọc đề, tải tài liệu và theo dõi hạn nộp tại đây. Bài vẽ nộp trên lớp hoặc qua nhóm lớp.";
  const phaiLai = h => !isTeacher && canLamLai(myFeedback[h.id], myProgress.baitap[h.id]);
  // Anh chị: bài còn hạn. Học viên: mọi bài còn phải nộp, gồm bài phải làm lại và bài quá hạn (vẫn nộp được)
  const conMo = h => isTeacher ? !h.han || ngayConLai(h.han) >= 0 : phaiLai(h) || !myProgress.baitap[h.id];
  const vuaNop = h => !isTeacher && nopLuc(myProgress.baitap[h.id]) > Date.now() - 30 * 60e3;   // vừa nộp: còn nằm lại để em thấy "Đã nộp ✓"
  const open = homework.filter(conMo);
  const soon = open.filter(h => h.han && ngayConLai(h.han) <= 3);
  const done = isTeacher ? homework.filter(h => roster.some(r => giaoCho(h, r) && (progressAll[r.id]?.baitap?.[h.id] && !feedbackAll[r.id]?.[h.id]) || daNopLai(feedbackAll[r.id]?.[h.id], progressAll[r.id]?.baitap?.[h.id]))).length : homework.filter(h => myProgress.baitap[h.id]).length;
  // Đã nộp / Đã chấm chỉ có nghĩa với học viên
  if (isTeacher && (hwView === "nop" || hwView === "cham")) { hwView = "open"; $$("#hw-filter .tab").forEach(x => x.setAttribute("aria-selected", x.dataset.h === "open")); }
  $$("#hw-filter [data-hv]").forEach(b => b.hidden = isTeacher); $('#hw-filter [data-h="past"]').hidden = !isTeacher;
  if (!isTeacher && hwView === "past") { hwView = "open"; $$("#hw-filter .tab").forEach(x => x.setAttribute("aria-selected", x.dataset.h === "open")); }
  $('#hw-filter [data-h="open"]').firstChild.textContent = isTeacher ? "Đang làm " : "Cần làm ";
  const hop = h => hwView === "tat" ? true : hwView === "open" ? conMo(h) || vuaNop(h) : hwView === "past" ? !conMo(h)
    : hwView === "nop" ? !!myProgress.baitap[h.id] && (!myFeedback[h.id] || daNopLai(myFeedback[h.id], myProgress.baitap[h.id])) : !!myFeedback[h.id];
  const dem = v => { const cu = hwView; hwView = v; const n = homework.filter(v === "open" ? conMo : hop).length; hwView = cu; return n; };
  ["tat", "open", "nop", "cham", "past"].forEach(v => $("#hw-count-" + v).textContent = dem(v));
  $("#hw-overview").innerHTML = `<article><span>Đang làm</span><b class="num">${open.length}</b><small>Bài còn thời gian</small></article><article><span>Sắp đến hạn</span><b class="num">${soon.length}</b><small>Trong 3 ngày tới</small></article><article><span>${isTeacher ? "Cần chấm" : "Đã nộp"}</span><b class="num">${done}</b><small>${isTeacher ? "Bài có học viên chờ chấm" : "Bài đã đánh dấu nộp"}</small></article>`;
  veKiemBai();
  const courseSelect = $("#hw-course"), selected = courseSelect.value;
  const courses = [...new Set(homework.map(h => h.khoa).filter(Boolean))].sort((a,b) => a.localeCompare(b, "vi"));
  courseSelect.innerHTML = '<option value="">Tất cả khóa học</option>' + courses.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
  courseSelect.value = courses.includes(selected) ? selected : "";
  const q = timTen($("#hw-search").value), khoa = courseSelect.value;
  const xong = h => myProgress.baitap[h.id] && !phaiLai(h) && !vuaNop(h) ? 1 : 0;     // học viên: bài còn phải nộp đứng trước
  $("#bt-body").classList.toggle("hv-it", !isTeacher && homework.length < 15);
  const list = homework.filter(h => hop(h)
    && (!khoa || h.khoa === khoa) && (!q || timTen(`${h.ten} ${h.mota || ""} ${h.lop || ""}`).includes(q)))
    .sort((a,b) => (isTeacher ? 0 : xong(a) - xong(b) || thuTuLam(a, b)) || (hwView !== "past" ? String(a.han || "9999").localeCompare(String(b.han || "9999")) : String(b.han).localeCompare(String(a.han))));
  $("#hw-results").textContent = !isTeacher ? list.length ? `${list.length} bài${hwView === "open" ? ", làm từ trên xuống" : ""}` : "" : `${list.length} bài tập · ${hwView !== "past" ? "Hạn gần nhất trước" : "Hết hạn gần nhất trước"}`;
  if (!list.length) {
    $("#hw-list").innerHTML = `<div class="hw-empty"><b>${q || khoa ? "Không tìm thấy bài phù hợp" : ({ tat: "Chưa có bài tập nào", open: isTeacher || !homework.length ? "Chưa có bài tập đang làm" : "Em đã nộp hết bài", nop: "Chưa có bài chờ chấm", cham: "Chưa có bài được chấm", past: "Chưa có bài hết hạn" })[hwView]}</b><p>${q || khoa ? "Thử đổi từ khóa hoặc chọn lại khóa học." : isTeacher ? "Bắt đầu bằng một đề bài và tài liệu hướng dẫn." : homework.length && hwView === "open" ? "Bài mới anh chị giao sẽ hiện ở đây." : "Bài anh chị giao sẽ xuất hiện tại đây."}</p>${q || khoa ? '<button class="btn small" type="button" id="hw-clear">Xóa bộ lọc</button>' : ""}</div>`;
    if ($("#hw-clear")) $("#hw-clear").onclick = () => { $("#hw-search").value = ""; courseSelect.value = ""; renderHomework(); };
    return;
  }
  $("#hw-list").innerHTML = list.map(h => {
    const n = ngayConLai(h.han); const [, m, d] = String(h.han).split("-");
    const due = !h.han ? "Chưa đặt hạn nộp" : n < 0 ? `Hết hạn ${d}/${m}` : n === 0 ? "Hạn nộp hôm nay" : `Hạn ${d}/${m} · còn ${n} ngày`;
    const nhan = roster.filter(r => nhanBai(h, r)), students = nhan.length;
    const submitted = nhan.filter(r => (progressAll[r.id] || {}).baitap && progressAll[r.id].baitap[h.id]).length;
    const graded = nhan.filter(r => (feedbackAll[r.id] || {})[h.id]).length;
    const fb = myFeedback[h.id];
    const staffBar = `<div class="hw-stats"><span class="chip ok">${submitted}/${students} đã nộp</span><span class="chip">${graded} đã chấm</span></div>
        <button class="btn small primary" data-grade="${esc(h.id)}">${gradeOpen.has(h.id) ? "Đóng chấm bài" : "Chấm bài"}</button>
        <button class="btn small" data-sua="${esc(h.id)}">Sửa</button>
        <button class="btn small" data-nhan-ban="${esc(h.id)}">Nhân bản</button>
        <button class="btn small" data-del="${esc(h.id)}">Xoá</button>`;
    const studentBar = nopDrive() ? nutNopDrive(h) : `${la2K9(myHv) ? `<button class="btn small primary" data-drive-nop="${esc(h.id)}">${driveURL(myProgress.driveBai?.[h.id]) ? "Cập nhật bài Drive" : "Nộp bài từ Drive"}</button>${driveBaiLink(myProgress, h.id)}` : ""}<button class="btn small ${myProgress.baitap[h.id] ? "" : "primary"}" data-hw="${esc(h.id)}">${myProgress.baitap[h.id] ? "Đã nộp ✓" : "Đánh dấu đã nộp"}</button>`;
    const tt = isTeacher ? null : canLamLai(fb, myProgress.baitap[h.id]) ? ["lamlai", "Cần làm lại"] : fb ? ["cham", "Đạt"] : myProgress.baitap[h.id] ? ["nop", "Chờ duyệt"] : n < 0 ? ["tre", "Quá hạn"] : ["chua", "Chưa nộp"];
    // Yêu cầu nhiều dòng → gạch đầu dòng cho dễ đọc
    const dong = String(h.mota || "").split("\n").map(x => x.replace(/^\s*[-•*+]\s*/, "").trim()).filter(Boolean);
    const moTa = dong.length > 1 ? `<ul class="desc">${dong.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : h.mota ? `<p class="desc">${esc(h.mota)}</p>` : "";
    return `<div class="hw" data-nhac-id="${esc("bt-" + h.id)}"><div>${tt ? `<span class="hw-tt tt-${tt[0]}">${tt[1]}</span>` : ""}<p class="eyebrow">${TEN_LOAI_BT[loaiBai(h)]} · ${esc(h.khoa)}${nhanKhoa(h) ? " · " + esc(nhanKhoa(h)) : ""}${h.lop ? " · " + esc(h.lop) : ""}</p><h3>${esc(h.ten)}</h3></div>
      <p class="due ${n <= 1 ? "late" : ""}">${due}</p>${h.coDe ? `<button type="button" class="hw-de" data-de="${esc(h.id)}" aria-label="Phóng to ảnh đề ${esc(h.ten)}"><span class="muted">Đang tải ảnh đề…</span></button>` : ""}${moTa}
      ${homeworkFilesHTML(h)}
      ${!isTeacher && fb ? `<p class="fb ${fb.trangThai === "lamlai" ? "lamlai" : fb.trangThai === "dat" ? "dat" : ""}"><b>Anh chị nhận xét${fb.diem ? ` · Điểm ${esc(fb.diem)}` : ""}:</b> ${esc(fb.nhanXet || "")}${fb.tieuChi ? `<span class="tc-ket">${TIEU_CHI.map(([k, t]) => `<i class="${fb.tieuChi[k] === false ? "chua" : "ok"}">${fb.tieuChi[k] === false ? "✗" : "✓"} ${t}</i>`).join("")}</span>` : ""}<br><span class="muted">${esc(fb.nguoiCham || "")} · ${fmtDate(fb.luc)}</span></p>${coVe(fb) ? `<button type="button" class="btn small primary" data-xem-chua="${esc(h.id)}">🖍 Xem anh chị chữa trên ảnh</button>` : ""}` : ""}
      ${!isTeacher && canLamLai(fb, myProgress.baitap[h.id]) ? `<div class="lamlai-box"><b>⚠ Bài này cần làm lại</b><span>Chưa đạt: ${esc(chuaDat(fb).join(", ") || "theo nhận xét của anh chị")}.${fb.hanLamLai ? ` Hạn nộp lại: <b>${ngayVN(fb.hanLamLai)}</b>` : ""} Làm lại sớm để không bị chậm tiến độ cả lớp nhé.</span>${nopDrive() ? "" : `<button class="btn small primary" data-nl="${esc(h.id)}">Em đã làm lại · Nộp lại</button>`}</div>` : ""}
      ${!isTeacher && daNopLai(fb, myProgress.baitap[h.id]) ? `<p class="nl-cho">✓ Đã nộp lại, chờ anh chị chấm lại.</p>` : ""}
      ${isTeacher ? "" : anhHocVien(h)}
      <div class="acts${isTeacher ? " hw-staff-actions" : ""}">${isTeacher ? staffBar : studentBar}</div>
      ${isTeacher && gradeOpen.has(h.id) ? gradeTable(h) : ""}</div>`;
  }).join("");
  $$("#hw-list [data-de]").forEach(napAnhDe);
  // Nộp: bấm 1 lần. Huỷ nộp: phải bấm 2 lần, và bỏ qua cú chạm trong 0,9 giây đầu (chạm đúp không vô tình huỷ)
  const veLuc = Date.now();
  $$("#hw-list [data-hw]").forEach(b => { const id = b.dataset.hw;
    b.onclick = () => {
      if (!myProgress.baitap[id]) { if (b.disabled) return; b.disabled = true; toggleProgress("baitap", id).then(renderHomework); return; }
      if (Date.now() - veLuc < 900) return;
      if (!b.dataset.chac) { b.dataset.chac = 1; b.textContent = "Bấm lần nữa để huỷ nộp"; setTimeout(() => { if (b.isConnected) { delete b.dataset.chac; b.textContent = "Đã nộp ✓"; } }, 4000); return; }
      toggleProgress("baitap", id).then(renderHomework);
    }; });
  $$("#hw-list [data-nd]").forEach(i => i.onchange = () => nopAnhDrive(i.dataset.nd, i.files));
  $$("#hw-list [data-nd-lai]").forEach(b => b.onclick = () => nopAnhDrive(b.dataset.ndLai));
  $$("#hw-list [data-nd-ghi]").forEach(b => b.onclick = async () => { const id = b.dataset.ndGhi; dangNopDrive.add(id); b.disabled = true; try { await ghiNopDrive(id, choGhiDrive[id]); } catch (e) { toast("Chưa ghi nhận được. Kiểm tra mạng rồi thử lại.", "err"); } finally { dangNopDrive.delete(id); renderHomework(); } });
  $$("#hw-list [data-nl]").forEach(b => b.onclick = () => nopLai(b.dataset.nl));
  $$("#hw-list [data-drive-nop]").forEach(b => b.onclick = () => nopBaiDrive(b.dataset.driveNop));
  $$("#hw-list .tc-t").forEach(b => b.onclick = () => { const v = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", v); gradeDraft[b.dataset.key] = v; });
  $$("#hw-list [data-del]").forEach(b => confirmButton(b, () => deleteHomework(b.dataset.del)));
  $$("#hw-list [data-sua]").forEach(b => b.onclick = () => { const h = homework.find(x => x.id === b.dataset.sua); if (h) moSuaBaiTap(h, false); });
  $$("#hw-list [data-nhan-ban]").forEach(b => b.onclick = () => { const h = homework.find(x => x.id === b.dataset.nhanBan); if (h) moSuaBaiTap(h, true); });
  $$("#hw-list [data-file]").forEach(b => b.onclick = () => downloadHomeworkFile(b));
  $$("#hw-list [data-grade]").forEach(b => b.onclick = () => {
    const id = b.dataset.grade; gradeOpen.has(id) ? gradeOpen.delete(id) : gradeOpen.add(id); renderHomework();
  });
  $$("#hw-list .grade input").forEach(i => i.oninput = () => { gradeDraft[i.dataset.key] = i.value; });
  $$("#hw-list [data-save]").forEach(b => b.onclick = () => saveGrade(b));
  $$("#hw-list [data-up]").forEach(i => i.onchange = () => taiAnhBaiTap(i.dataset.up, i.files));
  $$("#hw-list .g-xs").forEach(c => c.onchange = () => danhDauXuatSac(c));
  hienAnhTuKho(); tongHopBaiTap();
}
/* ---------- Ảnh bài học viên tải lên (tối đa 3 ảnh mỗi bài) ---------- */
function anhHocVien(h) {
  const ds = myAnhBT[h.id] || [];
  if (nopDrive()) return ds.length ? `<div class="bt-anh"><div class="bt-anh-ds">${ds.map(p => `<img data-anh="${esc(p)}" alt="Ảnh bài đã nộp">`).join("")}</div></div>` : "";
  return `<div class="bt-anh"><div class="bt-anh-ds">${ds.map(p => `<img data-anh="${esc(p)}" alt="Ảnh bài đã nộp">`).join("")}</div>
    ${ds.length < 3 ? `<label class="btn small bt-anh-chon">📷 Tải ảnh bài (${ds.length}/3)<input type="file" accept="image/*" multiple data-up="${esc(h.id)}" hidden></label>` : `<span class="muted">Đã đủ 3 ảnh cho bài này.</span>`}</div>`;
}
const anhTrongBai = (uid, hid) => { const ds = (anhBaiTapAll[uid] || {})[hid] || []; return ds.length ? `<div class="bt-anh-nho">${ds.map(p => `<img data-anh="${esc(p)}" alt="Ảnh bài">`).join("")}</div>` : ""; };
async function taiAnhBaiTap(hid, files) {
  const con = 3 - (myAnhBT[hid] || []).length;
  if (!files || !files.length) return;
  if (con <= 0) return toast("Bài này đã đủ 3 ảnh.", "err");
  const list = [...files].slice(0, con);
  if (files.length > con) toast(`Chỉ nhận thêm ${con} ảnh cho bài này.`);
  toast("Đang tải ảnh…");
  try {
    const sdk = await attachmentStorage(app), moi = [];
    for (const [i, f] of list.entries()) {
      try {
        const data = await nenAnh(f, 1280, 450000, true); // kho ảnh nộp bài chỉ nhận JPEG
        const blob = await (await fetch(data)).blob();
        const path = `nopbai/${hid}/${mail}/${Date.now()}-${i}.jpg`;
        await sdk.uploadBytes(sdk.ref(sdk.storage, path), blob, { contentType: "image/jpeg" });
        moi.push(path);
      } catch (e) { toast(`Chưa tải được ${f.name || "ảnh"}. Thử ảnh khác nhỏ hơn.`, "err"); }
    }
    if (!moi.length) return;
    await timed("Lưu ảnh bài", setDoc(doc(db, "anhbaitap", mail), { [hid]: [...(myAnhBT[hid] || []), ...moi] }, { merge: true }));
    toast("Đã tải ảnh bài lên ✓");
  } catch (e) { toast("Chưa tải được ảnh. Kiểm tra mạng rồi thử lại.", "err"); }
}
async function hienAnhTuKho() {
  const nodes = [...document.querySelectorAll("#hw-list img[data-anh]:not([data-dang]), #kiem-bai img[data-anh]:not([data-dang])")];
  if (!nodes.length) return;
  let sdk; try { sdk = await attachmentStorage(app); } catch (e) { return; }
  nodes.forEach(async img => {
    img.dataset.dang = "1"; img.classList.add("bt-anh-cho");
    img.onclick = () => img.src && window.open(img.src, "_blank", "noopener");
    try { img.src = await sdk.getDownloadURL(sdk.ref(sdk.storage, img.dataset.anh)); img.classList.remove("bt-anh-cho"); }
    catch (e) { img.alt = "Chưa mở được ảnh"; }
  });
}
/* Bài xuất sắc: giáo viên đánh dấu, ảnh bài được đưa vào Bài vẽ học viên (tách hẳn khỏi bài nổi bật và bài học) */
const xsKey = (hid, uid) => `xs_${hid}_${uid}`.replace(/[^A-Za-z0-9_@.-]/g, "_");
async function danhDauXuatSac(c) {
  const [hid, uid] = c.dataset.xs.split("|");
  const ref = doc(db, "baive", xsKey(hid, uid));
  try {
    if (!c.checked) { await timed("Bỏ đánh dấu xuất sắc", deleteDoc(ref)); toast("Đã bỏ khỏi Bài vẽ học viên."); return; }
    const path = ((anhBaiTapAll[uid] || {})[hid] || [])[0];
    if (!path) { c.checked = false; return toast("Học viên chưa tải ảnh bài này nên chưa đưa lên được.", "err"); }
    const sdk = await attachmentStorage(app), url = await sdk.getDownloadURL(sdk.ref(sdk.storage, path));
    const hv = roster.find(r => r.id === uid), bt = homework.find(h => h.id === hid);
    await timed("Đưa bài xuất sắc", setDoc(ref, { anh: url, hocVien: (hv && hv.ten) || uid, loai: "Bài tập", ghiChu: bt ? bt.ten : "", nguoi: mail, ten: tenToi(), luc: Date.now(), hang: 0, nguonId: xsKey(hid, uid) }));
    toast("Đã đưa lên Bài vẽ học viên ⭐");
  } catch (e) { c.checked = !c.checked; toast("Chưa lưu được. Kiểm tra mạng rồi thử lại.", "err"); }
}
/* Đánh giá bài: bảng tổng hợp theo từng bài, cho giáo viên và quản lý */
let kiemBaiM = null;
/* Thư nhắc bạn chậm bài (giaotrinh/_nhacbai: { bat, tu }). Code.gs đọc và gửi lúc 6h sáng */
let nbCauHinh = null, nbCua = "";
async function taiNhacBai() {
  if (!isAdmin || !db || nbCua === mail) return; const chu = nbCua = mail;
  try { const d = (await getDoc(doc(db, "giaotrinh", "_nhacbai"))).data() || {}; if (mail !== chu) return; nbCauHinh = d; veKiemBai(); } catch (e) { if (mail === chu) nbCua = ""; }
}
async function luuNhacBai(bat) { const d = { bat, tu: todayVN(), luc: Date.now(), nguoi: mail }; await timed("Lưu nhắc bài", setDoc(doc(db, "giaotrinh", "_nhacbai"), d)); nbCauHinh = d; }
const dsCham = () => { const hom = todayVN(); return roster.filter(r => r.vaiTro !== "giaovien" && !teachers.some(t => t.id === r.id) && r.nghiHoc !== true && !dangNghi(r, hom)).map(r => { const p = progressAll[r.id] || {}, c = tinhCham({ hom, nop: ngayNopCua(p), ve: Object.keys(p.veNgay || {}).filter(k => p.veNgay[k]), vao: ngayVNCua(r.duyetLuc), hocLai: dotNghi(r).map(n => n.den), ngayNghi }); return c && (c.moc || !c.n && !ngayNopCua(p).length) ? { ten: r.ten || r.id, n: c.n } : null; }).filter(Boolean); };
function veKiemBai() {
  let box = $("#kiem-bai");
  if (!box) { box = document.createElement("div"); box.id = "kiem-bai"; $("#hw-overview").after(box); }
  const homNay = ngayVietNam();
  if (!isTeacher) { if (box.previousElementSibling !== $("#hw-workspace")) $("#hw-workspace").after(box); box.innerHTML = myHv ? theTienDoEm(gomBai({ homework, roster: [{ ...myHv, id: mail }], progress: { [mail]: myProgress }, feedback: { [mail]: myFeedback }, homNay, giaoCho }), esc) : ""; return; }
  if (box.previousElementSibling !== $("#hw-overview")) $("#hw-overview").after(box);
  taiNhacBai();
  kiemBaiM ||= taoKiemBai({ esc, toast,
    nhacCham: { cauHinh: () => isAdmin && nbCauHinh, luu: luuNhacBai, ds: dsCham, mau: () => (dsBuoiNhac && dsBuoiNhac[2] ? { mon: "Hình hoạ cơ bản", ...dsBuoiNhac[2] } : null) },
    lay: () => { const hs = roster.filter(r => r.vaiTro !== "giaovien" && !teachers.some(t => t.id === r.id)); return { homework, roster: hs, progress: progressAll, feedback: feedbackAll, homNay: ngayVietNam(), giaoCho: nhanBai, kip: dsKipBai(hs.filter(r => !dangNghi(r, todayVN()))), sat: dsTheoSat(hs.filter(r => !dangNghi(r, todayVN()))) }; },
    linkAnh: (uid, hid) => (nutChua(uid, hid) + driveBaiLink(progressAll[uid], hid)) || anhTrongBai(uid, hid),
    luuDuyet: luuDuyetBai,
    guiTin: (uid, nd) => guiTinEm(uid, nd, "Gửi tin nhắc bài") });
  kiemBaiM.ve(box);
}
// Anh chị nhắn vào kênh Trao đổi của một em. them(b): ghi thêm gì trong cùng một lượt, hỏng thì hỏng cả
async function guiTinEm(uid, nd, viec, them) {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7), luc = Date.now(), b = writeBatch(db); them?.(b);
  if (nd) {
    b.set(doc(db, "traodoi", uid), { vaiTro: "hocvien", cuoi: nd.slice(0, 80), cuoiTu: mail, capNhat: luc, xemLop: luc, ...(metaKenh(uid) ? {} : { ten: tenKenh(uid) }) }, { merge: true });
    b.set(doc(db, `traodoi/${uid}/tin`, id), { tu: mail, ten: tenToi(), vt: vtCua(), nd: nd.slice(0, 1000), luc });
  }
  await timed(viec, b.commit());
}
function baoBaiMoi(ds) {
  if (!ds.length) return;
  const ten = [...new Set(ds.map(d => d.ten))];
  toast(ds.length === 1 ? `📥 ${ten[0]} vừa nộp: ${ds[0].bai}` : `📥 ${ds.length} bài mới nộp: ${ten.slice(0, 3).join(", ")}${ten.length > 3 ? ` và ${ten.length - 3} bạn khác` : ""}`);
  $("#toast").onclick = () => { $("#toast").hidden = true; location.hash = "#bai-tap"; };
}
const gioVN = t => new Date(t).toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit" });
// Thẻ trên Tổng quan của anh chị: hôm nay ai đã nộp, nộp lúc mấy giờ
function theBaiHomNay(hv, today) {
  const ds = homework.flatMap(h => hv.map(r => ({ r, h, luc: nopLuc(progressAll[r.id]?.baitap?.[h.id]) }))).filter(d => ngayVNCua(d.luc) === today).sort((a, b) => b.luc - a.luc);
  return `<section class="dash-o dash-moi"><div class="dash-bd-dau"><h2>Hôm nay ai nộp bài</h2><span class="muted num">${new Set(ds.map(d => d.r.id)).size} bạn, ${ds.length} bài</span></div>
    ${ds.length ? `<ul class="dash-ds">${ds.slice(0, 5).map(d => `<li><div><b>${esc(d.r.ten || d.r.id)}</b><span class="dash-meta">${esc(d.h.ten)}</span></div><span class="num muted">${gioVN(d.luc)}</span></li>`).join("")}</ul>` : `<p class="muted">Chưa có bạn nào nộp. Có bài mới web báo ngay ở cuối màn hình.</p>`}
    <a class="dash-them" href="#bai-tap" data-dngay>Xem báo cáo theo ngày →</a></section>`;
}
function tongHopBaiTap() {
  if (!isTeacher) return;
  let box = $("#bt-tong");
  if (!box) { box = document.createElement("div"); box.id = "bt-tong"; ($("#kiem-bai") || $("#hw-overview")).after(box); }
  if (!homework.length || !roster.length) { box.innerHTML = ""; return; }
  const dong = homework.map(h => {
    const ds = roster.filter(r => nhanBai(h, r));
    const fbs = ds.map(r => (feedbackAll[r.id] || {})[h.id]).filter(Boolean);
    const nop = ds.filter(r => (progressAll[r.id] || {}).baitap && progressAll[r.id].baitap[h.id]).length;
    const diems = fbs.map(f => soDiem(f.diem)).filter(x => x !== null);
    const dat = fbs.filter(f => f.trangThai === "dat").length, lamLai = fbs.filter(f => f.trangThai === "lamlai").length;
    const anh = ds.filter(r => ((anhBaiTapAll[r.id] || {})[h.id] || []).length || driveURL(progressAll[r.id]?.driveBai?.[h.id])).length;
    const tb = diems.length ? (diems.reduce((a, b) => a + b, 0) / diems.length).toFixed(1).replace(".", ",") : "–";
    return `<tr><td><b>${esc(h.ten)}</b><small>${esc(h.khoa || "")}</small></td><td class="num" data-label="Đã nộp">${nop}/${ds.length}</td><td class="num" data-label="Đã chấm">${fbs.length}</td><td class="num" data-label="Có ảnh">${anh}</td><td class="num" data-label="Điểm TB">${tb}</td><td class="num" data-label="Đạt 3 tiêu chí">${fbs.length ? Math.round(dat / fbs.length * 100) + "%" : "–"}</td><td class="num" data-label="Làm lại">${lamLai}</td></tr>`;
  }).join("");
  box.innerHTML = `<section class="bt-tong"><p class="eyebrow">Đánh giá bài tập</p><div class="bt-tong-bang"><table><thead><tr><th>Bài</th><th>Đã nộp</th><th>Đã chấm</th><th>Có ảnh</th><th>Điểm TB</th><th>Đạt 3 tiêu chí</th><th>Làm lại</th></tr></thead><tbody>${dong}</tbody></table></div></section>`;
  hienAnhTuKho();
}
function gradeTable(h) {
  if (!roster.length) return `<div class="grade"><p class="muted">Chưa có học viên nào được duyệt.</p></div>`;
  const items = roster.filter(r => nhanBai(h, r)).map(r => {
    const done = (progressAll[r.id] || {}).baitap && progressAll[r.id].baitap[h.id];
    const fb = (feedbackAll[r.id] || {})[h.id] || {};
    const k1 = `${h.id}|${r.id}|diem`, k2 = `${h.id}|${r.id}|nx`;
    const d = gradeDraft[k1] ?? fb.diem ?? "", nx = gradeDraft[k2] ?? fb.nhanXet ?? "";
    const tc = k => { const key = `${h.id}|${r.id}|tc-${k}`; return gradeDraft[key] ?? (fb.tieuChi ? fb.tieuChi[k] !== false : true); };
    const nopLaiRoi = daNopLai(fb, done);
    return `<div class="g-row ${nopLaiRoi ? "nop-lai" : ""}">
      <div class="g-who"><b>${esc(r.ten)}</b> ${nopLaiRoi ? '<span class="chip warn">Đã nộp lại · chấm lại</span>' : fb.trangThai === "lamlai" ? '<span class="chip bad">Đang phải làm lại</span>' : done ? '<span class="chip ok">Đã nộp</span>' : '<span class="chip line">Chưa nộp</span>'}
        <span class="muted">${esc(r.chuongTrinh || r.lop || "")}</span>${nutChua(r.id, h.id)}${driveBaiLink(progressAll[r.id], h.id)}${anhTrongBai(r.id, h.id)}</div>
      <div class="g-in">
        <label>Điểm<input class="g-diem" data-key="${esc(k1)}" value="${esc(d)}" maxlength="6" inputmode="decimal" placeholder="VD: 8"></label>
        <label class="g-nx-l">Nhận xét<input class="g-nx" data-key="${esc(k2)}" value="${esc(nx)}" maxlength="300" placeholder="Nhận xét ngắn"></label>
        <button class="btn small primary" data-save="${esc(h.id)}|${esc(r.id)}">${fb.luc ? "Lưu lại" : "Lưu"}</button>
      </div>
      <label class="xs-l"><input type="checkbox" class="g-xs" data-xs="${esc(h.id)}|${esc(r.id)}" ${BAIVE_DONG.some(b => b.nguonId === xsKey(h.id, r.id)) ? "checked" : ""}> ⭐ Xuất sắc · đưa lên Bài vẽ học viên (không đưa vào bài nổi bật hay bài học)</label>
      <div class="g-tc"><span class="muted">Đạt tiêu chí (bỏ chọn nếu chưa đạt → học viên phải nộp lại):</span>${TIEU_CHI.map(([k, t]) => `<button type="button" class="tc-t" data-key="${esc(h.id)}|${esc(r.id)}|tc-${k}" data-k="${k}" aria-pressed="${tc(k)}">${t}</button>`).join("")}</div></div>`;
  }).join("");
  return `<div class="grade">${items}</div>`;
}
async function saveGrade(btn) {
  const [hid, email] = btn.dataset.save.split("|");
  const k1 = `${hid}|${email}|diem`, k2 = `${hid}|${email}|nx`;
  const row = btn.closest(".g-row");
  const diem = row.querySelector(".g-diem").value.trim(), nhanXet = row.querySelector(".g-nx").value.trim();
  const tieuChi = {}; row.querySelectorAll(".tc-t").forEach(b => { tieuChi[b.dataset.k] = b.getAttribute("aria-pressed") === "true"; delete gradeDraft[b.dataset.key]; });
  const dat = Object.values(tieuChi).every(Boolean);
  const han = new Date(Date.now() + 3 * 864e5 + 7 * 36e5).toISOString().slice(0, 10);
  delete gradeDraft[k1]; delete gradeDraft[k2];
  const nhan = dat ? "Đã lưu ✓" : "Đã lưu · yêu cầu làm lại";
  btn.textContent = "Đang lưu…"; btn.disabled = true; // chỉ báo "Đã lưu" khi máy chủ nhận
  timed("Lưu điểm", setDoc(doc(db, "nhanxet", email), { [hid]: { diem, nhanXet, tieuChi, trangThai: dat ? "dat" : "lamlai", hanLamLai: dat ? "" : han, nguoiCham: (user && user.displayName) || mail, luc: Date.now() } }, { merge: true }))
    .then(() => { btn.textContent = nhan; }, () => { gradeDraft[k1] = diem; gradeDraft[k2] = nhanXet; btn.textContent = "Lỗi, bấm lưu lại"; })
    .finally(() => { btn.disabled = false; });
}
$$("#hw-filter .tab").forEach(b => b.onclick = () => {
  hwView = b.dataset.h; $$("#hw-filter .tab").forEach(x => x.setAttribute("aria-selected", x === b)); renderHomework();
});
window.__hwView = v => { const b = $(`#hw-filter .tab[data-h="${v}"]`); if (b) b.click(); };   // cho Nhắc việc mở đúng tab bài tập
$("#hw-search").oninput = renderHomework;
$("#hw-course").onchange = renderHomework;
$("#hw-new").onclick = () => { $("#hw-composer").open = true; $("#hw-composer").scrollIntoView({block:"start", behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"}); $("#bt-ten").focus({preventScroll:true}); };
if (matchMedia("(max-width:900px)").matches) $("#hw-composer").open = false;

/* ---------- Tệp bài tập: chọn trước, tải khi giao bài, chỉ báo thành công sau khi lưu ---------- */
let homeworkFiles = [], homeworkBusy = false, homeworkUpload = null, homeworkCanceled = false;
const homeworkDraftKey = () => mail ? "nhap-bt-" + mail : null;

/* ---------- Sửa / Nhân bản bài đã giao: dùng lại đúng khung giao bài ---------- */
// editingHomeworkId = id bài đang sửa (null = đang soạn bài mới hoặc bản sao). editingHomeworkKept = tệp cũ còn giữ lại.
let editingHomeworkId = null, editingHomeworkKept = [];
function renderKeptFiles() {
  const box = $("#bt-file-existing"); if (!box) return;   // trang cũ còn nằm trong bộ nhớ đệm chưa có khung này
  box.hidden = !editingHomeworkKept.length;
  box.innerHTML = editingHomeworkKept.map((f,i) => `<li><span class="file-kind">${esc(fileExt(f.name).toUpperCase())}</span><span class="file-detail"><b>${esc(f.name)}</b><small>${fileSize(f.size)} · tệp đang có</small></span><button type="button" class="file-remove" data-remove-kept="${i}" aria-label="Bỏ tệp ${esc(f.name)}" ${homeworkBusy ? "disabled" : ""}>×</button></li>`).join("");
  $$("[data-remove-kept]").forEach(b => b.onclick = () => { if (homeworkBusy) return; editingHomeworkKept.splice(Number(b.dataset.removeKept),1); $("#bt-file-error").textContent = ""; renderKeptFiles(); });
}
function datCheDoSoanBai(che) {   // "moi" | "sua" | "saochep"
  const tieuDe = $("#hw-compose-title"), huy = $("#bt-huy-sua");
  if (tieuDe) tieuDe.textContent = che === "sua" ? "Sửa bài tập" : che === "saochep" ? "Nhân bản bài tập" : "Giao bài tập mới";
  $("#bt-submit").firstChild.textContent = che === "sua" ? "Lưu thay đổi " : che === "saochep" ? "Giao bản sao cho học viên " : "Giao bài cho học viên ";
  if (huy) huy.hidden = che === "moi";
}
function moSuaBaiTap(h, nhanBan) {
  if (homeworkBusy) return;
  clearHomeworkFiles(); $("#bt-file-error").textContent = ""; $("#bt-status").textContent = ""; $("#bt-status").classList.remove("err");
  $("#bt-ten").value = nhanBan ? `${h.ten} (bản sao)`.slice(0, 180) : (h.ten || "");
  if ([...$("#bt-khoa").options].some(o => o.value === h.khoa)) $("#bt-khoa").value = h.khoa;
  $("#bt-han").value = nhanBan ? "" : (h.han || "");
  if ($("#bt-loai")) $("#bt-loai").value = loaiBai(h); $("#bt-mota").value = h.mota || ""; datGiaoChoForm(h);
  // Tệp đính kèm gắn với mã bài gốc nên bản sao không mang theo tệp; anh chị đính kèm lại nếu cần.
  editingHomeworkId = nhanBan ? null : h.id;
  editingHomeworkKept = nhanBan ? [] : (Array.isArray(h.tepDinhKem) ? h.tepDinhKem.filter(f => validAttachmentPath(f.path,h.id)) : []);
  datLaiDe();
  deGiu = nhanBan ? 0 : (h.coDe || 0);
  if (h.coDe) layAnhDe(h).then(a => { if (a && !deKieu && $("#bt-ten").value.startsWith(h.ten)) { deTai = a; deKieu = "tai"; veXemDe(); } }).catch(() => toast("Chưa tải được ảnh đề cũ. Đợi có mạng rồi mở lại để không mất ảnh.", "err"));
  renderKeptFiles(); datCheDoSoanBai(nhanBan ? "saochep" : "sua");
  $("#hw-composer").open = true;
  $("#hw-composer").scrollIntoView({block:"start", behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
  $("#bt-ten").focus({preventScroll:true});
}
/* ----- Ảnh đề: lưu ở baitap/_de-<mã bài>, tách khỏi bài để danh sách bài vẫn nhẹ.
   Tài liệu này không có trường "han" nên truy vấn danh sách bài (orderBy han) không kéo nó về. ----- */
const refDe = id => doc(db, "baitap", "_de-" + id), khoDe = new Map();
function layAnhDe(h) {
  const k = `${h.id}|${h.coDe}`;
  if (!khoDe.has(k)) khoDe.set(k, getDoc(refDe(h.id)).then(d => (d.exists() && d.data().anh) || "").catch(e => { khoDe.delete(k); throw e; }));
  return khoDe.get(k);
}
async function napAnhDe(o) {
  const h = homework.find(x => x.id === o.dataset.de); if (!h) return;
  try {
    const src = await layAnhDe(h); if (!o.isConnected) return;
    if (!/^data:image\/(webp|jpeg|png);base64,/.test(src)) { o.innerHTML = '<span class="muted">Không tìm thấy ảnh đề. Nhờ anh chị gửi lại.</span>'; return; }
    const i = new Image(); i.src = src; i.alt = "Ảnh đề: " + h.ten; o.replaceChildren(i);
    o.onclick = () => { const p = moHop(`<h3>${esc(h.ten)}</h3><div class="hw-de-to"><img alt="${esc("Ảnh đề: " + h.ten)}"></div><a class="btn small" download="${esc(tenTep(h.ten))}">Tải ảnh đề về máy</a>`, "Ảnh đề");
      p.el.querySelector("img").src = src; p.el.querySelector("a[download]").href = src; };
  } catch (e) { if (o.isConnected) { o.innerHTML = '<span class="muted">Chưa tải được ảnh đề. Chạm để thử lại.</span>'; o.onclick = () => napAnhDe(o); } }
}
const tenTep = t => "De " + String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").replace(/[^\w -]/g, "").trim().slice(0, 60) + ".webp";
let deKieu = "", deTai = "", deMau = null, deGiu = 0;   // deGiu: đang sửa bài đã có ảnh đề và chưa bấm bỏ
// deKieu: "" không có · "mau" vẽ theo mẫu · "tai" ảnh có sẵn (hoặc ảnh đang có của bài)
const deCv = document.createElement("canvas");
$("#bd-mau").innerHTML = MAU_DE.map(m => `<option value="${m.ma}">${esc(m.ten)}</option>`).join("");
const dienMau = () => { const m = MAU_DE.find(x => x.ma === $("#bd-mau").value) || MAU_DE[0]; $("#bd-khung").value = m.khung; $("#bd-cl").value = m.cl; $("#bd-phut").value = m.phut; $("#bd-yc").value = m.yc; };
const soLieuDe = () => ({ mau: $("#bd-mau").value, ten: $("#bt-ten").value.trim(), de: $("#bd-de").value, khung: $("#bd-khung").value, cl: $("#bd-cl").value, phut: Number($("#bd-phut").value) || 0, yc: $("#bd-yc").value, loai: $("#bt-loai").value, han: $("#bt-han").value });
function veXemDe() {
  $("#bd-form").hidden = deKieu !== "mau"; $("[data-de-kieu]").setAttribute("aria-pressed", deKieu === "mau"); $("#bd-xem").hidden = !deKieu;
  if (deKieu === "mau") { veDe(deCv, soLieuDe(), deMau); $("#bd-hinh").src = deCv.toDataURL("image/jpeg", .8); } else if (deKieu) $("#bd-hinh").src = deTai; else $("#bd-hinh").removeAttribute("src");
}
function datLaiDe() { deGiu = 0; deKieu = ""; deTai = ""; deMau = null; veXemDe(); }
$("[data-de-kieu]").onclick = () => { if (deKieu !== "mau") { deKieu = "mau"; if (!$("#bd-khung").value && !$("#bd-yc").value) dienMau(); } veXemDe(); };
$("#bd-mau").onchange = () => { dienMau(); veXemDe(); };
$("#bd-bo").onclick = datLaiDe;
{ let hen; const ve = () => { clearTimeout(hen); hen = setTimeout(() => { if (deKieu === "mau") veXemDe(); }, 200); };
  ["#bt-ten", "#bt-han", "#bt-loai", "#bd-de", "#bd-khung", "#bd-cl", "#bd-phut", "#bd-yc"].forEach(i => $(i).addEventListener("input", ve)); }
$("#bd-anh").onchange = async e => { const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  try { deTai = await nenAnh(f, 1800, 600000); deKieu = "tai"; veXemDe(); } catch (x) { toast(x.message, "err"); } };
$("#bd-anh-mau").onchange = async e => { const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  try { const i = new Image(); i.src = await nenAnh(f, 1400, 900000); await i.decode(); deMau = i; veXemDe(); } catch (x) { toast(x.message || "Không mở được ảnh này.", "err"); } };
/* ----- "Giao cho khoá": tích một, nhiều khoá hoặc tất cả ----- */
let btKhoa = new Set(), btChon = new Set();   // btKhoa trống = tất cả
const hvLop = () => roster.filter(r => !["giaovien", "trogiang"].includes(r.vaiTro) && !teachers.some(t => t.id === r.id));
function veKhoaHV() {
  const ds = hvLop(), nam = [...new Set([...KHOA_CHINH, ...btKhoa, ...ds.map(khoaCua).filter(n => n > 1950)])].sort((a, b) => a - b);
  const dem = n => ds.filter(r => khoaCua(r) === n).length;
  $("#bk-ds").innerHTML = `<label class="bk"><input type="checkbox" value="0"${btKhoa.size ? "" : " checked"}><span>Tất cả</span></label>`
    + nam.filter(n => KHOA_CHINH.includes(n) || btKhoa.has(n) || dem(n) > 1).map(n => `<label class="bk"><input type="checkbox" value="${n}"${btKhoa.has(n) ? " checked" : ""}><span>${tenKhoa(n)}${ds.length ? ` <small>${dem(n)}</small>` : ""}</span></label>`).join("");
  $("#bt-khoa-hv").hidden = $("#bt-cho").value === "chon";
  const nhan = ds.filter(r => giaoCho({ khoaHV: [...btKhoa], coSo: giaoChoForm().coSo }, r)).length, thieu = ds.filter(r => !khoaCua(r));
  $("#bk-so").textContent = !ds.length ? "" : `${nhan} học viên sẽ nhận bài.` + (btKhoa.size && thieu.length ? ` ${thieu.length} bạn chưa có năm sinh nên không nhận: ${thieu.slice(0, 4).map(r => r.ten || r.id).join(", ")}${thieu.length > 4 ? "…" : ""}. Bổ sung ở Quản lý.` : "");
}
$("#bk-ds").onchange = e => { const n = Number(e.target.value); if (!n) btKhoa.clear(); else if (e.target.checked) btKhoa.add(n); else btKhoa.delete(n); veKhoaHV(); };
/* ----- Phạm vi: cả hai cơ sở / một cơ sở / chọn học viên cụ thể ----- */
function giaoChoForm() { const k = $("#bt-cho").value; return { choHv: k === "chon" ? [...btChon] : [], khoaHV: k === "chon" ? [] : [...btKhoa].sort((a, b) => a - b), coSo: k === "Bình Phú" || k === "Kim Quan" ? k : "" }; }
function datGiaoChoForm(h) { btChon = new Set(h && Array.isArray(h.choHv) ? h.choHv : []); btKhoa = new Set(h && Array.isArray(h.khoaHV) ? h.khoaHV.map(Number) : []); $("#bt-cho").value = btChon.size ? "chon" : (h && h.coSo) || "tatca"; veChonHv(); }
function veChonHv() {
  veKhoaHV();
  const o = $("#bt-chon"), mo = $("#bt-cho").value === "chon"; o.hidden = !mo; if (!mo) return;
  const q = timTen($("#bt-chon-tim").value), ds = roster.filter(r => r.vaiTro !== "giaovien" && (!q || timTen(r.ten).includes(q) || String(r.gmail || r.id).includes(q)));
  $("#bt-chon-ds").innerHTML = ds.slice(0, 200).map(r => `<label class="tv-chk"><input type="checkbox" value="${esc(r.id)}"${btChon.has(r.id) ? " checked" : ""}> <span>${esc(r.ten || r.id)}${r.coso ? ` <small class="muted">${esc(r.coso)}</small>` : ""}</span></label>`).join("") || '<p class="muted">Không tìm thấy học viên.</p>';
  const nam = [...new Set(roster.filter(r => r.vaiTro !== "giaovien" && r.namSinh).map(r => Number(r.namSinh)))].sort();
  let nhanh = $("#bt-chon-nhanh"); if (!nhanh) { nhanh = document.createElement("div"); nhanh.id = "bt-chon-nhanh"; nhanh.className = "kb-ten"; $("#bt-chon-tim").before(nhanh); }
  nhanh.innerHTML = nam.map(n => `<button type="button" class="btn small" data-nam="${n}">${n >= 2000 ? "2K" + (n - 2000) : n}</button>`).join("") + (btChon.size ? '<button type="button" class="btn small" data-nam="0">Bỏ chọn hết</button>' : "");
  nhanh.querySelectorAll("button").forEach(b => b.onclick = () => { const n = Number(b.dataset.nam); if (!n) btChon.clear(); else roster.forEach(r => { if (r.vaiTro !== "giaovien" && Number(r.namSinh) === n) btChon.add(r.id); }); veChonHv(); });
  $("#bt-chon-so").textContent = btChon.size ? `Đã chọn ${btChon.size} học viên` : "Chưa chọn ai";
}
$("#bt-cho").onchange = veChonHv; $("#bt-chon-tim").oninput = veChonHv;
$("#bt-chon-ds").onchange = e => { const c = e.target.closest("input[type=checkbox]"); if (!c) return; if (c.checked) btChon.add(c.value); else btChon.delete(c.value); $("#bt-chon-so").textContent = btChon.size ? `Đã chọn ${btChon.size} học viên` : "Chưa chọn ai"; };
function thoatSuaBaiTap(xoaForm) {
  editingHomeworkId = null; editingHomeworkKept = []; renderKeptFiles(); datCheDoSoanBai("moi");
  if (xoaForm) { $("#f-bt").reset(); datGiaoChoForm(null); datLaiDe(); clearHomeworkFiles(); dropDraft(homeworkDraftKey()); $("#bt-file-error").textContent = ""; $("#bt-status").textContent = ""; }
}
if ($("#bt-huy-sua")) $("#bt-huy-sua").onclick = () => { if (!homeworkBusy) thoatSuaBaiTap(true); };
function clearHomeworkFiles() {
  homeworkFiles.forEach(x => { if (x.preview) URL.revokeObjectURL(x.preview); });
  homeworkFiles = []; $("#bt-files").value = ""; renderFileQueue();
}
function renderFileQueue() {
  $("#bt-file-list").innerHTML = homeworkFiles.map((x,i) => `<li>${x.preview ? `<img src="${esc(x.preview)}" alt="Xem trước ${esc(x.file.name)}">` : `<span class="file-kind">${esc(fileExt(x.file.name).toUpperCase())}</span>`}<span class="file-detail"><b>${esc(x.file.name)}</b><small>${fileSize(x.file.size)}</small></span><button type="button" class="file-remove" data-remove-file="${i}" aria-label="Bỏ tệp ${esc(x.file.name)}" ${homeworkBusy ? "disabled" : ""}>×</button></li>`).join("");
  $$("[data-remove-file]").forEach(b => b.onclick = () => {
    if (homeworkBusy) return;
    const [x] = homeworkFiles.splice(Number(b.dataset.removeFile),1);
    if (x.preview) URL.revokeObjectURL(x.preview);
    $("#bt-file-error").textContent = ""; renderFileQueue();
  });
}
function selectHomeworkFiles(files) {
  if (homeworkBusy) return;
  const next = [...homeworkFiles];
  for (const file of files) {
    if (next.some(x => x.file.name === file.name && x.file.size === file.size && x.file.lastModified === file.lastModified)) continue;
    next.push({file});
  }
  const error = validateFiles(next.map(x => x.file));
  $("#bt-file-error").textContent = error;
  if (!error) {
    homeworkFiles = next.map(x => x.preview || !['jpg','jpeg','png','webp'].includes(fileExt(x.file.name)) ? x : {...x, preview:URL.createObjectURL(x.file)});
    renderFileQueue();
  }
  $("#bt-files").value = "";
}
$("#bt-files").onchange = e => selectHomeworkFiles([...e.target.files]);
["dragenter","dragover"].forEach(event => $("#bt-drop").addEventListener(event,e => {e.preventDefault(); if (!homeworkBusy) $("#bt-drop").classList.add("dragging");}));
["dragleave","drop"].forEach(event => $("#bt-drop").addEventListener(event,e => {e.preventDefault(); $("#bt-drop").classList.remove("dragging");}));
$("#bt-drop").addEventListener("drop",e => selectHomeworkFiles([...e.dataTransfer.files]));
$("#bt-cancel").onclick = () => { homeworkCanceled = true; homeworkUpload?.cancel(); $("#bt-upload-label").textContent = "Đang hủy tải…"; };
addEventListener("beforeunload",e => { if (homeworkBusy) {e.preventDefault(); e.returnValue = "";} });
function homeworkFilesHTML(h) {
  const files = Array.isArray(h.tepDinhKem) ? h.tepDinhKem : [];
  return files.length ? `<div class="hw-attachments" aria-label="Tài liệu bài tập">${files.map((f,i) => validAttachmentPath(f.path,h.id) ? `<button class="hw-file" type="button" data-file="${i}" data-homework="${esc(h.id)}" aria-label="Tải ${esc(f.name)}"><span class="file-kind">${esc(fileExt(f.name).toUpperCase())}</span><span><b>${esc(f.name)}</b><small>${fileSize(f.size)} · Tải tài liệu</small></span><i aria-hidden="true">↓</i></button>` : "").join("")}</div>` : "";
}
async function downloadHomeworkFile(b) {
  if (!user || (!approved && !isTeacher)) return;
  const uid = user.uid;
  const h = homework.find(h => h.id === b.dataset.homework), f = h?.tepDinhKem?.[Number(b.dataset.file)];
  if (!f || !validAttachmentPath(f.path,h.id)) return;
  b.disabled = true; const label = b.querySelector('small'); const old = label.textContent; label.textContent = "Đang tải…";
  try {
    const sdk = await attachmentStorage(app);
    const blob = await sdk.getBlob(sdk.ref(sdk.storage,f.path), FILE_LIMITS.perFile);
    if (user?.uid !== uid || (!approved && !isTeacher)) return;
    const url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = String(f.name).replace(/[\\/]/g,"_"); document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url),60000);
    toast("Đã tải tài liệu. Kiểm tra mục tải xuống của thiết bị.");
  } catch (e) { toast(e?.code === 'storage/object-not-found' ? "Tệp không còn trong kho. Nhờ anh chị cập nhật lại tài liệu." : "Chưa tải được tài liệu. Kiểm tra kết nối hoặc liên hệ anh chị.","err"); }
  finally { b.disabled = false; label.textContent = old; }
}
async function deleteHomework(id) {
  const h = homework.find(x => x.id === id);
  await deleteDoc(doc(db,"baitap",id));
  if (h?.coDe) deleteDoc(refDe(id)).catch(() => {});
  const files = (h?.tepDinhKem || []).filter(f => validAttachmentPath(f.path,id));
  if (!files.length) return;
  try {
    const sdk = await attachmentStorage(app);
    const results = await Promise.allSettled(files.map(f => sdk.deleteObject(sdk.ref(sdk.storage,f.path))));
    if (results.some(r => r.status === 'rejected' && r.reason?.code !== 'storage/object-not-found')) setTimeout(() => toast("Bài đã xóa. Một số tệp trong kho chưa xóa được; nhờ quản lý kiểm tra.","warn"),100);
  } catch { setTimeout(() => toast("Bài đã xóa, nhưng tệp trong kho chưa dọn được. Nhờ quản lý kiểm tra.","warn"),100); }
}
keepDraft($("#f-bt"), homeworkDraftKey);
$("#f-bt").addEventListener("submit", async ev => {
  ev.preventDefault();
  if (homeworkBusy) return;
  if (!db || !user || !isTeacher || needVerify) { toast("Đăng nhập tài khoản giáo viên để giao bài.","err"); return; }
  if (!ev.currentTarget.reportValidity()) return;
  const files = [...homeworkFiles], error = validateFiles(files.map(x => x.file));
  if (error) { $("#bt-file-error").textContent = error; return; }
  const form = ev.currentTarget, st = $("#bt-status"), owner = user.uid, draftKey = homeworkDraftKey();
  // Đang sửa bài cũ: ghi đè đúng bài đó, giữ ngày giao gốc và các tệp chưa bị bỏ.
  const goc = editingHomeworkId ? homework.find(h => h.id === editingHomeworkId) : null;
  if (editingHomeworkId && !goc) { thoatSuaBaiTap(false); st.textContent = "Bài này vừa bị xoá nên không sửa được nữa. Bấm lại để giao thành bài mới."; st.classList.add("err"); return; }
  const kept = goc ? [...editingHomeworkKept] : [];
  if (kept.length + files.length > FILE_LIMITS.count) { $("#bt-file-error").textContent = `Mỗi bài tối đa ${FILE_LIMITS.count} tệp (đang có ${kept.length} tệp cũ). Bỏ bớt tệp rồi lưu lại.`; return; }
  const boDi = goc ? (goc.tepDinhKem || []).filter(f => validAttachmentPath(f.path,goc.id) && !kept.some(k => k.path === f.path)) : [];
  const data = {ten:$("#bt-ten").value.trim(),khoa:$("#bt-khoa").value,loai:$("#bt-loai")?.value === "lop" ? "lop" : "nha",han:$("#bt-han").value,lop:goc ? (goc.lop || "") : "",mota:$("#bt-mota").value.trim(),...giaoChoForm(),taoLuc:goc ? (goc.taoLuc || Date.now()) : Date.now()};
  if (goc) data.suaLuc = Date.now();
  let anhDe = "";
  try { if (deKieu === "mau") { veDe(deCv, soLieuDe(), deMau); anhDe = xuatDe(deCv); } else if (deKieu) anhDe = deTai; }
  catch (e) { st.textContent = e.message || "Chưa tạo được ảnh đề."; st.classList.add("err"); return; }
  if (deKieu === "mau" && !$("#bd-de").value.trim()) { st.textContent = "Ảnh đề chưa có phần Đề bài."; st.classList.add("err"); $("#bd-de").focus(); return; }
  if (anhDe) data.coDe = Date.now(); else if (goc && deGiu) data.coDe = deGiu;   // ảnh cũ chưa kịp tải về thì giữ nguyên, không xoá nhầm
  if (!data.ten) { st.textContent = "Vui lòng nhập tên bài tập."; st.classList.add("err"); $("#bt-ten").focus(); return; }
  if ($("#bt-cho").value === "chon" && !data.choHv.length) { st.textContent = "Chọn ít nhất một học viên, hoặc đổi “Giao cho” thành Cả lớp."; st.classList.add("err"); return; }
  homeworkBusy = true; homeworkCanceled = false;
  $("#bt-fields").disabled = true; $("#bt-cancel").disabled = false; $("#bt-upload-progress").value = 0;
  $("#bt-upload-state").hidden = !files.length;
  st.classList.remove("err"); st.textContent = files.length ? "Đang gửi tệp. Giữ trang mở cho đến khi hoàn tất." : goc ? "Đang lưu thay đổi…" : "Đang giao bài…";
  const assignment = goc ? doc(db,"baitap",goc.id) : doc(collection(db,"baitap")), uploaded = [], paths = [];
  let sdk;
  try {
    const assertSession = () => { if (homeworkCanceled || user?.uid !== owner || !isTeacher) throw Object.assign(new Error('canceled'),{code:'storage/canceled'}); };
    if (files.length) {
      sdk = await attachmentStorage(app); assertSession();
      const totalBytes = files.reduce((n,x) => n+x.file.size,0); let finishedBytes = 0;
      for (let i=0; i<files.length; i++) {
        assertSession();
        const f = files[i].file, path = `baitap/${assignment.id}/${crypto.randomUUID()}.${fileExt(f.name)}`;
        paths.push(path);
        $("#bt-upload-label").textContent = `Tệp ${i+1}/${files.length}: ${f.name}`;
        homeworkUpload = sdk.uploadBytesResumable(sdk.ref(sdk.storage,path),f,{contentType:FILE_TYPES[fileExt(f.name)],contentDisposition:'attachment',customMetadata:{uploadedBy:owner}});
        await new Promise((resolve,reject) => homeworkUpload.on('state_changed',s => { $("#bt-upload-progress").value = Math.round((finishedBytes+s.bytesTransferred)/totalBytes*100); },reject,resolve));
        finishedBytes += f.size;
        uploaded.push({name:f.name,size:f.size,type:FILE_TYPES[fileExt(f.name)],path});
      }
    }
    assertSession(); homeworkUpload = null; $("#bt-cancel").disabled = true;
    $("#bt-upload-label").textContent = "Đang lưu bài tập…"; st.textContent = "Đang lưu bài tập. Chờ xác nhận trước khi đóng trang.";
    // Await the real Firestore result: no optimistic reset or success message.
    {
      const b = writeBatch(db); b.set(assignment,{...data,tepDinhKem:[...kept,...uploaded]});
      if (anhDe) b.set(refDe(assignment.id), { anh: anhDe, luc: data.coDe }); else if (goc?.coDe && !data.coDe) b.delete(refDe(assignment.id));
      await b.commit();
    }
    // Tệp cũ đã bị bỏ khỏi bài: dọn khỏi kho sau khi bài lưu xong (dọn lỗi cũng không ảnh hưởng bài).
    if (boDi.length) { try { const s = sdk || await attachmentStorage(app); await Promise.allSettled(boDi.map(f => s.deleteObject(s.ref(s.storage,f.path)))); } catch {} }
    if (user?.uid === owner) {
      form.reset(); clearHomeworkFiles(); dropDraft(draftKey); thoatSuaBaiTap(false); datGiaoChoForm(null); datLaiDe();
      st.textContent = goc ? "Đã lưu thay đổi của bài tập." : `Đã giao bài${uploaded.length ? ` cùng ${uploaded.length} tệp đính kèm` : ""}.`; toast(st.textContent);
      hwView = "open"; $("#hw-search").value = ""; $("#hw-course").value = "";
      $$("#hw-filter .tab").forEach(x => x.setAttribute("aria-selected",x.dataset.h === "open"));
      renderHomework();
      if (matchMedia("(max-width:900px)").matches) $("#hw-composer").open = false;
    }
  } catch (e) {
    let cleanupFailed = false;
    if (sdk) {
      const results = await Promise.allSettled(paths.map(path => sdk.deleteObject(sdk.ref(sdk.storage,path))));
      cleanupFailed = results.some(r => r.status === 'rejected' && r.reason?.code !== 'storage/object-not-found');
    }
    if (user?.uid === owner) {
      st.classList.add("err"); st.textContent = uploadError(e) + (cleanupFailed ? " Một số tệp tạm chưa xóa được; nhờ quản lý kiểm tra kho tệp." : "");
      store.set(draftKey,formValues(form));
    }
  } finally {
    homeworkBusy = false; homeworkUpload = null; $("#bt-fields").disabled = false;
    $("#bt-upload-state").hidden = true; renderFileQueue();
  }
});

// Đổi trên màn hình ngay, lưu lên máy chủ ở phía sau; lỗi thì trả lại như cũ.
// Lưu tiến độ của học viên (bài đã hoàn thành, bài đang học, bài tập đã nộp)
// Chỉ ghi đúng phần vừa đổi (gộp vào hồ sơ trên máy chủ) — không bao giờ ghi đè cả tiến độ bằng dữ liệu đang có trên máy này
function luuTienDo(thay) { return setDoc(doc(db, "tiendo", mail), { ...(thay || {}), capNhat: Date.now() }, { merge: true }); }
function toggleProgress(kind, id) {
  const cu = myProgress[kind][id], moi = cu ? false : Date.now(); myProgress[kind][id] = moi; saveData(); if (kind === "baitap" && moi) baoNop(true); // lưu thời điểm để tính hạng
  timed("Lưu tiến độ", luuTienDo({ [kind]: { [id]: moi } }))
    .catch(() => { if (myProgress[kind][id] === moi) { myProgress[kind][id] = cu; renderLessons(); renderResources(); renderHomework(); } alertStatus("Chưa lưu được tiến độ. Kiểm tra mạng rồi thử lại."); });
  return Promise.resolve();
}
function alertStatus(t) { toast(t, "err"); }

/* ---------- Tính điểm đỗ (#tinh-diem): học viên lưu vào tiến độ, khách lưu trên máy ---------- */
let tinhDiemM = null;
function veTinhDiem() {
  if (deSau("home", veTinhDiem)) return;   // đang ở mục khác: mở trang chủ mới dựng
  const box = document.getElementById("dd-box"); if (!box) return;
  const hv = () => typeof myHv !== "undefined" && myHv && !isTeacher, khoa = "lvkv-diem-do";
  let hen = 0;
  const luu = d => { store.set(khoa, d); if (hv() && mail) { myProgress.mucTieu = d; clearTimeout(hen); hen = setTimeout(() => { luuTienDo({ mucTieu: d }).catch(() => {}); renderTiles(); }, 1200); } };
  if (!tinhDiemM) tinhDiemM = taoTinhDiem(box, { lay: () => (hv() && myProgress.mucTieu) || store.get(khoa, null), luu, goiY: () => hv() ? { truong: myHv.truongThi, khoi: myHv.khoi } : {}, diemCham: () => hv() ? diemChamTheoLoai() : {}, lan: () => hv() ? myProgress.diemLuu || [] : [], moMon: monNenHoc });
  else if (hv() && myProgress.mucTieu) tinhDiemM.ve(myProgress.mucTieu);
}

// Mở thẳng chỗ tính điểm trong Tổng quan, từ bất kỳ màn nào
function dongNhom(tru) { $$("#acc-nav .acc-g.mo").forEach(g => { if (g !== tru) { g.classList.remove("mo"); g.querySelector(".acc-g-nut").setAttribute("aria-expanded", "false"); } }); }
$("#acc-nav")?.addEventListener("click", e => {
  const nut = e.target.closest(".acc-g-nut");
  if (nut) { const g = nut.parentElement, mo = !g.classList.contains("mo"); dongNhom(g); g.classList.toggle("mo", mo); nut.setAttribute("aria-expanded", mo); if (mo) g.querySelector(".acc-g-ds a:not([hidden])")?.focus({ preventScroll: true }); return; }
  if (e.target.closest('[data-acc="tinh-diem"]')) { e.preventDefault(); moTinhDiem(); }
  if (e.target.closest(".acc-g-ds a")) dongNhom();
  if (window.__lvReady) renderAccNav();
});
document.addEventListener("click", e => { if (!e.target.closest("#acc-nav .acc-g")) dongNhom(); });
addEventListener("keydown", e => { if (e.key === "Escape" && $("#acc-nav .acc-g.mo")) { const n = $("#acc-nav .acc-g.mo .acc-g-nut"); dongNhom(); n?.focus(); } });
function moTinhDiem() {
  const toi = () => { const t = $("#dash .dash-mt"); if (!t) return; cuonToi(t); t.classList.add("nhay"); setTimeout(() => t.classList.remove("nhay"), 1600); t.querySelector("select")?.focus({ preventScroll: true }); };
  if (location.hash === "#tong-quan") toi(); else { location.hash = "#tong-quan"; setTimeout(toi, 350); }
}
// Thẻ điểm trong Tổng quan: giữ nguyên một khối qua các lần vẽ lại, đang gõ thì con trỏ không nhảy mất
let diemNhanh = null, diemNhanhHen = 0;
function ganDiemNhanh(cho, dangGo) {
  if (!cho) return;
  const khoa = "lvkv-diem-do", ghiLan = ds => { const cu = myProgress.diemLuu || []; myProgress.diemLuu = ds; saveData();
    luuTienDo({ diemLuu: ds }).then(() => toast(ds.length > cu.length ? "Đã lưu điểm" : "Đã xoá")).catch(() => { myProgress.diemLuu = cu; diemNhanh.ve(); alertStatus("Chưa lưu được điểm. Kiểm tra mạng rồi thử lại."); }); };
  if (!diemNhanh) diemNhanh = taoDiemNhanh({ lay: () => myProgress.mucTieu || store.get(khoa, null), goiY: () => ({ truong: myHv && myHv.truongThi, khoi: myHv && myHv.khoi }), lan: () => myProgress.diemLuu || [], diemCham: diemChamTheoLoai, luuLan: ghiLan,
    luu: d => { store.set(khoa, d); myProgress.mucTieu = d; saveData(); clearTimeout(diemNhanhHen); diemNhanhHen = setTimeout(() => { luuTienDo({ mucTieu: d }).catch(() => {}); veTinhDiem(); }, 1200); } });
  cho.replaceWith(diemNhanh.el); diemNhanh.ve(!!dangGo);
  if (dangGo) { dangGo[0].focus({ preventScroll: true }); try { dangGo[0].setSelectionRange(dangGo[1], dangGo[1]); } catch (e) {} }
}

// Điểm anh chị chấm: trung bình 5 bài gần nhất của mỗi loại bài
function diemChamTheoLoai() {
  const nhom = { hinh: [], mau: [], tao: [] };
  Object.entries(myFeedback || {}).filter(([, f]) => f && soDiem(f.diem) !== null).sort((a, b) => (b[1].luc || 0) - (a[1].luc || 0)).forEach(([id, f]) => {
    const buoi = /^buoi-(.+)-(?:lop|nha)$/.exec(id), ma = buoi && buoiMod ? buoiMod.maCuaBuoi(buoi[1]) : "", ten = buoi ? (ma ? { mau: "màu", mt2: "mỹ thuật 2" }[ma] || "hình" : "") : (homework.find(h => h.id === id) || {}).khoa || "";
    const loai = /mỹ thuật 2|mt2|tạo hình/i.test(ten) ? "tao" : /màu|trang trí/i.test(ten) ? "mau" : /hình/i.test(ten) ? "hinh" : "";
    if (loai && nhom[loai].length < 5) nhom[loai].push(soDiem(f.diem)); });
  return Object.fromEntries(Object.entries(nhom).filter(([, d]) => d.length).map(([k, d]) => [k, d.reduce((a, b) => a + b, 0) / d.length]));
}
// Môn trong giáo trình ứng với bài vẽ cần nâng (chỉ môn em được cấp)
function monNenHoc(loai, co) {
  const cap = approved && !isTeacher ? khoaDuocCap() : [], tim = re => cap.find(k => re.test(k));
  const ten = loai === "mau" ? tim(/màu/i) : loai === "tao" ? tim(/mỹ thuật 2/i) : loai === "hinh" ? (co < 5 && tim(/cơ bản/i)) || tim(/tượng|người/i) || tim(/hình/i) : "";
  return ten ? { ten, mo: () => { khoaMuon = goc(ten); if (lessonId) dongBai(true); lessonId = null; gtLoc = "tat"; location.hash = "#giao-trinh"; requestAnimationFrame(renderLessons); } } : null;
}
document.addEventListener("click", e => { const a = e.target.closest?.("[data-dt-khoi]"); if (a && tinhDiemM) tinhDiemM.khoi(a.dataset.dtKhoi); });

/* ---------- Buổi đang học của từng em: dùng cho nhắc "có lịch mà chưa có bài" ---------- */
let dsBuoiNhac = null, tomTatNhac = null, dsBuoiTai = null;
function taiDsBuoi() {
  if (dsBuoiNhac || dsBuoiTai) return;
  dsBuoiTai = import("./theo-buoi.js?v=20261226g").then(m => { dsBuoiNhac = m.danhSachBuoi(); tomTatNhac = m.tomTat;
    try { capNhatNhac(); } catch (e) {} if (isTeacher) try { veKiemBai(); } catch (e) {} }).catch(() => { dsBuoiTai = null; });
}
const baiTiepCua = p => dsBuoiNhac ? tomTatNhac(dsBuoiNhac, { buoi: (p || {}).buoi || {}, buoiDang: (p || {}).buoiDang || "" }).dang : null;
/* Tiến độ giáo trình theo buổi của các khoá em được cấp: { mon: [{ ma, ten, xong, tong, dang }], xong, tong }. Chưa tải xong mô-đun thì trả null và tự vẽ lại. */
let tdTai = null;
function tienDoGT(khoa, p) {
  if (buoiMod) return buoiMod.tienDoMon(MON_HOC.filter(m => khoa.some(k => cungMon(k, m.khoa))), p || {});
  tdTai = tdTai || import("./theo-buoi.js?v=20261226g").then(m => { buoiMod = buoiMod || m; [renderTiles, renderQL, renderRoster].forEach(f => { try { f(); } catch (e) { console.warn(e); } }); }).catch(() => { tdTai = null; });
  return null;
}
const ngayNopCua = p => Object.values((p || {}).baitap || {}).map(v => ngayVNCua(nopLuc(v))).filter(Boolean);
// Bài tính cho em: được giao, và không rơi vào lúc em tạm nghỉ (đã nộp thì vẫn tính)
function nhanBai(h, r) { return giaoCho(h, r) && (!!progressAll[r.id]?.baitap?.[h.id] || !!feedbackAll[r.id]?.[h.id] || !(dangNghi(r, todayVN()) || dangNghi(r, h.han))); }
// Học viên có lịch buổi hôm nay, buổi đã xong mà chưa nộp bài nào trong ngày
function dsKipBai(hs) {
  taiDsBuoi();
  const hom = todayVN(), thu = todayKey(), d = new Date(Date.now() + 7 * 36e5), phut = d.getUTCHours() * 60 + d.getUTCMinutes();
  return hs.map(r => { const p = progressAll[r.id] || {}, homNay = buoiHomNay({ hom, thu, buoi: buoiCuaLop(THOI_GIAN_BIEU, CA_HOC, r.coso || ""), lichEm: p.lichEm, diemDanh: {}, hoiDi: p.hoiDi, ngayNghi });
    const baiTiep = baiTiepCua(p);
    return nhacKipBai({ hom, phut, homNay, ngayNop: ngayNopCua(p), baiTiep }) && { r, baiTiep, mon: [...new Set(homNay.filter(b => b.thu === thu).map(b => b.mon))].join(" / "), baoNghi: homNay.some(b => b.tra === "nghi") };
  }).filter(Boolean);
}

/* ---------- Tự điều chỉnh bài (dieu-chinh.js): một cách tính chung cho học viên và bảng của giáo viên ---------- */
function theoSatEm(r, p, dd, fb) {
  const hom = todayVN(), bai = homework.filter(h => giaoCho(h, r)), ten = id => (homework.find(h => h.id === id) || {}).ten || "bài gần nhất";
  const nghi = tinhNghi({ hom, diemDanh: dd, hoiDi: p.hoiDi, ngayNop: ngayNopCua(p), veNgay: p.veNgay, lichEm: p.lichEm, ngayNghi: [...ngayNghi, ...ngayTrongNghi(r, congNgay(hom, -90), hom)] });
  const no = bai.filter(h => h.han && h.han < hom && !(p.baitap || {})[h.id] && tinhChoEm(h, r, null, (fb || {})[h.id])).length;
  const cham = Object.entries(fb || {}).filter(([, f]) => f && f.luc && f.trangThai).map(([id, f]) => ({ ten: ten(id), luc: f.luc, trangThai: f.trangThai, tieuChi: f.tieuChi, daNopLai: daNopLai(f, (p.baitap || {})[id]) }));
  const mt = chuyenKhoi(p.mucTieu) || {}, c = cachXet(mt.cach);
  return { nghi, no, goiY: goiYBai({ nghi, no, cham, soLoi: p.soLoi, ve: c ? c.ve.map(([k, t, max]) => [t, mt[k], max]) : [] }) };
}
// Của chính em: chờ đủ điểm danh, điểm, bài tập, tiến độ rồi mới tính, tránh nhắc nhầm lúc trang đang tải
const theoSatCuaEm = () => !isTeacher && myHv && !dangNghi(myHv, todayVN()) && Object.values(troLyDaTai).every(Boolean) ? theoSatEm({ ...myHv, id: mail }, myProgress, myDiemdanh, myFeedback) : null;
const veLaiGoiY = () => { try { renderTheoBuoi(); renderTiles(); capNhatNhac(); } catch (e) { console.warn(e); } };
const theGoiY = g => g ? `<div class="dc-the"><span class="eyebrow">Bài dành cho em</span><b>${esc(g.ten)}</b><p>${esc(g.nd)}</p><small class="muted">${esc(g.vi)}</small></div>` : "";
const dsTheoSat = hs => ["attendance", "progress", "feedback"].every(k => staffReady.has(k)) ? hs.map(r => ({ r, ...theoSatEm(r, progressAll[r.id] || {}, diemdanhAll[r.id], feedbackAll[r.id]) })) : null;

/* ---------- Bài tập theo buổi (#theo-buoi): chỉ tải khi mở trang ---------- */
let theoBuoi = null, theoBuoiTai = null, theoBuoiMail = "";
function renderTheoBuoi() {
  if (location.hash !== "#giao-trinh" || $("#gt-buoi").hidden || $("#tbuoi-body").hidden || !gtBuoi) return;
  if (!theoBuoi) {
    theoBuoiTai = theoBuoiTai || import("./theo-buoi.js?v=20261226g").then(m => {
      buoiMod = m;
      theoBuoi = m.taoTheoBuoi($("#tbuoi-body"), { danhDauDang: danhDauBuoiDang, cuonToi, nutNop: hid => nutNopDrive({ id: hid }), nutChua,
        nop: (hid, files, ten) => { baiBuoi[hid] = { ten, mon: MON_HOC.find(m => m.ma === gtBuoi?.ma)?.khoa || "" }; nopAnhDrive(hid, files); }, ghiNop: hid => ghiNopDrive(hid, choGhiDrive[hid]).catch(() => toast("Chưa ghi nhận được. Kiểm tra mạng rồi bấm lại.", "err")),
        moChuyenDe: (uid, id) => timed("Mở chuyên đề", setDoc(doc(db, "nhanxet", uid), { _mo: { [id]: Date.now() } }, { merge: true })).then(() => toast("Đã mở chuyên đề ✓"), e => { toast("Chưa mở được. Kiểm tra mạng rồi bấm lại.", "err"); throw e; }),
        ghiLoi: ghiLoiBuoi, suaLT: id => { const l = lessons.find(x => x.id === id); if (l) suaBai(l); },
        veLT: id => { const l = lessons.find(x => x.id === id); if (!l) return ""; return noiDungBai(l, "", l.anh && /^(https:|data:image\/|assets\/)/.test(l.anh) ? `<img class="gtb-anh" src="${esc(l.anh)}" alt="${esc(l.ten)}" loading="lazy" decoding="async">` : ""); } });
      renderLessons();
    }).catch(() => { theoBuoiTai = null; alertStatus("Chưa tải được giáo trình theo buổi. Kiểm tra mạng rồi mở lại trang."); });
    return;
  }
  if (theoBuoiMail !== mail) { theoBuoi.quen(); theoBuoiMail = mail; }
  taiNoiDungBuoi();
  const g = gtBuoi;
  theoBuoi.capNhat({ ...g, goiY: theGoiY(theoSatCuaEm()?.goiY), tienDo: { buoi: myProgress.buoi || {}, buoiDang: myProgress.buoiDang || "", dangMon: myProgress.dangMon || {}, soLoi: myProgress.soLoi || {}, baitap: myProgress.baitap || {} }, moTay: (myFeedback || {})._mo || {}, giaoVien: isTeacher,
    lop: isTeacher ? roster.map(r => ({ uid: r.id, ten: r.ten || r.id, tienDo: progressAll[r.id] || {}, moTay: (feedbackAll[r.id] || {})._mo || {} })) : [] });
}
function luuBuoi(thay, traLai) {
  saveData(); renderTheoBuoi();
  Promise.resolve().then(() => timed("Lưu tiến độ", luuTienDo(thay))).catch(() => { traLai(); saveData(); renderTheoBuoi(); alertStatus("Chưa lưu được. Kiểm tra mạng rồi thử lại."); });
}
// Sổ lỗi: học viên tự tích lỗi bài của từng buổi
function ghiLoiBuoi(id, loi, co) {
  const sl = myProgress.soLoi = myProgress.soLoi || {}, b = sl[id] = { ...(sl[id] || {}) }, cu = b[loi] || false; co = co ? Date.now() : false; b[loi] = co;   // lưu thời điểm để biết lỗi nào mới lặp lại
  luuBuoi({ soLoi: { [id]: { [loi]: co } } }, () => { const x = (myProgress.soLoi || {})[id]; if (x && x[loi] === co) x[loi] = cu; });
}
function danhDauBuoiDang(ma, id) {
  const dm = myProgress.dangMon = myProgress.dangMon || {}, cu = dm[ma] || "", cuCu = myProgress.buoiDang || "";
  dm[ma] = id; if (ma === "hhcb") myProgress.buoiDang = id;   // trường cũ buoiDang vẫn dùng cho nhắc "có lịch mà chưa có bài"
  luuBuoi({ dangMon: { [ma]: id }, ...(ma === "hhcb" ? { buoiDang: id } : {}) }, () => { if (dm[ma] === id) { dm[ma] = cu; if (ma === "hhcb") myProgress.buoiDang = cuCu; } });
}

/* ---------- Quản lý: tự kiểm tra luật bảo mật trên Firebase có đúng bản mới không ---------- */
let svChecked = false;
async function checkRules() {
  const box = $("#sv-status"); if (!box) return;
  box.className = "sv-status"; box.textContent = "Đang kiểm tra máy chủ…";
  const ref = doc(db, "yeucau", mail);
  const mau = { vaiTro: "hocvien", gmail: mail, ten: "Phiếu thử", namSinh: 2010, sdt: "", sdtPh: "0900000000", truong: "", lopHoc: "",
    khuVuc: "", coso: "Bình Phú", chuongTrinh: "Vẽ cơ bản", khoi: "", namThi: "", mucTieu: "", ghiChu: "", guiLuc: Date.now() };
  let buoc = "Phiếu đăng ký";
  try {
    // Đừng ghi đè rồi xoá phiếu thật của quản lý nếu đang có một phiếu chờ duyệt.
    const phieuCu = await getDoc(ref);
    if (!phieuCu.exists()) { await setDoc(ref, mau); await deleteDoc(ref); }
    buoc = "Điểm danh";
    const ddRef = doc(db, "diemdanh", "_kiem-tra"); await setDoc(ddRef, { thu: "co" }); await deleteDoc(ddRef);
    buoc = "Việc cần làm";
    const cvRef = doc(db, "congviec", "_kiem-tra");
    await setDoc(cvRef, { ten: "Kiểm tra kết nối", nguoi: ["tatca"], trangThai: "chua", uuTien: "tb", luc: Date.now() });
    await deleteDoc(cvRef);
    buoc = "Báo sự cố";
    // Phiếu thử của lần kiểm tra trước có thể còn sót (đóng trang giữa chừng): dọn trước, nếu không lần ghi này bị tính là "sửa" và bị chặn oan
    const scRef = doc(db, "suco", "_kiem-tra"); await deleteDoc(scRef).catch(() => {}); await setDoc(scRef, { coSo: "thử", loai: "Khác", moTa: "thử", ai: mail, ten: "", luc: Date.now(), capNhat: Date.now(), trangThai: "moi" }); await deleteDoc(scRef);
    box.className = "sv-status ok"; box.textContent = "✓ Máy chủ hoạt động tốt: học viên gửi phiếu sẽ hiện ngay ở đây.";
  } catch (e) {
    const code = (e && e.code) || "";
    box.className = "sv-status bad";
    box.innerHTML = code === "permission-denied"
      ? `<b>⚠ Firebase từ chối thao tác kiểm tra</b>. Hãy kiểm tra tài khoản quản lý và luật đã Publish cho đúng dự án Firebase.
         <ol><li>Bấm <b>Sao chép luật mới</b>.</li><li>Bấm <b>Mở trang dán luật</b> → xoá hết chữ cũ trong khung → dán vào → bấm <b>Publish</b>.</li><li>Quay lại đây, bấm <b>Kiểm tra lại</b>.</li></ol><small>Bước bị chặn: ${esc(buoc)}.</small>
         <div class="ctas" style="margin-top:8px"><button class="btn primary small" type="button" id="sv-copy">Sao chép luật mới</button>
         <a class="btn small" target="_blank" rel="noopener" href="https://console.firebase.google.com/project/${esc(firebaseConfig.projectId)}/firestore/databases/-default-/rules">Mở trang dán luật</a>
         <button class="btn small" type="button" id="sv-retry">Kiểm tra lại</button></div><span class="status" id="sv-copy-st"></span>`
      : `<b>⚠ Chưa kết nối được máy chủ</b> (mã: ${esc(code || "không rõ")}). Kiểm tra mạng, hoặc xem Firestore Database đã được tạo chưa. <button class="btn small" type="button" id="sv-retry">Kiểm tra lại</button>`;
    if ($("#sv-retry")) $("#sv-retry").onclick = checkRules;
    if ($("#sv-copy")) {
      const luat = fetch("firestore.rules?v=" + Date.now()).then(r => r.text()).catch(() => "");
      $("#sv-copy").onclick = async () => {
        const t = await luat; const st = $("#sv-copy-st");
        if (!t) { st.textContent = "Chưa tải được luật. Thử lại."; return; }
        try { await navigator.clipboard.writeText(t); st.textContent = "Đã sao chép. Giờ bấm Mở trang dán luật."; }
        catch (err) { st.textContent = "Máy không cho sao chép tự động. Mở file firestore.rules trên GitHub để sao chép."; }
      };
    }
  }
}

/* ---------- Giáo viên: duyệt học viên ---------- */
function fmtDate(t) { return t ? new Date(t).toLocaleDateString("vi-VN") : ""; }
function renderRequests() {
  const n = requests.length;
  $("#req-count").textContent = n || ""; $("#req-count").hidden = !n;
  reqCount = n; updBadges();
  if (!n) { $("#requests").innerHTML = `<p class="muted">Không có yêu cầu nào đang chờ.</p>`; return; }
  const v = x => esc(x || "—");
  const line = (k, val) => val ? `<div><span class="muted">${k}:</span> ${esc(val)}</div>` : "";
  // Một dòng tóm tắt: chỉ những thứ cần để quyết định duyệt hay không
  const tomTat = r => (r.vaiTro === "giaovien"
    ? [r.coso]
    : [r.lopHoc, r.khoi, r.namThi && "thi " + r.namThi, r.coso, r.chuongTrinh]
  ).filter(Boolean).map(x => `<span>${esc(x)}</span>`).join("");
  // Số điện thoại bấm được để gọi hoặc lưu danh bạ
  const soDt = (so, nhan) => { const s = String(so || "").replace(/\D/g, ""); return s
    ? `<a class="req-sdt" href="tel:${esc(s)}">${esc(so)}<small>${esc(nhan)}</small></a>` : ""; };
  $("#requests").innerHTML = requests.map(boDauNQ).map(r => {
    const gv = r.vaiTro === "giaovien";
    return `<div class="req-item">
      <div class="req-head"><div class="req-ai"><b>${v(r.ten)}</b> <span class="chip ${gv ? "" : "ok"}">${gv ? "Giáo viên" : "Học viên"}</span>
        <span class="muted num">Gửi ${fmtDate(r.guiLuc)}</span>${gv ? "" : r.noiQuy ? `<span class="chip ok">Đã đồng ý nội quy</span>` : `<span class="chip warn">Chưa đồng ý nội quy</span>`}</div>
        <div class="req-nut"><button class="btn small" data-no="${esc(r.id)}">Từ chối</button><button class="btn small primary" data-ok="${esc(r.id)}">✓ ${gv ? "Duyệt giáo viên" : "Duyệt học viên"}</button></div></div>
      <p class="req-tom">${tomTat(r) || `<span class="muted">Chưa điền thông tin lớp</span>`}</p>
      <div class="req-lh">${soDt(r.sdtPh, "bố mẹ")}${soDt(r.sdt, gv ? "điện thoại" : "của em")}
        <span class="req-mail">${v(r.gmail)}</span></div>
      ${r.ghiChu ? `<p class="req-nhan">“${esc(r.ghiChu)}”</p>` : ""}
      <details class="req-them"><summary>Xem đầy đủ</summary>
        <div class="req-body">
          ${line("Gmail", r.gmail)}${line("Ngày sinh", r.ngaySinh ? hienNgaySinh(r.ngaySinh) : r.namSinh && "Năm " + r.namSinh)}${line("Trường thi dự kiến", r.truongThi)}${line("Cơ sở", r.coso)}${line("Lớp vẽ", r.chuongTrinh)}
          ${line(gv ? "Điện thoại" : "SĐT của em", r.sdt)}${line("SĐT bố mẹ", r.sdtPh)}
          ${line("Trường", [r.truong, r.lopHoc].filter(Boolean).join(" · "))}${line("Nhà ở", r.khuVuc)}
          ${line("Mục tiêu", [r.khoi, r.namThi, r.mucTieu].filter(Boolean).join(" · "))}${line("Lời nhắn", r.ghiChu)}
        </div></details>
      <label class="kc-wrap req-la"><span class="muted">Duyệt là <small>· quản lý xét chức vụ, người gửi không cần chọn đúng</small></span><select class="req-cv" data-cv="${esc(r.id)}" aria-label="Duyệt là">${["Học viên", ...CHUC_VU].map(c => `<option${c === (gv ? "Trợ giảng" : "Học viên") ? " selected" : ""}>${c}</option>`).join("")}</select></label>
      <label class="kc-wrap req-mon"><span class="muted">Môn phụ trách</span>${chonMonGV("req-mon-s", "", `data-mon="${esc(r.id)}"`)}</label>
      <div class="kc-wrap"><span class="muted">Cấp khoá học <small>· chọn trước khi bấm Duyệt, em sẽ thấy nút "Vào học" ở các khoá này</small></span>${oChonKhoa(r.id, khoaTuChuongTrinh(r.chuongTrinh))}</div></div>`;
  }).join("");
  $$("#requests [data-ok]").forEach(b => b.onclick = async () => {
    if (b.disabled) return; // đang duyệt: bỏ qua lần bấm thứ hai
    const goc = requests.find(x => x.id === b.dataset.ok); if (!goc) return; const r = boDauNQ(goc);
    const khoaHoc = khoaDaChon(r.id), la = ($(`[data-cv="${CSS.escape(r.id)}"]`) || {}).value || (r.vaiTro === "giaovien" ? "Trợ giảng" : "Học viên");
    if (la === "Học viên" && !r.noiQuy) return toast(`${r.ten} chưa đồng ý nội quy. Nhắc em mở web, vào Tài khoản, bấm đồng ý rồi duyệt.`, "err");
    const { id, ...data } = r, vaiTro = la === "Học viên" ? "hocvien" : "giaovien", cv = la; delete data.vaiTro;
    const batch = writeBatch(db);
    if (vaiTro === "giaovien") batch.set(doc(db, "giaovien", r.id), { ten: r.ten, gmail: r.gmail, sdt: r.sdt || "", coso: r.coso || "", ghiChu: r.ghiChu || "", chucVu: cv, mon: ($(`[data-mon="${CSS.escape(r.id)}"]`) || {}).value || "", duyetLuc: Date.now() });
    else batch.set(doc(db, "hocvien", r.id), { ...data, vaiTro: "hocvien", lop: r.chuongTrinh || r.lop || "", khoaHoc, duyetLuc: Date.now() });
    batch.delete(doc(db, "yeucau", r.id));
    const nhan = b.textContent, ok = `Đã duyệt ${r.ten}${vaiTro === "giaovien" ? " · " + cv : ""}. ${vaiTro === "giaovien" ? "Anh/chị" : "Em"} ấy mở lại web là vào được.`;
    const bo = () => { requests = requests.filter(x => x.id !== r.id); renderRequests(); };
    b.disabled = true; b.textContent = "Đang duyệt…";
    const p = timed("Duyệt " + r.ten, batch.commit());
    try {
      if (await choXacNhan(p) === "ok") { bo(); toast(ok); return; }
      b.textContent = "Mạng chậm, đang gửi…"; toast(CHO_MANG, "err");
      p.then(() => { bo(); toast(ok); }, () => { b.disabled = false; b.textContent = nhan; toast("Chưa duyệt được " + r.ten + ". Kiểm tra mạng rồi bấm lại.", "err"); });
    } catch (e) { b.disabled = false; b.textContent = nhan; toast("Chưa duyệt được " + r.ten + ". Kiểm tra mạng rồi bấm lại.", "err"); }
  });
  $$("#requests [data-no]").forEach(b => confirmButton(b, () => deleteDoc(doc(db, "yeucau", b.dataset.no)), "Bấm lần nữa để từ chối"));
  $$("#requests [data-cv]").forEach(sel => { const doi = () => { const the = sel.closest(".req-item"), nut = the && the.querySelector("[data-ok]"), kc = the && the.querySelector(".khoa-cap");
      if (nut) nut.textContent = sel.value === "Học viên" ? "✓ Duyệt học viên" : "✓ Duyệt · " + sel.value;
      if (kc) kc.closest(".kc-wrap").hidden = sel.value !== "Học viên";
      const mon = the && the.querySelector(".req-mon"); if (mon) mon.hidden = sel.value === "Học viên"; };
    sel.onchange = doi; doi(); });
}
/* ===== Thông tin học viên: khối, cơ sở, SĐT, trường thi; xin đổi tên (anh chị duyệt) ===== */
const TRUONG_THI = ["HAU", "MTCN", "HUCE", "SIS", "NUAE", "Khác"];
let doiTen = [], doiTenCuaToi = null, doiTenDaTai = "";
// Ngày thi theo TRƯỜNG THI DỰ KIẾN học viên đã chọn (lấy từ lịch thi LICH_THI).
// Hồ sơ dùng HUCE/SIS/NUAE; lịch thi dùng XD/QG/SP. Quy đổi trước khi đối chiếu.
// Trường Khác hoặc chưa chọn → null, dùng mốc chung theo khối.
function mocThiCuaToi() {
  const tt = myHv && !isTeacher && myHv.truongThi;
  if (!tt || namThiCua(myHv, NAM_THI) !== NAM_THI) return null;   // khoá sau: chưa có lịch trường, dùng mốc chung
  const kh = khoiOf(myHv);
  const maTruong = ({ HUCE: "XD", SIS: "QG", NUAE: "SP" })[tt] || tt;
  const ds = LICH_THI.map(e => ({ ...e, n: daysUntil(e.ngay) }))
    .filter(e => e.truong === maTruong && e.n >= 0).sort((a, b) => a.n - b.n);
  const hop = ds.find(e => kh && e.dot.includes(kh)) || ds[0];
  return hop ? { ...hop, truong: ({ XD: "HUCE", QG: "SIS", SP: "NUAE" })[hop.truong] || hop.truong } : null;
}
// Chữ ở góc trang đầu: nếu học viên đã chọn trường có lịch thi thì hiện theo trường đó
function capNhatBadgeThi() {
  const el = $("#hero-badge"); if (!el) return;
  // Học viên đang đăng nhập: chờ hồ sơ thật từ máy chủ (có trường thi) rồi mới đổi, tránh nhảy số qua lại
  if (mail && !isTeacher && !hvTuMayChu) return;
  const m = mocThiCuaToi();
  if (m) { datBadgeThi(m, m.truong); return; }
  if (mail && !isTeacher && myHv && namThiCua(myHv, NAM_THI) !== NAM_THI) { const ng = ngayThiHV(myHv); datBadgeThi({ ngay: ng, n: daysUntil(ng) }, "năm " + ng.slice(0, 4)); return; }
  const sap = LICH_THI.map(e => ({ ...e, n: daysUntil(e.ngay) })).filter(e => e.n >= 0).sort((a, b) => a.n - b.n)[0];
  if (sap) datBadgeThi(sap, "đầu tiên");
}
// Nhớ mốc thi để lần sau đoạn script trong index.html hiện số ngày ngay, không chờ tải xong web
function datBadgeThi(e, ten) {
  const el = $("#hero-badge"); if (el) el.textContent = `Còn ${e.n} ngày đến kỳ thi ${ten}`;
  store.set("lvkv-moc-thi", { ngay: e.ngay, ten });
}
// Thẻ "Nhận lời nhắn của anh về điện thoại" trong trang tài khoản học viên
function theDayTb() {
  const t = trangThaiDay();
  return `<div class="tk-hang"><div><b>Thông báo về điện thoại</b><span class="muted" id="hv-day-st" role="status">${t === "bat" ? "Đã bật trên máy này. Sáng và tối anh nhắn em." : "Nhắc nộp bài, lịch học, số ngày còn lại đến kỳ thi." + (t === "ios" ? " Trên iPhone: bấm Chia sẻ → Thêm vào Màn hình chính, mở web từ biểu tượng đó trước." : "")}</span></div>
    ${t === "bat" ? `<span class="chip ok">Đang bật</span>` : `<button class="btn small primary" type="button" id="hv-day"${t === "khong" ? " disabled" : ""}>Bật thông báo</button>`}</div>`;
}
function renderHvInfo() {
  capNhatBadgeThi();
  const box = $("#hv-info"); if (!box) return;
  if (!user || !approved || isAdmin || isTeacher || !myHv) { box.hidden = true; return; }
  if (db && doc && doiTenDaTai !== mail) { doiTenDaTai = mail; doiTenCuaToi = null; getDoc(doc(db, "doiten", mail)).then(s => { doiTenCuaToi = s.exists() ? s.data() : null; renderHvInfo(); }).catch(() => {}); }
  const tt = myHv.truongThi || "", dang = doiTenCuaToi, sang = document.documentElement.dataset.theme === "light";
  const thieu = [[!myHv.ngaySinh, "ngày sinh"], [!myHv.sdt, "số điện thoại"], [!myHv.khoi, "khối học"], [!tt, "trường thi"]].filter(x => x[0]).map(x => x[1]);
  const o = (ten, v, trong = "Chưa có") => `<div${v ? "" : ' class="thieu"'}><dt>${ten}</dt><dd>${esc(v || trong)}</dd></div>`;
  const cachVao = (user.providerData || []).map(p => p.providerId), coMK = !cachVao.length || cachVao.includes("password"), coGG = cachVao.includes("google.com"), noiGG = !coGG && !chanGoogle();
  box.hidden = false;
  box.innerHTML = `
    <section class="tk-khoi" aria-labelledby="tk-tt"><div class="tk-dau"><h3 id="tk-tt">Thông tin của em</h3><button class="btn small primary" type="button" id="hv-edit-info" aria-expanded="false" aria-controls="f-hv-info">Sửa thông tin</button></div>
      ${thieu.length ? `<p class="tk-thieu">Còn thiếu: <b>${thieu.join(", ")}</b>. Em bổ sung để anh chị nhắc lịch thi và liên hệ cho đúng.</p>` : ""}
      <dl class="hv-dl" id="hv-dl">${o("Họ tên", myHv.ten)}${o("Ngày sinh", myHv.ngaySinh ? hienNgaySinh(myHv.ngaySinh) : "")}${o("Số điện thoại", myHv.sdt)}${o("Khối học", myHv.khoi || khoiOf(myHv))}${o("Trường thi", tt)}</dl>
      <form class="hv-form" id="f-hv-info" novalidate hidden>
        <label>Ngày sinh<input id="hv-ngaysinh" type="date" autocomplete="bday" max="${ngayVietNam()}" value="${esc(myHv.ngaySinh || "")}">${myHv.ngaySinh ? "" : `<small class="muted">${myHv.namSinh ? "Đã có năm " + esc(myHv.namSinh) + ", em thêm ngày và tháng." : "Để lớp chúc mừng sinh nhật em."}</small>`}</label>
        <label>Số điện thoại của em<input id="hv-sdt" inputmode="tel" maxlength="15" autocomplete="tel" value="${esc(myHv.sdt || "")}" placeholder="VD: 0912345678"></label>
        <label>Khối học<select id="hv-khoi"><option value="">Chưa chọn</option>${["Khối H", "Khối V", "Cả H và V", "Cơ bản"].map(k => `<option${k === (myHv.khoi || "") ? " selected" : ""}>${k}</option>`).join("")}</select></label>
        <label>Trường thi dự kiến<select id="hv-truong-thi"><option value="">Chưa chọn</option>${TRUONG_THI.map(t => `<option${t === tt ? " selected" : ""}>${esc(t)}</option>`).join("")}</select></label>
        <div><button class="btn primary" type="submit">Lưu thay đổi</button> <button class="btn" type="button" id="hv-cancel-info">Hủy</button> <span class="status" id="hv-info-st" role="status"></span></div>
      </form>
      ${dang ? `<p class="muted tk-nho">Đã gửi yêu cầu đổi tên thành <b>${esc(dang.tenMoi)}</b>. Đang chờ anh chị duyệt.</p>`
        : `<details class="hv-doiten"><summary>Tên bị sai? Xin đổi họ tên</summary><form id="f-doiten" novalidate><label>Họ tên mới<input id="doiten-moi" maxlength="80" autocomplete="name" placeholder="Họ và tên đầy đủ" aria-describedby="doiten-hint"></label>
          <p class="muted hv-name-hint" id="doiten-hint">Anh chị duyệt xong thì tên mới hiện trên web.</p>
          <div class="hv-name-actions"><button class="btn" type="submit">Gửi yêu cầu đổi tên</button> <span class="status" id="doiten-st" role="status"></span></div></form></details>`}
    </section>
    <section class="tk-khoi" aria-labelledby="tk-lop"><div class="tk-dau"><h3 id="tk-lop">Lớp đang học</h3></div>
      <dl class="hv-dl">${o("Cơ sở", myHv.coso, "Chưa xếp")}${o("Lớp vẽ", myHv.chuongTrinh || myHv.lop, "Chưa xếp")}</dl>
      <p class="muted tk-nho">Phần này do anh chị xếp. Sai cơ sở hoặc lớp thì <a href="#lam-viec">nhắn anh chị</a> sửa.</p></section>
    <section class="tk-khoi" aria-labelledby="tk-cd"><div class="tk-dau"><h3 id="tk-cd">Cài đặt</h3></div>
      ${theDayTb()}
      <div class="tk-hang"><div><b>Giao diện</b><span class="muted">Đổi nền sáng hoặc tối</span></div><div class="tk-chon" role="group" aria-label="Giao diện"><button type="button" data-tk-nen="light" aria-pressed="${sang}">Sáng</button><button type="button" data-tk-nen="dark" aria-pressed="${!sang}">Tối</button></div></div>
      <p class="muted tk-nho">Hai cách đăng nhập dưới đây vào cùng một tài khoản. Có cả hai thì quên mật khẩu vẫn vào được.</p>
      <div class="tk-hang"><div><b>Google ${coGG ? '<span class="chip ok">Đã có</span>' : ""}</b><span class="muted" id="tk-gg-st" role="status">${coGG ? "Bấm “Vào bằng Google” là vào, không cần mật khẩu" : noiGG ? "Nối vào để lần sau vào một chạm" : "Mở web bằng Chrome hoặc Safari để nối Google"}</span></div>${noiGG ? `<button class="btn small" type="button" id="tk-gg">Nối Google</button>` : ""}</div>
      <div class="tk-hang"><div><b>Mật khẩu ${coMK ? '<span class="chip ok">Đã có</span>' : ""}</b><span class="muted" id="tk-mk-st" role="status">${coMK ? "Web gửi thư đổi mật khẩu vào Gmail của em" : "Đặt thêm để vào được cả khi mở web trong Zalo, Messenger"}</span></div><button class="btn small" type="button" id="tk-mk">${coMK ? "Đổi mật khẩu" : "Đặt mật khẩu"}</button></div>
    </section>`;
  box.querySelectorAll("[data-tk-nen]").forEach(b => b.onclick = () => { document.querySelector(`[data-theme-choice="${b.dataset.tkNen}"]`)?.click(); box.querySelectorAll("[data-tk-nen]").forEach(x => x.setAttribute("aria-pressed", x === b)); });
  if ($("#tk-mk")) $("#tk-mk").onclick = async e => { const b = e.currentTarget, st = $("#tk-mk-st"); b.disabled = true; st.textContent = "Đang gửi thư…";
    try { await guiThuMK(mail); st.textContent = `Đã gửi thư vào ${mail}. Mở Gmail (xem cả Thư rác), bấm link để đặt mật khẩu mới.`; }
    catch (er) { b.disabled = false; st.textContent = "Chưa gửi được thư. Kiểm tra mạng rồi bấm lại."; } };
  if ($("#tk-gg")) $("#tk-gg").onclick = async e => { const b = e.currentTarget, st = $("#tk-gg-st"), say = t => { st.textContent = t; }; b.disabled = true; say("Đang mở Google…");
    try { const kq = await linkWithPopup(auth.currentUser, ggMoi(mail)), g = (kq.user.providerData || []).find(p => p.providerId === "google.com");
      if (g && (g.email || "").toLowerCase() !== mail) { await unlink(kq.user, "google.com"); b.disabled = false; return say(`Em chọn nhầm Gmail khác. Bấm lại rồi chọn đúng ${mail}.`); }
      user = kq.user; store.set(LAST_CACH, "gg"); toast("Đã nối Google. Lần sau bấm “Vào bằng Google” là vào."); renderHvInfo(); }
    catch (er) { b.disabled = false; say(/credential-already-in-use|email-already-in-use/.test(er?.code) ? `Gmail đó đang thuộc tài khoản khác. Bấm lại rồi chọn đúng ${mail}.` : pwError(er)); } };
  const nutDay = $("#hv-day"); if (nutDay) nutDay.onclick = async () => {
    const st = $("#hv-day-st"); nutDay.disabled = true; st.textContent = "Đang bật…";
    try { await batDay({ FB, app, luu: dayTb => setDoc(doc(db, "tiendo", mail), { dayTb, capNhat: Date.now() }, { merge: true }) }); toast("Đã bật thông báo. Sáng và tối anh sẽ nhắn em ở đây."); renderHvInfo(); capNhatNhac(); }
    catch (e) { nutDay.disabled = false; st.textContent = ({ chan: "Em đã chặn thông báo. Mở cài đặt trình duyệt cho phép thông báo của web này rồi bấm lại.", ios: "Trên iPhone: bấm nút Chia sẻ → Thêm vào Màn hình chính, mở web từ biểu tượng đó rồi bấm lại.", khong: "Trình duyệt này chưa nhận được thông báo. Em thử Chrome nhé." })[e.message] || "Chưa bật được, em thử lại sau."; }
  };
  $("#hv-edit-info").onclick = () => {
    $("#f-hv-info").hidden = false; $("#hv-dl").hidden = true; $("#hv-edit-info").hidden = true;
    $("#hv-edit-info").setAttribute("aria-expanded", "true");
    $("#hv-ngaysinh").focus({ preventScroll: true });
  };
  $("#hv-cancel-info").onclick = () => { renderHvInfo(); $("#hv-edit-info").focus({ preventScroll: true }); };
  $("#f-hv-info").onsubmit = e => {
    e.preventDefault();
    const sdt = cleanPhone($("#hv-sdt").value), truongThi = $("#hv-truong-thi").value, khoi = $("#hv-khoi").value, st = $("#hv-info-st");
    if (sdt && !/^\d{9,11}$/.test(sdt)) { st.textContent = "Số điện thoại chưa đúng (9–11 số)."; return; }
    st.textContent = "Đang lưu…";
    const ngaySinh = $("#hv-ngaysinh").value;
    if (ngaySinh && !ngaySinhHopLe(ngaySinh)) { st.textContent = "Ngày sinh chưa hợp lệ hoặc nằm trong tương lai."; return; }
    if (!ngaySinh) { st.textContent = "Em cần điền đầy đủ ngày tháng năm sinh."; return; }
    const capNhat = { sdt, truongThi, khoi };
    if (ngaySinh) { capNhat.ngaySinh = ngaySinh; capNhat.namSinh = Number(ngaySinh.slice(0, 4)); }
    const b = writeBatch(db); b.update(doc(db, "hocvien", mail), capNhat);
    timed("Lưu thông tin học viên", b.commit()).then(() => { myHv = { ...myHv, ...capNhat }; saveSession(pendingReq); st.textContent = "Đã lưu."; toast("Đã lưu thông tin của em.");
      if (document.activeElement && box.contains(document.activeElement)) document.activeElement.blur();
      renderHvInfo();
      $("#hv-edit-info")?.focus({ preventScroll: true });
    })
      .catch(e => { st.textContent = e && e.code === "permission-denied"
        ? "Máy chủ chưa cho lưu: nhờ anh chị quản lý dán luật bảo mật mới (firestore.rules) một lần."
        : "Chưa lưu được. Kiểm tra mạng rồi bấm lại."; });
  };
  const fd = $("#f-doiten");
  if (fd) fd.onsubmit = e => {
    e.preventDefault();
    const moi = $("#doiten-moi").value.trim().replace(/\s+/g, " "), st = $("#doiten-st");
    if (moi.length < 2) { st.textContent = "Nhập họ và tên mới."; return; }
    st.textContent = "Đang gửi…";
    timed("Gửi yêu cầu đổi tên", setDoc(doc(db, "doiten", mail), { tenMoi: moi, tenCu: myHv.ten || "", luc: Date.now() }))
      .then(() => { doiTenCuaToi = { tenMoi: moi }; toast("Đã gửi yêu cầu. Anh chị duyệt xong tên sẽ đổi."); renderHvInfo(); })
      .catch(e => { st.textContent = e && e.code === "permission-denied"
        ? "Máy chủ chưa cho gửi: nhờ anh chị quản lý dán luật bảo mật mới (firestore.rules) một lần."
        : "Chưa gửi được. Kiểm tra mạng rồi bấm lại."; });
  };
}
function renderDoiTen() {
  const box = $("#doiten-list"), chip = $("#doiten-count"); if (!box) return;
  chip.hidden = !doiTen.length; chip.textContent = doiTen.length;
  box.innerHTML = doiTen.length ? doiTen.map(x => `<div class="req-item">
      <div class="req-head"><b>${esc(x.tenMoi)}</b> <span class="muted">đổi từ: ${esc(x.tenCu || "")}</span> <span class="muted num">Gửi ${fmtDate(x.luc)}</span></div>
      <div class="req-body"><div><span class="muted">Gmail:</span> ${esc(x.id)}</div></div>
      <div class="ctas" style="margin-top:12px"><button class="btn primary" data-doiten-ok="${esc(x.id)}">Duyệt đổi tên</button>
        <button class="btn" data-doiten-no="${esc(x.id)}">Từ chối</button></div></div>`).join("")
    : `<p class="muted">Không có yêu cầu đổi tên nào.</p>`;
  $$("#doiten-list [data-doiten-ok]").forEach(b => b.onclick = () => {
    const x = doiTen.find(y => y.id === b.dataset.doitenOk); if (!x) return;
    doiTen = doiTen.filter(y => y.id !== x.id); renderDoiTen();
    const bt = writeBatch(db); bt.update(doc(db, "hocvien", x.id), { ten: x.tenMoi }); bt.delete(doc(db, "doiten", x.id));
    timed("Đổi tên " + x.tenMoi, bt.commit()).then(() => toast(`Đã đổi tên thành ${x.tenMoi}.`))
      .catch(() => { doiTen.unshift(x); renderDoiTen(); toast("Chưa đổi được tên. Kiểm tra mạng rồi bấm lại.", "err"); });
  });
  $$("#doiten-list [data-doiten-no]").forEach(b => confirmButton(b, () => deleteDoc(doc(db, "doiten", b.dataset.doitenNo)), "Bấm lần nữa để từ chối"));
}
let rosterHet = false;   // bảng dài: dựng 20 bạn trước, bấm mới dựng hết
function renderRoster() {
  if (deSau("duyet", renderRoster)) return;
  if (!roster.length) { $("#roster").innerHTML = `<tbody><tr><td class="muted">Chưa có học viên nào được duyệt.</td></tr></tbody>`; return; }
  $("#roster").innerHTML = `<thead><tr><th>Học viên</th><th>Chương trình</th><th>Cơ sở</th><th>Điện thoại</th><th>Đã học</th><th>Ngày duyệt</th><th></th></tr></thead><tbody>` +
    (rosterHet ? roster : roster.slice(0, 20)).map(r => {
      const td = tienDoGT(khoaCuaHv(r), progressAll[r.id]);
      // Tên ở trên, Gmail + năm sinh ở dưới (một cột, tên không bị xuống dòng từng chữ)
      return `<tr class="hv-dong"><td class="hv-o"><b>${esc(r.ten || "(chưa có tên)")}</b>${chipNghi(r)}<small>${esc(r.gmail || r.id)}</small>${r.ngaySinh ? `<small class="num">Sinh ngày ${esc(hienNgaySinh(r.ngaySinh))}</small>` : r.namSinh ? `<small class="num">Sinh năm ${esc(r.namSinh)}</small>` : ""}</td><td data-l="Chương trình">${esc(r.chuongTrinh || r.lop)}${(() => { const k = khoaCuaHv(r); return `<details class="kc-gon" data-kcm="${esc(r.id)}"><summary><b class="num">${k.length}/${KHOA_GOC.length}</b> khoá${k.length ? ": " + esc(k.join(", ")) : ""} <span class="linkish">Sửa</span></summary></details>`; })()}</td><td data-l="Cơ sở">${esc(r.coso)}</td>
        <td data-l="Điện thoại" class="num">${[r.sdt && "HV: " + esc(r.sdt), r.sdtPh && "PH: " + esc(r.sdtPh)].filter(Boolean).join("<br>") || "–"}</td>
        <td data-l="Đã học" class="num">${td ? `${td.xong}/${td.tong} buổi` : "…"}</td><td data-l="Ngày duyệt" class="num">${fmtDate(r.duyetLuc)}</td>
        <td class="hv-nut">${nutNghi(r)}<button type="button" class="btn small" data-quenmk="${esc(r.id)}">Quên mật khẩu</button>${teachers.some(t => t.id === r.id) ? `<span class="chip ok">Đang là GV</span>` : `<button class="btn small" data-lengv="${esc(r.id)}">Trao quyền GV</button>`}</td></tr>`;
    }).join("") + (!rosterHet && roster.length > 20 ? `<tr class="hv-them"><td colspan="7" class="muted"><button type="button" class="btn small" id="roster-het">Xem đủ ${roster.length} học viên</button></td></tr>` : "") + `</tbody>`;
  if ($("#roster-het")) $("#roster-het").onclick = () => { rosterHet = true; renderRoster(); };
  $$("#roster [data-kcm]").forEach(d => d.addEventListener("toggle", () => { if (d.querySelector(".khoa-cap")) return; const r = roster.find(x => x.id === d.dataset.kcm); if (r) { d.insertAdjacentHTML("beforeend", oChonKhoa(r.id, khoaCuaHv(r))); d.querySelector(".khoa-cap").onchange = doiKhoa; } }));
  $$("#roster [data-nghi]").forEach(b => b.onclick = () => moChoNghi(b.dataset.nghi));
  $$("#roster [data-quenmk]").forEach(b => b.onclick = () => moGuiMK(b.dataset.quenmk));
  // Trao quyền giáo viên cho học viên (vẫn giữ hồ sơ học viên; gỡ quyền thì trở lại học viên)
  $$("#roster [data-lengv]").forEach(b => confirmButton(b, () => { const r = roster.find(x => x.id === b.dataset.lengv) || {};
    return setDoc(doc(db, "giaovien", b.dataset.lengv), { ten: r.ten || "", gmail: r.gmail || b.dataset.lengv, sdt: r.sdt || "", coso: r.coso || "", ghiChu: "Trao từ học viên", chucVu: "Trợ giảng", duyetLuc: Date.now() }); }, "Bấm lần nữa để trao quyền"));
  function doiKhoa() {
    const id = this.dataset.kc, r = roster.find(x => x.id === id), khoaHoc = khoaDaChon(id);
    if (!khoaHoc.length) { toast("Cần chọn ít nhất một khoá.", "err"); renderRoster(); return; }
    timed("Cấp khoá " + id, setDoc(doc(db, "hocvien", id), { khoaHoc }, { merge: true }))
      .then(() => toast(`Đã cập nhật khoá học cho ${(r && r.ten) || id}.`))
      .catch(() => { toast("Chưa lưu được. Kiểm tra mạng rồi chọn lại.", "err"); renderRoster(); });
  }
}

// Học viên nghỉ: gỡ khỏi lớp (giữ kết quả cũ, học lại thì duyệt lại là có đủ) hoặc xoá luôn dữ liệu học
const chipNghi = r => { const h = todayVN(), n = dangNghi(r, h), s = !n && sapNghi(r, h); return n || s ? `<span class="chip ${n ? "warn" : "line"} hv-tam">${esc(n ? nhanNghi(n) : nhanNghi(s).replace("Tạm nghỉ", "Sẽ nghỉ"))}${(n || s).lyDo ? ` · ${esc((n || s).lyDo)}` : ""}</span>` : ""; };
const nutNghi = r => `<button type="button" class="btn small" data-nghi="${esc(r.id)}">${dangNghi(r, todayVN()) ? "Đi học lại" : sapNghi(r, todayVN()) ? "Sửa lịch nghỉ" : "Cho nghỉ"}</button>`;
// Em nhắn quên mật khẩu: gửi thư giúp em, hoặc chép tin hướng dẫn. Không ai xem được mật khẩu của em.
function moGuiMK(id) {
  const x = roster.find(y => y.id === id); if (!x || !isAdmin) return;
  const m = String(x.gmail || id).toLowerCase(), tin = `Em mở ${location.origin}${location.pathname}#quen-mat-khau\n1. Gõ Gmail ${m}, bấm “Gửi thư đặt lại mật khẩu”.\n2. Mở Gmail (xem cả Thư rác), bấm link trong thư, gõ mật khẩu mới.\n3. Quay lại web đăng nhập.\nNhanh hơn: bấm “Vào bằng Google”, chọn đúng Gmail này là vào được luôn.`;
  const { el } = moHop(`<h3>${esc(x.ten || id)} quên mật khẩu?</h3><p class="muted">${esc(m)}</p>
    <div class="nghi-o"><b>Gửi thư giúp em</b><p>Web gửi thư vào Gmail của em. Em bấm link trong thư rồi tự đặt mật khẩu mới.</p><button type="button" class="btn primary" data-gui>Gửi thư đặt lại mật khẩu</button><p class="status" role="status" data-st></p></div>
    <div class="nghi-o"><b>Chép tin hướng dẫn</b><p>Dán vào Messenger hoặc Zalo để em tự làm.</p><p class="mk-tin" data-tin>${esc(tin).replace(/\n/g, "<br>")}</p><button type="button" class="btn" data-chep>Chép tin</button><p class="status" role="status" data-st2></p></div>
    <div class="nghi-o"><b>Em mất luôn Gmail?</b><p>Em tạo tài khoản bằng Gmail khác rồi anh chị duyệt. Kết quả ở Gmail cũ không tự chuyển sang.</p></div>
    <div class="hop-nut"><button type="button" class="btn" data-dong>Đóng</button></div>`, "Học viên quên mật khẩu"), st = el.querySelector("[data-st]");
  el.querySelector("[data-gui]").onclick = async e => { const b = e.currentTarget; b.disabled = true; st.classList.remove("err"); st.textContent = "Đang gửi…";
    try { await guiThuMK(m); st.textContent = "Đã gửi ✓ Nhắn em mở Gmail, xem cả Thư rác."; setTimeout(() => { b.disabled = false; b.textContent = "Gửi lại thư"; }, 6e4); }
    catch (er) { b.disabled = false; st.textContent = pwError(er); st.classList.add("err"); } };
  el.querySelector("[data-chep]").onclick = () => copyText(tin, el.querySelector("[data-st2]"), "Đã chép. Dán vào Messenger hoặc Zalo gửi em.", el.querySelector("[data-tin]"));
}
function moChoNghi(id) {
  const x = roster.find(y => y.id === id); if (!x || !isAdmin) return;
  const hom = todayVN(), dang = dangNghi(x, hom), cu = dang || sapNghi(x, hom);
  const { el, dong } = moHop(`<h3>${esc(x.ten || id)} nghỉ học?</h3><p class="muted">${esc(x.gmail || id)}${x.coso ? " · " + esc(x.coso) : ""}</p>
    <form class="nghi-o nghi-tam" id="f-tam"><b>${cu ? esc(nhanNghi(cu)) : "Tạm nghỉ"}</b><p>Em vẫn vào web được và giữ nguyên kết quả. Trong lúc nghỉ, web không điểm danh, không nhắc bài, không tính vắng hay nợ bài. Tới ngày học lại web tự đưa em vào danh sách.</p>
      ${cu ? `<button type="button" class="btn primary" data-lai>${dang ? "Đi học lại từ hôm nay" : "Bỏ lịch nghỉ này"}</button>` : ""}
      <div class="nghi-ngay"><label>Nghỉ từ ngày<input type="date" name="tu" required value="${esc(cu ? cu.tu : hom)}"></label><label>Ngày đi học lại<input type="date" name="den" value="${esc(cu ? cu.den : "")}"></label></div>
      <div class="nghi-nhanh" role="group" aria-label="Chọn nhanh ngày đi học lại"><button type="button" class="btn small" data-n="7">1 tuần</button><button type="button" class="btn small" data-n="14">2 tuần</button><button type="button" class="btn small" data-n="thang">Đầu tháng sau</button><button type="button" class="btn small" data-n="">Chưa hẹn ngày</button></div>
      <label>Lý do (nếu có)<input name="lyDo" maxlength="120" placeholder="VD: bận thi học kỳ" value="${esc(cu ? cu.lyDo || "" : "")}"></label>
      <button type="submit" class="btn${cu ? "" : " primary"}">${cu ? "Lưu thay đổi" : "Cho tạm nghỉ"}</button></form>
    <div class="nghi-o"><b>Gỡ khỏi lớp</b><p>Em không vào lớp học trên web được nữa và mất khỏi danh sách. Điểm danh, bài nộp, nhận xét vẫn giữ; em học lại thì duyệt lại là có đủ.</p><button type="button" class="btn" data-go>Gỡ khỏi lớp</button></div>
    <div class="nghi-o"><b>Xoá tài khoản</b><p>Gỡ khỏi lớp và xoá luôn điểm danh, nhận xét, tiến độ, không lấy lại được. Ảnh bài trên Drive vẫn còn.</p><button type="button" class="btn danger" data-xoa>Xoá tài khoản</button></div>
    <div class="hop-nut"><button type="button" class="btn" data-dong>Huỷ</button></div>`, "Học viên nghỉ học");
  const f = el.querySelector("#f-tam"), luu = async (ds, xong, nut) => { nut.disabled = true;
    try { await timed("Tạm nghỉ", setDoc(doc(db, "hocvien", id), { tamNghi: ds }, { merge: true })); const r = roster.find(y => y.id === id); if (r) r.tamNghi = ds; dong(); toast(xong); refreshStaffData(); }
    catch (e) { nut.disabled = false; toast("Chưa lưu được. Kiểm tra mạng rồi bấm lại.", "err"); } };
  f.querySelectorAll("[data-n]").forEach(b => b.onclick = () => { const tu = f.tu.value || hom, [y, m] = tu.split("-").map(Number);
    f.den.value = !b.dataset.n ? "" : b.dataset.n === "thang" ? `${m === 12 ? y + 1 : y}-${pad2(m % 12 + 1)}-01` : congNgay(tu, Number(b.dataset.n)); });
  f.onsubmit = e => { e.preventDefault(); const tu = f.tu.value, den = f.den.value;
    if (!tu) return toast("Chọn ngày bắt đầu nghỉ.", "err");
    if (den && den <= tu) return toast("Ngày đi học lại phải sau ngày bắt đầu nghỉ.", "err");
    if (den && den <= hom) return toast("Ngày đi học lại đã qua. Chọn ngày sau hôm nay.", "err");
    luu(datNghi(x, hom, { tu, den, lyDo: f.lyDo.value }), `${x.ten || "Em"} tạm nghỉ ${den ? `tới ${ngayVN(den)}` : "chưa hẹn ngày học lại"} ✓`, f.querySelector("[type=submit]")); };
  const lai = f.querySelector("[data-lai]"); if (lai) lai.onclick = () => luu(hocLai(x, hom), dang ? `${x.ten || "Em"} đi học lại từ hôm nay ✓` : "Đã bỏ lịch nghỉ ✓", lai);
  confirmButton(el.querySelector("[data-go]"), () => deleteDoc(doc(db, "hocvien", id)).then(() => dong()), "Bấm lần nữa để gỡ");
  confirmButton(el.querySelector("[data-xoa]"), async () => {
    await deleteDoc(doc(db, "hocvien", id));   // gỡ quyền vào lớp trước, phần sau có hỏng thì em cũng đã ra khỏi lớp
    const kq = await Promise.allSettled(["diemdanh", "nhanxet", "tiendo", "anhbaitap", "yeucau", "traodoi"].map(k => deleteDoc(doc(db, k, id))));
    dong(); if (kq.some(k => k.status === "rejected")) setTimeout(() => toast("Đã gỡ khỏi lớp, nhưng còn vài dữ liệu cũ chưa xoá được. Kiểm tra mạng hoặc luật bảo mật.", "err"), 100);
  }, "Bấm lần nữa để xoá hẳn");
}
function renderTeachers() {
  renderGiaoVien();
  renderRoster(); // cập nhật nút Trao quyền GV / chữ "Đang là GV" trong bảng học viên
  if (!teachers.length) { $("#teachers").innerHTML = `<tbody><tr><td class="muted">Chưa có giáo viên nào. Quản lý luôn có toàn quyền.</td></tr></tbody>`; return; }
  // tên trên, Gmail + SĐT dưới; điện thoại: mỗi người một thẻ, 2 ô chọn nằm cạnh nhau
  $("#teachers").innerHTML = `<thead><tr><th>Giáo viên</th><th>Chức vụ</th><th>Môn phụ trách</th><th>Cơ sở</th><th>Ngày duyệt</th><th></th></tr></thead><tbody>` +
    teachers.map(t => `<tr class="gv-dong"><td class="hv-o"><b>${esc(t.ten)}</b><small>${esc(t.gmail)}</small>${t.sdt ? `<small class="num">${esc(t.sdt)}</small>` : ""}</td>
      <td data-l="Chức vụ">${chonChucVu("gv-cv", t.chucVu, `data-gvcv="${esc(t.id)}"`)}</td><td data-l="Môn phụ trách">${chonMonGV("gv-mon", t.mon, `data-gvmon="${esc(t.id)}"`)}</td>
      <td data-l="Cơ sở">${esc(t.coso) || '<span class="muted">—</span>'}</td><td data-l="Ngày duyệt" class="num">${fmtDate(t.duyetLuc)}</td><td><button class="btn small" data-rmgv="${esc(t.id)}">Gỡ quyền</button></td></tr>`).join("") + `</tbody>`;
  $$("#teachers [data-rmgv]").forEach(b => confirmButton(b, () => deleteDoc(doc(db, "giaovien", b.dataset.rmgv)), "Bấm lần nữa để gỡ quyền"));
  $$("#teachers [data-gvmon]").forEach(sel => sel.onchange = () => { const cu = (teachers.find(t => t.id === sel.dataset.gvmon) || {}).mon || "";
    sel.disabled = true;
    timed("Đổi môn phụ trách", setDoc(doc(db, "giaovien", sel.dataset.gvmon), { mon: sel.value }, { merge: true }))
      .then(() => toast(sel.value ? "Đã đặt môn phụ trách: " + sel.value + "." : "Đã bỏ môn phụ trách."), () => { sel.value = cu; toast("Chưa đổi được môn. Kiểm tra mạng rồi thử lại.", "err"); })
      .finally(() => { sel.disabled = false; }); });
  $$("#teachers [data-gvcv]").forEach(sel => sel.onchange = () => { const cu = (teachers.find(t => t.id === sel.dataset.gvcv) || {}).chucVu || "Trợ giảng";
    sel.disabled = true;
    timed("Đổi chức vụ", setDoc(doc(db, "giaovien", sel.dataset.gvcv), { chucVu: sel.value }, { merge: true }))
      .then(() => toast("Đã đổi chức vụ thành " + sel.value + "."), () => { sel.value = cu; toast("Chưa đổi được chức vụ. Kiểm tra mạng rồi thử lại.", "err"); })
      .finally(() => { sel.disabled = false; }); });
}

/* ---------- Tài khoản quản lý: Gmail chủ lớp cấp quyền cho Gmail khác (bảng admins) ---------- */
const laChuLop = () => mail === ADMIN_EMAIL.toLowerCase() || quanLy.some(a => a.id === mail && a.chu === true);
function renderQuanLy() {
  const o = $("#ql-admin"); if (!o) return;
  if (!isAdmin) { o.innerHTML = ""; return; }
  if (quanLyLoi) { o.innerHTML = `<p class="muted">${quanLyLoi === "permission-denied" ? "Máy chủ chưa nhận luật bảo mật mới nên chưa cấp quyền quản lý được." : "Chưa tải được danh sách quản lý. Kiểm tra mạng rồi tải lại trang."}</p>`; return; }
  const goc = ADMIN_EMAIL.toLowerCase(), chu = laChuLop();
  const ds = [{ id: goc, ten: "", chu: true, goc: true }, ...quanLy.filter(a => a.id !== goc)];
  o.innerHTML = `<ul class="ql-ad">${ds.map(a => `<li><div><b>${esc(a.ten || a.id)}</b>${a.ten ? `<small>${esc(a.id)}</small>` : ""}</div><span class="chip ${a.chu ? "ok" : ""}">${a.goc ? "Chủ lớp · gốc" : a.chu ? "Chủ lớp · dự phòng" : "Quản lý"}</span>
      ${chu && !a.goc && a.id !== mail ? `<button type="button" class="btn small" data-rmql="${esc(a.id)}">Gỡ quyền</button>` : ""}</li>`).join("")}</ul>
    ${chu ? `<form id="f-ql"><div class="fgrid"><label for="ql-ad-mail">Gmail<input id="ql-ad-mail" type="email" required autocomplete="off" autocapitalize="none" placeholder="tenem@gmail.com"></label><label for="ql-ad-ten">Tên<input id="ql-ad-ten" maxlength="80" autocomplete="off" placeholder="VD: Gmail phụ của Bình"></label></div>
      <fieldset class="ql-ad-chon"><legend>Quyền</legend>
        <label><input type="radio" name="ql-ad-q" value="chu"><span><b>Chủ lớp dự phòng</b><small>Toàn quyền như Gmail gốc, cấp và gỡ được quản lý khác. Dành cho Gmail thứ hai của chính anh.</small></span></label>
        <label><input type="radio" name="ql-ad-q" value="ql" checked><span><b>Quản lý</b><small>Xem và sửa mọi dữ liệu lớp, kể cả bảng lương và số điện thoại. Không cấp quyền cho người khác được.</small></span></label></fieldset>
      <button class="btn primary" type="submit">Cấp quyền</button></form>` : `<p class="muted">Chỉ chủ lớp cấp hoặc gỡ được quyền quản lý.</p>`}`;
  $$("#ql-admin [data-rmql]").forEach(b => confirmButton(b, () => deleteDoc(doc(db, "admins", b.dataset.rmql)), "Bấm lần nữa để gỡ quyền"));
  const f = $("#f-ql"); if (!f) return;
  f.onsubmit = async e => {
    e.preventDefault();
    const id = $("#ql-ad-mail").value.trim().toLowerCase(), ten = $("#ql-ad-ten").value.trim(), laChu = f.querySelector('[name="ql-ad-q"]:checked').value === "chu", nut = f.querySelector("button[type=submit]");
    if (!/^[^@/\s]+@[^@/\s]+\.[^@/\s]+$/.test(id)) return toast("Gmail viết chưa đúng.", "err");
    if (id === goc || id === mail) return toast("Gmail này đã là chủ lớp rồi.", "err");
    if (!nut.dataset.chac) { nut.dataset.chac = 1; nut.textContent = `Bấm lần nữa: cấp cho ${id}`; f.oninput = () => { delete nut.dataset.chac; nut.textContent = "Cấp quyền"; f.oninput = null; }; return; }
    nut.disabled = true; nut.textContent = "Đang lưu…";
    try { await timed("Cấp quyền quản lý", setDoc(doc(db, "admins", id), { gmail: id, ten, chu: laChu, luc: Date.now(), nguoi: mail })); toast(`Đã cấp quyền cho ${id}. Đăng nhập web bằng Gmail đó là dùng được.`); renderQuanLy(); }
    catch (er) { nut.disabled = false; delete nut.dataset.chac; nut.textContent = "Cấp quyền"; toast(er && er.code === "permission-denied" ? "Máy chủ chưa cho phép. Cần đưa luật bảo mật mới lên trước." : "Chưa lưu được. Kiểm tra mạng rồi thử lại.", "err"); }
  };
}

function confirmButton(btn, act, ask = "Bấm lần nữa để xoá") {
  if (!btn) return;
  let armed = false, h; const label = btn.textContent;
  const disarm = () => { armed = false; btn.textContent = label; btn.classList.remove("armed"); };
  btn.onclick = () => {
    if (!armed) { armed = true; btn.textContent = ask; btn.classList.add("armed"); clearTimeout(h); h = setTimeout(disarm, 4000); return; }
    clearTimeout(h); disarm(); btn.disabled = true; btn.textContent = "Đang xử lý…";
    timed(label, act()).then(() => toast("Xong."), () => { btn.disabled = false; btn.textContent = label; toast("Chưa làm được. Kiểm tra mạng rồi thử lại.", "err"); });
  };
}

/* ================= Điểm danh, tiến độ & dự báo khả năng đỗ ================= */
const pad2 = n => String(n).padStart(2, "0");
function todayVN() {
  const now = new Date(); const vn = new Date(now.getTime() + (now.getTimezoneOffset() + 420) * 60000);
  return `${vn.getFullYear()}-${pad2(vn.getMonth() + 1)}-${pad2(vn.getDate())}`;
}
function caMacDinh() {
  const now = new Date(); const vn = new Date(now.getTime() + (now.getTimezoneOffset() + 420) * 60000);
  const h = vn.getHours() + vn.getMinutes() / 60;
  return h < 12.5 ? "sang" : h < 17.75 ? "chieu" : "toi";
}
const soDiem = x => { const n = parseFloat(String(x ?? "").replace(",", ".")); return isNaN(n) ? null : n; };
function khoiOf(hv) {
  const t = `${(hv && hv.khoi) || ""} ${(hv && (hv.chuongTrinh || hv.lop)) || ""}`;
  if (/kh[ốo]i\s*v/i.test(t)) return "Khối V";
  if (/kh[ốo]i\s*h|màu|cấp tốc/i.test(t)) return "Khối H";
  return "Cơ bản";
}
const ngayVN = iso => { const [y, m, d] = String(iso).split("-"); return `${Number(d)}/${Number(m)}/${y}`; };
const vnSo = n => Number(n).toLocaleString("vi-VN", { maximumFractionDigits: 2 });
const nf1 = n => Number(n).toLocaleString("vi-VN", { maximumFractionDigits: 1 });
// Gộp điểm danh + điểm bài tập thành các chỉ số, khả năng đỗ ước tính và lời khuyên.
function thongKe(dd, hv, fb) {
  const today = todayVN(), cach = (a, b) => (Date.parse(b) - Date.parse(a)) / 864e5;
  const keys = Object.keys(dd || {}).filter(k => /^\d{4}-\d{2}-\d{2}_/.test(k) && cach(k.slice(0, 10), today) >= 0 && (coMat(dd[k]) || !dangNghi(hv, k.slice(0, 10)))).sort();   // vắng / phép lỡ ghi trong lúc tạm nghỉ thì bỏ qua
  const dem = (arr, v) => arr.filter(k => v === "co" ? coMat(dd[k]) : dd[k] === v).length;
  const co = dem(keys, "co"), vang = dem(keys, "vang"), phep = dem(keys, "phep");
  const k28 = keys.filter(k => cach(k.slice(0, 10), today) < 28), k30 = keys.filter(k => cach(k.slice(0, 10), today) < 30);
  const trackedDays = keys.length ? Math.min(28, cach(keys[0].slice(0, 10), today) + 1) : 0;
  const span = Math.max(7, trackedDays - ngayTrongNghi(hv, congNgay(today, 1 - Math.max(1, trackedDays)), today).length);   // thời gian tạm nghỉ không kéo số buổi mỗi tuần xuống
  const co28 = dem(k28, "co"), records28 = k28.length;
  const perWeek = co28 / (span / 7);
  const c30 = dem(k30, "co"), v30 = dem(k30, "vang"), att = c30 + v30 ? c30 / (c30 + v30) : null;
  let streak = 0; for (let i = keys.length - 1; i >= 0; i--) { if (dotNghi(hv).some(n => n.tu > keys[i].slice(0, 10) && n.tu <= today)) break; if (dd[keys[i]] === "vang") streak++; else if (dd[keys[i]] === "phep") continue; else break; }
  const khoi = khoiOf(hv), gioCan = MUC_TIEU.gioCan[khoi] || 300, ngayThi = ngayThiHV(hv);
  const daysLeft = Math.max(0, daysUntil(ngayThi)), weeksLeft = Math.max(daysLeft / 7, 0.5);
  const gio = co * MUC_TIEU.gioMoiBuoi;
  const need = Math.max(0, (gioCan - gio) / MUC_TIEU.gioMoiBuoi / weeksLeft);
  // Lịch thực tế dùng số buổi nguyên, đồng thời giữ mức tối thiểu đã cấu hình của lớp.
  const suggested = daysLeft > 0 && need > 0 ? Math.ceil(Math.max(need, MUC_TIEU.buoiToiThieu)) : null;
  const projected = gio + perWeek * MUC_TIEU.gioMoiBuoi * weeksLeft;
  const readiness = Math.min(1, projected / gioCan);
  const ds = Object.values(fb || {}).filter(x => x && soDiem(x.diem) !== null).sort((a, b) => (b.luc || 0) - (a.luc || 0)).slice(0, 6).map(x => soDiem(x.diem));
  const avg = ds.length ? ds.reduce((a, b) => a + b, 0) / ds.length : null;
  const skill = avg === null ? 0.55 : Math.max(0, Math.min(1, (avg - 5) / (MUC_TIEU.diemDat + 1 - 5)));
  const pass = records28 ? Math.max(5, Math.min(95, Math.round(100 * (0.45 * readiness + 0.35 * skill + 0.2 * (att === null ? 0.6 : att))))) : null;
  let muc = "ok";
  if (records28 && (streak >= 2 || perWeek < MUC_TIEU.buoiToiThieu * 0.67)) muc = "bad";
  else if (records28 && (perWeek + 0.01 < need || perWeek < MUC_TIEU.buoiToiThieu || (avg !== null && avg < MUC_TIEU.diemDat))) muc = "warn";
  const loi = [];
  if (!keys.length) loi.push(["info", "Chưa có buổi điểm danh nào. Anh chị sẽ điểm danh sau mỗi buổi học, tiến độ của em hiện ở đây."]);
  if (streak >= 2) loi.push(["bad", `Em đã vắng ${streak} buổi liên tiếp. Đi học lại ngay buổi tới để không bị hổng bài nhé.`]);
  if (keys.length && !records28) loi.push(["info", "Chưa có điểm danh trong 4 tuần gần đây. Nhờ anh chị kiểm tra lại trước khi đánh giá số buổi đi học."]);
  if (keys.length && daysLeft === 0) loi.push(["info", "Đã đến ngày thi mục tiêu. Nhờ anh chị cập nhật lịch học tiếp theo."]);
  else if (keys.length && need === 0) loi.push(["ok", "Em đã đủ số giờ học mục tiêu. Tiếp tục luyện bài theo hướng dẫn của anh chị."]);
  else if (records28) loi.push([perWeek + 0.01 < suggested ? "warn" : "ok", `4 tuần qua đã ghi nhận em đi ${co28} buổi. Lịch học đề xuất: ${suggested} buổi/tuần, dựa trên số giờ còn thiếu và mức tối thiểu của lớp. Trao đổi với anh chị để sắp xếp lịch phù hợp.`]);
  if (avg !== null && avg < MUC_TIEU.diemDat) loi.push(["warn", `Điểm bài tập gần đây trung bình ${nf1(avg)}, mục tiêu ${nf1(MUC_TIEU.diemDat)}. Làm đủ bài về nhà và hỏi anh chị chỗ chưa vững.`]);
  else if (avg !== null) loi.push(["ok", `Điểm bài tập trung bình ${nf1(avg)} — vượt mục tiêu ${nf1(MUC_TIEU.diemDat)}. Tiếp tục luyện đề theo thời gian thi thật.`]);
  if (daysLeft <= 60 && daysLeft > 0) loi.push(["warn", `Chỉ còn ${daysLeft} ngày. Giai đoạn nước rút: mỗi buổi nghỉ là mất một bài luyện đề.`]);
  return { keys, co, vang, phep, co28, records28, trackedDays, span, perWeek, att, streak, khoi, gioCan, ngayThi, daysLeft, gio, need, suggested, readiness, avg, pass, muc, loi };
}
const MUC_TEN = { ok: "Tốt", warn: "Cần nhắc", bad: "Báo động" };
function lichHocDeXuat(t) {
  if (!t.keys.length) return "Chưa đủ dữ liệu để đề xuất lịch";
  if (!t.daysLeft) return "Cần cập nhật lịch sau ngày thi mục tiêu";
  if (!t.need) return "Đã đủ giờ mục tiêu · tiếp tục luyện bài";
  return `Đề xuất: ${t.suggested} buổi/tuần`;
}
const timTen = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().trim().replace(/\s+/g, " ");
// Điểm danh: có mặt = Có mặt / Đi muộn / Học bù. Mỗi học viên một trạng thái cho mỗi (ngày, ca) nên không thể điểm danh trùng;
// "cs:<ngày_ca>" ghi cơ sở thực tế học (học bù / chuyển cơ sở), "gc:<ngày_ca>" là ghi chú của anh chị.
const DD_TT = [["co", "Có mặt"], ["muon", "Muộn"], ["phep", "Phép"], ["vang", "Vắng KP"], ["bu", "Học bù"]];
const coMat = v => v === "co" || v === "muon" || v === "bu";
const csHoc = (r, key) => (diemdanhAll[r.id] || {})["cs:" + key] || r.coso || "";
// học viên thuộc danh sách cơ sở cs của ca key: đã điểm danh ở cs, hoặc chưa điểm danh nơi khác và cơ sở gốc là cs
const thuocCS = (r, cs, key) => thuocDanhSachCa(r, diemdanhAll[r.id], cs, key);
// Đang tạm nghỉ thì không nằm trong danh sách ca, trừ khi anh chị đã điểm danh hoặc tự thêm em vào ca đó
function nghiCa(r, key) { const d = diemdanhAll[r.id] || {}; return !d[key] && !(d["ds:" + key] && d["ds:" + key] !== GO_KHOI_CA) && dangNghi(r, key.slice(0, 10)); }
function hocVienDiemDanh(cs, search, sort, key) {
  const words = timTen(search).split(" ").filter(Boolean);
  return roster.filter(r => thuocCS(r, cs, key) && !nghiCa(r, key) && words.every(w => timTen(r.ten).includes(w)))
    .map(r => ({ r, t: thongKe(diemdanhAll[r.id], r, feedbackAll[r.id]) }))
    .sort((a, b) => {
      const name = soSanhTenHocVien(a.r, b.r);
      if (sort === "least" || sort === "most") return Number(!a.t.records28) - Number(!b.t.records28)
        || (sort === "least" ? a.t.co28 - b.t.co28 : b.t.co28 - a.t.co28) || name;
      if (sort === "attention") return Number(!a.t.records28) - Number(!b.t.records28)
        || ({ bad: 0, warn: 1, ok: 2 }[a.t.muc] - { bad: 0, warn: 1, ok: 2 }[b.t.muc]) || a.t.co28 - b.t.co28 || name;
      return name;
    });
}
function tinNhanPhuHuynh(r, t) {
  const start = new Date(Date.parse(todayVN()) - 27 * 864e5).toISOString().slice(0, 10);
  const intro = `Lớp Vẽ Thạch Thất gửi phụ huynh em ${r.ten}: `;
  if (!t.records28) return intro + `Lớp chưa có dữ liệu điểm danh của em trong 4 tuần qua (${ngayVN(start)}–${ngayVN(todayVN())}), nên chưa kết luận được số buổi em đi học. Lớp sẽ kiểm tra lại và trao đổi với bố mẹ ạ.`;
  return intro + `Trong 4 tuần qua (${ngayVN(start)}–${ngayVN(todayVN())}), lớp ghi nhận em đi học ${t.co28} buổi.`
    + (t.trackedDays < 28 ? ` Dữ liệu mới được theo dõi trong ${t.trackedDays} ngày gần đây.` : "")
    + (t.streak >= 2 ? ` Em đã vắng ${t.streak} buổi liên tiếp không tính các buổi nghỉ phép.` : "")
    + (t.daysLeft > 0 ? ` Còn ${t.daysLeft} ngày đến ngày thi mục tiêu (${ngayVN(t.ngayThi)}).` : " Đã đến ngày thi mục tiêu; anh chị sẽ cập nhật lịch học tiếp theo.")
    + (t.suggested !== null ? ` Lớp đề xuất em học ${t.suggested} buổi/tuần để bổ sung số giờ còn thiếu và duy trì việc luyện tập.`
      : t.need === 0 ? " Em đã đủ số giờ học mục tiêu và tiếp tục luyện bài theo hướng dẫn của anh chị." : "")
    + (t.avg !== null ? ` Điểm bài tập gần đây trung bình ${nf1(t.avg)}/10.` : "")
    + " Bố mẹ cùng lớp trao đổi để sắp xếp lịch học phù hợp cho em nhé. Cảm ơn bố mẹ!";
}
function renderMyProg() {
  capNhatHocTapTroLy();
  const box = $("#my-prog"); if (!box) return;
  box.hidden = isTeacher || !approved;
  if (box.hidden) return;
  const t = thongKe(myDiemdanh, myHv, myFeedback);
  const pct = Math.min(100, Math.round(t.gio / t.gioCan * 100));
  const tuan = [...Array(8)].map((_, i) => 7 - i); // 8 tuần gần nhất
  const today = todayVN();
  const dots = tuan.map(w => {
    const ks = t.keys.filter(k => { const d = (Date.parse(today) - Date.parse(k.slice(0, 10))) / 864e5; return d >= w * 7 && d < (w + 1) * 7; });
    return `<div class="wk"><div>${ks.map(k => `<i class="${coMat(myDiemdanh[k]) ? "co" : esc(myDiemdanh[k])}" title="${ngayVN(k.slice(0, 10))}"></i>`).join("") || "<i class='none'></i>"}</div><span>${w === 0 ? "Tuần này" : w + "t trước"}</span></div>`;
  }).join("");
  box.innerHTML = theRank(tinhRank(myDiemdanh, myProgress, myFeedback, (myHv && myHv.ten) || (user && user.displayName))) + theThanhTuu(tinhThanhTuu(myDiemdanh, myProgress, myFeedback, (myHv && myHv.ten) || (user && user.displayName), homework)) + `
    <div class="mp-head">
      <div><p class="eyebrow">Tiến độ của em · ${esc(t.khoi)}</p>
        <h3>Còn <b class="num">${mocThiCuaToi()?.n ?? t.daysLeft}</b> ngày đến kỳ thi <span class="muted">(${ngayVN(mocThiCuaToi()?.ngay ?? t.ngayThi)}${mocThiCuaToi() ? " · " + esc(mocThiCuaToi().truong) : ""})</span></h3></div>
      <div class="mp-gauge ${t.muc}" style="--p:${t.pass ?? 0}"><b class="num">${t.pass === null ? "–" : t.pass + "%"}</b><span>khả năng đỗ<br>ước tính</span></div>
    </div>
    <div class="mp-stats">
      <div><span>Giờ đã học <small>(tính theo buổi đã điểm danh)</small></span><b class="num">${t.gio}<small>/${t.gioCan} giờ</small></b><div class="bar"><i style="width:${pct}%"></i></div></div>
      <div><span>Đã đi học trong 4 tuần</span><b class="num">${t.records28 ? t.co28 + " buổi" : "–"}</b><div class="mp-study-plan">${t.records28 ? esc(lichHocDeXuat(t)) : "Chưa có điểm danh trong 4 tuần"}</div></div>
      <div><span>Chuyên cần 30 ngày</span><b class="num">${t.att === null ? "–" : Math.round(t.att * 100) + "%"}</b></div>
      <div><span>Điểm bài tập TB</span><b class="num">${t.avg === null ? "–" : nf1(t.avg)}<small> · mục tiêu ${nf1(MUC_TIEU.diemDat)}</small></b></div>
    </div>
    <ul class="mp-advice">${t.loi.map(([k, x]) => `<li class="${k}">${esc(x)}</li>`).join("")}</ul>
    <div class="mp-dots" aria-label="Điểm danh 8 tuần gần nhất">${dots}</div>
    <p class="mp-note">Chấm xanh: có mặt · đỏ: vắng · xám: nghỉ phép. Khả năng đỗ là ước tính từ chuyên cần, giờ học và điểm bài tập, tự cập nhật sau mỗi buổi — không phải cam kết.</p>`;
}
// Bấm một nút điểm danh: đổi ngay nút và số tổng, không vẽ lại cả danh sách. Danh sách vẽ lại một lần khi tay đã ngừng bấm.
let ddLoat = null;   // lượt "Cả lớp có mặt" vừa ghi, để hoàn tác
let ddXem = null, ddHen = 0, ddBam = 0, ddDu = "";   // ddDu: ca đang xem đủ cả lớp
let ddGon = null;   // {gon: đang lọc, gonDuoc: ca có đủ dữ liệu để lọc, tong, chuaBiet}
// Chỉ giữ em hay học ca này. Ca chưa từng điểm danh thì chưa biết ai hay học, hiện cả lớp; đang gõ tìm thì tìm trong cả lớp.
function locHayHoc(rows, key, cs, search) {
  const loai = new Map(rows.map(x => [x.r.id, hayHocCa(diemdanhAll[x.r.id], progressAll[x.r.id], key)]));
  const tim = !!timTen(search), biet = [...loai.values()].includes("da"), giu = rows.filter(x => loai.get(x.r.id));
  const gonDuoc = biet && !tim && giu.length < rows.length, gon = gonDuoc && ddDu !== key + cs;
  ddGon = { gon, gonDuoc, tong: rows.length, chuaBiet: !biet && !tim && rows.length > 20 && staffReady.has("attendance") };
  return gon ? giu : rows;
}
function tongDD(ds, key, cs) {
  const val = r => (diemdanhAll[r.id] || {})[key], n = v => ds.filter(r => val(r) === v && (!cs || csHoc(r, key).includes(cs))).length;
  const noiKhac = r => cs && val(r) && !csHoc(r, key).includes(cs), daDD = ds.filter(r => val(r) && !noiKhac(r)).length;
  const g = ddGon || {}, dau = g.gon ? `<b>${ds.length}</b> em hay học ca này <button type="button" class="linkish" data-dd-du="1">Xem đủ ${g.tong} em</button>`
    : `Đang hiển thị <b>${ds.length}</b>/${roster.length} học viên${g.gonDuoc ? ` <button type="button" class="linkish" data-dd-du="">Chỉ hiện em hay học ca này</button>` : ""}`;
  return `<span class="dds-t">${dau}</span>` + (g.chuaBiet ? `<span class="dds-t dds-moi">Ca này chưa có lần điểm danh nào nên web hiện cả lớp. Điểm danh xong hôm nay, tuần sau web chỉ hiện các em hay học ca này.</span>` : "") + (ds.length ? `<span class="dds co"><b class="num">${n("co") + n("muon") + n("bu")}</b>Có mặt${n("muon") ? ` · ${n("muon")} muộn` : ""}${n("bu") ? ` · ${n("bu")} bù` : ""}</span><span class="dds vang"><b class="num">${n("vang")}</b>Vắng KP</span><span class="dds phep"><b class="num">${n("phep")}</b>Phép</span><span class="dds chua"><b class="num">${ds.length - daDD - ds.filter(noiKhac).length}</b>Còn lại</span>` : "");
}
function henVeDD() { clearTimeout(ddHen); ddHen = setTimeout(renderAttend, Math.max(0, 1300 - (Date.now() - ddBam))); }
function vaDD(id, key, v) {
  const b = document.querySelector(`#dd-list [data-dd="${CSS.escape(id)}"][data-v="${v}"]`); if (!b || !ddXem || ddXem.key !== key) return renderAttend();
  b.parentElement.querySelectorAll("[data-dd]").forEach(x => x.setAttribute("aria-pressed", x === b));
  const tam = $("#dd-sum .dd-tam"); $("#dd-sum").innerHTML = tongDD(ddXem.ds, key, ddXem.cs); if (tam) $("#dd-sum").append(tam);
  ddBam = Date.now(); henVeDD();
}
function renderAttend() {
  try { renderQL(); } catch (e) { console.warn(e); }
  if (!isTeacher || !$("#dd-list") || deSau("diem-danh", renderAttend)) return;
  const ngay = $("#dd-ngay").value || todayVN(), ca = $("#dd-ca").value || caMacDinh();
  const khoa = khoaDD(ngay, ca), cs = $("#dd-cs").value; // anh chị không được phân công ca này: không hiện danh sách
  const key = `${ngay}_${ca}`;
  const search = $("#dd-search").value;
  const rows = khoa ? [] : locHayHoc(hocVienDiemDanh(cs, search, $("#dd-sort").value, key), key, cs, search);
  if (khoa) ddGon = null;
  const ds = rows.map(x => x.r);
  const val = r => (diemdanhAll[r.id] || {})[key];
  // nơi khác đã điểm danh em này trong ca này → khoá ở đây (không điểm danh trùng giữa hai cơ sở)
  const noiKhac = r => cs && val(r) && !csHoc(r, key).includes(cs) ? csHoc(r, key) : "";
  const daDD = ds.filter(r => val(r) && !noiKhac(r)).length;
  const lopNghi = ngayNghi.includes(ngay);
  $("#dd-phan").innerHTML = (lopNghi ? `<p class="dd-bao warn">${esc(ngayVN(ngay))} lớp nghỉ. Web không nhắc điểm danh, không nhắc đi học ngày này.</p>` : "")
    + (isAdmin ? `<button type="button" class="btn small" id="dd-nghi" aria-pressed="${lopNghi}">${lopNghi ? "Bỏ ngày nghỉ" : "Lớp nghỉ ngày này"}</button>` : "")
    + (ngay === todayVN() ? vanHanhM?.theChamCong?.(ca) || "" : "")
    + phanCongDD(ngay, ca, cs, daDD)
    + (!khoa ? `<button type="button" class="btn small dd-them" id="dd-them-hv">＋ Thêm học viên vào ca</button>` : "");
  // Tổng kết ca đang chọn: chia ô rõ ràng thay vì một dòng chữ dài
  $("#dd-sum").innerHTML = tongDD(ds, key, cs);
  { const tam = khoa ? [] : roster.filter(r => thuocCS(r, cs, key) && nghiCa(r, key)).sort(soSanhTenHocVien);
    if (tam.length) $("#dd-sum").insertAdjacentHTML("beforeend", `<details class="dd-tam"><summary>${tam.length} bạn tạm nghỉ</summary><ul>${tam.map(r => `<li><b>${esc(r.ten)}</b> <span class="muted">${esc(nhanNghi(nghiCa(r, key)))}</span></li>`).join("")}</ul></details>`); }
  $("#dd-phan").querySelectorAll(".bc-bao [data-x]").forEach(b => b.onclick = () => vanHanhM.lamChamCong(b.dataset.x, b.dataset.id, b));
  if ($("#dd-nghi")) $("#dd-nghi").onclick = e => doiNgayNghi(ngay, e.currentTarget);
  const empty = khoa ? "Ca này anh/chị không được phân công dạy." : roster.length ? "Không tìm thấy học viên phù hợp. Thử đổi tên tìm kiếm hoặc cơ sở." : "Chưa có học viên nào được duyệt.";
  $("#dd-list").classList.toggle("dd-doc", rows.length > 20);   // điện thoại: đông quá 20 em thì xếp dọc cho nhanh, ít thì vuốt từng em
  $("#dd-list").innerHTML = rows.length ? rows.map(({ r, t }) => `<li class="dd-hv"><div><b>${esc(r.ten)}</b> ${(t2 => huyHieu(t2.r, t2.i, "xs", r.ten))(tinhRank(diemdanhAll[r.id], progressAll[r.id], feedbackAll[r.id], r.ten))}<span class="muted">${esc([r.chuongTrinh || r.lop, r.coso].filter(Boolean).join(" · "))}</span><span class="dd-history">${t.records28 ? `Đã đi ${t.co28} buổi trong 4 tuần` : "Chưa có điểm danh trong 4 tuần"}</span>${baoCuaEm(r, ngay, ca)}${(diemdanhAll[r.id] || {})["gc:" + key] ? `<span class="dd-gc">📝 ${esc(diemdanhAll[r.id]["gc:" + key])}</span>` : ""}</div>
    ${noiKhac(r) ? `<span class="chip">Đã điểm danh tại ${esc(noiKhac(r))}</span>` : `<div class="dd-nut"><div class="seg seg5" role="group" aria-label="Điểm danh ${esc(r.ten)}">${DD_TT.map(([v, t]) =>
      `<button type="button" class="${v}" data-dd="${esc(r.id)}" data-v="${v}" aria-pressed="${val(r) === v}">${t}</button>`).join("")}</div><button type="button" class="linkish" data-gc="${esc(r.id)}">${(diemdanhAll[r.id] || {})["gc:" + key] ? "Sửa ghi chú" : "Ghi chú"}</button></div>`}${!khoa ? `<button type="button" class="dd-go" data-dd-go="${esc(r.id)}" aria-label="Gỡ ${esc(r.ten)} khỏi ca này" title="Chỉ gỡ khỏi ca, giữ nguyên hồ sơ">×</button>` : ""}</li>`).join("")
    : `<li class="muted">${empty}</li>`;
  $$("#dd-list [data-dd]").forEach(b => b.onclick = () => { ghiDiemDanh([b.dataset.dd], key, b.dataset.v, cs); ddTiep(b); });
  ddVuot();
  $$("#dd-list [data-gc]").forEach(b => b.onclick = () => ghiChuDD(b.dataset.gc, key));
  { const cho = khoa ? [] : ds.filter(r => !val(r) && (progressAll[r.id]?.hoiDi || {})[key] === "co").map(r => r.id);
    if (cho.length) { const b = document.createElement("button"); b.type = "button"; b.className = "btn small primary dd-them"; b.textContent = `✓ Duyệt ${cho.length} bạn báo đã đến`; b.onclick = () => ghiDiemDanh(cho, key, "co", cs); $("#dd-phan").append(b); } }
  // Cả lớp có mặt: chỉ khi danh sách đúng là của ca này. Ca chưa có lịch sử thì web hiện cả lớp, ghi một loạt sẽ sai XP và công.
  { const g = ddGon || {}, con = !khoa && !lopNghi && !timTen(search) && ngay <= todayVN() && staffReady.has("attendance") && (g.gon || !g.gonDuoc && rows.length <= 20)
      ? ds.filter(r => !val(r) && (progressAll[r.id]?.hoiDi || {})[key] !== "nghi").map(r => r.id) : [];
    const hoan = ddLoat?.key === key ? ddLoat.ids.filter(id => (diemdanhAll[id] || {})[key] === "co") : [];
    const nut = (chu, lam, id) => { const b = document.createElement("button"); b.type = "button"; b.className = "btn small dd-them"; b.id = id; b.textContent = chu; b.onclick = () => lam(b); $("#dd-phan").append(b); };
    if (con.length > 1) nut(daDD ? `${con.length} em còn lại có mặt` : `Cả lớp có mặt (${con.length})`, b => {
      if (!b.dataset.chac) { b.dataset.chac = "1"; b.textContent = `Bấm lại để ghi ${con.length} em có mặt`; return; }
      ddLoat = { key, ids: con }; ghiDiemDanh(con, key, "co", cs); toast(`Đã ghi ${con.length} em có mặt. Em nào vắng thì chạm lại vào tên em đó.`); }, "dd-ca-lop");
    if (hoan.length) nut(`Hoàn tác ${hoan.length} em vừa ghi`, () => { ddLoat = null; boDiemDanh(hoan, key); }, "dd-hoan"); }
  $("#dd-them-hv")?.addEventListener("click", () => moThemHocVienCa(key, cs));
  $$("#dd-list [data-dd-go]").forEach(b => b.onclick = () => moGoHocVienCa(b.dataset.ddGo, key));
  const bu = $("#dd-bu-them"); if (bu) bu.onclick = () => { const t = $("#dd-bu-tim").value.trim(), hv = roster.find(x => `${x.ten} · ${x.gmail || x.id}` === t);
    if (!hv) return toast("Chọn học viên trong danh sách gợi ý.", "err"); $("#dd-bu-tim").value = ""; ghiDiemDanh([hv.id], key, "bu", cs); };
  const xong = $("#dd-xong"); if (xong) xong.onclick = () => xongDiemDanh(xong.dataset.id, xong);
  ddXem = { ds, key, cs };
  if (!staffReady.has("attendance") && !Object.keys(diemdanhAll).length) {
    $("#dd-sum").innerHTML = '<span class="muted" role="status">Đang tải điểm danh…</span>';
    $("#dd-list").innerHTML = '<li class="muted" role="status">Đang tải điểm danh của ca này…</li>';
  }
  // Bảng chuyên cần & dự báo: trùng số liệu với trang Quản lý nên để gập, mở ra mới tính
  const oXem = $("#dd-watch-o"); oXem.ontoggle = () => { if (oXem.open) renderAttend(); }; if (!oXem.open) return;
  $("#dd-watch").innerHTML = rows.length ? `<div class="dw-wrap"><table class="dw" aria-describedby="dd-watch-note"><thead><tr><th>Học viên</th><th>Số buổi &amp; lịch đề xuất</th><th>Vắng liền</th><th>Giờ học</th><th>Dự báo đỗ</th><th></th></tr></thead><tbody>${rows.map(({ r, t }) => `
      <tr class="${t.records28 ? t.muc : ""}"><td><b>${esc(r.ten)}</b><br><span class="muted">${esc(t.khoi)} · thi ${ngayVN(t.ngayThi)}</span></td>
      <td class="num dw-study"><b>${t.records28 ? `Đã đi: ${t.co28} buổi / 4 tuần` : "Chưa có điểm danh trong 4 tuần"}</b>
        ${t.records28 && t.trackedDays < 28 ? `<span class="muted">Mới theo dõi ${t.trackedDays} ngày</span>` : ""}
        <span>${esc(lichHocDeXuat(t))}</span></td>
      <td class="num">${t.streak || "–"}</td>
      <td class="num">${t.gio}/${t.gioCan}</td>
      <td><span class="pill ${t.pass === null ? "" : t.muc}">${t.pass === null ? "Chưa có dữ liệu" : t.pass + "% · " + MUC_TEN[t.muc]}</span></td>
      <td><button type="button" class="btn small" data-msg="${esc(r.id)}">Chép tin nhắn</button></td></tr>`).join("")}</tbody></table></div>`
    : `<p class="muted">${empty}</p>`;
  $$("#dd-watch [data-msg]").forEach(b => b.onclick = () => {
    const x = rows.find(o => o.r.id === b.dataset.msg); if (!x) return;
    const { r, t } = x;
    const msg = tinNhanPhuHuynh(r, t);
    const hien = () => { // máy không cho chép tự động: hiện sẵn tin nhắn để bấm giữ chép
      $$("#dd-watch .dd-msg-row").forEach(row => row.remove());
      const ta = document.createElement("textarea"); ta.id = "dd-msg"; ta.className = "dd-msg"; ta.readOnly = true;
      ta.setAttribute("aria-label", `Tin nhắn phụ huynh em ${r.ten}`);
      b.closest("tr").after(Object.assign(document.createElement("tr"), { className: "dd-msg-row" }));
      const row = b.closest("tr").nextElementSibling; const td = document.createElement("td"); td.colSpan = 6; td.appendChild(ta); row.appendChild(td);
      ta.value = msg; ta.focus(); ta.select(); toast("Tin nhắn hiện bên dưới — bấm giữ để sao chép.");
    };
    try { navigator.clipboard.writeText(msg).then(() => toast("Đã chép tin nhắn. Dán vào Zalo gửi phụ huynh."), hien); } catch (e) { hien(); }
  });
}
function ghiDiemDanh(ids, key, v, cs) {
  const cu = ids.map(id => [id, (diemdanhAll[id] || {})[key]]);
  // ghi kèm cơ sở thực tế học để danh sách hai cơ sở không trộn, không điểm danh trùng
  const ghi = id => ({ [key]: v, ["cs:" + key]: cs || (roster.find(x => x.id === id) || {}).coso || "" });
  ids.forEach(id => { diemdanhAll[id] = { ...(diemdanhAll[id] || {}), ...ghi(id) }; });
  if (ids.length === 1) vaDD(ids[0], key, v); else renderAttend();
  const batch = writeBatch(db);
  ids.forEach(id => batch.set(doc(db, "diemdanh", id), ghi(id), { merge: true }));
  timed("Điểm danh", batch.commit()).catch(() => {
    // Chỉ trả lại giá trị cũ nếu chưa có lựa chọn mới hơn (bấm Có mặt rồi Vắng nhanh: lệnh cũ lỗi không được đè lựa chọn mới)
    cu.forEach(([id, old]) => { if ((diemdanhAll[id] || {})[key] !== v) return; const o = { ...(diemdanhAll[id] || {}) }; if (old) o[key] = old; else delete o[key]; diemdanhAll[id] = o; });
    renderAttend(); toast("Chưa lưu được điểm danh. Kiểm tra mạng rồi bấm lại.", "err");
  });
}
function boDiemDanh(ids, key) {
  const cu = ids.map(id => [id, diemdanhAll[id]]), batch = writeBatch(db);
  ids.forEach(id => { const o = { ...diemdanhAll[id] }; delete o[key]; delete o["cs:" + key]; diemdanhAll[id] = o; batch.set(doc(db, "diemdanh", id), { [key]: deleteField(), ["cs:" + key]: deleteField() }, { merge: true }); });
  renderAttend();
  timed("Hoàn tác điểm danh", batch.commit()).then(() => toast("Đã hoàn tác."), () => { cu.forEach(([id, o]) => { if (!(diemdanhAll[id] || {})[key]) diemdanhAll[id] = o; }); renderAttend(); toast("Chưa hoàn tác được. Kiểm tra mạng rồi bấm lại.", "err"); });
}
async function ghiDanhSachCa(ids, key, coSo) {
  if (!isTeacher || !db || khoaDD($("#dd-ngay").value, $("#dd-ca").value)) return;
  const truong = "ds:" + key, truoc = ids.map(id => [id, (diemdanhAll[id] || {})[truong]]);
  const y = scrollY;
  ids.forEach(id => { diemdanhAll[id] = { ...(diemdanhAll[id] || {}), [truong]: coSo }; });
  renderAttend(); requestAnimationFrame(() => scrollTo(0, y));
  const batch = writeBatch(db);
  ids.forEach(id => batch.set(doc(db, "diemdanh", id), { [truong]: coSo }, { merge: true }));
  try { await timed("Lưu danh sách ca", batch.commit()); toast(coSo === GO_KHOI_CA ? "Đã gỡ khỏi ca; hồ sơ và điểm danh được giữ nguyên." : "Đã thêm học viên vào ca ✓"); }
  catch (e) {
    truoc.forEach(([id, old]) => { if ((diemdanhAll[id] || {})[truong] !== coSo) return;
      const o = { ...(diemdanhAll[id] || {}) }; if (old === undefined) delete o[truong]; else o[truong] = old; diemdanhAll[id] = o; });
    renderAttend(); toast("Chưa lưu được danh sách ca. Kiểm tra mạng rồi thử lại.", "err");
  }
}
function moThemHocVienCa(key, coSoDangXem) {
  if (!isTeacher) return;
  const duoc = [...$("#dd-cs").options].filter(o => o.value && !o.disabled).map(o => o.value);
  const coSo = duoc.includes(coSoDangXem) ? coSoDangXem : duoc[0];
  if (!coSo) return toast("Tài khoản chưa được phân công cơ sở của ca này.", "err");
  const h = moHop(`<h3>Thêm học viên vào ca</h3><p class="muted">${esc(ngayVN(key.slice(0, 10)))} · Chọn nhiều học viên rồi lưu. Hồ sơ và lịch sử học được giữ nguyên.</p>
    <label>Cơ sở của ca<select id="dd-them-cs">${duoc.map(x => `<option${x === coSo ? " selected" : ""}>${esc(x)}</option>`).join("")}</select></label>
    <label>Tìm theo tên, cơ sở hoặc mã học viên<input id="dd-them-tim" type="search" autocomplete="off"></label>
    <div id="dd-them-ds" class="dd-chon-ds" role="group" aria-label="Chọn học viên"></div>
    <div class="hop-nut"><button type="button" class="btn" data-dong>Huỷ</button><button type="button" class="btn primary" id="dd-them-luu">Thêm học viên</button></div>`, "Thêm học viên vào ca");
  const chon = new Set(), tim = h.el.querySelector("#dd-them-tim"), cs = h.el.querySelector("#dd-them-cs"), ds = h.el.querySelector("#dd-them-ds");
  const ve = () => {
    const q = timTen(tim.value), loc = roster.filter(r => !q || timTen(`${r.ten} ${r.coso || ""} ${r.id}`).includes(q)).sort(soSanhTenHocVien);
    ds.innerHTML = loc.length ? loc.map(r => { const daCo = thuocCS(r, cs.value, key) && !nghiCa(r, key);
      return `<label class="dd-chon"><input type="checkbox" value="${esc(r.id)}"${daCo ? " disabled" : chon.has(r.id) ? " checked" : ""}><span><b>${esc(r.ten)}</b><small>${esc(r.coso || "Chưa có cơ sở")} · ${esc(r.id)}${nghiCa(r, key) ? " · đang tạm nghỉ" : ""}</small></span>${daCo ? '<small>Đã có trong ca</small>' : ""}</label>`; }).join("") : '<p class="muted">Không tìm thấy học viên.</p>';
    ds.querySelectorAll("input:not(:disabled)").forEach(x => x.onchange = () => x.checked ? chon.add(x.value) : chon.delete(x.value));
  };
  tim.oninput = ve; cs.onchange = () => { chon.clear(); ve(); }; ve();
  h.el.querySelector("#dd-them-luu").onclick = async e => {
    if (!duoc.includes(cs.value)) return toast("Chọn cơ sở được phân công.", "err");
    const ids = [...chon].filter(id => { const r = roster.find(x => x.id === id); return r && (!thuocCS(r, cs.value, key) || nghiCa(r, key)); });
    if (!ids.length) return toast("Chọn học viên chưa có trong ca này.", "err");
    if (ids.length > 100) return toast("Mỗi lần chỉ thêm tối đa 100 học viên.", "err");
    e.currentTarget.disabled = true;
    const noi = cs.value; h.dong(); $("#dd-cs").value = noi; $("#dd-search").value = "";
    await ghiDanhSachCa(ids, key, noi);
  };
}
function moGoHocVienCa(id, key) {
  if (!isTeacher) return;
  const r = roster.find(x => x.id === id); if (!r) return;
  const h = moHop(`<h3>Gỡ học viên khỏi ca?</h3><p>Gỡ <b>${esc(r.ten)}</b> khỏi ca đang chọn. Hồ sơ, điểm danh, điểm số, học phí và tiến độ vẫn được giữ nguyên.</p>
    <div class="hop-nut"><button type="button" class="btn" data-dong>Huỷ</button><button type="button" class="btn primary" id="dd-go-xac-nhan">Chỉ gỡ khỏi ca</button></div>`, "Gỡ học viên khỏi ca");
  h.el.querySelector("#dd-go-xac-nhan").onclick = async () => { h.dong(); await ghiDanhSachCa([id], key, GO_KHOI_CA); };
}
// Ghi chú tình hình học tập / bài tập / tiến độ của học viên trong ca
function ghiChuDD(id, key) {
  const r = roster.find(x => x.id === id); if (!r) return;
  const h = moHop(`<h3>Ghi chú · ${esc(r.ten)}</h3><p class="muted">${ngayVN(key.slice(0, 10))} · ca ${esc((CA_HOC.find(c => c.ma === key.slice(11)) || {}).ten || "")}</p>
    <label>Tình hình học tập, bài tập, tiến độ<textarea id="dd-gc-o" maxlength="500" rows="4">${esc((diemdanhAll[id] || {})["gc:" + key] || "")}</textarea></label>
    <div class="hop-nut"><button class="btn" type="button" data-dong>Huỷ</button><button class="btn primary" type="button" id="dd-gc-luu">Lưu</button></div>`, "Ghi chú");
  h.el.querySelector("#dd-gc-luu").onclick = async e => { const t = h.el.querySelector("#dd-gc-o").value.trim(); e.target.disabled = true;
    try { await timed("Ghi chú", setDoc(doc(db, "diemdanh", id), { ["gc:" + key]: t }, { merge: true })); diemdanhAll[id] = { ...(diemdanhAll[id] || {}), ["gc:" + key]: t }; toast("Đã lưu ghi chú ✓"); h.dong(); renderAttend(); }
    catch (er) { e.target.disabled = false; toast("Chưa lưu được. Kiểm tra mạng rồi thử lại.", "err"); } };
}
// Phân công: anh chị chỉ điểm danh cơ sở mình được xếp dạy trong ca; quản lý xem được tất cả
function caPhanCong(ngay, ca) { return vanHanhM?.caNgay?.(ngay)?.filter(c => c.ca === ca) || null; }   // chưa tải xong lịch ca thì null
// quản lý chưa xếp ca nào cho ca này (chưa dùng phân công) thì anh chị điểm danh tự do như trước
function khoaDD(ngay, ca) {
  const tatCa = caPhanCong(ngay, ca)?.filter(c => !c.nguon), sel = $("#dd-cs");   // ca do chấm công mà có (nguon) không phải phân công trước, không khoá ai
  if (isAdmin || !tatCa || !tatCa.length) { [...sel.options].forEach(o => { o.hidden = o.disabled = false; }); return false; }
  const ds = [...new Set(tatCa.filter(c => c.gv === mail).map(c => c.coSo))];
  [...sel.options].forEach(o => { o.hidden = o.disabled = !ds.includes(o.value); });
  if (ds.length && !ds.includes(sel.value)) sel.value = ds[0];
  return !ds.length;
}
/* ---------- Ngày lớp nghỉ (giaotrinh/_nghi, quản lý ghi): tắt nhắc điểm danh và nhắc đi học ngày đó ---------- */
let ngayNghi = [], ngayNghiCua = "";
async function taiNgayNghi() {
  if (!db || !mail || (!approved && !isTeacher) || ngayNghiCua === mail) return;
  const chu = mail; ngayNghiCua = mail;
  try { const d = (await getDoc(doc(db, "giaotrinh", "_nghi"))).data(); if (mail !== chu) return;
    ngayNghi = d && Array.isArray(d.ngay) ? d.ngay : []; if (ngayNghi.length) { if (isTeacher) renderAttend(); else veLaiGoiY(); } }
  catch (e) { if (mail === chu) ngayNghiCua = ""; }
}
async function doiNgayNghi(ngay, btn) {
  if (btn) btn.disabled = true; const cu = ngayNghi, them = !cu.includes(ngay);
  try {
    const moi = ((await getDoc(doc(db, "giaotrinh", "_nghi"))).data() || {}).ngay || [], tu = new Date(Date.now() - 90 * 864e5).toISOString().slice(0, 10);
    const ds = [...new Set([...moi.filter(d => d !== ngay && d >= tu), ...(them ? [ngay] : [])])].sort();
    await timed("Lưu ngày nghỉ", setDoc(doc(db, "giaotrinh", "_nghi"), { ngay: ds, luc: Date.now(), nguoi: mail }));
    ngayNghi = ds; renderAttend(); toast(them ? `${ngayVN(ngay)} lớp nghỉ ✓` : `Đã bỏ ngày nghỉ ${ngayVN(ngay)} ✓`);
  } catch (e) { if (!btn) throw e; btn.disabled = false; toast("Chưa lưu được. Kiểm tra mạng rồi bấm lại.", "err"); }
}
function phanCongDD(ngay, ca, cs, daDD) {
  const cua = (caPhanCong(ngay, ca) || []).filter(c => c.gv === mail);
  if (khoaDD(ngay, ca)) return `<p class="dd-bao bad">Ca này anh/chị không được phân công dạy. Chỉ điểm danh được ca và cơ sở mình được xếp.</p>`;
  const toi = cua.find(c => c.coSo === cs);
  const bu = cs ? `<details class="dd-bu"><summary>＋ Học viên học bù / chuyển sang ${esc(cs)} ca này</summary><div class="dd-bu-o"><input id="dd-bu-tim" list="dd-bu-ds" placeholder="Gõ tên học viên" autocomplete="off"><datalist id="dd-bu-ds">${roster.filter(x => !thuocCS(x, cs, `${ngay}_${ca}`) || nghiCa(x, `${ngay}_${ca}`)).map(x => `<option value="${esc(`${x.ten} · ${x.gmail || x.id}`)}">`).join("")}</datalist><button type="button" class="btn small" id="dd-bu-them">Thêm · Học bù</button></div></details>` : "";
  const xong = toi ? (toi.ddXong ? `<p class="dd-bao ok">✓ Đã xong điểm danh ca này (${daDD} em) lúc ${new Date(toi.ddXong).toTimeString().slice(0, 5)}.</p>`
    : `<p class="dd-bao warn">Đã điểm danh <b>${daDD}</b> em. Điểm danh xong các em có mặt / vắng thì bấm <button type="button" class="btn small primary" id="dd-xong" data-id="${esc(toi.id)}">Xong điểm danh</button></p>`) : "";
  return xong + bu;
}
async function xongDiemDanh(id, btn) {
  btn.disabled = true;
  try { await timed("Xong điểm danh", setDoc(doc(db, "caday", id), { ddXong: Date.now() }, { merge: true })); toast("Đã xong điểm danh ✓"); }
  catch (e) { btn.disabled = false; toast("Chưa lưu được. Kiểm tra mạng rồi bấm lại.", "err"); }
}
// số học viên đã điểm danh của một ca ở một cơ sở; tổng hợp có mặt / vắng theo cơ sở trong ngày (cho trang Chấm công)
// Học viên tự chọn lịch và tự báo; chỉ để anh chị tham khảo, điểm danh vẫn do anh chị bấm
function baoCuaEm(r, ngay, ca) {
  const p = progressAll[r.id] || {}, bao = (p.hoiDi || {})[`${ngay}_${ca}`], thu = THU[new Date(ngay + "T12:00:00").getDay()];
  return bao ? `<span class="chip ${bao === "nghi" ? "line" : "ok"}">${bao === "nghi" ? "Em báo nghỉ" : "Em báo đã đến"}</span>` : (p.lichEm || []).includes(`${thu}-${ca}`) ? `<span class="chip line">Có lịch buổi này</span>` : "";
}
function ddCa(ngay, ca, cs) { const key = `${ngay}_${ca}`; return { da: roster.filter(r => (diemdanhAll[r.id] || {})[key] && csHoc(r, key).includes(cs)).length }; }
// Số liệu học viên, bài tập trong một khoảng ngày (Vận hành → Báo cáo)
function soBaoCao(tu, den) {
  const trong = d => d >= tu && d <= den, cs = {}, hv = roster.filter(r => r.vaiTro !== "giaovien" && !teachers.some(t => t.id === r.id)); let nop = 0, cham = 0;
  hv.forEach(r => {
    Object.entries(diemdanhAll[r.id] || {}).forEach(([k, v]) => { if (!/^\d{4}-\d{2}-\d{2}_/.test(k) || !trong(k.slice(0, 10))) return;
      const c = csHoc(r, k), o = cs[/kim/i.test(c) ? "Kim Quan" : /bình/i.test(c) ? "Bình Phú" : c || "Khác"] ||= { co: 0, vang: 0, phep: 0 };
      if (coMat(v)) o.co++; else if (v === "vang" || v === "phep") o[v]++; });
    Object.values((progressAll[r.id] || {}).baitap || {}).forEach(v => { const t = nopLuc(v); if (t > 1e12 && trong(ngayVNts(t))) nop++; });
    Object.values(feedbackAll[r.id] || {}).forEach(f => { if (f && f.luc > 1e12 && trong(ngayVNts(f.luc))) cham++; });
  });
  return { cs, nop, cham, moi: hv.filter(r => r.duyetLuc && trong(ngayVNts(r.duyetLuc))).length };
}
// Số liệu từng bạn cho Vận hành → Học viên (theo-doi.js)
function lopTheoDoi() {
  const hv = roster.filter(r => r.vaiTro !== "giaovien" && !teachers.some(t => t.id === r.id)), dong = new Map();
  gomBai({ homework, roster: hv, progress: progressAll, feedback: feedbackAll, homNay: todayVN(), giaoCho }).forEach(d => { if (!dong.has(d.r.id)) dong.set(d.r.id, []); dong.get(d.r.id).push(d); });
  return { hv, dd: diemdanhAll, p: progressAll, fb: feedbackAll, dong, diemDat: MUC_TIEU.diemDat, san: ["attendance", "progress", "feedback"].every(k => staffReady.has(k)) && window.__rosterReady !== false,
    hoc: r => { const t = tienDoGT(khoaCuaHv(r), progressAll[r.id]); if (!t) return null; const m = t.mon.find(x => x.xong && x.xong < x.tong && x.dang) || t.mon.find(x => x.xong < x.tong && x.dang); return { xong: m ? m.xong : t.xong, tong: m ? m.tong : t.tong, dang: m ? `${m.ten}, ${m.dang.nhan}` : "" }; } };
}
function canXuLy() {
  const hom = todayVN(), hv = roster.filter(r => r.vaiTro !== "giaovien" && !teachers.some(t => t.id === r.id)), hoc = hv.filter(r => r.nghiHoc !== true && !dangNghi(r, hom));
  return { dangHoc: hoc.length, tamNghi: hv.length - hoc.length, choDuyet: reqCount, choCham: demChoCham(),
    vangNhieu: hoc.map(r => [r.ten || r.id, thongKe(diemdanhAll[r.id], r, feedbackAll[r.id]).streak]).filter(x => x[1] >= 2).sort((a, b) => b[1] - a[1]) };
}
const demChoCham = () => homework.reduce((a, h) => a + roster.filter(r => { if (!giaoCho(h, r)) return false; const fb = feedbackAll[r.id]?.[h.id], nop = progressAll[r.id]?.baitap?.[h.id]; return (nop && !fb) || daNopLai(fb, nop); }).length, 0);
(function setupDiemDanh() {
  // "Điểm danh lớp" ở thẻ Ca hôm nay: mở đúng ngày, ca, cơ sở của ca đó
  document.addEventListener("click", e => { const a = e.target.closest && e.target.closest("[data-dd-mo]"); if (!a) return;
    const [n, c, cs] = a.dataset.ddMo.split("|"); $("#dd-ngay").value = n; $("#dd-ca").value = c; $("#dd-cs").value = cs; renderAttend(); });
  $("#dd-ngay").value = todayVN();
  $("#dd-ca").innerHTML = CA_HOC.map(c => `<option value="${esc(c.ma)}">${esc(c.ten)} ${esc(c.gio)}</option>`).join("");
  $("#dd-ca").value = caMacDinh();
  ["#dd-ngay", "#dd-ca", "#dd-cs", "#dd-sort"].forEach(id => $(id).onchange = renderAttend);
  $("#dd-search").oninput = renderAttend;
  $("#dd-sum").addEventListener("click", e => { const b = e.target.closest("[data-dd-du]"); if (!b) return; ddDu = b.dataset.ddDu ? ddXem.key + ddXem.cs : ""; renderAttend(); });
})();

/* ================= Khu Tài khoản: thanh công cụ + ô đi nhanh ================= */
const canLearnNow = () => !!user && !needVerify && (approved || isTeacher);
function renderAccNav() {
  const can = { learn: canLearnNow(), teacher: canLearnNow() && isTeacher, admin: canLearnNow() && isAdmin, khach: !canLearnNow(), hv: canLearnNow() && !isTeacher };   // khach: chưa vào học thì Khoá học đứng riêng; vào học rồi thì nằm trong Bài tập, giáo trình
  $$(".tabs.gom [data-hoc]").forEach(x => x.hidden = !can.learn);
  let shown = 0;
  $$("#acc-nav [data-acc]").forEach(a => { const ok = (!a.dataset.can || can[a.dataset.can]) && (a.dataset.acc !== "goc-nghe-thuat" || coArt()); a.hidden = !ok; if (ok) shown++; });
  { const vh = $('#acc-nav [data-acc="van-hanh"]'); if (vh) vh.lastChild.textContent = isTeacher ? "Vận hành" : "Trực nhật"; }
  // Nhãn nhóm: ẩn khi cả nhóm không còn mục nào hiện
  // Menu thả: nhóm không còn mục nào thì ẩn; nút nhóm ghi tên mục đang mở trong nhóm đó
  $$("#acc-nav .acc-g").forEach(g => { const ds = [...g.querySelectorAll("a[data-acc]")].filter(a => !a.hidden), dang = ds.find(a => a.hasAttribute("aria-current")); g.hidden = !ds.length; g.classList.toggle("co-dang", !!dang); g.querySelector(".acc-g-dang").textContent = dang ? [...dang.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join("").trim() : ""; });
  const page = $("#acc-nav").dataset.page || "home", veMuc = ["lich-hoc", "tinh-diem", "noi-bat", "bang-vang", "lich-thi"].includes(location.hash.slice(1));
  // Từ thanh mục sang Lịch học, Tính điểm… (nằm ở trang chủ) thì thanh vẫn còn, bấm là quay lại được
  $("#acc-nav").hidden = !user || (page === "home" && !(veMuc && can.learn)) || shown < 2;
}
function updBadges() {
  try { capNhatNhac(); } catch (e) {}
  const tin = lvUnreadMsgs(), tb = lvUnreadTB(), viec = lvMyOpenTasks();
  const set = (id, n) => { const el = $(id); if (el) { el.textContent = n > 99 ? "99+" : n; el.hidden = !n; } };
  set("#lv-n-tin", tin); set("#lv-n-tb", tb); set("#lv-n-viec", viec);
  set("#acc-lv-n", tin + tb + viec); set("#acc-duyet-n", isAdmin ? reqCount : 0);
  set("#nav-req", tin + tb + viec + (isAdmin ? reqCount : 0));
  renderTiles();
}
/* ================= Tổng quan: việc hôm nay + menu dưới đáy (điện thoại) ================= */
// Buổi học gần nhất theo thời gian biểu của cơ sở em học (Online/chưa rõ thì xét mọi cơ sở)
/* ---------- Hôm nay của em: đi học chưa, vẽ chưa, chọn buổi để được nhắc ---------- */
let hnMo = null;
function homNayCuaEm() {
  const hom = todayVN(), thu = todayKey(), d = new Date(Date.now() + 7 * 36e5), buoi = buoiCuaLop(THOI_GIAN_BIEU, CA_HOC, (myHv && myHv.coso) || "");
  const o = { hom, ngayNghi: [...ngayNghi, ...ngayTrongNghi(myHv, congNgay(hom, -90), congNgay(hom, 7))], thu, phut: d.getUTCHours() * 60 + d.getUTCMinutes(), buoi, lichEm: myProgress.lichEm || [], diemDanh: myDiemdanh, hoiDi: myProgress.hoiDi, veNgay: myProgress.veNgay || {},
    ngayNop: Object.values(myProgress.baitap || {}).map(v => ngayVNCua(nopLuc(v))).filter(Boolean) };
  o.homNay = buoiHomNay(o); o.veRoi = veRoi(o); taiDsBuoi(); o.baiTiep = baiTiepCua(myProgress);
  o.daVe = n => !!o.veNgay[n] || o.ngayNop.includes(n) || CA_HOC.some(c => coMat((myDiemdanh || {})[`${n}_${c.ma}`]) || (o.hoiDi || {})[`${n}_${c.ma}`] === "co");
  o.conBai = homework.filter(h => !myProgress.baitap[h.id] || canLamLai(myFeedback[h.id], myProgress.baitap[h.id])).length;
  return o;
}
// Em mới chưa nộp bài nào: ba bước bắt đầu, làm xong bước nào web tự tích. Nộp bài đầu tiên là thẻ này biến mất.
let dashMo;
const daNopBai = () => Object.values(myProgress.baitap || {}).some(Boolean) || Object.keys(myProgress.driveBai || {}).length > 0 || Object.values(myProgress.buoi || {}).some(Boolean);
function batDau(bai, dang) {
  if (daNopBai() || dangNghi(myHv, todayVN())) return "";
  const buoc = [[(myProgress.lichEm || []).length > 0, "Chọn buổi em đi học", "Web nhắc đúng ca, đúng đồ cần mang.", `<button type="button" class="btn small" data-bd-lich>Chọn</button>`],
    [!!myProgress.buoiDang || !!store.get("lvkv-mo-buoi-" + mail, 0), "Mở buổi học đầu tiên", dang ? `${dang.ten}, ${dang.tiep.ten}.` : "Xem hôm nay vẽ gì, vẽ thế nào.", dang && dang.tiep.buoi ? `<button type="button" class="btn small" data-bd-mo data-dmon="${esc(dang.ten)}">Mở</button>` : `<a class="btn small" data-bd-mo href="#giao-trinh">Mở</a>`],
    [false, "Vẽ xong thì chụp và nộp", "Anh chị chữa rồi trả nhận xét ngay trên web.", bai ? `<button type="button" class="btn small" data-nop-nhanh="${esc(bai.id)}">Nộp</button>` : ""]], toi = buoc.findIndex(x => !x[0]);
  return `<section class="dash-o dash-moi"><h2>Bắt đầu với 3 bước</h2><ol>${buoc.map(([xong, ten, nd, nut], i) => `<li class="${xong ? "xong" : i === toi ? "toi" : ""}"><i aria-hidden="true">${xong ? "✓" : i + 1}</i><span><b>${ten}</b><small>${esc(nd)}</small></span>${xong ? "" : nut.replace("btn small", i === toi ? "btn small primary" : "btn small")}</li>`).join("")}</ol></section>`;
}
// Em đang học: chỉ ra đúng một việc nên làm trước. Thứ tự: bài bị trả → bài sắp hết hạn (2 ngày) → bài quá hạn trong 2 tuần → bài đang học dở → bài còn lại
function lamTruoc(can, dang, b) {
  if (dangNghi(myHv, todayVN())) return "";
  const lai = can.find(h => canLamLai(myFeedback[h.id], myProgress.baitap[h.id])), con = h => h.han ? ngayConLai(h.han) : 99, gap = can.find(h => con(h) >= 0 && con(h) <= 2), tre = can.find(h => con(h) < 0 && con(h) >= -14);
  const nop = (h, chu) => `<button type="button" class="btn primary" data-nop-nhanh="${esc(h.id)}">${chu}</button>`, hoc = dang && dang.tiep;
  const [ten, nd, nut] = lai ? [`Vẽ lại: ${lai.ten}`, "Anh chị đã chữa. Em xem nhận xét, sửa đúng chỗ rồi nộp lại.", `<a class="btn primary" href="#bai-tap">Xem nhận xét</a>${nop(lai, "Nộp lại").replace("btn primary", "btn")}`]
    : gap ? [`Nộp bài: ${gap.ten}`, con(gap) === 0 ? "Hôm nay là hạn cuối." : `Còn ${con(gap)} ngày là hết hạn.`, nop(gap, "Nộp bài")]
    : tre ? [`Nộp bù: ${tre.ten}`, `Quá hạn ${-con(tre)} ngày, vẫn nộp được.`, nop(tre, "Nộp bài")]
    : hoc ? [`Học tiếp: ${hoc.ten}`, dang.ten, hoc.buoi ? `<button type="button" class="btn primary" data-dmon="${esc(dang.ten)}">Mở bài</button>` : `<button type="button" class="btn primary" data-dtiep="${esc(hoc.id)}">Mở bài</button>`]
    : can[0] ? [`Nộp bài: ${can[0].ten}`, "Vẽ xong thì chụp rồi nộp.", nop(can[0], "Nộp bài")] : ["Em đã làm hết việc", b ? "Chuẩn bị đồ cho buổi học tiếp theo ở ngay dưới." : "Vẽ thêm một bài em thích để giữ tay.", ""];
  return `<section class="dash-o dash-truoc"><h2>Làm việc này trước</h2><p><b>${esc(ten)}</b><span class="muted">${esc(nd)}</span></p>${nut ? `<div class="dash-truoc-nut">${nut}</div>` : ""}</section>`;
}
function theHomNay() {
  const o = homNayCuaEm(), tuan = bayNgay(o.hom, o.daVe), chon = o.buoi.filter(b => o.lichEm.includes(maBuoi(b)));
  const hoc = o.homNay.map(b => { const da = b.dd ? { co: "Đã điểm danh", muon: "Đã điểm danh", bu: "Đã điểm danh", vang: "Vắng", phep: "Nghỉ có phép" }[b.dd] || "" : b.tra === "co" ? "Em đã báo đến lớp" : b.tra === "nghi" ? "Em đã báo nghỉ" : "";
    return `<div class="hn-dong"><div><b>Buổi ${esc(b.mon)}</b><span class="muted">${esc(b.gio)}, ${esc(b.noi)}</span></div>${da ? `<span class="hn-kq">${da}${!b.dd ? ` <button type="button" class="linkish" data-hn-di="${b.khoa}|">Sửa</button>` : ""}</span>` : `<span class="hn-nut"><button type="button" class="btn small primary" data-hn-di="${b.khoa}|co">Em đã đến lớp</button><button type="button" class="btn small" data-hn-di="${b.khoa}|nghi">Hôm nay em nghỉ</button></span>`}</div>`; }).join("");
  const lich = suKienLich(o), ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const tam = dangNghi(myHv, o.hom);
  return `<section class="dash-o hn-the" id="hn-the"><h2>Hôm nay của em</h2>
    ${tam ? `<p class="hn-tam"><b>Em đang tạm nghỉ.</b> ${tam.den ? `Hẹn em đi học lại ngày ${esc(ngayVN(tam.den))}.` : "Khi nào đi học lại thì nhắn anh nhé."} Trong thời gian này web không nhắc bài, không tính vắng.</p>` : ""}
    ${hoc || (chon.length && !tam ? `<p class="muted">Hôm nay em không có lịch lên lớp.</p>` : "")}
    ${theGoiY(theoSatCuaEm()?.goiY)}
    <div class="hn-dong"><div><b>${o.veRoi ? "Hôm nay em đã vẽ" : "Hôm nay em vẽ chưa?"}</b><span class="muted">${tuan.filter(x => x.ve).length}/7 ngày gần đây có vẽ</span></div>
      <ol class="hn-tuan" aria-label="7 ngày gần đây">${tuan.map(x => `<li class="${x.ve ? "co" : ""}${x.ngay === o.hom ? " nay" : ""}" aria-label="${TEN_NGAY[x.thu]}: ${x.ve ? "có vẽ" : "chưa vẽ"}">${x.thu}</li>`).join("")}</ol>
      ${o.veNgay[o.hom] ? `<button type="button" class="linkish" data-hn-ve>Bỏ đánh dấu</button>` : o.veRoi ? "" : `<button type="button" class="btn small primary" data-hn-ve>Em vẽ rồi</button>`}</div>
    <p class="dc-meo"><b>Mẹo hôm nay:</b> ${esc(meoNgay(o.hom, o.homNay.map(b => b.mon).join(" ")))}</p>
    <details class="hn-lich" id="hn-lich"${hnMo ? " open" : ""}><summary>${chon.length ? `Buổi em đi học: <b>${chon.map(b => `${b.thu} ${b.tenCa.toLowerCase()}`).join(", ")}</b>` : "Chọn buổi em đi học để web nhắc đúng giờ"}</summary>
      <div class="hn-chon" role="group" aria-label="Buổi em đi học">${o.buoi.map(b => `<button type="button" data-hn-buoi="${maBuoi(b)}" aria-pressed="${o.lichEm.includes(maBuoi(b))}"><b>${b.thu} ${b.tenCa.toLowerCase()}</b><small>${esc(b.mon)}${/,/.test(b.noi) || !(myHv && myHv.coso) || !b.noi.includes(myHv.coso) ? `, ${esc(b.noi)}` : ""}</small></button>`).join("")}</div>
      <p class="muted">Web chỉ nhắc khi em đang mở. Muốn điện thoại tự báo cả khi tắt web, thêm vào lịch máy một lần:</p>
      <div class="hn-nut">${ios ? "" : lich.map(s => `<a class="btn small" target="_blank" rel="noopener" href="${esc(linkGoogleLich(s))}">${s.nut}</a>`).join("")}<button type="button" class="btn small" data-hn-tep>${ios ? "Thêm vào lịch iPhone" : "Tải tệp lịch"}</button></div></details></section>`;
}
function ganHomNay(box) {
  const luu = (thay, traLai) => { saveData(); renderTiles(); capNhatNhac(); timed("Lưu", luuTienDo(thay)).catch(() => { traLai(); saveData(); renderTiles(); alertStatus("Chưa lưu được. Kiểm tra mạng rồi thử lại."); }); };
  const doi = (nhom, k, v) => { const m = myProgress[nhom] = myProgress[nhom] || {}, cu = m[k]; m[k] = v; luu({ [nhom]: { [k]: v } }, () => { if (m[k] === v) m[k] = cu || ""; }); };
  box.querySelectorAll("[data-hn-di]").forEach(b => b.onclick = () => { const [k, v] = b.dataset.hnDi.split("|"); doi("hoiDi", k, v); });
  box.querySelectorAll("[data-hn-ve]").forEach(b => b.onclick = () => { const h = todayVN(); doi("veNgay", h, (myProgress.veNgay || {})[h] ? 0 : Date.now()); });
  box.querySelectorAll("[data-hn-buoi]").forEach(b => b.onclick = () => { const k = b.dataset.hnBuoi, cu = myProgress.lichEm || [], moi = cu.includes(k) ? cu.filter(x => x !== k) : [...cu, k];
    hnMo = true; myProgress.lichEm = moi; luu({ lichEm: moi }, () => { if (myProgress.lichEm === moi) myProgress.lichEm = cu; }); $(`[data-hn-buoi="${k}"]`)?.focus({ preventScroll: true }); });
  const ct = box.querySelector("#hn-lich"); if (ct) ct.querySelector("summary").onclick = () => { hnMo = !ct.open; };
  const tep = box.querySelector("[data-hn-tep]"); if (tep) tep.onclick = () => { const a = document.createElement("a"), u = URL.createObjectURL(new Blob([tepLich(suKienLich(homNayCuaEm()))], { type: "text/calendar" })); a.href = u; a.download = "lich-hoc-ve.ics"; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10000); };
}
function buoiToi(coso, lichEm) {
  const ks = CO_SO.filter(k => !coso || k.includes(coso)), dsK = ks.length ? ks : CO_SO;
  const now = new Date(), vn = new Date(now.getTime() + (now.getTimezoneOffset() + 420) * 60000), phut = vn.getHours() * 60 + vn.getMinutes();
  const het = ca => { const m = String(ca.gio).split(/[–-]/).pop().match(/(\d+)h(\d*)/); return m ? +m[1] * 60 + +(m[2] || 0) : 1440; };
  const i = DAYS.indexOf(todayKey());
  for (let n = 0; n < 15; n++) {
    const d = DAYS[(i + n) % 7]; if (ngayNghi.includes(congNgay(todayVN(), n))) continue;   // lớp nghỉ hôm đó
    for (const ca of CA_HOC) {
      if (n === 0 && het(ca) <= phut || lichEm && lichEm.length && !lichEm.includes(`${d}-${ca.ma}`)) continue;
      for (const k of dsK) { const mon = ((THOI_GIAN_BIEU[k] || {})[ca.ma] || {})[d]; if (mon) return { n, d, ca, mon, cs: k.replace("Cơ sở ", "") }; }
    }
  }
  return null;
}
const icoTab = {
  cc: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4M16 3v4M4 10h16M9 15l2 2 4-4"/>',
  tq: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  bt: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  gt: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
  dd: '<path d="M4 12l5 5L20 6"/>',
  td: '<path d="M4 5h16v11H8l-4 4z"/>',
  them: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
};
// Điện thoại: mọi mục còn lại nằm sau nút Thêm ở thanh dưới, thay cho dải menu trượt ngang phía trên
function moMucThem() {
  const co = new Set($$("#tab-duoi a").map(a => a.getAttribute("href"))), page = $("#acc-nav").dataset.page;
  const muc = $$("#acc-nav [data-acc]").filter(a => !a.hidden && a.dataset.acc !== "tinh-diem" && (!co.has(a.getAttribute("href")) || (a.dataset.acc === "van-hanh" && !isAdmin)))
    .map(a => `<a href="${a.getAttribute("href")}"${a.dataset.acc === "van-hanh" && isTeacher ? ' data-vh-mo="ca"' : ""}${a.dataset.acc === page ? ' aria-current="page"' : ""}>${a.innerHTML.replace(/ id="[^"]*"/g, "")}</a>`);
  if (isAdmin) muc.push('<a href="#hoa-cu"><i aria-hidden="true">🛒</i>Hoạ cụ</a>');
  // Trên điện thoại: chuông và Bé Chì nằm trong bảng này, không nổi trên màn hình nữa
  if (window.__troLy?.mo) muc.push(`<button type="button" data-tl="nhac"><i aria-hidden="true">🔔</i>Nhắc việc${window.__troLy.soNhac() ? ` <span class="nbadge num">${window.__troLy.soNhac()}</span>` : ""}</button>`);
  if (!isTeacher) muc.unshift('<button type="button" data-tinh-diem><i aria-hidden="true">🎯</i>Tính điểm</button>');
  if (!isTeacher) muc.push(...[["#noi-bat", "🖼️", "Bài vẽ của lớp"], [PINTEREST, "📌", "Bài mẫu"], ["#khoa-hoc", "🎬", "Khoá học"], ["#ebook", "📖", "eBook"]].map(([h, i, t]) => `<a href="${esc(h)}"${h.startsWith("#") ? "" : ' target="_blank" rel="noopener"'}><i aria-hidden="true">${i}</i>${t}</a>`));
  if (window.__troLy?.mo) muc.unshift('<button type="button" data-tl="chat"><i aria-hidden="true">✏️</i>Hỏi Bé Chì</button>');   // đứng đầu: không biết mục nằm đâu thì hỏi Chì
  // Học viên: chia nhóm cho dễ tìm. Anh chị giữ một lưới như cũ
  const NHOM = [["", ["data-tl=\"chat\"", "data-tl=\"nhac\""]], ["Học", ["data-tinh-diem", "#tinh-diem", "#xep-hang", "#de-thi", "#khoa-hoc", "#ebook"]], ["Lớp", ["#lam-viec", "#lich-hoc", "#hoa-cu", "#van-hanh"]], ["Khác", [""]]];
  const nhomCua = h => NHOM.findIndex(([, k]) => k.some(x => x && h.includes(x.startsWith("#") ? `href="${x}"` : x))), chia = NHOM.map(() => []);
  if (!isTeacher) muc.forEach(h => chia[nhomCua(h) < 0 ? 3 : nhomCua(h)].push(h));
  const luoi = isTeacher ? `<div class="them-luoi">${muc.join("")}</div>` : NHOM.map(([t], i) => chia[i].length ? `${t ? `<h4 class="them-nhom">${t}</h4>` : ""}<div class="them-luoi">${chia[i].join("")}</div>` : "").join("");
  const { el, dong } = moHop(`<h3>Các mục khác</h3>${luoi}`, "Các mục khác");
  el.querySelector("[data-tinh-diem]")?.addEventListener("click", () => { dong(); setTimeout(moTinhDiem, 60); });
  el.querySelectorAll("[data-tl]").forEach(b => b.onclick = () => { dong(); setTimeout(() => window.__troLy.mo(b.dataset.tl), 60); });
}
// ---- Bảng điều khiển anh chị: biểu đồ hoạt động (kiểu Dashboard V12) ----
const ngayVNts = ts => { const vn = new Date(ts + (new Date(ts).getTimezoneOffset() + 420) * 60000); return `${vn.getFullYear()}-${pad2(vn.getMonth() + 1)}-${pad2(vn.getDate())}`; };
const cacNgay = (soNgay, hom) => Array.from({ length: soNgay }, (_, i) => { const d = new Date(hom + "T12:00:00"); d.setDate(d.getDate() - (soNgay - 1 - i)); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; });
function soLieuDash(hom) {
  const n14 = cacNgay(14, hom), n7 = n14.slice(7), nop = Object.fromEntries(n14.map(k => [k, 0])), hoc = Object.fromEntries(n7.map(k => [k, 0])), nghi = { ...hoc }, coBuoi = new Set();
  roster.forEach(r => {
    Object.values((progressAll[r.id] || {}).baitap || {}).forEach(v => { const t = nopLuc(v); if (t > 1e12) { const k = ngayVNts(t); if (k in nop) nop[k]++; } });
    Object.entries(diemdanhAll[r.id] || {}).forEach(([k, v]) => { if (!/^\d{4}-\d{2}-\d{2}_/.test(k)) return; const d = k.slice(0, 10); coBuoi.add(d); if (d in hoc) { if (coMat(v)) hoc[d]++; else if (v === "vang" || v === "phep") nghi[d]++; } });
  });
  return { n14, n7, nop: n14.map(k => nop[k]), hoc: n7.map(k => hoc[k]), nghi: n7.map(k => nghi[k]), coBuoi };
}
const THU_DAY = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];
const nhanNgay = k => { const [, m, d] = k.split("-"); return `${+d}/${+m}`; };
const THU_GON = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"], thuSo = k => new Date(k + "T12:00:00").getDay();
// Cột theo ngày, số ghi ngay trên cột: đọc được luôn, không phải chạm. cot: [{ ngay, so, vang?, nhan, nhat? }]; vang là phần xám chồng trên cột
function bieuDoCot(cot, noi) {
  const max = Math.max(1, ...cot.map(c => c.so + (c.vang || 0))), hom = todayVN();
  return `<div class="dash-cot-ve n${cot.length}" role="img" aria-label="${esc(cot.map(c => noi(c)).join("; "))}">${cot.map(c => { const tong = c.so + (c.vang || 0);
    return `<div class="dash-cot-o${c.ngay === hom ? " hom" : ""}${c.nhat ? " nhat" : ""}" title="${esc(noi(c))}"><div><b class="num">${c.nhan}</b>${tong ? `<i style="height:${(tong / max * 100).toFixed(1)}%">${c.vang ? `<u style="flex:${c.vang}"></u>` : ""}${c.so ? `<s style="flex:${c.so}"></s>` : ""}</i>` : ""}</div><small>${THU_GON[thuSo(c.ngay)]}</small>${cot.length > 7 ? `<small class="num">${+c.ngay.slice(8)}</small>` : ""}</div>`; }).join("")}</div>`;
}
const noiNgay = k => `${THU_DAY[thuSo(k)]} ${nhanNgay(k)}`, congSo = a => a.reduce((x, y) => x + y, 0);
function bdBaiNop(ngay, so) {
  const nay = congSo(so.slice(7)), truoc = congSo(so.slice(0, 7)), le = nay - truoc;
  return `<h2>Bài nộp</h2><p class="dash-y"><b class="num">${nay} bài</b> trong 7 ngày qua, ${le ? `${le > 0 ? "nhiều" : "ít"} hơn ${Math.abs(le)} bài so với 7 ngày trước đó` : "bằng 7 ngày trước đó"}</p>
    ${bieuDoCot(ngay.map((k, i) => ({ ngay: k, so: so[i], nhan: so[i], nhat: i < 7 })), c => `${noiNgay(c.ngay)}: ${c.so} bài`)}
    <p class="dash-chu"><span><i class="nhat"></i>7 ngày trước đó: ${truoc} bài</span><span><i></i>7 ngày qua: ${nay} bài</span></p>`;
}
function bdDiHoc(ngay, hoc, nghi) {
  const co = congSo(hoc), vang = congSo(nghi), pt = co + vang ? Math.round(co / (co + vang) * 100) : 0, n = Math.max(...nghi), i = nghi.indexOf(n);
  return `<h2>Đi học 7 ngày qua</h2><p class="dash-y">${co + vang ? `<b class="num">${pt}% có mặt</b>, ${vang ? `vắng ${vang} lượt${ngay.filter((_, j) => nghi[j]).length > 1 ? `, nhiều nhất ${THU_GON[thuSo(ngay[i])]} ${nhanNgay(ngay[i])} (${n} lượt)` : ` (${THU_GON[thuSo(ngay[i])]} ${nhanNgay(ngay[i])})`}` : "không ai vắng"}` : "Chưa có điểm danh"}</p>
    ${bieuDoCot(ngay.map((k, j) => ({ ngay: k, so: hoc[j], vang: nghi[j], nhan: hoc[j] + nghi[j] ? (nghi[j] ? `${hoc[j]}/${hoc[j] + nghi[j]}` : hoc[j]) : "–" })), c => `${noiNgay(c.ngay)}: ${c.so + c.vang ? `${c.so} có mặt, ${c.vang} vắng` : "không có điểm danh"}`)}
    <p class="dash-chu"><span><i></i>có mặt</span><span><i class="xam"></i>vắng, nghỉ phép</span><span>22/25: 22 em có mặt trên 25</span></p>`;
}
function lichThangDash(hom, coBuoi) {
  const [y, m] = hom.split("-").map(Number), dau = (new Date(y, m - 1, 1).getDay() + 6) % 7, so = new Date(y, m, 0).getDate();
  const thi = new Set(LICH_THI.map(e => e.ngay).filter(Boolean));
  const o = Array.from({ length: dau }, () => `<span></span>`);
  for (let d = 1; d <= so; d++) { const k = `${y}-${pad2(m)}-${pad2(d)}`;
    o.push(`<span class="${k === hom ? "hom" : thi.has(k) ? "thi" : coBuoi.has(k) ? "hoc" : ""}" title="${thi.has(k) ? "Có kỳ thi" : coBuoi.has(k) ? "Có điểm danh" : ""}">${d}</span>`); }
  return `<div class="dash-lt-thang"><b>Tháng ${m}, ${y}</b><div class="dash-lt-luoi">${["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map(t => `<em>${t}</em>`).join("")}${o.join("")}</div>
    <p class="dash-lt-chu"><span class="hoc">Có điểm danh</span><span class="thi">Ngày thi</span><span class="hom">Hôm nay</span></p></div>`;
}
// Điểm danh trên điện thoại: danh sách thành dải thẻ vuốt ngang (đỡ phải cuộn dài), có số thứ tự "3/25"
const ddNgang = () => matchMedia("(max-width:640px)").matches && !$("#dd-list").classList.contains("dd-doc");
function ddVuot() {
  const ul = $("#dd-list"); if (!ul) return;
  let dem = $("#dd-vuot"); if (!dem) { dem = document.createElement("p"); dem.id = "dd-vuot"; dem.className = "dd-vuot muted"; dem.setAttribute("aria-live", "polite"); ul.after(dem); }
  const the = [...ul.children].filter(x => x.classList.contains("dd-hv"));
  const ve = () => { if (!ddNgang() || the.length < 2) { dem.hidden = true; return; } const w = the[0].offsetWidth + 10, i = Math.min(the.length - 1, Math.round(ul.scrollLeft / w));
    dem.hidden = false; dem.innerHTML = `<b class="num">${i + 1}/${the.length}</b> · vuốt ngang để sang học viên khác`; };
  ul.onscroll = () => { cancelAnimationFrame(ul._raf); ul._raf = requestAnimationFrame(ve); }; ve();
}
// Bấm điểm danh xong thì tự trượt sang thẻ học viên kế tiếp
function ddTiep(b) {
  if (!ddNgang()) return; const ul = $("#dd-list"), li = b.closest("li"); if (!ul || !li) return;
  const w = li.offsetWidth + 10, i = Math.round(ul.scrollLeft / w);
  setTimeout(() => ul.scrollTo({ left: (i + 1) * w, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }), 450);
}
function renderDash(show) {
  const box = $("#dash"), tab = $("#tab-duoi"); if (!box || !tab) return;
  const vao = !!user && show;
  const doi = tab.hidden === vao;
  box.hidden = !vao; tab.hidden = !vao; document.body.classList.toggle("co-tab", vao);
  if (doi) requestAnimationFrame(() => dispatchEvent(new Event("resize"))); // nút Chì tự né menu dưới
  if (!vao) { box.innerHTML = ""; tab.innerHTML = ""; return; }
  const today = todayVN(), tin = lvUnreadMsgs() + lvUnreadTB();
  const nut = (href, ico, ten, so) => `<a href="${href}"><svg viewBox="0 0 24 24" aria-hidden="true">${icoTab[ico]}</svg><span>${ten}</span>${so ? `<b class="tab-so num">${so > 99 ? "99+" : so}</b>` : ""}</a>`;
  if (isTeacher) {
    if (window.__moHoaCu) { window.__moHoaCu = false; if (isAdmin) setTimeout(() => { location.hash = "#hoa-cu"; }, 0); }   // vào thẳng bằng link hoạ cụ: lúc mở trang chưa biết là quản lý
    // ---- Anh chị: việc cần xử lý hôm nay (số liệu thật từ bài nộp, nhận xét, việc được giao)
    const hv = roster.filter(r => r.vaiTro !== "giaovien");
    let canCham = 0; const chuaNop = new Set();
    homework.forEach(h => {
      const n = h.han ? ngayConLai(h.han) : null;
      hv.forEach(r => { if (!giaoCho(h, r)) return; const nop = progressAll[r.id]?.baitap?.[h.id], fb = feedbackAll[r.id]?.[h.id];
        if ((nop && !fb) || daNopLai(fb, nop)) canCham++;
        if (!nop && n !== null && n >= -7 && n <= 2 && nhanBai(h, r)) chuaNop.add(r.id); });
    });
    const viec = tacVuM ? tacVuM.dem().mo : 0;
    const o = (href, cls, so, chu) => `<a class="dash-so ${cls}" href="${href}"><b class="num">${so}</b><span>${chu}</span></a>`;
    box.innerHTML = `<div class="dash-dau"><div><p class="eyebrow">${isAdmin ? "Quản lý lớp" : esc(myChucVu || "Giáo viên")} · ${esc(TEN_NGAY[todayKey()])}</p><h1>Việc cần xử lý hôm nay</h1></div>
      <div class="dash-nut"><button class="btn primary small" type="button" id="dash-giao">+ Giao bài</button>${isAdmin ? `<button class="btn small" type="button" id="dash-viec">+ Giao việc</button>` : ""}</div></div>
      <div class="dash-sos">${o("#bai-tap", "vang", canCham, "bài cần chấm")}${o("#bai-tap", "do", chuaNop.size, "bạn chưa nộp (hạn gần)")}${o("#lam-viec", "xanh", viec, isAdmin ? "việc chưa xong" : "việc được giao")}${isAdmin ? o("#duyet", "tim", reqCount, "người chờ duyệt") : ""}</div>
      ${theBaiHomNay(hv, today)}
      ${(sl => ![...sl.nop, ...sl.hoc, ...sl.nghi].some(Boolean) ? `<div class="dash-bd dash-bd-rong">
        <section class="dash-o"><h2>Hoạt động của lớp</h2><p class="muted">14 ngày qua chưa có bài nộp, 7 ngày qua chưa có điểm danh. Điểm danh và giao bài thì biểu đồ hiện ở đây.</p>
          <div class="dash-nut"><a class="btn small primary" href="#diem-danh">Mở điểm danh</a><a class="btn small" href="#bai-tap">Xem bài tập</a></div></section>
        <section class="dash-o dash-bd-lich">${lichThangDash(today, sl.coBuoi)}</section></div>` : `<div class="dash-bd">
        <section class="dash-o dash-bd-duong">${bdBaiNop(sl.n14, sl.nop)}</section>
        <section class="dash-o dash-bd-cot">${bdDiHoc(sl.n7, sl.hoc, sl.nghi)}</section>
        <section class="dash-o dash-bd-lich">${lichThangDash(today, sl.coBuoi)}</section></div>`)(soLieuDash(today))}`;
    box.querySelector("[data-dngay]").onclick = () => setTimeout(() => { $('[data-kb-tab="ngay"]')?.click(); $("#kiem-bai")?.scrollIntoView({ block: "start" }); }, 80);
    $("#dash-giao").onclick = () => { location.hash = "#bai-tap"; requestAnimationFrame(() => { const c = $("#hw-composer"); if (c) { c.open = true; c.scrollIntoView({ block: "start", behavior: "smooth" }); setTimeout(() => $("#bt-ten")?.focus(), 300); } }); };
    if ($("#dash-viec")) $("#dash-viec").onclick = () => { location.hash = "#lam-viec"; requestAnimationFrame(() => $('#lv-tabs [data-lv="viec"]')?.click()); };
    tab.innerHTML = nut("#tong-quan", "tq", "Tổng quan") + nut("#bai-tap", "bt", "Bài tập", canCham) + nut("#diem-danh", "dd", "Điểm danh") + nut("#van-hanh", "cc", isAdmin ? "Vận hành" : "Chấm công").replace("<a ", '<a data-vh-mo="cc" ') + nut("#lam-viec", "td", "Trao đổi", tin + viec) + nut("#them", "them", "Thêm", isAdmin ? reqCount : 0);
    tab.querySelector("[data-vh-mo]").onclick = () => { try { sessionStorage.setItem("vh-mo", "cc"); } catch (er) {} };
  } else {
    // ---- Học viên: hôm nay em cần làm gì
    const ten = (myHv && myHv.ten) || (user && user.displayName) || "";
    const can = homework.filter(h => canLamLai(myFeedback[h.id], myProgress.baitap[h.id]) || !myProgress.baitap[h.id]).sort(thuTuLam);
    const bai = can.slice(0, 3).map(h => { const n = h.han ? ngayConLai(h.han) : null, [, m, d] = String(h.han || "").split("-"), ll = canLamLai(myFeedback[h.id], myProgress.baitap[h.id]);
      return `<li><div><b>${esc(h.ten)}</b><span class="dash-meta"><i class="chip">${esc(goc(h.khoa) || "Bài tập")}</i>${h.han ? `<span class="num">Hạn ${+d}/${+m}</span>` : ""}${ll ? `<i class="chip dash-ll">Cần làm lại</i>` : n !== null && n < 0 ? `<i class="chip dash-gap">Quá hạn, vẫn nộp được</i>` : n !== null && n <= 2 ? `<i class="chip dash-gap">${n === 0 ? "Hạn hôm nay" : `Còn ${n} ngày`}</i>` : ""}</span></div>
        <button class="btn small ${n !== null && n <= 2 || ll ? "primary" : ""}" type="button" data-nop-nhanh="${esc(h.id)}">${ll ? "Nộp lại" : "Nộp bài"}</button></li>`; }).join("");
    // Nhận xét mới nhất
    const nx = Object.entries(myFeedback || {}).filter(([, f]) => f && f.nhanXet).sort((a, b) => (b[1].luc || 0) - (a[1].luc || 0))[0];
    const nxBai = nx && homework.find(h => h.id === nx[0]);
    // Giáo trình: tiến độ các khoá được cấp + bài tiếp theo
    const cap = khoaDuocCap(), gt = tienDoGT(cap, myProgress), ds = lessons.filter(l => cap.includes(goc(l.khoa)) && !laLoTrinh(l) && !monCua(l.khoa));   // môn có lộ trình theo buổi thì đếm buổi; khoá khác đếm bài
    const mon = [...(gt ? gt.mon.map(m => ({ k: m.ten, ten: m.ten, tong: m.tong, xong: m.xong, dv: " buổi", tiep: m.xong < m.tong && m.dang ? { buoi: m.dang.id, ten: `${m.dang.nhan}: ${m.dang.ten}` } : null })) : []), ...[...new Set(ds.map(l => l.khoa))].map(k => { const b = ds.filter(l => l.khoa === k); return { k, ten: goc(k), tong: b.length, xong: b.filter(l => myProgress.bai[l.id]).length, tiep: b.find(l => !myProgress.bai[l.id]) }; })];
    const tong = mon.reduce((a, m) => a + m.tong, 0), xong = mon.reduce((a, m) => a + m.xong, 0), pt = tong ? Math.round(xong / tong * 100) : 0;
    const dang = mon.find(m => m.tiep && m.xong) || mon.find(m => m.tiep), tiep = dang && dang.tiep;
    const tuan = [...Object.values(myProgress.bai || {}), ...Object.values(myProgress.buoi || {})].filter(v => v > 1e12 && v > Date.now() - 7 * 864e5).length;
    const b = buoiToi(myHv && myHv.coso, myProgress.lichEm);
    const oGo = document.activeElement, dangGo = oGo && oGo.matches("[data-dn]") ? [oGo, oGo.selectionStart] : null;   // đang gõ điểm mà thẻ vẽ lại thì trả con trỏ về chỗ cũ
    box.innerHTML = `<div class="dash-dau"><div><p class="eyebrow">${daNopBai() ? "Chào mừng trở lại" : "Chào mừng em vào lớp"}</p><h1>${esc(ten ? ten.split(/\s+/).slice(-2).join(" ") : "em")}!</h1></div>${homework.length ? `<div class="dash-nop"><button type="button" class="btn primary big" data-nop-nhanh="${esc(can[0]?.id || "")}">📷 Nộp bài</button></div>` : ""}</div>
      <button type="button" class="dash-hoi" data-hoi-chi><i aria-hidden="true">✏️</i><span><b>Em cần tìm gì? Hỏi Bé Chì</b><small>Nộp bài ở đâu, xem điểm ở đâu, đổi mật khẩu…</small></span><i aria-hidden="true">›</i></button>
      <div class="dash-tat" role="group" aria-label="Em muốn xem gì">${[["data-tinh-diem", "🎯", "Tính điểm"], ["data-da-chua", "✏️", "Bài đã chữa"], ["data-lich-hoc", "📅", "Lịch học"], ["data-album", "🖼️", "Album"]].map(([d, i, t]) => `<button type="button" ${d}><i aria-hidden="true">${i}</i>${t}</button>`).join("")}</div>
      <div class="dash-luoi">
        ${batDau(can[0], dang) || lamTruoc(can, dang, b)}
        <section class="dash-o dash-buoi"><h2>Buổi học tiếp theo</h2>
          ${b ? `<p class="dash-mon"><span class="slot ${SLOT[b.mon] || "mt2"}">${esc(b.mon)}</span></p>
            <ul class="dash-tt"><li>📅 ${b.n === 0 ? "Hôm nay" : b.n === 1 ? "Ngày mai" : esc(TEN_NGAY[b.d]) + (b.n > 6 ? ` ${ngayVN(congNgay(todayVN(), b.n))}` : "")}</li><li>📍 ${esc(b.cs)}</li><li class="num">🕒 ${esc(b.ca.gio)}</li></ul>
            ${DO_MANG[b.mon] ? `<p class="muted dash-mang">Mang theo: ${esc(DO_MANG[b.mon])}</p>` : ""}` : `<p class="muted">Chưa có lịch học.</p>`}
          <a class="dash-them" href="#lich-hoc">Xem lịch tuần →</a></section>
        ${theHomNay()}
        <section class="dash-o dash-bai"><h2>Bài cần hoàn thành <span class="muted num">${can.length} bài</span></h2>
          ${bai ? `<ul class="dash-ds">${bai}</ul>` : `<p class="muted dash-trong">Em không còn bài giao nào cần nộp.${tiep ? ` Vẽ tiếp giáo trình: <b>${esc(tiep.ten)}</b>.` : ""}</p>`}
          ${can.length > 3 ? `<a class="dash-them" href="#bai-tap">Xem tất cả ${can.length} bài →</a>` : ""}</section>
        ${nx ? `<section class="dash-o dash-nx"><h2>Nhận xét mới</h2>
          ${`<p class="dash-nx-bai">${esc(nxBai ? nxBai.ten : "Bài tập")}${nx[1].diem ? ` · <b class="num">${esc(nx[1].diem)} điểm</b>` : ""}</p><blockquote>${esc(String(nx[1].nhanXet).slice(0, 160))}</blockquote>
            <a class="dash-them" href="#bai-tap" data-dcham>Xem bài đã chữa →</a>`}</section>` : ""}${hcHv ? hcHv.the() : ""}
        <section class="dash-o dash-mt"><h2>Tính điểm thi</h2><div data-diem-nhanh></div><a class="dash-them" href="#tinh-diem">Xem cách nâng từng môn →</a></section>
      </div>
      <details class="dash-nua" id="dash-nua"${dashMo ?? !laDT.matches ? " open" : ""}><summary>Tiến độ, lộ trình, hạng của em</summary><div class="dash-luoi">
        <section class="dash-o dash-td"><h2>Tiến độ học tập</h2>
          <div class="dash-vong" style="--pt:${pt}" role="img" aria-label="Đã hoàn thành ${pt}% giáo trình"><b class="num">${pt}%</b></div>
          <p>Đã xong <b class="num">${xong}/${tong}</b> ${ds.length ? "buổi và bài" : "buổi"}${tuan ? ` · tuần này <b class="num">${tuan}</b>` : ""}</p>
          ${tiep ? `<p class="dash-tiep">Tiếp theo: <b>${esc(tiep.ten)}</b><span class="muted">${esc(dang.ten)}</span></p><button class="btn primary small" type="button" ${tiep.buoi ? `data-dmon="${esc(dang.ten)}"` : `data-dtiep="${esc(tiep.id)}"`}>Học tiếp →</button>` : tong ? `<p class="muted">🎉 Em đã học xong các khoá được cấp.</p>` : ""}</section>
        ${mon.length ? `<section class="dash-o dash-lt"><h2>Lộ trình của em</h2><div class="dash-mons">${mon.map(m => `<button type="button" class="dash-monb${m === dang ? " on" : ""}" data-dmon="${esc(m.ten)}"><b>${esc(m.ten)}</b><small class="num">${m.xong}/${m.tong}${m.dv || " bài"}</small></button>`).join("")}</div></section>` : ""}
      </div></details>
`;
    box.querySelector("[data-hoi-chi]").onclick = () => troLyPromise.then(() => window.__troLy ? window.__troLy.mo("hoi") : toast("Bé Chì chưa tải xong. Kiểm tra mạng rồi thử lại.", "err"));   // Chì tải sau trang nên chờ có mới mở
    box.querySelector("[data-tinh-diem]").onclick = moTinhDiem;
    box.querySelector("[data-lich-hoc]").onclick = () => { location.hash = "#lich-hoc"; };
    box.querySelector("[data-da-chua]").onclick = () => { location.hash = "#bai-tap"; requestAnimationFrame(() => $('#hw-filter [data-h="cham"]')?.click()); };
    { const n = $("#dash-nua"), dat = () => $("#v-tong-quan").classList.toggle("nua-dong", !n.open); dat(); n.ontoggle = () => { dashMo = n.open; dat(); }; }
    box.querySelector("[data-bd-mo]")?.addEventListener("click", () => { store.set("lvkv-mo-buoi-" + mail, 1); setTimeout(renderTiles, 600); });
    { const c = box.querySelector("[data-bd-lich]"); if (c) c.onclick = () => { const l = $("#hn-lich"); l.open = hnMo = true; l.scrollIntoView({ block: "center" }); }; }
    ganHomNay(box); ganDiemNhanh(box.querySelector("[data-diem-nhanh]"), dangGo); taiHoaCu();
    if (hcHv) { hcHv.gan(box); if (window.__moHoaCu && hcXong && hcCua === mail) { window.__moHoaCu = false; if (!$(".hop-ov")) setTimeout(() => hcHv.mo(), 0); } }
    $$("#dash [data-dtiep]").forEach(x => x.onclick = () => { const l = lessons.find(y => y.id === x.dataset.dtiep); if (!l) return; khoaMuon = goc(l.khoa); lessonId = null; location.hash = "#giao-trinh"; requestAnimationFrame(() => { renderLessons(); moBai(l.id); }); });
    $$("#dash [data-dmon]").forEach(x => x.onclick = () => { khoaMuon = x.dataset.dmon; if (lessonId) dongBai(true); lessonId = null; gtLoc = "tat"; location.hash = "#giao-trinh"; requestAnimationFrame(() => { renderLessons(); $("#gt-wrap")?.scrollIntoView({ block: "start" }); }); });
    $$("#dash [data-dcham]").forEach(x => x.onclick = () => requestAnimationFrame(() => $('#hw-filter [data-h="cham"]')?.click()));
    if (window.__nopNhanh && homework.length) { window.__nopNhanh = false; setTimeout(() => moNopNhanh(), 0); }
    tab.innerHTML = nut("#tong-quan", "tq", "Tổng quan") + nut("#bai-tap", "bt", "Bài tập", can.length) + nut("#giao-trinh", "gt", "Giáo trình") + nut("#lam-viec", "td", "Trao đổi", tin) + nut("#them", "them", "Thêm", window.__troLy?.soNhac?.() || 0);
  }
  { const t = tab.querySelector('[href="#them"]'); t.setAttribute("role", "button"); t.setAttribute("aria-haspopup", "dialog"); t.onclick = e => { e.preventDefault(); moMucThem(); }; }
  danhDauTab(location.hash.slice(1));
  viTriTab();
}
// Thanh dưới đáy: báo cho CSS biết có bao nhiêu nút và nút nào đang mở, để vòng tròn trượt tới đúng chỗ
// Thanh dưới đáy: rê chuột / kéo ngón tay ngang thanh thì vòng tròn lướt theo; thả tay trên nút nào thì mở nút đó
{
  const t = $("#tab-duoi");
  if (t) {
    let keo = false, chan = false, dx = 0, x0 = 0;
    const viTri = e => { const r = t.getBoundingClientRect(), n = t.querySelectorAll("a").length || 1, w = (r.width - 8) / n;
      return Math.max(0, Math.min(n - 1, (e.clientX - r.left - 4) / w - .5)); };
    const theo = e => { const v = viTri(e); t.classList.add("luot"); t.style.setProperty("--i", v.toFixed(3));
      t.querySelectorAll("a").forEach((a, i) => a.classList.toggle("gan", i === Math.round(v))); };
    // Bề rộng một nút, chỉ đo khi thanh hiện ra, đổi cỡ hoặc đổi số nút. Đọc clientWidth trong viTriTab thì máy phải xếp lại cả trang lúc khởi động
    let rongThanh = 0;   // bề rộng phần trong của thanh, trình duyệt báo sẵn nên không phải hỏi lại
    const doRong = () => { const w = rongThanh / (t.querySelectorAll("a").length || 1); if (w > 0) t.style.setProperty("--w", w.toFixed(2) + "px"); };
    new ResizeObserver(es => { rongThanh = es[0].contentRect.width; doRong(); }).observe(t);
    new MutationObserver(doRong).observe(t, { childList: true });
    const traVe = () => { t.classList.remove("luot"); t.querySelectorAll("a.gan").forEach(a => a.classList.remove("gan")); viTriTab(); };
    t.addEventListener("pointerdown", e => { keo = true; dx = 0; x0 = e.clientX; });
    t.addEventListener("pointermove", e => { if (e.pointerType === "mouse" || keo) { dx = Math.max(dx, Math.abs(e.clientX - x0)); theo(e); } }, { passive: true });
    t.addEventListener("pointerup", e => { if (!keo) return; keo = false;
      if (dx > 12) { const a = t.querySelectorAll("a")[Math.round(viTri(e))]; traVe(); chan = true; setTimeout(() => chan = false, 400); if (a) a.click(); } else traVe(); });
    // Kéo xong: chặn cú "click" thật trình duyệt tự bắn ra ở nút bắt đầu kéo, chỉ giữ cú mở nút nơi thả tay
    t.addEventListener("click", e => { if (chan && e.isTrusted) { e.preventDefault(); e.stopPropagation(); } }, true);
    t.addEventListener("pointerleave", () => { keo = false; traVe(); });
    t.addEventListener("pointercancel", () => { keo = false; traVe(); });
  }
}
// Giáo trình, Khoá học, eBook nằm trong mục Bài tập: không có nút riêng thì sáng nút Bài tập
function danhDauTab(page) {
  const ds = $$("#tab-duoi a"), co = p => ds.some(x => x.getAttribute("href") === "#" + p), p = co(page) ? page : ["giao-trinh", "de-thi", "khoa-hoc", "ebook"].includes(page) ? "bai-tap" : page;
  // Trang nằm sau nút Thêm (Quản lý, Tài khoản…): sáng nút Thêm và ghi tên trang đang mở
  const goc = p !== "home" && !co(p) && document.querySelector(`#acc-nav [data-acc="${CSS.escape(p)}"]`), nutThem = ds.find(x => x.getAttribute("href") === "#them");
  if (nutThem) nutThem.querySelector("span").textContent = goc ? [...goc.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join("").trim() : "Thêm";
  ds.forEach(x => { if (x.getAttribute("href") === "#" + p || (goc && x === nutThem)) x.setAttribute("aria-current", "page"); else x.removeAttribute("aria-current"); });
}
function viTriTab() {
  const t = $("#tab-duoi"); if (!t) return;
  const ds = [...t.querySelectorAll("a")], i = ds.findIndex(x => x.hasAttribute("aria-current"));
  t.style.setProperty("--n", ds.length || 1); t.classList.toggle("co-chon", i >= 0);
  if (i >= 0) t.style.setProperty("--i", i);
}
function renderTiles() {
  try { veLoTrinh(); } catch (e) { console.warn(e); }
  const box = $("#acc-tiles"); if (!box) return;
  const show = canLearnNow();
  box.hidden = !show; { const xh = $("#xep-hang"); if (xh) xh.hidden = !show; }
  { const na = $("#nav-acct"), hv = !!user && show; let k = $("#nav-ka");
    if (hv) { const ten = (!isTeacher && myHv && myHv.ten) || (user && user.displayName) || (mail || "").split("@")[0];
      // học viên: khung theo hạng · anh chị: khung riêng (Quản lý vàng, Giáo viên xanh)
      const t = isTeacher ? (isAdmin ? { r: { ma: "QL", mau: "#ffc400", kim: "Quản lý", ten: "Quản lý lớp" }, i: 5 } : { r: { ma: "GV", mau: "#57a6ff", kim: "Giáo viên", ten: "Giáo viên" }, i: 3 })
        : tinhRank(myDiemdanh, myProgress, myFeedback, ten);
      if (!k) { k = document.createElement("span"); k.id = "nav-ka"; na.prepend(k); }
      k.innerHTML = khungAvatar(t.r, t.i, ten, myAvatar, "nav"); na.classList.add("has-ka"); na.title = isTeacher ? `Tài khoản · ${t.r.ten}` : `Tài khoản · Hạng ${t.r.ma} · ${t.r.ten}`;
    } else if (k) { k.remove(); na.classList.remove("has-ka"); na.removeAttribute("title"); } }
  // Ảnh đại diện trên thẻ tài khoản: bấm vào để đổi (mỗi tài khoản một ảnh riêng)
  { const wa = $("#who-ava"); if (wa) { wa.hidden = !user || needVerify;
    if (!wa.hidden) { const ten = (!isTeacher && myHv && myHv.ten) || (user && user.displayName) || (mail || "").split("@")[0];
      const t = isTeacher ? (isAdmin ? { r: { ma: "QL", mau: "#ffc400", kim: "Quản lý", ten: "Quản lý lớp" }, i: 5 } : { r: { ma: "GV", mau: "#57a6ff", kim: "Giáo viên", ten: "Giáo viên" }, i: 3 })
        : approved ? tinhRank(myDiemdanh, myProgress, myFeedback, ten) : { r: RANK[0], i: 0 };
      wa.innerHTML = khungAvatar(t.r, t.i, ten, myAvatar, "lg") + `<span class="ava-sua" aria-hidden="true">✎</span>`; } } }
  { const wr = $("#who-rank"); if (wr) { const hv = show && !isTeacher; wr.hidden = !hv;
    if (hv) { const av = $("#who-avatar"); if (av) av.hidden = true; const ten = (myHv && myHv.ten) || (user && user.displayName), t = tinhRank(myDiemdanh, myProgress, myFeedback, ten), tt = tinhThanhTuu(myDiemdanh, myProgress, myFeedback, ten, homework);
      wr.innerHTML = `${huyHieu(t.r, t.i, "xs", ten)}<span class="muted"><b class="num">${t.xp} XP</b> · ${tt.filter(a => a.cap).length}/${tt.length} thành tựu</span><a href="#xep-hang">Xem hạng & thành tựu →</a>`; } } }
  capNhatVaiTro();
  { const av = $("#av-doi"); if (av) av.hidden = !user; }
  baoTroLy(show); try { veVinhDanh(); renderXHQL(); veHoaCuQL(); } catch (e) {}
  renderDash(show);
  if (!show) { box.innerHTML = ""; return; }
  const today = todayVN();
  const tin = lvUnreadMsgs(), tb = lvUnreadTB(), viec = lvMyOpenTasks();
  const tdE = tienDoGT(khoaDuocCap(), myProgress);
  const moBai = homework.filter(h => !h.han || h.han >= today).length;
  const the = {
    td: { href: "#lam-viec", t: "Trao đổi", n: tin + tb + viec, d: tin + tb + viec ? [tin && `${tin} tin nhắn mới`, tb && `${tb} thông báo mới`, viec && `${viec} việc chưa xong`].filter(Boolean).join(" · ") : (isTeacher ? "Nhắn tin, thông báo, giao việc" : "Nhắn anh chị, xem thông báo của lớp") },
    ql: isAdmin && { href: "#duyet", t: "Quản lý học viên", n: reqCount, d: `${roster.length} học viên` + (reqCount ? ` · ${reqCount} chờ duyệt` : " · % đỗ, duyệt tài khoản") },
    dd: { href: "#diem-danh", t: "Điểm danh", d: "Điểm danh buổi hôm nay" },
    bt: { href: "#bai-tap", t: "Giao và chấm bài", d: moBai ? `${moBai} bài đang mở` : "Chưa có bài đang mở" },
    vh: { href: "#van-hanh", t: "Vận hành", d: isAdmin ? "Chấm công, ca dạy, hoạ cụ" : "Chấm công, ca dạy, bàn giao" },
    gt: { href: "#giao-trinh", t: "Giáo trình", d: tdE ? `${tdE.mon.length} môn · ${tdE.tong} buổi` : "Kiến thức và bài tập theo buổi" },
    de: { href: "#de-thi", t: "Đề thi các năm", d: "Đề của từng trường, từng năm" },
    kh: { href: "#khoa-hoc", t: "Khóa học, eBook", d: "Video tham khảo, sách và tài liệu" },
    nt: coArt() && { href: "#goc-nghe-thuat", t: "Góc nghệ thuật", d: "Phim ảnh, kiến thức, tài liệu miễn phí" },
    bv: { href: "#noi-bat", t: "Đăng bài vẽ", d: "Chụp bài học viên, đăng lên web" },
    tn: { href: "#ban-tin", t: "Đăng bản tin", d: "Tin nổi bật tuần, hoạ cụ, lý thuyết" },
    tk: { href: "#tai-khoan", t: "Tài khoản", d: isTeacher ? "Ảnh đại diện, đăng xuất" : "Sửa thông tin, đổi ảnh, cài đặt" },
    app: matchMedia("(max-width:820px)").matches && !matchMedia("(display-mode: standalone)").matches && store.get("lvkv-app-installed", 0) !== 1 && { href: "#tai-khoan", t: "Cài lên điện thoại", d: "Mở lớp từ màn hình chính như một ứng dụng" }
  };
  const nhom = isTeacher ? [["Làm hằng ngày", ["td", "ql", "dd", "bt"]], ["Nội dung lớp và tiện ích", ["vh", "gt", "de", "kh", "nt", "bv", "tn", "tk", "app"]]] : [["", ["td", "tk", "kh", "nt", "app"]]];   // học viên đã có Bài tập, Giáo trình, Đề thi ở lối đi nhanh phía trên
  const o = x => `<a class="acc-tile" href="${x.href}"><b><span class="at-ten">${x.t}</span>${x.n ? `<i class="nbadge num" aria-label="${x.n} mục mới">${x.n > 99 ? "99+" : x.n}</i>` : ""}</b><span class="muted">${esc(x.d)}</span></a>`;
  box.innerHTML = (!isTeacher ? theRank(tinhRank(myDiemdanh, myProgress, myFeedback, (myHv && myHv.ten) || (user && user.displayName))) + theThanhTuu(tinhThanhTuu(myDiemdanh, myProgress, myFeedback, (myHv && myHv.ten) || (user && user.displayName), homework)) : "")
    + nhom.map(([ten, ds]) => (ten ? `<h2 class="acc-nhom">${ten}</h2>` : "") + ds.map(k => the[k]).filter(Boolean).map(o).join("")).join("");
}

/* ================= Đổi ảnh đại diện (tự cắt vuông, thu nhỏ còn ~20 KB) ================= */
function luuAvatar(url) {
  if (!user || !mail) return;
  myAvatar = url || "";
  try { url ? localStorage.setItem(AVA_KEY(mail), url) : localStorage.removeItem(AVA_KEY(mail)); } catch (e) {}
  renderTiles(); renderMyProg && renderMyProg();
  const st = $("#av-st");
  if (!db) { if (st) st.textContent = "Đã đổi trên máy này ✓"; return; }
  const viec = [setDoc(doc(db, "anhdaidien", mail), { anh: myAvatar, luc: Date.now() })];
  if (!isTeacher && approved) viec.push(luuTienDo({ anh: myAvatar || "" }));
  timed("Lưu ảnh đại diện", Promise.all(viec))
    .then(() => { if (st) st.textContent = url ? "Đã lưu ảnh mới ✓" : "Đã bỏ ảnh ✓"; setTimeout(() => { if (st) st.textContent = ""; }, 3000); })
    .catch(() => { if (st) st.textContent = "Đã đổi trên máy này. Chưa lưu lên lớp được, thử lại sau."; });
}
{ const f = $("#av-file");
  if (f) f.addEventListener("change", () => {
    const file = f.files && f.files[0]; f.value = ""; if (!file) return;
    if (!/^image\//.test(file.type)) { $("#av-st").textContent = "Chọn một tấm ảnh nhé."; return; }
    const img = new Image(), u = URL.createObjectURL(file);
    img.onload = () => {
      const n = Math.min(img.naturalWidth, img.naturalHeight), cv = document.createElement("canvas"); cv.width = cv.height = 192;
      cv.getContext("2d").drawImage(img, (img.naturalWidth - n) / 2, (img.naturalHeight - n) / 2, n, n, 0, 0, 192, 192);
      URL.revokeObjectURL(u); luuAvatar(cv.toDataURL("image/jpeg", .85));
    };
    img.onerror = () => { URL.revokeObjectURL(u); $("#av-st").textContent = "Không mở được ảnh này, thử ảnh khác."; };
    img.src = u;
  });
  const x = $("#av-xoa"); if (x) x.onclick = () => luuAvatar("");
  const w = $("#who-ava"); if (w) w.onclick = () => f && f.click();
}

/* ================= Anh chị cộng XP / trao thành tựu ngay trên web ================= */
// Nội dung công khai (xếp hạng, bài vẽ, bản tin, đội ngũ, thời gian biểu).
// Tiết kiệm lượt đọc (gói miễn phí 50.000 lượt/ngày): khách và học viên đọc MỘT LẦN rồi giữ trên máy 3 giờ.
// Anh chị giáo viên/quản lý thì nghe thay đổi trực tiếp (sửa xong thấy ngay).
let congKhaiSong = false;
const CK_LUC = "lvkv-ck-luc";   // lúc cả 3 bảng cùng về từ máy chủ; mở trang thường xuyên không gia hạn mốc này
async function docCongKhai(song) {
  if (!db || congKhaiSong) return;
  if (song) congKhaiSong = true;
  else await publicContentReady;
  if (!song && congKhaiSong) return;   // trong lúc chờ đã đăng nhập vai anh chị
  const conMoi = !song && congKhaiCoSan && Date.now() - (Number(store.get(CK_LUC, 0)) || 0) < 3 * 36e5;
  const doc1 = (ref, ok, loi) => song ? onSnapshot(ref, ok, loi) : getDoc(ref).then(ok, loi || (() => {}));
  let du = 0;
  const bang1 = (ref, ok, loi) => song ? onSnapshot(ref, ok, loi) : conMoi ? null
    : getDocsFromServer(ref).then(x => { if (congKhaiSong) return; ok(x); if (++du === 3) store.set(CK_LUC, Date.now()); }, loi || (() => {}));
  // XP thưởng & thành tựu anh chị trao trên web: ai cũng xem được (hiện ở Top rank)
  bang1(collection(db, "xephang"), snap => { apXepHang(snap.docs.map(d => ({ id: d.id, ...d.data() }))); savePublicContent("xephang"); },
    () => { xhLoi = true; try { veVinhDanh(); renderXHQL(); } catch (e) {} });
  // Bài vẽ anh chị đăng + Top 5 quản lý chọn: ai cũng xem được trên trang chủ
  bang1(collection(db, "baive"), snap => {
    const tatCa = snap.docs.map(d => ({ id: d.id, ...d.data() })); TIENBO_DONG = tatCa.filter(b => b.kieu === "tienbo"); veTienBo();
    BAIVE_DONG = tatCa.filter(b => b.kieu !== "tienbo").map(b => ({ ...b, hang: Number(b.hang) || 0 })); baiVeLoi = false; savePublicContent("baive");
    // Gộp các snapshot cùng khung hình, rồi cập nhật ngay khi trình duyệt sẵn sàng vẽ.
    cancelAnimationFrame(baiHen); baiHen = requestAnimationFrame(() => { renderGallery(); veTopRank(); dispatchEvent(new Event("baive-doi")); });
    try { renderTop5(); renderTiles(); } catch (e) {}    }, () => { baiVeLoi = true; try { renderTop5(); } catch (e) {} });
  doc1(doc(db, "cauhinh", "doingu"), d => { if (d.exists() && Array.isArray(d.data().ds)) { GIAO_VIEN.splice(0, GIAO_VIEN.length, ...d.data().ds); savePublicContent("doingu"); renderGiaoVien(); } }, () => {});
  // Thời gian biểu quản lý sửa trên web (ai cũng đọc được)
  doc1(doc(db, "cauhinh", "thoigianbieu"), d => { if (d.exists()) apTKB((d.data() || {}).tkb, true); }, () => {});
  // Bản tin nổi bật
  bang1(collection(db, "bantin"), snap => { BANTIN_DONG = snap.docs.map(d => ({ id: d.id, ...d.data() })); banTinLoi = false; savePublicContent("bantin"); renderBanTin(); },
    () => { banTinLoi = true; });
}
let xhDS = [], xhLoi = false, xhTai = false;

/* ===== Vinh danh trên trang chủ: học viên tiêu biểu trong tháng (danh sách gọn kiểu Top rank cũ, ảnh thật) + một dải ban cán sự lớp =====
   Lưu ở bảng xephang: loai "vinhdanh" (hang 1–3 nếu xếp Nhất, Nhì, Ba), "cansu" (chucVu), "thanhtuu" (huy hiệu anh chị trao). anh: ảnh đã nén.
   Ô "tu-<tháng>-n" do mã trên Google tự tính mỗi ngày (đi học, nộp bài, điểm cao). Quản lý thêm / sửa / xoá thêm bằng tay; bản tay luôn đứng trước bản tự động. */
const laTu = x => /^tu-/.test(x.id || "");
const CAN_SU = ["Lớp trưởng", "Lớp phó", "Lớp phó học tập", "Tổ trưởng"], VD_HANG = { 1: "Nhất", 2: "Nhì", 3: "Ba" };
// Ảnh của mục này; chưa có thì dùng lại ảnh đã đăng gần nhất của chính bạn đó (tải một lần, tháng sau tự có)
const vdAnh = x => { const co = y => /^data:image\/(webp|jpeg|png);base64,/.test(y.anh || ""); return co(x) ? x.anh : (xhDS.find(y => y.hocVien === x.hocVien && co(y)) || {}).anh || AVATAR[x.hocVien] || ""; };
const vdHinh = (x, w, h) => vdAnh(x) ? `<img src="${esc(vdAnh(x))}" alt="${esc(x.hocVien)}" loading="lazy" decoding="async" width="${w}" height="${h}">` : `<span class="vd-ini" aria-hidden="true">${esc(initials(x.hocVien))}</span>`;
function veVinhDanh() {
  const box = $("#vd-body"); if (!box) return;
  const now = new Date(Date.now() + 7 * 36e5), thang = now.getUTCMonth(), nam = now.getUTCFullYear();
  const cungThang = t => { const d = new Date(t + 7 * 36e5); return d.getUTCMonth() === thang && d.getUTCFullYear() === nam; };
  $("#vd-thang") && ($("#vd-thang").textContent = `tháng ${thang + 1}/${nam}`);
  const vinh = xhDS.filter(x => (x.loai === "vinhdanh" || x.loai === "thanhtuu") && x.hocVien);
  let ds = vinh.filter(x => cungThang(x.luc || 0)), cu = false;
  ds = [...ds.filter(x => !laTu(x)), ...ds.filter(laTu).filter(x => !ds.some(y => !laTu(y) && y.loai === "vinhdanh" && y.hocVien === x.hocVien)).sort((a, b) => a.id.localeCompare(b.id))];
  if (!ds.length) { ds = vinh.slice(0, 6); cu = !!ds.length; }
  // Nhất, Nhì, Ba lên đầu (trùng hạng thì lấy bạn mới nhất), còn lại theo ngày
  const hang = new Map(); [1, 2, 3].forEach(h => { const x = ds.find(y => y.loai === "vinhdanh" && Number(y.hang) === h); if (x) hang.set(x, h); });
  ds = [...hang.keys(), ...ds.filter(x => !hang.has(x))];
  const cs = []; xhDS.filter(x => x.loai === "cansu" && x.hocVien).forEach(x => { if (!cs.some(y => y.chucVu === x.chucVu && y.hocVien === x.hocVien)) cs.push(x); });
  cs.sort((a, b) => CAN_SU.indexOf(a.chucVu) - CAN_SU.indexOf(b.chucVu));
  const sua = x => isAdmin ? `<span class="vd-nut">${x.loai === "thanhtuu" ? "" : `<button type="button" class="linkish" data-vds="${esc(x.id)}">Sửa</button>`}<button type="button" class="linkish" data-vdx="${esc(x.id)}">${laTu(x) ? "Ẩn bạn này" : "Xoá"}</button></span>` : "";
  const dong = x => { const h = hang.get(x);
    return `<li class="${h ? "h" + h : ""}"><span class="vd-hinh">${vdHinh(x, 72, 72)}${h ? `<i class="num" aria-hidden="true">${h}</i>` : ""}</span>
      <span class="vd-chu"><b>${esc(x.hocVien)}</b><small>${x.loai === "thanhtuu" ? "🏆 " + esc((THANH_TUU.find(a => a.ma === x.ma) || {}).ten || "Thành tựu") + (x.ghiChu ? " · " : "") : ""}${esc(x.ghiChu || "")}</small>${sua(x)}</span>
      <span class="vd-phai">${h ? "Hạng " + VD_HANG[h] : fmtDate(x.luc).replace(/\/\d{4}$/, "")}</span></li>`; };
  box.innerHTML = `
    ${isAdmin ? `<p class="muted vd-cu">Danh sách tự cập nhật lúc 6h, 20h và 22h theo buổi học, bài nộp và điểm trong tháng. Bấm Sửa để thêm ảnh.</p><div class="ctas vd-ql"><button class="btn primary small" type="button" id="vd-them">+ Vinh danh</button><button class="btn small" type="button" id="vd-cs">+ Ban cán sự</button><a class="btn small" href="#xep-hang">Cộng / bớt XP</a></div>` : ""}
    ${ds.length ? `${cu ? `<p class="muted vd-cu">Tháng này chưa có vinh danh mới. Gần đây nhất:</p>` : ""}<ol class="vd-list">${ds.map(dong).join("")}</ol>`
      : !xhTai ? `<p class="muted">${xhLoi ? "Chưa tải được mục này. Em mở lại trang sau ít phút nhé." : "Đang tải…"}</p>`
      : `<p class="muted">Tháng này chưa có vinh danh. Anh chị sẽ cập nhật khi có bạn đạt thành tích.</p>`}
    ${cs.length ? `<div class="vd-cs"><h3>Ban cán sự</h3><ul>${cs.map(x => `<li><span class="vd-hinh">${vdHinh(x, 40, 40)}</span><span class="vd-chu"><b>${esc(x.hocVien)}</b><small>${esc(x.chucVu || "")}</small>${sua(x)}</span></li>`).join("")}</ul></div>` : ""}`;
  $("#vinh-danh").hidden = xhTai && !xhLoi && !ds.length && !cs.length && !isTeacher;   // tháng chưa có ai thì khách khỏi thấy một mục trống
  $("#vd-them") && ($("#vd-them").onclick = () => moVinhDanh("vinhdanh"));
  $("#vd-cs") && ($("#vd-cs").onclick = () => moVinhDanh("cansu"));
  box.querySelectorAll("[data-vds]").forEach(b => b.onclick = () => { const x = xhDS.find(y => y.id === b.dataset.vds); if (x) moVinhDanh(x.loai, x); });
  box.querySelectorAll("[data-vdx]").forEach(b => { const x = xhDS.find(y => y.id === b.dataset.vdx); confirmButton(b, () => xoaVinhDanh(x), laTu(x) ? "Bấm lần nữa để ẩn" : undefined); });
}
// Mục tự động: xoá thôi thì hôm sau mã lại ghi, nên đánh dấu ở hồ sơ để mã bỏ qua bạn đó
async function xoaVinhDanh(x) {
  const b = writeBatch(db); b.delete(doc(db, "xephang", x.id));
  if (laTu(x)) { const hv = roster.filter(r => String(r.ten || "").trim() === x.hocVien);
    if (hv.length !== 1) return toast(hv.length ? "Có hai bạn trùng tên, chưa ẩn được. Đổi tên một bạn cho khác rồi thử lại." : "Chưa tải xong danh sách học viên, thử lại sau.", "err");
    b.set(doc(db, "hocvien", hv[0].id), { anVinhDanh: true }, { merge: true }); }
  await b.commit(); toast(laTu(x) ? "Đã ẩn. Bạn này sẽ không tự lên vinh danh nữa." : "Đã xoá.");
}
function moVinhDanh(loai, cu) {
  const ten = [...new Set(roster.map(r => r.ten).filter(Boolean))].sort((a, b) => a.localeCompare(b, "vi")), cs = loai === "cansu";
  const tu = cu && laTu(cu);   // sửa mục tự động = lưu thành mục của quản lý, mã không ghi đè
  const chon = (v, n) => String(v) === String(n) ? " selected" : ""; let anh = (cu && cu.anh) || "", dangNen = false;
  const h = moHop(`<form class="vd-f" id="f-vd"><h3>${cu ? "Sửa" : "Thêm"} ${cs ? "ban cán sự" : "vinh danh"}</h3>
    <label>Học viên<input id="vd-ten" list="vd-ds-ten" required maxlength="80" placeholder="Gõ họ tên học viên" value="${esc(cu?.hocVien || "")}"></label>
    <datalist id="vd-ds-ten">${ten.map(t => `<option value="${esc(t)}">`).join("")}</datalist>
    ${cs ? `<label>Chức vụ<select id="vd-cv">${CAN_SU.map(c => `<option${chon(c, cu?.chucVu)}>${c}</option>`).join("")}</select></label>`
      : `<label>Thành tích<input id="vd-gc" required maxlength="120" placeholder="VD: Thủ khoa thi thử 20/12 · 8,5 điểm" value="${esc(cu?.ghiChu || "")}"></label>
         <label>Xếp hạng<select id="vd-hang"><option value="0">Không xếp hạng</option>${[1, 2, 3].map(n => `<option value="${n}"${chon(n, cu?.hang)}>Hạng ${VD_HANG[n]}</option>`).join("")}</select></label>
         ${cu ? "" : `<label>Kèm XP<select id="vd-xp">${[0, 20, 50, 100, 200, -20, -50, -100].map(n => `<option value="${n}">${n ? (n > 0 ? "+" : "") + n + " XP" : "Không cộng XP"}</option>`).join("")}</select></label>`}`}
    <label>Ảnh học viên<input id="vd-file" type="file" accept="image/*"><small class="muted">Nên dùng ảnh dọc, rõ mặt. Hỏi ý học viên và phụ huynh trước khi đăng.</small></label>
    <div class="vd-xem" id="vd-xem"></div>
    <div><button class="btn primary" type="submit">Lưu</button> <span class="status" id="vd-st" role="status"></span></div></form>`, "Vinh danh");
  const xem = () => { $("#vd-xem").innerHTML = anh ? `<img src="${esc(anh)}" alt="Ảnh sẽ đăng"><button type="button" class="linkish" id="vd-bo">Bỏ ảnh</button>` : ""; const b = $("#vd-bo"); if (b) b.onclick = () => { anh = ""; $("#vd-file").value = ""; xem(); }; };
  xem();
  $("#vd-file").onchange = async e => { const f = e.target.files[0]; if (!f) return; dangNen = true; $("#vd-st").textContent = "Đang xử lý ảnh…";
    try { anh = await nenAnh(f, 720, 140000); $("#vd-st").textContent = ""; } catch (err) { $("#vd-st").textContent = err.message; } dangNen = false; if ($("#vd-xem")) xem(); };
  $("#f-vd").onsubmit = async e => {
    e.preventDefault(); if (dangNen) return;
    const hv = $("#vd-ten").value.trim(), nut = e.target.querySelector("[type=submit]"); if (!hv) return;
    const d = { hocVien: hv, loai, luc: (!tu && cu?.luc) || Date.now(), nguoi: tenToi() };
    if (cs) { d.chucVu = $("#vd-cv").value; d.ghiChu = d.chucVu; } else { d.ghiChu = $("#vd-gc").value.trim(); const n = Number($("#vd-hang").value); if (n) d.hang = n; }
    if (anh) d.anh = anh;
    const xp = Number($("#vd-xp")?.value || 0);
    $("#vd-st").textContent = "Đang lưu…"; nut.disabled = true;
    try {
      const b = writeBatch(db); b.set(cu && !tu ? doc(db, "xephang", cu.id) : doc(collection(db, "xephang")), d);
      const an = !cs && roster.filter(r => r.anVinhDanh && String(r.ten || "").trim() === hv); if (an && an.length === 1) b.set(doc(db, "hocvien", an[0].id), { anVinhDanh: false }, { merge: true });   // vinh danh tay = cho hiện lại
      if (xp) b.set(doc(collection(db, "xephang")), { hocVien: hv, loai: "xp", xp, ghiChu: d.ghiChu, luc: d.luc, nguoi: d.nguoi });
      await timed("Lưu vinh danh", b.commit()); toast("Đã lưu vinh danh."); h.dong();
    } catch (err) { nut.disabled = false; $("#vd-st").textContent = err && err.code === "permission-denied" ? "Máy chủ không cho lưu. Đăng nhập lại bằng tài khoản quản lý rồi thử." : err && err.code === "resource-exhausted" ? "Máy chủ đang hết lượt trong ngày, thử lại sau 15h." : "Chưa lưu được, kiểm tra mạng."; }
  };
}
function apXepHang(all) {
  XP_DONG = all.filter(x => x.loai === "xp").map(x => ({ ...x, xp: Number(x.xp) || 0 }));
  TT_DONG = all.filter(x => x.loai === "thanhtuu");
  xhDS = all.slice().sort((a, b) => (b.luc || 0) - (a.luc || 0)); xhTai = true;
  veTopRank(); dispatchEvent(new Event("xephang-doi"));
  try { veVinhDanh(); renderTiles(); renderMyProg(); renderXHQL(); } catch (e) {}
}
function renderXHQL() {
  const box = $("#xh-ql"); if (!box) return;
  box.hidden = !(user && isAdmin); // chỉ quản lý cộng XP / trao thành tựu
  if (box.hidden) return;
  const ten = [...new Set([...roster.map(r => r.ten), ...nbAll().filter(b => !b.tg && b.hocVien).map(b => b.hocVien)].filter(Boolean))].sort((a, b) => a.localeCompare(b, "vi"));
  const dangGo = document.activeElement && box.contains(document.activeElement);
  if (dangGo && box.dataset.ve) { veDSXH(); return; }
  box.dataset.ve = 1;
  box.innerHTML = `<h3>⭐ Cộng / bớt XP · trao thành tựu</h3>
    <p class="muted">Dùng khi học viên có bài xuất sắc, chăm chỉ, đạt thủ khoa thi thử… Hạng và thành tựu cập nhật ngay cho cả lớp thấy.</p>
    ${xhLoi ? `<p class="xh-loi">Máy chủ chưa cho lưu mục này. Quản lý cần dán luật bảo mật mới (firestore.rules) một lần.</p>` : ""}
    <form id="f-xh" class="xh-f">
      <label>Học viên<input id="xh-ten" list="xh-ds-ten" required maxlength="80" placeholder="Gõ tên học viên"></label>
      <datalist id="xh-ds-ten">${ten.map(t => `<option value="${esc(t)}">`).join("")}</datalist>
      <div class="seg xh-loai" role="group" aria-label="Loại"><button type="button" data-l="xp" aria-pressed="true">+ XP</button><button type="button" data-l="thanhtuu" aria-pressed="false">🏆 Thành tựu</button></div>
      <label class="xh-xp">Số XP<select id="xh-xp">${[20, 50, 100, 200, 500, -20, -50, -100, -200].map(n => `<option value="${n}">${n > 0 ? "+" : ""}${n} XP</option>`).join("")}</select></label>
      <label class="xh-tt" hidden>Thành tựu<select id="xh-tt">${THANH_TUU.map(a => `<option value="${a.ma}">${esc(a.ten)}${a.trao ? " (anh chị trao)" : ""}</option>`).join("")}</select></label>
      <label class="xh-gc">Lý do<input id="xh-gc" maxlength="120" required placeholder="VD: Bài màu tuần 3 xuất sắc"></label>
      <button class="btn primary" type="submit">Lưu</button><span class="status" id="xh-st"></span>
    </form>
    <div id="xh-ds"></div>`;
  let loai = "xp";
  box.querySelectorAll(".xh-loai button").forEach(b => b.onclick = () => {
    loai = b.dataset.l; box.querySelectorAll(".xh-loai button").forEach(x => x.setAttribute("aria-pressed", x === b));
    box.querySelector(".xh-xp").hidden = loai !== "xp"; box.querySelector(".xh-tt").hidden = loai !== "thanhtuu";
  });
  $("#f-xh").onsubmit = async e => {
    e.preventDefault();
    const d = { hocVien: $("#xh-ten").value.trim(), loai, ghiChu: $("#xh-gc").value.trim(), luc: Date.now(), nguoi: tenToi() };
    if (loai === "xp") d.xp = Number($("#xh-xp").value); else d.ma = $("#xh-tt").value;
    if (!d.hocVien) return;
    $("#xh-st").textContent = "Đang lưu…";
    try { await timed("Lưu XP", addDoc(collection(db, "xephang"), d)); $("#xh-st").textContent = "Đã lưu ✓"; $("#xh-gc").value = ""; toast(loai === "xp" ? `Đã ${d.xp > 0 ? "cộng" : "bớt"} ${Math.abs(d.xp)} XP cho ${d.hocVien}` : `Đã trao thành tựu cho ${d.hocVien}`); }
    catch (err) { $("#xh-st").textContent = err && err.code === "permission-denied" ? "Chưa lưu được: cần dán luật bảo mật mới." : "Chưa lưu được, kiểm tra mạng."; }
  };
  veDSXH();
}
function veDSXH() {
  const el = $("#xh-ds"); if (!el) return;
  const tay = xhDS.filter(x => !laTu(x));
  el.innerHTML = tay.length ? `<h4>Đã trao gần đây</h4><ul class="xh-ds">${tay.slice(0, 20).map(x => `<li><b>${esc(x.hocVien)}</b>
    <span>${x.loai === "xp" ? `${Number(x.xp) > 0 ? "+" : ""}${Number(x.xp) || 0} XP` : x.loai === "vinhdanh" ? "⭐ Vinh danh" : x.loai === "cansu" ? "👑 " + esc(x.chucVu || "Cán sự") : "🏆 " + esc((THANH_TUU.find(a => a.ma === x.ma) || {}).ten || x.ma)}</span>
    <small>${esc(x.ghiChu || "")} · ${esc(x.nguoi || "")} · ${fmtDate(x.luc)}</small>${isAdmin ? `<button type="button" class="linkish" data-xxh="${esc(x.id)}">Xoá</button>` : ""}</li>`).join("")}</ul>` : "";
  el.querySelectorAll("[data-xxh]").forEach(b => confirmButton(b, () => deleteDoc(doc(db, "xephang", b.dataset.xxh))));
}

/* ================= ĐẶT HOẠ CỤ: học viên đặt trước, quản lý gộp đơn đi mua (hoa-cu.js) ================= */
let hcCauHinh = {}, hcCua = "", hcDat = {}, hcM = null, hcTai = null, hcHv = null, hcXong = false;
const gocHC = () => HOA_CU.map(({ ma, ten, loai, gia, can }) => ({ ma, ten, loai, gia, can }));
const cauHinhHC = () => ({ ds: hcM ? hcM.gopDS(hcCauHinh, gocHC()) : gocHC(), ngayMua: Array.isArray(hcCauHinh.ngayMua) && hcCauHinh.ngayMua.length ? hcCauHinh.ngayMua : [6, 1], nhac: !!hcCauHinh.nhac, tinCK: String(hcCauHinh.tinCK || ""), tk: hcCauHinh.tk && hcCauHinh.tk.so ? hcCauHinh.tk : null, mess: String(hcCauHinh.mess || (LIEN_HE.fanpage || "").split("/").filter(Boolean).pop() || "") });
const phutVN = () => { const d = new Date(Date.now() + 7 * 36e5); return d.getUTCHours() * 60 + d.getUTCMinutes(); };
function taiHoaCu() {
  if (!hcM && !hcTai) hcTai = import("./hoa-cu.js?v=20261225q").then(m => { hcM = m;
    hcHv = m.taoDatHoaCu({ ds: () => cauHinhHC().ds, ngayMua: () => cauHinhHC().ngayMua, nghi: () => ngayNghi, tinCK: () => cauHinhHC().tinCK, tk: () => cauHinhHC().tk, mess: () => cauHinhHC().mess, ten: () => (myHv && myHv.ten) || tenToi(), nhan: guiTinLop, hom: todayVN, phut: phutVN, khoi: () => khoiOf(myHv).replace("Cơ bản", ""), don: () => myProgress.hoaCu, bg: () => myFeedback._hc, moHop, toast, veLai: () => { renderTiles(); capNhatNhac(); }, luu: luuDonHC });
    renderTiles(); capNhatNhac(); veHoaCuQL(); }).catch(() => { hcTai = null; });
  if (db && mail && (approved || isTeacher) && hcCua !== mail) { hcCua = mail; hcXong = false; taiCauHinhHC(mail); }
}
async function taiCauHinhHC(chu) {
  try { const d = (await getDoc(doc(db, "giaotrinh", "_hoacu"))).data(); if (mail === chu) hcCauHinh = d || {}; } catch (e) {}   // chưa đọc được thì dùng danh sách gốc
  if (mail === chu) { hcXong = true; renderTiles(); veHoaCuQL(); }
}
// Học viên gửi một tin vào mục Trao đổi của mình, anh chị nhận được như tin nhắn thường
async function guiTinLop(nd) {
  if (!db || !mail || isTeacher || !approved) throw new Error("Chưa gửi được tin");
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7), luc = Date.now(), b = writeBatch(db);
  b.set(doc(db, "traodoi", mail), { vaiTro: "hocvien", ten: tenToi(), cuoi: nd.slice(0, 80), cuoiTu: mail, capNhat: luc, xemHV: luc }, { merge: true });
  b.set(doc(db, `traodoi/${mail}/tin`, id), { tu: mail, ten: tenToi(), vt: "hv", nd: nd.slice(0, 1000), luc });
  await timed("Gửi tin", b.commit());
}
window.__guiTinThay = guiTinLop;   // nút xin mở khoá học, eBook cũng gửi qua đây
// Đơn của em nằm trong tiến độ của em, mỗi ngày mua một đơn; đơn cũ quá 45 ngày thì dọn luôn
async function luuDonHC(dot, don) {
  const cu = Object.keys(myProgress.hoaCu || {}).filter(d => d < congNgay(todayVN(), -45));
  await timed("Đặt hoạ cụ", luuTienDo({ hoaCu: { ...Object.fromEntries(cu.map(d => [d, deleteField()])), [dot]: don } }));
  myProgress.hoaCu = { ...(myProgress.hoaCu || {}), [dot]: don }; cu.forEach(d => delete myProgress.hoaCu[d]);
}
var hcMo = false;   // đang ở thẻ Hoạ cụ trong Vận hành
function moHoaCuQL(mo) { if (hcMo === mo) return; hcMo = mo; veHoaCuQL(); }
function veHoaCuQL() {
  const sec = $("#hoa-cu-lop"); if (!sec) return;
  sec.hidden = !(user && isAdmin && hcMo); if (sec.hidden || deSau("van-hanh", veHoaCuQL)) return;
  const box = $("#hoa-cu-body"), a = document.activeElement;
  if (!hcM) { box.innerHTML = `<p class="muted">Đang tải…</p>`; return taiHoaCu(); }
  if (box.contains(a) && a.closest(".hc-sua, .hc-tk, #tk-xem")) return;
  if (box.querySelector("#tk-xem:not([hidden])")) return;   // đang quét thử mã QR   // đang gõ dở thì không vẽ lại
  const gop = (cu, them) => { const o = { ...cu }; Object.entries(them).forEach(([k, v]) => { o[k] = v && typeof v === "object" && !Array.isArray(v) ? gop(o[k] || {}, v) : v; }); return o; };
  hcM.veHoaCu(box, { em: () => roster.filter(r => r.vaiTro !== "giaovien").map(r => ({ id: r.id, ten: r.ten || r.id, coso: r.coso || "", hoaCu: progressAll[r.id]?.hoaCu })), dat: () => hcDat, cauHinh: cauHinhHC, nghi: () => ngayNghi, hom: todayVN, phut: phutVN, moHop, toast, web: location.origin + location.pathname,
    luuDat: async p => { await timed("Lưu đơn hoạ cụ", setDoc(doc(db, "kho", "_dat"), p, { merge: true })); hcDat = gop(hcDat, p); },
    baoEm: async (uid, tin, p, thay) => { await guiTinEm(uid, tin, "Lưu đơn hoạ cụ", b => { b.set(doc(db, "kho", "_dat"), p, { merge: true }); if (thay) b.set(doc(db, "nhanxet", uid), { _hc: thay }, { merge: true }); }); hcDat = gop(hcDat, p); },
    // Đọc bản đang lưu rồi mới sửa: mở trang lúc mạng chập chờn hay sửa ở hai máy thì không ghi đè mất giá, ngày mua đã lưu
    luuCauHinh: async p => { await timed("Lưu hoạ cụ", (async () => { hcCauHinh = (await getDoc(doc(db, "giaotrinh", "_hoacu"))).data() || {}; const c = { ...hcCauHinh, ...cauHinhHC(), ...p, ...(p.ds || hcCauHinh.goc ? { goc: gocHC() } : {}), luc: Date.now() }; await setDoc(doc(db, "giaotrinh", "_hoacu"), c); hcCauHinh = c; })()); } });
}
// Việc hoạ cụ của quản lý: em chờ báo giá, em báo đã chuyển khoản. Không còn việc thì nhắc số em đặt cho đợt sắp mua
function viecHC() {
  if (!hcM) return []; const v = hcM.viecHoaCu(roster.map(r => ({ id: r.id, ten: r.ten || r.id, hoaCu: progressAll[r.id]?.hoaCu })), hcDat, todayVN()); if (v.length) return v;
  const x = demDonHC(); return x ? [{ id: `hc-${x.d}-${x.n}`, icon: "🛒", muc: "", tieuDe: `${x.n} em đặt hoạ cụ`, nd: `Lớp mua ${x.ten}. Bấm để xem danh sách cần mua.`, link: "#hoa-cu" }] : [];
}
function demDonHC() {
  if (!hcM) return null; const hom = todayVN(), dot = [...new Set([...roster.flatMap(r => Object.keys(progressAll[r.id]?.hoaCu || {})), ...Object.keys(hcDat.tay || {})])].filter(d => d >= hom).sort();
  for (const d of dot) { const n = hcM.gopDon(roster.map(r => ({ id: r.id, ten: r.ten, hoaCu: progressAll[r.id]?.hoaCu })), hcDat, d).don.length; if (n) return { d, n, ten: hcM.tenNgay(d) }; }
  return null;
}
window.__hoaCu = { ds: () => cauHinhHC().ds, mo: () => { if (hcHv && !isTeacher && approved) { hcHv.mo(); return true; } return false; } };
function taiCSV(ten, rows) {
  const csv = "﻿" + rows.map(r => r.map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = ten; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/* ================= Quản gia lớp: quản lý nhắn Bé Chì để đổi ca, cho nghỉ, hỏi lịch (quan-gia.js) ================= */
window.__quanGia = async cau => {
  if (!isAdmin || !user) return null; const [m, vh] = await Promise.all([import("./quan-gia.js?v=20261225a"), taiVanHanh()]), L = vh?.chatLich?.(); if (!L) return null;
  const dong = () => window.__troLy?.dong?.(), viec = () => { const v = canXuLy(), dem = [[v.choDuyet, "tài khoản chờ duyệt"], [v.choCham, "bài chờ chấm"]].filter(x => x[0]).map(x => x.join(" ")); return [...viecHC().map(x => x.tieuDe), ...dem, ...v.vangNhieu.slice(0, 6).map(([t, n]) => `${t} vắng ${n} buổi liền`)]; };
  return m.tra(cau, { hom: todayVN(), toi: mail, gv: L.gv(), hv: dsCham().map(r => ({ id: r.id, ten: r.ten || r.id })), nghi: ngayNghi, buoi: L.buoi, buoiMo: L.buoiMo, ghi: L.ghi, doiNghi: n => doiNgayNghi(n), viec, hoaCu: viecHC, toast,
    di: (link, the) => { dong(); if (the) { try { sessionStorage.setItem("vh-mo", the); } catch (e) {} vh.moThe(); } location.hash = link; },
    mo: (loai, k) => { dong(); if (loai === "tb") window.__vietThongBaoLop({ nd: k.nd, gui: k.gui }); else if (loai === "hv") moChoNghi(k.id); else if (loai === "them") L.them(k.id); else { try { sessionStorage.setItem("vh-mo", "ca"); } catch (e) {} vh.moThe(); location.hash = "#van-hanh"; } } });
};
window.__quanGia.goi = () => { const t = teachers.map(g => String(g.ten || "").trim().split(/\s+/).pop()).filter(Boolean); return ["Tối nay ai dạy?", "Ca nào chưa có người dạy?", "Có việc gì cần xử lý?", ...(t[0] ? [`${t[0]} nghỉ tối mai`] : []), "Thông báo:"]; };

/* ================= Nối với trợ lý: ai đang đăng nhập + danh sách nhắc việc ================= */
function baoTroLy(show) {
  troLyPromise.then(() => {
    const t = window.__troLy; if (!t) return;
    if (!show || !user) { t.dangNhap(null); return; }
    const hv = myHv || {};
    t.dangNhap({ ten: (!isTeacher && hv.ten) || user.displayName || "", mail, vaiTro: isAdmin ? "ql" : isTeacher ? "gv" : "hv",
      khoi: String(hv.chuongTrinh || hv.khoi || hv.lop || "").match(/Khối [HV]|Cơ bản/i)?.[0] || "", coso: hv.coso || "" });
    capNhatNhac();
  });
}
// Bài tập của chính học viên, cho tab Bài tập trong khung chat và cho Bé Chì trả lời đúng bài. Việc gấp xếp trước, tối đa 12 bài.
function baiTapChoTroLy() {
  const uuTien = { lamlai: 0, tre: 1, chua: 2, nop: 3, cham: 4 };
  return homework.map(h => {
    const fb = myFeedback[h.id], nop = myProgress.baitap[h.id], conNgay = h.han ? ngayConLai(h.han) : null;
    const tt = canLamLai(fb, nop) ? "lamlai" : daNopLai(fb, nop) ? "nop" : fb ? "cham" : nop ? "nop" : conNgay !== null && conNgay < 0 ? "tre" : "chua";
    return { id: h.id, ten: String(h.ten || ""), khoa: h.khoa || "", han: h.han || "", conNgay, trangThai: tt, yeuCau: String(h.mota || "").slice(0, 400),
      diem: fb ? String(fb.diem ?? "") : "", nhanXet: fb ? String(fb.nhanXet || "").slice(0, 350) : "", chuaDat: tt === "lamlai" ? chuaDat(fb) : [], hanLamLai: tt === "lamlai" ? fb.hanLamLai || "" : "" };
  }).sort((a, b) => uuTien[a.trangThai] - uuTien[b.trangThai] || (a.trangThai === "nop" || a.trangThai === "cham" ? String(b.han).localeCompare(String(a.han)) : String(a.han || "9999").localeCompare(String(b.han || "9999")))).slice(0, 12);
}
function capNhatHocTapTroLy() {
  const bot = window.__troLy;
  if (!bot || !user || isTeacher || !approved) { bot?.hocTap(null); return; }
  const t = thongKe(myDiemdanh, myHv, myFeedback), today = todayVN();
  const keys = t.keys.filter(k => (Date.parse(today) - Date.parse(k.slice(0, 10))) / 864e5 < 28);
  const diem = Object.values(myFeedback).filter(x => x && soDiem(x.diem) !== null && soDiem(x.diem) >= 0 && soDiem(x.diem) <= 10).sort((a, b) => (b.luc || 0) - (a.luc || 0)).slice(0, 6);
  bot.hocTap({ mail, sanSang: troLyDaTai.diemDanh && troLyDaTai.diem && troLyDaTai.bai,
    records28: keys.length, co28: keys.filter(k => myDiemdanh[k] === 'co').length,
    vang28: keys.filter(k => myDiemdanh[k] === 'vang').length, phep28: keys.filter(k => myDiemdanh[k] === 'phep').length,
    tongBai: homework.length, daNop: homework.filter(h => myProgress.baitap[h.id]).length,
    quaHan: homework.filter(h => h.han && ngayConLai(h.han) < 0 && !myProgress.baitap[h.id]).length,
    lamLai: homework.filter(h => canLamLai(myFeedback[h.id], myProgress.baitap[h.id])).length,
    avg: diem.length ? diem.reduce((n, x) => n + soDiem(x.diem), 0) / diem.length : null,
    soDiem: diem.length, diemMucTieu: MUC_TIEU.diemDat, daysLeft: t.daysLeft, ngayThi: t.ngayThi, suggested: t.suggested,
    baiTap: baiTapChoTroLy(),
    nhanXetGanNhat: diem.slice(0, 3).map(x => ({ diem: soDiem(x.diem), nhanXet: String(x.nhanXet || '').slice(0, 350) })) });
}
// Dữ liệu học của chính em cho Bé Chì trả lời (hoi-dap.js). Gom ngay lúc em hỏi nên luôn là số mới nhất, không gửi đi đâu
window.__emHoc = () => {
  if (!user || isTeacher || !approved || !myHv) return null;
  taiHoaCu(); const hom = todayVN(), o = homNayCuaEm(), t = thongKe(myDiemdanh, myHv, myFeedback), r = tinhRank(myDiemdanh, myProgress, myFeedback, myHv.ten), b = buoiToi(myHv.coso, myProgress.lichEm), moc = mocThiCuaToi(), ngThi = moc?.ngay || ngayThiHV(myHv);
  const dem = ks => ({ co: ks.filter(k => coMat(myDiemdanh[k])).length, vang: ks.filter(k => myDiemdanh[k] === "vang").length, phep: ks.filter(k => myDiemdanh[k] === "phep").length });
  const bai = [...homework].sort(thuTuLam).map(h => { const fb = myFeedback[h.id], nop = myProgress.baitap[h.id], con = h.han ? ngayConLai(h.han) : null, d = fb ? soDiem(fb.diem) : null, lai = canLamLai(fb, nop);
    return { id: h.id, ten: String(h.ten || "Bài tập"), han: h.han || "", con, nop: !!nop, tt: lai ? "lamlai" : daNopLai(fb, nop) ? "nop" : fb ? "cham" : nop ? "nop" : con !== null && con < 0 ? "tre" : "chua",
      diem: d !== null && d >= 0 && d <= 10 ? d : null, luc: fb?.luc || 0, nx: String(fb?.nhanXet || "").trim(), loi: chuaDat(fb), chuaDat: lai ? chuaDat(fb) : [], hanLai: lai ? fb.hanLamLai || "" : "" }; });
  return { sanSang: troLyDaTai.diemDanh && troLyDaTai.diem && troLyDaTai.bai, hom, ten: myHv.ten || tenToi(), coso: myHv.coso || "", lop: myHv.lop || "", khoi: khoiOf(myHv) || myHv.khoi || "", truong: TRUONG[myHv.truongThi]?.ten || myHv.truongThi || "", tamNghi: !!dangNghi(myHv, hom), bai,
    dd: { ...dem(t.keys), thang: dem(t.keys.filter(k => k.startsWith(hom.slice(0, 7)))), ngayVang: t.keys.filter(k => myDiemdanh[k] === "vang").map(k => k.slice(0, 10)).slice(-5).reverse(), lien: t.streak || 0 },
    gt: { mon: (tienDoGT(khoaDuocCap(), myProgress)?.mon || []).map(m => ({ ten: m.ten, xong: m.xong, tong: m.tong, dang: m.dang ? `${m.dang.nhan}: ${m.dang.ten}` : "" })) },
    hang: { ma: r.r.ma, ten: r.r.ten, xp: r.xp, ke: r.next && { ma: r.next.ma, xp: r.next.xp } }, xp: XP, chon: o.lichEm.length > 0, nghi: ngayNghi,
    buoi: b && { n: b.n, thu: b.d, ca: b.ca.ten, gio: b.ca.gio, noi: b.cs, mon: b.mon, mang: DO_MANG[b.mon] || "" }, tuan: o.buoi.map(x => ({ thu: x.thu, ca: x.tenCa, gio: x.gio, mon: x.mon, noi: x.noi, chon: o.lichEm.includes(maBuoi(x)), mang: DO_MANG[x.mon] || "" })),
    thi: { ngay: ngThi, con: daysUntil(ngThi), ten: moc?.truong || "" }, dich: MUC_TIEU.diemDat, hc: hcHv?.donCua?.() || [], tin: lvUnreadMsgs(), tb: lvUnreadTB() };
};
// Câu hỏi chuyên môn: tìm trong giáo trình các môn em được học rồi mở đúng chuyên đề
window.__traGT = async q => {
  if (!user || !(approved || isTeacher)) return null;
  buoiMod = buoiMod || await import("./theo-buoi.js?v=20261226g"); await Promise.race([taiNoiDungBuoi(), new Promise(r => setTimeout(r, 2500))]);
  const cap = khoaDuocCap(), x = buoiMod.traCuu(q, MON_HOC.filter(m => cap.some(k => cungMon(k, m.khoa))).map(m => m.ma)); if (!x) return null;
  const mon = MON_HOC.find(m => m.ma === x.ma).khoa.split(" · ")[0];
  return { ...x, mon, mo: () => { khoaMuon = mon; if (lessonId) dongBai(true); lessonId = null; gtLoc = "tat"; location.hash = "#giao-trinh"; let lan = 0;
    const tim = () => { if (!lan) renderLessons(); const b = gtBuoi?.ma === x.ma && $(`#tbuoi-body [data-tbuoi-kt="${x.n}"], #tbuoi-body [data-tbuoi="${CSS.escape(x.buoi)}"]`); if (b) b.click(); else if (++lan < 25) setTimeout(tim, 200); }; setTimeout(tim, 80); } };
};
const THU = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
let henNghi = 0;
function capNhatNhac() {
  taiNgayNghi();
  const t = window.__troLy; if (!t || !user) return;
  capNhatHocTapTroLy();
  const ds = [], hom = todayVN();
  // Sinh nhật được tạo trước các nhắc học tập, không phụ thuộc tác vụ máy chủ.
    // Lời chúc riêng trong ngày sinh nhật, theo giờ Việt Nam.
    const hoSoSinhNhat = myHv || myGvDoc;
    if (hoSoSinhNhat && denSinhNhat(hoSoSinhNhat.ngaySinh)) {
      const ngay = ngayVietNam();
      const loiChuc = "Dreamers chúc em tuổi mới nhiều niềm vui, vẽ ngày càng tiến bộ và đạt được mục tiêu của mình nhé!";
      ds.unshift({ id: "sinhnhat-" + mail + "-" + ngay, icon: "🎂", muc: "", tieuDe: `Chúc mừng sinh nhật ${hoSoSinhNhat.ten || "em"}!`, nd: loiChuc, link: "#tai-khoan", dich: "#hv-info" });
      const khoa = "lvkv-sinhnhat-bao-" + mail;
      if (store.get(khoa, "") !== ngay) {
        store.set(khoa, ngay);
        toast("🎂 Chúc mừng sinh nhật em! " + loiChuc);
      }
    }
  const emNghi = !isTeacher && !!dangNghi(myHv, hom);   // đang tạm nghỉ: không nhắc bài, lịch, ngày thi; tin nhắn và thông báo lớp vẫn hiện
  try {
    if (emNghi) { /* không nhắc học */ }
    else if (!isTeacher) {
      const o = homNayCuaEm(), dich = { link: "#tong-quan", dich: "#hn-the" };
      nhacHoc(o).forEach(x => ds.push({ ...x, ...(x.id.startsWith("kip-") ? { link: "#theo-buoi", dich: "#gt-buoi" } : dich) }));
      if (!o.lichEm.length) ds.push({ id: "chonlich-" + hom, icon: "🎨", muc: "", tieuDe: "Chọn buổi em đi học", nd: "Chọn một lần, web nhắc em trước giờ học.", ...dich });
      homework.forEach(h => {
        const fb = myFeedback[h.id], nop = myProgress.baitap[h.id];
        if (canLamLai(fb, nop)) ds.push({ id: "ll-" + h.id + (fb.luc || ""), icon: "⚠️", muc: "gap", tieuDe: `Làm lại: ${h.ten}`, nd: `Chưa đạt ${chuaDat(fb).join(", ") || "tiêu chí"}${fb.hanLamLai ? ` · hạn ${ngayVN(fb.hanLamLai)}` : ""}. Làm lại rồi bấm Nộp lại.`, link: "#bai-tap", hw: "open", dich: `[data-nhac-id="${CSS.escape("bt-" + h.id)}"]` });
        else if (!nop && h.han) { const n = ngayConLai(h.han), dich = `[data-nhac-id="${CSS.escape("bt-" + h.id)}"]`;
          if (n >= 0 && n <= 2) ds.push({ id: "han-" + h.id, icon: "⏰", muc: n === 0 ? "gap" : "", tieuDe: `${n === 0 ? "Hôm nay" : n === 1 ? "Ngày mai" : "Còn 2 ngày"} hết hạn: ${h.ten}`, nd: "Chưa đánh dấu nộp bài.", link: "#bai-tap", hw: "open", dich });
          else if (n < 0 && n >= -7 && !dangNghi(myHv, h.han)) ds.push({ id: "tre-" + h.id, icon: "🐢", muc: "gap", tieuDe: `Quá hạn: ${h.ten}`, nd: "Nộp muộn còn hơn không nộp. Nộp xong nhắn anh chị một câu nhé.", link: "#bai-tap", hw: "past", dich }); }
      });
      taiHoaCu(); { const x = hcHv && !dangNghi(myHv, hom) && hcHv.nhac(); if (x) ds.push(x); }
    } else {
      const choCham = demChoCham();
      if (choCham) ds.push({ id: "cham-" + choCham, icon: "📝", muc: "gap", tieuDe: `${choCham} bài đang chờ chấm`, nd: "Có cả bài học viên đã nộp lại.", link: "#bai-tap", dich: "#hw-list" });
      if (tacVuM) ds.push(...tacVuM.nhac());
      if (isAdmin && reqCount) ds.push({ id: "duyet-" + reqCount, icon: "🙋", muc: "gap", tieuDe: `${reqCount} yêu cầu chờ duyệt`, link: "#duyet", dich: "#ql-duyet-h" });
      if (isAdmin) { taiHoaCu(); ds.push(...viecHC()); }
    }
    // Khung giờ cố định do quản lý đặt: từ giờ đã hẹn đến hết ngày thì vẫn hiện trong Nhắc việc
    lichDenGio().forEach(x => {
      ds.push({ id: "lich-" + x.id + "-" + x.lanHen, icon: "⏰", muc: "", tieuDe: x.ten || "Nhắc việc", nd: x.nd || "", link: "#lam-viec", tab: "tb", dich: "#lv-tb" });
      const dau = "lichbao-" + x.id + "-" + x.lanHen;
      if (!lichDaBao.has(dau)) { lichDaBao.add(dau); toast(`⏰ ${x.ten || "Nhắc việc"}${x.nd ? ": " + x.nd : ""}`); }
    });
    // Mỗi ngày một nhắc: còn bao nhiêu ngày đến kỳ thi (theo khối của học viên)
    if (!isTeacher && myHv && !emNghi) {
      const mocTT = mocThiCuaToi();
      const khoiHv = khoiOf(myHv), ngayThi = mocTT ? mocTT.ngay : ngayThiHV(myHv), conNgay = mocTT ? mocTT.n : daysUntil(ngayThi);
      if (conNgay > 0) {
        const ndNhac = mocTT ? `Trường ${mocTT.truong} (${mocTT.dot}) dự kiến thi ${mocTT.hienThi}/${mocTT.ngay.slice(0, 4)}. Đây không phải lịch thi chính thức.` : `Mốc ôn luyện dự kiến ${ngayVN(ngayThi)}. Đây không phải lịch thi chính thức.`;
        ds.push({ id: "ngaythi-" + hom, icon: "🗓", muc: "", tieuDe: `Còn ${conNgay} ngày đến kỳ thi`, nd: ndNhac, link: "#giao-trinh", dich: "#my-prog" });
        // toast một lần mỗi 24 giờ (nhớ trên máy này)
        let lanBao = 0; try { lanBao = Number(localStorage.getItem("lvtt-ngaythi-bao")) || 0; } catch (e) {}
        if (Date.now() - lanBao >= 86400000) { toast(`🗓 Còn ${conNgay} ngày đến kỳ thi`); try { localStorage.setItem("lvtt-ngaythi-bao", String(Date.now())); } catch (e) {} }
      }
    }
    // Lời nhắn kiểu anh chị nhắn tin: vắng buổi gần đây, nợ bài, còn bao nhiêu ngày thi (năm thi theo khoá)
    if (!isTeacher && myHv && !emNghi) {
      const vang = Object.keys(myDiemdanh || {}).filter(k => myDiemdanh[k] === "vang" && (Date.parse(hom) - Date.parse(k.slice(0, 10))) / 864e5 <= 3).sort().pop();
      const noBai = homework.filter(h => giaoCho(h, { ...myHv, id: mail }) && !myProgress.baitap[h.id] && h.han && ngayConLai(h.han) < 0 && ngayConLai(h.han) >= -30 && !dangNghi(myHv, h.han)).map(h => h.ten || "Bài tập");
      const ngThi = mocThiCuaToi()?.ngay || ngayThiHV(myHv);
      const gio = new Date(Date.now() + (new Date().getTimezoneOffset() + 420) * 6e4).getHours(), buoi = buoiCua(gio);   // giờ Việt Nam
      const diem = Object.values(myFeedback || {}).filter(x => x && soDiem(x.diem) !== null && soDiem(x.diem) >= 0 && soDiem(x.diem) <= 10).sort((a, b) => (b.luc || 0) - (a.luc || 0)).slice(0, 6);
      const diemTB = diem.length >= 2 ? diem.reduce((n, x) => n + soDiem(x.diem), 0) / diem.length : null;   // ít nhất 2 bài mới nhận xét điểm
      // Mốc nghỉ 3 / 7 / 14 ngày: mỗi mốc bật lên một lần; hôm đó không bật thêm lời nhắn sáng, tối
      const nghi = nhacNghi(myHv.ten, theoSatCuaEm()?.nghi), kn = "lvkv-nghi-" + mail;
      if (nghi) {
        ds.unshift({ ...nghi, link: "#tong-quan", dich: "#hn-the" });
        if ((store.get(kn, null) || {}).id !== nghi.id && !henNghi) henNghi = setTimeout(() => {   // đợi 4 giây cho dữ liệu mới nhất về rồi mới bật
          henNghi = 0; const n = myHv && nhacNghi(myHv.ten, theoSatCuaEm()?.nghi), k = "lvkv-nghi-" + mail;
          if (n && (store.get(k, null) || {}).id !== n.id) { store.set(k, { id: n.id, hom }); toast(`${n.icon} ${n.tieuDe}. ${n.nd}`); }
        }, 4000);
      }
      const nghiHomNay = !!nghi && (henNghi || (store.get(kn, null) || {}).hom === hom);
      const loi = nghiHomNay ? null : loiNhanAnh({ ten: myHv.ten, vang: vang && vang.slice(0, 10), hom, noBai, conNgay: daysUntil(ngThi), buoi, diemTB, diemDat: MUC_TIEU.diemDat });
      if (loi) {
        ds.unshift({ id: "anhnhan-" + hom + buoi, icon: "✉️", muc: noBai.length || vang ? "gap" : "", tieuDe: buoi === "sang" ? "Anh nhắn em buổi sáng" : buoi === "toi" ? "Anh nhắn em buổi tối" : "Anh nhắn em", nd: loi, link: noBai.length ? "#bai-tap" : "#tong-quan", ...(noBai.length ? { hw: "past" } : {}) });
        const k = "lvkv-anhnhan-" + mail, dau = hom; if (store.get(k, "") !== dau) { store.set(k, dau); toast("✉️ " + loi); }   // mỗi ngày bật lên một lần
      }
    }
    if (!isTeacher && myHv && ["chua", "ios"].includes(trangThaiDay())) ds.push({ id: "baty-tb", icon: "🔔", muc: "", tieuDe: "Bật thông báo về điện thoại", nd: "Để sáng và tối nhận được lời nhắn của anh, kể cả khi không mở web.", link: "#tai-khoan", dich: "#hv-info" });
    const tin = lvUnreadMsgs(), tb = lvUnreadTB();
    if (tin) ds.push({ id: "tin-" + tin, icon: "💬", muc: "", tieuDe: `${tin} tin nhắn mới`, link: "#lam-viec", tab: "tin", dich: "#lv-tin" });
    // Mỗi thông báo chưa đọc là một nhắc việc riêng: bấm vào sẽ nhảy đúng tới thông báo đó
    if (tb) {
      const chuaXem = lvTB.filter(x => x.luc > store.get(tbSeenKey(), 0) && x.tacGia !== mail).sort((a, b) => b.luc - a.luc);
      chuaXem.slice(0, 3).forEach(x => ds.push({ id: "tb-" + x.id, icon: "📣", muc: "", tieuDe: "Thông báo: " + (x.tieuDe || "mới của lớp"), nd: String(x.nd || "").slice(0, 100), link: "#lam-viec", tab: "tb", dich: `[data-nhac-id="${CSS.escape("tb-" + x.id)}"]` }));
      if (tb > 3) ds.push({ id: "tb-more-" + tb, icon: "📣", muc: "", tieuDe: `Còn ${tb - 3} thông báo mới khác`, link: "#lam-viec", tab: "tb", dich: "#lv-tb" });
    }
  } catch (e) { console.warn(e); }
  t.nhacViec(ds);
}
const bo2 = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").toLowerCase();
/* ================= Làm việc: tin nhắn · thông báo · việc cần làm ================= */
const vtCua = () => isAdmin ? "ql" : isTeacher ? "gv" : "hv";
const VT_TEN = { ql: "Quản lý", gv: "Giáo viên", hv: "Học viên" };
const tenToi = () => (user && user.displayName) || (myHv && myHv.ten) || (mail || "").split("@")[0];
const tbSeenKey = () => "lvkv-tb-xem-" + mail;
function lvUnreadTB() {
  if (!mail) return 0;
  const seen = store.get(tbSeenKey(), 0);
  return lvTB.filter(t => t.luc > seen && t.tacGia !== mail).length;
}
// huy hiệu Tác vụ: giáo viên = việc mình cần làm; quản lý = việc đang chờ mình kiểm tra
function lvMyOpenTasks() { if (!isTeacher || !tacVuM) return 0; const d = tacVuM.dem(); return isAdmin ? d.cho : d.mo; }
// Kênh của người khác mà phía lớp (giáo viên/quản lý) chưa đọc; kênh của chính mình mà mình chưa đọc.
const kenhChuaDocLop = k => k.cuoiTu === k.id && (k.capNhat || 0) > (k.xemLop || 0);
const kenhChuaDocChu = k => !!k && k.cuoiTu && k.cuoiTu !== mail && (k.capNhat || 0) > (k.xemHV || 0);
function lvUnreadMsgs() {
  if (!mail) return 0;
  let n = kenhChuaDocChu(lvMine) ? 1 : 0;
  if (isTeacher) n += lvKenh.filter(k => k.id !== mail && (isAdmin || k.vaiTro === "hocvien") && kenhChuaDocLop(k)).length;
  return n;
}
function lvReset() {
  lvTB = []; lvCV = []; lvKenh = []; lvMine = null; lvErr = ""; lvOpen = ""; lvMsgs = []; lvPending = [];
  if (lvMsgUnsub) { lvMsgUnsub(); lvMsgUnsub = null; }
  lvTab = "tin"; chatFilter = "hocvien"; cvView = "mo";
  $$("#lv-tabs [data-lv]").forEach(b => b.setAttribute("aria-selected", b.dataset.lv === "tin"));
  ["tin", "tb", "viec"].forEach(k => $("#lv-" + k).hidden = k !== "tin");
  $$("#chat-filter [data-cf]").forEach(b => b.setAttribute("aria-selected", b.dataset.cf === "hocvien"));
  $$("#cv-filter [data-cv]").forEach(b => b.setAttribute("aria-selected", b.dataset.cv === "mo"));
}
// Lắng nghe dữ liệu khu Làm việc. Lỗi quyền (luật cũ) thì báo trong trang, không làm phiền chỗ khác.
function listenLV(q, fn) {
  unsubs.push(onSnapshot(q, fn, e => { lvErr = (e && e.code) || "loi"; renderLV(); }));
}
function lvStart() {
  listenLV(collection(db, "lichnhac"), snap => { lichNhac = snap.docs.map(d => ({ id: d.id, ...d.data() })); renderLichNhac(); capNhatNhac(); });
  if (isTeacher) listenLV(collection(db, "thongbao"), snap => { lvTB = snap.docs.map(d => ({ id: d.id, ...d.data() })); renderLV(); });
  else {
    let chung = [], rieng = [];
    const capNhatTB = () => { lvTB = [...chung, ...rieng]; renderLV(); };
    listenLV(query(collection(db, "thongbao"), where("gui", "==", "tatca")), snap => { chung = snap.docs.map(d => ({ id: d.id, ...d.data() })); capNhatTB(); });
    listenLV(query(collection(db, "thongbao"), where("gui", "==", mail)), snap => { rieng = snap.docs.map(d => ({ id: d.id, ...d.data() })); capNhatTB(); });
  }
  if (isAdmin) listenLV(collection(db, "traodoi"), snap => { lvKenh = snap.docs.map(d => ({ id: d.id, ...d.data() })); renderLV(); });
  else if (isTeacher) listenLV(query(collection(db, "traodoi"), where("vaiTro", "==", "hocvien")), snap => { lvKenh = snap.docs.map(d => ({ id: d.id, ...d.data() })); renderLV(); });
  if (!isAdmin) listenLV(doc(db, "traodoi", mail), d => { lvMine = d.exists() ? { id: d.id, ...d.data() } : null; renderLV(); });
  if (!isTeacher) lvOpen = mail; // học viên: chỉ có 1 cuộc trò chuyện với anh chị
  if (isAdmin) unsubs.push(onSnapshot(doc(db, "kho", "_dat"), d => { hcDat = d.data() || {}; veHoaCuQL(); }, e => console.warn(e)));
}
function lvOnShow() {
  if (!canLearnNow()) return;
  if (!isTeacher && !lvOpen) lvOpen = mail;
  if (lvOpen && !lvMsgUnsub && db) moKenh(lvOpen, false);
  renderLV();
}
function setLvTab(t) {
  lvTab = t;
  $$("#lv-tabs [data-lv]").forEach(b => b.setAttribute("aria-selected", b.dataset.lv === t));
  ["tin", "tb", "viec"].forEach(k => $("#lv-" + k).hidden = k !== t);
  if (t === "tb" && mail) { store.set(tbSeenKey(), Date.now()); }
  renderLV();
}
$$("#lv-tabs [data-lv]").forEach(b => b.onclick = () => setLvTab(b.dataset.lv));
window.__lvTab = setLvTab;   // cho khung Nhắc việc mở đúng tab khi bấm nhắc
$$("#chat-filter [data-cf]").forEach(b => b.onclick = () => { chatFilter = b.dataset.cf; $$("#chat-filter [data-cf]").forEach(x => x.setAttribute("aria-selected", x === b)); renderChatList(); });

function renderLV() {
  if (!$("#lv-body")) return;
  $("#lv-intro").textContent = isAdmin ? "Nhắn tin với học viên và giáo viên, đăng thông báo, giao việc cho giáo viên."
    : isTeacher ? "Nhắn tin với học viên và quản lý, xem thông báo và việc được giao."
    : "Nhắn tin riêng với anh chị và xem thông báo của lớp.";
  $("#tb-gui").disabled = !isAdmin; if (!isAdmin) $("#tb-gui").value = "tatca";
  let warn = $("#lv-warn");
  if (lvErr) {
    if (!warn) { warn = document.createElement("p"); warn.id = "lv-warn"; warn.className = "sv-status bad"; $("#lv-body").prepend(warn); }
    warn.innerHTML = lvErr === "permission-denied"
      ? (isAdmin ? `<b>⚠ Khu Trao đổi cần luật bảo mật mới.</b> Anh chị vào trang <a href="#duyet">Duyệt</a>, bấm "Sao chép luật mới" rồi dán vào Firebase như lần trước.`
                 : "Khu Trao đổi đang được anh chị cập nhật, em quay lại sau nhé.")
      : "Mạng chập chờn, chưa tải được tin nhắn. Đang thử lại…";
    warn.hidden = false;
  } else if (warn) warn.hidden = true;
  updBadges();
  if ($("#v-lam-viec").hidden) return;
  if (lvTab === "tb" && mail) store.set(tbSeenKey(), Date.now());
  renderChatList(); renderChat(); renderTB(); if (tacVuM) tacVuM.ve();
}

/* ----- Tin nhắn ----- */
function tenKenh(k) {
  if (!isTeacher) return "Anh chị lớp Thạch Thất";
  if (k === mail) return "Quản lý lớp";
  const m = lvKenh.find(x => x.id === k), r = roster.find(x => x.id === k), g = teachers.find(x => x.id === k);
  return (m && m.ten) || (r && r.ten) || (g && g.ten) || k;
}
function renderChatList() {
  const list = $("#chat-list"), ul = $("#chat-threads");
  $("#v-lam-viec").classList.toggle("hv-chat", !isTeacher);
  if (!isTeacher) { list.classList.add("an"); return; }
  const vtLoc = isAdmin ? chatFilter : "hocvien";
  let ks = lvKenh.filter(k => k.id !== mail && (k.vaiTro || "hocvien") === vtLoc).sort((a, b) => (b.capNhat || 0) - (a.capNhat || 0));
  if (!isAdmin) ks = [{ id: mail, ten: "Quản lý lớp", vaiTro: "giaovien", ...(lvMine || {}), _mine: true }].concat(ks);
  // Tin chưa đọc lên đầu; dưới cùng là những người chưa nhắn, gõ tên là lọc cả hai
  const q = timTen($("#chat-tim").value).split(" ").filter(Boolean), khop = t => { const x = timTen(t); return q.every(w => x.includes(w)); };
  const chuaDoc = k => k._mine ? kenhChuaDocChu(lvMine) : kenhChuaDocLop(k), tenK = k => k._mine ? "Quản lý lớp" : tenKenh(k.id);
  ks = ks.filter(k => khop(tenK(k))).sort((a, b) => Number(!!chuaDoc(b)) - Number(!!chuaDoc(a)));
  const co = new Set(lvKenh.map(k => k.id));
  const nguoi = (vtLoc === "giaovien" ? teachers : roster.filter(x => !teachers.some(t => t.id === x.id))).filter(x => !co.has(x.id) && x.id !== mail && khop(x.ten || x.id)); // học viên kiêm giáo viên nhắn ở mục Giáo viên
  const hang = (id, ten, dong, them = "", cls = "") => `<li><button type="button" class="thread${id === lvOpen ? " on" : ""}${cls}" data-k="${esc(id)}"><span class="t-ava">${esc(initials(ten))}</span>
      <span class="t-txt"><b>${esc(ten)}</b><span class="muted">${esc(dong)}</span></span>${them}</button></li>`;
  ul.innerHTML = ks.map(k => hang(k.id, tenK(k), k.cuoi || (k._mine ? "Nhắn riêng cho quản lý" : ""), k.capNhat ? `<span class="t-time num">${esc(gioNgan(k.capNhat))}</span>` : "", chuaDoc(k) ? " moi" : "")).join("")
    + (nguoi.length ? `<li class="t-nhom">Chưa nhắn lần nào · ${nguoi.length}</li>` + nguoi.map(x => hang(x.id, x.ten || x.id, [x.chuongTrinh || x.chucVu, x.coso].filter(Boolean).join(" · ") || "Bấm để nhắn")).join("") : "")
    || `<li class="muted t-empty">${q.length ? "Không có ai khớp tên này." : "Chưa có ai trong danh sách."}</li>`;
  $$("#chat-threads [data-k]").forEach(b => b.onclick = () => moKenh(b.dataset.k, true));
  list.classList.toggle("an", !!lvOpen);
}
$("#chat-tim").oninput = () => renderChatList();
$("#chat-back").onclick = () => { lvOpen = ""; if (lvMsgUnsub) { lvMsgUnsub(); lvMsgUnsub = null; } lvMsgs = []; renderLV(); };
function gioNgan(t) {
  const d = new Date(t), now = new Date();
  return d.toDateString() === now.toDateString() ? d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }) : d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" });
}
function moKenh(k, focus) {
  if (lvMsgUnsub) { lvMsgUnsub(); lvMsgUnsub = null; }
  lvOpen = k; lvMsgs = []; lvPending = [];
  lvMsgUnsub = onSnapshot(query(collection(db, `traodoi/${k}/tin`), orderBy("luc")), snap => {
    lvMsgs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    lvPending = lvPending.filter(p => !lvMsgs.some(m => m.id === p.id));
    renderChat(); danhDauDaDoc();
  }, e => { lvErr = (e && e.code) || "loi"; renderLV(); });
  renderLV();
  if (focus) setTimeout(() => $("#chat-nd").focus({ preventScroll: true }), 0);
}
function metaKenh(k) { return k === mail ? lvMine : lvKenh.find(x => x.id === k) || null; }
function vaiTroKenh(k) {
  const m = metaKenh(k); if (m && m.vaiTro) return m.vaiTro;
  if (k === mail) return isTeacher ? "giaovien" : "hocvien";
  return teachers.some(t => t.id === k) ? "giaovien" : "hocvien";
}
// Đánh dấu đã đọc (chỉ ghi khi thật sự có tin mới, tránh ghi thừa)
function danhDauDaDoc() {
  if ($("#v-lam-viec").hidden || document.hidden || !lvOpen) return;
  const k = lvOpen, m = metaKenh(k); if (!m) return;
  const chu = k === mail;
  if (chu ? !kenhChuaDocChu(m) : !kenhChuaDocLop(m)) return;
  const now = Date.now();
  if (chu) m.xemHV = now; else m.xemLop = now;
  updBadges(); renderChatList();
  setDoc(doc(db, "traodoi", k), { vaiTro: vaiTroKenh(k), [chu ? "xemHV" : "xemLop"]: now }, { merge: true }).catch(() => {});
}
document.addEventListener("visibilitychange", () => { if (!document.hidden) danhDauDaDoc(); });
function renderChat() {
  const pane = $("#chat-pane");
  pane.hidden = !lvOpen;
  if (!lvOpen) return;
  const k = lvOpen;
  $("#chat-ten").textContent = tenKenh(k);
  $("#chat-sub").textContent = !isTeacher ? "Tin nhắn riêng, chỉ anh chị của lớp đọc được."
    : k === mail ? "Chỉ quản lý đọc được." : vaiTroKenh(k) === "giaovien" ? "Giáo viên" : "Học viên, giáo viên và quản lý cùng xem";
  $("#chat-back").hidden = !isTeacher;
  const all = lvMsgs.concat(lvPending);
  const box = $("#chat-msgs"), atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 60;
  box.innerHTML = all.length ? all.map((m, i) => {
    const toi = m.tu === mail, prev = all[i - 1], nhom = prev && prev.tu === m.tu && m.luc - prev.luc < 300000;
    const ngay = !prev || new Date(prev.luc).toDateString() !== new Date(m.luc).toDateString();
    return `${ngay ? `<p class="m-day">${esc(new Date(m.luc).toLocaleDateString("vi-VN", { weekday: "long", day: "2-digit", month: "2-digit" }))}</p>` : ""}
      <div class="msg${toi ? " toi" : ""}${m._dang ? " dang" : ""}${m._loi ? " loi" : ""}">
        ${!toi && !nhom ? `<span class="m-who">${esc(m.ten || m.tu)}${m.vt && m.vt !== "hv" ? ` · ${VT_TEN[m.vt]}` : ""}</span>` : ""}
        <p>${esc(m.nd)}</p><span class="m-time num">${m._loi ? "Chưa gửi được" : m._dang ? "Đang gửi…" : esc(new Date(m.luc).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }))}</span></div>`;
  }).join("") : `<p class="muted m-empty">${!isTeacher ? "Em có câu hỏi về bài vẽ, lịch học hay xin nghỉ? Nhắn ở đây, anh chị sẽ trả lời sớm." : "Chưa có tin nhắn. Gõ tin đầu tiên ở bên dưới."}</p>`;
  if (atBottom || all.length && all[all.length - 1].tu === mail) box.scrollTop = box.scrollHeight;
}
$("#chat-nd").addEventListener("input", e => { const t = e.target; t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight, 140) + "px"; });
$("#chat-nd").addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing && matchMedia("(pointer:fine)").matches) { e.preventDefault(); $("#f-chat").requestSubmit(); } });
$("#f-chat").addEventListener("submit", async e => {
  e.preventDefault();
  const nd = $("#chat-nd").value.trim(), k = lvOpen;
  if (!nd || !k || !db) return;
  if (nd.length > 1000) { toast("Tin nhắn dài quá, em chia làm 2 tin nhé.", "warn"); return; }
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7), luc = Date.now();
  const msg = { tu: mail, ten: tenToi(), vt: vtCua(), nd, luc };
  lvPending.push({ id, ...msg, _dang: true });
  $("#chat-nd").value = ""; $("#chat-nd").style.height = "auto"; renderChat();
  const chu = k === mail, meta = { vaiTro: vaiTroKenh(k), cuoi: nd.slice(0, 80), cuoiTu: mail, capNhat: luc, [chu ? "xemHV" : "xemLop"]: luc };
  if (chu) meta.ten = tenToi();
  else if (!metaKenh(k)) meta.ten = tenKenh(k);
  try {
    const b = writeBatch(db);
    b.set(doc(db, "traodoi", k), meta, { merge: true });
    b.set(doc(db, `traodoi/${k}/tin`, id), msg);
    await b.commit();
  } catch (err) {
    const p = lvPending.find(x => x.id === id); if (p) { p._dang = false; p._loi = true; }
    // Trả tin lỗi về ô soạn CHỈ khi vẫn đang mở đúng kênh đó và ô đang trống (tránh gửi nhầm sang người khác / đè chữ đang gõ)
    if (lvOpen === k && !$("#chat-nd").value.trim()) $("#chat-nd").value = nd;
    renderChat();
    toast(err && err.code === "permission-denied" ? "Chưa gửi được: máy chủ chưa cho phép (cần luật bảo mật mới)." : "Chưa gửi được, kiểm tra mạng rồi bấm Gửi lại.", "warn");
    lvPending = lvPending.filter(x => x.id !== id); setTimeout(renderChat, 2500);
  }
});

/* ----- Thông báo ----- */
function renderTB() {
  const list = lvTB.slice().sort((a, b) => b.luc - a.luc);
  $("#tb-list").innerHTML = list.length ? list.map(t => `<article class="tb${t.gui === "giaovien" ? " noibo" : ""}" data-nhac-id="${esc("tb-" + t.id)}">
      <div class="tb-head">${t.gui === "giaovien" ? `<span class="chip line">Nội bộ giáo viên</span>` : ""}${t.tuDong ? `<span class="chip line">Tự động</span>` : ""}<b>${esc(t.tieuDe || "Thông báo")}</b>
        <span class="muted num">${esc(t.ten || "")} · ${esc(fmtDate(t.luc))}</span></div>
      <p>${esc(t.nd).replace(/\n/g, "<br>")}</p>
      ${isAdmin || t.tacGia === mail ? `<button type="button" class="btn small" data-xtb="${esc(t.id)}">Xoá</button>` : ""}</article>`).join("")
    : `<p class="muted empty">Chưa có thông báo nào.</p>`;
  $$("#tb-list [data-xtb]").forEach(b => confirmButton(b, () => deleteDoc(doc(db, "thongbao", b.dataset.xtb))));
}
// Mẫu thông báo có sẵn: chọn mẫu sẽ điền tiêu đề và nội dung, người viết sửa phần trong [ ]
const MAU_TB = {
  hanhocphi: ["Nhắc hạn nộp học phí", "Các bạn hoàn thành học phí tháng [tháng] trước ngày [ngày/tháng]. Nộp xong gửi bill cho anh nhé."],
  hocphi: ["Thông báo học phí tháng [tháng]", "Học phí tháng [tháng]: [số tiền]. Hạn nộp: [ngày/tháng]. Các bạn kiểm tra thông tin và gửi bill sau khi chuyển khoản nhé."],
  top: ["🏆 Top bài vẽ tuần [số tuần]", "Chúc mừng các em [tên 1], [tên 2], [tên 3], [tên 4], [tên 5].\nXem bài và nhận xét của anh chị trong mục Bài nổi bật."],
  xuatsac: ["⭐ Bài tập [tên bài] được chấm Xuất sắc", "Bài của em [tên học viên] đã được đăng lên Bài vẽ học viên.\nCác em xem để học cách bố cục và xử lý sắc độ."],
  tintuc: ["📢 [Tiêu đề tin]", "[Một hai câu tóm tắt tin].\nBấm Xem chi tiết trong mục Tin nổi bật để đọc đầy đủ."],
  lichhoc: ["📅 Thay đổi lịch học tuần [số tuần]", "Lớp [tên lớp] chuyển từ [giờ cũ] sang [giờ mới] vào [ngày].\nCác em sắp xếp thời gian giúp anh chị nhé."],
  baitap: ["✏️ Bài tập mới: [tên bài]", "Hạn nộp: [ngày giờ].\nCác em chụp bài (tối đa 3 ảnh) và nộp trong mục Bài tập."],
  online: ["🎨 Mở đăng ký lớp online", "Lớp luyện thi online của Dreamers sắp khai giảng [tháng].\nĐăng ký nhận lịch sớm ngay tại trang chủ."]
};

window.__vietThongBaoLop = (san = {}) => {
  if (!isTeacher || !user || !db) return;
  const { el, dong } = moHop(`<h3>Viết thông báo lớp</h3><form id="quick-class-notice">
    <label>Mẫu thông báo<select name="mau"><option value="">Viết tự do</option><option value="hanhocphi">Nhắc hạn học phí</option><option value="hocphi">Thông báo học phí</option><option value="lichhoc">Thay đổi lịch học</option><option value="baitap">Nhắc nộp bài tập</option></select></label>
    <label>Tiêu đề<input name="tieuDe" required maxlength="120"></label>
    <label>Nội dung<textarea name="nd" required maxlength="2000" rows="6"></textarea></label>
    <label>Gửi tới<select name="gui"><option value="tatca">Tất cả học viên và giáo viên</option><option value="giaovien">Chỉ giáo viên</option></select></label>
    <button type="submit" class="btn primary">Đăng thông báo</button><p class="status" role="status"></p>
  </form>`, "Viết thông báo lớp");
  const form = el.querySelector("form");
  form.elements.gui.disabled = !isAdmin; if (san.nd) { form.elements.nd.value = san.nd.slice(0, 2000); form.elements.tieuDe.value = "Thông báo lớp"; } if (san.gui && isAdmin) form.elements.gui.value = san.gui;
  form.elements.mau.onchange = () => { const m = MAU_TB[form.elements.mau.value]; if (m) { form.elements.tieuDe.value = m[0]; form.elements.nd.value = m[1]; } };
  form.onsubmit = async e => {
    e.preventDefault(); if (!isTeacher) return;
    const tieuDe = form.elements.tieuDe.value.trim(), nd = form.elements.nd.value.trim(), st = form.querySelector(".status"), btn = form.querySelector("button");
    if (!tieuDe || !nd) { st.textContent = "Điền tiêu đề và nội dung."; return; }
    if (/\[[^\]]+\]/.test(tieuDe + nd)) { st.textContent = "Thay các phần trong ngoặc [ ] bằng thông tin thật trước khi đăng."; return; }
    btn.disabled = true; st.textContent = "Đang đăng…";
    try { await addDoc(collection(db, "thongbao"), { tieuDe, nd, gui: isAdmin ? form.elements.gui.value : "tatca", tacGia: mail, ten: tenToi(), luc: Date.now() }); dong(); toast("Đã đăng thông báo lớp."); }
    catch (err) { st.textContent = "Chưa đăng được. Kiểm tra mạng hoặc quyền tài khoản."; }
    finally { btn.disabled = false; }
  };
};

$("#tb-mau").addEventListener("change", e => {
  const m = MAU_TB[e.target.value]; if (!m) return;
  $("#tb-tieude").value = m[0]; $("#tb-nd").value = m[1]; $("#tb-nd").focus();
});
// Thông báo tự động: ghi thẳng vào mục thông báo chung, học viên thấy ở khung Nhắc việc và mục Thông báo
function thongBaoTuDong(tieuDe, nd) {
  if (!(user && db && isAdmin)) return Promise.resolve();
  return addDoc(collection(db, "thongbao"), { tieuDe: String(tieuDe).slice(0, 120), nd: String(nd).slice(0, 2000), gui: "tatca", tacGia: mail, ten: tenToi(), luc: Date.now(), tuDong: true })
    .catch(() => {});
}
motLan($("#f-tb"), async e => {
  e.preventDefault();
  const nd = $("#tb-nd").value.trim(); if (!nd) return;
  const data = { tieuDe: $("#tb-tieude").value.trim().slice(0, 120), nd, gui: isAdmin ? $("#tb-gui").value : "tatca", tacGia: mail, ten: tenToi(), luc: Date.now() };
  const st = $("#tb-status"); st.textContent = "Đang đăng…";
  try { await addDoc(collection(db, "thongbao"), data); $("#f-tb").reset(); st.textContent = ""; toast("Đã đăng thông báo."); }
  catch (err) { st.textContent = err && err.code === "permission-denied" ? "Máy chủ chưa cho phép (cần dán luật bảo mật mới)." : "Chưa đăng được, kiểm tra mạng."; }
});

/* ----- Khung giờ nhắc cố định (ăn sáng, ăn trưa, ăn tối, nộp bài) ----- */
const LICH_MAU = {
  sang: ["Nhắc ăn sáng", "06:30", "Chào buổi sáng! Ăn sáng đủ no rồi mới vẽ tốt. Hôm nay em làm bài nào trong mục Bài tập?"],
  trua: ["Nhắc ăn trưa", "11:30", "Đến giờ ăn trưa. Nghỉ 30 phút rồi luyện thêm một bài nhỏ nhé."],
  toi: ["Nhắc ăn tối và làm bài", "18:00", "Ăn tối xong, dành 60 phút vẽ bài tập đến hạn. Nộp bài trong mục Bài tập."],
  nop: ["Nhắc nộp bài", "21:00", "Kiểm tra bài tập trong mục Bài tập. Chụp ảnh rõ, tối đa 3 ảnh, nộp trước hạn."]
};
const phutTuGio = s => { const [h, m] = String(s || "").split(":").map(Number); return h * 60 + m; };
// Thứ 2 = 0 … chủ nhật = 6
// Nhắc đã tới giờ và còn hiện trong vòng 24 giờ kể từ giờ hẹn (có thể gồm cả lần hẹn hôm qua)
function lichDenGio() {
  if (!user || !lichNhac.length) return [];
  const now = new Date(), phutHomNay = now.getHours() * 60 + now.getMinutes(), out = [];
  lichNhac.forEach(x => {
    if (x.bat === false) return;
    for (let d = 0; d <= 1; d++) {
      const ngay = new Date(now.getFullYear(), now.getMonth(), now.getDate() - d);
      if (!(x.ngay || []).includes((ngay.getDay() + 6) % 7)) continue;
      const troi = d * 1440 + phutHomNay - phutTuGio(x.gio);
      if (troi >= 0 && troi < 1440) out.push({ ...x, lanHen: ngay.toLocaleDateString("sv-SE") });
    }
  });
  return out;
}
function renderLichNhac() {
  const box = $("#lich-ds"); if (!box) return;
  const ds = lichNhac.slice().sort((a, b) => String(a.gio).localeCompare(String(b.gio)));
  box.innerHTML = ds.length ? `<ul class="lich-ds">${ds.map(x => `<li><b class="num">${esc(x.gio)}</b> ${esc(x.ten || "")}
      <span class="muted">${(x.ngay || []).length === 7 ? "mỗi ngày" : (x.ngay || []).map(i => ["T2", "T3", "T4", "T5", "T6", "T7", "CN"][i]).join(", ")}${x.bat === false ? " · đang tắt" : ""}</span>
      <button type="button" class="btn small" data-blich="${esc(x.id)}">${x.bat === false ? "Bật" : "Tắt"}</button>
      <button type="button" class="btn small" data-xlich="${esc(x.id)}">Xoá</button></li>`).join("")}</ul>`
    : `<p class="muted">Chưa có khung giờ nhắc nào.</p>`;
  $$("#lich-ds [data-blich]").forEach(b => b.onclick = () => { const x = lichNhac.find(y => y.id === b.dataset.blich); if (!x) return;
    timed("Bật/tắt nhắc", setDoc(doc(db, "lichnhac", x.id), { bat: x.bat === false }, { merge: true })).catch(() => toast("Chưa lưu được, thử lại.", "err")); });
  $$("#lich-ds [data-xlich]").forEach(b => confirmButton(b, () => deleteDoc(doc(db, "lichnhac", b.dataset.xlich)), "Xoá?"));
}
$("#lich-mau").addEventListener("change", e => {
  const m = LICH_MAU[e.target.value]; if (!m) return;
  $("#lich-ten").value = m[0]; $("#lich-gio").value = m[1]; $("#lich-nd").value = m[2];
});
motLan($("#f-lich"), async e => {
  e.preventDefault();
  const ten = $("#lich-ten").value.trim(), gio = $("#lich-gio").value, nd = $("#lich-nd").value.trim();
  const ngay = [...document.querySelectorAll('[name="lich-ngay"]:checked')].map(c => Number(c.value));
  const st = $("#lich-st"); st.classList.remove("err");
  if (!ten || !gio) { st.textContent = "Nhập tên nhắc và giờ."; st.classList.add("err"); return; }
  if (!ngay.length) { st.textContent = "Chọn ít nhất một ngày nhắc."; st.classList.add("err"); return; }
  st.textContent = "Đang lưu…";
  try { await timed("Thêm khung giờ", addDoc(collection(db, "lichnhac"), { ten, gio, nd, ngay, bat: true, tacGia: mail, luc: Date.now() }));
    $("#lich-mau").value = ""; $("#lich-ten").value = ""; $("#lich-nd").value = ""; st.textContent = "Đã thêm khung giờ."; }
  catch (err) { st.classList.add("err"); st.textContent = err && err.code === "permission-denied" ? "Máy chủ chưa cho phép: quản lý cần dán luật bảo mật mới (firestore.rules)." : "Chưa lưu được, kiểm tra mạng."; }
});
// Kiểm tra giờ mỗi phút để nhắc đúng lúc đã hẹn khi học viên đang mở web
setInterval(() => { try { if (user) capNhatNhac(); } catch (e) {} }, 60000);

/* ----- Tác vụ: xem assets/js/tac-vu.js (giao việc, trạng thái, bình luận, Kanban) ----- */

/* ---------- Đăng nhập ---------- */
let listenerGeneration = 0;
function stopListeners() { listenerGeneration++; unsubs.forEach(u => u()); unsubs = []; if (vanHanhM) vanHanhM.dung(); if (tacVuM) tacVuM.dung(); }
function listen(q, fn, onError) {
  const t = performance.now(), session = user, generation = listenerGeneration; let first = true, serverSeen = false;
  const name = q.path || (q._query && q._query.path && q._query.path.segments && q._query.path.segments.join("/")) || "dữ liệu";
  unsubs.push(onSnapshot(q, { includeMetadataChanges: true }, snap => { if (generation !== listenerGeneration || user !== session || (snap.metadata?.fromCache && (Array.isArray(snap.docs) ? !snap.docs.length : !snap.exists()))) return;
    const fromServer = !snap.metadata?.fromCache;
    // Keep the first server confirmation so sync indicators settle, skip metadata-only redraws after it.
    if (!first && (!fromServer || serverSeen) && typeof snap.docChanges === "function" && !snap.docChanges().length) return;
    if (fromServer) serverSeen = true;
    if (first) { first = false; mark("Tải " + name, t); } fn(snap); },
    e => { if (generation !== listenerGeneration || user !== session) return; mark("✗ LỖI tải " + name + ": " + (e && e.code), t); serverIssue(e); onError?.(e); }));
}

// Mở trang mới bắt đầu tải; đã tải thì giữ luôn, vì đóng rồi mở lại là máy chủ tính lượt đọc cả bảng lần nữa.
function listenOnPage(page, q, fn) {
  const session = user, generation = listenerGeneration;
  let stop = null, last = null;
  const sync = () => {
    if (generation !== listenerGeneration || user !== session) return;
    const visible = !$("#v-" + page)?.hidden;
    if (visible && stop && last) { const s = last; last = null; fn(s); }   // có dữ liệu mới trong lúc xem trang khác
    if (visible && !stop) stop = onSnapshot(q, snap => {
      if (generation === listenerGeneration && user === session) { if ($("#v-" + page)?.hidden) last = snap; else fn(snap); }
    }, e => { if (generation === listenerGeneration && user === session) serverIssue(e); });
  };
  addEventListener("hashchange", sync); sync();
  unsubs.push(() => { removeEventListener("hashchange", sync); stop?.(); stop = null; });
}

/* ---------- Nhớ phiên đăng nhập để trang hiện ngay, không phải chờ ---------- */
const SESSION_KEY = "lvkv-phien";
// Giáo trình + bài tập lần trước lưu trên máy: mở trang là thấy ngay, máy chủ trả về thì cập nhật.
const DATA_KEY = "lvkv-dulieu-";
let dataSaveT;
function saveData() {
  clearTimeout(dataSaveT);
  dataSaveT = setTimeout(() => { if (!mail) return; store.set(DATA_KEY + mail, { homework, myProgress, myFeedback }); luuBai(); }, 300);
}
// Bài giáo trình nặng nhất mà ít đổi: để khoá riêng, chỉ ghi khi bài đổi (trước đây mỗi lần tích một lỗi là ghi lại cả bộ)
const khoaBai = m => DATA_KEY + "bai-" + m; let baiDaLuu = null;
function luuBai() {
  if (baiDaLuu === lessons) return;
  try { localStorage.setItem(khoaBai(mail), JSON.stringify(lessons)); baiDaLuu = lessons; } catch (e) { try { localStorage.removeItem(khoaBai(mail)); } catch (e2) {} }   // máy đầy: bỏ bản cũ để lần sau tải lại, không giữ bài cũ
}
const xoaDuLieu = m => { baiDaLuu = null; try { [DATA_KEY + m, khoaBai(m), khoaLoTrinh(m)].forEach(k => localStorage.removeItem(k)); } catch (e) {} };
function loadData(m) {
  const d = store.get(DATA_KEY + m, null) || {};
  const b = store.get(khoaBai(m), null); lessons = b || d.lessons || []; baiDaLuu = b; homework = d.homework || []; khoMau = store.get("lvkv-kho-" + m, []) || []; veKhoMau();
  myProgress = d.myProgress || { bai: {}, baitap: {} }; myFeedback = d.myFeedback || {};
  return !!(b || d.lessons || d.homework);
}
const cachedSession = store.get(SESSION_KEY, null);
function saveSession(pending) {
  store.set(SESSION_KEY, user ? { mail, ten: user.displayName || "", anh: user.photoURL || "", isAdmin, isTeacher, approved, cv: myChucVu,
    hv: myHv ? { driveBaiTap: myHv.driveBaiTap || "", ten: myHv.ten || "", chuongTrinh: myHv.chuongTrinh || "", lop: myHv.lop || "", coso: myHv.coso || "", ngaySinh: myHv.ngaySinh || "", namSinh: myHv.namSinh || null, khoi: myHv.khoi || "", truongThi: myHv.truongThi || "", sdt: myHv.sdt || "", khoaHoc: Array.isArray(myHv.khoaHoc) ? myHv.khoaHoc : null } : null,
    pending: pending ? { guiLuc: pending.guiLuc || Date.now() } : null } : null);
}
function showCachedSession() {
  if (!configured) return;
  const c = cachedSession;
  if (!c || !c.mail) { renderLocks("out"); renderAccount(false); return; }
  user = { displayName: c.ten, photoURL: c.anh, email: c.mail }; mail = c.mail; napAvatarMay(c.mail);
  isAdmin = !!c.isAdmin; isTeacher = !!c.isTeacher; approved = !!c.approved; myHv = c.hv || null; myChucVu = c.cv || "";
  restoreResourceData(c.mail);
  const coDL = (isTeacher || approved) && loadData(c.mail); // nạp dữ liệu trên máy trước để các ô số liệu không hiện "0"
  renderLocks(isTeacher || approved ? "ok" : "pending");
  renderAccount(c.pending || false);
  renderHvInfo();
  restoreStaffData();
  if (approved && !isTeacher) {
    const d = fastData.read(mail, "student", "attendance");
    if (d) { myDiemdanh = d; troLyDaTai.diemDanh = true; queueMicrotask(() => renderMyProg()); }
  }
  if (isAdmin) queueMicrotask(() => renderQL());
  if (coDL) { renderLessons(); renderHomework(); return; }
  $("#lesson").innerHTML = `<p class="muted">Đang tải giáo trình…</p>`;
  $("#hw-list").innerHTML = `<div class="empty">Đang tải bài tập…</div>`;
}

// Mã PIN 4 số (kiểu ô OTP): cách mở khoá dự phòng / cho máy không có cảm biến vân tay
function nutPin(u) {
  const b = $("#pin-bat"); if (!b) return;
  if (!u) { b.hidden = true; return; }
  const ve = () => { const on = vanTay.coPin(u.uid); b.hidden = false; b.setAttribute("aria-pressed", on);
    b.innerHTML = on ? "🔢 Bỏ mã PIN mở khoá trên máy này" : "🔢 Đặt mã PIN 4 số để mở khoá trên máy này"; };
  ve();
  b.onclick = () => {
    if (vanTay.coPin(u.uid)) { vanTay.boPin(u); ve(); return toast("Đã bỏ mã PIN trên máy này."); }
    let lan1 = "";
    const h = moHop(`<h3>Đặt mã PIN mở khoá</h3><p class="muted" id="pin-hd">Nhập 4 số dễ nhớ với em, khó đoán với người khác (đừng dùng 0000, 1234, năm sinh).</p>
      <label class="otp otp-hop" data-an="0"><span class="sr-only">Mã PIN 4 số</span><input inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" aria-label="Mã PIN 4 số"><span class="otp-o"></span><span class="otp-o"></span><span class="otp-o"></span><span class="otp-o"></span></label>
      <p class="muted otp-ghi">Mã chỉ lưu dạng mã hoá trên máy này. Nhập sai 5 lần, web tự đăng xuất.</p>`, "Đặt mã PIN");
    const nhan = h.el.querySelector(".otp"), inp = nhan.querySelector("input"); setTimeout(() => inp.focus(), 80);
    vanTay.otp(nhan, async ma => {
      if (/^(\d)\1{3}$|^(0123|1234|2345|3456|4567|5678|6789|9876|4321)$/.test(ma)) { $("#pin-hd").textContent = "Mã này dễ đoán quá, em chọn 4 số khác nhé."; return false; }
      if (!lan1) { lan1 = ma; $("#pin-hd").textContent = "Nhập lại mã PIN một lần nữa để xác nhận."; setTimeout(() => { inp.value = ""; inp.dispatchEvent(new Event("input")); inp.focus(); }, 250); return true; }
      if (ma !== lan1) { lan1 = ""; $("#pin-hd").textContent = "Hai lần nhập chưa khớp. Nhập lại mã mới từ đầu."; return false; }
      await vanTay.datPin(u, ma); h.dong ? h.dong() : h.el.closest(".hop-ov")?.remove(); ve(); toast("Đã đặt mã PIN. Lần sau mở web trên máy này, nhập mã là vào được."); return true;
    });
  };
}
// Nút bật / tắt mở khoá bằng vân tay trên máy này (chỉ hiện khi máy có cảm biến vân tay / Face ID)
async function nutVanTay(u) {

  const b = $("#vt-bat"); if (!b) return;
  if (!u || !(await vanTay.hoTro())) { b.hidden = true; return; }
  const ve = () => { const on = vanTay.daBat(u.uid); b.hidden = false; b.setAttribute("aria-pressed", on);
    b.innerHTML = on ? "🔓 Tắt mở khoá bằng vân tay trên máy này" : "🔒 Bật mở khoá bằng vân tay / Face ID trên máy này"; };
  ve();
  b.onclick = async () => {
    if (vanTay.daBat(u.uid)) { vanTay.tatVanTay(u); ve(); return toast("Đã tắt khoá vân tay trên máy này."); }
    try { b.disabled = true; await vanTay.bat(u); ve(); toast("Đã bật! Lần sau mở web trên máy này, chạm vân tay là vào được."); }
    catch (e) { toast(e && e.name === "NotAllowedError" ? "Chưa bật: em đã huỷ hoặc chưa xác minh vân tay." : "Máy này chưa bật được khoá vân tay.", "err"); }
    finally { b.disabled = false; }
  };
}
async function onUser(u) {
  mark(u ? "Khôi phục đăng nhập (" + (u.email || "") + ")" : "Khôi phục đăng nhập (chưa đăng nhập)");
  stopListeners();
  const prevMail = mail;
  resourceCacheRevision++;
  user = u; mail = u ? String(u.email || "").toLowerCase() : "";
  vanTay.khiDangNhap(u);
  isAdmin = false; isTeacher = false; approved = false; needVerify = false;
  napAvatarMay(mail);
  clearTimeout(staffSaveTimer); cancelAnimationFrame(staffRenderFrame);
  staffReady = new Set(); staffSynced = new Set(); window.__rosterReady = false;
  quanLy = []; quanLyLoi = ""; roster = []; requests = []; teachers = []; progressAll = {}; feedbackAll = {};
  for (const k in anhCho) delete anhCho[k];
  diemdanhAll = {}; myDiemdanh = {}; myHv = null; hvTuMayChu = false; troLyDaTai = { diemDanh: false, diem: false, bai: false, tienDo: false }; lvReset(); hcCauHinh = {}; hcCua = ""; hcDat = {};
  if (prevMail && prevMail !== mail) fastData.clear(prevMail);
  if (prevMail && prevMail !== mail) { resourceDocs = []; resourceCache.clear(prevMail); }
  if (prevMail && prevMail !== mail) xoaDuLieu(prevMail); // máy dùng chung: xoá dữ liệu người trước
  loadData(mail);
  // Đổi người dùng thì xoá sạch form đăng ký, tránh gửi nhầm thông tin của người trước (máy dùng chung).
  if (prevMail !== mail) {
    homeworkCanceled = true; homeworkUpload?.cancel(); clearHomeworkFiles();
    $("#f-bt").reset(); $("#bt-status").textContent = ""; $("#bt-file-error").textContent = "";
    fillForm($("#f-bt"), store.get(homeworkDraftKey(), null)); datGiaoChoForm(null); datLaiDe();
    $("#f-reg").reset(); $("#rg-status").textContent = ""; applyRoleFields(); editingReq = false; regDraftFor = null;
    gradeOpen.clear(); Object.keys(gradeDraft).forEach(k => delete gradeDraft[k]);
  }
  pendingReq = null;
  if (!u) { fastData.clear(); resourceDocs = []; saveSession(null); renderLocks("out"); renderAccount(false); return; }
  store.set("lvkv-gmail", mail); // lần sau mở máy này: Gmail điền sẵn ở mục Đăng nhập
  // Tạo tài khoản bằng mật khẩu: phải bấm link xác nhận trong Gmail trước (chống mạo danh Gmail người khác).
  if (!u.emailVerified) {
    needVerify = true; saveSession(null); renderLocks("pending"); renderAccount(false); watchVerify(); return;
  }
  const isAdminMail = mail === ADMIN_EMAIL.toLowerCase();
  // Hiện ngay, không chờ máy chủ: quản lý nhận ra từ Gmail; người mới hiện form đăng ký luôn.
  if (isAdminMail) {
    isAdmin = true; isTeacher = true; approved = false; docCongKhai(true);
    restoreResourceData(mail); restoreStaffData();
    saveSession(false); renderLocks("ok"); renderAccount(false);
  } else if (cachedSession?.mail === mail && cachedSession.isTeacher) {
    isAdmin = !!cachedSession.isAdmin; isTeacher = true; myChucVu = cachedSession.cv || "";
    restoreStaffData(); renderLocks("ok"); renderAccount(false);
  } else if (!(cachedSession && cachedSession.mail === mail)) {
    renderLocks("pending"); renderAccount(false);
  }
  // Giữ hồ sơ của đúng tài khoản trong lúc xác minh dữ liệu mới từ máy chủ.
  const phienCu = store.get(SESSION_KEY, null);
  if (!isAdminMail && phienCu && phienCu.mail === mail && phienCu.approved && !phienCu.isTeacher) {
    approved = true;
    myHv = phienCu.hv || null;
    renderHvInfo();
  }
  // Máy chủ không trả lời trong 8 giây thì coi như chưa hỏi được (để dùng quyền đã lưu và tự thử lại), không để treo mãi
  const hanTuoi = p => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej({ code: "timeout" }), 8000))]);
  let tuChoiQuyen = false, tuLoi = ""; // tuChoiQuyen: máy chủ từ chối đọc; tuLoi: mã lỗi để báo anh chị
  const exists = async (col) => { try { return (await hanTuoi(getDoc(doc(db, col, mail)))).exists(); } catch (e) { if (e && e.code === "permission-denied") tuChoiQuyen = true; return false; } };
  // Hỏi cả 4 thông tin cùng lúc thay vì lần lượt, để trang hiện nhanh hơn.
  const getData = async (col, optional = false) => {
    try { const d = await hanTuoi(getDoc(doc(db, col, mail))); return d.exists() ? (d.data() || {}) : null; }
    catch (e) {
      tuLoi = (e && (e.code || e.name)) || "khong-ro";
      if (e && e.code === "permission-denied") tuChoiQuyen = true; else if (e && !optional && e.code !== "timeout") serverIssue(e);
      return undefined; // undefined = chưa hỏi được, khác null = không có
    }
  };
  // Đã xác nhận email nhưng token trên máy còn cũ (chưa có claim email_verified): làm mới token trước khi đọc dữ liệu.
  if (!u.__thuLai && u.emailVerified) u.getIdToken().catch(() => {});
  const tr = performance.now();
  // Ảnh đại diện riêng của tài khoản này (giáo viên, quản lý, học viên đều có)
  let avaTuMay = false;
  getData("anhdaidien", true).then(a => { if (user !== u || !a) return; avaTuMay = true; myAvatar = a.anh || ""; try { myAvatar ? localStorage.setItem(AVA_KEY(mail), myAvatar) : localStorage.removeItem(AVA_KEY(mail)); } catch (e) {} renderTiles(); });
  // Đơn đăng ký và tiến độ không chặn việc xác nhận vai trò / mở các danh sách.
  const requestData = isAdminMail ? Promise.resolve(null) : getData("yeucau", true);
  const [isAdm, gvDoc, hvDoc] = isAdminMail ? [true, null, null] : await Promise.all([
    exists("admins"), getData("giaovien"), getData("hocvien")
  ]);
  let ycDoc = null;
  if (mail !== (u.email || "").toLowerCase() || user !== u) return; // người dùng đã đổi trong lúc chờ
  mark("Kiểm tra vai trò", tr);
  isAdmin = !!isAdm;
  isTeacher = isAdmin || !!gvDoc; myChucVu = (gvDoc && gvDoc.chucVu) || ""; myGvDoc = gvDoc || null;
  if (isTeacher) docCongKhai(true);   // anh chị cần thấy ngay bài vẽ, xếp hạng vừa sửa
  approved = !isTeacher && !!hvDoc;
  myHv = hvDoc || null; hvTuMayChu = true;
  // Máy chủ không trả lời (mất mạng, lỗi tải): KHÔNG hạ quyền. Dùng quyền đã lưu trên máy và tự thử lại.
  const hong = !isAdminMail && !isTeacher && !approved && (gvDoc === undefined || hvDoc === undefined);
  if (hong) {
    const cu = store.get(SESSION_KEY, null);
    u.__thuLai = (u.__thuLai || 0) + 1;
    if (u.__thuLai <= 20) setTimeout(() => { if (user === u) onUser(u); }, Math.min(5000 * u.__thuLai, 30000));
    if (cu && cu.mail === mail && (cu.isTeacher || cu.approved)) {
      isAdmin = !!cu.isAdmin; isTeacher = !!cu.isTeacher; approved = !!cu.approved; myHv = cu.hv || null;
      if (u.__thuLai === 1 && !tuChoiQuyen) mark("Đang đồng bộ hồ sơ; tiếp tục dùng phiên đã lưu.");
    } else if (tuChoiQuyen) {
      // Bị từ chối quyền đọc: không để "đang kiểm tra" mãi. Hiện rõ hướng xử lý, vẫn tự thử lại ngầm.
      renderLocks("pending"); renderAccount(false);
      if (u.__thuLai === 1) toast("Máy chủ từ chối đọc tài khoản. Em thử tải lại trang (hoặc đăng xuất rồi đăng nhập lại); nếu vẫn vậy, báo anh chị kiểm tra.", "err");
      return;
    } else if (u.__thuLai >= 2) {
      // Đã thử lại mà vẫn chưa đọc được: hiện rõ mã lỗi và nút tải lại, không để "đang kiểm tra" mãi.
      $$("[data-lock]").forEach(el => { el.hidden = false; el.innerHTML = `<h3>Chưa đọc được hồ sơ tài khoản</h3><p class="muted">Máy chủ chưa trả lời (mã: ${esc(tuLoi)}). Web vẫn tự thử lại. Thử tải lại trang; nếu vẫn vậy, chụp màn hình này gửi anh chị.</p><div class="ctas"><button class="btn primary" type="button" onclick="location.reload()">Tải lại ngay</button></div>`; });
      return;
    } else {
      renderLocks("checking");
      if (u.__thuLai === 1) toast("Chưa kiểm tra được tài khoản (mạng hoặc máy chủ chậm). Web đang tự thử lại…", "err");
      return;
    }
  } else {
    u.__thuLai = 0;
    const issue = document.getElementById("server-issue");
    if (issue && !tuLoi && !tuChoiQuyen) issue.hidden = true;
  }
  restoreStaffData();
  let pending = !isTeacher && !approved && phienCu?.mail === mail ? phienCu.pending || false : false;
  if (!isTeacher && !approved) { ycDoc = await requestData; pending = ycDoc || pending; }
  if (user !== u) return;
  // Phiếu lần trước bị máy chủ từ chối: tự gửi lại khi học viên mở web.
  let unsent = !isTeacher && !approved && !ycDoc ? store.get(UNSENT + mail, null) : null;
  if (unsent && unsent.vaiTro === "hocvien" && !unsent.noiQuy) unsent = null;   // phiếu cũ chưa đồng ý nội quy: để em mở form gửi lại
  if (unsent) {
    try {
      await guiPhieu(mail, { ...unsent, guiLuc: Date.now() });
      store.set(UNSENT + mail, null); dropDraft("nhap-tk-" + mail);
      pending = unsent; guiEmailThongBao(unsent, "Phiếu này trước đó chưa lưu được, nay đã tự gửi lại thành công.");
      toast("Phiếu của em đã gửi được cho anh chị.");
    } catch (e) { /* vẫn lỗi: để lần sau thử tiếp */ }
    if (mail !== (u.email || "").toLowerCase() || user !== u) return;
  }
  const canLearn = isTeacher || approved;
  saveSession(pending);
  renderLocks(canLearn ? "ok" : "pending");
  renderAccount(pending);
  // Theo dõi quyền theo thời gian thực: anh chị vừa duyệt là màn hình học viên tự mở khoá,
  // bị thu hồi thì tự khoá — không phải bấm tải lại.
  const watchRole = (col, has) => unsubs.push(onSnapshot(doc(db, col, mail), { includeMetadataChanges: true }, d => {
    if (d.metadata?.fromCache && !d.exists()) return;
    if (user !== u || d.exists() === has) return;
    if (!has) toast(col === "giaovien" ? "Quản lý đã duyệt anh/chị làm giáo viên!" : "Anh chị đã duyệt! Em vào học được rồi.");
    onUser(u);
  }, () => {}));
  if (!isAdmin) {
    if (isTeacher) watchRole("giaovien", true);
    else if (approved) watchRole("hocvien", true);
    else { watchRole("hocvien", false); watchRole("giaovien", false); }
  }
  if (!canLearn) {
    fastData.clear(mail);
    roster = []; requests = []; teachers = []; diemdanhAll = {}; progressAll = {}; feedbackAll = {};
    staffReady.clear(); staffSynced.clear(); window.__rosterReady = false;
    resourceCacheRevision++; resourceDocs = []; resourceCache.clear(mail);
    xoaDuLieu(mail);
    lessons = []; homework = []; myFeedback = {};
    return;
  }
  restoreResourceData(mail);

  if (!isTeacher) {
    const attendanceCache = fastData.read(mail, "student", "attendance");
    if (attendanceCache) { myDiemdanh = attendanceCache; troLyDaTai.diemDanh = true; }
    // Tiến độ đồng bộ trực tiếp: học trên điện thoại thì máy tính cũng thấy ngay, không ghi đè lẫn nhau
    listen(doc(db, "tiendo", mail), d => { const x = d.exists() ? d.data() : {};
      troLyDaTai.tienDo = true; myProgress = { bai: x.bai || {}, baitap: x.baitap || {}, xem: x.xem || {}, driveBai: x.driveBai || {}, driveHistory: x.driveHistory || {}, thi: x.thi || {}, buoi: x.buoi || {}, buoiDang: x.buoiDang || "", dangMon: x.dangMon || {}, soLoi: x.soLoi || {}, lichEm: x.lichEm || [], hoiDi: x.hoiDi || {}, veNgay: x.veNgay || {}, mucTieu: x.mucTieu || null, diemLuu: x.diemLuu || [], hoaCu: x.hoaCu || {} }; veTinhDiem(); saveData(); renderLessons(); renderTheoBuoi(); renderResources(); renderHomework(); renderTiles(); });
    listen(doc(db, "nhanxet", mail), d => { troLyDaTai.diem = true; const hc = JSON.stringify(myFeedback._hc); myFeedback = d.exists() ? d.data() : {}; if (hcHv && hc !== JSON.stringify(myFeedback._hc)) { renderTiles(); capNhatNhac(); } renderHomework(); renderMyProg(); saveData(); veLaiGoiY(); });
    listen(doc(db, "anhbaitap", mail), d => { myAnhBT = d.exists() ? d.data() : {}; renderHomework(); });
    // Điểm danh của chính em (lỗi quyền thì im lặng, panel vẫn hiện hướng dẫn)
    listen(doc(db, "diemdanh", mail), d => { troLyDaTai.diemDanh = true; myDiemdanh = d.exists() ? d.data() : {}; fastData.write(mail, "student", "attendance", myDiemdanh); renderMyProg(); veLaiGoiY(); }, () => renderMyProg());
    renderMyProg();
  }
  // Giáo trình ít đổi. Học viên chỉ nghe MỘT dấu phiên bản (giaotrinh/_meta); dấu đổi mới tải lại cả bộ, nên vừa ít lượt đọc vừa thấy ngay bài mới.
  // Quản lý sửa, thêm, xoá, mở khoá bài → dấu tự đổi (bên dưới).
  const gtKhoa = "lvkv-gt-dau-" + mail; let gtLan = 0;
  // Bài đổi thì quản lý gói cả bộ vào 1–2 tài liệu (giaotrinh/_goi0…): máy học viên đọc gói đó thay vì hơn 200 bài, đỡ hết lượt đọc trong ngày.
  const gtDongGoi = async all => { const luc = Date.now(), goi = [[]]; let dai = 0;
    all.forEach(x => { const n = JSON.stringify(x).length; if (dai + n > 3e5) { goi.push([]); dai = 0; } goi.at(-1).push(x); dai += n; });
    try { const bt = writeBatch(db); goi.forEach((x, i) => bt.set(doc(db, "giaotrinh", "_goi" + i), { luc, json: JSON.stringify(x) })); bt.set(doc(db, "giaotrinh", "_meta"), { luc, goi: goi.length }, { merge: true }); await bt.commit(); }
    catch (e) { await setDoc(doc(db, "giaotrinh", "_meta"), { luc, goi: 0 }, { merge: true }); } };   // gói lỗi thì học viên đọc từng bài như cũ
  const gtDocGoi = async ({ luc, goi } = {}) => { if (!goi) return null;
    try { const ds = await Promise.all(Array.from({ length: goi }, (_, i) => getDoc(doc(db, "giaotrinh", "_goi" + i)))); return ds.every(x => x.data()?.luc === luc) ? { docs: ds.flatMap(x => JSON.parse(x.data().json)).map(x => ({ id: x.id, data: () => x })) } : null; } catch (e) { return null; } };
  // Quản lý cũng đọc gói đó. Chỉ khi mở trang giáo trình, khoá học, ebook hoặc vừa sửa bài mới nghe trực tiếp cả bộ (hơn 200 lượt đọc).
  let gtSong = false;
  const gtNghe = (q, fn) => listen(doc(db, "giaotrinh", "_meta"), async d => {
    if (gtSong) return;
    const dau = JSON.stringify(d.exists() ? d.data() : {}), lan = ++gtLan;
    if (lessons.length && store.get(gtKhoa, "") === dau && await resourceCache.read(mail)) return;
    if (user !== u || lan !== gtLan) return;
    try { const snap = await gtDocGoi(d.data()) || await getDocsFromServer(q); if (user !== u || lan !== gtLan || gtSong) return; fn(snap); store.set(gtKhoa, dau); } catch (e) { if (user === u) serverIssue(e); }
  });
  let gtDaTai = false, gtHen = 0, gtCu = "";
  const gtBang = query(collection(db, "giaotrinh"), orderBy("thutu")), gtNhan = (snap, song) => {
    if (user !== u) return;
    const all = snap.docs.filter(d => !d.id.startsWith("_")).map(d => ({ id: d.id, ...d.data() }));
    const chu = isAdmin ? JSON.stringify(all) : "";
    if (song === true && (gtCu ? gtCu !== chu : gtDaTai)) {   // chỉ gói khi nội dung bài đổi thật: ghi gói cũng làm bảng này báo đổi, gói vô điều kiện thì lặp mãi
      clearTimeout(gtHen); gtHen = setTimeout(() => { if (user === u && isAdmin) gtDongGoi(all).catch(() => {}); }, 1500); }
    if (song === true) gtDaTai = true; gtCu = chu;
    lessons = all.filter(row => !["nang-cao", "ebook", "kho"].includes(row.phan));
    khoMau = all.filter(row => row.phan === "kho"); store.set("lvkv-kho-" + mail, khoMau); veKhoMau();
    resourceCacheRevision++;
    resourceDocs = all.filter(row => ["nang-cao", "ebook"].includes(row.phan));
    resourceCache.write(mail, resourceDocs);
    renderLessons(); renderResources(); if (isAdmin) { renderRoster(); } saveData(); renderTiles();
  };
  gtNghe(gtBang, gtNhan);
  if (isAdmin) {
    const nghe = vuaGhi => { if (vuaGhi) gtDaTai = true; if (gtSong || user !== u) return; gtSong = true; listen(gtBang, snap => gtNhan(snap, true)); };
    const xem = () => { if (/^#(giao-trinh|theo-buoi|khoa-hoc|ebook|nang-cao)/.test(location.hash)) nghe(false); };
    gtVuaGhi = () => nghe(true); addEventListener("hashchange", xem); xem();
    unsubs.push(() => { removeEventListener("hashchange", xem); gtVuaGhi = null; });
  }
  listen(query(collection(db, "baitap"), orderBy("han")), snap => {
    troLyDaTai.bai = true; homework = snap.docs.map(d => ({ id: d.id, ...d.data() })).filter(h => isTeacher || giaoCho(h, { ...(myHv || {}), id: mail })); renderHomework(); saveData(); renderTiles(); if (isAdmin) renderQL();
  });
  if (isTeacher) {
    window.__rosterReady = staffReady.has("roster");
    qlRosterError = "";
    listen(query(collection(db, "hocvien"), orderBy("duyetLuc", "desc")), snap => {
      roster = snap.docs.map(d => ({ id: d.id, ...d.data() })); window.__rosterReady = true; staffReady.add("roster"); if (!snap.metadata?.fromCache) staffSynced.add("roster"); qlRosterError = ""; refreshStaffData();
    }, () => { qlRosterError = "Chưa tải được danh sách học viên. Kiểm tra kết nối rồi tải lại trang."; if (isAdmin) renderQL(); });
    listen(collection(db, "diemdanh"), snap => {
      diemdanhAll = {}; snap.docs.forEach(d => diemdanhAll[d.id] = d.data()); staffReady.add("attendance"); if (!snap.metadata?.fromCache) staffSynced.add("attendance"); refreshStaffData();
    });
    listen(collection(db, "tiendo"), snap => {
      const truoc = staffReady.has("progress") && !snap.metadata?.fromCache ? progressAll : null;
      progressAll = {}; snap.docs.forEach(d => progressAll[d.id] = d.data()); staffReady.add("progress");
      if (truoc) baoBaiMoi(baiMoiNop(truoc, progressAll, homework, roster, Date.now())); if (!snap.metadata?.fromCache) staffSynced.add("progress"); refreshStaffData();
    });
    listen(collection(db, "nhanxet"), snap => {
      feedbackAll = {}; snap.docs.forEach(d => feedbackAll[d.id] = d.data()); staffReady.add("feedback"); if (!snap.metadata?.fromCache) staffSynced.add("feedback"); refreshStaffData();
    });
    listenOnPage("bai-tap", collection(db, "anhbaitap"), snap => { anhBaiTapAll = {}; snap.docs.forEach(d => anhBaiTapAll[d.id] = d.data()); renderHomework(); });
  }
  lvStart();
  if (!$("#v-lam-viec").hidden) lvOnShow();
  if (isTeacher) taiTacVu().then(m => { if (!m || !user || mail !== (u.email || "").toLowerCase()) return;
    m.batDau({ db, fs: { collection, doc, getDoc, setDoc, deleteDoc, writeBatch, query, orderBy, where, onSnapshot }, themHuy: f => unsubs.push(f),
      mail, fastData, ten: (user && user.displayName) || mail.split("@")[0], isAdmin, isTeacher, toast, moHop, nenAnh, homNay: todayVN, giaoVien: () => teachers, doiSo: () => { updBadges(); try { if ($("#dash") && !$("#dash").hidden) renderDash(true); } catch (e) {} } }); });
  taiVanHanh().then(m => { if (!m || !user || mail !== (u.email || "").toLowerCase()) return;
    m.batDau({ db, fs: { collection, doc, getDoc, setDoc, deleteDoc, writeBatch, query, orderBy, where, limit, onSnapshot, deleteField }, themHuy: f => unsubs.push(f),
      mail, fastData, ten: (!isTeacher && myHv && myHv.ten) || (user && user.displayName) || mail.split("@")[0], isAdmin, isTeacher,
      toast, moHop, nenAnh, homNay: todayVN, giaoVien: () => teachers, hocVien: () => roster, gvToi: () => myGvDoc, taiCSV, ddCa, soBaoCao, canXuLy, doiCa: renderAttend, apTKB, lop: lopTheoDoi, ngayVN, moHoaCu: moHoaCuQL, ngayNghi: () => ngayNghi,
      goiMay: async o => (await fetch(nopDriveUrl, { method: "POST", body: JSON.stringify({ ...o, token: await user.getIdToken() }) })).json() });
  });
  if (isAdmin) {
    listen(query(collection(db, "yeucau"), orderBy("guiLuc", "desc")), snap => {
      requests = snap.docs.filter(d => d.id !== mail).map(d => ({ id: d.id, ...d.data() })); saveStaffData(); renderRequests();
      if (!svChecked) { svChecked = true; checkRules(); }
    });
    listen(collection(db, "admins"), snap => {
      quanLyLoi = ""; quanLy = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      if (!$("#ql-admin")?.contains(document.activeElement) || !$("#ql-ad-mail")?.value) renderQuanLy();   // đang gõ dở thì không vẽ lại
    }, e => { quanLyLoi = (e && e.code) || "loi"; renderQuanLy(); });
    listen(collection(db, "doiten"), snap => {
      doiTen = snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (a.luc || 0) - (b.luc || 0)); saveStaffData(); renderDoiTen();
    });
    listen(query(collection(db, "giaovien"), orderBy("duyetLuc", "desc")), snap => {
      teachers = snap.docs.map(d => ({ id: d.id, ...d.data() })); staffReady.add("teachers"); if (!snap.metadata?.fromCache) staffSynced.add("teachers"); saveStaffData(); renderTeachers(); renderLV();
      if (vanHanhM) vanHanhM.capNhatGiaoVien();
    });
  }
}

let authReadyOk; const authReady = new Promise(r => authReadyOk = r);
// Khách chỉ xem trang giới thiệu: tải thư viện đăng nhập SAU khi trang đã hiện xong,
// để điện thoại yếu / mạng 3G không bị khựng. Học viên đã đăng nhập thì tải ngay.
function fbGate() {
  if ((cachedSession && cachedSession.mail) || PAGES.includes(location.hash.slice(1)) || DIAG) return Promise.resolve();
  return new Promise(go => {
    addEventListener("hashchange", () => { if (PAGES.includes(location.hash.slice(1))) go(); });
    document.addEventListener("pointerdown", e => { if (e.target.closest && e.target.closest('a[href="#tai-khoan"],a[href="#giao-trinh"],a[href="#bai-tap"]')) go(); }, true);
    // Ảnh nổi bật và thời gian biểu dùng Firestore: khởi động sớm sau lượt vẽ đầu.
    if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 500 }); else setTimeout(go, 100);
  });
}
async function startFirebase() {
  if (!configured) { renderLocks("setup"); renderAccount(false); return; }
  showCachedSession();
  await fbGate();
  try {
    const tf = performance.now();
    await loadFirebase();
    mark("Tải thư viện Firebase", tf);
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    auth.languageCode = "vi"; // thư xác nhận / đặt lại mật khẩu bằng tiếng Việt
    authReadyOk();
    // Lưu dữ liệu trên máy: lần sau mở trang hiện ngay, không phải chờ tải lại.
    // Tự chọn kiểu kết nối ổn định nhất với mạng di động/wifi ở Việt Nam.
    try { db = initializeFirestore(app, { experimentalAutoDetectLongPolling: true }); }
    catch (e) { db = getFirestore(app); }
    renderArt();
    // Mở sẵn kết nối tới máy chủ ngay khi vào trang, để lúc đăng nhập không phải chờ.
    // Public listeners below establish the connection without an extra restricted read.
    // XP thưởng & thành tựu anh chị trao trên web: ai cũng xem được (hiện ở Top rank)
    // Tiết kiệm lượt đọc (gói miễn phí 50.000 lượt/ngày): khách và học viên đọc nội dung công khai MỘT LẦN rồi giữ trên máy 3 giờ.
    // Chỉ anh chị (đã đăng nhập vai giáo viên/quản lý trên máy này) mới nghe thay đổi trực tiếp.
    docCongKhai(!!(cachedSession && cachedSession.isTeacher));
  } catch (e) {
    // Đã có quyền lưu trên máy: không chặn bài học, chỉ báo nhẹ. Chưa có quyền thì hiện khung báo mạng yếu.
    const coQuyen = cachedSession && cachedSession.mail && (cachedSession.isTeacher || cachedSession.approved);
    if (coQuyen) toast("Mạng yếu: em vẫn học được bài đã lưu trên máy. Có mạng lại, web tự cập nhật.", "err");
    else $$("[data-lock]").forEach(el => { el.hidden = false; el.innerHTML = `<h3>Chưa kết nối được máy chủ</h3><p class="muted">Mạng đang yếu. Có mạng lại, trang sẽ tự tải lại.</p><div class="ctas"><button class="btn primary" type="button" onclick="location.reload()">Tải lại ngay</button></div>`; });
    $("#login-status").textContent = "Mạng đang yếu nên chưa mở được đăng nhập. Có mạng lại, trang sẽ tự tải lại.";
    addEventListener("online", () => location.reload(), { once: true });
    return;
  }
  onAuthStateChanged(auth, onUser);
  $("#btn-switch").onclick = async () => {
    const prev = mail;
    vanTay.tat(); // đăng xuất thì bỏ khoá vân tay của người này trên máy
    fastData.clear();
    try { await (chuaBaiM ? chuaBaiM.donSach() : caches.delete("lvkv-anh-nho")); } catch (e) {}   // máy dùng chung: không để lại ảnh bài
    await signOut(auth);
    // Máy dùng chung: xoá bản nháp, phiếu chưa gửi, ghi chú bàn giao, giỏ hàng, ảnh đại diện của người vừa đăng xuất
    try { Object.keys(localStorage).filter(k => /^(nhap-|phieu-chua-gui-|vh-bg-nhap-|lvtt-gio|lvtt-avatar:|lvkv-dulieu-|lvkv-moc-thi)/.test(k)).forEach(k => localStorage.removeItem(k)); } catch (e) {}
    $("#pw-mail").value = prev; $("#pw-pass").value = ""; $("#pw-status").textContent = ""; showTab("in");
    toast("Đã đăng xuất.");
  };
}
startFirebase();

/* ---------- Đăng nhập bằng Gmail + mật khẩu (chạy được cả trong Zalo, Facebook, máy cũ) ---------- */
const pwMail = () => $("#pw-mail").value.trim().toLowerCase();
const okMail = m => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m);
function pwSay(t, err) { const st = $("#pw-status"); st.textContent = t; st.classList.toggle("err", !!err); }
function pwError(e) {
  const c = (e && e.code) || "";
  return ({
    "auth/invalid-credential": "Sai Gmail hoặc mật khẩu. Trước đây em vào bằng Google thì bấm “Vào bằng Google”. Quên thì bấm “Quên mật khẩu?”. Chưa có tài khoản thì bấm “Tạo tài khoản mới”.",
    "auth/wrong-password": "Sai mật khẩu. Bấm “Quên mật khẩu?” để đặt lại.",
    "auth/user-not-found": "Gmail này chưa có tài khoản. Bấm “Tạo tài khoản mới”.",
    "auth/email-already-in-use": "Gmail này đã có tài khoản rồi. Bấm “Đã có tài khoản? Đăng nhập”.",
    "auth/weak-password": "Mật khẩu quá ngắn. Dùng ít nhất 6 ký tự.",
    "auth/invalid-email": "Gmail viết chưa đúng. VD: tenem@gmail.com",
    "auth/too-many-requests": "Thử sai nhiều lần quá. Chờ vài phút rồi thử lại, hoặc bấm “Quên mật khẩu?”.",
    "auth/network-request-failed": "Mất kết nối mạng. Kiểm tra wifi/4G rồi thử lại.",
    "auth/operation-not-allowed": "Đăng nhập bằng mật khẩu chưa được bật. Anh chị vào Firebase → Authentication → Sign-in method → Email/Password → Enable → Save.",
    "auth/configuration-not-found": "Firebase Authentication chưa được bật. Anh chị vào Firebase → Authentication → Get started → bật Email/Password.",
    "auth/invalid-api-key": "Mã kết nối Firebase không đúng. Kiểm tra lại file config/firebase-config.js.",
    "auth/internal-error": "Lỗi tạm thời từ máy chủ. Thử lại sau ít phút.",
    "auth/popup-closed-by-user": "Em vừa đóng cửa sổ Google. Bấm lại để đăng nhập nhé.",
    "auth/cancelled-popup-request": "Em vừa đóng cửa sổ Google. Bấm lại để đăng nhập nhé.",
    "auth/popup-blocked": "Trình duyệt đang chặn cửa sổ Google. Cho phép cửa sổ bật lên rồi bấm lại, hoặc dùng Gmail và mật khẩu bên dưới.",
    "auth/unauthorized-domain": "Địa chỉ web này chưa được phép đăng nhập Google. Em dùng Gmail và mật khẩu bên dưới nhé."
  })[c] || `Chưa làm được (mã lỗi: ${c || "không rõ"}). Thử lại sau ít phút.`;
}
function pwCheck(needPass) {
  const m = pwMail(), p = $("#pw-pass").value;
  if (!okMail(m)) { pwSay("Gõ Gmail của em trước. VD: tenem@gmail.com", true); $("#pw-mail").focus(); return null; }
  if (needPass && p.length < 6) { pwSay("Mật khẩu cần ít nhất 6 ký tự.", true); $("#pw-pass").focus(); return null; }
  return { m, p };
}
function verifySay(t, err) { const st = $("#verify-status"); st.textContent = t; st.classList.toggle("err", !!err); }
async function pwBusy(btn, label, job, say = pwSay) {
  const old = btn.textContent; btn.disabled = true; btn.textContent = label;
  // Bấm sớm khi máy chủ chưa kết nối xong: chờ rồi tự làm tiếp, không bắt bấm lại.
  try { await authReady; await job(); } catch (e) { say(pwError(e), true); } finally { btn.disabled = false; btn.textContent = old; }
}
async function sendVerify(u) {
  const back = { url: location.origin + location.pathname + "#tai-khoan" };
  try { await sendEmailVerification(u, back); } catch (e) { await sendEmailVerification(u); }
}
// Thư đặt lại mật khẩu. Trang đặt xong có nút quay về web; máy chủ chưa cho địa chỉ này thì gửi thư không kèm nút.
async function guiThuMK(m) {
  try { await sendPasswordResetEmail(auth, m, { url: location.origin + location.pathname + "#tai-khoan" }); }
  catch (e) { if (!/continue-uri/.test(e?.code || "")) throw e; await sendPasswordResetEmail(auth, m); }
}
$("#pw-show").onclick = () => {
  const i = $("#pw-pass"), show = i.type === "password";
  i.type = show ? "text" : "password"; matNut($("#pw-show"), show);
};
$("#f-pw").addEventListener("submit", ev => {
  ev.preventDefault(); const v = pwCheck(true); if (!v) return;
  pwSay("");
  pwBusy($("#pw-in"), "Đang đăng nhập…", async () => { await signInWithEmailAndPassword(auth, v.m, v.p); store.set(LAST_MAIL, v.m); store.set(LAST_CACH, "mk"); });
});
// Đăng nhập Google một chạm. Google chặn khi web mở bên trong Zalo, Facebook…, và app đã cài trên iPhone không nhận được kết quả: ẩn nút ở đó, dùng Gmail + mật khẩu.
function chanGoogle(ua = navigator.userAgent) { return /FBAN|FBAV|FB_IAB|Instagram|Zalo|Messenger|Line\/|MicroMessenger|musical_ly|TikTok|; wv\)/i.test(ua) || navigator.standalone === true; }   // khai báo kiểu function: trang Tài khoản gọi trước khi chạy tới dòng này
$("#gg-khu").hidden = chanGoogle();
// Web nhận ra em theo Gmail, nên cùng một Gmail thì vào bằng Google hay mật khẩu đều ra đúng một tài khoản.
const LAST_CACH = "lvkv-cach-vao";   // máy này lần trước vào bằng cách nào: "gg" hoặc "mk"
const ggMoi = m => { const gg = new GoogleAuthProvider(); gg.setCustomParameters(m ? { login_hint: m } : { prompt: "select_account" }); return gg; };
const ggSay = (t, loi) => { const st = $("#gg-status"); st.textContent = t; st.classList.toggle("err", !!loi); };
function vaoGoogle(m = "") {
  ggSay(""); const cu = store.get(LAST_MAIL, "");
  return pwBusy($("#gg-vao").querySelector("span"), "Đang mở Google…", async () => {
    $("#gg-vao").disabled = true;
    try { const kq = await signInWithPopup(auth, ggMoi(m)), moi = (kq.user.email || "").toLowerCase(); store.set(LAST_MAIL, moi); store.set(LAST_CACH, "gg");
      if (cu && moi && cu !== moi) toast(`Em vừa vào bằng ${moi}. Lần trước máy này dùng ${cu}. Chọn nhầm thì bấm Đăng xuất rồi vào lại.`); }
    finally { $("#gg-vao").disabled = false; }
  }, ggSay);
}
$("#gg-vao").onclick = () => vaoGoogle(!$("#f-quen").hidden && okMail($("#qk-mail").value.trim()) ? $("#qk-mail").value.trim().toLowerCase() : "");
{ const c = store.get(LAST_CACH, ""); if (c) (c === "gg" ? $("#gg-vao") : $("#pw-in")).classList.add("lan-truoc"); }
// Hai mục rõ ràng: "Lần đầu: Tạo tài khoản" và "Đã có tài khoản: Đăng nhập".
const LAST_MAIL = "lvkv-gmail";
function showTab(which) {
  const isNew = which === "new", quen = which === "quen";
  $("#tab-new").setAttribute("aria-selected", isNew); $("#tab-in").setAttribute("aria-selected", !isNew);
  $("#f-new").hidden = !isNew; $("#f-pw").hidden = isNew || quen; $("#f-quen").hidden = !quen;
  $("#pw-chao-h").textContent = isNew ? "Tạo tài khoản mới" : quen ? "Quên mật khẩu" : "Chào mừng trở lại!";
  $("#pw-chao-p").textContent = quen ? "Web gửi thư vào Gmail để em tự đặt mật khẩu mới." : "";
  renderAccountIntro();
}
const matNut = (b, hien) => { b.setAttribute("aria-pressed", hien); b.setAttribute("aria-label", hien ? "Ẩn mật khẩu" : "Hiện mật khẩu"); };
$$(".pw-doi").forEach(b => b.onclick = () => { $("#tab-" + b.dataset.tab).click(); $("#pw-box").scrollIntoView({ block: "start", behavior: "smooth" }); });
$("#tab-new").onclick = () => showTab("new");
$("#dn-chi").onclick = () => troLyPromise.then(() => window.__troLy ? window.__troLy.mo("hoi") : toast("Bé Chì chưa tải xong. Kiểm tra mạng rồi thử lại.", "err"));
$("#tab-in").onclick = () => { showTab("in"); if (!$("#pw-mail").value && $("#nw-mail").value) $("#pw-mail").value = $("#nw-mail").value.trim(); };
// Máy này từng đăng nhập: mở sẵn mục Đăng nhập và điền sẵn Gmail.
const lastMail = store.get(LAST_MAIL, "");
if (lastMail) { $("#pw-mail").value = lastMail; showTab("in"); } else showTab("new");

let setpassMail = ""; dienTenMoi();
function nwSay(t, err) { const st = $("#nw-status"); st.textContent = t; st.classList.toggle("err", !!err); }
$("#nw-show").onclick = () => {
  const show = $("#nw-pass").type === "password";
  ["#nw-pass", "#nw-pass2"].forEach(id => $(id).type = show ? "text" : "password");
  matNut($("#nw-show"), show);
};
$("#f-new").addEventListener("submit", ev => {
  ev.preventDefault();
  const ten = $("#nw-ten").value.trim(), m = $("#nw-mail").value.trim().toLowerCase(), p1 = $("#nw-pass").value, p2 = $("#nw-pass2").value;
  $("#nw-setpass").hidden = true;
  if (!ten) { nwSay("Gõ họ và tên trước nhé.", true); $("#nw-ten").focus(); return; }
  if (!okMail(m)) { nwSay("Gmail viết chưa đúng. VD: tenem@gmail.com", true); $("#nw-mail").focus(); return; }
  if (p1.length < 6) { nwSay("Mật khẩu cần ít nhất 6 ký tự.", true); $("#nw-pass").focus(); return; }
  if (p1 !== p2) { nwSay("Hai lần mật khẩu chưa giống nhau. Gõ lại ô Nhập lại mật khẩu.", true); $("#nw-pass2").focus(); return; }
  nwSay("");
  pwBusy($("#nw-btn"), "Đang tạo tài khoản…", async () => {
    try {
      const c = await createUserWithEmailAndPassword(auth, m, p1);
      store.set(LAST_MAIL, m);
      store.set("nhap-tk-" + m, { ...donThu(), "rg-ten": ten });
      try { await updateProfile(c.user, { displayName: ten }); $("#who-name").textContent = ten; } catch (e) {}
      await sendVerify(c.user);
      $("#nw-pass").value = ""; $("#nw-pass2").value = "";
      toast("Đã tạo tài khoản! Mở Gmail để xác nhận nhé.");
    } catch (e) {
      if (e && e.code === "auth/email-already-in-use") {
        nwSay(`Gmail này đã có tài khoản rồi, không cần tạo lại. ${chanGoogle() ? "" : "Bấm “Vào bằng Google” ở trên là vào được luôn. "}Muốn dùng mật khẩu mà chưa có hoặc đã quên thì bấm nút bên dưới.`, true);
        setpassMail = m; $("#nw-setpass").hidden = false; $("#pw-mail").value = m;
      } else nwSay(pwError(e), true);
    }
  }, nwSay);
});
/* ---- Quên mật khẩu ---- */
const qkSay = (t, loi) => { const st = $("#qk-status"); st.textContent = t; st.classList.toggle("err", !!loi); };
let qkMail = "", qkDem = 0;
function qkNhap() { clearInterval(qkDem); qkSay(""); $("#qk-nhap").hidden = false; $("#qk-xong").hidden = true; }
function moQuenMK(m = "") {
  showTab("quen"); qkNhap(); $("#qk-gg").hidden = $("#gg-khu").hidden;
  $("#qk-mail").value = [m, pwMail(), $("#nw-mail").value.trim().toLowerCase(), store.get(LAST_MAIL, "")].find(okMail) || "";
}
function qkGui(m, nut) {
  if (!okMail(m)) { qkSay("Gõ Gmail của em trước. VD: tenem@gmail.com", true); $("#qk-mail").focus(); return; }
  qkSay("");
  return pwBusy(nut, "Đang gửi…", async () => {
    await guiThuMK(m);
    qkMail = m; $("#pw-mail").value = m; $("#qk-toi").textContent = m; $("#qk-nhap").hidden = true; $("#qk-xong").hidden = false; qkSay("Đã gửi thư ✓");
  }, qkSay).then(() => {   // chờ 60 giây mới cho gửi lại, gửi dồn dập máy chủ sẽ khoá
    if (qkMail !== m || $("#qk-xong").hidden) return;
    const b = $("#qk-lai"), het = Date.now() + 6e4; clearInterval(qkDem);
    const dem = () => { const g = Math.ceil((het - Date.now()) / 1000); b.disabled = g > 0; b.textContent = g > 0 ? `Gửi lại sau ${g} giây` : "Gửi lại thư"; if (g <= 0) clearInterval(qkDem); };
    dem(); qkDem = setInterval(dem, 1000);
  });
}
$("#f-quen").addEventListener("submit", ev => { ev.preventDefault(); qkGui($("#qk-mail").value.trim().toLowerCase(), $("#qk-gui")); });
$("#qk-lai").onclick = () => qkGui(qkMail, $("#qk-lai"));
$("#qk-doi").onclick = () => { qkNhap(); $("#qk-mail").focus(); };
$("#qk-zalo").href = ZALO_LINK;
$("#pw-forgot").onclick = () => moQuenMK();
$$(".pw-quen").forEach(b => b.onclick = () => { moQuenMK(); $("#pw-box").scrollIntoView({ block: "start", behavior: "smooth" }); });
// Gmail đã có tài khoản mà em chưa từng đặt mật khẩu (trước đây vào bằng Google): cùng một thư
$("#nw-setpass").onclick = () => { moQuenMK(setpassMail); qkGui($("#qk-mail").value, $("#qk-gui")); };
window.moQuenMK = moQuenMK; if (window.__quenMK) moQuenMK();
// Chờ xác nhận Gmail: tự kiểm tra mỗi vài giây và ngay khi em quay lại từ ứng dụng Gmail.
let verifyTimer = null, verifyTu = 0;
async function checkVerified(manual) {
  const u = auth && auth.currentUser; if (!u || !needVerify) return;
  const st = $("#verify-status");
  try { await u.reload(); } catch (e) { if (manual) { st.textContent = "Mạng yếu, thử lại nhé."; st.classList.add("err"); } return; }
  if (auth.currentUser && auth.currentUser.emailVerified) {
    clearTimeout(verifyTimer);
    try { await auth.currentUser.getIdToken(true); } catch (e) {}
    st.textContent = ""; toast("Đã xác nhận Gmail! Làm tiếp bước 2 nhé.");
    onUser(auth.currentUser);
  } else if (manual) {
    st.textContent = "Chưa thấy xác nhận. Em mở thư trong Gmail và bấm vào link nhé (xem cả mục Thư rác)."; st.classList.add("err");
  }
}
// Nhịp thưa dần: 5 giây trong phút đầu, rồi 30 giây, dừng hẳn sau 10 phút.
// Quay lại tab là kiểm tra ngay và chạy lại, nên không bỏ sót mà cũng không gọi máy chủ cả buổi.
function watchVerify() {
  clearTimeout(verifyTimer); verifyTu = Date.now();
  const nhip = () => {
    if (!needVerify) { clearTimeout(verifyTimer); return; }
    const troi = Date.now() - verifyTu;
    if (troi > 6e5) return;
    if (document.visibilityState === "visible") checkVerified(false);
    verifyTimer = setTimeout(nhip, troi < 6e4 ? 5000 : 30000);
  };
  verifyTimer = setTimeout(nhip, 5000);
}
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && needVerify) { checkVerified(false); watchVerify(); }
});
$("#btn-verified").onclick = () => pwBusy($("#btn-verified"), "Đang kiểm tra…", () => checkVerified(true), verifySay);
$("#btn-resend").onclick = () => pwBusy($("#btn-resend"), "Đang gửi…", async () => {
  await sendVerify(auth.currentUser);
  verifySay("Đã gửi lại. Xem thư mới nhất trong Gmail (cả mục Thư rác).");
}, verifySay);

/* ---------- Biểu mẫu ---------- */
// Chờ máy chủ xác nhận: "ok" | "cho" (quá thời gian, mạng chậm — lệnh vẫn đang gửi) | ném lỗi nếu bị từ chối
// Chức vụ của anh chị trong lớp: quản lý chọn lúc duyệt / trao quyền (quyền trên web như nhau)
const CHUC_VU = ["Trợ giảng", "Trợ giảng chính", "Giáo viên", "Giáo viên chính"];
// Môn anh chị phụ trách: dùng để gợi ý người dạy khi xếp lịch phân công
const MON_GV = ["Hình hoạ", "Màu", "Hình hoạ + Màu", "Mỹ thuật 2", "Tất cả"];
const chonMonGV = (cls, cur, extra = "") => `<select class="${cls}" ${extra} aria-label="Môn phụ trách"><option value="">— Chưa chọn —</option>${MON_GV.map(m => `<option${m === cur ? " selected" : ""}>${m}</option>`).join("")}</select>`;
const chonChucVu = (cls, cur, extra = "") => `<select class="${cls}" ${extra} aria-label="Chức vụ">${CHUC_VU.map(c => `<option${c === (cur || "Trợ giảng") ? " selected" : ""}>${c}</option>`).join("")}</select>`;
// Form chỉ gửi một lần: đang gửi thì bỏ qua lần bấm thứ hai (chống thông báo / việc / đơn bị trùng)
function motLan(form, fn) {
  form.addEventListener("submit", async e => {
    e.preventDefault(); if (form.dataset.dang) return;
    const nut = form.querySelector("[type=submit]"); form.dataset.dang = 1; if (nut) nut.disabled = true;
    try { await fn(e); } finally { delete form.dataset.dang; if (nut) nut.disabled = false; }
  });
}
const choXacNhan = (p, ms = 12000) => Promise.race([Promise.resolve(p).then(() => "ok"), new Promise(r => setTimeout(() => r("cho"), ms))]);
const CHO_MANG = "Mạng chậm: máy chủ chưa xác nhận. Đừng đóng trang, web tự gửi tiếp khi có mạng.";
function submitTo(form, statusEl, busy, okMsg, write, keep) {
  const key = "nhap-" + form.id;
  keepDraft(form, () => key);
  fillForm(form, store.get(key, null));
  form.addEventListener("submit", async ev => {
    ev.preventDefault();
    if (form.dataset.dang) return; // đang gửi: bỏ qua lần bấm thứ hai
    if (!db || !user) { toast("Đang kết nối máy chủ, chờ 1 giây rồi bấm lại.", "err"); return; }
    statusEl.classList.remove("err");
    const vals = formValues(form), nut = form.querySelector("[type=submit]");
    const xong = () => { if (!keep) form.reset(); dropDraft(key); statusEl.classList.remove("err"); statusEl.textContent = okMsg; toast(okMsg); };
    const loi = () => { fillForm(form, vals); store.set(key, vals); statusEl.textContent = "Chưa lưu được, chữ em gõ vẫn còn. Kiểm tra mạng rồi bấm lại."; statusEl.classList.add("err"); };
    const mo = () => { delete form.dataset.dang; if (nut) nut.disabled = false; };
    form.dataset.dang = 1; if (nut) nut.disabled = true; statusEl.textContent = busy || "Đang lưu…";
    let p;
    try { p = timed("Lưu biểu mẫu", write()); } catch (e) { p = Promise.reject(e); }
    try {
      if (await choXacNhan(p) === "ok") { mo(); xong(); return; }
      statusEl.textContent = CHO_MANG; statusEl.classList.add("err");
      Promise.resolve(p).then(xong, loi).finally(mo);
    } catch (e) { mo(); loi(); }
  });
}
// Luật Firebase bản cũ chưa có trường noiQuy sẽ từ chối phiếu: gửi lại, ghi dấu đồng ý vào cuối lời nhắn để không mất phiếu nào.
const NQ_DAU = /\s*\[Đồng ý nội quy ([\d-]+)\]/;
const nqCua = r => r.noiQuy || (NQ_DAU.exec(r.ghiChu || "") || [])[1] || "";
const boDauNQ = r => ({ ...r, noiQuy: nqCua(r), ghiChu: String(r.ghiChu || "").replace(NQ_DAU, "") });
async function guiPhieu(m, data, opt) {
  const ref = doc(db, "yeucau", m), ghi = d => opt ? setDoc(ref, d, opt) : setDoc(ref, d);
  try { await ghi(data); } catch (e) {
    if (!data.noiQuy || !e || e.code !== "permission-denied") throw e;
    const { noiQuy, ...cu } = data, dau = ` [Đồng ý nội quy ${noiQuy}]`;
    await ghi({ ...cu, ghiChu: String(cu.ghiChu || "").slice(0, 300 - dau.length) + dau });
  }
}
/* Nội quy lớp (data/noi-dung.js): "Buổi học đầu tiên", phiếu tạo tài khoản, thẻ chờ duyệt */
function veNoiQuy() {
  $$("[data-noi-quy]").forEach(o => { const onl = o.dataset.noiQuy === "cs" && $("#rg-cs").value === "Online";
    o.innerHTML = NOI_QUY.filter(n => !(onl && n.taiLop)).map(n => `<h4>${esc(n.nhom)}</h4><ul class="mv-ds">${n.y.map(t => `<li>${esc(t)}</li>`).join("")}</ul>`).join(""); });
}
veNoiQuy(); $("#rg-cs").addEventListener("change", veNoiQuy);
// Phiếu gửi từ trước khi có nội quy: học viên bấm đồng ý ngay ở thẻ chờ duyệt, không phải điền lại
$("#btn-nq").onclick = async () => {
  const nut = $("#btn-nq"), cu = pendingReq, m = mail; if (nut.disabled || !db || !cu) return; nut.disabled = true;
  try { await timed("Đồng ý nội quy", guiPhieu(m, { ghiChu: cu.ghiChu || "", noiQuy: NOI_QUY_BAN }, { merge: true })); if (mail !== m) return;
    const moi = { ...cu, noiQuy: NOI_QUY_BAN }; renderAccount(moi); saveSession(moi); toast("Đã ghi nhận ✓ Em chờ anh chị duyệt nhé."); }
  catch (e) { toast("Chưa gửi được. Kiểm tra mạng rồi bấm lại.", "err"); } finally { nut.disabled = false; }
};
/* Đăng ký tài khoản: lưu vào Firebase + gửi email báo cho anh chị */
const cleanPhone = x => String(x || "").replace(/[\s.\-()]/g, "");
const okPhone = x => /^(0|\+84)\d{9,10}$/.test(cleanPhone(x));
let regSent = "";
$("#f-reg").addEventListener("submit", async ev => {
  ev.preventDefault();
  if (!db || !user) { toast("Đang kết nối máy chủ, chờ 1 giây rồi bấm gửi lại.", "err"); return; }
  const st = $("#rg-status"); const v = id => $(id).value.trim();
  const gv = v("#rg-vt") === "giaovien";
  st.classList.remove("err");
  const bad = (msg, id) => { st.textContent = msg; st.classList.add("err"); if (id) $(id).focus(); };
  if (!v("#rg-ten")) return bad("Em chưa điền họ và tên.", "#rg-ten");
  if (!gv && !ngaySinhHopLe(v("#rg-nam"))) return bad("Em điền đầy đủ ngày tháng năm sinh hợp lệ, không nằm trong tương lai nhé.", "#rg-nam");
  if (gv && !okPhone(v("#rg-sdtgv"))) return bad("Số điện thoại chưa đúng. Viết 10 số, bắt đầu bằng số 0.", "#rg-sdtgv");
  if (!gv && !okPhone(v("#rg-sdtph"))) return bad("Số điện thoại bố mẹ chưa đúng. Viết 10 số, bắt đầu bằng số 0.", "#rg-sdtph");
  if (!gv && v("#rg-sdt") && !okPhone(v("#rg-sdt"))) { $("#f-reg details").open = true; return bad("Số điện thoại của em chưa đúng. Viết 10 số, hoặc để trống.", "#rg-sdt"); }
  if (!gv && !$("#rg-nq").checked) return bad("Em đọc nội quy lớp rồi tích ô đồng ý nhé.", "#rg-nq");
  const data = gv
    ? { vaiTro: "giaovien", gmail: mail, ten: v("#rg-ten"), sdt: cleanPhone(v("#rg-sdtgv")), coso: v("#rg-cs"), ghiChu: v("#rg-gc"), guiLuc: Date.now() }
    : {
      vaiTro: "hocvien", gmail: mail, ten: v("#rg-ten"), ngaySinh: v("#rg-nam"), namSinh: Number(v("#rg-nam").slice(0, 4)),
      sdt: cleanPhone(v("#rg-sdt")), sdtPh: cleanPhone(v("#rg-sdtph")),
      truong: v("#rg-truong"), lopHoc: v("#rg-lophoc"), khuVuc: v("#rg-kv"), coso: v("#rg-cs"),
      chuongTrinh: v("#rg-ct"), khoi: v("#rg-khoi"), truongThi: v("#rg-truongthi"), namThi: v("#rg-namthi"), mucTieu: v("#rg-mt"), ghiChu: v("#rg-gc"),
      noiQuy: NOI_QUY_BAN, guiLuc: Date.now()
    };
  const nut = $("#rg-btn"); if (nut.disabled) return; // đang gửi: bỏ qua lần bấm thứ hai
  const forMail = mail;
  store.set(UNSENT + forMail, data); // đóng trang giữa chừng thì lần sau mở lại web tự gửi lại
  st.textContent = "Đang gửi cho anh chị…"; nut.disabled = true;
  const t = performance.now();
  const gui = guiPhieu(mail, data);
  const daNhan = () => { if (mail !== forMail) return; editingReq = false; renderAccount(data); saveSession(data); };
  choXacNhan(gui).then(kq => { if (kq === "cho" && mail === forMail) { st.textContent = CHO_MANG; st.classList.add("err"); } }, () => {});
  gui.finally(() => { nut.disabled = false; }).catch(() => {});
  gui.then(() => {
    mark("✓ Gửi đăng ký", t); st.textContent = ""; st.classList.remove("err"); daNhan();
    dropDraft("nhap-tk-" + forMail); dropDraft(DON_THU); store.set(UNSENT + forMail, null);
    toast("Đã gửi cho anh chị. Anh chị duyệt xong, trang tự mở khoá.");
    // Bấm gửi nhiều lần (hoặc sửa mà không đổi gì) thì không gửi email trùng cho anh chị.
    const sig = JSON.stringify({ ...data, guiLuc: 0 });
    if (sig !== regSent) { regSent = sig; guiEmailThongBao(data); }
  }, e => {
    mark("✗ LỖI Gửi đăng ký: " + (e && e.code), t);
    if (mail !== forMail) return;
    editingReq = true; renderAccount(false);
    store.set(UNSENT + forMail, data); store.set("nhap-tk-" + forMail, formValues($("#f-reg")));
    const code = (e && e.code) || "loi";
    st.classList.add("err");
    if (code === "permission-denied" || code === "failed-precondition" || code === "not-found") {
      st.textContent = "Máy chủ của lớp đang chưa nhận phiếu (lỗi cài đặt phía anh chị, không phải lỗi của em). Anh chị đã được báo qua email. Lần sau em mở lại trang này, phiếu sẽ tự gửi lại.";
      guiEmailThongBao(data, "PHIẾU CHƯA LƯU ĐƯỢC LÊN WEB (mã lỗi: " + code + "). Anh chị mở trang Duyệt học viên để xem cách sửa.");
    } else {
      st.textContent = "Mạng yếu nên chưa gửi được. Kiểm tra wifi/4G rồi bấm Gửi lại (chữ em đã điền vẫn còn).";
    }
  });
});
const UNSENT = "phieu-chua-gui-";

// Đổi vai trò trên biểu mẫu: giáo viên không cần điền thông tin học tập.
function applyRoleFields() {
  const gv = $("#rg-vt").value === "giaovien";
  $$("#f-reg .chi-hv").forEach(el => {
    el.hidden = gv;
    el.querySelectorAll("input, select").forEach(i => { if (i.dataset.req === "1") i.required = !gv; });
  });
  $$("#f-reg .chi-gv").forEach(el => {
    el.hidden = !gv;
    el.querySelectorAll("input, select").forEach(i => i.required = gv);
  });
  $("#f-reg .chi-hv-text").textContent = gv
    ? "Tôi đồng ý gửi thông tin này cho quản lý lớp để duyệt tài khoản giáo viên."
    : "Bố mẹ em đã đồng ý cho em gửi thông tin này. Chỉ anh chị của lớp xem được.";
}
$$("#f-reg .chi-hv [required], #f-reg .chi-hv[required]").forEach(i => i.dataset.req = "1");
$$("#f-reg label.chi-hv > input[required], #f-reg label.chi-hv > select[required]").forEach(i => i.dataset.req = "1");
$("#rg-vt").onchange = applyRoleFields;
keepDraft($("#f-reg"), () => mail ? "nhap-tk-" + mail : null);
applyRoleFields();
$("#rg-nam").max = ngayVietNam();

// Sửa thông tin đã gửi: điền lại form từ yêu cầu cũ.
$("#btn-edit").onclick = () => {
  const r = pendingReq || {}; editingReq = true;
  const set = (id, val) => { if (val !== undefined && val !== null) $(id).value = val; };
  set("#rg-vt", r.vaiTro || "hocvien"); applyRoleFields();
  set("#rg-ten", r.ten); set("#rg-nam", r.ngaySinh || ""); set("#rg-truongthi", r.truongThi || ""); set("#rg-sdtph", r.sdtPh); set("#rg-cs", r.coso); set("#rg-ct", r.chuongTrinh);
  set("#rg-sdt", r.vaiTro === "giaovien" ? "" : r.sdt); set("#rg-sdtgv", r.vaiTro === "giaovien" ? r.sdt : "");
  set("#rg-truong", r.truong); set("#rg-lophoc", r.lopHoc); set("#rg-kv", r.khuVuc); set("#rg-khoi", r.khoi);
  set("#rg-namthi", r.namThi); set("#rg-mt", r.mucTieu); set("#rg-gc", boDauNQ(r).ghiChu); $("#rg-nq").checked = !!nqCua(r); veNoiQuy();
  renderAccount(pendingReq);
};
$("#btn-check").onclick = async () => {
  const b = $("#btn-check");
  if (!auth || !auth.currentUser) { location.reload(); return; }
  b.disabled = true; b.textContent = "Đang kiểm tra…";
  try { await onUser(auth.currentUser); } finally { b.disabled = false; b.textContent = "Kiểm tra lại"; }
  if (!approved && !isTeacher) toast("Anh chị chưa duyệt. Khi anh chị duyệt, trang này tự mở khoá, em không cần bấm lại.");
};

function guiEmailThongBao(d, canhBao) {
  if (!EMAIL_NHAN_THONG_BAO) return;
  const link = location.origin + location.pathname + "#duyet";
  fetch("https://formsubmit.co/ajax/" + EMAIL_NHAN_THONG_BAO, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Accept": "application/json" },
    body: JSON.stringify({
      _subject: `${canhBao && canhBao.startsWith("PHIẾU CHƯA") ? "[CHƯA LƯU ĐƯỢC] " : ""}Yêu cầu duyệt ${d.vaiTro === "giaovien" ? "GIÁO VIÊN" : "học viên"}: ${d.ten}${d.chuongTrinh ? " (" + d.chuongTrinh + ")" : ""}`,
      _template: "table", _captcha: "false",
      "Vai trò": d.vaiTro === "giaovien" ? "Giáo viên" : "Học viên",
      "Họ tên": d.ten, "Ngày sinh": d.ngaySinh ? hienNgaySinh(d.ngaySinh) : d.namSinh || "", "Trường thi dự kiến": d.truongThi || "", "Gmail": d.gmail,
      "Số điện thoại": d.sdt, "SĐT phụ huynh": d.sdtPh || "",
      "Trường": d.truong || "", "Lớp": d.lopHoc || "", "Khu vực": d.khuVuc || "",
      "Cơ sở": d.coso, "Chương trình": d.chuongTrinh || "",
      "Khối dự thi": d.khoi || "", "Năm dự thi": d.namThi || "", "Trường/ngành muốn vào": d.mucTieu || "",
      "Ghi chú": d.ghiChu || "", "Duyệt tại": link, ...(canhBao ? { "⚠ Lưu ý": canhBao } : {})
    })
  }).catch(() => {});
}
submitTo($("#f-kho"), $("#kho-status"), "Đang thêm…", "Đã thêm link.", () => {
  const link = driveURL($("#kho-link").value); if (!link) throw new Error("Link phải là thư mục hoặc tệp trên drive.google.com.");
  return addDoc(collection(db, "giaotrinh"), { phan: "kho", khoa: "Kho ảnh mẫu", loai: "link", ten: $("#kho-ten").value.trim(), moTa: $("#kho-mota").value.trim(), link, thutu: khoMau.reduce((m, k) => Math.max(m, Number(k.thutu) || 0), 0) + 1 });
});
submitTo($("#f-gt"), $("#gt-status"), "Đang thêm…", "Đã thêm vào giáo trình.", () => addDoc(collection(db, "giaotrinh"), {
  khoa: $("#gt-khoa").value.trim(), ten: $("#gt-ten").value.trim(), loai: $("#gt-loai").value,
  buoc: $("#gt-buoc").value.split("\n").map(s => s.trim()).filter(Boolean), ghichu: $("#gt-ghichu").value.trim(),
  thutu: lessons.reduce((m, l) => Math.max(m, Number(l.thutu) || 0), 0) + 1
}));
submitTo($("#f-hv"), $("#hv-status"), "Đang duyệt…", "Đã duyệt. Người này đăng nhập Gmail đó là vào được.", () => {
  const g = $("#hv-mail").value.trim().toLowerCase();
  if ($("#hv-vt").value === "giaovien")
    return setDoc(doc(db, "giaovien", g), { ten: $("#hv-ten").value.trim(), gmail: g, sdt: "", coso: $("#hv-cs").value, ghiChu: "", duyetLuc: Date.now() });
  return setDoc(doc(db, "hocvien", g), { ten: $("#hv-ten").value.trim(), gmail: g, lop: $("#hv-lop").value.trim(), chuongTrinh: $("#hv-lop").value.trim(), coso: $("#hv-cs").value, sdt: "", duyetLuc: Date.now() });
});

/* ---------- Quản lý: thanh tìm kiếm đầu phần Duyệt tài khoản (lọc yêu cầu, đổi tên, học viên, giáo viên) ---------- */
function locQL() {
  const o = $("#ql-tim"); if (!o) return;
  const q = timTen(o.value); let hien = 0, tong = 0;
  if (q && !rosterHet && roster.length > 20) { rosterHet = true; renderRoster(); }   // tìm thì phải tìm trong cả danh sách
  $$("#requests .req-item, #doiten-list > *, #roster tbody tr, #teachers tbody tr").forEach(el => {
    if (el.querySelector("td[colspan]") || el.matches(".muted, p")) return; // dòng "chưa có…"
    tong++; const co = !q || timTen(el.textContent).includes(q); el.hidden = !co; if (co) hien++;
  });
  $("#ql-tim-kq").textContent = q ? (hien ? `Thấy ${hien} kết quả cho “${o.value.trim()}”.` : `Không thấy ai khớp “${o.value.trim()}”. Thử gõ Gmail hoặc số điện thoại.`) : "";
}
/* ---------- Trao quyền giáo viên: tìm người trước, chọn chức vụ rồi mới trao ---------- */
function veTimGV() {
  const box = $("#gv-kq"), o = $("#ql-tim"), khung = $("#gv-kq-o"); if (!box || !o) return;
  const raw = o.value.trim().toLowerCase(), q = timTen(raw);
  if (khung) khung.hidden = q.length < 2; // dùng chung thanh tìm kiếm đầu phần Duyệt tài khoản
  if (q.length < 2) { box.innerHTML = ""; return; }
  const nguon = [...roster.map(r => ({ id: r.id, ten: r.ten || "", gmail: r.gmail || r.id, sdt: r.sdt || "", coso: r.coso || "", nhan: "Học viên" })),
    ...requests.map(r => ({ id: r.id, ten: r.ten || "", gmail: r.gmail || r.id, sdt: r.sdt || "", coso: r.coso || "", nhan: "Đang chờ duyệt", yc: true }))]
    .filter((x, i, a) => a.findIndex(y => y.id === x.id) === i);
  const kq = nguon.filter(x => timTen(`${x.ten} ${x.gmail} ${x.sdt}`).includes(q)).slice(0, 8);
  const laMail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw) && !nguon.some(x => x.id === raw);
  const gv = id => teachers.find(t => t.id === id);
  box.innerHTML = kq.map(x => `<div class="gv-kq-r"><span><b>${esc(x.ten || x.gmail)}</b><small>${esc(x.gmail)} · ${esc(x.nhan)}${x.coso ? " · " + esc(x.coso) : ""}</small></span>
      ${gv(x.id) ? `<span class="chip ok">Đã là ${esc(gv(x.id).chucVu || "giáo viên")}</span>` : `${chonChucVu("gv-cvr", "", `data-cvr="${esc(x.id)}" aria-label="Chức vụ cho ${esc(x.ten)}"`)}<button class="btn small primary" type="button" data-trao="${esc(x.id)}">Trao quyền</button>`}</div>`).join("")
    + (laMail ? `<div class="gv-kq-r gv-moi"><span><b>${esc(raw)}</b><small>Chưa có trong danh sách: điền tên để trao quyền trực tiếp</small></span>
      <input id="gv-ten-moi" maxlength="80" placeholder="Họ tên" aria-label="Họ tên"><select id="gv-cs-moi" aria-label="Cơ sở"><option>Bình Phú</option><option>Kim Quan</option><option>Online</option></select>
      ${chonChucVu("gv-cvr", "", `data-cvr="${esc(raw)}"`)}<button class="btn small primary" type="button" data-trao="${esc(raw)}" data-moi="1">Trao quyền</button></div>` : "")
    || `<p class="muted">Không thấy ai khớp “${esc(o.value.trim())}”. Gõ đủ Gmail để trao quyền trực tiếp.</p>`;
  box.querySelectorAll("[data-trao]").forEach(b => b.onclick = async () => {
    if (b.disabled) return;
    const id = b.dataset.trao, x = nguon.find(y => y.id === id) || {}, cv = (box.querySelector(`[data-cvr="${CSS.escape(id)}"]`) || {}).value || "Trợ giảng";
    const ten = b.dataset.moi ? $("#gv-ten-moi").value.trim() : x.ten;
    if (b.dataset.moi && !ten) { toast("Điền họ tên trước khi trao quyền.", "err"); $("#gv-ten-moi").focus(); return; }
    const batch = writeBatch(db);
    batch.set(doc(db, "giaovien", id), { ten, gmail: x.gmail || id, sdt: x.sdt || "", coso: b.dataset.moi ? $("#gv-cs-moi").value : (x.coso || ""), chucVu: cv,
      ghiChu: x.nhan === "Học viên" ? "Trao từ học viên" : "", duyetLuc: Date.now() }, { merge: true });
    if (x.yc) batch.delete(doc(db, "yeucau", id)); // đang chờ duyệt: trao quyền xong thì bỏ phiếu khỏi hàng chờ
    const nhan = b.textContent; b.disabled = true; b.textContent = "Đang trao…";
    const p = timed("Trao quyền giáo viên", batch.commit()), ok = `Đã trao quyền ${cv} cho ${ten || id}.`;
    try {
      if (await choXacNhan(p) === "ok") { toast(ok); veTimGV(); return; }
      toast(CHO_MANG, "err"); p.then(() => { toast(ok); veTimGV(); }, () => { b.disabled = false; b.textContent = nhan; toast("Chưa trao được quyền. Kiểm tra mạng rồi thử lại.", "err"); });
    } catch (e) { b.disabled = false; b.textContent = nhan; toast("Chưa trao được quyền. Kiểm tra mạng rồi thử lại.", "err"); }
  });
}
{ const theo = new MutationObserver(() => { locQL(); veTimGV(); });
  ["#requests", "#doiten-list", "#roster", "#teachers"].forEach(sel => { const e = $(sel); if (e) theo.observe(e, { childList: true }); });
  if ($("#ql-tim")) $("#ql-tim").oninput = () => { locQL(); veTimGV(); }; }

/* ---------- Nạp giáo trình có sẵn ---------- */
$("#nd-buoi").onchange = e => { const f = e.target.files[0]; e.target.value = ""; if (f) napNoiDungBuoi(f); };
$("#btn-seed").onclick = async () => {
  const st = $("#seed-status"); st.textContent = "Đang nạp…";
  // Chỉ tải giáo trình mẫu khi anh chị bấm nạp (đỡ nặng trang cho mọi người khác)
  const { GIAO_TRINH_MAU } = await import("../../data/giao-trinh-mau.js?v=20261010bf");
  const batch = writeBatch(db);
  GIAO_TRINH_MAU.forEach(([id, khoa, ten, loai, thutu, buoc, ghichu]) => batch.set(doc(db, "giaotrinh", id), { khoa, ten, loai, thutu, buoc, ghichu }));
  batch.set(doc(db, "giaotrinh", "_meta"), { daxoa: [] }, { merge: true });
  try { await timed("Nạp giáo trình", batch.commit()); st.textContent = `Đã nạp ${GIAO_TRINH_MAU.length} bài vào giáo trình.`; }
  catch (e) { st.textContent = "Chưa nạp được. Kiểm tra đã dán luật bảo mật (firestore.rules) chưa."; }
};

/* =====================================================================
   ĐĂNG BÀI VẼ HỌC VIÊN · TOP 5 NỔI BẬT · BẢN TIN · TRANG QUẢN LÝ
   - Giáo viên + quản lý: đăng ảnh bài vẽ (chọn loại bài), đăng bản tin.
   - Chỉ quản lý: chọn Top 1–5 bài nổi bật tuần, ghim bản tin, xem % đỗ.
   Ảnh được thu nhỏ ngay trên máy rồi lưu vào Firestore (không cần cấu hình kho tệp).
   ===================================================================== */
function capNhatVaiTro() {
  const k = [!!user, isTeacher, isAdmin, mail].join("|");
  if (k === capNhatVaiTro.k) return; capNhatVaiTro.k = k;
  setTimeout(() => { renderGallery(); renderBanTin(); dispatchEvent(new Event("vaitro-doi")); }, 0); // chờ cả file tải xong
}
// Thu nhỏ ảnh để vừa giới hạn 1 MB của Firestore
// Thu nhỏ ảnh trước khi đăng: ưu tiên WebP (nhẹ hơn JPEG ~30%), máy không hỗ trợ thì dùng JPEG; giảm chất lượng rồi kích thước tới khi đủ nhẹ
const coWebp = (() => { try { const c = document.createElement("canvas"); c.width = c.height = 1; return c.toDataURL("image/webp").startsWith("data:image/webp"); } catch (e) { return false; } })();
/* ---------- Tiến bộ của học viên: chỉ tải mã khi có bài, hoặc khi quản lý vào ---------- */
let tienBoM = null, tienBoTai = null;
function veTienBo() {
  if (tienBoM) return tienBoM.ve(TIENBO_DONG);
  if (!TIENBO_DONG.length && !isAdmin) return;
  tienBoTai ||= import("./tien-bo.js?v=20261225a").then(m => {
    tienBoM = m.taoTienBo($("#tien-bo"), { esc, moHop, toast, nenAnh, ai: () => ({ mail, laQL: isAdmin }),
      ghi: async d => { d.ngay = todayVN(); const ref = await timed("Đăng bài tiến bộ", addDoc(collection(db, "baive"), d)); if (!TIENBO_DONG.some(b => b.id === ref.id)) TIENBO_DONG = [{ ...d, id: ref.id }, ...TIENBO_DONG]; savePublicContent(); veTienBo(); },
      xoa: async id => { await timed("Xoá bài tiến bộ", deleteDoc(doc(db, "baive", id))); TIENBO_DONG = TIENBO_DONG.filter(b => b.id !== id); savePublicContent(); veTienBo(); } });
    tienBoM.ve(TIENBO_DONG);
  }).catch(() => { tienBoTai = null; });
}
addEventListener("vaitro-doi", veTienBo); veTienBo();
async function nenAnh(file, max = 1280, gioiHan = 360000, chiJpeg = false) {
  if (!file || !/^image\//.test(file.type || "image/")) throw new Error("Chọn một tấm ảnh nhé.");
  const hong = () => new Error("Không mở được ảnh này, thử ảnh khác.");
  // Giải mã và nén ngoài luồng chính để màn hình không đứng; máy cũ thì đọc qua thẻ ảnh.
  const anh = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => new Promise((ok, loi) => {
    const i = new Image(), u = URL.createObjectURL(file); i.onload = () => { URL.revokeObjectURL(u); ok(i); }; i.onerror = () => { URL.revokeObjectURL(u); loi(hong()); }; i.src = u; }));
  const w = anh.naturalWidth || anh.width, h = anh.naturalHeight || anh.height, webp = coWebp && !chiJpeg;
  if (!w || !h) throw hong();
  const cv = document.createElement("canvas"); let k = Math.min(1, max / Math.max(w, h)), ra = null;
  const ve = () => { cv.width = Math.max(1, Math.round(w * k)); cv.height = Math.max(1, Math.round(h * k));
    const x = cv.getContext("2d"); x.imageSmoothingQuality = "high"; x.fillStyle = "#fff"; x.fillRect(0, 0, cv.width, cv.height); x.drawImage(anh, 0, 0, cv.width, cv.height); };
  try {
    for (let co = 0; co < 6; co++) {
      ve();
      for (const q of [.84, .74, .64]) {
        ra = await new Promise(ok => cv.toBlob(ok, webp ? "image/webp" : "image/jpeg", q)); if (!ra) throw hong();
        if (ra.size * 4 / 3 + 40 <= gioiHan) return await docDataUrl(ra);
      }
      k *= .82;
    }
    return await docDataUrl(ra);
  } finally { anh.close?.(); cv.width = cv.height = 0; }
}
const docDataUrl = b => new Promise((ok, loi) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = () => loi(new Error("Không đọc được ảnh này, thử ảnh khác.")); f.readAsDataURL(b); });
// Hộp thoại dùng chung (bottom sheet trên điện thoại)
let hopCuoi = null;
// Bấm đúp nút Lưu trong hộp thoại: hộp tự đóng sau khi lưu, cú bấm thứ hai rơi xuống trang phía sau → bỏ qua trong 0,35 giây
let chanBamXuyen = 0;
addEventListener("click", e => { if (Date.now() < chanBamXuyen && !e.target.closest(".hop-ov")) { e.preventDefault(); e.stopPropagation(); } }, true);
function moHop(html, nhan = "Hộp thoại") {
  // Chạm đúp vào nút mở: không mở 2 hộp chồng nhau (tránh đọc nhầm ô của hộp phía dưới)
  if (hopCuoi && hopCuoi.nhan === nhan && Date.now() - hopCuoi.luc < 700 && hopCuoi.h.el.isConnected) return hopCuoi.h;
  const ov = document.createElement("div"); ov.className = "hop-ov";
  ov.innerHTML = `<div class="hop" role="dialog" aria-modal="true" aria-label="${esc(nhan)}"><button type="button" class="hop-x" data-dong aria-label="Đóng">✕</button>${html}</div>`;
  document.body.append(ov); document.body.classList.add("hop-mo");
  // h.chanDong(): trả về lý do nếu còn nội dung chưa lưu → hỏi lại trước khi đóng; h.khiDong(): dọn dẹp sau khi đóng
  let tha = null; const giu = () => { tha = voiQuayLai(() => { tha = null; if (dong() === false) giu(); }); }; giu();
  const hoi = ly => { if (h.el.querySelector(".hop-hoi")) return; const b = document.createElement("div"); b.className = "hop-hoi"; b.setAttribute("role", "alert");
    b.innerHTML = `<span>${esc(ly)} Đóng thì nội dung sẽ mất.</span><button type="button" class="btn small" data-bo>Bỏ nội dung</button><button type="button" class="btn small primary" data-tiep>Tiếp tục sửa</button>`;
    b.querySelector("[data-bo]").onclick = () => dong(false, true); b.querySelector("[data-tiep]").onclick = () => b.remove(); h.el.prepend(b); b.querySelector("[data-tiep]").focus(); };
  const dong = (diLink, ep) => {
    if (!ep && diLink !== true && h.chanDong) { const ly = h.chanDong(); if (ly) { hoi(ly); return false; } }
    ov.remove(); if (ep) chanBamXuyen = Date.now() + 350; removeEventListener("keydown", esc2); if (!$(".hop-ov")) document.body.classList.remove("hop-mo"); if (tha) { const f = tha; tha = null; f(diLink === true); }
    if (h.khiDong) { try { h.khiDong(); } catch (e) {} } return true; };
  ov.addEventListener("click", e => { if (e.target === ov || e.target.closest("[data-dong]")) dong(); else if (e.target.closest("a[href^='#']")) dong(true); });
  function esc2(e) { if (e.key === "Escape" && ov.isConnected && ov === [...document.querySelectorAll(".hop-ov")].pop()) dong(); } addEventListener("keydown", esc2);
  const h = { el: ov.querySelector(".hop"), dong }; hopCuoi = { nhan, luc: Date.now(), h };
  return h;
}
const linkHopLe = v => !v || /^https:\/\/\S+$/i.test(v); // khớp luật máy chủ: chỉ https
const tuanNay = b => b.hang >= 1 && b.hang <= 5 && b.ngayTop && (Date.parse(todayVN()) - Date.parse(b.ngayTop)) / 864e5 < 7;

/* ---------- Đăng bài vẽ học viên ---------- */
// Menu ⋮ của quản lý trên thẻ bài nổi bật: sửa thông tin/link hoặc xoá bài (xoá phải bấm 2 lần)
let menuBai = null;
function moMenuBai(anchor, bai, loai = "baive") {
  if (menuBai) { const cu = menuBai; cu.remove(); menuBai = null; if (cu.dataset.cho === bai?.id) return; }
  if (!bai || !isAdmin) return;
  const m = document.createElement("div"); m.className = "nb-menu"; m.dataset.cho = bai.id;
  m.innerHTML = `<button type="button" data-sua>✏️ Sửa thông tin & link</button><button type="button" data-xoa>🗑 Xoá bài này</button>`;
  document.body.append(m); menuBai = m;
  const r = anchor.getBoundingClientRect();
  m.style.top = Math.min(r.bottom + 6, innerHeight - 140) + "px";
  m.style.left = Math.max(8, Math.min(r.right - 200, innerWidth - 208)) + "px";
  const fin = () => { m.remove(); if (menuBai === m) menuBai = null; removeEventListener("pointerdown", ngoai, true); };
  const ngoai = e => { if (!m.contains(e.target) && e.target !== anchor) fin(); };
  setTimeout(() => addEventListener("pointerdown", ngoai, true), 0);
  m.querySelector("[data-sua]").onclick = () => { fin(); if (loai === "tin") moDangTin(bai); else moDangBai(bai); };
  const xoa = m.querySelector("[data-xoa]");
  const tenXoa = loai === "tin" ? "bantin" : "baive";
  confirmButton(xoa, () => deleteDoc(doc(db, tenXoa, bai.id)).then(() => { fin(); toast(loai === "tin" ? "Đã xoá bản tin." : "Đã xoá bài vẽ."); }), "Bấm lần nữa để xoá");
}
// sua: bài đang có (quản lý bấm "Sửa"); không có thì là đăng bài mới
function moDangBai(sua) {
  if (!(user && isTeacher && db)) { toast("Đăng nhập tài khoản giáo viên hoặc quản lý để đăng bài.", "err"); location.hash = "#tai-khoan"; return; }
  if (sua && !isAdmin) return;
  const tenHV = [...new Set([...roster.map(r => r.ten), ...galTatCa().map(b => b.hocVien)].filter(Boolean))].sort((a, b) => a.localeCompare(b, "vi"));
  const s = sua || {};
  const { el, dong } = moHop(`<h3>${sua ? "Sửa thông tin bài vẽ" : "Đăng bài vẽ học viên"}</h3>
    <form id="f-bv" class="hop-f" novalidate>
      <label class="anh-chon" for="bv-anh"><img id="bv-xem" alt="" ${sua ? `src="${esc(s.anh)}"` : "hidden"}><span id="bv-chu" ${sua ? "hidden" : ""}><b>📷 Chọn ảnh bài vẽ</b><small>Chụp thẳng, đủ sáng, không lệch khung</small></span><input id="bv-anh" type="file" accept="image/*"></label>
      <label>Hoặc dán link ghim Pinterest, khỏi tải ảnh<input id="bv-pin" type="url" inputmode="url" maxlength="300" autocomplete="off" placeholder="https://www.pinterest.com/pin/…"></label>
      ${sua ? `<p class="muted hop-ghi">Muốn đổi ảnh thì bấm vào ảnh và chọn ảnh mới.</p>` : ""}
      <label>Họ và tên *<input id="bv-ten" list="bv-ds" maxlength="80" autocomplete="off" placeholder="VD: Nguyễn Văn An" value="${esc(s.hocVien || "")}"></label>
      <datalist id="bv-ds">${tenHV.map(t => `<option value="${esc(t)}">`).join("")}</datalist>
      ${sua ? "" : `<p class="muted hop-ghi">Chọn đúng tên trong gợi ý để điểm +${XP.dangWeb} XP vào đúng bạn đó.</p>`}
      <fieldset class="chon-loai"><legend>Đây là bài gì? *</legend>${LOAI_BAI.map(l => `<label><input type="radio" name="bv-loai" value="${esc(l.ten)}"${s.loai === l.ten ? " checked" : ""}><span>${esc(l.ten)}</span></label>`).join("")}</fieldset>
      <details class="hop-them"${sua ? " open" : ""}><summary>Thêm ghi chú, người hướng dẫn, link <span class="muted">(không bắt buộc)</span></summary><div>
      <label>Người vẽ là<select id="bv-vaitro">${["Học viên", "Trợ giảng", "Giáo viên", "Quản lý"].map(v => `<option${(s.chucVu || "Học viên") === v ? " selected" : ""}>${v}</option>`).join("")}</select></label>
      <label>Biệt danh (không bắt buộc)<input id="bv-bidanh" maxlength="30" autocomplete="off" placeholder="VD: Anh Gấu, Chị Mây" value="${esc(biDanhCua(s))}"></label>
      <label>Ghi chú<input id="bv-gc" maxlength="120" placeholder="VD: Bố cục màu tuần 3 · 8,5 điểm" value="${esc(s.ghiChu || "")}"></label>
      <label>Mô tả ngắn bức tranh (không bắt buộc)<textarea id="bv-mota" maxlength="300" rows="3" placeholder="VD: Tĩnh vật bình hoa huệ và chai thủy tinh, bố cục chéo, sáng tối mạnh ở thân bình">${esc(s.moTa || "")}</textarea></label>
      <label>Giáo viên hướng dẫn<input id="bv-gvhd" list="bv-gv" maxlength="80" autocomplete="off" placeholder="VD: Nguyễn Văn Hùng" value="${esc(s.gvhd || "")}"></label>
      <label>Trợ giảng<input id="bv-tg" list="bv-gv" maxlength="80" autocomplete="off" placeholder="VD: Đỗ Hữu Trường" value="${esc(s.tgiang || "")}"></label>
      <datalist id="bv-gv">${GIAO_VIEN.map(g => `<option value="${esc(g.ten)}">`).join("")}</datalist>
      <label>Link kèm theo (không bắt buộc)<input id="bv-link" type="url" inputmode="url" maxlength="300" placeholder="https://… (video, bài đăng Facebook)" value="${esc(s.link || "")}"></label>
      ${isAdmin ? `<label class="check"><input type="checkbox" id="bv-mau"${s.mau ? " checked" : ""}> Bài mẫu giáo viên (hiện trong Bài nổi bật)</label>` : ""}
      </div></details>
      ${sua ? "" : `<p class="muted hop-ghi">Bài được lưu trên web và cộng XP cho học viên. Bài đẹp muốn khoe ở mục Bài vẽ của lớp thì đăng lên Pinterest của lớp.</p>`}
      <div class="hop-nut"><button class="btn primary" type="submit" id="bv-gui">${sua ? "Lưu thay đổi" : "Đăng bài"}</button><button class="btn" type="button" data-dong>Huỷ</button></div>
      <p class="status" id="bv-st" role="status"></p>
    </form>`, sua ? "Sửa bài vẽ" : "Đăng bài vẽ học viên");
  let anh = sua ? sua.anh : "";
  const f = el.querySelector("#bv-anh"), st = el.querySelector("#bv-st");
  f.onchange = async () => {
    const file = f.files && f.files[0]; if (!file) return;
    st.textContent = "Đang thu nhỏ ảnh…"; st.classList.remove("err");
    try { anh = await nenAnh(file); const im = el.querySelector("#bv-xem"); im.src = anh; im.hidden = false; el.querySelector("#bv-chu").hidden = true; st.textContent = ""; }
    catch (e) { anh = ""; st.textContent = e.message; st.classList.add("err"); }
  };
  const pin = el.querySelector("#bv-pin");
  pin.onchange = async () => {
    const u = pin.value.trim(); if (!u) return; st.classList.remove("err"); st.textContent = "Đang lấy ảnh từ Pinterest…";
    try { const p = await layPin(u); if (pin.value.trim() !== u) return; anh = p.anh; const im = el.querySelector("#bv-xem"), lk = el.querySelector("#bv-link"); im.src = anh; im.hidden = false; el.querySelector("#bv-chu").hidden = true; if (!lk.value) lk.value = u; st.textContent = "Đã lấy ảnh ✓"; }
    catch (e) { st.textContent = e.message; st.classList.add("err"); }
  };
  el.querySelector("#f-bv").onsubmit = async e => {
    e.preventDefault(); st.classList.remove("err");
    const hocVien = el.querySelector("#bv-ten").value.trim(), loai = (el.querySelector('[name="bv-loai"]:checked') || {}).value || "";
    const link = el.querySelector("#bv-link").value.trim(), top = Number((el.querySelector("#bv-top") || {}).value || 0);
    const loi = !anh ? "Chưa chọn ảnh bài vẽ." : !hocVien ? "Nhập họ và tên." : !loai ? "Chọn đây là bài gì (Màu, Tượng…)." : !linkHopLe(link) ? "Link phải bắt đầu bằng https://" : "";
    if (loi) { st.textContent = loi; st.classList.add("err"); if (/^Link/.test(loi)) el.querySelector(".hop-them").open = true; return; }
    const nut = el.querySelector("#bv-gui"); nut.disabled = true; st.textContent = "Đang đăng…";
    const gvhd = el.querySelector("#bv-gvhd").value.trim(), tgiang = el.querySelector("#bv-tg").value.trim();
    const moTa = el.querySelector("#bv-mota").value.trim(), ghiChu = el.querySelector("#bv-gc").value.trim();
    const biDanh = el.querySelector("#bv-bidanh").value.trim(), chucVu = el.querySelector("#bv-vaitro").value || "Học viên";
    const mauEl = el.querySelector("#bv-mau");
    if (sua) {
      // Quản lý sửa thông tin: giữ nguyên người đăng, ngày đăng và hạng Top của bài
      const patch = { anh, hocVien, loai, ghiChu, link, moTa, chucVu, biDanh, gvhd, tgiang, mau: !!(mauEl && mauEl.checked) };
      try {
        await timed("Sửa bài vẽ", setDoc(doc(db, "baive", sua.id), patch, { merge: true }));
        toast("Đã lưu thông tin bài vẽ."); dong();
      } catch (err) {
        nut.disabled = false; st.classList.add("err");
        st.textContent = err && err.code === "permission-denied" ? "Máy chủ chưa cho sửa: quản lý cần dán luật bảo mật mới (firestore.rules) một lần." : "Chưa lưu được, kiểm tra mạng rồi thử lại.";
      }
      return;
    }
    const ref = doc(collection(db, "baive"));
    const data = { anh, hocVien, loai, ghiChu, link, ngay: todayVN(), hang: 0, ngayTop: "", nguoi: mail, tenNguoi: tenToi(), luc: Date.now() };
    if (gvhd) data.gvhd = gvhd; if (tgiang) data.tgiang = tgiang; // ghi khi có điền
    if (moTa) data.moTa = moTa;
    data.chucVu = chucVu;
    if (biDanh) data.biDanh = biDanh;
    if (isAdmin && mauEl && mauEl.checked) data.mau = true;
    try {
      await timed("Đăng bài vẽ", setDoc(ref, data));
      if (isAdmin && top) await datTop(ref.id, top);
      else if (isAdmin) thongBaoTuDong("🖼 Bài vẽ mới trên web", `${hocVien} · ${loai} vừa được đăng lên Bài vẽ học viên. Xem trong mục Bài vẽ học viên.`);
      toast(`${top ? `Đã đăng và đưa lên Top ${top} tuần` : "Đã đăng bài vẽ lên web"}.${chucVu === "Học viên" && !data.mau && data.ngay >= DANG_WEB_TU ? ` ${hocVien} +${XP.dangWeb} XP.` : ""}`); dong();
    } catch (err) {
      nut.disabled = false; st.classList.add("err");
      st.textContent = err && err.code === "permission-denied" ? "Máy chủ chưa cho đăng: quản lý cần dán luật bảo mật mới (firestore.rules) một lần." : "Chưa đăng được, kiểm tra mạng rồi thử lại.";
    }
  };
}
// Chuyển 18 bài/bản tin viết sẵn trong file dữ liệu thành bài đăng web (Firestore) để quản lý sửa, xoá được.
// Chạy trên máy quản lý khi mở web; mỗi mục có mã cố định nên không tạo trùng; chạy xong một lần thì thôi.
let dangChuyenWeb = false;
async function chuyenBaiTinhSangWeb() {
  if (!isAdmin || !db || !mail || dangChuyenWeb || localStorage.getItem("lvkv-chuyen-web-v1")) return;
  dangChuyenWeb = true;
  const layFile = async u => { const bl = await (await fetch(new URL(u, location.href))).blob(); return new File([bl], "anh.jpg", { type: bl.type || "image/jpeg" }); };
  const ds = [
    ...BAI_VE.map((b, i) => ({ kind: "baive", id: "seed-ve-" + i, b })).filter(x => x.b.anh),
    ...BAI_NOI_BAT.map((b, i) => ({ kind: "baive", id: "seed-nb-" + i, b })).filter(x => !x.b.trung),
    ...BAN_TIN.map((t, i) => ({ kind: "bantin", id: "seed-tin-" + i, t })),
  ];
  let xong = 0, loi = 0; const loiTen = [];
  for (const x of ds) {
    try {
      const ref = doc(db, x.kind, x.id);
      if ((await getDoc(ref)).exists()) { xong++; continue; }
      if (x.kind === "baive") {
        const b = x.b, anh = await nenAnh(await layFile(b.anh));
        const data = { anh, hocVien: b.hocVien || "", loai: b.loai, ghiChu: b.ghiChu || "", link: "", ngay: b.ngay || "", hang: 0, ngayTop: "",
          nguoi: mail, tenNguoi: tenToi(), luc: Date.parse((b.ngay || "2026-10-09") + "T08:00:00+07:00") || Date.now() };
        if (b.hang) { data.hang = b.hang; data.ngayTop = b.ngay; }
        if (b.tg) data.chucVu = "Trợ giảng";
        await setDoc(ref, data);
      } else {
        const t = x.t, data = { muc: t.muc || "tinlop", tieuDe: t.tieuDe, nd: t.nd || "", link: t.link || "", tacGia: mail, tenTacGia: tenToi(),
          ghim: !!t.ghim, luc: Date.parse((t.ngay || "2026-10-09") + "T08:00:00+07:00") || Date.now() };
        if (t.anh) data.anh = await nenAnh(await layFile(t.anh), 1100, 450000);
        await setDoc(ref, data);
      }
      xong++;
    } catch (e) { loi++; loiTen.push(x.b ? x.b.hocVien || x.b.loai : x.t ? x.t.tieuDe : x.id); console.warn("Chưa chuyển được", x.id, e); }
  }
  dangChuyenWeb = false;
  if (!loi) { try { localStorage.setItem("lvkv-chuyen-web-v1", "1"); } catch (e) {} toast(`Đã chuyển ${xong} mục sang bài đăng web.`); }
  else toast(`Mới chuyển được ${xong} mục, còn ${loi} mục lỗi (${loiTen.slice(0, 3).join(", ")}). Tải lại trang để thử tiếp.`, "err");
}
// Quản lý đặt hạng Top k cho một bài (k = 0: bỏ khỏi Top). Mỗi vị trí trong tuần chỉ có 1 bài.
async function datTop(id, k) {
  const b = writeBatch(db), hom = todayVN();
  if (k) {
    // Đưa bài vào Top k: bài đang ở Top k bị đẩy xuống Top k+1, bài ở k+1 đẩy tiếp; Top 5 bị đẩy thì bỏ khỏi Top.
    const theo = {}; BAIVE_DONG.filter(x => x.id !== id && tuanNay(x) && x.hang >= 1 && x.hang <= 5).forEach(x => theo[x.hang] = x);
    const doi = []; let dang = id, vt = k;
    while (true) {
      doi.push([dang, vt]);
      const occ = theo[vt];
      if (!occ) break;
      if (vt >= 5) { doi.push([occ.id, 0]); break; }
      dang = occ.id; vt += 1;
    }
    doi.forEach(([x, h]) => b.set(doc(db, "baive", x), h ? { hang: h, ngayTop: hom } : { hang: 0, ngayTop: "" }, { merge: true }));
  } else b.set(doc(db, "baive", id), { hang: 0, ngayTop: "" }, { merge: true });
  const kq = await timed("Chọn Top", b.commit());
  if (k) { const x = BAIVE_DONG.find(y => y.id === id) || {};
    thongBaoTuDong(`🏆 Top ${k} tuần này`, `${x.hocVien || "Một bài vẽ"}${x.loai ? " · " + x.loai : ""} vừa được chọn vào Top ${k} tuần. Xem trong mục Bài nổi bật.`); }
  return kq;
}

/* ---------- Bản tin nổi bật ---------- */
const MUC_TIN = { tuyensinh: "Tuyển sinh", tinlop: "Thông báo lớp", hoacu: "Hoạ cụ", lythuyet: "Lý thuyết", kinhnghiem: "Kinh nghiệm thi" };
let tnLoc = "all";
function banTinTatCa() {
  const t = x => x.luc || Date.parse((x.ngay || "1970-01-01") + "T08:00:00+07:00") || 0;
  return [...BANTIN_DONG.filter(t => !String(t.id).startsWith("seed-")), ...BAN_TIN.map((x, i) => ({ ...x, id: "", codinh: i })).filter(x => !BANTIN_DONG.some(t => t.id === "seed-hidden-tin-" + x.codinh))].sort((a, b) => (b.ghim ? 1 : 0) - (a.ghim ? 1 : 0) || t(b) - t(a));
}
// "Tin nổi bật" ngay dưới mục Về lớp: vòng xoay tin tuyển sinh, thông báo, bài đăng (bấm thẻ giữa để mở link)
// Bản tin nổi bật: một mục duy nhất, hiển thị dạng vòng xoay như dải tin cũ.
// Lọc theo chuyên mục; quản lý có nút ⋮ để sửa hoặc xoá; giáo viên có ô "+" để đăng tin.
let tnSig = "";
function renderBanTin() {
  const box = $("#tn-grid"); if (!box) return;
  { const n = $("#tn-them"); if (n) n.hidden = !(user && isTeacher); }
  const all = banTinTatCa(), co = Object.keys(MUC_TIN).filter(k => all.some(x => x.muc === k));
  if (tnLoc !== "all" && !co.includes(tnLoc)) tnLoc = "all";
  $("#tn-loc").innerHTML = co.length > 1 ? [`<button class="tab" data-tn="all" aria-selected="${tnLoc === "all"}">Tất cả</button>`, ...co.map(k => `<button class="tab" data-tn="${k}" aria-selected="${tnLoc === k}">${MUC_TIN[k]}</button>`)].join("") : "";
  $$("#tn-loc [data-tn]").forEach(b => b.onclick = () => { tnLoc = b.dataset.tn; renderBanTin(); });

  const ds = all.filter(x => tnLoc === "all" || x.muc === tnLoc), them = !!(user && isTeacher);
  const k = [tnLoc, them, isAdmin, ...ds.map(x => (x.id || "c" + x.codinh) + (x.tieuDe || "") + (x.anh || "") + (x.ghim ? 1 : 0))].join("|");
  if (k === tnSig) return; tnSig = k;

  const ngayCua = x => x.luc ? fmtDate(x.luc) : x.ngay ? ngayVN(x.ngay) : "";
  const the = (x, i) => `<figure class="nb-card tb-the${x.anh ? " co-anh" : ""}" data-i="${i}">
      ${x.anh ? `<img src="${esc(anhNhe(x.anh))}" alt="" loading="lazy" decoding="async" draggable="false">` : `<span class="tb-nen m-${esc(x.muc || "tinlop")}" aria-hidden="true"></span>`}
      ${isAdmin && x.id ? `<button type="button" class="nb-more" data-mt="${esc(x.id)}" aria-label="Tuỳ chọn: sửa hoặc xoá bản tin">⋮</button>` : ""}
      ${isAdmin ? `<button type="button" class="tn-delete" data-xt="${i}" aria-label="Xoá bản tin: ${esc(x.tieuDe || "")}" title="Xoá bản tin">×</button>` : ""}
      <div class="tb-the-nd"><span class="tb-chip"><span class="tn-muc m-${esc(x.muc || "tinlop")}">${esc(MUC_TIN[x.muc] || "Tin của lớp")}</span>${x.ghim ? `<span class="tn-ghim">📌 Ghim</span>` : ""}</span>
        <b>${esc(x.tieuDe || "")}</b><small>${esc(String(x.nd || "").split(/\n/)[0].slice(0, 120))}${String(x.nd || "").length > 120 ? "…" : ""}</small>
        <span class="tb-mo">${"Xem chi tiết →"} <em class="num">${ngayCua(x)}</em></span></div></figure>`;
  const n = ds.length + (them ? 1 : 0);
  box.innerHTML = n ? `<div class="gv-ring tb-ring" aria-roledescription="vòng xoay" aria-label="Bản tin nổi bật"><div class="gv-stage tb-stage">${ds.map(the).join("")}
      ${them ? `<figure class="nb-card nb-add tb-the" data-i="${ds.length}" data-add="1"><div class="nb-add-in"><span class="nb-plus" aria-hidden="true">+</span><b>Đăng tin mới</b><small>Tin tuyển sinh, thông báo, hoạ cụ…<br>Có thể kèm ảnh và link</small></div></figure>` : ""}</div>
      <div class="gv-ctl"><button type="button" class="gv-nav" aria-label="Tin trước">‹</button><div class="gv-dots">${Array.from({ length: n }, (_, i) => `<button type="button" data-i="${i}" aria-label="Tin ${i + 1}"></button>`).join("")}</div><button type="button" class="gv-nav" aria-label="Tin sau">›</button></div></div>`
    : `<p class="muted">Chưa có bản tin trong mục này.</p>`;
  if (!n) return;

  const ring = box.querySelector(".tb-ring"), [p2, n2] = ring.querySelectorAll(".gv-nav");
  ring.querySelectorAll(".tn-delete").forEach(bt => {
    bt.addEventListener("pointerdown", e => e.stopPropagation());
    bt.addEventListener("click", e => {
      e.preventDefault(); e.stopPropagation();
      if (!(user && isAdmin && db)) return;
      const tin = ds[Number(bt.dataset.xt)]; if (!tin) return;
      const { el, dong } = moHop(`<h3>Xoá bản tin?</h3><p>${esc(tin.tieuDe || "")}</p><p class="muted">Tin này sẽ được gỡ khỏi Bản tin nổi bật.</p><div class="hop-nut"><button type="button" class="btn danger" data-xoa-tin>Xoá bản tin</button><button type="button" class="btn" data-dong>Huỷ</button></div>`, "Xoá bản tin");
      const nut = el.querySelector("[data-xoa-tin]");
      nut.onclick = async () => {
        if (!(user && isAdmin && db)) return;
        nut.disabled = true; nut.textContent = "Đang xoá…";
        try {
          if (tin.id) await timed("Xoá bản tin", deleteDoc(doc(db, "bantin", tin.id)));
          else await timed("Gỡ bản tin có sẵn", setDoc(doc(db, "bantin", "seed-hidden-tin-" + tin.codinh), {
            muc: tin.muc || "tinlop", tieuDe: tin.tieuDe || "Bản tin có sẵn", nd: "Bản tin có sẵn đã được quản lý gỡ khỏi trang.",
            tacGia: user.email.toLowerCase(), ghim: false, luc: Date.now()
          }));
          dong(); toast("Đã xoá bản tin.");
        } catch (e) { nut.disabled = false; nut.textContent = "Xoá bản tin"; toast("Chưa xoá được. Kiểm tra quyền hoặc kết nối rồi thử lại.", "err"); }
      };
    });
  });
  ring.querySelectorAll(".nb-more[data-mt]").forEach(bt => {
    bt.addEventListener("pointerdown", e => e.stopPropagation());
    bt.addEventListener("click", e => { e.stopPropagation(); e.preventDefault(); moMenuBai(bt, BANTIN_DONG.find(y => y.id === bt.dataset.mt), "tin"); });
  });
  vongXoay(ring, ring.querySelector(".tb-stage"), [...ring.querySelectorAll(".tb-the")], [...ring.querySelectorAll(".gv-dots button")], p2, n2, c => {
    if (c.dataset.add) { moDangTin(); return; }
    moBanTin(ds[Number(c.dataset.i)]);
  });
}
// Mở một bản tin: luôn hiện nội dung trong hộp; link ngoài (chỉ https) thành nút "Mở link" bên trong. Tin chỉ có link nội bộ, không nội dung → đi thẳng tới mục đó
function moBanTin(x) {
  if (!x) return;
  const ngoai = linkAnToan(x.link);
  if (x.link && x.link.startsWith("#") && !x.nd) { location.hash = x.link; return; }
  const doan = t => esc(t || "").split(/\n+/).filter(Boolean).map(p => `<p>${p}</p>`).join("");
  moHop(`<p class="tn-dau"><span class="tn-muc m-${esc(x.muc || "tinlop")}">${esc(MUC_TIN[x.muc] || "Tin của lớp")}</span></p>
    <h3>${esc(x.tieuDe || "")}</h3>
    ${x.anh ? `<img class="tn-anh" src="${esc(anhNhe(x.anh))}" alt="" loading="lazy" decoding="async">` : ""}
    <div class="tn-text mo">${doan(x.nd)}</div>
    ${nhungFacebook(ngoai) ? `<iframe class="tn-fb" src="${esc(nhungFacebook(ngoai))}" title="Bài viết trên Facebook" loading="lazy" allow="encrypted-media"></iframe>` : ""}
    <p class="muted tn-meta">${esc(x.tenTacGia || "Lớp Vẽ Thạch Thất")} · ${x.luc ? fmtDate(x.luc) : x.ngay ? ngayVN(x.ngay) : ""}</p>
    <div class="hop-nut">${ngoai ? `<a class="btn primary" href="${esc(ngoai)}" target="_blank" rel="noopener">Mở link ↗</a>` : x.link && x.link.startsWith("#") ? `<a class="btn primary" href="${esc(x.link)}">Xem mục này →</a>` : ""}<button class="btn" type="button" data-dong>Đóng</button></div>`);
}
// sua: bản tin đang có (quản lý bấm ⋮ → Sửa); không có thì là đăng tin mới
function moDangTin(sua) {
  if (!(user && isTeacher && db)) { toast("Đăng nhập tài khoản giáo viên hoặc quản lý để đăng bản tin.", "err"); location.hash = "#tai-khoan"; return; }
  if (sua && !isAdmin) return;
  const s = sua || {};
  const { el, dong } = moHop(`<h3>${sua ? "Sửa bản tin" : "Đăng bản tin"}</h3>
    <form id="f-tin" class="hop-f" novalidate>
      <fieldset class="chon-loai"><legend>Chuyên mục *</legend>${Object.entries(MUC_TIN).map(([k, v], i) => `<label><input type="radio" name="tn-muc" value="${k}"${(s.muc ? s.muc === k : i === 0) ? " checked" : ""}><span>${v}</span></label>`).join("")}</fieldset>
      <label>Link bài Facebook hoặc Pinterest (nếu có)<input id="tn-link" type="url" inputmode="url" maxlength="300" placeholder="Dán link, web tự lấy ảnh hoặc nhúng bài" value="${esc(s.link || "")}"></label>
      <label>Tiêu đề *<input id="tn-td" maxlength="120" placeholder="VD: ĐH Kiến trúc thay đổi phương thức tuyển sinh 2027" value="${esc(s.tieuDe || "")}"></label>
      <label>Nội dung (đã có link thì để trống được)<textarea id="tn-nd" rows="6" maxlength="3000" placeholder="Viết ngắn gọn, mỗi ý một dòng.">${esc(s.nd || "")}</textarea></label>
      <label class="anh-chon nho" for="tn-anh"><img id="tn-xem" alt="" ${s.anh ? `src="${esc(s.anh)}"` : "hidden"}><span id="tn-chu" ${s.anh ? "hidden" : ""}><b>🖼 Thêm ảnh (không bắt buộc)</b></span><input id="tn-anh" type="file" accept="image/*"></label>
      ${isAdmin ? `<label class="check"><input type="checkbox" id="tn-ghim"${s.ghim ? " checked" : ""}> Ghim lên đầu mục Bản tin</label>` : ""}
      <div class="hop-nut"><button class="btn primary" type="submit" id="tn-gui">${sua ? "Lưu thay đổi" : "Đăng bản tin"}</button><button class="btn" type="button" data-dong>Huỷ</button></div>
      <p class="status" id="tn-st" role="status"></p>
    </form>`, sua ? "Sửa bản tin" : "Đăng bản tin");
  let anh = s.anh || ""; const st = el.querySelector("#tn-st"), f = el.querySelector("#tn-anh");
  f.onchange = async () => { const file = f.files && f.files[0]; if (!file) return; st.textContent = "Đang thu nhỏ ảnh…";
    try { anh = await nenAnh(file, 1100, 450000); const im = el.querySelector("#tn-xem"); im.src = anh; im.hidden = false; el.querySelector("#tn-chu").hidden = true; st.textContent = ""; }
    catch (e) { anh = ""; st.textContent = e.message; } };
  const lk = el.querySelector("#tn-link");
  lk.onchange = async () => {
    const u = lk.value.trim(); st.classList.remove("err"); st.textContent = "";
    if (fbTrongNhom(u)) st.textContent = "Bài trong nhóm Facebook không hiện thẳng trên web được, web sẽ để nút mở link. Muốn hiện cả bài thì dùng bài công khai trên trang.";
    else if (nhungFacebook(u)) st.textContent = "Bài Facebook sẽ hiện ngay trong tin ✓ (bài phải để công khai).";
    else if (maPin(u) || laPinNgan(u)) { st.textContent = "Đang lấy ảnh từ Pinterest…";
      try { const p = await layPin(u); if (lk.value.trim() !== u) return; anh = p.anh; const im = el.querySelector("#tn-xem"); im.src = anh; im.hidden = false; el.querySelector("#tn-chu").hidden = true; st.textContent = "Đã lấy ảnh từ Pinterest ✓"; }
      catch (e) { st.textContent = e.message; st.classList.add("err"); } }
  };
  el.querySelector("#f-tin").onsubmit = async e => {
    e.preventDefault(); st.classList.remove("err");
    const tieuDe = el.querySelector("#tn-td").value.trim(), link = el.querySelector("#tn-link").value.trim(), nd = el.querySelector("#tn-nd").value.trim() || (link ? "Xem bài gốc ở link bên dưới." : "");
    const loi = !tieuDe ? "Nhập tiêu đề." : !nd ? "Nhập nội dung hoặc dán link." : !linkHopLe(link) ? "Link phải bắt đầu bằng https://" : "";
    if (loi) { st.textContent = loi; st.classList.add("err"); return; }
    const nut = el.querySelector("#tn-gui"); nut.disabled = true; st.textContent = "Đang đăng…";
    if (sua) {
      try {
        const patch = { muc: (el.querySelector('[name="tn-muc"]:checked') || {}).value || "tinlop", tieuDe, nd, link, anh };
        if (isAdmin) patch.ghim = !!(el.querySelector("#tn-ghim") || {}).checked;
        await timed("Sửa bản tin", setDoc(doc(db, "bantin", sua.id), patch, { merge: true }));
        toast("Đã lưu bản tin."); dong();
      } catch (err) { nut.disabled = false; st.classList.add("err"); st.textContent = err && err.code === "permission-denied" ? "Máy chủ chưa cho sửa: quản lý cần dán luật bảo mật mới (firestore.rules) một lần." : "Chưa lưu được, kiểm tra mạng rồi thử lại."; }
      return;
    }
    try {
      await timed("Đăng bản tin", addDoc(collection(db, "bantin"), { muc: (el.querySelector('[name="tn-muc"]:checked') || {}).value || "tinlop", tieuDe, nd, anh, link,
        ghim: !!(el.querySelector("#tn-ghim") || {}).checked, tacGia: mail, tenTacGia: tenToi(), luc: Date.now() }));
      if (isAdmin) thongBaoTuDong("📢 Tin mới: " + tieuDe, `${nd.split(/\n+/)[0].slice(0, 200)}\nXem chi tiết trong mục Tin nổi bật.`);
      toast("Đã đăng bản tin."); dong(); location.hash = "#ban-tin";
    } catch (err) { nut.disabled = false; st.classList.add("err"); st.textContent = err && err.code === "permission-denied" ? "Máy chủ chưa cho đăng: quản lý cần dán luật bảo mật mới (firestore.rules) một lần." : "Chưa đăng được, kiểm tra mạng rồi thử lại."; }
  };
}
document.addEventListener("click", e => {
  if (e.target.closest("[data-dang-bai]")) { e.preventDefault(); moDangBai(); }
  else if (e.target.closest("[data-dang-tin]")) { e.preventDefault(); moDangTin(); }
  else if (e.target.closest("[data-top5]")) { setTimeout(() => { const h = $("#ql-top5-h"); if (h) h.scrollIntoView({ block: "start" }); }, 80); }
});

/* ---------- Trang Quản lý: học viên đi học · tiến độ · % đỗ ---------- */
let qlLoc = { cs: "", sx: "can", q: "", page: 0 };
const QL_PAGE_SIZE = 30;
let qlRosterError = "";
addEventListener("hashchange", () => {
  if (isAdmin && ["#duyet", "#ql-tong", "#ql-top5"].includes(location.hash)) renderQL();
});
function renderQL() {
  const box = $("#ql-tong"); if (!box || !isAdmin || deSau("duyet", renderQL)) return;
  const hom = todayVN(), d = new Date(hom + "T00:00:00Z"), thu2 = new Date(d.getTime() - ((d.getUTCDay() + 6) % 7) * 864e5).toISOString().slice(0, 10);
  const tatCa = roster.map(r => {
    const dd = diemdanhAll[r.id] || {}, t = thongKe(dd, r, feedbackAll[r.id]), p = progressAll[r.id] || {};
    const gt = tienDoGT(khoaCuaHv(r), p), giao = homework.filter(h => giaoCho(h, r)), nop = giao.filter(h => (p.baitap || {})[h.id]).length, nopBuoi = Object.keys(p.baitap || {}).filter(k => k.startsWith("buoi-") && p.baitap[k]).length;
    const tuan = Object.keys(dd).filter(k => k.slice(0, 10) >= thu2 && k.slice(0, 10) <= hom && coMat(dd[k])).length;
    return { r, t, gt, nop, giao: giao.length, nopBuoi, tuan };
  });
  const all = tatCa.filter(x => !dangNghi(x.r, hom)), soTam = tatCa.length - all.length;   // số liệu chung chỉ tính bạn đang đi học
  const coDL = all.filter(x => x.t.pass !== null), tb = a => a.length ? a.reduce((s, v) => s + v, 0) / a.length : null;
  const passTB = tb(coDL.map(x => x.t.pass)), attTB = tb(all.filter(x => x.t.att !== null).map(x => x.t.att));
  const diTuan = all.filter(x => x.tuan > 0).length, canNhac = all.filter(x => x.t.records28 && x.t.muc !== "ok").length, chuaDD = all.filter(x => !x.t.records28).length;
  const nhom = [["cao", "≥ 70%", x => x.t.pass >= 70], ["vua", "40–69%", x => x.t.pass >= 40 && x.t.pass < 70], ["thap", "< 40%", x => x.t.pass !== null && x.t.pass < 40], ["chua", "Chưa có dữ liệu", x => x.t.pass === null]]
    .map(([k, t, f]) => ({ k, t, n: all.filter(f).length }));
  const words = timTen(qlLoc.q).split(" ").filter(Boolean);
  const rows = tatCa.filter(x => (!qlLoc.cs || String(x.r.coso || "").includes(qlLoc.cs)) && words.every(w => timTen(x.r.ten).includes(w)))
    .sort((a, b) => Number(!!dangNghi(a.r, hom)) - Number(!!dangNghi(b.r, hom)) || (qlLoc.sx === "ten" ? soSanhTenHocVien(a.r, b.r)
      : qlLoc.sx === "do" ? (a.t.pass ?? 101) - (b.t.pass ?? 101)
      : qlLoc.sx === "it" ? a.t.co28 - b.t.co28
      : ({ bad: 0, warn: 1, ok: 2 }[a.t.records28 ? a.t.muc : "ok"] - { bad: 0, warn: 1, ok: 2 }[b.t.records28 ? b.t.muc : "ok"]) || (a.t.pass ?? 101) - (b.t.pass ?? 101)));
  const dangGo = document.activeElement && document.activeElement.id === "ql-q";
  const pages = Math.max(1, Math.ceil(rows.length / QL_PAGE_SIZE));
  qlLoc.page = Math.min(qlLoc.page, pages - 1);
  const visibleRows = rows.slice(qlLoc.page * QL_PAGE_SIZE, (qlLoc.page + 1) * QL_PAGE_SIZE);
  const bang = rows.length ? visibleRows.map(({ r, t, gt, nop, giao, nopBuoi, tuan }) => `<tr class="${t.records28 ? t.muc : ""}">
      <td data-l="Học viên"><div><b>${esc(r.ten)}</b>${chipNghi(r)}<span class="muted">${esc(r.chuongTrinh || r.lop || t.khoi)}${r.coso ? " · " + esc(r.coso) : ""}</span></div></td>
      <td data-l="Đi học" class="num"><div><b>${tuan}</b> buổi tuần này<span class="muted">${t.records28 ? t.co28 + " buổi / 4 tuần" : "chưa điểm danh"}${t.streak >= 2 ? ` · vắng liền ${t.streak}` : ""}</span></div></td>
      <td data-l="Chuyên cần" class="num"><div>${t.att === null ? "–" : Math.round(t.att * 100) + "%"}</div></td>
      <td data-l="Tiến độ"><div><div class="ql-bar"><i style="width:${gt && gt.tong ? Math.round(gt.xong / gt.tong * 100) : 0}%"></i></div><span class="muted num">${gt ? `${gt.xong}/${gt.tong} buổi` : "…"} · giờ ${t.gio}/${t.gioCan}</span></div></td>
      <td data-l="Bài tập" class="num"><div>${giao ? `${nop}/${giao} bài giao` : "Chưa giao bài"}${nopBuoi ? `<br>${nopBuoi} bài theo buổi` : ""}<span class="muted">${t.avg === null ? "chưa có điểm" : "TB " + nf1(t.avg)}</span></div></td>
      <td data-l="Dự báo đỗ"><div><span class="pill ${t.pass === null ? "" : t.muc}">${t.pass === null ? "Chưa đủ" : t.pass + "%"}</span></div></td>
      <td><button type="button" class="btn small" data-qlmsg="${esc(r.id)}">Tin PH</button> ${nutNghi(r)}</td></tr>`).join("")
    : `<tr><td colspan="7" class="muted" role="status">${roster.length ? "Không có học viên phù hợp bộ lọc." : qlRosterError || (window.__rosterReady ? "Chưa có học viên nào được duyệt." : "Đang tải danh sách học viên…")}</td></tr>`;
  box.innerHTML = `<h2 class="ql-h2" id="ql-tong-h">Học viên đi học · tiến độ · % đỗ</h2>
    <div class="ql-kpi">
      <div><span>Đang học</span><b class="num">${all.length}${soTam ? `<small> · ${soTam} tạm nghỉ</small>` : ""}</b></div>
      <div><span>Đi học tuần này</span><b class="num">${diTuan}<small>/${all.length}</small></b></div>
      <div><span>Chuyên cần 30 ngày</span><b class="num">${attTB === null ? "–" : Math.round(attTB * 100) + "%"}</b></div>
      <div class="hl"><span>% đỗ dự báo TB</span><b class="num">${passTB === null ? "–" : Math.round(passTB) + "%"}</b></div>
      <div class="${canNhac ? "warn" : ""}"><span>Cần nhắc</span><b class="num">${canNhac}</b></div>
    </div>
    ${chuaDD && window.__rosterReady && staffReady.has("attendance") ? `<p class="ql-thieu">⚠️ <b>${chuaDD}/${all.length} em</b> chưa có điểm danh nào trong 4 tuần, nên web chưa tính % đỗ và chuyên cần cho các em này. <a href="#diem-danh">Mở điểm danh →</a></p>` : ""}
    <div class="ql-pb" aria-label="Phân bố khả năng đỗ">${all.length ? nhom.filter(x => x.n).map(x => `<i class="${x.k}" style="flex:${x.n}" title="${x.t}: ${x.n} em"></i>`).join("") : "<i class='chua' style='flex:1'></i>"}</div>
    <p class="ql-pb-chu">${nhom.map(x => `<span class="${x.k}"><i></i>${x.t}: <b>${x.n}</b></span>`).join("")}</p>
    <div class="ql-loc">
      <label>Tìm<input id="ql-q" type="search" value="${esc(qlLoc.q)}" placeholder="Tên học viên" autocomplete="off"></label>
      <label>Cơ sở<select id="ql-cs"><option value="">Tất cả</option>${["Bình Phú", "Kim Quan", "Online"].map(c => `<option${qlLoc.cs === c ? " selected" : ""}>${c}</option>`).join("")}</select></label>
      <label>Xếp theo<select id="ql-sx">${[["can", "Cần nhắc trước"], ["do", "% đỗ thấp → cao"], ["it", "Đi học ít nhất"], ["ten", "Tên A–Z"]].map(([v, t]) => `<option value="${v}"${qlLoc.sx === v ? " selected" : ""}>${t}</option>`).join("")}</select></label>
    </div>
    <div class="ql-bang-w"><table class="ql-bang"><thead><tr><th>Học viên</th><th>Đi học</th><th>Chuyên cần</th><th>Tiến độ giáo trình</th><th>Bài tập</th><th>Dự báo đỗ</th><th></th></tr></thead><tbody>${bang}</tbody></table></div>
    ${rows.length > QL_PAGE_SIZE ? `<div class="ql-pagination" role="navigation" aria-label="Trang học viên"><button type="button" class="btn small" data-ql-page="prev" ${qlLoc.page === 0 ? "disabled" : ""}>Trang trước</button><span role="status">${qlLoc.page * QL_PAGE_SIZE + 1}–${Math.min(rows.length, (qlLoc.page + 1) * QL_PAGE_SIZE)} / ${rows.length} học viên</span><button type="button" class="btn small" data-ql-page="next" ${qlLoc.page === pages - 1 ? "disabled" : ""}>Trang sau</button></div>` : ""}
    <p class="muted ql-ghi">% đỗ là ước tính từ giờ học, chuyên cần và điểm bài tập — dùng để biết em nào cần kèm thêm, không phải cam kết với phụ huynh. "Tin PH" chép sẵn tin nhắn gửi Zalo phụ huynh.</p>`;
  if (!window.__rosterReady && !roster.length) {
    box.querySelectorAll(".ql-kpi b").forEach(e => e.textContent = "–");
    box.querySelector(".ql-pb-chu").textContent = "Đang tải danh sách học viên…";
  } else if (!staffReady.has("attendance") && !Object.keys(diemdanhAll).length) {
    box.querySelectorAll('.ql-kpi > div:nth-child(2) b,.ql-kpi > div:nth-child(3) b,.ql-kpi > div:nth-child(4) b,.ql-kpi > div:nth-child(5) b').forEach(e => e.textContent = "–");
    box.querySelector(".ql-pb-chu").textContent = "Đang tải điểm danh và tiến độ…";
    box.querySelectorAll(".ql-bang tbody tr:not(:has(td[colspan])) td:nth-child(2),.ql-bang tbody tr:not(:has(td[colspan])) td:nth-child(3),.ql-bang tbody tr:not(:has(td[colspan])) td:nth-child(6)").forEach(e => e.textContent = "Đang tải…");
  }
  if (roster.length) {
    const missing = k => !staffReady.has(k);
    const cells = selector => box.querySelectorAll(".ql-bang tbody tr:not(:has(td[colspan])) " + selector);
    if (missing("progress")) { cells("td:nth-child(4)").forEach(e => e.textContent = "Đang tải…"); cells("td:nth-child(5)").forEach(e => e.textContent = "Đang tải…"); }
    if (missing("feedback")) cells("td:nth-child(5) span").forEach(e => e.textContent = "Đang tải điểm…");
    if (["attendance", "progress", "feedback"].some(missing)) {
      box.querySelector('.ql-kpi > div:nth-child(4) b').textContent = "–";
      cells("td:nth-child(6)").forEach(e => e.textContent = "Đang tải…");
      box.querySelector(".ql-pb-chu").textContent = "Đang tải dữ liệu dự báo…";
    }
  }
  if (roster.length && !["roster", "attendance", "progress", "feedback"].every(k => staffSynced.has(k))) {
    const note = document.createElement("p"); note.className = "muted ql-sync-note"; note.setAttribute("role", "status");
    note.textContent = "Đang đồng bộ dữ liệu mới từ máy chủ…"; box.prepend(note);
  }
  const q = $("#ql-q"); q.oninput = () => { qlLoc.q = q.value; qlLoc.page = 0; renderQL(); };
  if (dangGo) { q.focus({ preventScroll: true }); q.setSelectionRange(q.value.length, q.value.length); }
  box.querySelectorAll('[data-ql-page]').forEach(button => button.onclick = () => {
    qlLoc.page += button.dataset.qlPage === "next" ? 1 : -1;
    renderQL(); cuonToi($("#ql-q"));
  });
  $("#ql-cs").onchange = e => { qlLoc.cs = e.target.value; qlLoc.page = 0; renderQL(); };
  $("#ql-sx").onchange = e => { qlLoc.sx = e.target.value; qlLoc.page = 0; renderQL(); };
  $$("#ql-tong [data-nghi]").forEach(b => b.onclick = () => moChoNghi(b.dataset.nghi));
  $$("#ql-tong [data-qlmsg]").forEach(b => b.onclick = () => { const x = tatCa.find(o => o.r.id === b.dataset.qlmsg); if (!x) return;
    const msg = tinNhanPhuHuynh(x.r, x.t);
    try { navigator.clipboard.writeText(msg).then(() => toast("Đã chép tin nhắn. Dán vào Zalo gửi phụ huynh."), () => moHop(`<h3>Tin nhắn phụ huynh</h3><textarea class="dd-msg" readonly rows="8">${esc(msg)}</textarea>`)); }
    catch (e) { moHop(`<h3>Tin nhắn phụ huynh</h3><textarea class="dd-msg" readonly rows="8">${esc(msg)}</textarea>`); } });
  renderTop5();
}
// Nén lại ảnh bài vẽ / bản tin đăng từ trước (ảnh lưu thẳng trong dữ liệu dạng data:image, lúc trước cho tới ~850KB)
const NEN_NGUONG = 380000;
let nenTT = "", nenDang = false; // trạng thái nén giữ ngoài khung vì khung tự vẽ lại mỗi khi một ảnh lưu xong
const baoNen = t => { nenTT = t; const e = $("#ql-nen-st"); if (e) e.textContent = t; };
const anhCanNen = () => [...BAIVE_DONG.map(b => ({ b, ks: "baive" })), ...BANTIN_DONG.map(b => ({ b, ks: "bantin" }))]
  .filter(({ b }) => b.id && !String(b.id).startsWith("seed-") && typeof b.anh === "string" && b.anh.startsWith("data:image/") && b.anh.length > NEN_NGUONG);
async function nenLaiAnhCu(nut) {
  const ds = anhCanNen(); if (!ds.length || nenDang) return toast("Không còn ảnh nào cần nén.");
  nenDang = true; nut.disabled = true; let xong = 0, loi = 0, bot = 0;
  for (const [i, { b, ks }] of ds.entries()) {
    baoNen(`Đang nén ${i + 1}/${ds.length}… đừng đóng trang.`);
    try {
      const blob = await (await fetch(b.anh)).blob(), moi = await nenAnh(new File([blob], "anh", { type: blob.type || "image/jpeg" }), ks === "bantin" ? 1100 : 1280, ks === "bantin" ? 300000 : 360000);
      if (moi.length >= b.anh.length * .9) continue; // nén không nhỏ đi đáng kể thì giữ nguyên
      await timed("Nén ảnh", setDoc(doc(db, ks, b.id), { anh: moi }, { merge: true }));
      xong++; bot += b.anh.length - moi.length;
    } catch (e) { loi++; }
  }
  nenDang = false;
  const kb = Math.round(bot * .75 / 1024);
  baoNen(`Đã nén ${xong} ảnh, web nhẹ bớt khoảng ${kb >= 1024 ? (kb / 1024).toFixed(1) + " MB" : kb + " KB"}.${loi ? ` ${loi} ảnh chưa nén được (kiểm tra mạng hoặc luật bảo mật), bấm lại để thử tiếp.` : ""}`); try { renderTop5(); } catch (e) {}
  toast(xong ? `Đã nén lại ${xong} ảnh cũ.` : loi ? "Chưa nén được ảnh nào, thử lại sau." : "Các ảnh đã đủ nhẹ, không cần nén thêm.", loi && !xong ? "err" : undefined);
}
function renderTop5() {
  // Top 5 đã bỏ (12/2026): mục Bài vẽ của lớp lấy bài từ Pinterest. XP các bạn đã nhận vẫn giữ nguyên.
  return;
  const box = $("#ql-top5"); if (!box || !isAdmin) return;
  const gan = BAIVE_DONG.filter(b => (Date.parse(todayVN()) - Date.parse(b.ngay || "2000-01-01")) / 864e5 <= 45).sort((a, b) => (b.luc || 0) - (a.luc || 0));
  const o = k => BAIVE_DONG.find(b => tuanNay(b) && b.hang === k);
  box.innerHTML = `<h2 class="ql-h2" id="ql-top5-h">Top 5 bài vẽ nổi bật tuần</h2>
    <details class="ui-help"><summary>Hướng dẫn chọn Top 5</summary><p class="muted">Chọn bài cho từng vị trí: bài đang ở vị trí đó sẽ tự xuống một bậc (Top 5 bị đẩy thì bỏ khỏi Top). Chỉ 5 bài này hiện ở mục "Bài vẽ nổi bật" trên trang chủ; sau 1 tuần tự chuyển sang Top tháng. Bài khác vẫn nằm ở mục "Bài vẽ học viên".</p></details>
    ${baiVeLoi ? `<p class="xh-loi">Máy chủ chưa cho đọc mục bài vẽ. Quản lý cần dán luật bảo mật mới (firestore.rules) một lần.</p>` : ""}
    <div class="tq5">${[1, 2, 3, 4, 5].map(k => { const b = o(k); return `<div class="t5-o h${k}">
      <span class="t5-so">TOP ${k}</span>${b ? `<img src="${esc(anhNhe(b.anh))}" alt="">` : `<span class="t5-trong">Trống</span>`}
      <select data-t5="${k}" aria-label="Chọn bài Top ${k}"><option value="">${b ? "— Bỏ khỏi Top —" : "Chọn bài…"}</option>${gan.map(x => `<option value="${esc(x.id)}"${b && b.id === x.id ? " selected" : ""}>${esc(x.hocVien)} · ${esc(x.loai)} · ${ngayVN(x.ngay)}</option>`).join("")}</select></div>`; }).join("")}</div>
    <p class="ql-art-actions"><button type="button" class="btn primary" data-dang-bai>+ Đăng bài vẽ mới</button> <span class="muted">${gan.length} bài trong 45 ngày</span></p>
    ${(n => n || nenTT ? `<p class="ql-nen"><button type="button" class="btn small" id="ql-nen-anh"${nenDang || !n ? " disabled" : ""}>🗜️ Nén lại ảnh cũ${n ? ` (${n} ảnh nặng)` : ""}</button><span class="muted" id="ql-nen-st">${esc(nenTT || "Thu nhỏ ảnh cũ để tải nhanh hơn.")}</span></p>` : "")(anhCanNen().length)}`;
  const nen = $("#ql-nen-anh"); if (nen) nen.onclick = () => nenLaiAnhCu(nen);
  $$("#ql-top5 [data-t5]").forEach(s => s.onchange = () => {
    const k = Number(s.dataset.t5), cu = o(k), id = s.value;
    (id ? datTop(id, k) : cu ? datTop(cu.id, 0) : Promise.resolve()).then(() => toast(id ? `Đã đặt Top ${k} tuần.` : `Đã bỏ Top ${k}.`)).catch(() => { toast("Chưa lưu được. Kiểm tra mạng hoặc luật bảo mật.", "err"); renderTop5(); });
  });
}
renderBanTin();
/* Bàn phím điện thoại: đo phần màn hình còn nhìn thấy để khung tin nhắn không bị bàn phím che */
(function vungNhin() {
  const vv = window.visualViewport; if (!vv) return;
  const dat = () => document.documentElement.style.setProperty("--vvh", Math.round(vv.height) + "px");
  vv.addEventListener("resize", dat); if (location.hash === "#lam-viec") dat();   // ngoài lúc nhắn tin, CSS đã có giá trị sẵn 100dvh
  const nd = $("#chat-nd");
  if (nd) nd.addEventListener("focus", () => [150, 450].forEach(t => setTimeout(() => { dat(); $("#f-chat").scrollIntoView({ block: "end" }); const m = $("#chat-msgs"); if (m) m.scrollTop = m.scrollHeight; }, t)));
})();
