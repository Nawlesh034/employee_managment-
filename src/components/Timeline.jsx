import { avg, fmt1, monthLabel } from '../lib/format'
import ScoreBars from './ScoreBars'

export default function Timeline({ reviews }) {
  const sorted = [...reviews].sort((a, b) => b.month.localeCompare(a.month))
  if (!sorted.length) return <p className="text-sm text-slate-500">No reviews yet.</p>
  return (
    <ol className="relative ml-3 border-l-2 border-slate-200">
      {sorted.map((r, i) => {
        const prev = sorted[i + 1]
        const a = avg(r)
        const d = prev ? a - avg(prev) : 0
        return (
          <li key={r.id} className="relative mb-6 pl-6 last:mb-0">
            <span className="absolute top-1.5 -left-[9px] h-4 w-4 rounded-full border-2 border-white bg-indigo-500 ring-2 ring-indigo-100" />
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold text-slate-900">{monthLabel(r.month)}</h3>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-slate-500">Overall</span>
                  <span className="font-semibold tabular-nums text-slate-900">{fmt1(a)}</span>
                  {prev && Math.abs(d) >= 0.05 && (
                    <span className={`rounded-full px-1.5 py-0.5 text-xs tabular-nums ${d > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                      {d > 0 ? '+' : ''}
                      {fmt1(d)}
                    </span>
                  )}
                </div>
              </div>
              <div className="mt-3">
                <ScoreBars review={r} prev={prev} />
              </div>
              <blockquote className="mt-3 border-l-2 border-indigo-200 bg-slate-50 px-3 py-2 text-sm whitespace-pre-wrap text-slate-700">
                {r.comment}
              </blockquote>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
