// ĐẶT HOẠ CỤ: lớp không bán sẵn. Học viên chọn món trong danh sách tham khảo, đặt trước hạn; lớp gộp đơn rồi đi mua.
// Một đơn đi qua 5 bước: em đặt → anh báo giá bán → em báo chuyển khoản → anh xác nhận đã nhận tiền → giao đồ. Mỗi bước web nhắn vào Trao đổi.
// Đơn nằm ở tiendo/<gmail>.hoaCu[<ngày mua>]; giá đã báo, đã nhận tiền, đã giao, giá nhập và đặt hộ ở kho/_dat (chỉ quản lý đọc được);
// phần em được thấy (giá bán, đã nhận tiền, đã giao) ở nhanxet/<gmail>._hc[<ngày mua>]; danh sách, giá bán, ngày mua ở giaotrinh/_hoacu.
export const NGAY_MUA = [6, 1], GIO_HAN = 21, NHAC_WEB = 4, NHAC_THU = 3;   // thứ Bảy, sáng thứ Hai; nhận đặt tới 21h hôm trước; web nhắc từ 4 ngày trước, thư gửi 3 ngày trước
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const tien = n => Math.round(Number(n) || 0).toLocaleString("vi-VN") + "đ";
const THU = ["Chủ nhật", "thứ Hai", "thứ Ba", "thứ Tư", "thứ Năm", "thứ Sáu", "thứ Bảy"];
const cong = (iso, n) => new Date(Date.parse(iso) + n * 864e5).toISOString().slice(0, 10), thuCua = iso => new Date(iso + "T00:00:00Z").getUTCDay();
const ngayThang = iso => `${+iso.slice(8)}/${+iso.slice(5, 7)}`, hoa = s => s[0].toUpperCase() + s.slice(1);
export const tenNgay = iso => `${thuCua(iso) === 1 ? "sáng " : ""}${THU[thuCua(iso)]} ${ngayThang(iso)}`;
export const tenHan = dot => `${GIO_HAN}h ${THU[thuCua(cong(dot, -1))]} ${ngayThang(cong(dot, -1))}`;
export const conNhan = (dot, hom, phut) => cong(dot, -1) > hom || (cong(dot, -1) === hom && phut < GIO_HAN * 60);
// Các ngày mua còn nhận đặt trong 3 tuần tới, gần nhất trước
const laMua = (d, ngayMua, nghi) => ngayMua.includes(thuCua(d)) && !nghi.includes(d);   // nghi: các ngày lớp nghỉ
export function cacDot(hom, phut, ngayMua = NGAY_MUA, nghi = []) {
  return Array.from({ length: 21 }, (_, i) => cong(hom, i + 1)).filter(d => laMua(d, ngayMua, nghi) && conNhan(d, hom, phut));
}
// Ngày mua đầu tiên của tuần (thứ Hai liền sau thứ Bảy thì không tính): chỉ nhắc một lần cho cả hai ngày
export const dauDot = (d, ngayMua = NGAY_MUA, nghi = []) => ![1, 2].some(n => laMua(cong(d, -n), ngayMua, nghi));
export const tongDon = mon => (mon || []).reduce((a, m) => a + m.sl * m.gia, 0), demMon = mon => (mon || []).reduce((a, m) => a + m.sl, 0);
const coDon = d => !!d && Array.isArray(d.mon) && d.mon.length > 0;
// Giá đã báo chỉ còn đúng khi em chưa đổi món hay số lượng
const cungMon = (a, b) => a.length === b.length && a.every(m => b.some(x => x.ten === m.ten && x.sl === m.sl));
export const giaDung = (don, bg) => coDon(bg) && cungMon(don.mon, bg.mon) ? bg : null;
// Đơn đang ở bước nào: gia (chờ báo giá), tien (chờ em chuyển khoản), xacnhan (em báo đã chuyển), giao (đã nhận tiền), xong
export function buocDon(don, bg, dau = {}) {
  if (dau.thu) return dau.giao ? "xong" : "giao"; const g = giaDung(don, bg);   // giao rồi mà chưa trả tiền thì vẫn còn việc
  return don.ck && (!g || don.ck >= g.luc) ? "xacnhan" : g ? "tien" : "gia";
}
// Gộp đơn của một đợt; đưa hai đợt thì gộp cả đơn chưa giao của đợt trước. em: [{ id, ten, coso, hoaCu }], dat: dữ liệu kho/_dat
export function gopDon(em, dat, dot, chiDaTra = false) {
  const cac = [].concat(dot), cuoi = cac[cac.length - 1];
  const don = cac.flatMap(dot => { const danh = (dat?.d || {})[dot] || {}, tay = (dat?.tay || {})[dot] || {};
    return [...em.filter(e => coDon((e.hoaCu || {})[dot])).map(e => ({ ma: e.id, ten: e.ten, coso: e.coso, ...e.hoaCu[dot] })),
      ...Object.entries(tay).filter(([, d]) => coDon(d)).map(([id, d]) => ({ ...d, ma: "ho:" + id, ho: true }))]
      .map(d => { const x = danh[d.ma] || {}, g = giaDung(d, x.bg), mon = g ? g.mon : d.mon; return { ...d, dot, mon, tong: tongDon(mon), thu: x.thu || 0, giao: x.giao || 0, buoc: buocDon(d, x.bg, x) }; }).filter(d => dot === cuoi || !d.giao); }).sort((a, b) => String(a.ten).localeCompare(String(b.ten), "vi"));
  const mon = new Map();
  don.filter(d => !chiDaTra || d.thu || d.ck).forEach(d => d.mon.forEach(m => { const x = mon.get(m.ten) || { ten: m.ten, sl: 0, tien: 0, ai: [] }; x.sl += m.sl; x.tien += m.sl * m.gia; x.ai.push(d.ten + (m.sl > 1 ? " ×" + m.sl : "")); mon.set(m.ten, x); }));
  return { don, mon: [...mon.values()].sort((a, b) => a.ten.localeCompare(b.ten, "vi")), tong: don.reduce((a, d) => a + d.tong, 0), daTra: don.filter(d => d.thu || d.ck).length };
}
// Danh sách đang dùng = bản gốc trong data/noi-dung.js + phần quản lý sửa trên web. cu: { ds: bản quản lý lưu, goc: bản gốc lúc lưu }.
// Chưa sửa trên web (không có goc) thì theo bản gốc. Bản gốc đổi sau đó thì món nào đổi lấy theo bản gốc, món khác giữ như quản lý sửa
export function gopDS(cu, moi) {
  if (!cu?.goc?.length || !cu.ds) return moi;
  const khac = (a, b) => ["ten", "loai", "gia"].some(k => a[k] !== b[k]), goc = new Map(cu.goc.map(m => [m.ma, m])), sua = new Map(cu.ds.map(m => [m.ma, m])), co = new Set(moi.map(m => m.ma));
  return [...moi.filter(m => sua.has(m.ma) || !goc.has(m.ma) || khac(goc.get(m.ma), m)).map(m => sua.has(m.ma) && goc.has(m.ma) && !khac(goc.get(m.ma), m) ? sua.get(m.ma) : m), ...cu.ds.filter(m => !co.has(m.ma) && !goc.has(m.ma))];
}
// Lời nhắc trước ngày mua (Gmail). Cùng nội dung với Code.gs. dot: các ngày mua sắp tới; ds: danh sách tham khảo; coCK: đã điền thông tin chuyển khoản chưa, chưa thì không nhắc chuyển khoản
export function loiNhacHoaCu(dot, ds, coCK) {
  const ngay = dot.map(tenNgay).join(" và "), dung = (ds || []).filter(m => (m.can || []).length);
  return { tieuDe: `${hoa(tenNgay(dot[0]))} lớp mua hoạ cụ`,
    noiDung: `Chào các em.\n\n${hoa(ngay)} lớp đi mua hoạ cụ. Em nào cần thì đặt trên web hoặc nhắn anh trước ${tenHan(dot[0])}${coCK ? " và chuyển khoản" : ""}. Lớp không bán sẵn, đặt muộn thì chờ đợt sau.\n`
      + (dung.length ? `\nMón hay dùng (giá tham khảo):\n${dung.map(m => `- ${m.ten}: ${tien(m.gia)}`).join("\n")}\n` : "") + "\nXem đủ danh sách và đặt tại: " };
}

/* ---------- Tin nhắn tổng và mã QR chuyển khoản ---------- */
// Mã BIN theo danh mục của Ngân hàng Nhà nước / Napas, dùng cho VietQR. Sai mã là tiền sang ngân hàng khác, sửa phải đối chiếu danh mục
export const NGAN_HANG = [["970436", "Vietcombank"], ["970422", "MB Bank"], ["970407", "Techcombank"], ["970418", "BIDV"], ["970415", "VietinBank"], ["970405", "Agribank"], ["970432", "VPBank"], ["970423", "TPBank"], ["970416", "ACB"], ["970403", "Sacombank"], ["970441", "VIB"], ["970443", "SHB"], ["970437", "HDBank"], ["970448", "OCB"], ["970426", "MSB"], ["970440", "SeABank"], ["970449", "LPBank"], ["970431", "Eximbank"], ["970428", "Nam A Bank"], ["970412", "PVcomBank"], ["970425", "ABBank"], ["970409", "Bac A Bank"], ["970419", "NCB"], ["970427", "VietABank"], ["970452", "KienlongBank"], ["970429", "SCB"], ["546034", "CAKE"], ["963388", "Timo"]];
const tenNH = bin => (NGAN_HANG.find(x => x[0] === bin) || [])[1] || "";
export const tkDung = tk => !!tk && !!tenNH(tk.bin) && /^[0-9A-Z]{4,19}$/.test(tk.so || "") && /^[A-Z ]{3,50}$/.test(tk.ten || "");
export const chuTK = tk => `${tenNH(tk.bin)} ${tk.so}, ${tk.ten}`;
export const khongDau = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toUpperCase().replace(/[^A-Z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
// Nội dung chuyển khoản: HC + tên em + ngày mua, để đối chiếu với sao kê. Ví dụ HC LE AN 2612
export const ndCK = (ten, dot) => `HC ${khongDau(ten).split(" ").slice(-3).join(" ").slice(0, 16).trim()} ${dot.slice(8)}${dot.slice(5, 7)}`;
// Chuỗi VietQR (EMVCo) chuyển tới số tài khoản; tien = 0 thì để người quét tự nhập
export function chuoiVietQR(tk, tien, nd) {
  const o = (ma, v) => ma + String(v.length).padStart(2, "0") + v;
  const s = o("00", "01") + o("01", tien ? "12" : "11") + o("38", o("00", "A000000727") + o("01", o("00", tk.bin) + o("01", tk.so)) + o("02", "QRIBFTTA")) + o("53", "704") + (tien ? o("54", String(Math.round(tien))) : "") + o("58", "VN") + (nd ? o("62", o("08", nd)) : "") + "6304";
  let c = 0xFFFF; for (const ch of s) { c ^= ch.charCodeAt(0) << 8; for (let i = 0; i < 8; i++) c = c & 0x8000 ? (c << 1 ^ 0x1021) & 0xFFFF : c << 1 & 0xFFFF; }
  return s + c.toString(16).toUpperCase().padStart(4, "0");
}
// Đọc ngân hàng và số tài khoản từ chuỗi trong ảnh VietQR
export function docVietQR(s) {
  const tach = t => { const m = {}; for (let i = 0; i + 4 <= t.length;) { const n = +t.slice(i + 2, i + 4); if (!Number.isInteger(n)) break; m[t.slice(i, i + 2)] = t.slice(i + 4, i + 4 + n); i += 4 + n; } return m; };
  const a = tach(String(s || ""))["38"], b = a && tach(a), c = b && b["00"] === "A000000727" && b["01"] && tach(b["01"]);
  return c && tenNH(c["00"]) && c["01"] ? { bin: c["00"], so: c["01"] } : null;
}
// Tin nhắn tổng gửi anh chị (tối đa 1000 ký tự)
export function tinDon(ten, dot, don, sua) {
  const dau = `🛒 ${sua ? "Sửa đơn" : "Đặt"} hoạ cụ, lớp mua ${tenNgay(dot)}\nHọc viên: ${ten}\n`, cuoi = `\nTạm tính: ${demMon(don.mon)} món, ${tien(tongDon(don.mon))} (giá tham khảo)${don.ghi ? `\nGhi chú: ${don.ghi}` : ""}\nChờ anh báo giá.`;
  let giua = ""; for (const [i, m] of don.mon.entries()) { const d = `${i + 1}. ${m.ten} × ${m.sl}: ${tien(m.sl * m.gia)}\n`; if (dau.length + giua.length + d.length + cuoi.length > 950) { giua += `… và ${don.mon.length - i} món nữa, xem đủ trong mục Hoạ cụ\n`; break; } giua += d; }
  return dau + giua.trimEnd() + cuoi;
}
// Tin anh gửi em: báo giá bán, rồi báo đã nhận tiền. o: { ck: chữ tài khoản nhận tiền, nd: nội dung chuyển khoản, ho: đơn anh đặt hộ }
export function tinBaoGia(dot, mon, o = {}) {
  const dau = `🧾 Giá hoạ cụ em đặt, lớp mua ${tenNgay(dot)}\n`, cuoi = `\nTổng: ${tien(tongDon(mon))}` + (o.ck ? `\nChuyển khoản: ${o.ck}\nNội dung: ${o.nd}\n` + (o.ho ? "Chuyển xong em nhắn anh một câu nhé." : "Mã QR ở Tổng quan, mục Hoạ cụ. Chuyển xong em bấm “Em đã chuyển khoản”.") : "\nAnh sẽ nhắn cách trả tiền sau.");
  let giua = ""; for (const [i, m] of mon.entries()) { const d = `${i + 1}. ${m.ten} × ${m.sl}: ${tien(m.sl * m.gia)}\n`; if (dau.length + giua.length + d.length + cuoi.length > 950) { giua += `… và ${mon.length - i} món nữa\n`; break; } giua += d; }
  return dau + giua.trimEnd() + cuoi;
}
export const tinDaNhan = (dot, tong, hom) => `✅ Anh đã nhận ${tien(tong)} tiền hoạ cụ của em. ${dot >= hom ? `Lớp mua ${tenNgay(dot)}, có đồ anh báo em.` : "Có đồ anh báo em."}`;
// Tiền phải bỏ ra mua theo giá nhập; thieu: số món chưa có giá nhập
export const tienNhap = (mon, nhap = {}) => mon.reduce((a, m) => { const g = Number(nhap[m.ten]) || 0; if (g) a.tien += g * m.sl; else a.thieu++; return a; }, { tien: 0, thieu: 0 });
// Messenger nhận tin: dán link hoặc tên đều được, ví dụ facebook.com/ten, m.me/ten
export const tenMess = s => { const t = String(s || "").trim(), id = /profile\.php\?(?:.*&)?id=(\d+)/.exec(t); if (id) return id[1]; const m = /^(?:https?:\/\/)?(?:(?:www\.|m\.|web\.)?(?:facebook|fb)\.com\/|m\.me\/|(?:www\.)?messenger\.com\/t\/|@)?([A-Za-z0-9.]{3,60})\/?(?:[?#].*)?$/.exec(t); return m && !/^(groups|pages|share|profile\.php|facebook\.com|fb\.com|m\.me|messenger\.com)$/i.test(m[1]) ? m[1] : ""; };
export const tinCKMess = (ten, dot, don) => `Em ${ten} đã chuyển khoản tiền hoạ cụ ${tien(tongDon(don.mon))}.\nNội dung: ${ndCK(ten, dot)}\n${don.mon.map(m => `- ${m.ten} × ${m.sl}: ${tien(m.sl * m.gia)}`).join("\n").slice(0, 600)}\nLớp mua ${tenNgay(dot)}.`;
let qrTai = null;
async function veQR(canvas, chuoi, chu = []) {   // tự vẽ trên máy, không gửi số tài khoản qua web nào khác
  const { default: qrcode } = await (qrTai ||= import("./qr-code.js?v=20261224a").catch(e => { qrTai = null; throw e; })); const q = qrcode(0, "M"); q.addData(chuoi); q.make();
  const n = q.getModuleCount(), o = Math.floor(600 / (n + 8)), w = o * (n + 8), g = canvas.getContext("2d"); canvas.width = w; canvas.height = w + chu.length * 44 + (chu.length ? 24 : 0);
  g.fillStyle = "#fff"; g.fillRect(0, 0, canvas.width, canvas.height); g.fillStyle = "#000"; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) g.fillRect((x + 4) * o, (y + 4) * o, o, o);
  g.textAlign = "center"; chu.forEach((c, i) => { g.font = `${i ? 500 : 700} ${i ? 28 : 34}px "Be Vietnam Pro",system-ui,sans-serif`; g.fillText(c, w / 2, w + 26 + i * 44, w - 40); });
}

/* ---------- Hộp chọn món: dùng cho học viên và cho quản lý đặt hộ ---------- */
// o: { ds, khoi, don, tieuDe, moTa, nut, gui(mon, ghi) → Promise, moHop, dau: html thêm phía trên }
// Nhóm để bày: "Màu" tách thành từng loại màu và dụng cụ đi kèm. Combo thì các món bên trong xuống dòng nhỏ
const nhomMon = m => m.loai === "MT2" ? "Mỹ thuật 2" : m.loai !== "Màu" ? m.loai : /^(bộ )?màu /i.test(m.ten) ? "Màu vẽ" : "Dụng cụ vẽ màu";
const tenMon = m => { const x = m.loai === "Combo" && /^(.+?) \((.+)\)$/.exec(m.ten); return x ? `<b>${esc(x[1])}</b><small>Gồm ${esc(x[2])}</small>` : `<b>${esc(m.ten)}</b>`; };
export function moChonMon(o) {
  const gio = Object.fromEntries((o.don?.mon || []).map(m => [m.ten, m.sl])), hop = (m, k) => (m.can || []).some(c => c === "Cơ bản" || c === k);
  const bo = o.ds.filter(m => m.loai === "Combo"), le = o.ds.filter(m => m.loai !== "Combo"), hay = le.filter(m => hop(m, o.khoi)), khac = le.filter(m => !hay.includes(m)), thu = ["Hình hoạ", "Giấy", "Màu vẽ", "Dụng cụ vẽ màu", "Mỹ thuật 2", "Phụ kiện", "Màu bột"], nhom = [...new Set(khac.map(nhomMon))].sort((a, b) => (thu.indexOf(a) + 1 || 9) - (thu.indexOf(b) + 1 || 9));
  const cu = (o.don?.mon || []).filter(m => !o.ds.some(x => x.ten === m.ten));   // món em đã đặt nhưng nay không còn trong danh sách
  const dong = m => `<li><span>${tenMon(m)}<small class="num">${tien(m.gia)}</small></span><span class="hc-sl"><button type="button" data-hc-mon="${esc(m.ten)}" data-n="-1" aria-label="Bớt ${esc(m.ten)}">−</button><b class="num" data-hc-so="${esc(m.ten)}">0</b><button type="button" data-hc-mon="${esc(m.ten)}" data-n="1" aria-label="Thêm ${esc(m.ten)}">+</button></span></li>`;
  const nhomDs = [["Em đã đặt", cu], ["Combo", bo], [`Hay dùng${o.khoi ? " cho " + o.khoi : ""}`, hay], ...nhom.map(l => [hay.some(x => nhomMon(x) === l) ? l + " khác" : l, khac.filter(x => nhomMon(x) === l)])].filter(x => x[1].length);
  const mo = nhomDs.findIndex(([, ds]) => ds.some(m => gio[m.ten] > 0));   // sửa đơn cũ thì mở sẵn nhóm có món đã chọn
  const h = o.moHop(`<h3>${esc(o.tieuDe)}</h3><p class="muted hc-mota">${o.moTa}</p>${o.dau || ""}
    ${nhomDs.map(([ten, ds], i) => `<details class="hc-nhom" name="hc-nhom"${i === mo ? " open" : ""}><summary><b>${esc(ten)}</b><span class="hc-chon num" data-hc-nhom="${esc(ten)}"></span><span class="muted num">${ds.length} món</span></summary><ul class="hc-ds">${ds.map(dong).join("")}</ul></details>`).join("")}
    <label class="hc-ghi">Ghi chú (cỡ, mã màu, loại em muốn)<input id="hc-ghi" maxlength="200" autocomplete="off" value="${esc(o.don?.ghi || "")}"></label>
    <div class="hc-cuoi"><p><b class="num" id="hc-tong"></b><small>Giá tham khảo. Anh báo giá bán sau khi em gửi đơn.</small></p><button type="button" class="btn primary" id="hc-gui">${esc(o.nut)}</button></div>`, o.tieuDe);
  const tat = [...o.ds, ...cu], chon = () => tat.filter(m => gio[m.ten] > 0).map(m => ({ ten: m.ten, gia: Number(m.gia) || 0, sl: gio[m.ten] }));
  const ve = () => { h.el.querySelectorAll("[data-hc-so]").forEach(b => { const n = gio[b.dataset.hcSo] || 0; b.textContent = n; b.closest("li").classList.toggle("co", n > 0); });
    nhomDs.forEach(([ten, ds], i) => { const n = ds.reduce((a, m) => a + (gio[m.ten] || 0), 0); h.el.querySelectorAll("[data-hc-nhom]")[i].textContent = n ? `đã chọn ${n}` : ""; });
    const m = chon(); h.el.querySelector("#hc-tong").textContent = m.length ? `${demMon(m)} món · ${tien(tongDon(m))}` : "Chưa chọn món nào"; h.el.querySelector("#hc-gui").disabled = !m.length; };
  h.el.querySelectorAll("[data-hc-mon]").forEach(b => b.onclick = () => { const t = b.dataset.hcMon; gio[t] = Math.max(0, Math.min(99, (gio[t] || 0) + Number(b.dataset.n))); ve(); });
  h.el.querySelector("#hc-gui").onclick = async e => { const nut = e.currentTarget, chu = nut.textContent; nut.disabled = true; nut.textContent = "Đang gửi…";
    try { if (await o.gui(chon(), h.el.querySelector("#hc-ghi").value.trim(), h) !== false) h.dong(false, true); else { nut.disabled = false; nut.textContent = chu; } } catch (er) { nut.disabled = false; nut.textContent = "Chưa gửi được, bấm lại"; } };
  ve(); return h;
}

/* ---------- Phía học viên ---------- */
// o: { ds(), ngayMua(), tinCK() → thông tin chuyển khoản quản lý ghi, hom(), phut(), khoi(), don() → tiendo.hoaCu, luu(dot, don) → Promise, moHop, toast, veLai }
export function taoDatHoaCu(o) {
  const dotToi = () => cacDot(o.hom(), o.phut(), o.ngayMua(), o.nghi?.())[0];
  // Đơn chưa tới tay: đợt còn nhận hoặc đang chờ lớp mua
  const nd = dot => ndCK(o.ten(), dot);
  const chip = b => ({ gia: `<span class="chip">Chờ anh báo giá</span>`, tien: `<span class="chip warn">Anh đã báo giá, chờ em chuyển khoản</span>`, xacnhan: `<span class="chip ok">Đã báo chuyển khoản</span> <span class="muted">Chờ anh kiểm tra.</span>`, giao: `<span class="chip ok">✓ Anh đã nhận tiền</span>`, xong: `<span class="chip ok">✓ Đã trả tiền, đã nhận đồ</span>` })[b];
  // Đơn đang ở bước nào, tính tiền theo giá nào
  const tt = (dot, x) => { const p = (o.bg?.() || {})[dot], g = giaDung(x, p); return { buoc: buocDon(x, p, p || {}), mon: g ? g.mon : x.mon, tong: tongDon(g ? g.mon : x.mon), co: !!g }; };
  // Đơn đã gửi: từng món, tổng tiền. Anh báo giá rồi mới có mã QR đúng số tiền và nội dung
  function xem(dot, vuaGui) {
    const x = (o.don() || {})[dot]; if (!coDon(x)) return; const tk = o.tk?.(), co = tkDung(tk), { buoc, mon, tong, co: coGia } = tt(dot, x), tra = buoc === "tien";
    const h = o.moHop(`<h3>${vuaGui ? "Đã gửi đơn cho anh ✓" : "Đơn hoạ cụ của em"}</h3><p class="muted hc-mota">Lớp mua <b>${esc(tenNgay(dot))}</b>.${buoc === "gia" ? " Anh báo giá bán trong mục Trao đổi, có giá rồi em mới chuyển khoản." : ""}</p>
      <ul class="hc-ke">${mon.map(m => `<li><span>${esc(m.ten)} <small>× ${m.sl}</small></span><b class="num">${tien(m.sl * m.gia)}</b></li>`).join("")}<li class="tong"><span>${coGia ? "Tổng" : "Tạm tính"} ${demMon(mon)} món</span><b class="num">${tien(tong)}</b></li></ul>${x.ghi ? `<p class="muted">Ghi chú: ${esc(x.ghi)}</p>` : ""}
      ${!tra ? `<p>${chip(buoc)}</p>` : co ? `<div class="hc-qr"><canvas role="img" aria-label="Mã QR chuyển ${tien(tong)} tới ${esc(chuTK(tk))}"></canvas><p><b>${esc(tk.ten)}</b><span>${esc(tenNH(tk.bin))} · <b class="num">${esc(tk.so)}</b></span><span>Nội dung: <b>${esc(nd(dot))}</b></span></p></div>
        <p class="muted hc-cach">Đang dùng điện thoại này thì bấm Lưu ảnh QR, mở app ngân hàng, chọn quét từ ảnh. Kiểm tra đúng tên người nhận rồi mới chuyển.</p>
        <p class="hc-nut"><button type="button" class="btn" data-qr-luu>Lưu ảnh QR</button><button type="button" class="btn" data-qr-so>Chép số tài khoản</button></p>`
        : o.tinCK?.() ? `<p>Chuyển khoản: <b>${esc(o.tinCK())}</b><br>Nội dung: <b>${esc(nd(dot))}</b></p>` : `<p class="muted">Anh sẽ báo cách trả tiền cho em.</p>`}
      ${tra && (co || o.tinCK?.()) ? `<button type="button" class="btn primary hc-xong" data-hc-ck="${dot}">Em đã chuyển khoản</button>` : ""}`, "Đơn hoạ cụ");
    const q = s => h.el.querySelector(s), cv = q("canvas");
    if (cv) veQR(cv, chuoiVietQR(tk, tong, nd(dot)), [tien(tong), tk.ten, `${tenNH(tk.bin)} ${tk.so}`, nd(dot)]).catch(() => { cv.replaceWith(Object.assign(document.createElement("p"), { className: "muted", textContent: "Chưa tạo được mã QR. Em chuyển theo số tài khoản bên dưới." })); q("[data-qr-luu]")?.remove(); });
    if (q("[data-qr-luu]")) q("[data-qr-luu]").onclick = () => cv.toBlob(async b => { const f = new File([b], "qr-hoa-cu.png", { type: "image/png" });
      if (/iPhone|iPad|iPod/.test(navigator.userAgent) && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (e) {} return; }
      const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); o.toast("Đã lưu ảnh QR ✓"); });
    if (q("[data-qr-so]")) q("[data-qr-so]").onclick = async () => { try { await navigator.clipboard.writeText(tk.so); o.toast("Đã chép số tài khoản ✓"); } catch (e) { o.toast("Máy không cho chép. Em nhấn giữ số để chép.", "warn"); } };
    if (q("[data-hc-ck]")) q("[data-hc-ck]").onclick = e => daCK(e.currentTarget, dot).then(ok => ok && h.dong(false, true));
  }
  async function daCK(b, dot) { b.disabled = true; const x = (o.don() || {})[dot];
    try { await o.luu(dot, { ...x, ck: Date.now() }); } catch (e) { b.disabled = false; o.toast("Chưa lưu được. Kiểm tra mạng rồi bấm lại.", "err"); return false; }
    o.toast("Đã báo. Anh kiểm tra rồi mua cho em."); o.nhan?.(`💳 ${o.ten()} báo đã chuyển khoản hoạ cụ ${tien(tt(dot, x).tong)}\nNội dung: ${nd(dot)}\nAnh kiểm tra rồi xác nhận giúp em.`)?.catch(() => {}); o.veLai(); setTimeout(() => moMess(dot), 80); return true; }
  // Web không tự gửi vào Messenger được: chép sẵn tin, mở đúng khung chat, em dán rồi gửi
  function moMess(dot) { const x = (o.don() || {})[dot], ai = o.mess?.(); if (!coDon(x) || !ai) return; const tin = tinCKMess(o.ten(), dot, { mon: tt(dot, x).mon });
    const h = o.moHop(`<h3>Nhắn anh trên Messenger</h3><p class="muted hc-mota">Bấm nút dưới: tin được chép sẵn và Messenger mở ra. Em <b>dán, gửi kèm ảnh chuyển khoản</b>.</p><p class="hc-tin">${esc(tin)}</p>
      <a class="btn primary hc-xong" data-mess target="_blank" rel="noopener" href="https://m.me/${encodeURIComponent(ai)}?text=${encodeURIComponent(tin)}">Chép tin và mở Messenger</a>`, "Nhắn Messenger");
    h.el.querySelector("[data-mess]").addEventListener("click", () => { navigator.clipboard?.writeText(tin).then(() => o.toast("Đã chép tin ✓ Dán vào Messenger rồi gửi."), () => o.toast("Máy không cho chép. Em nhấn giữ đoạn tin để chép.", "warn")); }); }
  const cho = () => Object.entries(o.don() || {}).filter(([dot, d]) => coDon(d) && (dot >= o.hom() || (dot >= cong(o.hom(), -7) && tt(dot, d).buoc === "tien"))).sort((a, b) => a[0].localeCompare(b[0]));
  function mo(dot = dotToi()) {
    if (!dot) return; const cu = (o.don() || {})[dot], don = coDon(cu) ? cu : null;
    moChonMon({ ds: o.ds(), khoi: o.khoi(), don, moHop: o.moHop, tieuDe: "Đặt hoạ cụ", nut: don ? "Lưu thay đổi" : "Gửi cho anh",
      moTa: `Lớp mua <b>${esc(tenNgay(dot))}</b>. Đặt trước <b>${esc(tenHan(dot))}</b>.`,
      gui: async (mon, ghi) => { if (!conNhan(dot, o.hom(), o.phut())) { o.toast("Đã hết hạn đặt đợt này. Em mở lại để đặt đợt sau.", "err"); return; }
        await o.luu(dot, { mon, ghi, luc: Date.now(), ck: don && cungMon(don.mon, mon) ? don.ck || 0 : 0, khong: 0 }); o.veLai();
        const tin = o.nhan ? await o.nhan(tinDon(o.ten(), dot, { mon, ghi }, !!don)).then(() => true, () => false) : true;
        if (!tin) o.toast("Đơn đã lưu, nhưng tin nhắn tổng chưa gửi được. Anh vẫn thấy đơn trong danh sách.", "warn"); setTimeout(() => xem(dot, tin), 80); } });
  }
  const BUOC = [["gia", "Chờ giá"], ["tien", "Trả tiền"], ["xacnhan", "Anh kiểm tra"], ["giao", "Nhận đồ"]];
  const the = () => { const dot = dotToi(), ds = cho();
    return `<section class="dash-o dash-hc"><h2>Hoạ cụ</h2>${ds.map(([d, x]) => { const nhan = conNhan(d, o.hom(), o.phut()), { buoc, mon, tong, co } = tt(d, x), so = buoc === "xong" ? BUOC.length : BUOC.findIndex(b => b[0] === buoc);
      return `<div class="hc-don"><p><b>${esc(hoa(tenNgay(d)))}</b> · ${demMon(mon)} món · ${co ? "" : "tạm tính "}<b class="num">${tien(tong)}</b></p><p class="muted">${esc(mon.map(m => m.ten + (m.sl > 1 ? " ×" + m.sl : "")).join(", "))}</p>
        <ol class="hc-buoc" aria-label="Các bước của đơn">${BUOC.map(([, t], i) => `<li class="${i < so ? "xong" : i === so ? "nay" : ""}"${i === so ? ' aria-current="step"' : ""}>${t}</li>`).join("")}</ol>
        <p class="hc-nut">${buoc === "tien" && o.tinCK?.() ? `<button type="button" class="btn small primary" data-hc-xem="${d}">${tkDung(o.tk?.()) ? "Mã QR, trả tiền" : "Xem giá, trả tiền"}</button><button type="button" class="btn small" data-hc-ck="${d}">Em đã chuyển khoản</button>` : chip(buoc)}${buoc === "xacnhan" && o.mess?.() ? `<button type="button" class="btn small" data-hc-mess="${d}">Nhắn Messenger</button>` : ""}${nhan && !["giao", "xong"].includes(buoc) ? `<button type="button" class="btn small" data-hc-mo="${d}">Sửa đơn</button><button type="button" class="linkish" data-hc-huy="${d}">Huỷ</button>` : ""}</p></div>`; }).join("")}
      ${dot && !ds.some(([d]) => d === dot) ? `<p>Lớp mua <b>${esc(tenNgay(dot))}</b>. Cần gì đặt trước ${esc(tenHan(dot))}.</p><button type="button" class="btn small${ds.length ? "" : " primary"}" data-hc-mo="${dot}">Xem danh sách, đặt</button>${!ds.length && nhac() ? ` <button type="button" class="linkish" data-hc-khong="${dot}">Đợt này em không cần</button>` : ""}` : ""}</section>`; };
  function gan(box) {
    box.querySelectorAll("[data-hc-mo]").forEach(b => b.onclick = () => mo(b.dataset.hcMo));
    const doi = async (b, them, bao) => { const dot = b.dataset.hcHuy || b.dataset.hcKhong; b.disabled = true; try { await o.luu(dot, { ...(o.don() || {})[dot], ...them }); o.toast(bao); o.veLai(); } catch (e) { b.disabled = false; o.toast("Chưa lưu được. Kiểm tra mạng rồi bấm lại.", "err"); } };
    box.querySelectorAll("[data-hc-ck]").forEach(b => b.onclick = () => daCK(b, b.dataset.hcCk));
    box.querySelectorAll("[data-hc-mess]").forEach(b => b.onclick = () => moMess(b.dataset.hcMess));
    box.querySelectorAll("[data-hc-xem]").forEach(b => b.onclick = () => xem(b.dataset.hcXem));
    box.querySelectorAll("[data-hc-huy]").forEach(b => b.onclick = () => { if (!b.dataset.chac) { b.dataset.chac = 1; b.textContent = "Bấm lần nữa để huỷ"; return; } doi(b, { mon: [], ck: 0, khong: Date.now() }, "Đã huỷ đơn hoạ cụ."); });
    box.querySelectorAll("[data-hc-khong]").forEach(b => b.onclick = () => doi(b, { mon: [], ck: 0, khong: Date.now() }, "Đã ghi. Đợt này lớp không nhắc em nữa."));
  }
  // Nhắc trên web: từ 4 ngày trước ngày mua tới hết hạn
  function nhac() {
    const no = o.tinCK?.() && cho().find(([d, x]) => tt(d, x).buoc === "tien");   // đã có giá thì nhắc trả tiền, kể cả khi vừa hết hạn đặt
    if (no) return { id: "hc-ck-" + no[0], icon: "🛒", muc: "gap", tieuDe: `Anh báo giá hoạ cụ: ${tien(tt(...no).tong)}`, nd: `Chuyển khoản ${conNhan(no[0], o.hom(), o.phut()) ? `trước ${tenHan(no[0])}` : "sớm"} để lớp mua cho em.`, link: "#hoa-cu" };
    const dot = dotToi(); if (!dot) return null; const x = (o.don() || {})[dot];
    if (coDon(x)) return null;
    if (x?.khong) return null;   // em đã báo đợt này không cần
    return cong(o.hom(), NHAC_WEB) >= dot && dauDot(dot, o.ngayMua(), o.nghi?.()) ? { id: "hc-" + dot, icon: "🛒", muc: "", tieuDe: `${hoa(tenNgay(dot))} lớp mua hoạ cụ`, nd: `Cần gì đặt trước ${tenHan(dot)}.`, link: "#hoa-cu" } : null;
  }
  // Mở từ lời nhắc hay link: đã có giá mà chưa trả thì vào thẳng chỗ trả tiền
  const vao = () => { const no = o.tinCK?.() && cho().find(([d, x]) => tt(d, x).buoc === "tien"); no ? xem(no[0]) : mo(); };
  // Các đơn chưa nhận đồ và đơn gần nhất, để Bé Chì trả lời "đơn của em đến đâu rồi"
  const donCua = () => { const ds = Object.entries(o.don() || {}).filter(([, x]) => coDon(x)).map(([dot, x]) => { const t = tt(dot, x); return { dot, mon: demMon(t.mon), tong: t.tong, buoc: t.buoc }; }).sort((a, b) => b.dot.localeCompare(a.dot)); return ds.filter((x, i) => !i || x.buoc !== "xong").slice(0, 3); };
  return { mo: vao, the, gan, nhac, donCua };
}

/* ---------- Phía quản lý ---------- */
const NHAN = { gia: "Chờ báo giá", tien: "Chờ chuyển khoản", xacnhan: "Chờ xác nhận", giao: "Đã trả tiền" };
// Việc quản lý phải làm với hoạ cụ, để nhắc: em chờ báo giá, em báo đã chuyển khoản
export function viecHoaCu(em, dat, hom) {
  const dot = [...new Set([...em.flatMap(e => Object.keys(e.hoaCu || {})), ...Object.keys(dat?.tay || {})])].filter(d => d >= cong(hom, -7)).sort(), don = dot.flatMap(d => gopDon(em, dat, d).don);
  const ten = ds => ds.slice(0, 3).map(d => d.ten).join(", ") + (ds.length > 3 ? ` và ${ds.length - 3} em nữa` : ""), gia = don.filter(d => d.buoc === "gia" && d.dot >= hom), tra = don.filter(d => d.buoc === "xacnhan");
  return [...(tra.length ? [{ id: `hc-xn-${tra.map(d => d.ma + d.ck).join()}`, icon: "💳", muc: "gap", tieuDe: `${tra.length} em báo đã chuyển khoản hoạ cụ`, nd: `${ten(tra)}. Kiểm tra tài khoản rồi bấm xác nhận.`, link: "#hoa-cu" }] : []),
    ...(gia.length ? [{ id: `hc-gia-${gia.map(d => d.ma + d.luc).join()}`, icon: "🛒", muc: "gap", tieuDe: `${gia.length} em đặt hoạ cụ, chờ báo giá`, nd: `${ten(gia)}. Gửi giá bán để các em chuyển khoản.`, link: "#hoa-cu" }] : [])];
}
// Hộp báo giá một đơn: giá bán gửi em, giá nhập chỉ quản lý thấy
function moBaoGia(d, o, gui) {
  const cham = n => Number(n) ? Number(n).toLocaleString("vi-VN") : "";
  const c = o.cauHinh(), nhap = o.dat()?.nhap || {}, gia = m => (d.buoc !== "gia" ? m.gia : c.ds.find(x => x.ten === m.ten)?.gia || m.gia);
  const h = o.moHop(`<h3>Báo giá cho ${esc(d.ten)}</h3><p class="muted hc-mota">Lớp mua <b>${esc(tenNgay(d.dot))}</b>. Em chỉ thấy giá bán.</p>
    <ul class="hc-bg">${d.mon.map((m, i) => `<li><span><b>${esc(m.ten)}</b><small>× ${m.sl}</small></span><label>Giá bán<input data-ban="${i}" inputmode="numeric" maxlength="9" value="${cham(gia(m))}"></label><label>Giá nhập<input data-nhap="${i}" inputmode="numeric" maxlength="9" value="${cham(nhap[m.ten])}" placeholder="chưa ghi"></label></li>`).join("")}</ul>
    ${d.ghi ? `<p>Em ghi: <b>${esc(d.ghi)}</b></p>` : ""}<p class="hc-bg-tong"></p><details class="hc-xt"><summary>Xem tin em nhận được</summary><p class="hc-tin"></p></details>
    <button type="button" class="btn primary hc-xong" data-gui></button>`, "Báo giá hoạ cụ");
  const q = s => h.el.querySelector(s), so = (loai, i) => Number(q(`[data-${loai}="${i}"]`).value.replace(/\D/g, "")) || 0, mon = () => d.mon.map((m, i) => ({ ten: m.ten, sl: m.sl, gia: so("ban", i) }));
  const nhapMoi = () => Object.fromEntries(d.mon.map((m, i) => [m.ten, so("nhap", i)]).filter(([t, g]) => g !== (Number(nhap[t]) || 0)));
  const ve = () => { const m = mon(), t = tongDon(m), n = tienNhap(m, { ...nhap, ...nhapMoi() }), thieu = m.some(x => !x.gia);
    q(".hc-bg-tong").innerHTML = `<span>Em trả</span><b class="num">${tien(t)}</b><small>${n.thieu ? "Điền giá nhập để thấy tiền lãi." : `Nhập ${tien(n.tien)}, lãi ${tien(t - n.tien)}.`}</small>`; q(".hc-bg-tong").classList.toggle("lo", !n.thieu && t < n.tien);
    q(".hc-tin").textContent = tinBaoGia(d.dot, m, tkCua(d, o)); q("[data-gui]").disabled = thieu; q("[data-gui]").textContent = thieu ? "Điền đủ giá bán" : d.uid ? `Gửi giá ${tien(t)} cho em` : "Chép tin báo giá"; };
  h.el.querySelectorAll("input").forEach(i => { i.oninput = ve; i.onblur = () => { i.value = cham(i.value.replace(/\D/g, "")); }; }); ve();
  q("[data-gui]").onclick = async e => { const b = e.currentTarget; b.disabled = true; b.textContent = "Đang gửi…"; if (await gui(d, mon(), nhapMoi())) h.dong(false, true); else ve(); };
}
const tkCua = (d, o) => ({ ck: o.cauHinh().tinCK, nd: ndCK(d.ten, d.dot), ho: !!d.ho });
// o: { em() → [{id, ten, coso, khoi, hoaCu}], dat() → kho/_dat, luuDat(patch), baoEm(gmail, tin, sửa kho/_dat, phần em thấy), cauHinh() → {ds, ngayMua, nhac}, luuCauHinh(patch), hom(), phut(), moHop, toast, web }
let chonDot = "", chonTay = false, chiTra = false, gopTruoc = false, moKhoi = {};
export function veHoaCu(box, o) {
  const c = o.cauHinh(), em = o.em(), dat = o.dat() || {}, nghi = o.nghi?.() || [], moi = cacDot(o.hom(), o.phut(), c.ngayMua, nghi);
  const coDot = new Set([...em.flatMap(e => Object.keys(e.hoaCu || {}).filter(d => coDon(e.hoaCu[d]))), ...Object.keys(dat.tay || {}).filter(d => Object.values(dat.tay[d] || {}).some(coDon))]);
  const tat = [...new Set([...moi.slice(0, 2), ...coDot])].sort(), toi = tat.filter(d => d >= o.hom()), cac = [...toi, ...tat.filter(d => d < o.hom()).reverse().slice(0, 4)];   // đợt sắp tới trước, rồi tới các đợt đã mua
  // Tự mở đợt đang phải lo: vừa mua 1–2 hôm mà còn đơn chưa giao, rồi tới đợt sắp mua có đơn
  const conGiao = d => coDot.has(d) && gopDon(em, dat, d).don.some(x => !x.giao);
  if (!chonTay || !cac.includes(chonDot)) { chonTay = false; chonDot = [2, 1].map(n => cong(o.hom(), -n)).find(conGiao) || toi.find(d => coDot.has(d)) || cac[0] || ""; }
  const truoc = chonDot && [2, 1].map(n => cong(chonDot, -n)).find(conGiao), g = gopDon(em, dat, truoc && gopTruoc ? [truoc, chonDot] : chonDot, chiTra), nhan = chonDot && conNhan(chonDot, o.hom(), o.phut());
  // Đơn anh đặt hộ: tìm tài khoản của em theo Gmail đã lưu hoặc tên không trùng ai
  g.don.forEach(d => { const cung = em.filter(e => e.ten === d.ten); d.uid = d.ho ? d.mail || (cung.length === 1 ? cung[0].id : "") : d.ma; });
  const dem = k => g.don.filter(d => k === "giao" ? ["giao", "xong"].includes(d.buoc) : d.buoc === k).length, choGia = g.don.filter(d => d.buoc === "gia"), n = tienNhap(g.mon, dat.nhap);
  const chuNhap = g.mon.length ? n.thieu === g.mon.length ? "" : `Tiền nhập dự tính: ${tien(n.tien)}${n.thieu ? `, còn ${n.thieu} món chưa có giá nhập` : ""}` : "";
  const chuMua = () => `Hoạ cụ ${tenNgay(chonDot)}\n` + g.mon.map(m => `- ${m.ten} × ${m.sl}`).join("\n") + (chuNhap ? "\n" + chuNhap : "");
  const dau = moi.find(d => dauDot(d, c.ngayMua, nghi)) || moi[0], thu = loiNhacHoaCu(dau ? moi.filter(d => d >= dau && d <= cong(dau, 2)) : [cong(o.hom(), 1)], c.ds, !!c.tinCK);
  box.innerHTML = `<div class="tabs hc-dot" role="group" aria-label="Chọn đợt mua">${cac.map(d => { const n = gopDon(em, dat, d).don.length; return `<button type="button" class="tab" data-hc-dot="${d}" aria-pressed="${d === chonDot}">${esc(hoa(tenNgay(d)))}${n ? ` <span class="nbadge num">${n}</span>` : ""}</button>`; }).join("")}</div>
    <p class="hc-tt">${nhan ? `Nhận đặt tới <b>${esc(tenHan(chonDot))}</b>.` : "Đã hết hạn đặt."} ${g.don.length ? `<b>${g.don.length} em</b> đặt, em trả <b class="num">${tien(g.tong)}</b>.` : "Chưa có em nào đặt."}</p>
    ${g.don.length ? `<dl class="hc-dem">${Object.entries(NHAN).map(([k, t]) => `<div class="${dem(k) ? (k === "gia" || k === "xacnhan" ? "lam" : "co") : ""}"><dd class="num">${dem(k)}</dd><dt>${t}</dt></div>`).join("")}</dl>` : ""}
    <div class="hc-cot"><section class="hc-o"><div class="hc-dau"><h3>Các em đặt</h3><button type="button" class="btn small" id="hc-ho"${chonDot ? "" : " disabled"}>+ Đặt hộ</button></div>
      ${choGia.filter(d => d.uid).length > 1 ? `<button type="button" class="btn primary hc-xong" id="hc-gui-het">Gửi giá bán cho ${choGia.filter(d => d.uid).length} em</button>` : ""}
      ${g.don.length ? `<ul class="hc-em">${g.don.map(d => { const k = `data-d="${d.dot}"`, ma = esc(d.ma), nhanT = (t, chinh) => `<button type="button" class="btn small${chinh ? " primary" : ""}" data-hc-thu="${ma}" ${k} aria-pressed="${!!d.thu}">${t}</button>`, suaGia = `<button type="button" class="linkish" data-hc-bg="${ma}" ${k}>Sửa giá</button>`;
        return `<li><div><b>${esc(d.ten)}</b> <span class="muted">${esc([d.coso, d.ho ? "anh đặt hộ" : ""].filter(Boolean).join(" · "))}</span><b class="num">${tien(d.tong)}</b></div>
        <p>${esc(d.mon.map(m => m.ten + (m.sl > 1 ? " ×" + m.sl : "")).join(", "))}${d.ghi ? `<br><i>${esc(d.ghi)}</i>` : ""}</p>
        ${d.buoc === "xacnhan" ? `<p class="hc-bao">Em báo đã chuyển <b class="num">${tien(d.tong)}</b>. Tìm trong tài khoản: <b>${esc(ndCK(d.ten, d.dot))}</b></p>` : d.buoc === "tien" ? `<p class="muted">Đã gửi giá, chờ em chuyển khoản.</p>` : ""}
        <p class="hc-nut">${{ gia: `<button type="button" class="btn small primary" data-hc-bg="${ma}" ${k}>Báo giá</button>${nhanT("Nhận tiền mặt")}`, tien: nhanT("Đã nhận tiền") + suaGia, xacnhan: nhanT("Xác nhận đã nhận tiền", 1) + suaGia }[d.buoc] || nhanT("✓ Đã nhận tiền")}${d.thu || d.giao || d.dot <= o.hom() ? `<button type="button" class="btn small${d.thu && !d.giao ? " primary" : ""}" data-hc-giao="${ma}" ${k} aria-pressed="${!!d.giao}">${d.giao ? "✓ Đã giao" : "Giao đồ"}</button>` : ""}${d.ho && !d.thu ? `<button type="button" class="linkish" data-hc-bo="${ma}" ${k}>Bỏ đơn</button>` : ""}</p></li>`; }).join("")}</ul>` : `<p class="muted">Em nào nhắn riêng cho anh thì bấm “Đặt hộ” để gộp chung.</p>`}</section>
    <section class="hc-o"><div class="hc-dau"><h3>Cần mua</h3>${g.mon.length ? `<button type="button" class="btn small" id="hc-chep">Chép danh sách</button>` : ""}</div>
      ${truoc ? `<label class="cc-tick"><input type="checkbox" id="hc-gop"${gopTruoc ? " checked" : ""}> Gộp cả đơn ${esc(tenNgay(truoc))} chưa giao</label>` : ""}
      ${g.don.length ? `<label class="cc-tick"><input type="checkbox" id="hc-tra"${chiTra ? " checked" : ""}> Chỉ tính em đã trả tiền</label>` : ""}
      ${chuNhap ? `<p class="hc-nhap">${esc(chuNhap)}.</p>` : ""}
      ${g.mon.length ? `<ul class="hc-mua">${g.mon.map(m => `<li><span><b>${esc(m.ten)}</b><small>${esc(m.ai.join(", "))}</small></span><b class="num">× ${m.sl}</b></li>`).join("")}</ul>` : `<p class="muted">Có đơn thì món cần mua tự gộp ở đây.</p>`}</section></div>
    <details class="hc-o" data-hc-k="nhac"${moKhoi.nhac ? " open" : ""}><summary><h3>Ngày mua và lời nhắc</h3></summary>
      <div class="hc-ngay" role="group" aria-label="Ngày lớp mua hoạ cụ">${[[6, "Thứ Bảy"], [1, "Sáng thứ Hai"]].map(([n, t]) => `<label class="cc-tick"><input type="checkbox" data-hc-ngay="${n}"${c.ngayMua.includes(n) ? " checked" : ""}> ${t}</label>`).join("")}</div>
      <p class="muted">Web nhắc học viên từ ${NHAC_WEB} ngày trước ngày mua, nhận đặt tới ${GIO_HAN}h hôm trước. Trúng ngày lớp nghỉ thì tự bỏ qua. Tối trước ngày mua, danh sách cần mua nằm trong thư báo cáo 22h.</p>
      <label class="cc-tick"><input type="checkbox" id="hc-mail"${c.nhac ? " checked" : ""}> <b>Nhắc thêm qua Gmail</b></label>
      <p class="muted">Mỗi tuần một thư, gửi khoảng 6h sáng, ${NHAC_THU} ngày trước ngày mua (mua thứ Bảy thì gửi sáng thứ Tư). Em đã đặt, đã báo không cần hoặc đang tạm nghỉ thì không nhận. Nội dung:</p>
      <div class="hc-thu"><b>${esc(thu.tieuDe)}</b><p>${esc(thu.noiDung + o.web + "#hoa-cu").replace(/\n/g, "<br>")}</p></div></details>
    <details class="hc-o" data-hc-k="tk"${moKhoi.tk || !c.tk ? " open" : ""}><summary><h3>Tài khoản nhận tiền</h3> <span class="muted">${c.tk ? esc(`${tenNH(c.tk.bin)} · ${c.tk.ten}`) : "Chưa có, học viên chưa thấy mã QR"}</span></summary>
      ${!c.tk && c.tinCK ? `<p class="muted">Đang hiện cho học viên: ${esc(c.tinCK)}</p>` : ""}<div class="hc-tk"><label>Ngân hàng<select id="tk-bin"><option value="">Chọn ngân hàng</option>${NGAN_HANG.map(([b, t]) => `<option value="${b}"${c.tk?.bin === b ? " selected" : ""}>${t}</option>`).join("")}</select></label>
      <label>Số tài khoản<input id="tk-so" maxlength="24" autocomplete="off" autocapitalize="characters" value="${esc(c.tk?.so || "")}"></label><label>Tên chủ tài khoản, đúng như trên app ngân hàng<input id="tk-ten" maxlength="50" autocomplete="off" value="${esc(c.tk?.ten || "")}"></label></div>
      <p class="hc-nut">${"BarcodeDetector" in globalThis ? `<label class="btn small">Đọc từ ảnh QR<input type="file" id="tk-anh" accept="image/*" hidden></label>` : ""}<button type="button" class="btn small" id="tk-thu">Tạo mã quét thử</button></p><div id="tk-xem" hidden><div class="hc-qr"><canvas role="img" aria-label="Mã QR quét thử"></canvas></div>
      <p>Mở app ngân hàng quét mã này. Hiện <b>đúng tên người nhận</b> thì tích ô dưới rồi lưu, không cần chuyển tiền thử.</p><label class="cc-tick"><input type="checkbox" id="tk-dung"> Tôi đã quét và thấy đúng tên người nhận</label><p class="hc-nut"><button type="button" class="btn small primary" id="tk-luu" disabled>Lưu tài khoản</button></p></div>
      <div class="hc-tk"><label>Messenger nhận tin “đã chuyển khoản”<input id="tk-mess" maxlength="160" autocomplete="off" inputmode="url" value="${esc(c.mess ? "m.me/" + c.mess : "")}" placeholder="Dán link Facebook của người nhận"></label></div></details>
    <details class="hc-o" data-hc-k="gia"${moKhoi.gia ? " open" : ""}><summary><h3>Danh sách, giá bán, giá nhập</h3> <span class="muted num">${c.ds.length} món</span></summary><div id="hc-gia"></div></details>`;
  const q = s => box.querySelector(s), qa = s => [...box.querySelectorAll(s)], ve = () => veHoaCu(box, o);
  const lam = async (viec, bao) => { try { await viec(); if (bao) o.toast(bao); } catch (e) { o.toast("Chưa lưu được. Kiểm tra mạng rồi bấm lại.", "err"); } ve(); };
  qa("[data-hc-dot]").forEach(b => b.onclick = () => { chonDot = b.dataset.hcDot; chonTay = true; ve(); });
  if (q("#hc-gop")) q("#hc-gop").onchange = e => { gopTruoc = e.target.checked; chonTay = true; ve(); };
  if (q("#hc-tra")) q("#hc-tra").onchange = e => { chiTra = e.target.checked; ve(); };
  if (q("#hc-chep")) q("#hc-chep").onclick = async () => { try { await navigator.clipboard.writeText(chuMua()); o.toast("Đã chép danh sách cần mua ✓"); } catch (e) { o.moHop(`<h3>Danh sách cần mua</h3><textarea rows="12" readonly>${esc(chuMua())}</textarea>`, "Danh sách cần mua"); } };
  const donCua = b => g.don.find(d => d.ma === (b.dataset.hcThu || b.dataset.hcGiao || b.dataset.hcBg) && d.dot === b.dataset.d), sua = (d, x) => ({ d: { [d.dot]: { [d.ma]: x } } });
  // Phần em được thấy; đơn đặt hộ không nằm trong mục Hoạ cụ của em nên chỉ nhắn tin
  const emThay = (d, x) => d.ho ? null : { [d.dot]: x };
  // Em đã chuyển đúng số tiền này rồi thì báo giá không làm em phải chuyển lại
  const guiGia = async (d, mon, nhapMoi = {}) => { const luc = d.ck && tongDon(mon) === d.tong ? Math.min(d.ck, Date.now()) : Date.now(), bg = { mon, luc }, pat = { ...sua(d, { bg }), ...(Object.keys(nhapMoi).length ? { nhap: nhapMoi } : {}) }, tin = tinBaoGia(d.dot, mon, tkCua(d, o));
    try { if (d.uid) await o.baoEm(d.uid, tin, pat, emThay(d, bg)); else { await o.luuDat(pat); await navigator.clipboard.writeText(tin).catch(() => {}); } } catch (e) { o.toast("Chưa gửi được. Kiểm tra mạng rồi bấm lại.", "err"); return false; }
    return true; };
  qa("[data-hc-bg]").forEach(b => b.onclick = () => moBaoGia(donCua(b), o, async (d, mon, nhapMoi) => { const ok = await guiGia(d, mon, nhapMoi); if (ok) { o.toast(d.uid ? `Đã gửi giá cho ${d.ten} ✓` : "Đã chép tin báo giá. Em này chưa có tài khoản, anh dán vào Zalo gửi em."); ve(); } return ok; }));
  if (q("#hc-gui-het")) q("#hc-gui-het").onclick = async e => { const b = e.currentTarget, ds = choGia.filter(d => d.uid); if (!b.dataset.chac) { b.dataset.chac = 1; b.textContent = `Bấm lần nữa: gửi ${ds.length} tin theo giá bán trong danh sách`; return; }
    b.disabled = true; let xong = 0; for (const d of ds) { b.textContent = `Đang gửi ${xong + 1}/${ds.length}…`; if (!await guiGia(d, d.mon.map(m => ({ ten: m.ten, sl: m.sl, gia: c.ds.find(x => x.ten === m.ten)?.gia || m.gia })))) break; xong++; } if (xong) o.toast(`Đã gửi giá cho ${xong} em ✓`); ve(); };
  qa("[data-hc-thu]").forEach(b => b.onclick = () => { const d = donCua(b), thu = d.thu ? 0 : Date.now(); b.disabled = true; lam(() => thu && d.uid ? o.baoEm(d.uid, tinDaNhan(d.dot, d.tong, o.hom()), sua(d, { thu }), emThay(d, { thu })) : d.uid && !d.ho ? o.baoEm(d.uid, "", sua(d, { thu }), emThay(d, { thu })) : o.luuDat(sua(d, { thu })), thu ? (d.uid ? `Đã xác nhận, web nhắn ${d.ten} rồi ✓` : "Đã ghi nhận tiền ✓") : "Đã bỏ dấu nhận tiền."); });
  qa("[data-hc-giao]").forEach(b => b.onclick = () => { const d = donCua(b), giao = d.giao ? 0 : Date.now(); b.disabled = true; lam(() => d.uid && !d.ho ? o.baoEm(d.uid, "", sua(d, { giao }), emThay(d, { giao })) : o.luuDat(sua(d, { giao }))); });
  qa("[data-hc-bo]").forEach(b => b.onclick = () => { if (!b.dataset.chac) { b.dataset.chac = 1; b.textContent = "Bấm lần nữa để bỏ"; return; } lam(() => o.luuDat({ tay: { [b.dataset.d]: { [b.dataset.hcBo.slice(3)]: { mon: [] } } } }), "Đã bỏ đơn."); });
  if (q("#hc-ho")) q("#hc-ho").onclick = () => moChonMon({ ds: c.ds, khoi: "", don: null, moHop: o.moHop, tieuDe: "Đặt hộ học viên", nut: "Thêm vào đợt này", moTa: `Đợt <b>${esc(tenNgay(chonDot))}</b>.`,
    dau: `<label class="hc-ghi">Học viên<input id="hc-ai" list="hc-ai-ds" autocomplete="off" placeholder="Gõ tên học viên"></label><datalist id="hc-ai-ds">${em.map(e => `<option value="${esc(e.ten)}">${esc(e.coso || "")}</option>`).join("")}</datalist>`,
    gui: async (mon, ghi, h) => { const ten = h.el.querySelector("#hc-ai").value.trim(); if (!ten) { o.toast("Chọn học viên trước.", "err"); h.el.querySelector("#hc-ai").focus(); return false; }
      const e = em.find(x => x.ten === ten); await o.luuDat({ tay: { [chonDot]: { ["t" + Date.now().toString(36)]: { ten, coso: e?.coso || "", mail: em.filter(x => x.ten === ten).length === 1 ? e.id : "", mon, ghi, luc: Date.now() } } } }); o.toast(`Đã thêm đơn của ${ten} ✓`); ve(); } });
  qa("[data-hc-ngay]").forEach(i => i.onchange = () => { const n = qa("[data-hc-ngay]").filter(x => x.checked).map(x => +x.dataset.hcNgay); if (!n.length) { i.checked = true; return o.toast("Chọn ít nhất một ngày mua.", "err"); } lam(() => o.luuCauHinh({ ngayMua: n }), "Đã lưu ngày mua ✓"); });
  // Tài khoản nhận tiền: phải tạo mã, quét thử thấy đúng tên rồi mới lưu được; sửa ô nào là phải quét lại
  const tkMoi = () => ({ bin: q("#tk-bin").value, so: q("#tk-so").value.replace(/[\s.-]/g, "").toUpperCase(), ten: khongDau(q("#tk-ten").value).replace(/\d/g, "").trim() });
  const anThu = () => { q("#tk-xem").hidden = true; q("#tk-dung").checked = false; q("#tk-luu").disabled = true; };
  ["#tk-bin", "#tk-so", "#tk-ten"].forEach(s => q(s).addEventListener("input", anThu));
  q("#tk-thu").onclick = async () => { anThu(); const tk = tkMoi(); if (!tkDung(tk)) return o.toast("Điền đủ ngân hàng, số tài khoản và tên chủ tài khoản.", "err");
    try { await veQR(q("#tk-xem canvas"), chuoiVietQR(tk, 0, ""), [tk.ten, `${tenNH(tk.bin)} ${tk.so}`]); q("#tk-xem").hidden = false; q("#tk-xem").scrollIntoView({ block: "nearest" }); } catch (e) { o.toast("Chưa tạo được mã. Kiểm tra mạng rồi bấm lại.", "err"); } };
  q("#tk-dung").onchange = e => { q("#tk-luu").disabled = !e.target.checked; };
  q("#tk-luu").onclick = () => { const tk = tkMoi(); if (!tkDung(tk) || !q("#tk-dung").checked) return; lam(() => o.luuCauHinh({ tk, tinCK: chuTK(tk) }), "Đã lưu tài khoản ✓ Học viên đặt hoạ cụ sẽ thấy mã QR."); };
  q("#tk-mess").onchange = e => { const m = tenMess(e.target.value); if (!m) return o.toast("Link Facebook chưa đúng. Ví dụ: facebook.com/ten-cua-anh", "err"); lam(() => o.luuCauHinh({ mess: m }), "Đã lưu Messenger nhận tin ✓"); };
  if (q("#tk-anh")) q("#tk-anh").onchange = async e => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; let r = null; try { const kq = await new BarcodeDetector({ formats: ["qr_code"] }).detect(await createImageBitmap(f)); r = kq.map(k => docVietQR(k.rawValue)).find(Boolean); } catch (er) {}
    if (!r) return o.toast("Không đọc được ảnh này. Nhập tay giúp.", "err"); anThu(); q("#tk-bin").value = r.bin; q("#tk-so").value = r.so; q("#tk-ten").value = ""; q("#tk-ten").focus(); o.toast("Đã đọc số tài khoản. Gõ tên chủ tài khoản rồi tạo mã quét thử."); };
  q("#hc-mail").onchange = e => lam(() => o.luuCauHinh({ nhac: e.target.checked }), e.target.checked ? "Đã bật nhắc qua Gmail ✓" : "Đã tắt nhắc qua Gmail.");
  qa("[data-hc-k]").forEach(d => d.addEventListener("toggle", () => { moKhoi[d.dataset.hcK] = d.open; if (d.open && d.dataset.hcK === "gia") veGia(); }));
  function veGia() {
    const k = q("#hc-gia"); if (!k || k.firstChild) return; const loai = [...new Set([...c.ds.map(m => m.loai), "Hình hoạ", "Giấy", "Màu", "Màu bột", "MT2", "Phụ kiện"])];
    const dong = m => `<li data-hc-dong data-can="${esc((m.can || []).join("|"))}" data-ma="${esc(m.ma || "")}"><input data-t value="${esc(m.ten)}" maxlength="140" aria-label="Tên món" placeholder="Tên món"><select data-l aria-label="Loại">${loai.map(l => `<option${l === m.loai ? " selected" : ""}>${esc(l)}</option>`).join("")}</select><label>Giá bán<input data-g value="${m.gia || ""}" inputmode="numeric" maxlength="9"></label><label>Giá nhập<input data-n value="${(dat.nhap || {})[m.ten] || ""}" inputmode="numeric" maxlength="9"></label><button type="button" class="linkish" data-x aria-label="Bỏ ${esc(m.ten)}">Bỏ</button></li>`;
    k.innerHTML = `<p class="muted">Học viên chỉ thấy giá bán. Giá nhập chỉ quản lý thấy.</p><ul class="hc-sua">${c.ds.map(dong).join("")}</ul><p class="hc-nut"><button type="button" class="btn small" id="hc-them">+ Thêm món</button><button type="button" class="btn small primary" id="hc-luu">Lưu danh sách</button></p>`;
    const ul = k.querySelector("ul"); ul.onclick = e => { if (e.target.closest("[data-x]")) e.target.closest("li").remove(); };
    k.querySelector("#hc-them").onclick = () => { ul.insertAdjacentHTML("beforeend", dong({ ten: "", loai: "Hình hoạ", gia: "" })); ul.lastElementChild.querySelector("input").focus(); };
    k.querySelector("#hc-luu").onclick = () => { const ds = [...ul.children].map(li => ({ ma: li.dataset.ma, ten: li.querySelector("[data-t]").value.trim(), loai: li.querySelector("[data-l]").value, gia: Number(li.querySelector("[data-g]").value.replace(/\D/g, "")) || 0, can: li.dataset.can ? li.dataset.can.split("|") : [] })).filter(m => m.ten);
      const trung = ds.find((m, i) => ds.findIndex(x => x.ten === m.ten) !== i); if (trung) return o.toast(`Món “${trung.ten}” bị trùng tên.`, "err"); const nhap = Object.fromEntries([...ul.children].map(li => [li.querySelector("[data-t]").value.trim(), Number(li.querySelector("[data-n]").value.replace(/\D/g, "")) || 0]).filter(([t, g]) => t && g !== (Number((dat.nhap || {})[t]) || 0)));
      lam(async () => { await o.luuCauHinh({ ds }); if (Object.keys(nhap).length) await o.luuDat({ nhap }); }, "Đã lưu danh sách ✓ Học viên thấy giá bán mới."); };
  }
  if (moKhoi.gia) veGia();
}
