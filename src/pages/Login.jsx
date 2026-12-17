import { useState } from 'react'
import { useAuth } from '../lib/auth'
import { Logo, Spinner } from '../components/Layout'

const DEMO = [
  { label: 'Manager', u: 'manager', p: 'manager123', note: 'Neha Kapoor — scores the team' },
  { label: 'Employee', u: 'aarav', p: 'pass123', note: 'Aarav — improving trend' },
  { label: 'Employee', u: 'priya', p: 'pass123', note: 'Priya — declining trend' },
]

export default function Login() {
  const { login } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e, u = username, p = password) => {
    e?.preventDefault()
    setBusy(true)
    setError('')
    try {
      await login(u, p)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-br from-indigo-50 via-white to-slate-100 px-4">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>
        <form onSubmit={submit} className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-xl font-semibold text-slate-900">Sign in</h1>
          <p className="mt-1 text-sm text-slate-500">Monthly performance check-ins for Crystal Group.</p>
          <label className="mt-6 block text-sm font-medium text-slate-700">
            Username
            <input
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </label>
          <label className="mt-4 block text-sm font-medium text-slate-700">
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </label>
          {error && <p className="mt-3 text-sm text-rose-600">{error}</p>}
          <button
            disabled={busy || !username || !password}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 py-2.5 font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {busy && <Spinner />} Sign in
          </button>
        </form>

        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white/60 p-4">
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Demo accounts</p>
          <div className="mt-2 space-y-1">
            {DEMO.map((d) => (
              <button
                key={d.u}
                type="button"
                onClick={() => {
                  setUsername(d.u)
                  setPassword(d.p)
                  submit(undefined, d.u, d.p)
                }}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-100"
              >
                <span>
                  <span className="font-medium text-slate-800">{d.label}</span>
                  <span className="ml-2 text-slate-500">{d.note}</span>
                </span>
                <code className="text-xs text-slate-400">
                  {d.u} / {d.p}
                </code>
              </button>
            ))}
          </div>
          <p className="mt-2 px-3 text-xs text-slate-400">All 20 employees log in with their first name and pass123.</p>
        </div>
      </div>
    </div>
  )
}
