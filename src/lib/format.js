// Small helper functions used in many places

// "2026-11-01" -> "November 2026" (or "Nov 2026" if short = true)
export function monthLabel(month, short = false) {
  const date = new Date(month + 'T00:00:00')
  return date.toLocaleString('en-US', { month: short ? 'short' : 'long', year: 'numeric' })
}

// Returns the first day of a month as "YYYY-MM-01"
export function toMonthValue(date = new Date()) {
  const year = date.getFullYear()
  let month = String(date.getMonth() + 1)
  if (month.length === 1) {
    month = '0' + month
  }
  return year + '-' + month + '-01'
}

// Average of the 3 scores
export function avg(review) {
  return (review.output_quality + review.attendance + review.teamwork) / 3
}

// Show a number with 1 decimal place
export function fmt1(num) {
  return num.toFixed(1)
}

// "Aarav Sharma" -> "AS"
export function initials(name) {
  const parts = name.split(' ')
  let result = parts[0][0]
  if (parts.length > 1) {
    result += parts[1][0]
  }
  return result.toUpperCase()
}

// Colour for a score bar
export function scoreColor(score) {
  if (score >= 4.5) return 'bg-emerald-500'
  if (score >= 3.5) return 'bg-teal-500'
  if (score >= 2.5) return 'bg-amber-400'
  return 'bg-rose-500'
}
