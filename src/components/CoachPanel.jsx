const TYPE_LABEL = {
  vague: 'Vague',
  score_mismatch: 'Score mismatch',
  unexplained_change: 'Unexplained change',
  not_actionable: 'No next step',
  bias: 'Possible bias',
  tone: 'Tone',
}

const SEV = {
  high: 'bg-rose-50 text-rose-700 ring-rose-200',
  medium: 'bg-amber-50 text-amber-800 ring-amber-200',
  low: 'bg-slate-50 text-slate-600 ring-slate-200',
}

export default function CoachPanel({ result, stale, onUse, onDismiss }) {
  const ready = result.verdict === 'ready' && result.issues.length === 0
  return (
    <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-indigo-600 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white">AI</span>
          <h3 className="text-sm font-semibold text-slate-900">
            {ready ? 'Looks good — specific, fair and actionable' : `Review coach found ${result.issues.length} thing${result.issues.length === 1 ? '' : 's'} to fix`}
          </h3>
        </div>
        <button onClick={onDismiss} className="text-xs text-slate-500 hover:text-slate-800">
          Dismiss
        </button>
      </div>
      {stale && (
        <p className="mt-2 rounded-md bg-amber-100 px-2 py-1 text-xs text-amber-900">
          You changed the scores or comment since this check. Run the coach again to re-check.
        </p>
      )}

      {result.issues.length > 0 && (
        <ul className="mt-3 space-y-2">
          {result.issues.map((i, idx) => (
            <li key={idx} className="rounded-lg border border-slate-200 bg-white p-3 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${SEV[i.severity]}`}>
                  {TYPE_LABEL[i.type] ?? i.type}
                </span>
                {i.quote && <span className="text-slate-500 italic">“{i.quote}”</span>}
              </div>
              <p className="mt-1.5 text-slate-700">{i.explanation}</p>
              <p className="mt-1 text-slate-500">
                <span className="font-medium text-slate-700">Fix: </span>
                {i.fix}
              </p>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-3 rounded-lg border border-slate-200 bg-white p-3">
        <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Suggested comment</p>
        <p className="mt-1 text-sm whitespace-pre-wrap text-slate-800">{result.suggested_comment}</p>
        {/\[[^\]]+\]/.test(result.suggested_comment) && (
          <p className="mt-2 text-xs text-slate-500">Fill in the [bracketed] parts with real details before you submit.</p>
        )}
        <button
          onClick={() => onUse(result.suggested_comment)}
          className="mt-3 rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Use this comment
        </button>
        <span className="ml-3 text-xs text-slate-500">You can still edit it before submitting.</span>
      </div>
    </div>
  )
}
