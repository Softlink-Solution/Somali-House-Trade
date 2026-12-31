// Phase 3 exams end-to-end API verification (worktree stack :3011).
// Covers: no answer leak, server grading, attempts limit, cooldown,
// timer expiry, question-edit safety, course-completion gating.
const fs = require('fs');
const path = require('path');
const { createRequire } = require('module');

const API = 'http://localhost:3011/api';
const apiRequire = createRequire(path.resolve(__dirname, '../apps/api/package.json'));
const OTPAuth = apiRequire('otpauth');

const store = JSON.parse(fs.readFileSync(path.resolve(__dirname, '.test-2fa.json'), 'utf8'));

function totp(secretB32) {
  return new OTPAuth.TOTP({
    issuer: 'Somali Trade House',
    label: 'x',
    secret: OTPAuth.Secret.fromBase32(secretB32),
  }).generate();
}

async function client() {
  const jar = new Map();
  return async function call(method, p, body) {
    const headers = { 'content-type': 'application/json' };
    if (jar.size) headers.cookie = [...jar.entries()].map(([k, v]) => `${k}=${v}`).join('; ');
    const res = await fetch(API + p, { method, headers, body: body ? JSON.stringify(body) : undefined });
    for (const sc of res.headers.getSetCookie?.() ?? []) {
      const [pair] = sc.split(';');
      const i = pair.indexOf('=');
      jar.set(pair.slice(0, i).trim(), pair.slice(i + 1).trim());
    }
    const json = await res.json().catch(() => null);
    return { status: res.status, body: json };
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

const { execSync } = require('child_process');

const results = [];
function check(name, cond, extra = '') {
  results.push(`${cond ? 'PASS' : 'FAIL'} ${name} ${extra}`);
}

(async () => {
  const teacher = await login('teacher@example.com', 'Teacher-1212');
  const student = await login('student@example.com', 'Student-1212');

  // ── teacher: find builder-test course ──
  const courses = await teacher('GET', '/teacher/courses');
  const course = courses.body.find((c) => c.slug === 'builder-test-course');
  if (!course) throw new Error('builder-test-course not found');
  const cid = course.id;

  // student exam endpoints require a PUBLISHED course — publish temporarily,
  // restore DRAFT at the end (shared test DB also serves the main stack).
  const patchFile = path.resolve(__dirname, '.db-patch.json');
  const patch = (ops) => {
    fs.writeFileSync(patchFile, JSON.stringify(ops));
    return execSync(
      `pnpm exec tsx --env-file=.env scripts/db-patch.ts "${patchFile}"`,
      { cwd: path.resolve(__dirname, '../apps/api'), stdio: 'pipe' },
    );
  };
  const setStatus = (s) => patch([{ model: 'course', id: cid, data: { status: s } }]);
  setStatus('PUBLISHED');

  // ── teacher: create exam (cooldown 1h so cooldown path testable, maxAttempts 3) ──
  const ex = await teacher('POST', `/teacher/courses/${cid}/exams`, {
    title: 'Exam Check ' + Date.now(), passScore: 70, maxAttempts: 3, cooldownHours: 1, timeLimitMin: null,
  });
  check('teacher creates exam', ex.status === 201, `status=${ex.status}`);
  const examId = ex.body.id;

  // 4 questions, correct answers 0,1,2,3 (all different)
  const qIds = [];
  for (let i = 0; i < 4; i++) {
    const q = await teacher('POST', `/teacher/exams/${examId}/questions`, {
      text: `Q${i + 1}: 2+${i}=?`,
      options: [`${2 + i}`, 'x', 'y', 'z'],
      correctIndex: 0,
    });
    check(`add question ${i + 1}`, q.status === 201, `status=${q.status}`);
    qIds.push(q.body.id);
  }

  // question bank + import
  const bank = await teacher('POST', `/teacher/courses/${cid}/exams`, {
    title: 'Bank ' + Date.now(), isBank: true,
  });
  await teacher('POST', `/teacher/exams/${bank.body.id}/questions`, {
    text: 'BankQ', options: ['a', 'b'], correctIndex: 1,
  });
  const ex2 = await teacher('POST', `/teacher/courses/${cid}/exams`, {
    title: 'Imported Exam', passScore: 50, maxAttempts: 2, cooldownHours: 0,
  });
  const imp = await teacher('POST', `/teacher/exams/${ex2.body.id}/questions/import`, { sourceExamId: bank.body.id });
  check('import from bank', imp.status === 201 && imp.body.imported === 1, JSON.stringify(imp.body));

  // ── student: exams list ──
  const myExams = await student('GET', `/learn/courses/${cid}/exams`);
  check('student lists exams', myExams.status === 200 && Array.isArray(myExams.body) && myExams.body.length >= 2, `status=${myExams.status} body=${JSON.stringify(myExams.body).slice(0, 160)}`);
  const mine = (myExams.body || []).find((e) => e.id === examId);
  check('exam shows 4 questions, 3 attempts', mine && mine.questionCount === 4 && mine.maxAttempts === 3);

  // ── student: start attempt → no correctIndex leak ──
  const st = await student('POST', `/learn/exams/${examId}/start`);
  check('student starts attempt', st.status === 201, `status=${st.status}`);
  const att1 = st.body.attemptId;
  const qs = await student('GET', `/learn/exams/${examId}/attempts/${att1}`);
  const raw = JSON.stringify(qs.body);
  check('no correctIndex in payload', !raw.includes('correctIndex'), '');
  check('questions sanitized (id/text/options only)', qs.body.questions.every((q) => !('correctIndex' in q)));

  // ── student: cannot read another user's attempt ──
  // (only one student account; verify ownership guard via bogus attempt id)
  const bogus = await student('GET', `/learn/exams/${examId}/attempts/nonexistent`);
  check('bogus attempt → 404', bogus.status === 404, `status=${bogus.status}`);

  // ── student: submit all-wrong → score 0, fail ──
  const wrong = {};
  qs.body.questions.forEach((q) => { wrong[q.id] = 1; }); // correctIndex is 0 for all → all wrong
  const sub1 = await student('POST', `/learn/exams/${examId}/attempts/${att1}/submit`, { answers: wrong });
  check('submit graded score=0 fail', sub1.status === 201 && sub1.body.score === 0 && sub1.body.passed === false, JSON.stringify(sub1.body));

  // ── cooldown: immediate restart must be blocked ──
  const early = await student('POST', `/learn/exams/${examId}/start`);
  check('cooldown blocks restart (429)', early.status === 429, `status=${early.status} ${JSON.stringify(early.body).slice(0, 120)}`);

  // ── question edit safety: change correctIndex, past attempt unchanged ──
  const qPatch = await teacher('PATCH', `/teacher/questions/${qIds[0]}`, { correctIndex: 3 });
  check('teacher edits question', qPatch.status === 200, `status=${qPatch.status}`);
  const att1After = await student('GET', `/learn/exams/${examId}/attempts/${att1}`);
  check('past attempt score unchanged after edit', att1After.body.score === 0 && att1After.body.submitted === true, `score=${att1After.body.score}`);

  // ── attempts limit on exam2 (maxAttempts=2, cooldown=0) ──
  const s1 = await student('POST', `/learn/exams/${ex2.body.id}/start`);
  const a1 = s1.body.attemptId;
  const q1 = await student('GET', `/learn/exams/${ex2.body.id}/attempts/${a1}`);
  const ansAll = {};
  q1.body.questions.forEach((q) => { ansAll[q.id] = q.options.length - 1; }); // all wrong for imported Q (correct=1 of 2? options ['a','b'] correct=1 → index1 is 'b' correct!) pick 0
  q1.body.questions.forEach((q) => { ansAll[q.id] = 0; });
  await student('POST', `/learn/exams/${ex2.body.id}/attempts/${a1}/submit`, { answers: ansAll });
  const s2 = await student('POST', `/learn/exams/${ex2.body.id}/start`);
  const a2 = s2.body.attemptId;
  await student('POST', `/learn/exams/${ex2.body.id}/attempts/${a2}/submit`, { answers: ansAll });
  const s3 = await student('POST', `/learn/exams/${ex2.body.id}/start`);
  check('attempts limit enforced (403)', s3.status === 403, `status=${s3.status}`);

  // ── timer: create timed exam, backdate attempt, submit must fail ──
  const exT = await teacher('POST', `/teacher/courses/${cid}/exams`, {
    title: 'Timed ' + Date.now(), passScore: 70, maxAttempts: 5, cooldownHours: 0, timeLimitMin: 1,
  });
  await teacher('POST', `/teacher/exams/${exT.body.id}/questions`, {
    text: 'TQ', options: ['a', 'b'], correctIndex: 0,
  });
  const ts = await student('POST', `/learn/exams/${exT.body.id}/start`);
  const ta = ts.body.attemptId;
  // backdate startedAt by 2 minutes via prisma
  patch([{ model: 'attempt', id: ta, data: { startedAt: new Date(Date.now() - 120000).toISOString() } }]);
  const tsub = await student('POST', `/learn/exams/${exT.body.id}/attempts/${ta}/submit`, { answers: {} });
  check('late submit blocked (409)', tsub.status === 409, `status=${tsub.status} ${JSON.stringify(tsub.body).slice(0, 100)}`);

  // ── course completion gating on a dedicated fixture course ──
  const fixture = JSON.parse(execSync(
    'pnpm exec tsx --env-file=.env scripts/exam-fixture.ts',
    { cwd: path.resolve(__dirname, '../apps/api'), encoding: 'utf8' },
  ).trim().split('\n').pop());
  const gateId = fixture.courseId;

  const gex = await teacher('POST', `/teacher/courses/${gateId}/exams`, {
    title: 'Gate Exam', passScore: 50, maxAttempts: 3, cooldownHours: 0, timeLimitMin: null,
  });
  await teacher('POST', `/teacher/exams/${gex.body.id}/questions`, {
    text: 'FQ', options: ['right', 'wrong'], correctIndex: 0,
  });

  // enroll + finish the only lesson → still ACTIVE (exam unpassed)
  await student('POST', `/learn/enroll?course=${gateId}`);
  const gdetail = await student('GET', `/learn/courses/${gateId}`);
  for (const l of gdetail.body.modules.flatMap((m) => m.lessons)) {
    await student('POST', `/learn/lessons/${l.id}/progress`, { completed: true });
  }
  let mc = await student('GET', '/learn/courses');
  let gcard = mc.body.find((c) => c.course.id === gateId);
  check('lessons done + exam unpassed → ACTIVE', gcard && gcard.status === 'ACTIVE', `status=${gcard?.status}`);

  // fail the exam → still ACTIVE
  const fsStart = await student('POST', `/learn/exams/${gex.body.id}/start`);
  const fq = await student('GET', `/learn/exams/${gex.body.id}/attempts/${fsStart.body.attemptId}`);
  await student('POST', `/learn/exams/${gex.body.id}/attempts/${fsStart.body.attemptId}/submit`, {
    answers: { [fq.body.questions[0].id]: 1 },
  });
  mc = await student('GET', '/learn/courses');
  gcard = mc.body.find((c) => c.course.id === gateId);
  check('exam failed → still ACTIVE', gcard && gcard.status === 'ACTIVE', `status=${gcard?.status}`);

  // pass the exam → COMPLETED
  const fs2 = await student('POST', `/learn/exams/${gex.body.id}/start`);
  const fq2 = await student('GET', `/learn/exams/${gex.body.id}/attempts/${fs2.body.attemptId}`);
  const fsub = await student('POST', `/learn/exams/${gex.body.id}/attempts/${fs2.body.attemptId}/submit`, {
    answers: { [fq2.body.questions[0].id]: 0 },
  });
  check('exam passed', fsub.status === 201 && fsub.body.passed === true, JSON.stringify(fsub.body));
  mc = await student('GET', '/learn/courses');
  gcard = mc.body.find((c) => c.course.id === gateId);
  check('lessons done + exam passed → COMPLETED', gcard && gcard.status === 'COMPLETED', `status=${gcard?.status}`);
  // keep the fixture out of the public catalog
  patch([{ model: 'course', id: gateId, data: { status: 'DRAFT' } }]);

  console.log(results.join('\n'));
  console.log(`\n${results.filter((r) => r.startsWith('PASS')).length}/${results.length} passed`);
  setStatus('DRAFT');
  process.exit(results.some((r) => r.startsWith('FAIL')) ? 1 : 0);
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
