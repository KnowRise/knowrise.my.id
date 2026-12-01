'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useLocale } from '../context/LocaleContext';
import Spinner from './Spinner';

function isInternalNavigableLink(a: HTMLAnchorElement, event: MouseEvent): boolean {
  if (event.defaultPrevented) return false;
  if (event.button !== 0) return false;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  if (a.target && a.target !== '_self') return false;
  if (a.hasAttribute('download')) return false;
  const href = a.getAttribute('href');
  if (!href || href.startsWith('#')) return false;
  if (href.startsWith('mailto:') || href.startsWith('tel:')) return false;
  try {
    const url = new URL(a.href, window.location.href);
    if (url.origin !== window.location.origin) return false;
    const current = new URL(window.location.href);
    if (url.pathname === current.pathname && url.search === current.search && url.hash) return false;
    if (url.pathname === current.pathname && url.search === current.search) return false;
    return true;
  } catch {
    return false;
  }
}

export default function NavigationLoader() {
  const pathname = usePathname();
  const { t } = useLocale();
  const [active, setActive] = useState(false);

  useEffect(() => {
    setActive(false);
  }, [pathname]);

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout> | null = null;
    const start = () => {
      setActive(true);
      if (timeout) clearTimeout(timeout);
      timeout = setTimeout(() => setActive(false), 8000);
    };
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      const anchor = target?.closest?.('a') as HTMLAnchorElement | null;
      if (!anchor) return;
      if (isInternalNavigableLink(anchor, event)) start();
    };
    const onProgrammatic = () => start();

    document.addEventListener('click', onClick, true);
    window.addEventListener('knowrise:navigate', onProgrammatic);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('knowrise:navigate', onProgrammatic);
      if (timeout) clearTimeout(timeout);
    };
  }, []);

  if (!active) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.18)', backdropFilter: 'blur(1px)', cursor: 'wait' }}
      aria-busy="true"
      aria-live="polite"
    >
      <div
        className="flex flex-col items-center gap-3 px-6 py-5 rounded-2xl border shadow-lg"
        style={{ background: 'var(--card-bg)', borderColor: 'var(--card-border)' }}
      >
        <Spinner size={40} />
        <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
          {t('common.loading')}
        </span>
      </div>
    </div>
  );
}
