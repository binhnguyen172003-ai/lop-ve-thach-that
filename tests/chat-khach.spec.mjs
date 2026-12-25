// Khung chat của khách: câu hay hỏi hiện sẵn, mọi câu gợi ý đều có câu trả lời riêng, không rơi vào "chưa có thông tin".
import { test, expect } from "./khong-mang-that.mjs"; test.use({ serviceWorkers: "block" });
test("khách bấm câu gợi ý nào cũng được trả lời đúng chủ đề", async ({ page }) => {
  await page.route("https://**/*", r => r.abort()); await page.goto("/"); await page.waitForFunction(() => window.__troLy); await page.evaluate(() => window.__troLy.mo("chat"));
  await expect(page.locator("#tl-tin [data-hoi]")).toHaveCount(6); await page.screenshot({ path: test.info().outputPath("chao.png") }); const cuoi = page.locator("#tl-tin .ai").last(); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  const hoi = async (q, re) => { await page.locator("#tl-nd").fill(q); await page.locator("#tl-go button").click(); await expect(cuoi, q).toContainText(re, { timeout: 9000 }); };
  for (const [q, re] of [["Lớp nhận từ lớp mấy?", /lớp 6 đến người lớn/], ["Lớp 12 mới học có kịp không?", /không dám hứa trước/], ["Lớp có học bổng không?", /50%/], ["Phụ huynh theo dõi con thế nào?", /Điểm danh/], ["Thi thử ở lớp thế nào?", /phòng thi trên web/], ["Bận học ở trường thì xếp lịch sao?", /18h15/], ["Buổi đầu học gì?", /kéo nét/], ["giáo viên là ai", /Đội hình/], ["giá bút chì", /125\.000/], ["Học phí thế nào?", /tuỳ khoá/]]) await hoi(q, re);
  for (const q of await page.locator("#tl-goi button").allTextContents()) { await hoi(q, /\S/); await page.waitForTimeout(400); await expect(cuoi, q).not.toContainText("chưa có thông tin chắc chắn"); }
});
