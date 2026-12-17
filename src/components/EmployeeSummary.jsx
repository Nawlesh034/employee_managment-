import { useState } from 'react'
import { summarizeEmployee } from '../lib/ai'
import { Card, Spinner } from './Layout'

// Badge style for each trend
function getTrendBadge(trend) {
  if (trend === 'improving') return { text: '↗ Improving', style: 'bg-emerald-50 text-emerald-700 ring-emerald-200' }
  if (trend === 'declining') return { text: '↘ Declining', style: 'bg-rose-50 text-rose-700 ring-rose-200' }
  if (trend === 'mixed') return { text: '↕ Mixed', style: 'bg-amber-50 text-amber-800 ring-amber-200' }
  return { text: '→ Stable', style: 'bg-sky-50 text-sky-700 ring-sky-200' }
}

// One list section, like "Strengths"
function SummaryList({ title, items, color }) {
  if (!items || items.length === 0) return null
  return (
    <div>
      <p className={'text-xs font-semibold tracking-wide uppercase ' + color}>{title}</p>
      <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-700">
        {items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    </div>
  )
}

// "Summarize with AI" card for one employee on the manager dashboard
export default function EmployeeSummary({ employee, reviewCount }) {
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSummarize() {
    setLoading(true)
    setError('')
    try {
      const result = await summarizeEmployee(employee.id)
      setSummary(result)
    } catch (err) {
      setError(err.message)
    }
    setLoading(false)
  }

  const firstName = employee.name.split(' ')[0]

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-white px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-indigo-600 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white">AI</span>
          <h2 className="text-sm font-semibold text-slate-900">Performance summary</h2>
        </div>
        <button
          onClick={handleSummarize}
          disabled={loading || reviewCount === 0}
          className="flex items-center gap-2 rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-sm font-medium text-indigo-700 hover:bg-indigo-50 disabled:opacity-50"
        >
          {loading && <Spinner />}
          {summary ? 'Refresh' : 'Summarize with AI'}
        </button>
      </div>

      <div className="p-5">
        {!summary && !loading && !error && (
          <p className="text-sm text-slate-500">
            {reviewCount === 0
              ? firstName + ' has no reviews yet.'
              : 'Get a quick AI summary of ' + firstName + "'s reviews: strengths, concerns and what you could do next."}
          </p>
        )}

        {loading && !summary && (
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Spinner /> Reading {firstName}'s reviews...
          </div>
        )}

        {error && <p className="text-sm text-rose-600">{error}</p>}

        {summary && (
          <div className="space-y-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={'rounded-full px-2 py-0.5 text-xs font-medium ring-1 ' + getTrendBadge(summary.trend).style}>
                  {getTrendBadge(summary.trend).text}
                </span>
                <h3 className="font-semibold text-slate-900">{summary.headline}</h3>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">{summary.summary}</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <SummaryList title="Strengths" items={summary.strengths} color="text-emerald-700" />
              <SummaryList title="Concerns" items={summary.concerns} color="text-rose-700" />
            </div>

            <SummaryList title="Suggested actions" items={summary.suggested_actions} color="text-indigo-700" />

            <p className="text-xs text-slate-400">
              Based only on {firstName}'s saved reviews. AI can make mistakes, so check it against the History tab.
            </p>
          </div>
        )}
      </div>
    </Card>
  )
}
