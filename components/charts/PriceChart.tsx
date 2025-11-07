"use client";
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export default function PriceChart({ data }: { data: { t: number; price: number }[] }) {
  const fmt = (t: number) => new Date(t).toLocaleTimeString(undefined, { hour12: false, minute: '2-digit', second: '2-digit' });
  return (
    <div className="card p-4">
      <div className="text-sm text-slate-400 mb-2">Price</div>
      <div className="w-full h-64">
        <ResponsiveContainer>
          <LineChart data={data} margin={{ left: 10, right: 10, top: 10, bottom: 10 }}>
            <CartesianGrid stroke="#1f2937" strokeDasharray="3 3" />
            <XAxis dataKey="t" tickFormatter={fmt} stroke="#64748b" />
            <YAxis domain={['auto', 'auto']} stroke="#64748b" />
            <Tooltip labelFormatter={(l) => fmt(Number(l))} />
            <Line type="monotone" dataKey="price" stroke="#38bdf8" dot={false} strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
