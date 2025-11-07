export default function KPICard({ label, value, accent }: { label: string; value: string; accent?: 'green' | 'red' | 'blue' }) {
  const color = accent === 'green' ? 'text-emerald-400' : accent === 'red' ? 'text-rose-400' : 'text-sky-400';
  return (
    <div className="card p-5">
      <div className="text-slate-400 text-sm">{label}</div>
      <div className={`text-xl font-semibold ${color}`}>{value}</div>
    </div>
  );
}
