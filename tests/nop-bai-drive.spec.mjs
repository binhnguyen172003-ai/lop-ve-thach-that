import { test, expect } from "./khong-mang-that.mjs";
import { readFile } from "node:fs/promises";

test("nộp ảnh thẳng vào Drive: lỗi thì không tính đã nộp, gửi xong mới tính; giáo viên mở được bài", async ({ page }) => {
  let lan = 0, nhan; const loi = []; page.on("pageerror", e => loi.push(e.message));
  await page.route("https://**/*", r => r.abort());
  await page.route("https://script.google.com/macros/s/thu/exec", async r => {
    nhan = JSON.parse(r.request().postData()); lan++;
    await r.fulfill({ headers: { "access-control-allow-origin": "*" }, contentType: "application/json", body: JSON.stringify(lan === 1 ? { ok: false, loi: "Drive đang bận" } : { ok: true, thuMuc: "https://drive.google.com/drive/folders/hv1", soAnh: 1 }) }); });
  await page.addInitScript(() => localStorage.setItem("lvkv-phien", JSON.stringify({ mail: "fixture@example.com", ten: "Thử", approved: true, hv: { ten: "Thử", namSinh: 2011 } })));
  await page.route("**/assets/js/app.js?*", async r => { const s = await readFile(new URL("../assets/js/app.js", import.meta.url), "utf8");
    await r.fulfill({ contentType: "text/javascript", body: s + `
      window.ndLuu = []; window.ndFixture = () => { nopDriveUrl = "https://script.google.com/macros/s/thu/exec"; user.uid = "u"; user.getIdToken = async () => "tk";
        myHv = { ten: "Thử", namSinh: 2011 }; homework = [{ id: "f", ten: "Đề thử" }]; myProgress = { bai: {}, baitap: {} }; luuTienDo = async x => { if (window.ndHong) throw Error("offline"); ndLuu.push(x); }; renderHomework(); };
      window.ndGv = () => { isTeacher = true; roster = [{ id: "hv@x", ten: "Bạn A" }]; progressAll = { "hv@x": { baitap: { f: 5 }, driveBai: { f: "https://drive.google.com/drive/folders/hv1" } } }; gradeOpen.add("f"); renderHomework(); };` }); });
  await page.goto("/#bai-tap"); await page.waitForFunction(() => window.ndFixture); await page.evaluate(() => window.ndFixture());
  await expect(page.locator("[data-hw]")).toHaveCount(0); await expect(page.locator("#drive-bai-tap")).toBeHidden();
  const anh = { name: "a.png", mimeType: "image/png", buffer: await readFile(new URL("../assets/img/icon-512.png", import.meta.url)) };
  await page.locator('[data-nd="f"]').setInputFiles(anh);
  await expect(page.locator("body")).toContainText("Drive đang bận"); await expect(page.locator("#hw-list")).toContainText("Gửi lại 1 ảnh");
  expect(await page.evaluate(() => ndLuu.length)).toBe(0);
  await page.evaluate(() => { window.ndHong = 1; }); await page.locator("[data-nd-lai]").click();   // không phải chọn ảnh lại
  await expect(page.locator("[data-nd-ghi]")).toBeEnabled();                                  // ảnh đã lên, web chưa ghi: không bắt gửi lại
  await page.evaluate(() => { window.ndHong = 0; }); await page.locator("[data-nd-ghi]").click();
  await expect(page.locator("#hw-list .hw .chip.ok")).toHaveText("Đã nộp ✓"); expect(lan).toBe(2);
  expect(nhan.token).toBe("tk"); expect(nhan.hid).toBe("f"); expect(nhan.anh[0]).toMatch(/^data:image\/jpeg;base64,/);
  await page.screenshot({ path: test.info().outputPath("hv.png") });
  await page.evaluate(() => window.ndGv());
  await expect(page.locator(".g-row a")).toHaveAttribute("href", "https://drive.google.com/drive/folders/hv1");
  expect(loi).toEqual([]);
});
