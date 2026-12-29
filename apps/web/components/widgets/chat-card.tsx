'use client';

import { useState } from 'react';
import { Send } from 'lucide-react';
import { STUDENT_CHAT } from '@/lib/sample-data';
import { tr, readLocale } from '@/lib/i18n';
import { WidgetCard, WidgetEmpty } from './widget-card';
import { cn } from '@/lib/utils';

interface Msg {
  id: string;
  from: 'teacher' | 'me';
  text: string;
  time: string;
}

/** Teacher chat card — sample conversation + local-only send (student role). */
export function ChatCard({ title }: { title: string }) {
  const locale = readLocale();
  const [msgs, setMsgs] = useState<Msg[]>(() =>
    STUDENT_CHAT.map((m) => ({ id: m.id, from: m.from, text: tr(m.textKey, locale), time: tr(m.timeKey, locale) })),
  );
  const [draft, setDraft] = useState('');

  if (!STUDENT_CHAT.length) return <WidgetCard title={title}><WidgetEmpty /></WidgetCard>;

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    setMsgs((ms) => [...ms, { id: `local-${ms.length}`, from: 'me', text, time: tr('act.just_now', locale) }]);
    setDraft('');
  };

  return (
    <WidgetCard title={title}>
      <ul className="flex flex-1 flex-col gap-2 overflow-hidden">
        {msgs.map((m) => (
          <li key={m.id} className={cn('flex', m.from === 'me' ? 'justify-end' : 'justify-start')}>
            <div
              className={cn(
                'max-w-[75%] rounded-2xl px-3.5 py-2 text-sm',
                m.from === 'me' ? 'rounded-br-md bg-navy text-white' : 'rounded-bl-md bg-shell text-ink',
              )}
            >
              <p className="leading-snug">{m.text}</p>
              <p className={cn('mt-1 text-[10px]', m.from === 'me' ? 'text-white/60' : 'text-muted')}>{m.time}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex items-center gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder={tr('msg.type', locale)}
          className="h-9 min-w-0 flex-1 rounded-lg border border-border bg-card px-3 text-sm text-ink outline-none placeholder:text-muted focus:border-blue"
        />
        <button
          onClick={send}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy text-white hover:bg-navy/90"
          aria-label={tr('msg.send', locale)}
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </WidgetCard>
  );
}
