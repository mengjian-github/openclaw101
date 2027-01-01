'use client';

import { ReactNode, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { trackEvent } from '@/lib/analytics';

interface CopyCodeBlockProps {
  children: ReactNode;
  eventContext?: string;
  locale?: 'en' | 'zh';
}

export default function CopyCodeBlock({ children, eventContext = 'day_content', locale }: CopyCodeBlockProps) {
  const preRef = useRef<HTMLPreElement>(null);
  const [status, setStatus] = useState<'ready' | 'copied' | 'failed'>('ready');
  const lastAttempt = useRef(0);
  const timer = useRef<number | undefined>(undefined);
  const pathname = usePathname();
  const zh = locale ? locale === 'zh' : pathname?.startsWith('/zh/');

  useEffect(() => () => {
    lastAttempt.current++;
    window.clearTimeout(timer.current);
  }, []);

  const handleCopy = async () => {
    const code = preRef.current?.textContent?.trim() || '';
    if (!code) return;

    const attempt = ++lastAttempt.current;
    window.clearTimeout(timer.current);
    setStatus('ready');
    let copied = false;
    try {
      await navigator.clipboard.writeText(code);
      copied = true;
    } catch {
      // The code stays selectable when clipboard access is unavailable.
    }
    if (attempt === lastAttempt.current) {
      setStatus(copied ? 'copied' : 'failed');
      timer.current = window.setTimeout(() => setStatus('ready'), copied ? 2000 : 3000);
    }
    if (copied) trackEvent('copy_code', { context: eventContext, length: code.length });
  };

  const failure = zh ? '复制失败，请选中代码后手动复制。' : 'Copy failed. Select the code and copy it manually.';

  return (
    <div className="relative group my-6">
      <pre
        ref={preRef}
        onClick={() => {
          const selection = window.getSelection();
          if (selection && !selection.isCollapsed && preRef.current?.contains(selection.anchorNode)) return;
          void handleCopy();
        }}
        className="bg-slate-900 border border-slate-700 rounded-xl px-5 pt-14 pb-5 [&>code:not([class*=language-])]:block [&>code:not([class*=language-])]:bg-transparent [&>code:not([class*=language-])]:text-gray-200 [&>code:not([class*=language-])]:border-0 [&>code:not([class*=language-])]:p-0 [&>code:not([class*=language-])]:text-sm [&>code:not([class*=language-])]:leading-relaxed overflow-x-auto text-sm shadow-lg cursor-copy hover:bg-slate-800/80 transition-colors"
      >
        {children}
      </pre>
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          handleCopy();
        }}
        className="absolute top-1 right-2 min-h-[44px] px-3 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 text-xs rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-300/60"
        aria-label={zh ? '复制代码' : 'Copy code'}
      >
        {status === 'copied' ? (zh ? '✓ 已复制' : '✓ Copied') : (zh ? '复制' : 'Copy')}
      </button>
      <p className={status === 'failed' ? 'mt-2 text-sm text-amber-300' : 'sr-only'} aria-live="polite">
        {status === 'copied' ? (zh ? '已复制到剪贴板。' : 'Code copied to clipboard.') : status === 'failed' ? failure : ''}
      </p>
    </div>
  );
}
