// Phase 3 certificates end-to-end verification (worktree stack :3011).
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { createRequire } = require('module');

const API = 'http://localhost:3011/api';
const apiRequire = createRequire(path.resolve(__dirname, '../apps/api/package.json'));
const OTPAuth = apiRequire('otpauth');
const store = JSON.parse(fs.readFileSync(path.resolve(__dirname, '.test-2fa.json'), 'utf8'));

function totp(secretB32) {
  return new OTPAuth.TOTP({ issuer: 'Somali Trade House', label: 'x', secret: OTPAuth.Secret.fromBase32(secretB32) }).generate();
}

async function client() {
  const jar = new Map();
  return async function call(method, p, body, raw) {
    const headers = { 'content-type': 'application/json' };
    if (jar.size) headers.cookie = [...jar.entries()].map(([k, v]) => `${k}=${v}`).join('; ');
    const res = await fetch(API + p, { method, headers, body: body && !raw ? JSON.stringify(body) : body });
    for (const sc of res.headers.getSetCookie?.() ?? []) {
      const [pair] = sc.split(';');
      const i = pair.indexOf('=');
      jar.set(pair.slice(0, i).trim(), pair.slice(i + 1).trim());
    }
    if (raw) return { status: res.status, buf: Buffer.from(await res.arrayBuffer()), headers: res.headers };
    return { status: res.status, body: await res.json().catch(() => null) };
  };
}

async function login(email, password) {
  const call = await client();
  const r = await call('POST', '/auth/login', { email, password });
  if (r.body?.twoFactorRequired) {
    const v = await call('POST', '/auth/2fa/verify', {
      twoFactorToken: r.body.twoFactorToken,
      code: totp(store[email.toLowerCase()]),
    });
    if (v.status !== 200 && v.status !== 201) throw new Error(`2fa failed ${v.status}`);
  } else if (r.status !== 200 && r.status !== 201) {
    throw new Error(`login failed ${r.status} ${JSON.stringify(r.body)}`);
  }
  return call;
}

const results = [];
const check = (n, c, x = '') => results.push(`${c ? 'PASS' : 'FAIL'} ${n} ${x}`);

(async () => {
  const teacher = await login('teacher@example.com', 'Teacher-1212');
  const student = await login('student@example.com', 'Student-1212');
  const admin = await login('admin-test@example.com', 'Admin-1212');

  // fresh fixture: published course, 1 lesson, clean enrolment/exams
  const fixture = JSON.parse(execSync(
    'pnpm exec tsx --env-file=.env scripts/exam-fixture.ts',
    { cwd: path.resolve(__dirname, '../apps/api'), encoding: 'utf8' },
  ).trim().split('\n').pop());
  const gateId = fixture.courseId;

  // teacher: exam with 1 question
  const gex = await teacher('POST', `/teacher/courses/${gateId}/exams`, {
    title: 'Cert Exam', passScore: 50, maxAttempts: 3, cooldownHours: 0, timeLimitMin: null,
  });
  await teacher('POST', `/teacher/exams/${gex.body.id}/questions`, {
    text: 'Q', options: ['right', 'wrong'], correctIndex: 0,
  });

  // student: enroll, finish lesson, pass exam → COMPLETED → cert
  await student('POST', `/learn/enroll?course=${gateId}`);
  const detail = await student('GET', `/learn/courses/${gateId}`);
  for (const l of detail.body.modules.flatMap((m) => m.lessons)) {
    await student('POST', `/learn/lessons/${l.id}/progress`, { completed: true });
  }
  const st = await student('POST', `/learn/exams/${gex.body.id}/start`);
  const qs = await student('GET', `/learn/exams/${gex.body.id}/attempts/${st.body.attemptId}`);
  await student('POST', `/learn/exams/${gex.body.id}/attempts/${st.body.attemptId}/submit`, {
    answers: { [qs.body.questions[0].id]: 0 },
  });

  const certs = await student('GET', '/learn/certificates');
  const cert = (certs.body || []).find((c) => c.courseSlug === 'exam-gate-course');
  check('certificate issued on completion', !!cert, cert ? `certNo=${cert.certNo}` : `list=${JSON.stringify(certs.body).slice(0, 200)}`);
  check('certNo unguessable format', !!cert && /^STH-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{2}$/.test(cert.certNo), cert?.certNo);
  check('snapshot fields present', !!cert && cert.studentName.length > 0 && cert.courseTitle.length > 0 && cert.teacherName.length > 0);

  // once per student per course — admin list count for this courseSlug
  const adminCerts = await admin('GET', '/admin/certificates');
  const gateCerts = (adminCerts.body || []).filter((c) => c.courseSlug === 'exam-gate-course');
  check('exactly one cert per student/course', gateCerts.length === 1, `n=${gateCerts.length}`);

  // no-exam course gives no certificate
  const forexCert = (certs.body || []).find((c) => c.courseSlug === 'forex-beginner-course');
  check('no-exam course → no certificate', !forexCert);

  // public verify — only allowed fields
  const v = await fetch(`${API}/certificates/verify/${cert.certNo}`);
  const vb = await v.json();
  check('public verify 200 valid', v.status === 200 && vb.status === 'valid', `status=${v.status}`);
  const allowed = ['certNo', 'status', 'studentName', 'courseTitle', 'teacherName', 'issuedAt'];
  check('verify exposes only allowed fields', Object.keys(vb).every((k) => allowed.includes(k)), Object.keys(vb).join(','));
  check('verify has no email/score', !('email' in vb) && !('score' in vb) && !('phone' in vb));

  // bogus certNo → 404
  const bad = await fetch(`${API}/certificates/verify/STH-0000-0000-0000-0000-0000`);
  check('unknown certNo → 404', bad.status === 404, `status=${bad.status}`);

  // PDFs en + so
  for (const lang of ['en', 'so']) {
    const pdf = await student('GET', `/learn/certificates/${cert.id}/pdf?lang=${lang}`, null, true);
    const isPdf = pdf.headers.get('content-type')?.includes('application/pdf');
    check(`PDF ${lang} downloads`, pdf.status === 200 && isPdf && pdf.buf.length > 5000, `status=${pdf.status} bytes=${pdf.buf.length} type=${pdf.headers.get('content-type')}`);
  }
  // other student cannot fetch the PDF (ownership)
  const other = await login('teacher@example.com', 'Teacher-1212'); // reuse teacher session as non-owner check via student-only route
  const notOwner = await other('GET', `/learn/certificates/${cert.id}/pdf`);
  check('non-student/other user cannot fetch PDF', notOwner.status === 403 || notOwner.status === 404, `status=${notOwner.status}`);

  // admin revoke with reason → public shows revoked, reason hidden
  const rv = await admin('POST', `/admin/certificates/${cert.id}/revoke`, { reason: 'Issued in error during QA' });
  check('admin revoke', rv.status === 201 || rv.status === 200, `status=${rv.status}`);
  const v2 = await (await fetch(`${API}/certificates/verify/${cert.certNo}`)).json();
  check('verify shows revoked', v2.status === 'revoked', v2.status);
  check('revoked reason not public', !('revokedReason' in v2) && !('reason' in v2));
  const rv2 = await admin('POST', `/admin/certificates/${cert.id}/revoke`, { reason: 'again' });
  check('double revoke blocked', rv2.status === 400, `status=${rv2.status}`);

  // student cannot revoke (role guard)
  const sv = await student('POST', `/admin/certificates/${cert.id}/revoke`, { reason: 'x' });
  check('student revoke → 403', sv.status === 403, `status=${sv.status}`);
  // admin revoke without reason → 400
  const nr = await admin('POST', `/admin/certificates/${cert.id}/revoke`, { reason: '   ' });
  check('empty reason → 400', nr.status === 400, `status=${nr.status}`);

  // fixture cleanup: back to DRAFT
  const patch = (ops) => {
    const f = path.resolve(__dirname, '.db-patch.json');
    fs.writeFileSync(f, JSON.stringify(ops));
    execSync(`pnpm exec tsx --env-file=.env scripts/db-patch.ts "${f}"`, { cwd: path.resolve(__dirname, '../apps/api'), stdio: 'pipe' });
  };
  patch([{ model: 'course', id: gateId, data: { status: 'DRAFT' } }]);

  console.log(results.join('\n'));
  console.log(`\n${results.filter((r) => r.startsWith('PASS')).length}/${results.length} passed`);
  process.exit(results.some((r) => r.startsWith('FAIL')) ? 1 : 0);
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
