import { test, expect } from "./khong-mang-that.mjs";
import { readFile } from "node:fs/promises";
test.use({ serviceWorkers: "block" });   // để lần mở thứ hai vẫn dùng bản app.js của bài thử
const mo = async (page, them) => {
  const loi = []; page.on("pageerror", e => loi.push(e.message));
  await page.route("https://**/*", r => r.abort());
  await page.route("**/assets/js/app.js?*", async r => r.fulfill({ contentType: "text/javascript", body: await readFile(new URL("../assets/js/app.js", import.meta.url), "utf8") + them }));
  return loi;
};
test("vinh danh: báo khi chưa tải được, quản lý thêm thành tích, cán sự, bớt XP; khách không thấy nút", async ({ page }) => {
  const loi = await mo(page, `
    window.ghi = []; window.nap = ds => apXepHang(ds); window.ds = () => xhDS; window.xem = i => ({ id: "x" + i, ...window.ghi[i] }); window.khach = () => { isAdmin = false; veVinhDanh(); }; window.hong = () => { xhLoi = true; veVinhDanh(); };
    window.ql = () => { user = { displayName: "Bình" }; mail = "b@x"; isAdmin = isTeacher = true; db = {}; collection = (_, c) => c; doc = c => c;
      writeBatch = () => { const o = []; return { set: (_, d) => o.push(d), commit: async () => { window.ghi.push(...o); apXepHang([...xhDS, ...o.map((d, i) => ({ id: "n" + window.ghi.length + i, ...d }))]); } }; }; veVinhDanh(); };`);
  await page.goto("/"); await page.waitForFunction(() => window.ql); const b = page.locator("#vd-body");
  await expect(b).toContainText("Đang tải"); await page.evaluate(() => window.hong()); await expect(b).toContainText("Chưa tải được");
  await page.evaluate(() => window.nap([])); await expect(b).toContainText("chưa có vinh danh"); await expect(page.locator("#vd-them")).toHaveCount(0);
  await page.evaluate(() => window.ql());
  const ho = "assets/img/giao-vien/";
  const them = async (nut, dien, anh) => { await page.locator(nut).click(); await dien(); if (anh) { await page.locator("#vd-file").setInputFiles(ho + anh); await expect(page.locator("#vd-xem img")).toBeVisible(); }
    await page.locator("#f-vd [type=submit]").click(); await expect(page.locator("#f-vd")).toHaveCount(0); await page.waitForTimeout(800); };
  const vd = (t, gc, hang, xp = "0") => async () => { await page.locator("#vd-ten").fill(t); await page.locator("#vd-gc").fill(gc); await page.locator("#vd-hang").selectOption(hang); await page.locator("#vd-xp").selectOption(xp); };
  await them("#vd-them", vd("Nguyễn Văn Mẫu", "Thủ khoa thi thử 20/12 · 8,5 điểm", "1"), "do-huu-truong-chan-dung.webp");
  await them("#vd-them", vd("An <b>", "Đi học đủ 16 buổi", "0", "-20"));
  const cs = async () => { await page.locator("#vd-ten").fill("Chi"); }; await them("#vd-cs", cs, "kieu-huyen-linh-chan-dung.webp");
  await expect(page.locator(".vd-list .h1")).toContainText("Hạng Nhất"); await expect(page.locator(".vd-list")).toContainText("An <b>"); await expect(page.locator(".vd-cs")).toContainText("Lớp trưởng");
  const g = await page.evaluate(() => window.ghi); expect(g.map(d => [d.loai, d.xp, d.hang, d.chucVu])).toEqual([["vinhdanh", undefined, 1, undefined], ["vinhdanh", undefined, undefined, undefined], ["xp", -20, undefined, undefined], ["cansu", undefined, undefined, "Lớp trưởng"]]);
  expect(g[0].anh).toMatch(/^data:image\/(webp|jpeg);base64,/); expect(g[0].anh.length).toBeLessThan(150000);
  await page.locator('.vd-list .h1 [data-vds]').click(); await expect(page.locator("#vd-hang")).toHaveValue("1"); await expect(page.locator("#vd-xem img")).toBeVisible(); await page.locator(".hop-x").click();
  await page.evaluate(() => { const a = xem(0), b = xem(3); nap([a, { ...a, id: "2", hang: 2, hocVien: "Trần Thị Ví Dụ", anh: b.anh }, { ...a, id: "3", hang: 3, hocVien: "Lê Minh Thử", anh: "" }, ...[4, 5].map(i => ({ ...a, id: "r" + i, hang: 0, hocVien: "Học viên " + i, ghiChu: "Bài màu xuất sắc tuần 3" })), ...["Lớp trưởng", "Lớp phó", "Lớp phó học tập"].map((c, i) => ({ ...b, id: "c" + i, chucVu: c, hocVien: "Cán sự " + (i + 1) }))]); });
  await page.waitForTimeout(4500);
  // Tự động đứng sau bản tay, trùng người thì ẩn bản tự động, dùng lại ảnh cũ của chính bạn đó
  const tenDs = await page.evaluate(() => { const giu = window.ds(), a = window.xem(0); nap([{ ...a, id: "t1" }, { ...a, id: "tu-2026-12-1", anh: "" }, { ...a, id: "tu-2026-12-2", hang: 2, hocVien: "Tự Động", ghiChu: "Nộp 6 bài", anh: "" }, { ...a, id: "cu", luc: 1e12, hocVien: "Tự Động", hang: 0 }]);
    const ra = [...document.querySelectorAll(".vd-list li")].map(l => l.querySelector("b").textContent + "|" + !!l.querySelector("img") + "|" + l.querySelector("[data-vdx]").textContent); nap(giu); return ra; });
  expect(tenDs).toEqual(["Nguyễn Văn Mẫu|true|Xoá", "Tự Động|true|Ẩn bạn này"]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await page.locator("#vinh-danh").screenshot({ path: test.info().outputPath("vd.png") });
  await page.evaluate(() => { window.khach(); document.querySelector(".hd, body > header")?.style.setProperty("visibility", "hidden"); }); await expect(page.locator("#vd-body button")).toHaveCount(0);
  await page.locator("#vinh-danh").screenshot({ path: test.info().outputPath("khach.png") });
  expect(loi).toEqual([]);
});
test("nội dung công khai: mở lại trong 3 giờ không đọc lại, quá 3 giờ thì đọc lại dù mở trang liên tục", async ({ page }) => {
  await mo(page, `
    window.dem = 0; window.chay = async () => { db = {}; collection = (_, c) => c; doc = (...a) => a.join("/"); getDoc = async () => ({ exists: () => true, data: () => ({ ds: [...GIAO_VIEN] }) });
      getDocsFromServer = async () => { window.dem++; return { docs: [] }; }; await docCongKhai(false); await new Promise(r => setTimeout(r, 900)); return window.dem; };`);
  const chay = async () => { await page.goto("/"); await page.waitForFunction(() => window.chay); return page.evaluate(() => window.chay()); };
  expect(await chay()).toBe(3); expect(await chay()).toBe(0);
  await page.evaluate(() => localStorage.setItem("lvkv-ck-luc", String(Date.now() - 4 * 36e5))); expect(await chay()).toBe(3);
});
test("giáo trình: học viên chỉ tải lại khi dấu phiên bản đổi, có gói thì đọc gói, gói lệch thì đọc từng bài", async ({ page }) => {
  const { text } = { text: await readFile(new URL("../assets/js/app.js", import.meta.url), "utf8") };
  const a = text.indexOf("  const gtKhoa ="), b = text.indexOf("  let gtDaTai"); expect(a).toBeGreaterThan(0);
  const kq = await page.evaluate(async ma => {
    const kho = {}, may = {}; let nghe, dem = 0, doc1 = 0, loi = false; const u = {}, nhan = [], docs = x => ({ exists: () => !!x, data: () => x });
    const f = new Function("m", `let { mail, isAdmin, lessons, user, u, db, doc, listen, store, resourceCache, getDoc, getDocsFromServer, writeBatch, setDoc, serverIssue } = m; ${ma}; gtNghe("q", s => { lessons.push(1); nhanBo(s); }); return gtDongGoi;`.replace("nhanBo(s)", "m.nhan.push(s.docs.map(x => x.data().ten).join())"));
    const dong = f({ nhan, mail: "a", isAdmin: false, lessons: [], user: u, u, db: {}, doc: (_, c, i) => i, listen: (_, fn) => { nghe = fn; }, store: { get: (k, d) => kho[k] ?? d, set: (k, v) => { kho[k] = v; } }, resourceCache: { read: async () => [] },
      getDoc: async i => { doc1++; return docs(may[i]); }, getDocsFromServer: async () => { dem++; return { docs: [docs({ ten: "từng bài" })] }; }, serverIssue() {}, setDoc: async (i, d) => { may[i] = { ...may[i], ...d }; },
      writeBatch: () => { const v = []; return { set: (i, d, o) => v.push([i, o ? { ...may[i], ...d } : d]), commit: async () => { if (loi) throw 1; v.forEach(([i, d]) => { may[i] = d; }); } }; } });
    const ra = []; for (const x of [{ luc: 1 }, { luc: 1 }, { luc: 2 }, { luc: 2 }]) { await nghe(docs(x)); ra.push(dem); }
    await dong([{ id: "a", ten: "Mắt 📘", nd: "x".repeat(2e5) }, { id: "b", ten: "Mũi", nd: "y".repeat(2e5) }]); const goi = may._meta.goi; await nghe(docs(may._meta)); const quaGoi = [dem, doc1, nhan.at(-1)];
    may._goi1 = { ...may._goi1, luc: 5 }; await nghe(docs({ ...may._meta, daxoa: ["x"] })); const lech = [dem, nhan.at(-1)];
    loi = true; await dong([{ id: "a", ten: "Mắt" }]); return { ra, goi, quaGoi, lech, hong: may._meta.goi };
  }, text.slice(a, b));
  expect(kq).toEqual({ ra: [1, 1, 2, 2], goi: 2, quaGoi: [2, 2, "Mắt 📘,Mũi"], lech: [3, "từng bài"], hong: 0 });
});
