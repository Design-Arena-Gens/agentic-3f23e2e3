"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';

const links = [
  { href: '/', label: 'Dashboard' },
  { href: '/bots', label: 'Bots' },
  { href: '/backtest', label: 'Backtest' },
];

export default function Nav() {
  const pathname = usePathname();
  return (
    <nav className="border-b border-slate-800/80 bg-slate-950/50 backdrop-blur sticky top-0 z-50">
      <div className="container-page h-14 flex items-center justify-between">
        <Link href="/" className="font-semibold">Agentic Trader</Link>
        <div className="flex gap-2">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={clsx(
                'px-3 py-1.5 rounded-md text-sm text-slate-300 hover:text-white',
                pathname === href && 'bg-slate-800 text-white'
              )}
            >
              {label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
