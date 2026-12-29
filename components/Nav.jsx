'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

// 主選單收斂成 6 個；舊網址（歷史、交通、住宿、清單、資訊、新制度）都還在，歸到對應分頁底下
const TABS = [
  { href: '/', label: '首頁', match: ['/'], icon: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z' },
  { href: '/itinerary', label: '行程', match: ['/itinerary'], icon: 'M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM8 12h3M8 16h6' },
  { href: '/spots', label: '景點', match: ['/spots', '/history'], icon: 'M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12zM12 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z' },
  { href: '/food', label: '美食', match: ['/food'], icon: 'M6 3v8a2 2 0 0 0 2 2v8M10 3v8M8 3v6M16 21V3c2.5 1.5 3.5 4 3.5 7s-1.5 4-3.5 4' },
  { href: '/shopping', label: '購物', match: ['/shopping'], icon: 'M5 8h14l-1 12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1zM9 8V6a3 3 0 0 1 6 0v2' },
  { href: '/guide', label: '須知', match: ['/guide', '/rules', '/transport', '/lodging', '/checklist', '/info'], icon: 'M12 8v5M12 16.5v.5M12 3l9 16H3z' },
];

function isActive(tab, cur) {
  if (tab.href === '/') return cur === '/';
  return tab.match.some((m) => cur.startsWith(m));
}

function Icon({ d }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export default function Nav({ variant = 'top' }) {
  const path = usePathname();
  const [next, setNext] = useState(null);
  useEffect(() => setNext(null), [path]);
  const cur = next ?? path;
  return (
    <nav className={variant === 'bottom' ? 'bnav' : 'nav'} aria-label={variant === 'bottom' ? '底部選單' : '主選單'}>
      {TABS.map((t) => {
        const active = isActive(t, cur);
        return (
          <Link key={t.href} href={t.href} prefetch className={active ? 'tab active' : 'tab'}
            aria-current={active ? 'page' : undefined} onClick={() => setNext(t.href)}>
            {variant === 'bottom' && <Icon d={t.icon} />}
            <span>{t.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
