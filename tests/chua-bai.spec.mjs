import { test, expect } from "./khong-mang-that.mjs";
import { readFile } from "node:fs/promises";
test.use({ serviceWorkers: "block" });
const doc = f => readFile(new URL("../" + f, import.meta.url));
async function mo(page, trang) {
  const loi = [], goi = []; page.on("pageerror", e => loi.push(e.message));
  const jpg = (await doc("assets/img/bai-ve/bao-tuong.webp")).toString("base64"); let hong = 1;
  await page.route("https://**/*", r => r.abort());
  await page.route("https://script.google.com/macros/s/thu/exec", async r => { const d = JSON.parse(r.request().postData()); goi.push(d); const t = Date.parse("2026-12-22T10:00:00+07:00");
    const bai = Array.from({ length: 10 }, (_, i) => ({ id: "anh-so-" + i + "-aaaa", t: t - i * 864e5 * 5, mon: i % 2 ? "Màu" : "Hình hoạ", bai: "Bài " + (10 - i) }));
    const o = d.viec === "ds-anh" ? { ok: true, ds: d.hid ? bai.slice(0, 2) : bai } : d.viec === "anh" ? { ok: true, anh: Object.fromEntries(d.ids.map(i => [i, jpg])) } : d.viec === "luu-chua" ? { ok: true } : hong-- > 0 ? { ok: false, loi: "Drive đang bận" } : { ok: true, thuMuc: "https://drive.google.com/drive/folders/hv1" };
    await r.fulfill({ headers: { "access-control-allow-origin": "*" }, contentType: "application/json", body: JSON.stringify(o) }); });
  await page.addInitScript(() => localStorage.setItem("lvkv-phien", JSON.stringify({ mail: "an@x", ten: "Lê An", approved: true, hv: { ten: "Lê An", namSinh: 2010 } })));
  await page.route("**/assets/js/app.js?*", async r => r.fulfill({ contentType: "text/javascript", body: (await doc("assets/js/app.js")).toString() + `
    window.luu = []; const chung = () => { nopDriveUrl = "https://script.google.com/macros/s/thu/exec"; user.uid = "u"; user.getIdToken = async () => "tk"; homework = [{ id: "cu", ten: "Bài cũ", han: "2026-01-01" }, { id: "f", ten: "Khối hộp", han: "2099-12-30" }, { id: "g", ten: "Lọ hoa", han: "2099-12-25" }]; };
    window.hv = () => { chung(); myHv = { ten: "Lê An", namSinh: 2010 }; myProgress = { bai: {}, baitap: window.daNop ? { cu: 1 } : {} }; myFeedback = window.fbMoi ? { f: window.fbMoi } : {}; luuTienDo = async x => { window.luu.push(x); }; renderHomework(); renderTiles(); };
    window.gv = () => { chung(); isTeacher = true; approved = false; roster = [{ id: "an@x", ten: "Lê An" }]; progressAll = { "an@x": { baitap: { f: Date.now() }, driveBai: { f: "https://drive.google.com/drive/folders/hv1" } } }; db = {}; doc = (...a) => a.slice(1).join("/"); setDoc = async (r, d) => { window.luu.push([r, d]); }; renderHomework(); };` }));
  await page.goto("/" + trang); await page.waitForFunction(() => window.hv); await page.waitForTimeout(500); return { loi, goi };
}
test("nộp nhanh: chọn sẵn bài gần hạn, lỗi thì giữ ảnh, gửi lại được", async ({ page }) => {
  const { loi, goi } = await mo(page, "#nop-bai"); await page.evaluate(() => window.hv());
  await expect(page.locator("#f-nn")).toBeVisible(); expect(await page.evaluate(() => location.hash)).toBe("#tong-quan");   // mở từ biểu tượng app
  await expect(page.locator("#nn-bai")).toHaveValue("g"); await expect(page.locator("#nn-gui")).toBeDisabled();
  await page.locator("#nn-anh").setInputFiles("assets/img/icon-512.png"); await page.screenshot({ path: test.info().outputPath("nop.png") });
  await page.locator("#nn-gui").click(); await expect(page.locator("#nn-st")).toContainText("Ảnh vẫn giữ ở đây"); expect(await page.evaluate(() => window.luu.length)).toBe(0);
  await page.locator("#nn-gui").click(); await expect(page.locator("#f-nn")).toHaveCount(0); expect(goi.map(g => g.hid)).toEqual(["g", "g"]);
  expect(await page.evaluate(() => Object.keys(window.luu[0].baitap))).toEqual(["g"]);
  await expect(page.locator(".dash-nop")).toBeVisible(); await page.screenshot({ path: test.info().outputPath("tongquan.png") });
  await page.locator(".dash-nop [data-nop-nhanh]").click(); await expect(page.locator("#nn-bai")).toHaveValue("f"); expect(loi).toEqual([]);
});
test("chữa trên ảnh: giáo viên khoanh rồi yêu cầu sửa; học viên thấy đúng nét; dữ liệu nhẹ", async ({ page }) => {
  const { loi, goi } = await mo(page, "#bai-tap"); await page.evaluate(() => window.gv());
  await page.locator("[data-chua]").first().click(); const cv = page.locator(".cb-anh canvas"); await expect(cv).toBeVisible(); await cv.scrollIntoViewIfNeeded(); const b = await cv.boundingBox();
  await page.mouse.move(b.x + b.width * .3, b.y + b.height * .3); await page.mouse.down(); for (let i = 1; i <= 24; i++) await page.mouse.move(b.x + b.width * (.5 - .2 * Math.cos(i / 4)), b.y + b.height * (.3 + .15 * Math.sin(i / 4))); await page.mouse.up();
  await page.locator('[data-cb-mau="x"]').click(); await cv.scrollIntoViewIfNeeded(); const b2 = await cv.boundingBox(); await page.mouse.move(b2.x + 30, b2.y + 30); await page.mouse.down(); await page.mouse.move(b2.x + 90, b2.y + 90); await page.mouse.up(); await page.locator("[data-cb-lui]").click();
  await page.locator('[data-cb-gui="lamlai"]').click(); await expect(page.locator(".cb .status")).toContainText("ít nhất một chỗ");
  await page.locator('[data-cb-tc="hinh"]').click(); await page.locator("[data-cb-nx]").fill("Trục tượng đang nghiêng"); await page.screenshot({ path: test.info().outputPath("chua.png") });
  await page.locator('[data-cb-gui="lamlai"]').click(); await expect(page.locator(".cb")).toHaveCount(0);
  const [ref, d] = await page.evaluate(() => window.luu[0]); expect(ref).toBe("nhanxet/an@x"); expect(d.f.trangThai).toBe("lamlai"); expect(d.f.tieuChi).toEqual({ hinh: false, sacdo: true, tongthe: true });
  await expect.poll(() => goi.filter(g => g.viec === "luu-chua").length).toBe(1); const gui = goi.find(g => g.viec === "luu-chua"); expect([gui.uid, gui.id]).toEqual(["an@x", "anh-so-0-aaaa"]); expect(gui.anh).toMatch(/^data:image\/jpeg;base64,/); expect(gui.anh.length).toBeLessThan(700000);
  (await import("node:fs")).writeFileSync(test.info().outputPath("da-chua.jpg"), Buffer.from(gui.anh.split(",")[1], "base64")); expect(JSON.stringify(d)).not.toContain("data:image");   // web không lưu ảnh
  const net = d.f.ve["anh-so-0-aaaa"]; expect(net).toMatch(/^d[\d,]+$/); expect(net.length).toBeLessThan(400); expect(goi.every(g => !g.viec || g.uid === "an@x")).toBe(true);
  await page.reload(); await page.waitForFunction(() => window.hv); await page.waitForTimeout(500); await page.evaluate(f => { window.fbMoi = f; window.hv(); }, d.f);
  await page.locator("[data-xem-chua]").click(); await expect(page.locator(".cb-anh canvas")).toBeVisible(); await expect(page.locator(".cb-loi")).toContainText("Trục tượng"); 
  expect(await page.evaluate(() => { const c = document.querySelector(".cb-anh canvas"); return c.getContext("2d").getImageData(0, 0, c.width, c.height).data.some((v, i) => i % 4 === 0 && v > 200); })).toBe(true);
  await page.screenshot({ path: test.info().outputPath("xem.png") }); expect(loi).toEqual([]);
});
test("album: chỉ tải ảnh nhỏ khi cần, lần sau lấy từ máy, lọc theo môn", async ({ page }) => {
  const { loi, goi } = await mo(page, "#tong-quan"); await page.evaluate(() => { window.daNop = true; window.hv(); }); const anh = () => goi.filter(g => g.viec === "anh");
  expect(goi.length).toBe(0); await page.locator("[data-album]").click(); await expect(page.locator(".cb-ss img[src]")).toHaveCount(2); expect(anh().length).toBe(1); expect(anh()[0].nho).toBe(1);
  await expect(page.locator(".cb-ss")).toContainText("Bài 1"); await expect(page.locator(".cb-ss")).toContainText("Bài 10");
  await page.locator("[data-cb-them]").click(); await expect(page.locator(".cb-luoi img[src]")).toHaveCount(6); expect(anh().length).toBe(2); await page.screenshot({ path: test.info().outputPath("album.png") });
  await page.locator('[data-cb-mon="Màu"]').click(); await expect(page.locator(".cb-ss")).toContainText("Bài 9"); await page.waitForTimeout(400); const n = anh().length;
  await page.locator(".hop-x").click(); await page.waitForTimeout(800); await page.locator("[data-album]").click(); await expect(page.locator(".cb-ss img[src]")).toHaveCount(2); expect(anh().length).toBe(n); expect(loi).toEqual([]);
});
test("nút Google hiện ở trình duyệt thường, ẩn trong Zalo", async ({ browser }) => {
  for (const [ua, hien] of [[undefined, true], ["Mozilla/5.0 (Linux; Android 13; wv) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36 Zalo android/12100700", false]]) {
    const c = await browser.newContext({ ...(ua ? { userAgent: ua } : {}), baseURL: "http://127.0.0.1:4173", viewport: { width: 390, height: 844 } }), p = await c.newPage(); await p.route("https://**/*", r => r.abort());
    await p.goto("/#tai-khoan"); await p.waitForTimeout(1500); await p.evaluate(() => { document.querySelector("#pw-box").hidden = false; }); await expect(p.locator("#gg-vao")).toBeVisible({ visible: hien });
    if (hien) await p.screenshot({ path: test.info().outputPath("google.png") }); await c.close(); }
});
