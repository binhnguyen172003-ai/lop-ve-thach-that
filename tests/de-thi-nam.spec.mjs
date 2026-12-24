import { test, expect } from "./khong-mang-that.mjs";
import { DE_THI, TRUONG_DE, MON_DE } from "../data/de-thi-nam.js";
test("đề nào cũng có trường, môn, nguồn; khung có đủ kích thước", () => {
  for (const d of DE_THI) {
    expect(TRUONG_DE.some(t => t.ma === d.truong) && !!MON_DE[d.mon] && (d.lop || d.luyen || /^https:\/\//.test(d.nguon) || /^[\w-]{25,}$/.test(d.tuong)) && !!d.de, `${d.nam} ${d.ten}`).toBe(true);
    if (d.khung) expect(d.khung.a > 0 && (d.khung.k === "tron" || d.khung.b > 0)).toBe(true);
  }
});
test("chọn trường, mở đề, sang đề sau, quay lại danh sách", async ({ page }) => {
  await page.route("**/de-thi-fixture", r => r.fulfill({ contentType: "text/html", body: '<!doctype html><meta name="viewport" content="width=device-width"><html data-theme="dark"><link rel="stylesheet" href="/assets/css/style.css"><main class="wrap" id="v-de-thi"><div id="dt-body"></div></main>' }));
  await page.goto("/de-thi-fixture");
  await page.evaluate(async () => { const m = await import("/assets/js/de-thi-nam.js"); m.taoDeThi(document.querySelector("#dt-body"), { esc: s => String(s ?? "") }).ve(); });
  await page.locator('[data-dtn-truong="mtcn"]').click(); await page.locator(".dtn-dong", { hasText: "Điện thoại và ứng dụng" }).click();
  await expect(page.locator(".dtn-to")).toContainText("đáy lớn 35 cm, đáy nhỏ 20 cm, cao 25 cm"); await expect(page.locator(".dtn-khung")).toBeVisible();
  await expect(page.locator(".dtn-to")).toContainText("Không ghi chữ, số");
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  await page.getByRole("button", { name: "Đề sau" }).click(); await expect(page.locator(".dtn-to h3")).toHaveText("75 năm thành lập trường");
  await page.locator("[data-dtn-dong]").click(); await expect(page.locator(".dtn-dong")).toHaveCount(DE_THI.filter(d => d.truong === "mtcn").length);
});
test("Kiến trúc tách khối H, khối V; đề không trùng nhau", async ({ page }) => {
  const khoa = DE_THI.map(d => [d.truong, d.nam, d.mon, d.ten].join("|")); expect(khoa.filter((k, i) => khoa.indexOf(k) !== i)).toEqual([]);
  await page.route("**/de-thi-fixture", r => r.fulfill({ contentType: "text/html", body: '<!doctype html><meta name="viewport" content="width=device-width"><html data-theme="dark"><link rel="stylesheet" href="/assets/css/style.css"><main class="wrap" id="v-de-thi"><div id="dt-body"></div></main>' }));
  await page.goto("/de-thi-fixture");
  await page.evaluate(async () => { const m = await import("/assets/js/de-thi-nam.js"); m.taoDeThi(document.querySelector("#dt-body"), { esc: s => String(s ?? "") }).ve(); });
  await expect(page.locator(".dtn-dong", { hasText: "Ẩm thực truyền thống" })).toHaveCount(1); await expect(page.locator(".dtn-dong", { hasText: "Tượng bé trai" })).toHaveCount(0);
  await page.locator('[data-dtn-khoi="V"]').click(); await expect(page.locator(".dtn-dong", { hasText: "Tượng bé trai" })).toHaveCount(1);
  await page.locator('[data-dtn-truong="huce"]').click(); await expect(page.locator(".dtn-ghi")).toContainText("không có môn màu");
});
