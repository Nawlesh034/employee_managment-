import { DIMENSIONS } from '../lib/constants'
import { scoreColor } from '../lib/format'

export default function ScoreBars({ review, prev }) {
  return (
    <div className="space-y-1.5">
      {DIMENSIONS.map(({ key, label }) => {
        const v = review[key]
        const d = prev ? v - prev[key] : 0
        return (
          <div key={key} className="flex items-center gap-3 text-sm">
            <span className="w-28 shrink-0 text-slate-600">{label}</span>
            <div className="flex flex-1 gap-0.5">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className={`h-2 flex-1 rounded-sm ${i <= v ? scoreColor(v) : 'bg-slate-100'}`} />
              ))}
            </div>
            <span className="w-6 text-right font-semibold tabular-nums text-slate-900">{v}</span>
            <span className={`w-8 text-xs tabular-nums ${d > 0 ? 'text-emerald-600' : d < 0 ? 'text-rose-600' : 'text-slate-300'}`}>
              {d > 0 ? `▲${d}` : d < 0 ? `▼${-d}` : '–'}
            </span>
          </div>
        )
      })}
    </div>
  )
}
