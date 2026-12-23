import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import path from "node:path";
// Đường dẫn tải trước trong index.html phải trùng từng chữ với dòng import trong app.js, lệch là máy học viên tải hai lần.
test("modulepreload trùng khớp import của app.js", () => {
  const app = fs.readFileSync("assets/js/app.js", "utf8"), html = fs.readFileSync("index.html", "utf8");
  const co = new Set([...html.matchAll(/rel="modulepreload" href="([^"]+)"/g)].map(m => m[1]));
  const thieu = [...app.matchAll(/^import .*?from "(\.{1,2}\/[^"]+)"/gm)].map(m => path.posix.normalize("assets/js/" + m[1])).filter(u => !co.has(u));
  assert.deepEqual(thieu, []);
});
