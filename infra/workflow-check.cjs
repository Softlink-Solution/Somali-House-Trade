// Phase 3 publishing-workflow verification (worktree stack :3011).
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { createRequire } = require('module');

const API = 'http://localhost:3011/api';
const apiRequire = createRequire(path.resolve(__dirname, '../apps/api/package.json'));
const OTPAuth = apiRequire('otpauth');
const store = JSON.parse(fs.readFileSync(path.resolve(__dirname, '.test-2fa.json'), 'utf8'));

function totp(s) {
  return new OTPAuth.TOTP({ issuer: 'Somali Trade House', label: 'x', secret: OTPAuth.Secret.fromBase32(s) }).generate();
}
async function client() {
  const jar = new Map();
  return async function call(m, p, b) {
    const h = { 'content-type': 'application/json' };
    if (jar.size) h.cookie = [...jar.entries()].map(([k, v]) => `${k}=${v}`).join('; ');
    const r = await fetch(API + p, { method: m, headers: h, body: b ? JSON.stringify(b) : undefined });
    for (const sc of r.headers.getSetCookie?.() ?? []) {
      const [pair] = sc.split(';'); const i = pair.indexOf('=');
      jar.set(pair.slice(0, i).trim(), pair.slice(i + 1).trim());
    }
    return { status: r.status, body: await r.json().catch(() => null) };
  };
}
async function login(email, password) {
  const call = await client();
  const r = await call('POST', '/auth/login', { email, password });
  if (r.body?.twoFactorRequired) {
    const v = await call('POST', '/auth/2fa/verify', { twoFactorToken: r.body.twoFactorToken, code: totp(store[email.toLowerCase()]) });
    if (v.status !== 200 && v.status !== 201) throw new Error('2fa failed');
  } else if (r.status !== 200 && r.status !== 201) throw new Error(`login ${r.status}`);
  return call;
}
const results = [];
const check = (n, c, x = '') => results.push(`${c ? 'PASS' : 'FAIL'} ${n} ${x}`);

(async () => {
  const teacher = await login('teacher@example.com', 'Teacher-1212');
  const student = await login('student@example.com', 'Student-1212');
  const admin = await login('admin-test@example.com', 'Admin-1212');

  const courses = await teacher('GET', '/teacher/courses');
  const course = courses.body.find((c) => c.slug === 'builder-test-course');
  const cid = course.id;
  const patch = (ops) => {
    const f = path.resolve(__dirname, '.db-patch.json');
    fs.writeFileSync(f, JSON.stringify(ops));
    execSync(`pnpm exec tsx --env-file=.env scripts/db-patch.ts "${f}"`, { cwd: path.resolve(__dirname, '../apps/api'), stdio: 'pipe' });
  };

  // ensure DRAFT + missing requirements first
  patch([{ model: 'course', id: cid, data: { status: 'DRAFT', imageUrl: null, description: '' } }]);

  // 1. submit without cover/description → 400 SUBMIT_REQUIREMENTS
  const s0 = await teacher('POST', `/teacher/courses/${cid}/submit`);
  check('submit blocked: missing cover+description', s0.status === 400, `status=${s0.status} ${JSON.stringify(s0.body).slice(0, 140)}`);

  // 2. give cover+description → submit OK → PENDING_REVIEW
  patch([{ model: 'course', id: cid, data: { imageUrl: '/img/course/test.webp', description: 'Test course description' } }]);
  const s1 = await teacher('POST', `/teacher/courses/${cid}/submit`);
  check('submit → PENDING_REVIEW', s1.status === 201 && s1.body.status === 'PENDING_REVIEW', JSON.stringify(s1.body));

  // 3. resubmit while pending → 400
  const s2 = await teacher('POST', `/teacher/courses/${cid}/submit`);
  check('resubmit while pending → 400', s2.status === 400, `status=${s2.status}`);

  // 4. admin queue shows it with lesson/exam preview
  const q = await admin('GET', '/admin/courses?status=PENDING_REVIEW');
  const item = (q.body || []).find((c) => c.id === cid);
  check('queue lists pending course', !!item, `n=${q.body?.length}`);
  check('queue has lesson preview', !!item && item.modules?.some((m) => m.lessons?.length > 0), JSON.stringify(item?.modules?.length));
  check('queue has exam preview', !!item && Array.isArray(item.exams), `exams=${item?.exams?.length}`);

  // 5. approve without note → 400; with note → PUBLISHED
  const a0 = await admin('POST', `/admin/courses/${cid}/review`, { action: 'approve' });
  check('approve w/o note → 400', a0.status === 400, `status=${a0.status}`);
  const a1 = await admin('POST', `/admin/courses/${cid}/review`, { action: 'approve', note: 'Content verified' });
  check('approve → PUBLISHED', a1.status === 201 && a1.body.status === 'PUBLISHED', JSON.stringify(a1.body));

  // 6. review action on non-pending → 400 (published course can't be "re-reviewed")
  const a2 = await admin('POST', `/admin/courses/${cid}/review`, { action: 'reject', note: 'x' });
  check('review on PUBLISHED → 400', a2.status === 400, `status=${a2.status}`);

  // 7. unpublish → DRAFT; catalog hides it; enrolled student keeps access
  const u = await admin('POST', `/admin/courses/${cid}/unpublish`);
  check('unpublish → DRAFT', u.status === 201 && u.body.status === 'DRAFT', JSON.stringify(u.body));
  const pub = await fetch(`${API}/catalog/courses/builder-test-course`);
  check('public catalog 404 after unpublish', pub.status === 404, `status=${pub.status}`);
  const det = await student('GET', `/learn/courses/${cid}`);
  check('enrolled student keeps course access', det.status === 200 && det.body.enrolled === true, `status=${det.status}`);
  const exs = await student('GET', `/learn/courses/${cid}/exams`);
  check('enrolled student keeps exam access', exs.status === 200, `status=${exs.status}`);

  // 8. return flow: resubmit → reject with reason → teacher sees note
  const s3 = await teacher('POST', `/teacher/courses/${cid}/submit`);
  check('resubmit after unpublish → PENDING', s3.status === 201, `status=${s3.status}`);
  const r = await admin('POST', `/admin/courses/${cid}/review`, { action: 'reject', note: 'Lessons need subtitles' });
  check('return with reason → REJECTED', r.status === 201 && r.body.status === 'REJECTED', JSON.stringify(r.body));
  const b = await teacher('GET', `/teacher/courses/${cid}/builder`);
  check('teacher sees return reason', b.body.course.status === 'REJECTED' && b.body.course.approvalNote === 'Lessons need subtitles', b.body.course.approvalNote);

  // 9. teacher cannot publish: no endpoint — verify direct status write impossible
  // (PATCH on course doesn't exist for teachers; submit only allows DRAFT/REJECTED→PENDING)
  const s4 = await teacher('POST', `/teacher/courses/${cid}/submit`);
  check('submit from REJECTED allowed (resubmit)', s4.status === 201, `status=${s4.status}`);
  // leave it PENDING? set back to DRAFT via unpublish? unpublish needs PUBLISHED.
  // reject it back to keep test course clean:
  await admin('POST', `/admin/courses/${cid}/review`, { action: 'reject', note: 'QA cleanup' });

  // 10. audit trail exists for submit/approve/unpublish/reject
  const { execSync: ex } = require('child_process');
  const audit = ex(
    `pnpm exec tsx --env-file=.env -e "import {PrismaClient} from '@prisma/client'; const p=new PrismaClient(); p.auditLog.findMany({where:{entityId:'${cid}',action:{in:['teacher.course.submitted','admin.course.approved','admin.course.unpublished','admin.course.rejected']}},select:{action:true},orderBy:{createdAt:'asc'}}).then(r=>{console.log(JSON.stringify(r.map(x=>x.action)));process.exit(0)})"`,
    { cwd: path.resolve(__dirname, '../apps/api'), encoding: 'utf8' },
  );
  const actions = JSON.parse(audit.trim().split('\n').pop());
  check('audit: submit+approve+unpublish+reject logged',
    ['teacher.course.submitted', 'admin.course.approved', 'admin.course.unpublished', 'admin.course.rejected'].every((a) => actions.includes(a)),
    actions.join(','));

  console.log(results.join('\n'));
  console.log(`\n${results.filter((r) => r.startsWith('PASS')).length}/${results.length} passed`);
  process.exit(results.some((r) => r.startsWith('FAIL')) ? 1 : 0);
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
