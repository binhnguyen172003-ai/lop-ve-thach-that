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
    window.ghi = []; window.nap = ds => apXepHang(ds); window.hong = () => { xhLoi = true; veVinhDanh(); };
    window.ql = () => { user = { displayName: "Bình" }; mail = "b@x"; isAdmin = isTeacher = true; db = {}; collection = (_, c) => c; doc = c => c;
      writeBatch = () => { const o = []; return { set: (_, d) => o.push(d), commit: async () => { window.ghi.push(...o); apXepHang([...xhDS, ...o.map((d, i) => ({ id: "n" + window.ghi.length + i, ...d }))]); } }; }; veVinhDanh(); };`);
  await page.goto("/"); await page.waitForFunction(() => window.ql); const b = page.locator("#vd-body");
  await expect(b).toContainText("Đang tải"); await page.evaluate(() => window.hong()); await expect(b).toContainText("Chưa tải được");
  await page.evaluate(() => window.nap([])); await expect(b).toContainText("chưa có vinh danh"); await expect(page.locator("#vd-them")).toHaveCount(0);
  await page.evaluate(() => window.ql());
  await page.locator("#vd-them").click(); await page.locator("#vd-ten").fill("An <b>"); await page.locator("#vd-gc").fill("Thủ khoa thi thử"); await page.locator("#vd-xp").selectOption("-20"); await page.locator("#f-vd [type=submit]").click();
  await expect(page.locator(".vd-list")).toContainText("An <b>"); await page.waitForTimeout(800);
  await page.locator("#vd-cs").click(); await page.locator("#vd-ten").fill("Chi"); await page.locator("#f-vd [type=submit]").click();
  await expect(page.locator(".vd-cs")).toContainText("Lớp trưởng");
  expect((await page.evaluate(() => window.ghi)).map(d => [d.loai, d.xp, d.chucVu])).toEqual([["vinhdanh", undefined, undefined], ["xp", -20, undefined], ["cansu", undefined, "Lớp trưởng"]].map(x => x));
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await page.locator("#vinh-danh").screenshot({ path: test.info().outputPath("vd.png") });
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
test("giáo trình: học viên chỉ tải lại khi dấu phiên bản đổi", async ({ page }) => {
  const { text } = { text: await readFile(new URL("../assets/js/app.js", import.meta.url), "utf8") };
  const a = text.indexOf("  const gtKhoa ="), b = text.indexOf("  let gtDaTai"); expect(a).toBeGreaterThan(0);
  const kq = await page.evaluate(async ma => {
    const kho = {}; let nghe, dem = 0; const u = {};
    const moi = {}; const f = new Function("m", `let { mail, isTeacher, lessons, user, u, db, doc, listen, store, resourceCache, getDocsFromServer, serverIssue } = m; ${ma}; gtNghe("q", () => { lessons.push(1); });`);
    f({ mail: "a", isTeacher: false, lessons: [], user: u, u, db: {}, doc: () => 0, listen: (_, fn) => { nghe = fn; }, store: { get: (k, d) => kho[k] ?? d, set: (k, v) => { kho[k] = v; } }, resourceCache: { read: async () => [] }, getDocsFromServer: async () => { dem++; return {}; }, serverIssue() {} });
    const d = x => ({ exists: () => true, data: () => x }), ra = [];
    for (const x of [{ luc: 1 }, { luc: 1 }, { luc: 2 }, { luc: 2 }]) { await nghe(d(x)); ra.push(dem); } return ra;
  }, text.slice(a, b));
  expect(kq).toEqual([1, 1, 2, 2]);
});
