// Giáo trình phải nhẹ: mở lại web thấy bài ngay từ bản lưu trên máy, dữ liệu mới về mà không đổi gì thì trang đứng yên. Dữ liệu giả.
import { test, expect } from "./khong-mang-that.mjs"; import { readFile } from "node:fs/promises"; import { BUOI_MON } from "../data/buoi-mon.js";
const mon = structuredClone(BUOI_MON); for (const m of Object.values(mon)) for (const p of m.phan) { p.kienThuc = [["Ý", "của " + p.phan]]; for (const b of p.buoi) Object.assign(b, { kienThuc: [["Ý thử", "bản lưu " + b.id]], lop: [["Mục tiêu", "thử"]], nha: ["nhà"], luuY: [] }); }
const J = JSON.stringify({ loai: "lvkv-giao-trinh-buoi", mon }), bai = [1, 2].map(i => ({ id: "b" + i, khoa: "Hình hoạ cơ bản", ten: "Khối kép: bài " + i, loai: "noi-dung", buoc: [], noidung: "### A\n\n- ruột bài " + i }));
async function mo(page) {
  const loi = []; page.on("pageerror", e => loi.push(e.message)); await page.route("https://**/*", r => r.abort());
  await page.addInitScript(([j, b]) => { if (localStorage.getItem("da-gieo")) return; localStorage.setItem("da-gieo", "1"); localStorage.setItem("lvkv-phien", JSON.stringify({ mail: "f@e.com", ten: "Thử", approved: true, hv: { ten: "Thử", namSinh: 2011 } }));
    localStorage.setItem("lvkv-dulieu-f@e.com", JSON.stringify({ homework: [], myProgress: { bai: {}, baitap: {} }, myFeedback: {} })); localStorage.setItem("lvkv-dulieu-bai-f@e.com", b); localStorage.setItem("lvkv-dulieu-lotrinh-f@e.com", j); }, [J, JSON.stringify(bai)]);
  await page.route("**/assets/js/app.js?*", async r => r.fulfill({ contentType: "text/javascript", body: await readFile(new URL("../assets/js/app.js", import.meta.url), "utf8") + `
    window.T = { ve: () => renderLessons(), luu: () => saveData(), doiBai: () => { lessons = [...lessons]; }, xoa: () => xoaDuLieu(mail), nguoiKhac: () => { getDoc = async () => ({ data: () => undefined }); mail = "g@e.com"; renderLessons(); },
      may: async j => { let n = 0; db = {}; doc = (d, ...p) => p.join("/"); getDoc = async () => { n++; return { data: () => ({ json: j }) }; }; noiDungCua = ""; await taiNoiDungBuoi(); return n; } };` }));
  await page.goto("/#giao-trinh"); await page.waitForFunction(() => window.T); return loi;
}
test("mở lại web: bài hiện từ bản lưu dù chưa có mạng; máy chủ trả bản mới thì đổi; đổi người thì không thấy nữa", async ({ page }) => {
  const loi = await mo(page), b = page.locator(".tbuoi-bai"); await expect(b).toContainText("bản lưu");
  await page.evaluate(() => { document.querySelector(".tbuoi-bai h2").dataset.cu = "1"; });
  expect(await page.evaluate(j => T.may(j), J)).toBe(1); await expect(b.locator("h2[data-cu]")).toHaveCount(1);
  await page.evaluate(j => T.may(j), J.replaceAll("bản lưu", "bản mới")); await expect(b).toContainText("bản mới"); expect(await page.evaluate(() => localStorage.getItem("lvkv-dulieu-lotrinh-f@e.com").includes("bản mới"))).toBe(true);
  await page.evaluate(() => T.nguoiKhac()); await expect(b).not.toContainText("bản mới"); await page.evaluate(() => { localStorage.setItem("lvkv-dulieu-lotrinh-g@e.com", "x"); T.xoa(); });
  expect(await page.evaluate(() => Object.keys(localStorage).filter(k => k.includes("g@e.com") && k.startsWith("lvkv-dulieu-")))).toEqual([]); expect(loi).toEqual([]);
});
test("bài đọc thêm mở ra mới dựng, đang mở thì vẽ lại vẫn mở; không đổi thì không vẽ, bài không đổi thì không ghi lại", async ({ page }) => {
  const loi = await mo(page); await expect(page.locator(".tbuoi-bai")).toContainText("bản lưu"); await page.evaluate(() => document.querySelector('[data-tbuoi-kt="1"]').click());
  const d = page.locator(".tbuoi-bai details[data-doc]"); await expect(d).toHaveCount(2); expect(await d.first().locator(".tbuoi-ltnd").innerHTML()).toBe("");
  await d.first().locator("summary").click(); await expect(d.first()).toContainText("ruột bài 1");
  await page.evaluate(() => { document.querySelector(".tbuoi-bai h2").dataset.cu = "1"; T.ve(); }); await expect(page.locator(".tbuoi-bai h2[data-cu]")).toHaveCount(1); await expect(d.first()).toHaveAttribute("open", "");
  await page.evaluate(() => { document.querySelector('[data-tbuoi-kt="0"]').click(); document.querySelector('[data-tbuoi-kt="1"]').click(); }); await expect(d.first()).toContainText("ruột bài 1");
  const ghi = () => page.evaluate(async () => { const g = []; const cu = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { g.push(k); return cu.call(this, k, v); }; T.luu(); await new Promise(r => setTimeout(r, 500)); Storage.prototype.setItem = cu; return g.includes("lvkv-dulieu-bai-f@e.com"); });
  expect(await ghi()).toBe(false); await page.evaluate(() => T.doiBai()); expect(await ghi()).toBe(true); expect(loi).toEqual([]);
});
