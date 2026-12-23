// Giáo trình (trang #giao-trinh): mỗi môn chia chuyên đề → buổi. Mỗi buổi có kiến thức, bài trên lớp, bài về nhà, sổ lỗi.
// Nội dung ở data/buoi-mon.js. Tiến độ lưu trong tiendo/<gmail>:
//   buoi = { id: thời điểm } (chung mọi môn), dangMon = { mã môn: id buổi đang học }, soLoi = { id buổi: { mã lỗi: true } }.
import { MO_DAU, PHAN_BUOI } from "../../data/bai-tap-buoi.js?v=20261223b";
import { BUOI_MON, LOI } from "../../data/buoi-mon.js?v=20261222khung";
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// Trải các phần thành danh sách có số: buổi chính "1, 2…", khối mở rộng (tự chọn) "MR1, MR2…"
export function danhSachBuoi(phan = PHAN_BUOI) {
  let chinh = 0, mr = 0;
  return phan.flatMap(p => p.buoi.map(b => ({ ...b, phan: p.phan, ghiChu: p.ghiChu, tuChon: p.tuChon,
    so: p.tuChon ? "MR" + (++mr) : String(++chinh), nhan: p.tuChon ? "Mở rộng " + mr : "Buổi " + chinh })));
}
// Nội dung đầy đủ (đọc từ Firestore) thay cho khung công khai. Trả về false nếu tệp không đúng dạng.
export function hopLe(d) {
  return !!d && d.loai === "lvkv-giao-trinh-buoi" && !!d.mon && Object.keys(BUOI_MON).every(k => Array.isArray(d.mon[k]?.phan) && d.mon[k].phan.every(p => p.phan && Array.isArray(p.buoi) && p.buoi.every(b => b.id && b.ten)));
}
let dayDu = null;
export function napDayDu(d) { dayDu = hopLe(d) ? { ...d.mon, hhcb: ghepHHCB(d.mon.hhcb) } : null; return !!dayDu; }
// Hình hoạ cơ bản: buổi luôn lấy từ data/bai-tap-buoi.js, tệp đã nạp chỉ bổ sung phần kiến thức (nạp bản cũ cũng không làm lộ trình lùi lại)
function ghepHHCB(m) {
  const kt = Object.fromEntries(m.phan.flatMap(p => p.buoi).map(b => [b.id, b.kienThuc]));
  return { moDau: MO_DAU, phan: PHAN_BUOI.map(p => { const c = m.phan.find(x => x.phan === p.phan) || m.phan.find(x => x.phan === p.goc) || {};
    return { ...p, kienThuc: c.kienThuc || [], tuKhoa: p.tuKhoa ?? c.tuKhoa ?? "", buoi: p.buoi.map(b => kt[b.id] ? { ...b, kienThuc: kt[b.id] } : b) }; }) };
}
const monCua = ma => (dayDu && dayDu[ma]) || BUOI_MON[ma];
export const soBuoi = ma => (monCua(ma)?.phan || []).reduce((a, p) => a + p.buoi.length, 0);
export const dangCua = (tienDo, ma) => ((tienDo || {}).dangMon || {})[ma] || (ma === "hhcb" ? (tienDo || {}).buoiDang || "" : "");
export function tomTat(ds, tienDo = {}) {
  const xong = tienDo.buoi || {}, chinh = ds.filter(b => !b.tuChon);
  return { lam: chinh.filter(b => xong[b.id]).length, tong: chinh.length, lamMR: ds.filter(b => b.tuChon && xong[b.id]).length,
    dang: ds.find(b => b.id === tienDo.buoiDang) || chinh.find(b => !xong[b.id]) || chinh.at(-1) };
}
// Đếm lỗi trong các buổi của môn: [{ ...lỗi, so, buoi: [id] }], cùng số thì lỗi hình và bố cục đứng trước
export function demLoi(soLoi = {}, ds = null) {
  const ids = ds ? new Set(ds.map(b => b.id)) : null;
  return LOI.map(l => { const buoi = Object.keys(soLoi).filter(id => (!ids || ids.has(id)) && soLoi[id] && soLoi[id][l.ma]); return { ...l, so: buoi.length, buoi }; })
    .filter(l => l.so).sort((a, b) => b.so - a.so || (b.uuTien ? 1 : 0) - (a.uuTien ? 1 : 0));
}

// lt: bài lý thuyết tự thêm trên web [{ id, ten }] → gắn vào chuyên đề có từ khoá khớp tên (hiện là "Đọc thêm" trong buổi)
export function taoTheoBuoi(box, { danhDauLam, danhDauDang, ghiLoi, cuonToi, veLT, suaLT }) {
  let ma = "", mon = null, ds = [], mo = null, xemSo = false, tt = { tienDo: {}, giaoVien: false, quanLy: false, lop: [], lt: [] };
  const hoa = t => t.charAt(0).toUpperCase() + t.slice(1);
  const dongY = ([a, b]) => {
    const buoc = Array.isArray(b) ? b : String(b).split(" → ");
    if (Array.isArray(b) || buoc.length >= 4) return `<li class="co-buoc"><b>${esc(a)}:</b><ol>${buoc.map(x => `<li>${esc(hoa(x))}</li>`).join("")}</ol></li>`;
    return `<li><b>${esc(a)}:</b> ${esc(b)}</li>`;
  };
  const nhaHTML = n => n.length > 1
    ? `<ol class="tbuoi-nha">${n.map(s => { const i = s.indexOf(": "); return i > 0 ? `<li><b>${esc(s.slice(0, i))}:</b> ${esc(s.slice(i + 2))}</li>` : `<li>${esc(s)}</li>`; }).join("")}</ol>` : `<p class="tbuoi-de">${esc(n[0])}</p>`;
  const $ = s => box.querySelector(s);
  // Bài tự thêm: duyệt chuyên đề từ cuối lên để "toàn thân" khớp trước "thân"
  const phanCuaLT = l => [...mon.phan].reverse().find(p => p.tuKhoa && new RegExp(p.tuKhoa, "i").test(l.ten));
  const docThem = p => tt.lt.filter(l => phanCuaLT(l) === p);
  const baiDoc = l => `<details class="tbuoi-doc"><summary>📘 ${esc(l.ten)}</summary><div class="tbuoi-ltnd">${veLT(l.id)}</div>${tt.quanLy ? `<button type="button" class="btn small" data-tbuoi-sua="${esc(l.id)}">Sửa bài này</button>` : ""}</details>`;

  function khung() {
    const md = mon.moDau || MO_DAU;
    box.innerHTML = `<details class="card tbuoi-mo"><summary><span><span class="eyebrow">Cách học</span><strong>${esc(md.tieuDe)}</strong></span><i aria-hidden="true">+</i></summary>
        <p class="tbuoi-loi">${esc(md.loi || "")}</p>
        <div class="tbuoi-muc">${(md.muc || []).map(m => `<div><h3>${esc(m.ten)}</h3><${m.soThuTu ? "ol" : "ul"}>${m.y.map(dongY).join("")}</${m.soThuTu ? "ol" : "ul"}></div>`).join("")}</div><div class="tbuoi-chua-gan"></div></details>
      <div class="tbuoi-goiy"></div>
      <div class="tbuoi-tom"></div>
      <div class="tbuoi-luoi"><details class="tbuoi-ds"><summary>Danh sách buổi</summary><div class="tbuoi-ds-trong"></div></details><article class="lesson tbuoi-bai" tabindex="-1" aria-live="polite"></article></div>
      <div class="card tbuoi-lop" hidden></div>`;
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
  function ve() {
    if (!mon) return;
    const { giaoVien, lop } = tt, td = tt.tienDo || {}, tienDo = { buoi: td.buoi || {}, buoiDang: dangCua(td, ma) }, xong = tienDo.buoi, soLoi = td.soLoi || {}, t = tomTat(ds, tienDo);
    if (!mo) mo = t.dang.id;
    const i = Math.max(0, ds.findIndex(b => b.id === mo)), b = ds[i], pt = t.tong ? Math.round(t.lam / t.tong * 100) : 0, dang = tienDo.buoiDang === b.id;
    const dl = demLoi(soLoi, ds), cu = $(".tbuoi-ds-trong").scrollTop;
    $(".tbuoi-goiy").innerHTML = giaoVien ? "" : tt.goiY || "";
    $(".tbuoi-tom").innerHTML = giaoVien ? `<p class="muted">Anh chị đang xem như học viên. Tiến độ của cả lớp ở cuối trang.</p><button class="btn small" type="button" data-tbuoi-so aria-pressed="${xemSo}">📒 Sổ lỗi cả lớp</button>` : `<div class="tbuoi-so"><b>${t.lam}/${t.tong} buổi${t.lamMR ? ` · ${t.lamMR} mở rộng` : ""}</b>
      <div class="tbuoi-thanh" role="progressbar" aria-label="Bài về nhà đã làm" aria-valuemin="0" aria-valuemax="${t.tong}" aria-valuenow="${t.lam}"><i style="width:${pt}%"></i></div></div>
      <button class="btn small" type="button" data-tbuoi="${esc(t.dang.id)}">Học tiếp: ${esc(t.dang.nhan)} →</button>
      <button class="btn small" type="button" data-tbuoi-so aria-pressed="${xemSo}">📒 Sổ lỗi${dl.length ? `: ${esc(dl[0].ten)} ×${dl[0].so}` : ""}</button>`;
    $(".tbuoi-ds-trong").innerHTML = mon.phan.map(p => `<h3>${esc(p.phan)} <small class="num">${p.buoi.length} buổi${p.ghiChu ? ` · ${esc(p.ghiChu)}` : ""}</small></h3><div class="lesson-nav">${ds.filter(x => x.phan === p.phan).map(x =>
      `<button type="button" data-tbuoi="${esc(x.id)}"${!xemSo && x.id === b.id ? ' aria-current="true"' : ""}><span class="tick${xong[x.id] ? " done" : ""}"></span><span class="num tbuoi-stt">${x.so}</span><span>${esc(x.ten)}${xong[x.id] ? '<span class="tbuoi-an"> (đã làm)</span>' : ""}</span>${tienDo.buoiDang === x.id ? '<span class="tbuoi-dang">Đang học</span>' : ""}</button>`).join("")}</div>`).join("");
    $(".tbuoi-ds-trong").scrollTop = cu;
    // Quản lý: bài tự thêm chưa khớp chuyên đề nào (học viên không thấy)
    const chuaGan = tt.quanLy ? tt.lt.filter(l => !phanCuaLT(l)) : [];
    $(".tbuoi-chua-gan").innerHTML = chuaGan.length ? `<h3>Bài tự thêm chưa gắn chuyên đề (chỉ quản lý thấy)</h3><p class="muted">Đổi tên bài có từ khoá của chuyên đề thì bài tự vào đúng chỗ.</p>${chuaGan.map(baiDoc).join("")}` : "";
    if (xemSo) $(".tbuoi-bai").innerHTML = giaoVien ? `<p class="eyebrow">Sổ lỗi</p><h2>Sổ lỗi cả lớp</h2><p class="muted">Học viên tích lỗi ở cuối mỗi buổi, web gộp lại ở đây. Lỗi nhiều em mắc nhất đứng đầu.</p>${veLoiLop(null)}` : veSoLoi(soLoi);
    else {
      const p = mon.phan.find(p => p.phan === b.phan) || {}, ktP = p.kienThuc || [], ktB = b.kienThuc || [], dau = p.buoi && p.buoi[0] && p.buoi[0].id === b.id, them = docThem(p), loiB = soLoi[b.id] || {};
      $(".tbuoi-bai").innerHTML = `<p class="eyebrow">${esc(b.phan)}${b.ghiChu ? ` · ${esc(b.ghiChu)}` : ""}</p><h2>${esc(b.nhan)}: ${esc(b.ten)}</h2>
        ${ktP.length || ktB.length || them.length ? `<div class="tbuoi-khoi tbuoi-kt"><h3>Kiến thức cần nắm</h3>${ktB.length ? `<ul>${ktB.map(dongY).join("")}</ul>` : ""}
          ${ktP.length ? (ktB.length || !dau ? `<details class="tbuoi-chung"${!ktB.length && dau ? " open" : ""}><summary>Kiến thức chung của chuyên đề (${ktP.length})</summary><ul>${ktP.map(dongY).join("")}</ul></details>` : `<ul>${ktP.map(dongY).join("")}</ul>`) : ""}${them.map(baiDoc).join("")}</div>` : ""}
        ${b.lop ? `<div class="tbuoi-khoi"><h3>Bài trên lớp</h3>${Array.isArray(b.lop) ? `<ul>${b.lop.filter(x => x[1]).map(dongY).join("")}</ul>` : `<p>${esc(b.lop)}</p>`}</div>
        <div class="tbuoi-khoi nha"><h3>Bài về nhà</h3>${nhaHTML(b.nha)}${b.luuY && b.luuY.length ? `<h4>Lưu ý</h4><ul>${b.luuY.map(dongY).join("")}</ul>` : ""}</div>` : `<p class="muted">Nội dung buổi này đang được cập nhật. Em hỏi anh chị bài trên lớp và bài về nhà nhé.</p>`}
        ${giaoVien ? `<div class="tbuoi-khoi loi"><h3>Sổ lỗi buổi này</h3><p class="muted">Học viên tự tích ở đây: ${LOI.map(l => esc(l.ten.toLowerCase())).join(", ")}.</p>${veLoiLop(b.id)}</div>` : `<div class="tbuoi-khoi loi"><h3>Sổ lỗi buổi này</h3><p class="muted">Bài của em mắc lỗi nào thì tích vào. Hình và bố cục sửa trước.</p>
          <div class="tbuoi-loi-ds">${LOI.map(l => `<button type="button" class="tbuoi-chip${l.uuTien ? " uu" : ""}" data-tbuoi-loi="${l.ma}" aria-pressed="${!!loiB[l.ma]}">${loiB[l.ma] ? "✓ " : ""}${esc(l.ten)}</button>`).join("")}</div>
          ${LOI.filter(l => loiB[l.ma]).map(l => `<p class="tbuoi-sua"><b>${esc(l.ten)}:</b> ${esc(l.sua)}</p>`).join("")}</div>
        <div class="tbuoi-nut"><button class="btn ${xong[b.id] ? "" : "primary"}" type="button" data-tbuoi-lam aria-pressed="${!!xong[b.id]}">${xong[b.id] ? "✓ Đã làm bài về nhà" : "Đã làm bài về nhà"}</button>
        <button class="btn" type="button" data-tbuoi-dang aria-pressed="${dang}">${dang ? "✓ Đang học buổi này" : "Đang học buổi này"}</button>
        <a class="btn" href="#bai-tap">Nộp ảnh vào Drive →</a></div>`}
        <div class="tbuoi-chuyen">${i ? `<button class="btn small" type="button" data-tbuoi="${esc(ds[i - 1].id)}">← ${esc(ds[i - 1].nhan)}</button>` : "<span></span>"}${ds[i + 1] ? `<button class="btn small" type="button" data-tbuoi="${esc(ds[i + 1].id)}">${esc(ds[i + 1].nhan)} →</button>` : ""}</div>`;
    }
    const lb = $(".tbuoi-lop"); lb.hidden = !giaoVien;
    if (giaoVien) lb.innerHTML = `<h3>Cả lớp đang ở đâu</h3><p class="muted">Học viên tự đánh dấu và tự ghi lỗi, anh chị vẫn kiểm tra bài thật ở đầu buổi.</p>${lop.length ? `<ul>${lop.map(h => { const hd = h.tienDo || {}, td2 = { buoi: hd.buoi || {}, buoiDang: dangCua(hd, ma) }, s = tomTat(ds, td2), co = s.lam || s.lamMR || td2.buoiDang, l2 = demLoi(hd.soLoi || {}, ds).slice(0, 2);
      return `<li><b>${esc(h.ten)}</b><span class="muted">${co ? esc(s.dang.nhan + " – " + s.dang.ten) : "Chưa đánh dấu"}${l2.length ? ` · lỗi: ${l2.map(l => esc(l.ten) + " ×" + l.so).join(", ")}` : ""}</span><span class="num">${s.lam}/${s.tong}</span></li>`; }).join("")}</ul>` : `<p class="muted">Chưa có học viên.</p>`}`;
  }
  // Máy tính: danh sách và nội dung nằm cạnh nhau, chỉ cuộn khi đầu bài đang khuất; điện thoại: gập danh sách rồi cuộn tới bài
  const xemChiTiet = () => {
    const rong = matchMedia("(min-width:861px)").matches; if (!rong) $(".tbuoi-ds").open = false;
    ve(); const bai = $(".tbuoi-bai"); bai.focus({ preventScroll: true });
    const top = bai.getBoundingClientRect().top;
    if (!rong || top < 70 || top > innerHeight * 0.5) cuonToi(bai);
    if (rong) $(".tbuoi-ds-trong [aria-current]")?.scrollIntoView({ block: "nearest" });
  };
  box.addEventListener("click", e => {
    const n = e.target.closest("button"); if (!n || !box.contains(n)) return;
    if (n.dataset.tbuoi) { mo = n.dataset.tbuoi; xemSo = false; xemChiTiet(); }
    else if ("tbuoiSo" in n.dataset) { xemSo = !xemSo; xemChiTiet(); }
    else if (n.dataset.tbuoiLoi) { const k = n.dataset.tbuoiLoi; ghiLoi(mo, k, !((tt.tienDo.soLoi || {})[mo] || {})[k]); box.querySelector(`[data-tbuoi-loi="${k}"]`)?.focus({ preventScroll: true }); }
    else if (n.dataset.tbuoiSua) suaLT(n.dataset.tbuoiSua);
    else if ("tbuoiLam" in n.dataset) { danhDauLam(mo); box.querySelector("[data-tbuoi-lam]")?.focus({ preventScroll: true }); }
    else if ("tbuoiDang" in n.dataset) { danhDauDang(ma, dangCua(tt.tienDo, ma) === mo ? "" : mo); box.querySelector("[data-tbuoi-dang]")?.focus({ preventScroll: true }); }
  });
  return {
    capNhat(moi) {
      if (moi.ma && BUOI_MON[moi.ma] && (moi.ma !== ma || mon !== monCua(ma))) { if (moi.ma !== ma) { mo = null; xemSo = false; } ma = moi.ma; mon = monCua(ma); ds = danhSachBuoi(mon.phan);
        { const k = x => x.join("|"), chung = new Set((ds[0].luuY || []).map(k).filter(c => ds.length > 1 && ds.every(b => (b.luuY || []).some(y => k(y) === c))));   // lưu ý lặp ở mọi buổi đã có trong Cách học
          if (chung.size) ds = ds.map(b => ({ ...b, luuY: b.luuY.filter(y => !chung.has(k(y))) })); }
        box.style.minHeight = box.offsetHeight + "px"; khung(); requestAnimationFrame(() => requestAnimationFrame(() => { box.style.minHeight = ""; })); }
      const { ma: _m, ...con } = moi; tt = { ...tt, ...con }; ve();
    },
    quen() { mo = null; xemSo = false; },
  };
}
