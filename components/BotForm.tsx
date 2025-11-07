"use client";
import { useState } from 'react';
import { useBotsStore, BotParams } from '@/store/bots';

export default function BotForm() {
  const addBot = useBotsStore((s) => s.addBot);
  const [name, setName] = useState('My Bot');
  const [symbol, setSymbol] = useState('BTCUSD');
  const [strategy, setStrategy] = useState<'ema' | 'rsi'>('ema');
  const [emaFast, setEmaFast] = useState(10);
  const [emaSlow, setEmaSlow] = useState(30);
  const [rsiPeriod, setRsiPeriod] = useState(14);
  const [rsiOB, setRsiOB] = useState(70);
  const [rsiOS, setRsiOS] = useState(30);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params: BotParams =
      strategy === 'ema'
        ? { type: 'ema', fast: emaFast, slow: emaSlow }
        : { type: 'rsi', period: rsiPeriod, overbought: rsiOB, oversold: rsiOS };
    addBot({ name, symbol, strategy, params });
    setName('My Bot');
  };

  return (
    <form onSubmit={onSubmit} className="card p-4 grid gap-3">
      <div className="grid md:grid-cols-3 gap-3">
        <input className="bg-slate-800 rounded px-3 py-2" value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" />
        <input className="bg-slate-800 rounded px-3 py-2" value={symbol} onChange={(e) => setSymbol(e.target.value)} placeholder="Symbol e.g. BTCUSD" />
        <select className="bg-slate-800 rounded px-3 py-2" value={strategy} onChange={(e) => setStrategy(e.target.value as any)}>
          <option value="ema">EMA Crossover</option>
          <option value="rsi">RSI Mean Reversion</option>
        </select>
      </div>

      {strategy === 'ema' ? (
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm text-slate-400 flex items-center gap-2">
            Fast
            <input type="number" min={2} className="bg-slate-800 rounded px-3 py-2 w-full" value={emaFast} onChange={(e) => setEmaFast(parseInt(e.target.value || '0'))} />
          </label>
          <label className="text-sm text-slate-400 flex items-center gap-2">
            Slow
            <input type="number" min={3} className="bg-slate-800 rounded px-3 py-2 w-full" value={emaSlow} onChange={(e) => setEmaSlow(parseInt(e.target.value || '0'))} />
          </label>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3">
          <label className="text-sm text-slate-400 flex items-center gap-2">
            Period
            <input type="number" min={2} className="bg-slate-800 rounded px-3 py-2 w-full" value={rsiPeriod} onChange={(e) => setRsiPeriod(parseInt(e.target.value || '0'))} />
          </label>
          <label className="text-sm text-slate-400 flex items-center gap-2">
            Overbought
            <input type="number" min={1} max={100} className="bg-slate-800 rounded px-3 py-2 w-full" value={rsiOB} onChange={(e) => setRsiOB(parseInt(e.target.value || '0'))} />
          </label>
          <label className="text-sm text-slate-400 flex items-center gap-2">
            Oversold
            <input type="number" min={1} max={100} className="bg-slate-800 rounded px-3 py-2 w-full" value={rsiOS} onChange={(e) => setRsiOS(parseInt(e.target.value || '0'))} />
          </label>
        </div>
      )}

      <div className="flex justify-end">
        <button type="submit" className="bg-brand-500 hover:brightness-110 rounded px-4 py-2 text-sm font-medium">Add Bot</button>
      </div>
    </form>
  );
}
