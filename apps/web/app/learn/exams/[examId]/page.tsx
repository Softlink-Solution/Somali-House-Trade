'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, CheckCircle, Circle, Clock, XCircle } from '@phosphor-icons/react';
import { t, type Locale } from '@sth/shared';
import { AppShell } from '@/components/app-shell';
import { ApiError } from '@/lib/api';
import {
  getAttempt, startExam, submitExam,
  type AttemptQuestions, type AttemptView,
} from '@/lib/learn-api';
import { readLocale } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

type Phase =
  | { kind: 'loading' }
  | { kind: 'blocked'; message: string }
  | { kind: 'ready'; view: AttemptView; exam: AttemptQuestions }
  | { kind: 'result'; score: number; passed: boolean; correct: number; total: number; passScore: number };

function fmtLeft(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export default function ExamPage() {
  const params = useParams<{ examId: string }>();
  const examId = params.examId;
  const [locale, setLocale] = useState<Locale>('en');
  const [phase, setPhase] = useState<Phase>({ kind: 'loading' });
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const [now, setNow] = useState(Date.now());
  const loadedRef = useRef(false);

  useEffect(() => { setLocale(readLocale()); }, []);

  const load = useCallback(async () => {
    try {
      const view = await startExam(examId);
      const exam = await getAttempt(examId, view.attemptId);
      if (exam.submitted) {
        setPhase({
          kind: 'result',
          score: exam.score ?? 0,
          passed: !!exam.passed,
          correct: 0,
          total: exam.questions.length,
          passScore: exam.passScore,
        });
        return;
      }
      setPhase({ kind: 'ready', view, exam });
      setNow(Date.now());
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : t(locale, 'widget.load_error');
      setPhase({ kind: 'blocked', message: msg });
    }
  }, [examId, locale]);

  useEffect(() => {
    if (loadedRef.current) return;
    loadedRef.current = true;
    load();
  }, [load]);

  // countdown — server is the authority; this is display only
  useEffect(() => {
    if (phase.kind !== 'ready') return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [phase.kind]);

  const left = useMemo(() => {
    if (phase.kind !== 'ready' || !phase.exam.deadline) return null;
    const serverOffset = new Date(phase.exam.serverNow).getTime() - Date.now();
    return new Date(phase.exam.deadline).getTime() + serverOffset - now;
  }, [phase, now]);

  const answered = useMemo(
    () => (phase.kind === 'ready' ? Object.keys(answers).length : 0),
    [answers, phase],
  );

  async function submit() {
    if (phase.kind !== 'ready' || submitting) return;
    setSubmitting(true);
    try {
      const res = await submitExam(examId, phase.view.attemptId, answers);
      setPhase({ kind: 'result', score: res.score, passed: res.passed, correct: res.correct, total: res.total, passScore: res.passScore });
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : t(locale, 'widget.load_error');
      setPhase({ kind: 'blocked', message: msg });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell titleKey="ex.title">
      <div className="mx-auto max-w-3xl space-y-6">
        {phase.kind === 'loading' && (
          <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted">{t(locale, 'common.loading')}</div>
        )}

        {phase.kind === 'blocked' && (
          <div className="rounded-2xl border border-border bg-card p-8 text-center">
            <XCircle className="mx-auto mb-3 h-10 w-10 text-red-500" />
            <p className="text-sm font-semibold text-ink">{phase.message}</p>
            <Link href="/learn" className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-blue hover:underline">
              <ArrowLeft className="h-4 w-4" /> {t(locale, 'learn.my_courses')}
            </Link>
          </div>
        )}

        {phase.kind === 'ready' && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <Link href="/learn" className="mb-2 inline-flex items-center gap-1.5 text-[13px] font-semibold text-muted transition-colors hover:text-blue">
                  <ArrowLeft className="h-4 w-4" /> {t(locale, 'learn.my_courses')}
                </Link>
                <h1 className="truncate font-heading text-xl font-bold tracking-tight text-ink min-[768px]:text-2xl">
                  {phase.exam.title}
                </h1>
                <p className="mt-1 text-[13px] text-muted">
                  {t(locale, 'ex.pass_score')}: {phase.exam.passScore}% · {t(locale, 'ex.questions')}: {phase.exam.questions.length}
                  {' · '}{answered}/{phase.exam.questions.length}
                </p>
              </div>
              {left != null && (
                <div className={cn(
                  'flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold',
                  left <= 60_000 ? 'bg-red-100 text-red-700' : 'bg-surface text-ink',
                )}>
                  <Clock className="h-4 w-4" /> {t(locale, 'ex.time_left')}: {fmtLeft(left)}
                </div>
              )}
            </div>

            {phase.exam.expired && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                {t(locale, 'widget.load_error')}
              </p>
            )}

            <ol className="space-y-4">
              {phase.exam.questions.map((q, qi) => (
                <li key={q.id} className="rounded-2xl border border-border bg-card p-5">
                  <p className="mb-3 text-sm font-bold text-ink">
                    <span className="mr-2 text-muted">{qi + 1}.</span>{q.text}
                  </p>
                  <div className="space-y-2">
                    {q.options.map((opt, oi) => {
                      const selected = answers[q.id] === oi;
                      return (
                        <button
                          key={oi}
                          type="button"
                          onClick={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                          className={cn(
                            'flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors',
                            selected
                              ? 'border-blue bg-tint-blue font-semibold text-blue'
                              : 'border-border bg-card text-ink hover:border-blue/40 hover:bg-surface',
                          )}
                        >
                          {selected
                            ? <CheckCircle className="h-4 w-4 shrink-0" weight="fill" />
                            : <Circle className="h-4 w-4 shrink-0 text-muted" />}
                          <span className="min-w-0">{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                </li>
              ))}
            </ol>

            <div className="flex justify-end gap-2 pb-8">
              <Button onClick={submit} disabled={submitting || phase.exam.expired} size="lg">
                {submitting ? t(locale, 'common.loading') : t(locale, 'ex.submit')}
              </Button>
            </div>
          </>
        )}

        {phase.kind === 'result' && (
          <div className="rounded-2xl border border-border bg-card p-8 text-center">
            {phase.passed ? (
              <CheckCircle className="mx-auto mb-3 h-12 w-12 text-green-text" weight="fill" />
            ) : (
              <XCircle className="mx-auto mb-3 h-12 w-12 text-red-500" />
            )}
            <h1 className="font-heading text-xl font-bold text-ink">
              {phase.passed ? t(locale, 'ex.result_pass') : t(locale, 'ex.result_fail')}
            </h1>
            <p className="mt-2 text-sm text-muted">
              {t(locale, 'ex.score')}: {phase.score}% · {t(locale, 'ex.pass_score')}: {phase.passScore}%
              {phase.total > 0 && ` · ${phase.correct}/${phase.total}`}
            </p>
            <Link href="/learn" className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-blue hover:underline">
              <ArrowLeft className="h-4 w-4" /> {t(locale, 'learn.my_courses')}
            </Link>
          </div>
        )}
      </div>
    </AppShell>
  );
}
