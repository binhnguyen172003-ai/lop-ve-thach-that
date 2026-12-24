// Chỉ chạy bằng Firestore emulator (không ghi dữ liệu máy chủ thật): ai cấp, gỡ được quyền quản lý.
// npx firebase-tools emulators:exec --only firestore --project demo-quan-ly "node tests/quan-ly.rules.mjs"
import assert from 'node:assert/strict';
const host = process.env.FIRESTORE_EMULATOR_HOST; assert.ok(host && /^(127\.0\.0\.1|localhost):\d+$/.test(host), 'Cần emulator cục bộ');
const project = 'demo-quan-ly', goc = `http://${host}/v1/projects/${project}/databases/(default)/documents`;
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const the = (email, ok = true) => `${b64({ alg: 'none' })}.${b64({ iss: `https://securetoken.google.com/${project}`, aud: project, sub: email, user_id: email, email, email_verified: ok, iat: 1, exp: 9999999999, firebase: { sign_in_provider: 'google.com' } })}.`;
const f = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'boolean' ? { booleanValue: v } : typeof v === 'number' ? { integerValue: String(v) } : { stringValue: v }]));
const goi = async (method, duong, token, o) => (await fetch(`${goc}/${duong}`, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: o && JSON.stringify({ fields: f(o) }) })).status;
const ql = 'binhnguyen172003@gmail.com', phu = 'phu@gmail.com', thuong = 'ql@gmail.com', gv = 'gv@gmail.com', la = 'la@gmail.com';
const d = (gmail, chu, nguoi, them = {}) => ({ gmail, ten: 'A', chu, luc: 1, nguoi, ...them }), cap = (id, chu, ai, them) => goi('PATCH', 'admins/' + id, ai && the(ai), d(id, chu, ai || 'x', them));
assert.equal(await goi('PATCH', 'giaovien/' + gv, 'owner', { ten: 'GV' }), 200);
// người ngoài, giáo viên, chưa xác nhận Gmail: không tự cấp được
for (const ai of ['', la, gv]) assert.equal(await cap(la, true, ai), 403, ai);
assert.equal(await goi('PATCH', 'admins/' + la, the(ql, false), d(la, true, ql)), 403);
// chủ lớp gốc cấp được dự phòng và quản lý thường
assert.equal(await cap(phu, true, ql), 200); assert.equal(await cap(thuong, false, ql), 200);
// dữ liệu sai bị chặn
for (const them of [{ la: 'x' }, { gmail: 'khac@gmail.com' }, { nguoi: 'khac@gmail.com' }, { ten: 'a'.repeat(81) }]) assert.equal(await cap('moi@gmail.com', false, ql, them), 403, JSON.stringify(them));
assert.equal(await cap('Hoa@gmail.com', false, ql), 403);
// quản lý thường: làm việc như quản lý, xem danh sách, nhưng không cấp, không gỡ, không tự nâng quyền
assert.equal(await goi('GET', 'giaovien', the(thuong)), 200); assert.equal(await goi('GET', 'admins', the(thuong)), 200);
assert.equal(await cap(la, false, thuong), 403); assert.equal(await cap(thuong, true, thuong), 403); assert.equal(await goi('DELETE', 'admins/' + phu, the(thuong)), 403);
// dự phòng: cấp, gỡ người khác được; không tự gỡ, tự hạ mình
assert.equal(await cap('ba@gmail.com', false, phu), 200); assert.equal(await goi('DELETE', 'admins/ba@gmail.com', the(phu)), 200);
assert.equal(await goi('DELETE', 'admins/' + phu, the(phu)), 403); assert.equal(await cap(phu, false, phu), 403);
// giáo viên, người ngoài không xem được danh sách; nhật ký quyền quản lý chỉ quản lý ghi được
for (const ai of [gv, la]) assert.equal(await goi('GET', 'admins', the(ai)), 403);
const nk = ai => ({ ai, luc: 1, col: 'admins', loai: 'tao', ma: 'x' });
assert.equal(await goi('PATCH', 'nhatky/a', the(phu), nk(phu)), 200); assert.equal(await goi('PATCH', 'nhatky/b', the(gv), nk(gv)), 403);
// gỡ xong là mất quyền ngay
assert.equal(await goi('DELETE', 'admins/' + thuong, the(ql)), 200); assert.equal(await goi('GET', 'giaovien', the(thuong)), 403);
console.log('PASS quan ly rules');
