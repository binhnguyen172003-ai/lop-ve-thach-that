// Quên mật khẩu: học viên tự gửi thư, link #quen-mat-khau, quản lý gửi giúp. Dữ liệu giả, không gửi thư thật.
import { test, expect } from "./khong-mang-that.mjs"; import { readFile } from "node:fs/promises";
test.use({ serviceWorkers: "block" });
async function mo(page, duong) {
  const loi = []; page.on("pageerror", e => loi.push(e.message)); await page.route("https://**/*", r => r.abort());
  await page.route("**/assets/js/app.js?*", async r => r.fulfill({ contentType: "text/javascript", body: await readFile(new URL("../assets/js/app.js", import.meta.url), "utf8") + `
    window.thu = []; window.loiThu = null; auth = {}; authReadyOk(); renderSignedOut?.(); $("#pw-box").hidden = false; sendPasswordResetEmail = async (a, m, o) => { if (window.loiThu) { const c = window.loiThu; window.loiThu = null; throw { code: c }; } window.thu.push([m, o?.url || ""]); };
    window.ql = () => { user = { displayName: "Bình", email: "b@x" }; mail = "b@x"; isAdmin = isTeacher = true; roster = [{ id: "an@gmail.com", gmail: "an@gmail.com", ten: "Nguyễn An", coso: "Bình Phú" }]; $("#v-duyet").hidden = false; document.querySelectorAll("[data-teacher],[data-admin]").forEach(x => x.hidden = false); renderRoster(); };
    window.ggThu = () => { window.goiY = []; GoogleAuthProvider = class { setCustomParameters(x) { window.goiY.push(x); } }; signInWithPopup = async () => ({ user: { email: "Khac@gmail.com" } }); };
    window.tkThu = chiGG => { window.go = 0; const u = p => ({ email: "an@gmail.com", emailVerified: true, displayName: "An", providerData: p.map(([k, m]) => ({ providerId: k, email: m })) }); mail = "an@gmail.com"; user = u([[chiGG ? "google.com" : "password", mail]]); auth = { currentUser: user }; approved = true; myHv = { ten: "Nguyễn An", coso: "Bình Phú" }; db = null; window.thu.length = 0;
      let lan = 0; linkWithPopup = async () => ({ user: u([["password", mail], ["google.com", lan++ ? mail : "nham@gmail.com"]]) }); unlink = async () => { window.go++; }; renderHvInfo(); }; window.san = 1;`.replace("renderSignedOut?.();", "") }));
  await page.goto(duong); await page.waitForFunction(() => window.san); return loi;
}
test("học viên quên mật khẩu: gửi thư, chờ mới được gửi lại, sửa Gmail, quay lại đăng nhập", async ({ page }, info) => {
  await page.clock.install(); const loi = await mo(page, "/#tai-khoan"), q = page.locator("#f-quen");
  await page.locator('#f-new .pw-quen').click(); await expect(q).toBeVisible(); await expect(page.locator("#f-new")).toBeHidden(); await expect(page.locator("#pw-chao-h")).toHaveText("Quên mật khẩu");
  await q.locator("#qk-gui").click(); await expect(q.locator("#qk-status")).toContainText("Gõ Gmail"); await q.locator("#qk-mail").fill(" An@Gmail.com "); await page.screenshot({ path: info.outputPath("nhap.png") });
  await page.evaluate(() => { window.loiThu = "auth/unauthorized-continue-uri"; }); await q.locator("#qk-gui").click();
  await expect(q.locator("#qk-xong")).toBeVisible(); await expect(q.locator("#qk-toi")).toHaveText("an@gmail.com"); await expect(q.locator("#qk-nhap")).toBeHidden(); expect(await page.evaluate(() => thu)).toEqual([["an@gmail.com", ""]]);
  await expect(q.locator("#qk-lai")).toBeDisabled(); await expect(q.locator("#qk-lai")).toContainText("Gửi lại sau"); await q.locator("summary").click(); await expect(q.locator("#qk-zalo")).toHaveAttribute("href", /zalo\.me/); await page.screenshot({ path: info.outputPath("xong.png") });
  await page.clock.fastForward(61000); await expect(q.locator("#qk-lai")).toBeEnabled(); await q.locator("#qk-lai").click(); await expect.poll(() => page.evaluate(() => thu.length)).toBe(2); expect((await page.evaluate(() => thu[1][1])).endsWith("#tai-khoan")).toBe(true);
  await q.locator("#qk-doi").click(); await expect(q.locator("#qk-nhap")).toBeVisible(); await q.locator("#qk-mail").fill("bi@gmail.com"); await page.evaluate(() => { window.loiThu = "auth/too-many-requests"; }); await q.locator("#qk-gui").click(); await expect(q.locator("#qk-status")).toContainText("Chờ vài phút"); await expect(q.locator("#qk-xong")).toBeHidden();
  await q.locator(".pw-doi").click(); await expect(q).toBeHidden(); await expect(page.locator("#f-pw")).toBeVisible(); await expect(page.locator("#pw-mail")).toHaveValue("an@gmail.com");
  if (page.viewportSize().width <= 640) { await expect(page.locator("#tl-chat-nut")).toBeHidden(); await page.locator("#dn-chi").click(); await expect(page.locator("#tl-chat")).toBeVisible(); await page.locator("#tl-chat [data-dong]").click(); }
  await page.locator("#pw-forgot").click(); await expect(q.locator("#qk-mail")).toHaveValue("an@gmail.com"); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true); expect(loi).toEqual([]);
});
test("link quên mật khẩu mở đúng chỗ, kể cả khi đang ở trang khác", async ({ page }) => {
  const loi = await mo(page, "/#quen-mat-khau"); await expect(page.locator("#f-quen")).toBeVisible(); await expect(page).toHaveURL(/#tai-khoan$/);
  await page.locator("#f-quen .pw-doi").click(); await page.evaluate(() => { location.hash = "quen-mat-khau"; }); await expect(page.locator("#f-quen")).toBeVisible(); expect(loi).toEqual([]);
});
test("quản lý gửi thư giúp em và chép tin hướng dẫn", async ({ page, context }, info) => {
  const loi = await mo(page, "/#duyet"); await page.evaluate(() => ql()); await page.locator('#roster [data-quenmk="an@gmail.com"]').click(); const h = page.locator(".hop"); await expect(h).toContainText("Nguyễn An quên mật khẩu?"); await expect(h.locator("[data-tin]")).toContainText("#quen-mat-khau");
  await h.locator("[data-gui]").click(); await expect(h.locator("[data-st]")).toContainText("Đã gửi"); expect(await page.evaluate(() => thu.map(x => x[0]))).toEqual(["an@gmail.com"]); await page.screenshot({ path: info.outputPath("ql.png") });
  await h.locator("[data-chep]").click(); await expect(h.locator("[data-st2]")).toContainText(/chép|chọn sẵn/); expect(loi).toEqual([]);
});
test("Google và mật khẩu là một tài khoản: nhớ cách vào lần trước, báo khi chọn nhầm Gmail, nối Google, đặt mật khẩu", async ({ page }, info) => {
  await page.addInitScript(() => { if (!localStorage.getItem("lvkv-gmail")) { localStorage.setItem("lvkv-gmail", JSON.stringify("an@gmail.com")); localStorage.setItem("lvkv-cach-vao", JSON.stringify("gg")); } });
  const loi = await mo(page, "/#tai-khoan"); await expect(page.locator("#gg-vao")).toHaveClass(/lan-truoc/);
  await page.evaluate(() => ggThu());
  await page.locator("#pw-forgot").click(); await page.locator("#gg-vao").click(); await expect(page.locator("body")).toContainText("Lần trước máy này dùng an@gmail.com"); expect(await page.evaluate(() => goiY)).toEqual([{ login_hint: "an@gmail.com" }]); await expect(page.locator("#gg-vao")).toContainText("Vào bằng Google"); await expect(page.locator("#gg-vao")).toBeEnabled();
  // Tài khoản chỉ có mật khẩu: nối Google, chọn nhầm Gmail thì gỡ ra
  await page.evaluate(() => tkThu());
  await expect(page.locator("#tk-mk")).toHaveText("Đổi mật khẩu"); await page.locator("#tk-gg").click(); await expect(page.locator("#tk-gg-st")).toContainText("chọn nhầm Gmail"); expect(await page.evaluate(() => go)).toBe(1); await page.locator("#tk-cd").scrollIntoViewIfNeeded(); await page.screenshot({ path: info.outputPath("noi.png") });
  await page.locator("#tk-gg").click(); await expect(page.locator("#tk-gg")).toHaveCount(0); await expect(page.locator("#tk-gg-st")).toContainText("không cần mật khẩu");
  // Tài khoản chỉ có Google: đặt thêm mật khẩu qua thư
  await page.evaluate(() => tkThu(true)); await expect(page.locator("#tk-mk")).toHaveText("Đặt mật khẩu"); await page.locator("#tk-mk").click(); await expect(page.locator("#tk-mk-st")).toContainText("Đã gửi thư"); expect(await page.evaluate(() => thu.map(x => x[0]))).toEqual(["an@gmail.com"]); expect(loi).toEqual([]);
});
