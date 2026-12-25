// Nhắc học, cộng điểm, thông tin lớp, dán link, nối đơn. Dữ liệu giả, không ghi máy chủ thật.
import { test, expect } from "./khong-mang-that.mjs";
import { readFile } from "node:fs/promises";
const app = await readFile(new URL("../assets/js/app.js", import.meta.url), "utf8");
const gia = `
;window.__san=(gv)=>{ window.ghi=[]; db={}; doc=(d,...p)=>p.join("/"); setDoc=async(r,d)=>{ghi.push(d)}; collection=(d,p)=>p; where=()=>0; query=x=>x; onSnapshot=()=>()=>{}; getDoc=async()=>({exists:()=>false,data:()=>({})}); user={uid:"u",displayName:"Thử",getIdToken:async()=>"x"}; approved=true; isTeacher=!!gv; isAdmin=false; mail="fixture@example.com"; myHv={ten:"Nguyễn Thử",coso:"Bình Phú"};
 const hom=todayVN(); homework=[{id:"h",ten:"Hạn hôm nay",han:hom,khoa:"Hình hoạ cơ bản"}]; myProgress={bai:{},baitap:{},xem:{}}; myFeedback={}; lessons=[]; roster=[{id:"a@x",ten:"Nguyễn An",coso:"Bình Phú"}]; progressAll={}; feedbackAll={}; teachers=[]; staffReady.add("roster");
 renderLocks("ok"); renderAccNav(); renderTiles(); renderHomework(); };
window.moDangBaiThu=()=>moDangBai(); window.baoThu=()=>{ const cu=progressAll; progressAll={"a@x":{baitap:{h:Date.now()}}}; baoBaiMoi(baiMoiNop(cu,progressAll,homework,roster,Date.now()+1)); renderHomework(); };`;
async function mo(page, trang, gv) {
  await page.route("https://**/*", r => r.abort());
  await page.route("**/assets/js/app.js?*", r => r.fulfill({ contentType: "text/javascript", body: app + gia }));
  await page.goto("/" + trang); await page.waitForFunction(() => window.__san); if (gv !== null) await page.evaluate(g => __san(g), gv);
}
test("bài hạn hôm nay không bị tính quá hạn ở bất kỳ giờ nào", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-21T16:30:00Z"));          // 23h30 giờ Việt Nam
  await mo(page, "#bai-tap", false);
  await expect(page.locator("#hw-list .due")).toHaveText("Hạn nộp hôm nay"); await expect(page.locator("#hw-count-open")).toHaveText("1");
});
test("học viên chọn buổi, báo đến lớp, báo đã vẽ; dữ liệu lưu đúng chỗ", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-21T12:00:00Z"));          // thứ 2, 19h
  await mo(page, "#tong-quan", false);
  if (await page.locator("[data-bd-lich]").count()) await page.locator("[data-bd-lich]").click(); else await page.locator("#hn-lich > summary").click();   // bảng chọn buổi gập sẵn cho gọn
  await page.locator('[data-hn-buoi="T2-toi"]').click(); await page.locator('[data-hn-di$="|co"]').click();
  await expect(page.locator("#hn-the")).toContainText("Em đã báo đến lớp"); await expect(page.locator(".hn-tuan .co")).toHaveCount(1);
  await expect(page.locator('#hn-lich a[href*="BYDAY%3DMO"]')).toHaveCount(1);
  const ghi = await page.evaluate(() => window.ghi.map(({ capNhat, ...x }) => x));
  expect(ghi).toEqual([{ lichEm: ["T2-toi"] }, { hoiDi: { "2026-12-21_toi": "co" } }]);
});
test("trang chủ có thông tin lớp và Pinterest mở thẳng", async ({ page }) => {
  await mo(page, "", null);
  await expect(page.locator("#tt-lop a")).toHaveCount(6); await expect(page.locator('#tt-lop a[href*="pinterest.com/"]')).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
test("gửi đơn học thử xong thì ô tạo tài khoản đã có tên", async ({ page }) => {
  await mo(page, "", null); await page.route("https://formsubmit.co/**", r => r.fulfill({ json: { success: "true" } }));
  await page.locator("#dk-ten").fill("Lê Mai"); await page.locator("#dk-sdt").fill("0912345678"); await page.locator("#dk-btn").click();
  await expect(page.locator("#dk-tao")).toBeVisible(); await expect(page.locator("#nw-ten")).toHaveValue("Lê Mai");
});
test("giáo viên dán link ghim là có ảnh, báo bài vừa nộp, xem báo cáo theo ngày", async ({ page }) => {
  await mo(page, "#bai-tap", true);
  await page.route("https://widgets.pinterest.com/**", r => r.fulfill({ headers: { "access-control-allow-origin": "*" }, json: { data: [{ images: { "564x": { url: "https://i.pinimg.com/564x/a.jpg" } } }] } }));
  await page.evaluate(() => { moDangBaiThu(); }); await page.locator("#bv-pin").fill("https://www.pinterest.com/pin/12345/"); await page.locator("#bv-pin").blur();
  await expect(page.locator("#bv-xem")).toHaveAttribute("src", "https://i.pinimg.com/564x/a.jpg"); await page.locator(".hop [data-dong]").first().click();
  await page.evaluate(() => { baoThu(); }); await expect(page.locator("#toast")).toContainText("Nguyễn An vừa nộp: Hạn hôm nay");
  await page.locator('[data-kb-tab="ngay"]').click(); await expect(page.locator(".kb-ngay tbody tr").first()).toContainText("1/1");
});
test("trang chủ chia phần: chỉ hiện phần đang chọn, link tới mục nào thì mở đúng phần đó", async ({ page }) => {
  await mo(page, "", null);
  await expect(page.locator("#bang-vang")).toBeVisible(); await expect(page.locator("#ban-tin")).toBeHidden(); await page.locator('#tc-phan [data-p="lop"], #nav-phan [data-p="lop"]').filter({visible:true}).click();
  await expect(page.locator("#tn-grid")).toBeVisible();   // mục thường mở sẵn cả trên điện thoại
  await expect(page.locator("#khoi")).toBeHidden(); await expect(page.locator("#dang-ky")).toBeVisible();
  await page.evaluate(() => { location.hash = "#khoi"; }); await page.locator('[data-dt-khoi="H"]').click(); await expect(page.locator('#dd-box [data-dt-nganh]').first()).toBeVisible(); await expect(page.locator("#dd-box .dt-ct")).toContainText("Hình hoạ"); await expect(page.locator("#ban-tin")).toBeHidden();
  await page.locator('#tc-phan [data-p="noi"], #nav-phan [data-p="noi"]').filter({visible:true}).click(); await expect(page.locator("#bang-vang")).toBeVisible();
});
test("vòng xoay giáo viên: người nghỉ và thẻ thêm chỉ quản lý thấy", async ({ page }, info) => {
  await page.route("https://**/*", r => r.abort());
  const them = `;window.__gv=ad=>{ isAdmin=ad; GIAO_VIEN.forEach((g,i)=>g.nghi=i===1); renderGiaoVien(); datPhan("lop"); };`;
  await page.route("**/assets/js/app.js?*", r => r.fulfill({ contentType: "text/javascript", body: app + gia + them }));
  await page.goto("/"); await page.waitForFunction(() => window.__gv);
  await page.evaluate(() => __gv(false)); await expect(page.locator(".gv.da-nghi, .gv-them")).toHaveCount(0);
  await page.evaluate(() => __gv(true)); await expect(page.locator(".gv.da-nghi [data-gv-lai]")).toHaveCount(1); await expect(page.locator("#gv-manage")).toHaveCount(0);
  await page.locator("#gv-dots button").last().click(); await expect(page.locator(".gv-them")).toHaveClass(/\bon\b/); await page.waitForTimeout(700);
  await page.locator("#giao-vien").screenshot({ path: info.outputPath("them.png") });
  await page.locator("#gv-dots button").nth(-2).click(); await expect(page.locator(".gv.da-nghi")).toHaveClass(/\bon\b/); await page.waitForTimeout(700);
  await page.locator("#giao-vien").screenshot({ path: info.outputPath("nghi.png") });
  await page.locator("#gv-dots button").last().click(); await page.waitForTimeout(700); await page.locator("#gv-add").click(); await expect(page.locator("#gv-profile")).toBeVisible();
});
test("đã đăng nhập: bấm Tài khoản hiện bảng gọn, Khoá học và eBook nằm trong Bài tập, trên điện thoại nằm trong nút Thêm", async ({ page }, info) => {
  await mo(page, "", false); await page.evaluate(() => document.querySelector("#nav-acct").classList.add("has-ka")); await page.locator("#nav-acct").click();
  // Điện thoại có thanh dưới: ảnh đại diện vào thẳng Tài khoản (các mục đã ở thanh dưới và nút Thêm). Máy tính: hiện bảng gọn
  if (await page.evaluate(() => document.body.classList.contains("co-tab") && matchMedia("(max-width:760px)").matches)) { await expect(page).toHaveURL(/#tai-khoan$/); await expect(page.locator("#acct-p")).toBeHidden(); await page.evaluate(() => { location.hash = "#bai-tap"; }); }
  else { await expect(page.locator('#acct-p a[href="#bai-tap"]')).toBeVisible(); await expect(page.locator('#acct-p a[href="#khoa-hoc"]')).toHaveCount(0);
    await page.screenshot({ path: info.outputPath("acct.png") });
    await page.locator('#acct-p a[href="#bai-tap"]').click(); }
  const the = page.locator('#v-bai-tap .tabs.gom a[href="#ebook"]');
  if (await the.isVisible()) await the.click(); else { await page.locator('#tab-duoi [href="#them"]').click(); await page.locator('.them-luoi [href="#ebook"]').click(); }
   await expect(page.locator("#v-ebook")).toBeVisible();
});
