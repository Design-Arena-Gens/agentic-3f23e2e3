"use client";
import { create } from 'zustand';

export type Strategy = 'ema' | 'rsi';

export type BotParams =
  | { type: 'ema'; fast: number; slow: number }
  | { type: 'rsi'; period: number; overbought: number; oversold: number };

export type BotConfig = {
  id: string;
  name: string;
  symbol: string;
  strategy: Strategy;
  params: BotParams;
  status: 'running' | 'stopped';
  createdAt: number;
};

export type BotRuntime = {
  equity: number;
  pnl: number;
  trades: number;
  lastPrice?: number;
  lastSignal?: 'buy' | 'sell' | 'hold';
  history: { t: number; price: number; equity: number; signal?: string }[];
  // indicators
  emaFast?: number;
  emaSlow?: number;
  rsi?: number;
  avgGain?: number;
  avgLoss?: number;
  position: 'long' | 'flat';
};

export type Bot = BotConfig & { runtime: BotRuntime };

function createInitialRuntime(): BotRuntime {
  return {
    equity: 10000,
    pnl: 0,
    trades: 0,
    history: [],
    position: 'flat',
  };
}

function nextPrice(prev: number): number {
  // random walk with slight drift
  const drift = 0.0005; // ~0.05%
  const vol = 0.01; // 1% stddev
  const rnd = (Math.random() - 0.5) * 2; // -1..1
  const change = drift + vol * rnd;
  return Math.max(0.01, prev * (1 + change));
}

function updateEma(prevEma: number | undefined, price: number, period: number): number {
  const k = 2 / (period + 1);
  if (prevEma === undefined) return price;
  return price * k + prevEma * (1 - k);
}

function updateRsi(
  price: number,
  lastPrice: number | undefined,
  prevAvgGain: number | undefined,
  prevAvgLoss: number | undefined,
  period: number
): { rsi: number; avgGain: number; avgLoss: number } {
  if (lastPrice === undefined) {
    return { rsi: 50, avgGain: 0, avgLoss: 0 };
  }
  const change = price - lastPrice;
  const gain = Math.max(change, 0);
  const loss = Math.max(-change, 0);
  const k = 1 / period; // Wilder's smoothing
  const avgGain = prevAvgGain === undefined ? gain : prevAvgGain * (1 - k) + gain * k;
  const avgLoss = prevAvgLoss === undefined ? loss : prevAvgLoss * (1 - k) + loss * k;
  const rs = avgLoss === 0 ? 100 : avgGain / (avgLoss || 1e-9);
  const rsi = 100 - 100 / (1 + rs);
  return { rsi, avgGain, avgLoss };
}

type StoreState = {
  bots: Record<string, Bot>;
  symbols: Record<string, number>;
  lastTickAt?: number;
  addBot: (input: Omit<BotConfig, 'id' | 'status' | 'createdAt'>) => string;
  startBot: (id: string) => void;
  stopBot: (id: string) => void;
  removeBot: (id: string) => void;
};

export const useBotsStore = create<StoreState>((set, get) => {
  // kick off price ticks when the store is created (client only)
  if (typeof window !== 'undefined') {
    const start = () => {
      if ((window as any).__priceTicker) return;
      (window as any).__priceTicker = setInterval(() => {
        const { symbols, bots } = get();
        const now = Date.now();
        const nextSymbols: Record<string, number> = { ...symbols };
        const observed = new Set<string>();
        Object.values(bots).forEach((bot) => observed.add(bot.symbol));
        // ensure a few defaults
        ['BTCUSD', 'ETHUSD', 'AAPL'].forEach((s) => observed.add(s));
        // evolve prices
        for (const sym of observed) {
          const prev = nextSymbols[sym] ?? (sym.endsWith('USD') ? 50000 : 200);
          nextSymbols[sym] = nextPrice(prev);
        }
        // update bots
        const nextBots: Record<string, Bot> = {};
        for (const [id, bot] of Object.entries(bots)) {
          const price = nextSymbols[bot.symbol];
          let { runtime } = bot;
          let lastSignal: BotRuntime['lastSignal'] = 'hold';
          if (bot.strategy === 'ema' && bot.params.type === 'ema') {
            const emaFast = updateEma(runtime.emaFast, price, bot.params.fast);
            const emaSlow = updateEma(runtime.emaSlow, price, bot.params.slow);
            const prevPosition = runtime.position;
            let position = prevPosition;
            if (emaFast > emaSlow && prevPosition === 'flat') {
              position = 'long';
              lastSignal = 'buy';
              runtime.trades += 1;
            } else if (emaFast < emaSlow && prevPosition === 'long') {
              position = 'flat';
              lastSignal = 'sell';
              runtime.trades += 1;
            }
            const lastPrice = runtime.lastPrice ?? price;
            const pnl = position === 'long' ? runtime.pnl + (price - lastPrice) : runtime.pnl;
            const equity = 10000 + pnl;
            runtime = {
              ...runtime,
              emaFast,
              emaSlow,
              lastPrice: price,
              lastSignal,
              pnl,
              equity,
              position,
              history: [...runtime.history, { t: now, price, equity, signal: lastSignal }].slice(-500),
            };
          } else if (bot.strategy === 'rsi' && bot.params.type === 'rsi') {
            const { rsi, avgGain, avgLoss } = updateRsi(
              price,
              runtime.lastPrice,
              runtime.avgGain,
              runtime.avgLoss,
              bot.params.period
            );
            const prevPosition = runtime.position;
            let position = prevPosition;
            if (rsi < bot.params.oversold && prevPosition === 'flat') {
              position = 'long';
              lastSignal = 'buy';
              runtime.trades += 1;
            } else if (rsi > bot.params.overbought && prevPosition === 'long') {
              position = 'flat';
              lastSignal = 'sell';
              runtime.trades += 1;
            }
            const lastPrice = runtime.lastPrice ?? price;
            const pnl = position === 'long' ? runtime.pnl + (price - lastPrice) : runtime.pnl;
            const equity = 10000 + pnl;
            runtime = {
              ...runtime,
              rsi,
              avgGain,
              avgLoss,
              lastPrice: price,
              lastSignal,
              pnl,
              equity,
              position,
              history: [...runtime.history, { t: now, price, equity, signal: lastSignal }].slice(-500),
            };
          }
          nextBots[id] = { ...bot, runtime };
        }
        set({ symbols: nextSymbols, bots: { ...get().bots, ...nextBots }, lastTickAt: now });
      }, 1000);
    };
    start();
  }

  return {
    bots: {},
    symbols: {},
    addBot: (input) => {
      const id = typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? (crypto as Crypto).randomUUID()
        : Math.random().toString(36).slice(2);
      const config: BotConfig = {
        id,
        name: input.name,
        symbol: input.symbol,
        strategy: input.strategy,
        params: input.params,
        status: 'stopped',
        createdAt: Date.now(),
      };
      set((s) => ({ bots: { ...s.bots, [id]: { ...config, runtime: createInitialRuntime() } } }));
      return id;
    },
    startBot: (id) => set((s) => ({ bots: { ...s.bots, [id]: { ...s.bots[id], status: 'running' } } })),
    stopBot: (id) => set((s) => ({ bots: { ...s.bots, [id]: { ...s.bots[id], status: 'stopped' } } })),
    removeBot: (id) => set((s) => {
      const { [id]: _, ...rest } = s.bots;
      return { bots: rest } as any;
    }),
  };
});
