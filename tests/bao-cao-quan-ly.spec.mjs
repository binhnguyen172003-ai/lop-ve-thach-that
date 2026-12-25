import { test, expect } from "./khong-mang-that.mjs"; import { mo, cong } from "./gia-lap-van-hanh.mjs";
const kho = { "caday/a": cong("2026-12-22", "toi", "Bình Phú", "linh", "Kiều Huyền Linh"), "caday/b": cong("2026-12-21", "toi", "Kim Quan", "duc", "Bùi Anh Đức") };
const chay = (page, ma) => page.evaluate(m => { window.chay(m); }, ma);
const tab = (page, k) => page.locator(`#vh-body [data-vh="${k}"]`);
test("Báo cáo: chỉ quản lý thấy, đổi kỳ thì số đổi theo, không tràn ngang", async ({ page }) => {
  await mo(page, "ql", { hash: "#van-hanh", kho }); await chay(page, `diemdanhAll = { "an@x": { "2026-12-22_toi": "co", "2026-12-21_toi": "vang", "2026-12-15_toi": "co" } }; reqCount = 2`);
  const khac = page.locator(".vh-nut-khac"); if (await khac.isVisible()) await khac.click();   // điện thoại: Báo cáo nằm trong nút Khác
  await tab(page, "bc").click(); const o = page.locator(".rp");
  await expect(o.locator(".rp-so dd").first()).toHaveText("1"); await expect(o).toContainText("thứ 3 tuần trước: 1"); await expect(o).toContainText("Kiều Huyền Linh"); await expect(o).not.toContainText("Bùi Anh Đức");
  await o.getByRole("tab", { name: "Tuần này" }).click(); await expect(page.locator(".rp")).toContainText("Bùi Anh Đức"); await expect(page.locator(".rp")).toContainText("1 có mặt · 1 vắng");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  if (process.env.CHUP) await page.locator(".rp").screenshot({ path: `${process.env.CHUP}/bc-${page.viewportSize().width}.png` });
  await page.locator('.rp [data-id="sc"], .rp a[href="#duyet"]').first().click();
});
test("Giáo viên không có thẻ Báo cáo", async ({ page }) => { await mo(page, "linh", { hash: "#van-hanh", kho }); await expect(tab(page, "cc")).toBeVisible(); await expect(tab(page, "bc")).toHaveCount(0); });
test("Điện thoại: chuông và Bé Chì nằm trong nút Thêm", async ({ page }) => {
  await mo(page, "ql", { hash: "#van-hanh", kho }); const hep = page.viewportSize().width <= 760; await page.evaluate(() => window.__troLy.dangNhap({ ten: "Bình", mail: "ql@x", vaiTro: "ql" }));
  if (!hep) return expect(page.locator("#tl-nhac-nut")).toBeVisible();
  await expect(page.locator("#tl-nhac-nut")).toBeHidden(); await expect(page.locator("#tl-chat-nut")).toBeVisible();
  if (process.env.CHUP) await page.screenshot({ path: `${process.env.CHUP}/thanh.png` });
  await page.locator('#tab-duoi [href="#them"]').click(); if (process.env.CHUP) await page.screenshot({ path: `${process.env.CHUP}/them.png` });
  await page.locator('[data-tl="nhac"]').click(); await expect(page.locator("#tl-nhac")).toBeVisible(); await page.locator("#tl-nhac [data-dong]").click();
  await page.locator('#tab-duoi [href="#them"]').click(); await page.locator('[data-tl="chat"]').click(); await expect(page.locator("#tl-chat")).toBeVisible();
});
test("Cấp và gỡ quyền quản lý; quản lý thường không cấp được", async ({ page }) => {
  await mo(page, "ql", { hash: "#duyet", kho });
  await chay(page, `quanLy = [{ id: "ql@x", ten: "Bình", chu: true }]; renderQuanLy();`);
  await page.fill("#ql-ad-mail", "Phu@Gmail.com"); await page.fill("#ql-ad-ten", "Gmail phụ"); await page.locator('[name="ql-ad-q"][value="chu"]').check();
  if (process.env.CHUP) await page.evaluate(() => document.querySelector("#ql-ad-h").scrollIntoView()), await page.screenshot({ path: `${process.env.CHUP}/ql-${page.viewportSize().width}.png` });
  const nut = page.locator("#f-ql button[type=submit]"); await nut.click(); expect(await page.evaluate(() => kho["admins/phu@gmail.com"])).toBeUndefined(); await expect(nut).toContainText("phu@gmail.com");
  await nut.click(); await expect.poll(() => page.evaluate(() => kho["admins/phu@gmail.com"])).toMatchObject({ gmail: "phu@gmail.com", ten: "Gmail phụ", chu: true, nguoi: "ql@x" });
  await chay(page, `quanLy.push({ id: "phu@gmail.com", ten: "Gmail phụ", chu: true }); renderQuanLy();`);
  const go = page.locator('[data-rmql="phu@gmail.com"]'); await go.click(); await go.click(); await expect.poll(() => page.evaluate(() => kho["admins/phu@gmail.com"])).toBeUndefined();
  await chay(page, `quanLy = [{ id: "ql@x", ten: "Bình", chu: false }]; renderQuanLy();`); await expect(page.locator("#f-ql")).toHaveCount(0); await expect(page.locator("[data-rmql]")).toHaveCount(0);
});
