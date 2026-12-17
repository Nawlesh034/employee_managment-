import { useEffect, useState } from 'react'
import { getInsights } from '../lib/ai'
import { Card, Spinner } from './Layout'

// Badge style for each trend
function getTrendBadge(trend) {
  if (trend === 'improving') return { text: '↗ Improving', style: 'bg-emerald-50 text-emerald-700 ring-emerald-200' }
  if (trend === 'declining') return { text: '↘ Declining', style: 'bg-rose-50 text-rose-700 ring-rose-200' }
  if (trend === 'mixed') return { text: '↕ Mixed', style: 'bg-amber-50 text-amber-800 ring-amber-200' }
  return { text: '→ Stable', style: 'bg-sky-50 text-sky-700 ring-sky-200' }
}

export default function InsightsCard({ employeeId, reviewCount }) {
  const [insights, setInsights] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  async function loadInsights(force) {
    setLoading(true)
    setError('')
    try {
      const result = await getInsights(employeeId, force)
      setInsights(result)
    } catch (err) {
      setError(err.message)
    }
    setLoading(false)
  }

  useEffect(() => {
    loadInsights(false)
  }, [employeeId, reviewCount])

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-white px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-indigo-600 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white">AI</span>
          <h2 className="text-sm font-semibold text-slate-900">Your growth insights</h2>
        </div>
        <button
          onClick={() => loadInsights(true)}
          disabled={loading}
          className="text-xs text-slate-500 hover:text-slate-800 disabled:opacity-50"
        >
          Regenerate
        </button>
      </div>

      <div className="p-5">{renderContent()}</div>
    </Card>
  )

  function renderContent() {
    if (loading) {
      return (
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Spinner /> Reading your review history...
        </div>
      )
    }

    if (error) {
      return (
        <p className="text-sm text-slate-500">
          Insights are unavailable right now ({error}). Your reviews below are not affected.
        </p>
      )
    }

    if (!insights || insights.empty) {
      return <p className="text-sm text-slate-500">Insights will appear after your first review.</p>
    }

    const badge = getTrendBadge(insights.trend)

    return (
      <div className="space-y-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className={'rounded-full px-2 py-0.5 text-xs font-medium ring-1 ' + badge.style}>{badge.text}</span>
            <h3 className="font-semibold text-slate-900">{insights.headline}</h3>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">{insights.summary}</p>
        </div>

        <div className="rounded-lg bg-emerald-50/60 p-3 text-sm">
          <span className="font-semibold text-emerald-800">Strength: {insights.strength.dimension}</span>
          <p className="mt-0.5 text-emerald-900/80">{insights.strength.evidence}</p>
        </div>

        <div>
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Focus for next month</p>
          <ol className="mt-2 space-y-2">
            {insights.focus_areas.map((area, index) => (
              <li key={index} className="rounded-lg border border-slate-200 p-3 text-sm">
                <div className="font-medium text-slate-900">
                  {index + 1}. {area.title}
                </div>
                <p className="mt-1 text-slate-600">{area.why}</p>
                {area.evidence_quote && (
                  <p className="mt-1.5 text-xs text-slate-500 italic">
                    “{area.evidence_quote}” - {area.evidence_month}
                  </p>
                )}
                <p className="mt-1.5 text-slate-700">
                  <span className="font-medium">Try: </span>
                  {area.next_step}
                </p>
              </li>
            ))}
          </ol>
        </div>

        {insights.generated_at && (
          <p className="text-xs text-slate-400">
            Generated on {new Date(insights.generated_at).toLocaleDateString()} from your manager's reviews
            {insights.cached ? ' (saved until your next review)' : ''}. AI can make mistakes, so your manager's comments
            are the source of truth.
          </p>
        )}
      </div>
    )
  }
}
