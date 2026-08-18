"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function ProgressChart({ data }: { data: { subject: string; percent: number }[] }) {
  if (data.length === 0) {
    return <p className="text-sm text-slate-500">No progress data yet.</p>;
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="subject" />
          <YAxis domain={[0, 100]} />
          <Tooltip />
          <Bar dataKey="percent" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
