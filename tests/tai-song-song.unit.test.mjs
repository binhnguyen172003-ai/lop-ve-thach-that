import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import path from "node:path";
// Đường dẫn tải trước trong index.html phải trùng từng chữ với dòng import trong app.js, lệch là máy học viên tải hai lần.
test("modulepreload trùng khớp import của app.js", () => {
  const app = fs.readFileSync("assets/js/app.js", "utf8"), html = fs.readFileSync("index.html", "utf8");
  const co = new Set([...html.matchAll(/rel="modulepreload" href="([^"]+)"/g)].map(m => m[1]));
  const thieu = [...app.matchAll(/^import .*?from "(\.{1,2}\/[^"]+)"/gm)].map(m => path.posix.normalize("assets/js/" + m[1])).filter(u => !co.has(u));
  assert.deepEqual(thieu, []);
});
// Một tệp mà nạp hai ?v= thì trình duyệt giữ hai bản dữ liệu riêng. Web thật được pages.yml gắn chung một mã (cả assets/js lẫn data) nên không dính; lệch thì chạy thử ở máy ra kết quả sai
test("mỗi tệp js chỉ được nạp bằng một phiên bản", () => {
  const nap = {}; ["index.html", ...["assets/js", "data"].flatMap(m => fs.readdirSync(m).filter(f => f.endsWith(".js")).map(f => m + "/" + f))].forEach(f => [...fs.readFileSync(f, "utf8").matchAll(/["']([\w./-]+\.js)\?v=([\w]+)/g)].forEach(([, t, v]) => (nap[path.posix.join(path.posix.dirname(f), t)] ||= new Set()).add(v)));
  assert.deepEqual(Object.entries(nap).filter(([, v]) => v.size > 1).map(([t, v]) => t + " " + [...v].join(", ")), []);
});
