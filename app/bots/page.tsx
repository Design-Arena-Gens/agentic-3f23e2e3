"use client";
import BotForm from '@/components/BotForm';
import BotCard from '@/components/BotCard';
import { useBotsStore } from '@/store/bots';

export default function BotsPage() {
  const bots = useBotsStore((s) => Object.values(s.bots));
  return (
    <main className="container-page py-10">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Bots</h1>
          <p className="text-slate-400">Create, start, and monitor your trading bots.</p>
        </div>
      </div>
      <BotForm />
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {bots.length === 0 ? (
          <div className="card p-6 text-slate-400">No bots yet. Add one using the form above.</div>
        ) : (
          bots.map((b) => <BotCard key={b.id} bot={b} />)
        )}
      </div>
    </main>
  );
}
