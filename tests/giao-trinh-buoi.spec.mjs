import { test, expect } from "./khong-mang-that.mjs";
import { readFile } from "node:fs/promises";
import { BUOI_MON } from "../data/buoi-mon.js";
// Nội dung giả: KHÔNG chép giáo án thật vào kho mã công khai
const mon = structuredClone(BUOI_MON);
for (const m of Object.values(mon)) for (const p of m.phan) p.kienThuc = [["Chung", "chung của " + p.phan]];
for (const m of Object.values(mon)) for (const p of m.phan) for (const b of p.buoi) Object.assign(b, { kienThuc: [["Các bước", "một → hai → ba → bốn"], ["Ý thử", "kiến thức của " + b.id]], lop: [["Mục tiêu", "thử"], ["Thực hành", ["việc một", "việc hai"]]], nha: ["bài nhà thử"], luuY: [["Lỗi hay gặp", "lỗi " + b.id]] });
const DAY_DU = process.env.GT_THAT ? await readFile(process.env.GT_THAT, "utf8") : JSON.stringify({ loai: "lvkv-giao-trinh-buoi", mon });
async function moTrang(page, json) {
  const loi = []; page.on("pageerror", e => loi.push(e.message));
  await page.route("https://**/*", r => r.abort());
  await page.addInitScript(() => localStorage.setItem("lvkv-phien", JSON.stringify({ mail: "fixture@example.com", ten: "Thử", approved: true, hv: { ten: "Thử", namSinh: 2011 } })));
  await page.route("**/assets/js/app.js?*", async r => { const s = await readFile(new URL("../assets/js/app.js", import.meta.url), "utf8");
    await r.fulfill({ contentType: "text/javascript", body: s + `
      window.gtMo = () => { myFeedback = { _mo: { "hhn-mui": 1 } }; renderTheoBuoi(); };
      window.gtNap = j => { window.gtGhi = []; window.gtJson = j; db = {}; mail ||= "fixture@example.com"; approved = true; doc = (d, ...p) => p.join("/"); setDoc = async (p, d) => { gtGhi.push([p, d]); if (p === "giaotrinh/_lotrinh") gtJson = d.json; };
        getDoc = async p => ({ data: () => p === "giaotrinh/_lotrinh" && gtJson ? { json: gtJson } : undefined }); noiDungCua = "";
        lessons = [{id:"x1",khoa:"Hình hoạ cơ bản",ten:"Vẽ quả lê",loai:"noi-dung",buoc:["x"]}]; course=null; renderLessons(); };` }); });
  await page.goto("/#giao-trinh"); await page.waitForFunction(() => window.gtNap); await page.evaluate(j => gtNap(j), json);
  await expect(page.locator(".tbuoi-bai h2")).toContainText("Buổi 1");
  return loi;
}
test("Giáo trình gộp: kiến thức nằm trong buổi, có sổ lỗi, đổi môn", async ({ page }) => {
  const loi = await moTrang(page, DAY_DU), kt = page.locator(".tbuoi-bai .tbuoi-kt");
  await expect(kt).toBeVisible(); await expect(page.locator(".gt-che-nut:visible")).toHaveCount(0);
  await page.click('[data-tbuoi-loi="hinh"]'); await expect(page.locator('[data-tbuoi-loi="hinh"]')).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => gtGhi.at(-1)[1].soLoi["keo-net-dan-net"].hinh > 1e12)).toBe(true);
  await page.click("[data-tbuoi-so]"); await expect(page.locator(".tbuoi-soloi")).toContainText("Sai hình");
  await page.click('#course-tabs [data-c="Hình hoạ người · Khối H"]'); await expect(page.locator(".tbuoi-ds-trong h3")).toHaveCount(20);
  await expect(page.locator(".tbuoi-bai")).not.toContainText("chung của"); if (!(await page.locator(".tbuoi-ds").evaluate(d => d.open))) await page.click(".tbuoi-ds > summary");
  await page.locator('.tbuoi-ds-trong [data-tbuoi-kt="1"]').click(); await expect(page.locator(".tbuoi-bai h2")).toHaveText("Mũi"); if (!process.env.GT_THAT) await expect(kt).toContainText("chung của Mũi");
  await expect(page.locator(".tbuoi-ds-trong [aria-current]")).toHaveCount(1); if (process.env.GT_THAT) await page.locator(".tbuoi-bai").screenshot({ path: `/tmp/kt-${test.info().project.name}.png` });
  await page.locator(".tbuoi-chuyen [data-tbuoi]").click(); await expect(page.locator(".tbuoi-bai h2")).toContainText("Mũi: chính diện");
  await expect(page.locator(".tbuoi-bai")).toContainText("Em nộp đủ bài của chuyên đề Mắt"); await page.evaluate(() => gtMo());
  await expect(kt).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  if (process.env.GT_THAT) for (const [i, c] of ["Hình hoạ cơ bản", "Hình hoạ người · Khối H", "Hình hoạ tượng · Khối V", "Màu & bố cục màu", "Mỹ thuật 2"].entries()) {
    await page.click(`#course-tabs [data-c="${c}"]`); await page.waitForTimeout(500);
    await page.locator(".tbuoi-bai").screenshot({ path: `/tmp/gt-${test.info().project.name}-${i}.png` }); }
  await page.goto("/#theo-buoi"); await expect(page).toHaveURL(/#giao-trinh/);
  expect(loi).toEqual([]);
});
test("Chưa nạp nội dung: vẫn thấy khung buổi; quản lý nạp tệp sai thì báo, tệp đúng thì hiện ngay", async ({ page }) => {
  const loi = await moTrang(page, "");
  await page.click('#course-tabs [data-c="Mỹ thuật 2"]'); await expect(page.locator(".tbuoi-bai")).toContainText("đang được cập nhật");
  const nap = n => page.setInputFiles("#nd-buoi", { name: "a.json", mimeType: "application/json", buffer: Buffer.from(n) });
  await nap("{}"); await expect(page.locator("#nd-buoi-st")).toHaveText(/không phải tệp/); expect(await page.evaluate(() => gtGhi.length)).toBe(0);
  await nap(DAY_DU); await expect(page.locator("#nd-buoi-st")).toHaveText(/Đã nạp xong/);
  await expect(page.locator(".tbuoi-bai .tbuoi-kt")).toBeVisible(); expect(loi).toEqual([]);
});
