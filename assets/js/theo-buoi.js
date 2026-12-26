// Giáo trình (trang #giao-trinh): mỗi môn chia chuyên đề → buổi. Mỗi buổi có kiến thức, bài trên lớp, bài về nhà, sổ lỗi.
// Nội dung ở data/buoi-mon.js. Tiến độ lưu trong tiendo/<gmail>:
//   buoi = { id: thời điểm } (chung mọi môn), dangMon = { mã môn: id buổi đang học }, soLoi = { id buổi: { mã lỗi: true } }.
import { MO_DAU, PHAN_BUOI } from "../../data/bai-tap-buoi.js?v=20261224a";
import { BUOI_MON, LOI } from "../../data/buoi-mon.js?v=20261224b";
import { taoCauHoi } from "./nho-lai.js?v=20261225a";
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// Trải các phần thành danh sách có số: buổi chính "1, 2…", khối mở rộng (tự chọn) "MR1, MR2…"
const nhoDS = new WeakMap();   // 64 học viên × 5 môn mà tính lại mỗi lần thì khựng: mỗi bộ chuyên đề chỉ trải một lần
export function danhSachBuoi(phan = PHAN_BUOI) {
  let chinh = 0, mr = 0;
  if (nhoDS.has(phan)) return nhoDS.get(phan);
  const ds = phan.flatMap(p => p.buoi.map(b => ({ ...b, phan: p.phan, ghiChu: p.ghiChu, tuChon: p.tuChon,
    so: p.tuChon ? "MR" + (++mr) : String(++chinh), nhan: p.tuChon ? "Mở rộng " + mr : "Buổi " + chinh })));
  nhoDS.set(phan, ds); return ds;
}
// Nội dung đầy đủ (đọc từ Firestore) thay cho khung công khai. Trả về false nếu tệp không đúng dạng.
export function hopLe(d) {
  return !!d && d.loai === "lvkv-giao-trinh-buoi" && !!d.mon && Object.keys(BUOI_MON).every(k => Array.isArray(d.mon[k]?.phan) && d.mon[k].phan.every(p => p.phan && Array.isArray(p.buoi) && p.buoi.every(b => b.id && b.ten)));
}
let dayDu = null;
export function napDayDu(d) { dayDu = hopLe(d) ? { ...Object.fromEntries(Object.entries(d.mon).map(([ma, m]) => [ma, themTuKhoa(ma, m)])), hhcb: ghepHHCB(d.mon.hhcb) } : null; return !!dayDu; }
// Từ khoá gắn bài vào chuyên đề nằm ở data/buoi-mon.js: tệp đã nạp từ trước để trống thì lấy ở đó
function themTuKhoa(ma, m) {
  return { ...m, phan: m.phan.map(p => ({ ...p, tuKhoa: p.tuKhoa || BUOI_MON[ma]?.phan.find(q => q.phan === p.phan)?.tuKhoa || "" })) };
}
// Hình hoạ cơ bản: buổi luôn lấy từ data/bai-tap-buoi.js, tệp đã nạp chỉ bổ sung phần kiến thức (nạp bản cũ cũng không làm lộ trình lùi lại)
function ghepHHCB(m) {
  const kt = Object.fromEntries(m.phan.flatMap(p => p.buoi).map(b => [b.id, b.kienThuc]));
  return { moDau: MO_DAU, phan: PHAN_BUOI.map(p => { const c = m.phan.find(x => x.phan === p.phan) || m.phan.find(x => x.phan === p.goc) || {};
    return { ...p, kienThuc: c.kienThuc || [], tuKhoa: p.tuKhoa ?? c.tuKhoa ?? "", buoi: p.buoi.map(b => kt[b.id] ? { ...b, kienThuc: kt[b.id] } : b) }; }) };
}
const monCua = ma => (dayDu && dayDu[ma]) || BUOI_MON[ma];
export const soBuoi = (ma, chinh = false) => (monCua(ma)?.phan || []).reduce((a, p) => a + (chinh && p.tuChon ? 0 : p.buoi.length), 0);
// Buổi này thuộc môn nào ("hhcb", "tuong", "mau"…)
export const maCuaBuoi = id => Object.keys(BUOI_MON).find(ma => danhSachBuoi(monCua(ma).phan).some(b => b.id === id)) || "";
// Bé Chì tra câu hỏi chuyên môn trong giáo trình: câu này thuộc chuyên đề nào, những ý kiến thức sát câu hỏi nhất. mas: các môn em được học
const khongDau = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();
const CHUNG = /^(điểm|hình cơ bản|hình tự do|đầu|nét|diện|tuyến|quan hệ|kiến trúc|mtcn|mỹ thuật công nghiệp|giới thiệu|nâng cao|nhịp|bình|lon)$/, BO_QUA = new Set("the nao sao cho dep em anh chi oi ve la gi cach lam de khi co khong nhu duoc phai nen va voi thi o can bi kho qua cua minh hay hoc buoi bai".split(" "));
const NHAM = / (kết quả|hiệu quả|trung bình|anh bình|thầy bình|bình phú|bình thường|bình luận|có mặt|mặt khác|mặt bằng|vắng mặt|bắt đầu) /g;   // chữ trùng từ khoá mà không hỏi về vẽ
export function traCuu(q, mas = Object.keys(BUOI_MON)) {
  const co = /[à-ỹđ]/i.test(q), chuan = t => ` ${(co ? String(t).normalize("NFC").toLowerCase() : khongDau(t)).split(/[^\p{L}\p{N}]+/u).filter(Boolean).join(" ")} `, s = chuan(q).replace(NHAM, "  "), tuong = / (tượng|tuong) /.test(s); let hay = null;
  // Gõ không dấu: "mat" là mắt, mặt hay mất đều được, nên từ một tiếng phải đứng sau chữ vẽ, phác, xương…
  const khop = k => { if (/^(nóng|lạnh)$/.test(k)) k = "màu " + k; const c = chuan(k); return s.includes(c) && (co || c.trim().includes(" ") || new RegExp(` (ve|phac|dung|xuong|ty le|ti le|khoi|cau tao|danh bong|phan)${c}`).test(s)) ? k.length : 0; };
  mas.filter(ma => monCua(ma)).forEach(ma => monCua(ma).phan.forEach((p, n) => { const kho = String(p.tuKhoa || ""), dacBiet = /[(^[]/.test(kho);
    let d = dacBiet ? (co && new RegExp(kho, "i").exec(s.trim()) ? 4 : 0) : Math.max(0, ...kho.split("|").filter(k => k && !CHUNG.test(k)).map(khop));
    if (d) d += (ma === "tuong") === tuong ? .5 : 0; if (d && (!hay || d > hay.d)) hay = { d, ma, n, p }; }));
  if (!hay) return null;
  const tu = khongDau(q).split(/[^a-z0-9]+/).filter(t => t && !BO_QUA.has(t)), y = (hay.p.kienThuc || []).filter(x => x.length > 1).map(([a, b], i) => { const ta = khongDau(a), chu = Array.isArray(b) ? b.join(", ") : String(b), tb = khongDau(chu); return { a, b: chu, i, d: tu.reduce((m, t) => m + (ta.includes(t) ? 2 : tb.includes(t) ? 1 : 0), 0) }; });
  return { ma: hay.ma, n: hay.n, phan: hay.p.phan, so: hay.p.buoi.length, buoi: hay.p.buoi[0]?.id, y: [...y].sort((a, b) => b.d - a.d || a.i - b.i).slice(0, 4).sort((a, b) => a.i - b.i).map(({ a, b }) => [a, b]), con: Math.max(0, y.length - 4) };
}
export const dangCua = (tienDo, ma) => ((tienDo || {}).dangMon || {})[ma] || (ma === "hhcb" ? (tienDo || {}).buoiDang || "" : "");
export function tomTat(ds, tienDo = {}) {
  const xong = tienDo.buoi || {}, chinh = ds.filter(b => !b.tuChon);
  return { lam: chinh.filter(b => xong[b.id]).length, tong: chinh.length, lamMR: ds.filter(b => b.tuChon && xong[b.id]).length,
    dang: ds.find(b => b.id === tienDo.buoiDang) || chinh.find(b => !xong[b.id]) || chinh.at(-1) };
}
// Tiến độ của một em theo các môn được cấp (mon: [{ ma, khoa }]): dùng chung cho Tổng quan của học viên và bảng Quản lý. Buổi tự chọn không tính.
export function tienDoMon(mon, td = {}) {
  const ds = mon.filter(m => monCua(m.ma)).map(m => { const t = tomTat(danhSachBuoi(monCua(m.ma).phan), { buoi: td.buoi || {}, buoiDang: dangCua(td, m.ma) }); return { ma: m.ma, ten: m.khoa.split(" · ")[0], xong: t.lam, tong: t.tong, dang: t.dang }; });
  return { mon: ds, xong: ds.reduce((a, m) => a + m.xong, 0), tong: ds.reduce((a, m) => a + m.tong, 0) };
}
// Lộ trình một môn dựng thẳng từ giáo trình: mỗi chuyên đề mấy buổi, rơi vào tuần nào nếu học moiTuan buổi một tuần. Chuyên đề tự chọn không tính tuần.
export function loTrinhMon(ma, moiTuan = 3, td = null) {
  const phan = monCua(ma)?.phan || []; let dem = 0; const xong = (td || {}).buoi || {}, dang = td ? tomTat(danhSachBuoi(phan), { buoi: xong, buoiDang: dangCua(td, ma) }).dang?.id : "";
  const ds = phan.map(p => { const n = p.buoi.length, o = { ten: p.phan, ghiChu: p.ghiChu || "", tuChon: !!p.tuChon, so: n, xong: p.buoi.filter(b => xong[b.id]).length, dang: p.buoi.some(b => b.id === dang) }; if (p.tuChon) return o;
    const tu = Math.floor(dem / moiTuan) + 1; dem += n; return { ...o, tu, den: Math.ceil(dem / moiTuan) }; });
  return { ds, tong: dem, tuan: Math.ceil(dem / moiTuan), xong: ds.filter(x => !x.tuChon).reduce((a, x) => a + x.xong, 0) };
}
// Mỗi buổi 2 bài: trên lớp và về nhà. Bài nộp nằm chung với mục Bài tập: tiendo.baitap["buoi-<id>-lop"], ["buoi-<id>-nha"].
export const maNop = (id, loai) => `buoi-${id}-${loai}`;
const MOC_NOP = Date.parse("2026-12-23T12:00:00+07:00");   // buổi đánh dấu xong trước khi có luật nộp đủ bài: vẫn tính là đủ
export function baiChuyenDe(p, td = {}) {
  const nop = td.baitap || {}, thieu = [];
  p.buoi.forEach(b => { const v = (td.buoi || {})[b.id]; if (v === true || (v && v < MOC_NOP)) return; ["lop", "nha"].forEach(l => { if (!nop[maNop(b.id, l)]) thieu.push({ ...b, loai: l }); }); });
  return { can: p.buoi.length * 2, co: p.buoi.length * 2 - thieu.length, thieu };
}
// Chuyên đề thứ n còn khoá thì trả về chuyên đề trước chưa nộp đủ; mở rồi thì null.
// Đang học tới đâu thì không khoá lùi lại; giáo viên mở tay bằng moTay[id buổi đầu của chuyên đề].
export function khoaChuyenDe(phan, n, td = {}, moTay = {}) {
  const dung = p => p.buoi.some(b => (td.buoi || {})[b.id] || td.buoiDang === b.id || ["lop", "nha"].some(l => (td.baitap || {})[maNop(b.id, l)]));
  const truoc = phan.slice(0, n).filter(p => !p.tuChon).at(-1); if (!truoc) return null;
  if (moTay[phan[n].buoi[0].id] || dung(phan[n]) || (!phan[n].tuChon && phan.slice(n + 1).some(p => !p.tuChon && dung(p)))) return null;
  const d = baiChuyenDe(truoc, td); return d.thieu.length ? { phan: truoc.phan, ...d } : null;
}
// Đếm lỗi trong các buổi của môn: [{ ...lỗi, so, buoi: [id] }], cùng số thì lỗi hình và bố cục đứng trước
export function demLoi(soLoi = {}, ds = null) {
  const ids = ds ? new Set(ds.map(b => b.id)) : null;
  return LOI.map(l => { const buoi = Object.keys(soLoi).filter(id => (!ids || ids.has(id)) && soLoi[id] && soLoi[id][l.ma]); return { ...l, so: buoi.length, buoi }; })
    .filter(l => l.so).sort((a, b) => b.so - a.so || (b.uuTien ? 1 : 0) - (a.uuTien ? 1 : 0));
}

// lt: bài lý thuyết tự thêm trên web [{ id, ten }] → gắn vào chuyên đề có từ khoá khớp tên (hiện là "Đọc thêm" trong buổi)
export function taoTheoBuoi(box, { nutNop, nop, ghiNop, nutChua, moChuyenDe, danhDauDang, ghiLoi, cuonToi, veLT, suaLT }) {
  let ma = "", mon = null, ds = [], mo = null, xemSo = false, xemKT = -1, tt = { tienDo: {}, giaoVien: false, quanLy: false, lop: [], lt: [] };
  const hoa = t => t.charAt(0).toUpperCase() + t.slice(1);
  const dongY = ([a, b]) => {
    const buoc = Array.isArray(b) ? b : String(b).split(" → ");
    if (Array.isArray(b) || buoc.length >= 4) return `<li class="co-buoc"><b>${esc(a)}:</b><ol>${buoc.map(x => `<li>${esc(hoa(x))}</li>`).join("")}</ol></li>`;
    return `<li><b>${esc(a)}:</b> ${esc(b)}</li>`;
  };
  const nhaHTML = n => n.length > 1
    ? `<ol class="tbuoi-nha">${n.map(s => { const i = s.indexOf(": "); return i > 0 ? `<li><b>${esc(s.slice(0, i))}:</b> ${esc(s.slice(i + 2))}</li>` : `<li>${esc(s)}</li>`; }).join("")}</ol>` : `<p class="tbuoi-de">${esc(n[0])}</p>`;
  // Mục chỉ có tên (["Xương"]) là tiêu đề nhóm, các mục sau nằm trong nhóm đó
  const nhomKT = ds => { const n = []; ds.forEach(x => { if (x.length === 1) n.push({ ten: x[0], y: [] }); else { if (!n.length) n.push({ ten: "", y: [] }); n.at(-1).y.push(x); } });
    return n.filter(g => g.y.length).map(g => `${g.ten ? `<h3>${esc(g.ten)}</h3>` : ""}<ul>${g.y.map(dongY).join("")}</ul>`).join(""); };
  // Trang kiến thức: phần riêng của chuyên đề đứng trước, ý đã có nguyên văn ở chuyên đề trước gom vào "Nhắc lại phần chung" cho đỡ dài
  const veKT = p => { const cu = new Set(mon.phan.slice(0, mon.phan.indexOf(p)).flatMap(x => (x.kienThuc || []).map(y => JSON.stringify(y)))), lap = y => y.length > 1 && cu.has(JSON.stringify(y)), ds = p.kienThuc || [], n = ds.filter(lap).length, doc = docThem(p), rieng = nhomKT(ds.filter(y => !lap(y))) + doc.map(baiDoc).join("");
    return rieng + (n ? `<details class="tbuoi-doc"${rieng ? "" : " open"}><summary>🔁 Nhắc lại phần chung (${n} ý)</summary><div class="tbuoi-ltnd">${nhomKT(ds.filter(y => y.length === 1 || lap(y)))}</div></details>` : ""); };
  const $ = s => box.querySelector(s);
  // Bài tự thêm: duyệt chuyên đề từ cuối lên để "toàn thân" khớp trước "thân"
  // Mỗi môn chỉ dựng từ khoá một lần và nhớ bài nào thuộc chuyên đề nào, không dò lại ở mỗi lần bấm
  let khop = { phan: null };
  const phanCuaLT = l => {
    if (khop.phan !== mon.phan) khop = { phan: mon.phan, re: [...mon.phan].reverse().filter(p => p.tuKhoa).map(p => [p, new RegExp(p.tuKhoa, "i")]), nho: new Map() };
    if (!khop.nho.has(l.ten)) khop.nho.set(l.ten, khop.re.find(([, re]) => re.test(l.ten))?.[0]);
    return khop.nho.get(l.ten);
  };
  const docThem = p => tt.lt.filter(l => phanCuaLT(l) === p);
  // Bài đọc thêm để trống, mở ra mới dựng nội dung (napDoc). Đang mở mà trang vẽ lại thì vẫn mở.
  const docMo = new Set(), daVe = new WeakMap();
  const gan = (el, html) => { if (daVe.get(el) === html) return false; el.innerHTML = html; daVe.set(el, html); return true; };   // chữ không đổi thì không đụng vào trang
  const napDoc = d => { if (d.open) gan(d.querySelector(".tbuoi-ltnd"), veLT(d.dataset.doc)); };
  const moLaiDoc = () => box.querySelectorAll("details[data-doc]").forEach(d => { if (docMo.has(d.dataset.doc)) d.open = true; napDoc(d); });
  const baiDoc = (l, _, ds) => `<details class="tbuoi-doc" data-doc="${esc(l.id)}"${ds?.length === 1 ? " open" : ""}><summary>📘 ${esc(l.ten)}</summary><div class="tbuoi-ltnd"></div>${tt.quanLy ? `<button type="button" class="btn small" data-tbuoi-sua="${esc(l.id)}">Sửa bài này</button>` : ""}</details>`;

  // Nhớ lại nhanh: giữ câu đang làm khi trang vẽ lại vì có dữ liệu mới
  let nho = null;
  const KHO_SAI = "lvkv-nho-sai", docSai = () => { try { return JSON.parse(localStorage.getItem(KHO_SAI)) || []; } catch (e) { return []; } };
  const ghiSai = (id, dung) => { try { localStorage.setItem(KHO_SAI, JSON.stringify([...docSai().filter(x => x !== id), ...(dung ? [] : [id])].slice(-60))); } catch (e) {} };
  const veNho = (b, i, dl, xong) => {
    if (nho?.id !== b.id) nho = { id: b.id, cau: taoCauHoi(ds, i, { xong, sai: docSai(), loi: dl[0] || null, LOI }), i: 0, chon: "", dung: 0, mo: false };
    const { cau } = nho, c = cau[nho.i], hoa1 = t => esc(hoa(t)); if (!cau.length) return "";
    return `<details class="tbuoi-nho"${nho.mo ? " open" : ""}><summary><span>🧠 Nhớ lại nhanh trước khi vẽ</span><small class="num">${c ? `${cau.length} câu` : `đúng ${nho.dung}/${cau.length}`}</small></summary><div class="tbuoi-nho-o" tabindex="-1">${c
      ? `<p><b>${esc(c.hoi)}</b></p><div class="tbuoi-dap">${c.dap.map((d, k) => `<button type="button" data-tbuoi-dap="${k}"${nho.chon ? ` disabled class="${d === c.dung ? "dung" : d === nho.chon ? "sai" : ""}"` : ""}>${nho.chon ? (d === c.dung ? "✓ " : d === nho.chon ? "✕ " : "") : ""}${hoa1(d)}</button>`).join("")}</div>
        ${nho.chon ? `<p role="status">${nho.chon === c.dung ? "Đúng rồi." : `Chưa đúng. Đáp án: ${esc(c.dung)}`}</p><div class="tbuoi-nho-nut"><button type="button" class="btn small primary" data-tbuoi-cau>${nho.i + 1 < cau.length ? "Câu tiếp" : "Xong"}</button>${c.buoi && nho.chon !== c.dung ? `<button type="button" class="btn small" data-tbuoi="${esc(c.buoi)}">Xem lại ${esc(c.nhan.toLowerCase())}</button>` : ""}</div>` : ""}`
      : `<p role="status">Đúng <b class="num">${nho.dung}/${cau.length}</b> câu. ${nho.dung === cau.length ? "Nhớ tốt, vào vẽ thôi." : "Câu sai buổi sau hỏi lại, để ý kỹ lúc vẽ nhé."}</p>`}</div></details>`;
  };

  function khung() {
    const md = mon.moDau || MO_DAU;
    box.innerHTML = `<details class="card tbuoi-mo"><summary><span><span class="eyebrow">Cách học</span><strong>${esc(md.tieuDe)}</strong></span><i aria-hidden="true">+</i></summary>
        <p class="tbuoi-loi">${esc(md.loi || "")}</p>
        <div class="tbuoi-muc">${(md.muc || []).map(m => `<div><h3>${esc(m.ten)}</h3><${m.soThuTu ? "ol" : "ul"}>${m.y.map(dongY).join("")}</${m.soThuTu ? "ol" : "ul"}></div>`).join("")}</div><div class="tbuoi-chua-gan"></div></details>
      <div class="tbuoi-goiy"></div>
      <div class="tbuoi-tom"></div>
      <div class="tbuoi-luoi"><details class="tbuoi-ds"><summary>Danh sách buổi</summary><div class="tbuoi-ds-trong"></div></details><article class="lesson tbuoi-bai" tabindex="-1" aria-live="polite"></article></div>
      <details class="card tbuoi-lop" hidden><summary><span><strong>Cả lớp đang ở đâu</strong> <span class="muted num" data-tl-so></span></span><i aria-hidden="true">+</i></summary><label class="tbuoi-tim">Tìm tên học viên<input type="search" placeholder="Gõ tên, ví dụ: An" autocomplete="off"></label><div class="tbuoi-lop-ds"></div></details>`;
    const tim = $(".tbuoi-tim input"); tim.value = timTen; tim.oninput = () => { timTen = tim.value; locTen(); };
    $(".tbuoi-ds").open = matchMedia("(min-width:861px)").matches;
  }

  function veSoLoi(soLoi) {
    const dl = demLoi(soLoi, ds);
    return `<p class="eyebrow">Sổ lỗi</p><h2>Sổ lỗi của em</h2>
      <p class="muted">Học xong buổi nào, tích lỗi bài mình mắc ở cuối trang buổi đó. Lỗi hình và bố cục sửa trước, sắc độ và nét sau.</p>
      ${dl.length ? `<ol class="tbuoi-soloi">${dl.map(l => `<li class="${l.uuTien ? "uu" : ""}"><b>${esc(l.ten)}</b> <span class="num">${l.so} buổi</span>${l.uuTien ? ' <span class="tbuoi-uu">Sửa trước</span>' : ""}
        <p><b>Cách sửa:</b> ${esc(l.sua)}</p><p class="muted">Ở: ${l.buoi.map(id => { const b = ds.find(x => x.id === id); return b ? `<button type="button" class="lk" data-tbuoi="${esc(id)}">${esc(b.nhan)}</button>` : ""; }).join(", ")}</p></li>`).join("")}</ol>`
        : `<p>Chưa ghi lỗi nào.</p>`}`;
  }

  // Giáo viên, quản lý: lỗi của cả lớp (học viên tự tích). id = null: gộp mọi buổi của môn
  const loiLop = id => LOI.map(l => ({ ...l, ai: tt.lop.map(h => ({ ten: h.ten, n: ds.filter(b => (!id || b.id === id) && ((h.tienDo.soLoi || {})[b.id] || {})[l.ma]).length })).filter(x => x.n).sort((a, b) => b.n - a.n) }));
  const veLoiLop = id => { const co = loiLop(id).filter(l => l.ai.length).sort((a, b) => b.ai.length - a.ai.length || (b.uuTien ? 1 : 0) - (a.uuTien ? 1 : 0));
    return co.length ? `<ol class="tbuoi-soloi">${co.map(l => `<li><b>${esc(l.ten)}</b> <span class="num">${l.ai.length} em</span>${l.uuTien ? ' <span class="tbuoi-uu">Sửa trước</span>' : ""}<p>${l.ai.map(x => esc(x.ten) + (id ? "" : ` (${x.n} buổi)`)).join(", ")}</p><p class="muted"><b>Cách sửa:</b> ${esc(l.sua)}</p></li>`).join("")}</ol>` : `<p>Chưa em nào ghi lỗi${id ? " ở buổi này" : ""}.</p>`; };
  let timTen = "";
  const boDau = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().trim();
  const locTen = () => { const q = boDau(timTen); let n = 0; box.querySelectorAll(".tbuoi-lop-ds li").forEach(li => { li.hidden = !!q && !boDau(li.querySelector("b").textContent).includes(q); if (!li.hidden) n++; }); const k = $(".tbuoi-khong"); if (k) k.hidden = n > 0; };
  const veNopLop = b => { const ai = tt.lop.filter(h => ["lop", "nha"].some(l => (h.tienDo.baitap || {})[maNop(b.id, l)]));
    return `<div class="tbuoi-khoi"><h3>Bài đã nộp buổi này</h3>${ai.length ? `<ul class="tbuoi-danop">${ai.map(h => `<li><b>${esc(h.ten)}</b>${[["lop", "Trên lớp"], ["nha", "Về nhà"]].map(([l, t]) => (h.tienDo.baitap || {})[maNop(b.id, l)] ? ` · ${t} ✓ ${nutChua(h.uid, maNop(b.id, l))}` : ` · <span class="muted">${t}: chưa nộp</span>`).join("")}</li>`).join("")}</ul>` : `<p class="muted">Chưa em nào nộp.</p>`}</div>`; };
  // Giáo viên: em đang ở chuyên đề nào, nộp được mấy bài, chuyên đề sau có đang khoá không
  const veTienDoCD = (h, td2) => { const dang = tomTat(ds, td2).dang, n = mon.phan.findIndex(p => p.phan === dang.phan), sau = mon.phan.findIndex((p, i) => i > n && !p.tuChon), d = baiChuyenDe(mon.phan[n], td2), dk = [n, sau].find(i => i > 0 && khoaChuyenDe(mon.phan, i, td2, h.moTay || {}));
    return ` · ${esc(dang.phan)}: ${d.co}/${d.can} bài${dk ? ` <button type="button" class="btn small" data-tbuoi-mo="${esc(h.uid)}|${esc(mon.phan[dk].buoi[0].id)}">Mở sớm: ${esc(mon.phan[dk].phan)}</button>` : ""}`; };
  function ve() {
    if (!mon) return;
    const { giaoVien, lop } = tt, td = tt.tienDo || {}, tienDo = { buoi: td.buoi || {}, baitap: td.baitap || {}, buoiDang: dangCua(td, ma) }, khoa = n => giaoVien ? null : khoaChuyenDe(mon.phan, n, tienDo, tt.moTay || {}), xong = tienDo.buoi, soLoi = td.soLoi || {}, t = tomTat(ds, tienDo);
    if (!mo) mo = t.dang.id;
    const i = Math.max(0, ds.findIndex(b => b.id === mo)), b = ds[i], pt = t.tong ? Math.round(t.lam / t.tong * 100) : 0, dang = tienDo.buoiDang === b.id;
    const phanKT = mon.phan.map(p => (p.kienThuc || []).length || docThem(p).length), kt = phanKT[xemKT] ? mon.phan[xemKT] : null;   // chuyên đề có trang kiến thức riêng
    const dl = demLoi(soLoi, ds), cu = $(".tbuoi-ds").open ? $(".tbuoi-ds-trong").scrollTop : 0;   // danh sách đang gập thì khỏi đo, đo là máy phải xếp lại cả trang
    gan($(".tbuoi-goiy"), giaoVien ? "" : tt.goiY || "");
    gan($(".tbuoi-tom"), giaoVien ? `<p class="muted">Anh chị đang xem như học viên. Tiến độ của cả lớp ở cuối trang.</p><button class="btn small" type="button" data-tbuoi-so aria-pressed="${xemSo}">📒 Sổ lỗi cả lớp</button>` : `<div class="tbuoi-so"><b>${t.lam}/${t.tong} buổi${t.lamMR ? ` · ${t.lamMR} mở rộng` : ""}</b>
      <div class="tbuoi-thanh" role="progressbar" aria-label="Buổi đã xong" aria-valuemin="0" aria-valuemax="${t.tong}" aria-valuenow="${t.lam}"><i style="width:${pt}%"></i></div></div>
      <button class="btn small" type="button" data-tbuoi="${esc(t.dang.id)}">Học tiếp: ${esc(t.dang.nhan)} →</button>
      <button class="btn small" type="button" data-tbuoi-so aria-pressed="${xemSo}">📒 Sổ lỗi${dl.length ? `: ${esc(dl[0].ten)} ×${dl[0].so}` : ""}</button>`);
    gan($(".tbuoi-ds-trong"), mon.phan.map((p, n) => `<h3>${esc(p.phan)} <small class="num">${khoa(n) ? "🔒 " : ""}${giaoVien ? `${p.buoi.length} buổi` : `${baiChuyenDe(p, tienDo).co}/${p.buoi.length * 2} bài`}${p.ghiChu ? ` · ${esc(p.ghiChu)}` : ""}</small></h3><div class="lesson-nav">${phanKT[n] ? `<button type="button" class="tbuoi-nutkt" data-tbuoi-kt="${n}"${!xemSo && xemKT === n ? ' aria-current="true"' : ""}><span aria-hidden="true">📘</span><span>Kiến thức</span></button>` : ""}${ds.filter(x => x.phan === p.phan).map(x =>
      `<button type="button" data-tbuoi="${esc(x.id)}"${!xemSo && !kt && x.id === b.id ? ' aria-current="true"' : ""}><span class="tick${xong[x.id] ? " done" : ""}"></span><span class="num tbuoi-stt">${x.so}</span><span>${esc(x.ten)}${xong[x.id] ? '<span class="tbuoi-an"> (đã làm)</span>' : ""}</span>${tienDo.buoiDang === x.id ? '<span class="tbuoi-dang">Đang học</span>' : ""}</button>`).join("")}</div>`).join(""));
    if (cu) $(".tbuoi-ds-trong").scrollTop = cu;
    // Quản lý: bài tự thêm chưa khớp chuyên đề nào (học viên không thấy)
    const chuaGan = tt.quanLy ? tt.lt.filter(l => !phanCuaLT(l)) : [];
    gan($(".tbuoi-chua-gan"), chuaGan.length ? `<h3>Bài tự thêm chưa gắn chuyên đề (chỉ quản lý thấy)</h3><p class="muted">Đổi tên bài có từ khoá của chuyên đề thì bài tự vào đúng chỗ.</p>${chuaGan.map(baiDoc).join("")}` : "");
    let noi = ""; if (xemSo) noi = giaoVien ? `<p class="eyebrow">Sổ lỗi</p><h2>Sổ lỗi cả lớp</h2><p class="muted">Học viên tích lỗi ở cuối mỗi buổi, web gộp lại ở đây. Lỗi nhiều em mắc nhất đứng đầu.</p>${veLoiLop(null)}` : veSoLoi(soLoi);
    else if (kt) { const dauP = ds.find(x => x.phan === kt.phan);
      noi = `<p class="eyebrow">Kiến thức chuyên đề</p><h2>${esc(kt.phan)}</h2><p class="muted">Đọc phần này trước, rồi vẽ ${kt.buoi.length} buổi. Mỗi buổi nộp 1 bài trên lớp, 1 bài về nhà: đủ ${kt.buoi.length * 2} bài mới lên chuyên đề sau.</p>
        <div class="tbuoi-khoi tbuoi-kt">${veKT(kt)}</div>
        ${dauP ? `<div class="tbuoi-chuyen"><span></span><button class="btn small primary" type="button" data-tbuoi="${esc(dauP.id)}">Vào ${esc(dauP.nhan.toLowerCase())}: ${esc(dauP.ten)} →</button></div>` : ""}`; }
    else if (khoa(mon.phan.findIndex(p => p.phan === b.phan))) { const n = mon.phan.findIndex(p => p.phan === b.phan), k = khoa(n);
      noi = `<p class="eyebrow">${esc(b.phan)}</p><h2>🔒 ${esc(b.nhan)}: ${esc(b.ten)}</h2>
        <p>Em nộp đủ bài của chuyên đề <b>${esc(k.phan)}</b> rồi mới học chuyên đề này. Đã nộp <b class="num">${k.co}/${k.can}</b> bài, còn thiếu:</p>
        <ul class="tbuoi-thieu">${k.thieu.map(x => `<li><button type="button" class="lk" data-tbuoi="${esc(x.id)}">${esc(x.ten)}</button> · ${x.loai === "lop" ? "bài trên lớp" : "bài về nhà"}</li>`).join("")}</ul>
        ${phanKT[n] ? `<p><button class="btn small" type="button" data-tbuoi-kt="${n}">📘 Xem trước kiến thức: ${esc(b.phan)}</button></p>` : ""}
        <p class="muted">Em đã học phần trước ở lớp rồi thì nhờ anh chị mở giúp.</p>`; }
    else {
      const nP = mon.phan.findIndex(p => p.phan === b.phan), ktB = b.kienThuc || [], loiB = soLoi[b.id] || {};
      noi = `<p class="eyebrow">${esc(b.phan)}${b.ghiChu ? ` · ${esc(b.ghiChu)}` : ""}</p><h2>${esc(b.nhan)}: ${esc(b.ten)}</h2>
        ${veNho(b, i, dl, xong)}
        ${phanKT[nP] ? `<p><button class="btn small" type="button" data-tbuoi-kt="${nP}">📘 Kiến thức: ${esc(b.phan)}</button></p>` : ""}
        ${ktB.length ? `<div class="tbuoi-khoi tbuoi-kt"><h3>Kiến thức cần nắm</h3><ul>${ktB.map(dongY).join("")}</ul></div>` : ""}
        ${b.lop ? `<div class="tbuoi-khoi"><h3>Bài trên lớp</h3>${Array.isArray(b.lop) ? `<ul>${b.lop.filter(x => x[1]).map(dongY).join("")}</ul>` : `<p>${esc(b.lop)}</p>`}</div>
        <div class="tbuoi-khoi nha"><h3>Bài về nhà</h3>${nhaHTML(b.nha)}</div>${b.luuY && b.luuY.length ? `<div class="tbuoi-khoi"><h3>Lưu ý</h3><ul>${b.luuY.map(dongY).join("")}</ul></div>` : ""}` : `<p class="muted">Nội dung buổi này đang được cập nhật. Em hỏi anh chị bài trên lớp và bài về nhà nhé.</p>`}
        ${giaoVien ? veNopLop(b) + `<div class="tbuoi-khoi loi"><h3>Sổ lỗi buổi này</h3><p class="muted">Học viên tự tích ở đây: ${LOI.map(l => esc(l.ten.toLowerCase())).join(", ")}.</p>${veLoiLop(b.id)}</div>` : `<div class="tbuoi-khoi tbuoi-nop"><h3>Nộp bài vào Drive của lớp</h3>${[["lop", "Bài trên lớp"], ["nha", "Bài về nhà"]].map(([l, t]) => `<div class="tbuoi-nop-o" data-o="${l}"><b>${t}</b>${nutNop(maNop(b.id, l))}</div>`).join("")}
          <p class="muted">Chuyên đề ${esc(b.phan)}: đã nộp ${baiChuyenDe(mon.phan[nP], tienDo).co}/${mon.phan[nP].buoi.length * 2} bài. Nộp đủ mới lên chuyên đề sau.</p></div>
        <div class="tbuoi-khoi loi"><h3>Sổ lỗi buổi này</h3><p class="muted">Bài của em mắc lỗi nào thì tích vào. Hình và bố cục sửa trước.</p>
          <div class="tbuoi-loi-ds">${LOI.map(l => `<button type="button" class="tbuoi-chip${l.uuTien ? " uu" : ""}" data-tbuoi-loi="${l.ma}" aria-pressed="${!!loiB[l.ma]}">${loiB[l.ma] ? "✓ " : ""}${esc(l.ten)}</button>`).join("")}</div>
          ${LOI.filter(l => loiB[l.ma]).map(l => `<p class="tbuoi-sua"><b>${esc(l.ten)}:</b> ${esc(l.sua)}</p>`).join("")}</div>
        <div class="tbuoi-nut"><button class="btn" type="button" data-tbuoi-dang aria-pressed="${dang}">${dang ? "✓ Đang học buổi này" : "Đang học buổi này"}</button></div>`}
        <div class="tbuoi-chuyen">${i ? `<button class="btn small" type="button" data-tbuoi="${esc(ds[i - 1].id)}">← ${esc(ds[i - 1].nhan)}</button>` : "<span></span>"}${ds[i + 1] ? `<button class="btn small" type="button" data-tbuoi="${esc(ds[i + 1].id)}">${esc(ds[i + 1].nhan)} →</button>` : ""}</div>`;
    }
    gan($(".tbuoi-bai"), noi); moLaiDoc();
    const lb = $(".tbuoi-lop"); lb.hidden = !giaoVien;
    if (giaoVien) $("[data-tl-so]").textContent = `· ${lop.length} học viên`;
    if (giaoVien && lb.open) veLop();
  }
  // Bảng cả lớp (hơn 60 em) nằm cuối trang, đang gập thì chưa dựng
  function veLop() {
    const { lop } = tt; if (gan($(".tbuoi-lop-ds"), `<p class="muted">Học viên tự đánh dấu và tự ghi lỗi, anh chị vẫn kiểm tra bài thật ở đầu buổi.</p>${lop.length ? `<ul>${lop.map(h => { const hd = h.tienDo || {}, td2 = { buoi: hd.buoi || {}, baitap: hd.baitap || {}, buoiDang: dangCua(hd, ma) }, s = tomTat(ds, td2), co = s.lam || s.lamMR || td2.buoiDang || ds.some(x => td2.baitap[maNop(x.id, "lop")] || td2.baitap[maNop(x.id, "nha")]), l2 = demLoi(hd.soLoi || {}, ds).slice(0, 2);
      return `<li><b>${esc(h.ten)}</b><span class="muted">${co ? esc(s.dang.nhan + " – " + s.dang.ten) : "Chưa đánh dấu"}${veTienDoCD(h, td2)}${l2.length ? ` · lỗi: ${l2.map(l => esc(l.ten) + " ×" + l.so).join(", ")}` : ""}</span><span class="num">${s.lam}/${s.tong}</span></li>`; }).join("")}</ul><p class="muted tbuoi-khong" hidden>Không có tên này.</p>` : `<p class="muted">Chưa có học viên.</p>`}`)) locTen();
  }
  // Máy tính: danh sách và nội dung nằm cạnh nhau, chỉ cuộn khi đầu bài đang khuất; điện thoại: gập danh sách rồi cuộn tới bài
  const xemChiTiet = () => {
    const rong = matchMedia("(min-width:861px)").matches; if (!rong) $(".tbuoi-ds").open = false;
    ve(); const bai = $(".tbuoi-bai"); bai.focus({ preventScroll: true });
    const top = bai.getBoundingClientRect().top;
    if (!rong || top < 70 || top > innerHeight * 0.5) cuonToi(bai);
    if (rong) $(".tbuoi-ds-trong [aria-current]")?.scrollIntoView({ block: "nearest" });
  };
  const guiNop = (hid, files) => { const m = /^buoi-(.+)-(lop|nha)$/.exec(hid), b = m && ds.find(x => x.id === m[1]); if (b) nop(hid, files, `${b.ten} (${m[2] === "lop" ? "trên lớp" : "về nhà"})`); };
  box.addEventListener("change", e => { const i = e.target.closest("[data-nd]"); if (i && i.files.length) guiNop(i.dataset.nd, i.files); });
  box.addEventListener("click", e => {
    const n = e.target.closest("button"); if (!n || !box.contains(n)) return;
    if (n.dataset.tbuoiDap) { const c = nho.cau[nho.i]; nho.mo = true; nho.chon = c.dap[+n.dataset.tbuoiDap]; if (nho.chon === c.dung) nho.dung++; if (c.buoi) ghiSai(c.buoi, nho.chon === c.dung); ve(); $("[data-tbuoi-cau]")?.focus({ preventScroll: true }); }
    else if ("tbuoiCau" in n.dataset) { nho.i++; nho.chon = ""; ve(); $(".tbuoi-nho-o")?.focus({ preventScroll: true }); }
    else if (n.dataset.tbuoi) { mo = n.dataset.tbuoi; xemSo = false; xemKT = -1; xemChiTiet(); }
    else if (n.dataset.tbuoiKt) { xemKT = +n.dataset.tbuoiKt; xemSo = false; xemChiTiet(); }
    else if ("tbuoiSo" in n.dataset) { xemSo = !xemSo; xemChiTiet(); }
    else if (n.dataset.tbuoiLoi) { const k = n.dataset.tbuoiLoi; ghiLoi(mo, k, !((tt.tienDo.soLoi || {})[mo] || {})[k]); box.querySelector(`[data-tbuoi-loi="${k}"]`)?.focus({ preventScroll: true }); }
    else if (n.dataset.tbuoiSua) suaLT(n.dataset.tbuoiSua);
    else if (n.dataset.ndLai) guiNop(n.dataset.ndLai, null);
    else if (n.dataset.ndGhi) ghiNop(n.dataset.ndGhi);
    else if (n.dataset.tbuoiMo) { n.disabled = true; moChuyenDe(...n.dataset.tbuoiMo.split("|")).catch(() => { n.disabled = false; }); }
    else if ("tbuoiDang" in n.dataset) { danhDauDang(ma, dangCua(tt.tienDo, ma) === mo ? "" : mo); box.querySelector("[data-tbuoi-dang]")?.focus({ preventScroll: true }); }
  });
  box.addEventListener("toggle", e => { const d = e.target;
    if (d.dataset?.doc) { if (d.open) docMo.add(d.dataset.doc); else docMo.delete(d.dataset.doc); napDoc(d); return; }
    if (d.open && d.classList?.contains("tbuoi-lop")) { veLop(); return; }
    if (nho && e.target.classList?.contains("tbuoi-nho")) nho.mo = e.target.open; }, true);
  return {
    capNhat(moi) {
      if (moi.ma && BUOI_MON[moi.ma] && (moi.ma !== ma || mon !== monCua(ma))) { if (moi.ma !== ma) { mo = null; xemSo = false; xemKT = -1; } ma = moi.ma; mon = monCua(ma); ds = danhSachBuoi(mon.phan);
        { const k = x => x.join("|"), chung = new Set((ds[0].luuY || []).map(k).filter(c => ds.length > 1 && ds.every(b => (b.luuY || []).some(y => k(y) === c))));   // lưu ý lặp ở mọi buổi đã có trong Cách học
          if (chung.size) ds = ds.map(b => ({ ...b, luuY: b.luuY.filter(y => !chung.has(k(y))) })); }
        box.style.minHeight = box.offsetHeight + "px"; khung(); requestAnimationFrame(() => requestAnimationFrame(() => { box.style.minHeight = ""; })); }
      const { ma: _m, ...con } = moi; tt = { ...tt, ...con }; ve();
    },
    quen() { nho = null; mo = null; xemSo = false; xemKT = -1; },
  };
}
