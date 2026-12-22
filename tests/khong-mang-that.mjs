// Bài thử không được đọc dữ liệu thật trên Firebase: mỗi lần mở trang tốn lượt đọc của gói miễn phí (50.000 lượt/ngày).
import { test as goc, expect } from "playwright/test";
export const test = goc.extend({
  chanFirebase: [async ({ context }, use) => {
    await context.route(/firestore\.googleapis\.com|identitytoolkit\.googleapis\.com|securetoken\.googleapis\.com|firebaseinstallations\.googleapis\.com|fcmregistrations\.googleapis\.com/, r => r.abort());
    await use();
  }, { auto: true }]
});
export { expect };
