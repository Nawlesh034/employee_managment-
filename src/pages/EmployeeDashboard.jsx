import { useEffect, useState } from 'react'
import Layout, { Card, Spinner } from '../components/Layout'
import InsightsCard from '../components/InsightsCard'
import ScoreChart from '../components/ScoreChart'
import Timeline from '../components/Timeline'
import { useAuth } from '../lib/auth'
import { avg, fmt1, monthLabel } from '../lib/format'
import { supabase } from '../lib/supabase'
import DownloadMenu from '../components/DownloadMenu'

export default function EmployeeDashboard() {
  const { user } = useAuth()
  const [reviews, setReviews] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) return
    supabase
      .from('reviews')
      .select('*')
      .eq('employee_id', user.id)
      .order('month', { ascending: false })
      .then(({ data, error }) => {
        if (error) setError(error.message)
        else setReviews(data)
      })
  }, [user])

  if (!user) return null
  const latest = reviews?.[0]
  const prev = reviews?.[1]
  const delta = latest && prev ? avg(latest) - avg(prev) : null

  return (
    <Layout>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Hi {user.name.split(' ')[0]} 👋</h1>
          <p className="text-sm text-slate-500">{user.title} · Your monthly check-ins and feedback</p>
        </div>
        {reviews && reviews.length > 0 && (
          <DownloadMenu employee={user} reviews={reviews} label="Download my report" primary={true} />
        )}
      </div>
      {error && <p className="text-sm text-rose-600">Could not load reviews: {error}</p>}
      {!reviews && !error && (
        <div className="flex items-center gap-2 text-slate-500">
          <Spinner /> Loading…
        </div>
      )}
      {reviews && (
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="space-y-6 lg:col-span-2">
            <div className="grid grid-cols-3 gap-3">
              <Stat label="Latest overall" value={latest ? fmt1(avg(latest)) : '–'} sub={latest ? monthLabel(latest.month, true) : ''} />
              <Stat
                label="vs last month"
                value={delta === null ? '–' : `${delta > 0 ? '+' : ''}${fmt1(delta)}`}
                tone={delta === null ? '' : delta > 0 ? 'text-emerald-600' : delta < 0 ? 'text-rose-600' : ''}
              />
              <Stat label="Reviews" value={String(reviews.length)} />
            </div>
            {reviews.length > 0 && <InsightsCard employeeId={user.id} reviewCount={reviews.length} />}
            <Card className="p-5">
              <h2 className="mb-3 text-sm font-semibold text-slate-900">Score trend</h2>
              <ScoreChart reviews={reviews} />
            </Card>
          </div>
          <div className="lg:col-span-3">
            <h2 className="mb-4 text-sm font-semibold text-slate-900">Review timeline</h2>
            <Timeline reviews={reviews} />
          </div>
        </div>
      )}
    </Layout>
  )
}

function Stat({ label, value, sub, tone = '' }) {
  return (
    <Card className="p-4">
      <div className="text-xs text-slate-500">{label}</div>
      <div className={`mt-1 text-2xl font-semibold tabular-nums text-slate-900 ${tone}`}>{value}</div>
      {sub && <div className="text-xs text-slate-400">{sub}</div>}
    </Card>
  )
}
