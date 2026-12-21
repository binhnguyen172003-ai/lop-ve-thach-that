// DÁN LINK THAY CHO TẢI ẢNH: Pinterest lấy được ảnh, Facebook chỉ nhúng được bài công khai của trang hoặc trang cá nhân.
export const maPin = u => /^https:\/\/([a-z]+\.)?pinterest\.[a-z.]+\/pin\/(?:[^/?#]*--)?(\d+)/i.exec(String(u || ""))?.[2] || "";
export const laPinNgan = u => /^https:\/\/pin\.it\//i.test(String(u || ""));
const laFb = u => /^https:\/\/((www|m|web)\.)?facebook\.com\//i.test(String(u || ""));
export const fbTrongNhom = u => laFb(u) && /\/groups\//i.test(u);
export function nhungFacebook(u) {
  return laFb(u) && !fbTrongNhom(u) && /\/(posts|photos?|permalink\.php|photo\.php|share\/p)\b/i.test(u)
    ? "https://www.facebook.com/plugins/post.php?" + new URLSearchParams({ href: u, show_text: "true", width: "350" }) : "";
}
export async function layPin(u, tai = fetch) {
  if (laPinNgan(u)) throw new Error("Link rút gọn pin.it không lấy được ảnh. Mở link đó bằng trình duyệt rồi chép địa chỉ dạng pinterest.com/pin/….");
  const id = maPin(u); if (!id) throw new Error("Chưa đúng link một ghim Pinterest (pinterest.com/pin/…).");
  const r = await tai("https://widgets.pinterest.com/v3/pidgets/pins/info/?pin_ids=" + id).then(x => x.json()).catch(() => null);
  const co = r?.data?.[0]?.images || {}, anh = (co["736x"] || co["564x"] || Object.values(co)[0] || {}).url || "";
  if (!/^https:\/\/i\.pinimg\.com\//.test(anh)) throw new Error("Không lấy được ảnh từ ghim này. Ghim có thể đang để riêng tư.");
  return { anh, moTa: String(r.data[0].description || "").trim().slice(0, 300) };
}
