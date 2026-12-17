import { useEffect, useState } from 'react'
import Layout, { Card, Spinner } from '../components/Layout'
import ReviewForm from '../components/ReviewForm'
import ScoreChart from '../components/ScoreChart'
import Timeline from '../components/Timeline'
import { useAuth } from '../lib/auth'
import { avg, fmt1, initials, monthLabel, toMonthValue } from '../lib/format'
import { supabase } from '../lib/supabase'
import DownloadMenu from '../components/DownloadMenu'
import EmployeeSummary from '../components/EmployeeSummary'

export default function ManagerDashboard() {
  const { user } = useAuth()
  const [employees, setEmployees] = useState([])
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState('review') // 'review' or 'history'

  const thisMonth = toMonthValue()

  // Load all employees and all reviews (only 20 people, so this is small)
  async function loadData() {
    const usersResult = await supabase
      .from('users')
      .select('id, username, name, role, title')
      .eq('role', 'employee')
      .order('name')

    const reviewsResult = await supabase.from('reviews').select('*').order('month', { ascending: false })

    if (usersResult.error) {
      setError(usersResult.error.message)
    } else if (reviewsResult.error) {
      setError(reviewsResult.error.message)
    } else {
      setEmployees(usersResult.data)
      setReviews(reviewsResult.data)
      // Select the first employee by default
      if (usersResult.data.length > 0) {
        setSelectedId((current) => current || usersResult.data[0].id)
      }
    }
    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [])

  // All reviews of one employee, newest first
  function getReviewsFor(employeeId) {
    return reviews.filter((r) => r.employee_id === employeeId)
  }

  function isReviewedThisMonth(employeeId) {
    return getReviewsFor(employeeId).some((r) => r.month === thisMonth)
  }

  // Change in average score between the last two reviews (0 if less than 2 reviews)
  function getChange(employeeId) {
    const list = getReviewsFor(employeeId)
    if (list.length < 2) return 0
    return avg(list[0]) - avg(list[1])
  }

  // --- Numbers for the top of the page ---
  let reviewedCount = 0
  let totalLatest = 0
  let countLatest = 0
  let droppedCount = 0

  for (const emp of employees) {
    const list = getReviewsFor(emp.id)
    if (isReviewedThisMonth(emp.id)) reviewedCount++
    if (list.length > 0) {
      totalLatest += avg(list[0])
      countLatest++
    }
    if (getChange(emp.id) <= -0.5) droppedCount++
  }
  const teamAverage = countLatest > 0 ? totalLatest / countLatest : 0

  // Filter employees by the search box
  const filteredEmployees = employees.filter((emp) => {
    const text = (emp.name + ' ' + emp.title).toLowerCase()
    return text.includes(search.toLowerCase())
  })

  const selectedEmployee = employees.find((emp) => emp.id === selectedId)
  const selectedReviews = selectedEmployee ? getReviewsFor(selectedEmployee.id) : []

  return (
    <Layout>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Team check-ins</h1>
          <p className="text-sm text-slate-500">{monthLabel(thisMonth)} review cycle</p>
        </div>
        <div className="flex gap-3">
          <Stat label="Reviewed this month" value={reviewedCount + '/' + employees.length} />
          <Stat label="Team avg (latest)" value={teamAverage > 0 ? fmt1(teamAverage) : '-'} />
          <Stat label="Dropped ≥0.5" value={String(droppedCount)} red={droppedCount > 0} />
        </div>
      </div>

      {error && <p className="mb-4 text-sm text-rose-600">Could not load data: {error}</p>}

      {loading ? (
        <div className="flex items-center gap-2 text-slate-500">
          <Spinner /> Loading team...
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
          {/* Left side: employee list */}
          <Card className="h-fit overflow-hidden">
            <div className="border-b border-slate-100 p-3">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search team..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm outline-none focus:border-indigo-400"
              />
            </div>
            <ul className="max-h-[70vh] divide-y divide-slate-100 overflow-y-auto">
              {filteredEmployees.map((emp) => {
                const latest = getReviewsFor(emp.id)[0]
                const change = getChange(emp.id)
                const done = isReviewedThisMonth(emp.id)
                return (
                  <li key={emp.id}>
                    <button
                      onClick={() => {
                        setSelectedId(emp.id)
                        setTab('review')
                      }}
                      className={
                        'flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-slate-50 ' +
                        (selectedId === emp.id ? 'bg-indigo-50/70' : '')
                      }
                    >
                      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-200 text-xs font-semibold text-slate-700">
                        {initials(emp.name)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium text-slate-900">{emp.name}</div>
                        <div className="truncate text-xs text-slate-500">{emp.title}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-semibold text-slate-800">
                          {latest ? fmt1(avg(latest)) : '-'}
                          {change > 0 && <span className="ml-1 text-xs text-emerald-600">▲</span>}
                          {change < 0 && <span className="ml-1 text-xs text-rose-600">▼</span>}
                        </div>
                        {done ? (
                          <div className="text-[11px] text-emerald-600">✓ done</div>
                        ) : (
                          <div className="text-[11px] text-amber-600">due</div>
                        )}
                      </div>
                    </button>
                  </li>
                )
              })}
            </ul>
          </Card>

          {/* Right side: selected employee */}
          {selectedEmployee && user && (
            <div className="space-y-6">
              <Card className="p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="grid h-11 w-11 place-items-center rounded-full bg-indigo-100 font-semibold text-indigo-700">
                      {initials(selectedEmployee.name)}
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900">{selectedEmployee.name}</div>
                      <div className="text-sm text-slate-500">
                        {selectedEmployee.title} · {selectedReviews.length} reviews
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex rounded-lg bg-slate-100 p-0.5 text-sm">
                      <TabButton label="Review" active={tab === 'review'} onClick={() => setTab('review')} />
                      <TabButton label="History" active={tab === 'history'} onClick={() => setTab('history')} />
                    </div>
                    <DownloadMenu employee={selectedEmployee} reviews={selectedReviews} />
                  </div>
                </div>
                {selectedReviews.length > 1 && (
                  <div className="mt-4">
                    <ScoreChart reviews={selectedReviews} height={180} />
                  </div>
                )}
              </Card>

              {/* key resets the summary when a different employee is picked */}
              <EmployeeSummary key={selectedEmployee.id} employee={selectedEmployee} reviewCount={selectedReviews.length} />

              {tab === 'review' ? (
                <Card className="p-5">
                  {/* key makes React reset the form when a different employee is picked */}
                  <ReviewForm
                    key={selectedEmployee.id}
                    employee={selectedEmployee}
                    managerId={user.id}
                    reviews={selectedReviews}
                    onSaved={loadData}
                  />
                </Card>
              ) : (
                <Timeline reviews={selectedReviews} />
              )}
            </div>
          )}
        </div>
      )}
    </Layout>
  )
}

function Stat({ label, value, red }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 shadow-sm">
      <div className="text-[11px] text-slate-500">{label}</div>
      <div className={red ? 'text-lg font-semibold text-rose-600' : 'text-lg font-semibold text-slate-900'}>{value}</div>
    </div>
  )
}

function TabButton({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={active ? 'rounded-md bg-white px-3 py-1 font-medium text-slate-900 shadow-sm' : 'rounded-md px-3 py-1 text-slate-600'}
    >
      {label}
    </button>
  )
}
