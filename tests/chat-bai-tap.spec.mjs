import { test, expect } from "./khong-mang-that.mjs";
import { readFile } from "node:fs/promises";

const ngay = n => new Date(Date.now() + n * 864e5 + 7 * 36e5).toISOString().slice(0, 10);

test("khung chat hiện đúng bài tập của học viên, mở được bài và hỏi được về bài", async ({ page }) => {
  const loi = []; page.on("pageerror", e => loi.push(e.message));
  await page.route("https://**/*", r => r.abort());
  await page.route("**/assets/js/app.js?*", async r => {
    const s = await readFile(new URL("../assets/js/app.js", import.meta.url), "utf8");
    await r.fulfill({ contentType: "text/javascript", body: s + `
      window.fixtureBT = ds => { user = { uid: "u1" }; mail = "hv@example.com"; approved = true; isTeacher = isAdmin = false; myHv = { ten: "Nguyễn An", khoi: "Khối H" };
        homework = ds; myProgress.baitap = { c: 5, d: 5 }; myFeedback = { c: { diem: "8", nhanXet: "Khối rõ", trangThai: "dat", luc: 9 }, d: { nhanXet: "Đầu to hơn mẫu", trangThai: "lamlai", tieuChi: { hinh: false }, luc: 9 } };
        Object.assign(troLyDaTai, { diemDanh: true, diem: true, bai: true });
        window.__troLy.dangNhap({ ten: "Nguyễn An", mail, vaiTro: "hv", khoi: "Khối H" }); capNhatHocTapTroLy(); };
      window.thoatBT = () => { user = null; approved = false; window.__troLy.dangNhap(null); };   // đăng xuất cả trang lẫn khung chat, như thật` });
  });
  await page.goto("/"); await page.waitForFunction(() => window.fixtureBT && window.__troLy);
  await expect(page.locator('#tl-chat [data-tab="bt"]')).toHaveAttribute("hidden", "");   // khách không thấy tab này
  await page.evaluate(ds => window.fixtureBT(ds), [
    { id: "a", ten: "Khối hộp ánh sáng", han: ngay(2), mota: "Dựng 2 khối\nTách sáng tối", khoa: "Hình hoạ" },
    { id: "b", ten: "Tĩnh vật <b>quả</b>", han: ngay(-3), khoa: "Màu" },
    { id: "c", ten: "Trụ tròn", han: ngay(-9), khoa: "Hình hoạ" }, { id: "d", ten: "Chân dung nam", han: ngay(-2), khoa: "Hình hoạ" }]);
  await page.locator("#tl-chat-nut").click();
  await expect(page.locator("#tl-bt-dem")).toHaveText("3");
  await page.locator('#tl-chat [data-tab="bt"]').click();
  await expect(page.locator("#tl-bt .tl-bt-the > b")).toHaveText(["Chân dung nam", "Tĩnh vật <b>quả</b>", "Khối hộp ánh sáng", "Trụ tròn"]);
  await page.screenshot({ path: test.info().outputPath("tab.png") });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBeTruthy();
  await page.locator('[data-bt-hoi="0"]').click();
  await expect(page.locator("#tl-nd")).toHaveValue('Bài "Chân dung nam" em nên sửa thế nào?');
  await page.locator("#tl-go button").click();
  await expect(page.locator("#tl-tin .ai").last()).toContainText("Đầu to hơn mẫu", { timeout: 15000 });
  await page.locator("#tl-nd").fill("Bài tập tuần này?"); await page.locator("#tl-go button").click();
  await expect(page.locator("#tl-tin .ai").last()).toContainText("3 bài");
  await page.screenshot({ path: test.info().outputPath("hoi.png") });
  await page.locator('#tl-chat [data-tab="bt"]').click(); await page.locator('[data-bt-mo="2"]').click();
  await expect(page).toHaveURL(/#bai-tap/); await expect(page.locator("#tl-chat")).toBeHidden();
  await page.evaluate(() => window.thoatBT());
  await expect(page.locator("#tl-bt")).not.toContainText("Chân dung nam");                 // đăng xuất: không còn bài của người trước
  expect(loi).toEqual([]);
});
