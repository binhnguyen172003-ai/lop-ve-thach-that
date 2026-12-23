import { test, expect } from "./khong-mang-that.mjs";
import { readFile } from "node:fs/promises";
// Nội quy trong phiếu tạo tài khoản: phải đồng ý mới gửi, phải đồng ý mới duyệt; luật Firebase cũ không làm mất phiếu.
async function mo(page, hash) {
  const loi = []; page.on("pageerror", e => loi.push(e.message));
  await page.route("https://**/*", r => r.abort());
  await page.route("**/assets/js/app.js?*", async r => r.fulfill({ contentType: "text/javascript", body: await readFile(new URL("../assets/js/app.js", import.meta.url), "utf8") + `
    window.nqGia = (luatCu, phieu) => { window.nqGhi = []; db = {}; doc = (d, ...p) => p.join("/"); configured && 0;
      setDoc = async (p, d) => { if (luatCu && "noiQuy" in d) throw Object.assign(new Error("x"), { code: "permission-denied" }); nqGhi.push([p, d]); };
      writeBatch = () => ({ set: (p, d) => nqGhi.push([p, d]), delete: () => {}, commit: async () => {} });
      user = { displayName: "Lê An", email: "an@x.vn" }; mail = "an@x.vn"; approved = isTeacher = isAdmin = needVerify = editingReq = false; guiEmailThongBao = () => {}; renderAccount(phieu || false);
      document.querySelectorAll("#v-tai-khoan").forEach(e => { e.hidden = false; }); };
    window.nqDuyet = ds => { nqGia(false); isAdmin = isTeacher = true; requests = ds; let e = document.getElementById("requests"); while (e && e !== document.body) { e.hidden = false; if (e.tagName === "DETAILS") e.open = true; e = e.parentElement; } renderRequests(); };` }));
  await page.goto(hash); await page.waitForFunction(() => window.nqDuyet); return loi;
}
async function dien(page) {
  await page.fill("#rg-ten", "Lê An"); await page.fill("#rg-nam", "2010-05-05"); await page.fill("#rg-sdtph", "0912345678");
  await page.selectOption("#rg-cs", "Bình Phú"); await page.selectOption("#rg-ct", "Vẽ cơ bản"); await page.check("#rg-dy");
}
const cuoi = page => page.evaluate(() => nqGhi.at(-1));
test("chưa đồng ý thì không gửi được; đồng ý thì phiếu ghi bản nội quy", async ({ page }) => {
  const loi = await mo(page, "/#tai-khoan"); await page.evaluate(() => nqGia(false));
  await expect(page.locator("#rg-nq-khung li")).toHaveCount(9);
  await page.selectOption("#rg-cs", "Online"); await expect(page.locator("#rg-nq-khung")).not.toContainText("cất gọn ghế");
  await dien(page); await expect(page.locator("#rg-nq-khung")).toContainText("cất gọn ghế");
  await page.click("#rg-btn"); expect(await page.evaluate(() => nqGhi.length)).toBe(0);
  await page.locator("#rg-nq-khung").screenshot({ path: test.info().outputPath("noi-quy.png") });
  await page.check("#rg-nq"); await page.click("#rg-btn"); await expect(page.locator("#card-wait")).toBeVisible(); await expect(page.locator("#wait-nq")).toBeHidden();
  const [p, d] = await cuoi(page); expect(p).toBe("yeucau/an@x.vn"); expect(d.noiQuy).toMatch(/^\d{4}-\d\d-\d\d$/); expect(d.ghiChu).toBe("");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true); expect(loi).toEqual([]);
});
test("giáo viên không phải đồng ý nội quy học viên", async ({ page }) => {
  await mo(page, "/#tai-khoan"); await page.evaluate(() => nqGia(false)); await page.selectOption("#rg-vt", "giaovien"); await expect(page.locator("#rg-nq-khung")).toBeHidden();
  await page.fill("#rg-ten", "Cô Hoa"); await page.fill("#rg-sdtgv", "0912345678"); await page.selectOption("#rg-cs", "Kim Quan"); await page.check("#rg-dy"); await page.click("#rg-btn");
  await expect(page.locator("#card-wait")).toBeVisible(); expect((await cuoi(page))[1].noiQuy).toBeUndefined();
});
test("máy chủ còn luật cũ: phiếu vẫn gửi được, lời nhắn dài không vượt 300 chữ", async ({ page }) => {
  await mo(page, "/#tai-khoan"); await page.evaluate(() => nqGia(true)); await dien(page); await page.fill("#rg-gc", "a".repeat(300)); await page.check("#rg-nq"); await page.click("#rg-btn");
  await expect(page.locator("#card-wait")).toBeVisible(); const d = (await cuoi(page))[1]; expect(d.noiQuy).toBeUndefined(); expect(d.ghiChu).toContain("[Đồng ý nội quy "); expect(d.ghiChu.length).toBeLessThanOrEqual(300);
});
test("phiếu cũ: bấm đồng ý ngay ở thẻ chờ duyệt", async ({ page }) => {
  await mo(page, "/#tai-khoan"); await page.evaluate(() => nqGia(false, { vaiTro: "hocvien", ten: "Lê An", ghiChu: "Em chào anh", guiLuc: 1 }));
  await expect(page.locator("#wait-nq")).toBeVisible(); await page.locator("#card-wait").screenshot({ path: test.info().outputPath("cho-duyet.png") });
  await page.click("#btn-nq"); await expect(page.locator("#wait-nq")).toBeHidden(); expect((await cuoi(page))[1].noiQuy).toBeTruthy();
});
test("quản lý: chưa đồng ý thì chưa duyệt được, đồng ý rồi thì duyệt", async ({ page }) => {
  await mo(page, "/#tai-khoan"); await page.evaluate(() => nqDuyet([{ id: "a@x", gmail: "a@x", vaiTro: "hocvien", ten: "Chưa Đồng Ý", guiLuc: 1 }, { id: "b@x", gmail: "b@x", vaiTro: "hocvien", ten: "Đã Đồng Ý", ghiChu: "Chào anh [Đồng ý nội quy 2026-12-22]", guiLuc: 1 }]));
  const the = page.locator("#requests .req-item"); await expect(the.nth(0)).toContainText("Chưa đồng ý nội quy"); await expect(the.nth(1)).toContainText("Đã đồng ý nội quy"); await expect(the.nth(1)).not.toContainText("[Đồng ý");
  await page.locator('[data-ok="a@x"]').evaluate(b => b.click()); expect(await page.evaluate(() => nqGhi.length)).toBe(0); await expect(page.locator("#toast")).toContainText("chưa đồng ý nội quy");
  await page.locator('[data-ok="b@x"]').evaluate(b => b.click()); await expect(the).toHaveCount(1);
  const [p, d] = await cuoi(page); expect(p).toBe("hocvien/b@x"); expect(d.noiQuy).toBe("2026-12-22"); expect(d.ghiChu).toBe("Chào anh");
});
