// Điểm danh theo ca hay học, Kho trong Vận hành, menu điện thoại gộp về thanh dưới, Góc nghệ thuật ẩn chủ đề trống. Dữ liệu giả.
import { test, expect } from "./khong-mang-that.mjs"; import { readFile } from "node:fs/promises";
test.use({ serviceWorkers: "block" });
const them = `
  window.dat = async (vai = "ql", daHoc = 12) => { db = {}; doc = (_, ...p) => p.join("/"); collection = (_, c) => c; query = c => c; orderBy = where = limit = () => 0; onSnapshot = () => () => {}; getDoc = async () => ({ exists: () => false, data: () => ({}) }); window.ghi = [];
    writeBatch = () => ({ set: (p, d) => ghi.push([p, d]), commit: async () => {} }); setDoc = async (p, d) => { ghi.push([p, d]); }; user = { displayName: "Bình", email: "b@x" }; mail = "b@x"; approved = true; isTeacher = isAdmin = vai === "ql"; needVerify = false; myHv = { ten: "Em Thử", coso: "Bình Phú" };
    roster = Array.from({ length: 64 }, (_, i) => ({ id: "hv" + i + "@x", gmail: "hv" + i + "@x", ten: "Học viên " + String(i).padStart(2, "0"), coso: "Bình Phú", chuongTrinh: "Luyện thi Khối H" })); progressAll = {}; feedbackAll = {}; teachers = [];
    const ngay = $("#dd-ngay").value, ca = $("#dd-ca").value, truoc = congNgay(ngay, -7) + "_" + ca; diemdanhAll = Object.fromEntries(roster.slice(0, daHoc).map(r => [r.id, { [truoc]: "co" }])); window.K = ngay + "_" + ca;
    ["roster","attendance","progress","feedback"].forEach(k => { staffReady.add(k); staffSynced.add(k); }); window.__rosterReady = true; reqCount = 2;
    if (isAdmin) { document.querySelectorAll("[data-teacher],[data-admin]").forEach(x => x.hidden = false); $("#dd-lock").hidden = true; }
    khoMon = { a: { ma: "a", ten: "Giấy Roman", loai: "Giấy", gia: 2000, von: 1000, ton: 9 } }; khoDaTai = true;
    renderLocks("ok"); renderAccNav(); renderTiles(); renderAttend();
    const m = await taiVanHanh(); m.batDau({ db, fs: { collection, doc, getDoc, setDoc, deleteDoc, writeBatch, query, orderBy, where, limit, onSnapshot, deleteField }, themHuy: () => {}, mail, fastData: null, ten: "Bình", isAdmin, isTeacher, toast, moHop, nenAnh, homNay: todayVN, giaoVien: () => [], hocVien: () => roster, gvToi: () => null, taiCSV, ddCa, ddNgay, doiCa: renderAttend, apTKB, moKho }); };
  window.__veKho = () => renderKho(); window.datArt = ds => { artRows = ds; ghiArt(); artWorkspace.update({ rows: artRows, canManage: isAdmin, staff: true, mail, marks: {}, seen: {}, viewers: [] }); };`;
const mo = async (page, ...a) => {
  await page.route("https://**/*", r => r.abort());
  await page.route("**/assets/js/app.js?*", async r => r.fulfill({ contentType: "text/javascript", body: await readFile(new URL("../assets/js/app.js", import.meta.url), "utf8") + them }));
  await page.goto("/#diem-danh"); await page.waitForFunction(() => window.dat); await page.evaluate(a => window.dat(...a), a); };
const laDT = page => page.viewportSize().width <= 760;

test("điểm danh chỉ hiện em hay học ca, xem đủ được, tìm được cả lớp; em vừa điểm danh ở lại danh sách", async ({ page }, info) => {
  const loi = []; page.on("pageerror", e => loi.push(e.message)); await mo(page);
  const the = page.locator("#dd-list .dd-hv"); await expect(the).toHaveCount(12); await expect(page.locator(".dds-t").first()).toContainText("12 em hay học ca này");
  await page.screenshot({ path: info.outputPath("hay-hoc.png"), fullPage: true });
  await page.locator('[data-dd-du="1"]').click(); await expect(the).toHaveCount(64); await page.screenshot({ path: info.outputPath("du.png") });
  await page.locator('[data-dd-du=""]').click(); await expect(the).toHaveCount(12);
  await page.locator("#dd-search").fill("viên 40"); await expect(the).toHaveCount(1); await page.locator('#dd-list [data-v="co"]').click();
  await page.locator("#dd-search").fill(""); await expect(the).toHaveCount(13);
  await page.evaluate(() => { const o = document.querySelector("#dd-ngay"); o.value = "2020-01-08"; o.dispatchEvent(new Event("change")); });   // ca chưa có dữ liệu: hiện cả lớp, có lời giải thích
  await expect(the).toHaveCount(64); await expect(page.locator(".dds-moi")).toBeVisible(); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true); expect(loi).toEqual([]);
});

test("Kho nằm ở thẻ Kho trong Vận hành, link cũ vẫn tới; đang nhập thì không bị vẽ lại", async ({ page }, info) => {
  const loi = []; page.on("pageerror", e => loi.push(e.message)); await mo(page);
  await page.evaluate(() => { location.hash = "#tong-quan"; }); await expect(page.locator("#v-tong-quan #kho")).toHaveCount(0);
  await page.evaluate(() => { location.hash = "#kho"; }); await expect(page).toHaveURL(/#van-hanh$/); await expect(page.locator("#kho-body .kho-tabs")).toBeVisible(); await expect(page.locator('[data-vh="kho"]')).toHaveAttribute("aria-selected", "true");
  await page.screenshot({ path: info.outputPath("kho.png") });
  await page.locator('[data-kt="gd"]').click(); await page.locator("#kho-ai").fill("Bảo"); await page.evaluate(() => window.__veKho());
  await expect(page.locator("#kho-ai")).toHaveValue("Bảo");
  await page.locator('[data-vh="ca"]').click(); await expect(page.locator("#kho")).toBeHidden(); await page.locator('[data-vh="kho"]').click(); await expect(page.locator("#kho")).toBeVisible(); expect(loi).toEqual([]);
});

test("điện thoại chỉ còn thanh dưới, nút Thêm mở đủ mục còn lại và sáng đúng trang", async ({ page }, info) => {
  const loi = []; page.on("pageerror", e => loi.push(e.message)); await mo(page); if (!laDT(page)) { await expect(page.locator("#acc-nav")).toBeVisible(); return; }
  await expect(page.locator("#acc-nav")).toBeHidden(); const nut = page.locator('#tab-duoi [href="#them"]'); await expect(nut.locator(".tab-so")).toHaveText("2");
  await nut.click(); const o = page.locator(".them-luoi a"); await expect(o.filter({ hasText: "Quản lý" })).toBeVisible(); await expect(o.filter({ hasText: "Kho hoạ cụ" })).toBeVisible(); await expect(o.filter({ hasText: "Tài khoản" })).toBeVisible();
  await page.waitForTimeout(500); await page.screenshot({ path: info.outputPath("them.png") });
  await o.filter({ hasText: "Quản lý" }).click(); await expect(page.locator(".hop-ov")).toHaveCount(0); await expect(page).toHaveURL(/#duyet$/);
  await expect(nut).toHaveAttribute("aria-current", "page"); await expect(nut.locator("span")).toHaveText("Quản lý"); await page.waitForTimeout(700); await page.screenshot({ path: info.outputPath("quan-ly.png") });
  await page.evaluate(() => { location.hash = "#bai-tap"; }); await expect(nut.locator("span")).toHaveText("Thêm"); expect(loi).toEqual([]);
});

test("Góc nghệ thuật trống thì học viên không thấy, quản lý vẫn thấy; có bài thì chỉ hiện chủ đề có bài", async ({ page }) => {
  await mo(page, "ql"); expect(await page.evaluate(() => document.querySelector('[data-acc="goc-nghe-thuat"]').hidden)).toBe(false);
  await mo(page, "hv"); expect(await page.evaluate(() => document.querySelector('[data-acc="goc-nghe-thuat"]').hidden)).toBe(true);
  await page.evaluate(() => { location.hash = "#goc-nghe-thuat"; }); await expect(page.locator("#art-list")).toContainText("Anh chị đang soạn"); await expect(page.locator("#art-list [data-category]")).toHaveCount(0);
  await page.evaluate(() => window.datArt([{ id: "x", phan: "goc-nghe-thuat", khoa: "Phim & nghệ thuật", ten: "Phim màu", loai: "video", an: false }]));
  await expect(page.locator("#art-list [data-category]")).toHaveCount(1); expect(await page.evaluate(() => document.querySelector('[data-acc="goc-nghe-thuat"]').hidden)).toBe(false);
});
