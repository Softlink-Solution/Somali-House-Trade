'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BellRinging, CheckCircle, GraduationCap } from '@phosphor-icons/react';
import { t, type Locale } from '@sth/shared';
import { api, ApiError } from '@/lib/api';
import { enroll, getMyCourses } from '@/lib/learn-api';
import { cn } from '@/lib/utils';

type State = 'loading' | 'anon' | 'idle' | 'enrolled' | 'busy' | 'error';

/**
 * Primary CTA for free courses: enroll via the learn API, then open the
 * player. Anonymous visitors are sent to register; already-enrolled users
 * get "Continue learning". Paid courses never render this (notify CTA).
 */
export function EnrollButton({ slug, locale, className }: { slug: string; locale: Locale; className?: string }) {
  const router = useRouter();
  const [state, setState] = useState<State>('loading');
  const [err, setErr] = useState('');

  useEffect(() => {
    let alive = true;
    api('/auth/me')
      .then(() => getMyCourses())
      .then((courses) => {
        if (!alive) return;
        setState(courses.some((c) => c.course.slug === slug) ? 'enrolled' : 'idle');
      })
      .catch((e) => {
        if (!alive) return;
        setState(e instanceof ApiError && e.status === 401 ? 'anon' : 'idle');
      });
    return () => { alive = false; };
  }, [slug]);

  async function onClick() {
    if (state === 'enrolled') {
      router.push(`/learn/${slug}`);
      return;
    }
    if (state === 'anon') {
      router.push('/register');
      return;
    }
    setState('busy');
    setErr('');
    try {
      await enroll(slug);
      router.push(`/learn/${slug}`);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        router.push('/register');
        return;
      }
      setErr(e instanceof Error ? e.message : '');
      setState('idle');
    }
  }

  const label =
    state === 'enrolled'
      ? t(locale, 'learn.continue_learning')
      : state === 'anon'
        ? t(locale, 'learn.create_to_enroll')
        : t(locale, 'learn.enroll_now');

  return (
    <div className={cn('w-full', className)}>
      <button
        type="button"
        onClick={onClick}
        disabled={state === 'loading' || state === 'busy'}
        className={cn(
          'flex h-12 w-full items-center justify-center gap-2 rounded-full text-[15px] font-bold text-white shadow-[0_6px_18px_rgba(1,120,215,0.4)] transition-colors',
          state === 'enrolled' ? 'bg-green-600 hover:bg-green-600/90' : 'bg-blue hover:bg-blue/90',
          (state === 'loading' || state === 'busy') && 'opacity-60',
        )}
      >
        {state === 'enrolled' ? (
          <CheckCircle className="h-5 w-5" weight="duotone" />
        ) : state === 'anon' ? (
          <BellRinging className="h-5 w-5" weight="duotone" />
        ) : (
          <GraduationCap className="h-5 w-5" weight="duotone" />
        )}
        {label}
      </button>
      {state === 'error' && err && <p className="mt-2 text-center text-xs text-red-600">{err}</p>}
      {err && state === 'idle' && <p className="mt-2 text-center text-xs text-red-600">{err}</p>}
    </div>
  );
}
