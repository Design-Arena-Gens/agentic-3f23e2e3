"use client";
import { useBotsStore, Bot } from '@/store/bots';

export default function BotCard({ bot }: { bot: Bot }) {
  const startBot = useBotsStore((s) => s.startBot);
  const stopBot = useBotsStore((s) => s.stopBot);
  const removeBot = useBotsStore((s) => s.removeBot);

  const running = bot.status === 'running';
  return (
    <div className="card p-5 space-y-3">
      <div className="flex items-start justify-between">
        <div>
          <div className="font-medium">{bot.name}</div>
          <div className="text-xs text-slate-400">{bot.symbol} ? {bot.strategy.toUpperCase()}</div>
        </div>
        <div className="text-xs rounded-full px-2 py-1 border border-slate-700 bg-slate-800">
          {running ? 'Running' : 'Stopped'}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 text-sm">
        <div>
          <div className="text-slate-400">Equity</div>
          <div className="font-semibold">${bot.runtime.equity.toFixed(2)}</div>
        </div>
        <div>
          <div className="text-slate-400">PnL</div>
          <div className={bot.runtime.pnl >= 0 ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-semibold'}>
            {bot.runtime.pnl.toFixed(2)}
          </div>
        </div>
        <div>
          <div className="text-slate-400">Trades</div>
          <div className="font-semibold">{bot.runtime.trades}</div>
        </div>
      </div>

      <div className="flex gap-2">
        {!running ? (
          <button onClick={() => startBot(bot.id)} className="bg-emerald-600 hover:brightness-110 rounded px-3 py-1.5 text-sm">Start</button>
        ) : (
          <button onClick={() => stopBot(bot.id)} className="bg-amber-600 hover:brightness-110 rounded px-3 py-1.5 text-sm">Stop</button>
        )}
        <button onClick={() => removeBot(bot.id)} className="bg-rose-700 hover:brightness-110 rounded px-3 py-1.5 text-sm">Remove</button>
      </div>
    </div>
  );
}
