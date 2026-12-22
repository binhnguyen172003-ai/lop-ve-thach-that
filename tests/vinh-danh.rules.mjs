// Chỉ chạy bằng Firestore emulator, không ghi dữ liệu máy chủ thật.
import assert from 'node:assert/strict';
const host = process.env.FIRESTORE_EMULATOR_HOST; assert.ok(host && /^(127\.0\.0\.1|localhost):\d+$/.test(host), 'Cần emulator cục bộ');
const project = 'demo-vinh-danh', goc = `http://${host}/v1/projects/${project}/databases/(default)/documents/xephang`;
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const the = email => `${b64({ alg: 'none' })}.${b64({ iss: `https://securetoken.google.com/${project}`, aud: project, sub: email, user_id: email, email, email_verified: true, iat: 1, exp: 9999999999, firebase: { sign_in_provider: 'google.com' } })}.`;
const f = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? { integerValue: String(v) } : { stringValue: v }]));
const ghi = async (id, o, ai) => (await fetch(`${goc}/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', ...(ai ? { Authorization: 'Bearer ' + the(ai) } : {}) }, body: JSON.stringify({ fields: f(o) }) })).status;
const ql = 'binhnguyen172003@gmail.com', vd = { hocVien: 'An', loai: 'vinhdanh', ghiChu: 'Thủ khoa', luc: 1, nguoi: 'Bình' }, anh = 'data:image/webp;base64,' + 'A'.repeat(139000);
assert.equal(await ghi('a', { ...vd, hang: 1, anh }, ql), 200); assert.equal(await ghi('a', { ...vd, hang: 2 }, ql), 200);
assert.equal(await ghi('b', { ...vd, loai: 'cansu', chucVu: 'Lớp trưởng' }, ql), 200); assert.equal(await ghi('c', { ...vd, loai: 'xp', xp: -20 }, ql), 200);
for (const [o, ai] of [[vd, ''], [vd, 'hocvien@example.com'], [{ ...vd, hang: 4 }, ql], [{ ...vd, anh: 'https://x/y.jpg' }, ql], [{ ...vd, anh: anh + 'A'.repeat(20000) }, ql], [{ ...vd, la: 'x' }, ql], [{ ...vd, loai: 'xp', xp: 0 }, ql]]) assert.equal(await ghi('z' + Math.random().toString(36).slice(2), o, ai), 403);
assert.equal((await fetch(goc)).status, 200);
console.log('PASS vinh danh rules');
