import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const CORES = ['#38bdf8', '#ef4444', '#eab308', '#22c55e', '#a855f7', '#f97316', '#14b8a6'];

export default function MotivosChart({ dados = [] }) {
  const total = dados.reduce((acc, d) => acc + d.quantidade, 0);
  const data = dados.map((d) => ({
    name: d.motivo,
    value: d.quantidade,
    percentual: total > 0 ? ((d.quantidade / total) * 100).toFixed(1) : 0,
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius={100}
          label={({ percentual }) => `${percentual}%`}
        >
          {data.map((_, i) => (
            <Cell key={i} fill={CORES[i % CORES.length]} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value, name) => [`${value} cancelamentos`, name]}
          contentStyle={{ background: '#1e293b', border: '1px solid #334155', color: '#e2e8f0' }}
        />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}
