import { useState } from 'react'
import { downloadReport } from '../lib/report'

const FORMATS = [
  { value: 'pdf', label: 'PDF', note: 'Printable report' },
  { value: 'excel', label: 'Excel', note: '.xlsx with Summary and Reviews sheets' },
  { value: 'csv', label: 'CSV', note: 'Plain table for any spreadsheet app' },
]

// A "Download report" button that opens a small menu with PDF / Excel / CSV
export default function DownloadMenu({ employee, reviews, label = 'Download report', primary = false }) {
  const [open, setOpen] = useState(false)
  const noReviews = reviews.length === 0

  function handleDownload(format) {
    downloadReport(employee, reviews, format)
    setOpen(false)
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        disabled={noReviews}
        title={noReviews ? 'No reviews to download yet' : ''}
        className={
          primary
            ? 'rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50'
            : 'rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50'
        }
      >
        {label} ▾
      </button>

      {open && (
        <>
          {/* Clicking anywhere outside the menu closes it */}
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />

          <div className="absolute right-0 z-20 mt-1 w-64 rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
            {FORMATS.map((format) => (
              <button
                key={format.value}
                onClick={() => handleDownload(format.value)}
                className="block w-full px-4 py-2 text-left hover:bg-slate-50"
              >
                <div className="text-sm font-medium text-slate-900">{format.label}</div>
                <div className="text-xs text-slate-500">{format.note}</div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
