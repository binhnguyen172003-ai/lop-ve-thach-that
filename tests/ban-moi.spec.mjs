// Lỗi thật 25/12/2026: app cài trên màn hình chính mở bản đã lưu, đang mở thì không biết web vừa có bản mới, sửa xong Boss vẫn thấy giao diện cũ.
import { test, expect } from "./khong-mang-that.mjs";
const moTrang = async (page, ban) => { const dem = { n: 0 }; page.on("load", () => dem.n++); await page.context().route("**/ban.txt*", r => r.fulfill({ body: ban.ma })); await page.goto("/?app=1#gioi-thieu"); await page.waitForFunction(() => navigator.serviceWorker.controller); return dem; };
const banWorker = page => page.evaluate(() => new URL(navigator.serviceWorker.controller.scriptURL).searchParams.get("v"));
const hoiLai = page => page.evaluate(() => { const d = Date.now.bind(Date), t = 61000 + (window.__lech = (window.__lech || 0) + 61000); Date.now = () => d() + t; dispatchEvent(new Event("online")); });
test("vừa mở app mà web có bản mới: tự cài rồi tự tải lại, không tải lại vòng tròn", async ({ page }) => {
  const loi = []; page.on("pageerror", e => loi.push(e.message)); const dem = await moTrang(page, { ma: "abcd1234" });
  await expect.poll(() => dem.n, { timeout: 15000 }).toBeGreaterThanOrEqual(2); await page.waitForTimeout(3000); const n = dem.n; await page.waitForTimeout(3000); expect(dem.n).toBe(n); expect(n).toBeLessThanOrEqual(4); expect(loi).toEqual([]);
});
test("đang mở hộp thoại thì không tự tải lại, chỉ hiện dòng báo; chuyển app ra nền thì mới tải", async ({ page }) => {
  const ban = { ma: "dev" }, dem = await moTrang(page, ban); await page.waitForTimeout(1500); const n = dem.n; await expect(page.locator("#app-update")).toHaveCount(0);
  await page.evaluate(() => { const h = document.createElement("div"); h.className = "hop-ov"; h.id = "gia"; h.style.display = "none"; document.body.append(h); }); ban.ma = "abcd1234"; await hoiLai(page);
  await expect(page.locator("#app-update")).toContainText("Có bản mới", { timeout: 15000 }); expect(await banWorker(page)).toBe("abcd1234"); expect(dem.n).toBe(n); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await page.evaluate(() => { document.getElementById("gia").remove(); Object.defineProperty(document, "hidden", { get: () => true, configurable: true }); document.dispatchEvent(new Event("visibilitychange")); }); await expect.poll(() => dem.n, { timeout: 10000 }).toBeGreaterThan(n);
});
