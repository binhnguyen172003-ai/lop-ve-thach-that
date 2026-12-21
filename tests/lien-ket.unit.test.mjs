import test from "node:test";
import assert from "node:assert/strict";
import { maPin, nhungFacebook, fbTrongNhom, layPin } from "../assets/js/lien-ket.js";
test("nhận đúng link ghim, link Facebook nhúng được và không nhúng được", () => {
  assert.equal(maPin("https://www.pinterest.com/pin/99360735500167749/"), "99360735500167749");
  assert.equal(maPin("https://vn.pinterest.com/pin/tinh-vat--123456/?x=1"), "123456"); assert.equal(maPin("https://gia-pinterest.com.vn.xyz/pin/1"), "");
  assert.match(nhungFacebook("https://www.facebook.com/dreamers/posts/123"), /plugins\/post\.php\?href=https%3A/);
  assert.equal(nhungFacebook("https://www.facebook.com/groups/2675650145948124/posts/1"), ""); assert.ok(fbTrongNhom("https://www.facebook.com/groups/1"));
  assert.equal(nhungFacebook("https://facebook.com.xau.vn/a/posts/1"), "");
});
test("lấy ảnh ghim cỡ lớn nhất, link rút gọn hoặc ghim riêng tư thì báo rõ", async () => {
  const tra = d => async () => ({ json: async () => d }), u = "https://www.pinterest.com/pin/5/";
  assert.equal((await layPin(u, tra({ data: [{ images: { "237x": { url: "https://i.pinimg.com/237x/a/b.jpg" }, "564x": { url: "https://i.pinimg.com/564x/a/b.jpg" } } }] }))).anh, "https://i.pinimg.com/564x/a/b.jpg");
  await assert.rejects(layPin(u, tra({ data: [] })), /riêng tư/); await assert.rejects(layPin("https://pin.it/abc"), /rút gọn/);
});
