// Danh sách buổi Hình hoạ cơ bản dạng JSON (data/buoi.json) cho thư nhắc chậm bài trong docs/nop-bai-drive/Code.gs. Chạy lúc đưa web lên, không lưu vào kho.
import { writeFile } from "node:fs/promises";
import { danhSachBuoi } from "../assets/js/theo-buoi.js";
await writeFile(new URL("../data/buoi.json", import.meta.url), JSON.stringify(danhSachBuoi().filter(b => !b.tuChon).map(({ id, nhan, ten, nha }) => ({ id, nhan, ten, nha: nha || [] }))));
