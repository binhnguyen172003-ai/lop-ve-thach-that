// Trang "Bài tập theo buổi" (#theo-buoi): bài mở đầu, danh sách buổi, đánh dấu buổi đang học và bài về nhà đã làm.
// Nội dung ở data/bai-tap-buoi.js. Tiến độ lưu trong hồ sơ tiendo/<gmail>: buoi = { id: thời điểm }, buoiDang = id.
import { MO_DAU, PHAN_BUOI } from "../../data/bai-tap-buoi.js?v=20261221theobuoi";
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// Trải các phần thành danh sách có số: buổi chính "1, 2…", khối mở rộng (tự chọn) "MR1, MR2…"
export function danhSachBuoi(phan = PHAN_BUOI) {
  let chinh = 0, mr = 0;
  return phan.flatMap(p => p.buoi.map(b => ({ ...b, phan: p.phan, ghiChu: p.ghiChu, tuChon: p.tuChon,
    so: p.tuChon ? "MR" + (++mr) : String(++chinh), nhan: p.tuChon ? "Mở rộng " + mr : "Buổi " + chinh })));
}
// Buổi chính đã làm, tổng buổi chính, buổi đang học (em tự đánh dấu; chưa đánh dấu thì là buổi chính đầu tiên chưa làm)
export function tomTat(ds, tienDo = {}) {
  const xong = tienDo.buoi || {}, chinh = ds.filter(b => !b.tuChon);
  return { lam: chinh.filter(b => xong[b.id]).length, tong: chinh.length, lamMR: ds.filter(b => b.tuChon && xong[b.id]).length,
    dang: ds.find(b => b.id === tienDo.buoiDang) || chinh.find(b => !xong[b.id]) || chinh.at(-1) };
}

export function taoTheoBuoi(box, { danhDauLam, danhDauDang, cuonToi }) {
  const ds = danhSachBuoi();
  let mo = null, tt = { tienDo: {}, giaoVien: false, lop: [] };
  const dongY = ([a, b]) => `<li><b>${esc(a)}:</b> ${esc(b)}</li>`;
  const nhaHTML = n => n.length > 1
    ? `<ol class="tbuoi-nha">${n.map(s => { const i = s.indexOf(": "); return `<li><b>${esc(s.slice(0, i))}:</b> ${esc(s.slice(i + 2))}</li>`; }).join("")}</ol>` : `<p class="tbuoi-de">${esc(n[0])}</p>`;

  box.innerHTML = `<details class="card tbuoi-mo"><summary><span><span class="eyebrow">Đọc trước khi học</span><strong>${esc(MO_DAU.tieuDe)}</strong></span><i aria-hidden="true">+</i></summary>
      <p class="tbuoi-loi">${esc(MO_DAU.loi)}</p>
      <div class="tbuoi-muc">${MO_DAU.muc.map(m => `<div><h3>${esc(m.ten)}</h3><${m.soThuTu ? "ol" : "ul"}>${m.y.map(dongY).join("")}</${m.soThuTu ? "ol" : "ul"}></div>`).join("")}</div></details>
    <div class="tbuoi-tom"></div>
    <div class="tbuoi-luoi"><details class="tbuoi-ds"><summary>Danh sách buổi</summary><div class="tbuoi-ds-trong"></div></details><article class="lesson tbuoi-bai" tabindex="-1" aria-live="polite"></article></div>
    <div class="card tbuoi-lop" hidden></div>`;
  const $ = s => box.querySelector(s);
  $(".tbuoi-ds").open = matchMedia("(min-width:861px)").matches;

  function ve() {
    const { tienDo, giaoVien, lop } = tt, xong = tienDo.buoi || {}, t = tomTat(ds, tienDo);
    if (!mo) mo = t.dang.id;
    const i = Math.max(0, ds.findIndex(b => b.id === mo)), b = ds[i], pt = Math.round(t.lam / t.tong * 100), dang = tienDo.buoiDang === b.id;
    const cu = $(".tbuoi-ds-trong").scrollTop;
    $(".tbuoi-tom").innerHTML = giaoVien ? `<p class="muted">Anh chị đang xem như học viên. Tiến độ cả lớp ở cuối trang.</p>` : `<div class="tbuoi-so"><b>Đã làm ${t.lam}/${t.tong} buổi${t.lamMR ? ` · ${t.lamMR} khối mở rộng` : ""}</b>
      <div class="tbuoi-thanh" role="progressbar" aria-label="Bài về nhà đã làm" aria-valuemin="0" aria-valuemax="${t.tong}" aria-valuenow="${t.lam}"><i style="width:${pt}%"></i></div></div>
      <button class="btn small" type="button" data-tbuoi="${esc(t.dang.id)}">Học tiếp: ${esc(t.dang.nhan)} – ${esc(t.dang.ten)}</button>`;
    $(".tbuoi-ds-trong").innerHTML = PHAN_BUOI.map(p => `<h3>${esc(p.phan)} <small class="num">${p.buoi.length} buổi${p.ghiChu ? ` · ${esc(p.ghiChu)}` : ""}</small></h3><div class="lesson-nav">${ds.filter(x => x.phan === p.phan).map(x =>
      `<button type="button" data-tbuoi="${esc(x.id)}"${x.id === b.id ? ' aria-current="true"' : ""}><span class="tick${xong[x.id] ? " done" : ""}"></span><span class="num tbuoi-stt">${x.so}</span><span>${esc(x.ten)}${xong[x.id] ? '<span class="tbuoi-an"> (đã làm)</span>' : ""}</span>${tienDo.buoiDang === x.id ? '<span class="tbuoi-dang">Đang học</span>' : ""}</button>`).join("")}</div>`).join("");
    $(".tbuoi-ds-trong").scrollTop = cu;
    $(".tbuoi-bai").innerHTML = `<p class="eyebrow">${esc(b.phan)}${b.ghiChu ? ` · ${esc(b.ghiChu)}` : ""}</p><h2>${esc(b.nhan)}: ${esc(b.ten)}</h2>
      <div class="tbuoi-khoi"><h3>Bài trên lớp</h3><p>${esc(b.lop)}</p></div>
      <div class="tbuoi-khoi nha"><h3>Bài về nhà</h3>${nhaHTML(b.nha)}<h4>Lưu ý</h4><ul>${b.luuY.map(dongY).join("")}</ul></div>
      ${giaoVien ? "" : `<div class="tbuoi-nut"><button class="btn ${xong[b.id] ? "" : "primary"}" type="button" data-tbuoi-lam aria-pressed="${!!xong[b.id]}">${xong[b.id] ? "✓ Đã làm bài về nhà" : "Đánh dấu đã làm bài về nhà"}</button>
      <button class="btn" type="button" data-tbuoi-dang aria-pressed="${dang}">${dang ? "✓ Em đang học buổi này" : "Đánh dấu đang học buổi này"}</button></div>`}
      <div class="tbuoi-chuyen">${i ? `<button class="btn small" type="button" data-tbuoi="${esc(ds[i - 1].id)}">← ${esc(ds[i - 1].nhan)}</button>` : "<span></span>"}${ds[i + 1] ? `<button class="btn small" type="button" data-tbuoi="${esc(ds[i + 1].id)}">${esc(ds[i + 1].nhan)} →</button>` : ""}</div>`;
    const l = $(".tbuoi-lop"); l.hidden = !giaoVien;
    if (giaoVien) l.innerHTML = `<h3>Cả lớp đang ở đâu</h3><p class="muted">Học viên tự đánh dấu, anh chị vẫn kiểm tra bài thật ở đầu buổi.</p>${lop.length ? `<ul>${lop.map(h => { const s = tomTat(ds, h.tienDo), co = s.lam || s.lamMR || (h.tienDo || {}).buoiDang;
      return `<li><b>${esc(h.ten)}</b><span class="muted">${co ? esc(s.dang.nhan + " – " + s.dang.ten) : "Chưa đánh dấu"}</span><span class="num">${s.lam}/${s.tong}</span></li>`; }).join("")}</ul>` : `<p class="muted">Chưa có học viên.</p>`}`;
  }
  box.addEventListener("click", e => {
    const n = e.target.closest("button"); if (!n || !box.contains(n)) return;
    if (n.dataset.tbuoi) {
      mo = n.dataset.tbuoi; if (!matchMedia("(min-width:861px)").matches) $(".tbuoi-ds").open = false;
      ve(); $(".tbuoi-bai").focus({ preventScroll: true }); cuonToi($(".tbuoi-bai"));
    } else if ("tbuoiLam" in n.dataset) { danhDauLam(mo); box.querySelector("[data-tbuoi-lam]")?.focus({ preventScroll: true }); }
    else if ("tbuoiDang" in n.dataset) { danhDauDang(tt.tienDo.buoiDang === mo ? "" : mo); box.querySelector("[data-tbuoi-dang]")?.focus({ preventScroll: true }); }
  });
  return { capNhat(moi) { tt = { ...tt, ...moi }; ve(); }, quen() { mo = null; } };
}
