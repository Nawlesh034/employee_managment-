import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { monthLabel } from '../lib/format'
import { DIMENSIONS } from '../lib/constants'

// First three categorical slots of the validated reference palette (pass all-pairs CVD checks).
const COLORS = { output_quality: '#257de0', attendance: '#f47230', teamwork: '#00b894' }

export default function ScoreChart({ reviews, height = 220 }) {
  const data = [...reviews]
    .sort((a, b) => a.month.localeCompare(b.month))
    .map((r) => ({ ...r, label: monthLabel(r.month, true) }))
  if (data.length < 2) return <p className="py-8 text-center text-sm text-slate-500">The trend chart appears after two reviews.</p>
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
        <CartesianGrid stroke="#eef2f6" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
        <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13 }}
          cursor={{ stroke: '#cbd5e1' }}
        />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: '#475569' }} />
        {DIMENSIONS.map(({ key, label }) => (
          <Line
            key={key}
            type="monotone"
            dataKey={key}
            name={label}
            stroke={COLORS[key]}
            strokeWidth={2}
            dot={{ r: 4, strokeWidth: 2, stroke: '#fff', fill: COLORS[key] }}
            activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff' }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  )
}
