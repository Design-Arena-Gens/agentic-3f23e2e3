"use client";
import KPICard from '@/components/KPICard';
import PriceChart from '@/components/charts/PriceChart';
import EquityChart from '@/components/charts/EquityChart';
import Link from 'next/link';
import { useBotsStore } from '@/store/bots';

export default function HomePage() {
  const bots = useBotsStore((s) => Object.values(s.bots));
  const first = bots[0];
  const priceData = first?.runtime.history.map((h) => ({ t: h.t, price: h.price })) ?? [];
  const equityData = first?.runtime.history.map((h) => ({ t: h.t, equity: h.equity })) ?? [];
  const kpiEquity = first ? `$${first.runtime.equity.toFixed(2)}` : '?';
  const kpiPnL = first ? `${first.runtime.pnl >= 0 ? '+' : ''}${first.runtime.pnl.toFixed(2)}` : '?';
  const kpiTrades = first ? String(first.runtime.trades) : '?';

  return (
    <main className="container-page py-10 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Trading Bot Dashboard</h1>
          <p className="text-slate-400">Overview of performance and markets.</p>
        </div>
        <Link href="/bots" className="bg-brand-500 hover:brightness-110 rounded px-4 py-2 text-sm font-medium">Manage Bots</Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <KPICard label="Equity" value={kpiEquity} accent="blue" />
        <KPICard label="PnL" value={kpiPnL} accent={first && first.runtime.pnl >= 0 ? 'green' : 'red'} />
        <KPICard label="Trades" value={kpiTrades} />
      </div>

      {first ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <PriceChart data={priceData} />
          <EquityChart data={equityData} />
        </div>
      ) : (
        <div className="card p-6 text-slate-300">
          No bots yet. Create one on the <Link href="/bots" className="text-sky-400 underline">Bots</Link> page to see live charts.
        </div>
      )}
    </main>
  );
}
