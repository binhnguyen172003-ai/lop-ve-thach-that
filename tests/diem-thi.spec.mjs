// Phần Điểm thi: chọn trường → ngành → nhập điểm → thấy còn thiếu bao nhiêu, nên nâng môn nào.
import { test, expect } from "./khong-mang-that.mjs"; import { readFile } from "node:fs/promises";
test.use({ serviceWorkers: "block" });
test("khách tính điểm theo trình tự, đổi ngành và đổi trường thì kết quả đổi theo, tải lại vẫn còn", async ({ page }, info) => {
  const loi = []; page.on("pageerror", e => loi.push(e.message)); await page.route("https://**/*", r => r.abort());
  await page.goto("/#khoi"); await page.locator('[data-dt-khoi="H"]').click(); await expect(page).toHaveURL(/#tinh-diem$/);
  await page.locator('[data-dt-truong="MTCN"]').click(); await page.locator('[data-dt-nganh="Thiết kế đồ hoạ"]').click();
  await expect(page.locator(".dt-kq")).toContainText("trung bình 8,1/10");
  for (const [k, v] of [["m1", "8"], ["mt1", "6,5"], ["mt2", "7"]]) await page.locator(`[data-dd="${k}"]`).fill(v);
  await expect(page.locator(".dt-tong")).toContainText("21,50"); await expect(page.locator(".dt-tong")).toContainText("2,55"); await expect(page.locator(".dt-nang li").first()).toContainText("Hình hoạ"); await expect(page.locator('[data-dt-so="Gốm"]')).toHaveText("Thiếu 0,70");
  await page.locator('[data-dt-nganh="Gốm"]').click(); await expect(page.locator(".dt-tong")).toContainText("0,70"); await expect(page.locator('[data-dt-nganh="Gốm"]')).toHaveAttribute("aria-pressed", "true");
  await page.locator("#tinh-diem").screenshot({ path: info.outputPath("diem.png") }); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  await page.reload(); await expect(page.locator('[data-dt-nganh="Gốm"]')).toHaveAttribute("aria-pressed", "true"); await expect(page.locator('[data-dd="mt1"]')).toHaveValue("6,5");
  await page.locator('[data-dt-truong="HAU"]').click(); await page.locator('[data-dt-cach="HAU-V"]').click(); await expect(page.locator('[data-dd="mt1"]')).toHaveValue("3,25"); await expect(page.locator('[data-dd="toan"]')).toHaveValue(""); await expect(page.locator('[data-dt-phu="mt1"]')).toContainText("bằng 6,5/10 ở lớp"); await page.locator('[data-dd="mt1"]').fill("7"); await expect(page.locator('[data-dt-phu="mt1"]')).toContainText("chấm thang 5"); await page.locator('[data-dt-doi5="mt1"]').click(); await expect(page.locator('[data-dd="mt1"]')).toHaveValue("3,5"); await expect(page.locator('[data-dt-phu="toan"]')).toHaveText("Nhân 1,4"); await expect(page.locator(".dt-nhap")).toContainText("Văn hoá"); await page.locator('[data-dd="toan"]').fill("85"); await expect(page.locator('[data-dt-phu="toan"]')).toContainText("xem lại dấu phẩy"); await page.locator('[data-dd="toan"]').fill("8"); await expect(page.locator('[data-dt-phu="toan"]')).toHaveText("Nhân 1,4"); await expect(page.locator(".dt-ct")).toContainText("Thang 40"); expect(loi).toEqual([]);
});
test("học viên: gợi ý theo trường trong hồ sơ, dùng điểm anh chị chấm, mở giáo trình môn yếu, Tổng quan hiện mục tiêu", async ({ page }, info) => {
  const loi = []; page.on("pageerror", e => loi.push(e.message)); await page.route("https://**/*", r => r.abort());
  await page.route("**/assets/js/app.js?*", async r => r.fulfill({ contentType: "text/javascript", body: await readFile(new URL("../assets/js/app.js", import.meta.url), "utf8") + `
    window.ghi = []; window.hv = () => { db = {}; doc = (_, ...p) => p.join("/"); collection = (_, c) => c; query = c => c; where = () => 0; onSnapshot = () => () => {}; getDoc = async () => ({ exists: () => false, data: () => ({}) }); setDoc = async (p, d) => { ghi.push([p, d]); }; user = { displayName: "Em Thử", email: "e@x" }; mail = "e@x"; approved = true; isTeacher = isAdmin = needVerify = false; myHv = { ten: "Nguyễn Em Thử", coso: "Bình Phú", truongThi: "HAU", khoi: "Khối H", khoaCap: null, chuongTrinh: "Luyện thi Khối H" };
      homework = [{ id: "h1", ten: "Tĩnh vật", khoa: "Hình hoạ cơ bản" }, { id: "h2", ten: "Trung thu", khoa: "Màu & bố cục màu" }]; myFeedback = { h1: { diem: "6", luc: 2 }, h2: { diem: "7,5", luc: 1 } }; myProgress = { bai: {}, baitap: {}, xem: {}, buoi: {} };
      tinhDiemM = null; veTinhDiem(); renderLocks("ok"); renderAccNav(); renderTiles(); };` }));
  await page.goto("/#tinh-diem"); await page.waitForFunction(() => window.hv); await page.evaluate(() => { localStorage.removeItem("lvkv-diem-do"); hv(); });
  await expect(page.locator('[data-dt-cach="HAU-H"]')).toHaveAttribute("aria-pressed", "true"); await page.locator('[data-dt-dung="mt1"]').click(); await expect(page.locator('[data-dd="mt1"]')).toHaveValue("6"); await page.locator('[data-dt-dung="mt2"]').click(); await page.locator('[data-dd="m1"]').fill("8");
  await expect(page.locator(".dt-nang li").first()).toContainText("Muốn lên 7"); await expect(page.locator(".dt-nang li").first()).toContainText("Đúng hình"); await expect(page.locator(".dt-muc li.dang").first()).toContainText("Đúng hình"); await page.locator("#tinh-diem").screenshot({ path: info.outputPath("hv.png") });
  await page.evaluate(() => { location.hash = "#tong-quan"; }); await expect(page.locator(".dash-mt")).toContainText("Nâng trước: Hình hoạ"); expect(await page.evaluate(() => ghi.some(g => g[0] === "tiendo/e@x" && g[1].mucTieu?.cach === "HAU-H"))).toBe(true);
  await page.screenshot({ path: info.outputPath("tong-quan.png"), fullPage: true }); expect(loi).toEqual([]);
});
