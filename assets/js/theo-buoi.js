// Giáo trình theo buổi (trang #giao-trinh): mỗi môn chia chuyên đề → buổi (bài trên lớp, bài về nhà, lưu ý),
// bài lý thuyết của chuyên đề nằm ngay trong danh sách. Nội dung ở data/buoi-mon.js.
// Tiến độ lưu trong tiendo/<gmail>: buoi = { id: thời điểm } (chung mọi môn), dangMon = { mã môn: id buổi đang học }.
import { MO_DAU, PHAN_BUOI } from "../../data/bai-tap-buoi.js?v=20261221theobuoi";
import { BUOI_MON } from "../../data/buoi-mon.js?v=20261222gop";
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// Trải các phần thành danh sách có số: buổi chính "1, 2…", khối mở rộng (tự chọn) "MR1, MR2…"
export function danhSachBuoi(phan = PHAN_BUOI) {
  let chinh = 0, mr = 0;
  return phan.flatMap(p => p.buoi.map(b => ({ ...b, phan: p.phan, ghiChu: p.ghiChu, tuChon: p.tuChon,
    so: p.tuChon ? "MR" + (++mr) : String(++chinh), nhan: p.tuChon ? "Mở rộng " + mr : "Buổi " + chinh })));
}
export const soBuoi = ma => (BUOI_MON[ma]?.phan || []).reduce((a, p) => a + p.buoi.length, 0);
// Buổi đang học của một môn (Hình hoạ cơ bản dùng trường cũ buoiDang)
export const dangCua = (tienDo, ma) => ((tienDo || {}).dangMon || {})[ma] || (ma === "hhcb" ? (tienDo || {}).buoiDang || "" : "");
// Buổi chính đã làm, tổng buổi chính, buổi đang học (em tự đánh dấu; chưa đánh dấu thì là buổi chính đầu tiên chưa làm)
export function tomTat(ds, tienDo = {}) {
  const xong = tienDo.buoi || {}, chinh = ds.filter(b => !b.tuChon);
  return { lam: chinh.filter(b => xong[b.id]).length, tong: chinh.length, lamMR: ds.filter(b => b.tuChon && xong[b.id]).length,
    dang: ds.find(b => b.id === tienDo.buoiDang) || chinh.find(b => !xong[b.id]) || chinh.at(-1) };
}

// lt: bài lý thuyết của môn [{ id, ten, xong }]; veLT(id) trả HTML nội dung bài
export function taoTheoBuoi(box, { danhDauLam, danhDauDang, cuonToi, xongLT, veLT }) {
  let ma = "", mon = null, ds = [], chungMon = new Set(), mo = null, moLT = null, tt = { tienDo: {}, giaoVien: false, lop: [], lt: [] };
  const dongY = ([a, b]) => `<li><b>${esc(a)}:</b> ${esc(b)}</li>`;
  const nhaHTML = n => n.length > 1
    ? `<ol class="tbuoi-nha">${n.map(s => { const i = s.indexOf(": "); return i > 0 ? `<li><b>${esc(s.slice(0, i))}:</b> ${esc(s.slice(i + 2))}</li>` : `<li>${esc(s)}</li>`; }).join("")}</ol>` : `<p class="tbuoi-de">${esc(n[0])}</p>`;
  const $ = s => box.querySelector(s);

  function khung() {
    const md = mon.moDau || MO_DAU;
    box.innerHTML = `<details class="card tbuoi-mo"><summary><span><span class="eyebrow">Cách học</span><strong>${esc(md.tieuDe)}</strong></span><i aria-hidden="true">+</i></summary>
        <p class="tbuoi-loi">${esc(md.loi)}</p>
        <div class="tbuoi-muc">${md.muc.map(m => `<div><h3>${esc(m.ten)}</h3><${m.soThuTu ? "ol" : "ul"}>${m.y.map(dongY).join("")}</${m.soThuTu ? "ol" : "ul"}></div>`).join("")}</div></details>
      <div class="tbuoi-tom"></div>
      <div class="tbuoi-luoi"><details class="tbuoi-ds"><summary>Danh sách buổi</summary><div class="tbuoi-ds-trong"></div></details><article class="lesson tbuoi-bai" tabindex="-1" aria-live="polite"></article></div>
      <div class="card tbuoi-lop" hidden></div>`;
    $(".tbuoi-ds").open = matchMedia("(min-width:861px)").matches;
  }
  // Bài lý thuyết gắn vào chuyên đề (doc); bài không gắn vào đâu đứng ở đầu môn
  const ltPhan = p => (p.doc || []).map(id => tt.lt.find(l => l.id === id)).filter(Boolean);
  const ltChung = () => { const gan = new Set(mon.phan.flatMap(p => p.doc || [])); return tt.lt.filter(l => !gan.has(l.id)); };
  const nutLT = (l, dangMo) => `<button type="button" class="tbuoi-lt" data-tbuoi-lt="${esc(l.id)}"${dangMo ? ' aria-current="true"' : ""}><span class="tick${l.xong ? " done" : ""}"></span><span class="tbuoi-stt" aria-hidden="true">📘</span><span>${esc(l.ten)}${l.xong ? '<span class="tbuoi-an"> (đã đọc)</span>' : ""}</span><span class="tbuoi-nhan-lt">Lý thuyết</span></button>`;

  function ve() {
    if (!mon) return;
    const { giaoVien, lop } = tt, tienDo = { buoi: (tt.tienDo || {}).buoi || {}, buoiDang: dangCua(tt.tienDo, ma) }, xong = tienDo.buoi, t = tomTat(ds, tienDo);
    if (!mo) mo = t.dang.id;
    const i = Math.max(0, ds.findIndex(b => b.id === mo)), b = ds[i], pt = t.tong ? Math.round(t.lam / t.tong * 100) : 0, dang = tienDo.buoiDang === b.id;
    const ltXong = tt.lt.filter(l => l.xong).length, cu = $(".tbuoi-ds-trong").scrollTop;
    $(".tbuoi-tom").innerHTML = giaoVien ? `<p class="muted">Anh chị đang xem như học viên. Tiến độ cả lớp ở cuối trang.</p>` : `<div class="tbuoi-so"><b>${t.lam}/${t.tong} buổi${t.lamMR ? ` · ${t.lamMR} mở rộng` : ""}${tt.lt.length ? ` · ${ltXong}/${tt.lt.length} lý thuyết` : ""}</b>
      <div class="tbuoi-thanh" role="progressbar" aria-label="Bài về nhà đã làm" aria-valuemin="0" aria-valuemax="${t.tong}" aria-valuenow="${t.lam}"><i style="width:${pt}%"></i></div></div>
      <button class="btn small" type="button" data-tbuoi="${esc(t.dang.id)}">Học tiếp: ${esc(t.dang.nhan)} →</button>`;
    const chung = ltChung();
    $(".tbuoi-ds-trong").innerHTML = (chung.length ? `<h3>Lý thuyết chung <small class="num">${chung.length} bài</small></h3><div class="lesson-nav">${chung.map(l => nutLT(l, moLT === l.id)).join("")}</div>` : "")
      + mon.phan.map(p => `<h3>${esc(p.phan)} <small class="num">${p.buoi.length} buổi${p.ghiChu ? ` · ${esc(p.ghiChu)}` : ""}</small></h3><div class="lesson-nav">${ltPhan(p).map(l => nutLT(l, moLT === l.id)).join("")}${ds.filter(x => x.phan === p.phan).map(x =>
      `<button type="button" data-tbuoi="${esc(x.id)}"${!moLT && x.id === b.id ? ' aria-current="true"' : ""}><span class="tick${xong[x.id] ? " done" : ""}"></span><span class="num tbuoi-stt">${x.so}</span><span>${esc(x.ten)}${xong[x.id] ? '<span class="tbuoi-an"> (đã làm)</span>' : ""}</span>${tienDo.buoiDang === x.id ? '<span class="tbuoi-dang">Đang học</span>' : ""}</button>`).join("")}</div>`).join("");
    $(".tbuoi-ds-trong").scrollTop = cu;
    const l = moLT && tt.lt.find(x => x.id === moLT);
    if (l) {
      $(".tbuoi-bai").innerHTML = `<p class="eyebrow">Lý thuyết${(() => { const p = mon.phan.find(p => (p.doc || []).includes(l.id)); return p ? " · " + esc(p.phan) : ""; })()}</p><h2>${esc(l.ten)}</h2>
        <div class="tbuoi-ltnd">${veLT(l.id)}</div>
        ${giaoVien ? "" : `<div class="tbuoi-nut"><button class="btn ${l.xong ? "" : "primary"}" type="button" data-tbuoi-ltxong aria-pressed="${!!l.xong}">${l.xong ? "✓ Đã đọc" : "Đã đọc xong"}</button></div>`}
        <div class="tbuoi-chuyen"><button class="btn small" type="button" data-tbuoi="${esc(b.id)}">← Về ${esc(b.nhan)}</button></div>`;
    } else {
      moLT = null;
      const p = mon.phan.find(p => p.phan === b.phan), docKem = p ? ltPhan(p) : [];
      $(".tbuoi-bai").innerHTML = `<p class="eyebrow">${esc(b.phan)}${b.ghiChu ? ` · ${esc(b.ghiChu)}` : ""}</p><h2>${esc(b.nhan)}: ${esc(b.ten)}</h2>
        ${docKem.length ? `<p class="tbuoi-doc">📘 Đọc kèm: ${docKem.map(x => `<button type="button" class="lk" data-tbuoi-lt="${esc(x.id)}">${esc(x.ten)}${x.xong ? " ✓" : ""}</button>`).join(", ")}</p>` : ""}
        <div class="tbuoi-khoi"><h3>Bài trên lớp</h3><p>${esc(b.lop)}</p></div>
        <div class="tbuoi-khoi nha"><h3>Bài về nhà</h3>${nhaHTML(b.nha)}${(() => { const k = x => x.join("|"), rieng = b.luuY.filter(y => !chungMon.has(k(y))), chung = b.luuY.filter(y => chungMon.has(k(y)));
          return `${rieng.length ? `<h4>Lưu ý</h4><ul>${rieng.map(dongY).join("")}</ul>` : ""}${chung.length ? `<details class="tbuoi-chung"><summary>Lưu ý chung của môn (${chung.length})</summary><ul>${chung.map(dongY).join("")}</ul></details>` : ""}`; })()}</div>
        ${giaoVien ? "" : `<div class="tbuoi-nut"><button class="btn ${xong[b.id] ? "" : "primary"}" type="button" data-tbuoi-lam aria-pressed="${!!xong[b.id]}">${xong[b.id] ? "✓ Đã làm bài về nhà" : "Đã làm bài về nhà"}</button>
        <button class="btn" type="button" data-tbuoi-dang aria-pressed="${dang}">${dang ? "✓ Đang học buổi này" : "Đang học buổi này"}</button>
        <a class="btn" href="#bai-tap">Nộp ảnh →</a></div>`}
        <div class="tbuoi-chuyen">${i ? `<button class="btn small" type="button" data-tbuoi="${esc(ds[i - 1].id)}">← ${esc(ds[i - 1].nhan)}</button>` : "<span></span>"}${ds[i + 1] ? `<button class="btn small" type="button" data-tbuoi="${esc(ds[i + 1].id)}">${esc(ds[i + 1].nhan)} →</button>` : ""}</div>`;
    }
    const lb = $(".tbuoi-lop"); lb.hidden = !giaoVien;
    if (giaoVien) lb.innerHTML = `<h3>Cả lớp đang ở đâu</h3><p class="muted">Học viên tự đánh dấu, anh chị vẫn kiểm tra bài thật ở đầu buổi.</p>${lop.length ? `<ul>${lop.map(h => { const td = { buoi: (h.tienDo || {}).buoi || {}, buoiDang: dangCua(h.tienDo, ma) }, s = tomTat(ds, td), co = s.lam || s.lamMR || td.buoiDang;
      return `<li><b>${esc(h.ten)}</b><span class="muted">${co ? esc(s.dang.nhan + " – " + s.dang.ten) : "Chưa đánh dấu"}</span><span class="num">${s.lam}/${s.tong}</span></li>`; }).join("")}</ul>` : `<p class="muted">Chưa có học viên.</p>`}`;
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
    if (n.dataset.tbuoi) { mo = n.dataset.tbuoi; moLT = null; xemChiTiet(); }
    else if (n.dataset.tbuoiLt) { moLT = n.dataset.tbuoiLt; xemChiTiet(); }
    else if ("tbuoiLam" in n.dataset) { danhDauLam(mo); box.querySelector("[data-tbuoi-lam]")?.focus({ preventScroll: true }); }
    else if ("tbuoiDang" in n.dataset) { danhDauDang(ma, dangCua(tt.tienDo, ma) === mo ? "" : mo); box.querySelector("[data-tbuoi-dang]")?.focus({ preventScroll: true }); }
    else if ("tbuoiLtxong" in n.dataset && moLT) { xongLT(moLT); box.querySelector("[data-tbuoi-ltxong]")?.focus({ preventScroll: true }); }
  });
  return {
    capNhat(moi) {
      if (moi.ma && moi.ma !== ma && BUOI_MON[moi.ma]) { ma = moi.ma; mon = BUOI_MON[ma]; ds = danhSachBuoi(mon.phan); { const k = x => x.join("|"); chungMon = new Set(ds[0].luuY.map(k).filter(c => ds.every(b => b.luuY.some(y => k(y) === c)))); } mo = null; moLT = null; box.style.minHeight = box.offsetHeight + "px"; khung(); requestAnimationFrame(() => requestAnimationFrame(() => { box.style.minHeight = ""; })); }
      if (moi.moLT) moLT = moi.moLT;
      const { ma: _m, moLT: _l, ...con } = moi; tt = { ...tt, ...con }; ve();
    },
    quen() { mo = null; moLT = null; },
  };
}
