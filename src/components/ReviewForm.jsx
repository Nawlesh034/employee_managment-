import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { coachReview } from '../lib/ai'
import { monthLabel, toMonthValue } from '../lib/format'
import CoachPanel from './CoachPanel'
import { Spinner } from './Layout'

// Text shown under each score
const SCORE_LABELS = ['', 'Poor', 'Below expectations', 'Meets expectations', 'Exceeds expectations', 'Outstanding']

// Get the last 6 months as "YYYY-MM-01" (current month first)
function getRecentMonths() {
  const months = []
  const today = new Date()
  for (let i = 0; i < 6; i++) {
    const date = new Date(today.getFullYear(), today.getMonth() - i, 1)
    months.push(toMonthValue(date))
  }
  return months
}

export default function ReviewForm({ employee, managerId, reviews, onSaved }) {
  const months = getRecentMonths()

  // Find the review for a month (if the manager already wrote one)
  function findReview(month) {
    return reviews.find((r) => r.month === month)
  }

  const firstReview = findReview(months[0])

  const [month, setMonth] = useState(months[0])
  const [quality, setQuality] = useState(firstReview ? firstReview.output_quality : 0)
  const [attendance, setAttendance] = useState(firstReview ? firstReview.attendance : 0)
  const [teamwork, setTeamwork] = useState(firstReview ? firstReview.teamwork : 0)
  const [comment, setComment] = useState(firstReview ? firstReview.comment : '')
  const [aiAssisted, setAiAssisted] = useState(firstReview ? firstReview.ai_assisted : false)

  const [coachResult, setCoachResult] = useState(null)
  const [coachChanged, setCoachChanged] = useState(false) // true if user edited after AI check
  const [coaching, setCoaching] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const existingReview = findReview(month)
  const isComplete = quality > 0 && attendance > 0 && teamwork > 0 && comment.trim() !== ''

  // When the manager picks a different month, load that month's review (or clear the form)
  function handleMonthChange(newMonth) {
    const review = findReview(newMonth)
    setMonth(newMonth)
    setQuality(review ? review.output_quality : 0)
    setAttendance(review ? review.attendance : 0)
    setTeamwork(review ? review.teamwork : 0)
    setComment(review ? review.comment : '')
    setAiAssisted(review ? review.ai_assisted : false)
    setCoachResult(null)
    setError('')
    setSuccessMessage('')
  }

  function handleScoreChange(field, value) {
    if (field === 'quality') setQuality(value)
    if (field === 'attendance') setAttendance(value)
    if (field === 'teamwork') setTeamwork(value)
    setCoachChanged(true)
  }

  function handleCommentChange(value) {
    setComment(value)
    setCoachChanged(true)
  }

  async function handleCoach() {
    setCoaching(true)
    setError('')
    try {
      const scores = { output_quality: quality, attendance: attendance, teamwork: teamwork }
      const result = await coachReview(employee.id, month, scores, comment)
      setCoachResult(result)
      setCoachChanged(false)
    } catch (err) {
      setError('Review coach unavailable: ' + err.message + ' You can still submit.')
    }
    setCoaching(false)
  }

  function handleUseSuggestion(text) {
    setComment(text)
    setAiAssisted(true)
    setCoachChanged(false)
  }

  async function handleSubmit() {
    // Don't allow submitting with AI placeholders like [name the project]
    if (comment.includes('[') && comment.includes(']')) {
      setError('Please replace the [bracketed] placeholders with real details first.')
      return
    }

    setSaving(true)
    setError('')

    // upsert = insert, or update if a review for this employee + month already exists
    const { error } = await supabase.from('reviews').upsert(
      {
        employee_id: employee.id,
        manager_id: managerId,
        month: month,
        output_quality: quality,
        attendance: attendance,
        teamwork: teamwork,
        comment: comment.trim(),
        ai_assisted: aiAssisted,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'employee_id,month' },
    )

    setSaving(false)

    if (error) {
      setError('Could not save: ' + error.message)
      return
    }

    const action = existingReview ? 'Updated' : 'Submitted'
    setSuccessMessage(action + ' ' + monthLabel(month) + ' review for ' + employee.name + '.')
    setCoachResult(null)
    onSaved()
  }

  // The 3 score rows
  const scoreRows = [
    { field: 'quality', label: 'Output Quality', value: quality },
    { field: 'attendance', label: 'Attendance', value: attendance },
    { field: 'teamwork', label: 'Teamwork', value: teamwork },
  ]

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold text-slate-900">{existingReview ? 'Edit review' : 'New review'}</h2>
        <select
          value={month}
          onChange={(e) => handleMonthChange(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
        >
          {months.map((m) => (
            <option key={m} value={m}>
              {monthLabel(m)} {findReview(m) ? '(reviewed)' : ''}
            </option>
          ))}
        </select>
      </div>

      {existingReview && (
        <p className="-mt-3 text-xs text-amber-700">This month already has a review. Submitting will update it.</p>
      )}

      <div className="space-y-4">
        {scoreRows.map((row) => (
          <div key={row.field}>
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium text-slate-700">{row.label}</span>
              <span className="text-xs text-slate-500">{SCORE_LABELS[row.value]}</span>
            </div>
            <div className="mt-1.5 grid grid-cols-5 gap-1.5">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  title={SCORE_LABELS[num]}
                  onClick={() => handleScoreChange(row.field, num)}
                  className={
                    row.value === num
                      ? 'rounded-lg border border-indigo-600 bg-indigo-600 py-2 text-sm font-semibold text-white'
                      : 'rounded-lg border border-slate-200 bg-white py-2 text-sm font-semibold text-slate-600 hover:border-indigo-300 hover:bg-indigo-50'
                  }
                >
                  {num}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <label className="block">
        <span className="text-sm font-medium text-slate-700">Comment</span>
        <textarea
          value={comment}
          onChange={(e) => handleCommentChange(e.target.value)}
          rows={5}
          placeholder="Rough notes are fine, e.g. “missed 2 deadlines, good with juniors, should own the release checklist”. Use the AI coach to turn them into clear feedback."
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />
      </label>

      {coachResult && (
        <CoachPanel
          result={coachResult}
          stale={coachChanged}
          onUse={handleUseSuggestion}
          onDismiss={() => setCoachResult(null)}
        />
      )}

      {error && <p className="text-sm text-rose-600">{error}</p>}
      {successMessage && <p className="text-sm text-emerald-700">✓ {successMessage}</p>}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleCoach}
          disabled={!isComplete || coaching}
          className="flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
        >
          {coaching ? <Spinner /> : <span>✨</span>} Check with AI coach
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!isComplete || saving}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {saving && <Spinner />} {existingReview ? 'Update review' : 'Submit review'}
        </button>
        {!isComplete && <span className="text-xs text-slate-500">Pick all three scores and write a comment.</span>}
      </div>
    </div>
  )
}
