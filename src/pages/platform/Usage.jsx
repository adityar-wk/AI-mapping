import { useState } from 'react'
import { Search } from 'lucide-react'
import { Topbar } from '../../App'
import { INSTITUTES } from '../../data'
import { Tag } from '../../components/ui'

const fmtK = (n) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 100000 ? 0 : 1)}k` : n)
// AI usage is shown in tokens only: no cost or amounts anywhere for the Super Admin (2 Dec 2026).

export default function Usage() {
  // Same periods as the institute page: since onboarding (default), last 90 / 30 days. No storage.
  const [period, setPeriod] = useState('all')
  const tokens = (i) => (period === 'all' ? i.aiTotal ?? Math.round(i.ai * 5.1) : Math.round(i.ai * { '30': 1, '90': 2.6 }[period]))
  const rows = INSTITUTES.map((i) => ({ ...i, aiP: tokens(i), procNew: Math.round(i.processes * (period === 'all' ? 1 : period === '90' ? 0.4 : 0.18)) }))
  const tot = (k) => rows.reduce((a, r) => a + r[k], 0)
  const [q, setQ] = useState('')
  const shown = rows.filter((r) => !q || r.name.toLowerCase().includes(q.toLowerCase()))

  return (
    <>
      <Topbar title="Usage by institute" />
      <div className="page">
        <p className="lede muted">Users, processes and AI usage, kept separate per institute. For monitoring only: no billing or quotas.</p>

        <div className="ledger" style={{ '--cols': 3 }}>
          <div><span className="eyebrow">Users</span><span className="big">{tot('users')}</span><span className="sub">not deactivated</span></div>
          <div><span className="eyebrow">Processes</span><span className="big">{tot('processes')}</span>{period !== 'all' && <span className="sub">{tot('procNew')} created or updated in period</span>}</div>
          <div><span className="eyebrow">AI usage (tokens)</span><span className="big">{fmtK(tot('aiP'))}</span><span className="sub">{period === 'all' ? 'since onboarding' : `last ${period} days`}</span></div>
        </div>

        <div className="row spread wrap gap2">
          <div className="search" style={{ width: 340 }}><Search /><input className="input" placeholder="Search institutes" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search institutes" /></div>
          <div className="seg" aria-label="Reporting period">{[['all', 'Since onboarding'], ['90', 'Last 90 days'], ['30', 'Last 30 days']].map(([k, l]) => <button key={k} className={period === k ? 'on' : ''} onClick={() => setPeriod(k)}>{l}</button>)}</div>
        </div>

        <div className="card">
          <table className="table">
            <thead><tr><th>Institute</th><th className="right">Users</th><th className="right">Processes</th><th className="right">AI usage (tokens)</th><th>Status</th></tr></thead>
            <tbody>
              {shown.length === 0 && <tr><td colSpan={5} className="muted" style={{ textAlign: 'center', padding: 32 }}>No institutes match “{q}”.</td></tr>}
              {shown.map((r) => (
                <tr key={r.id}>
                  <td><span className="t-title">{r.name}</span></td>
                  <td className="right num">{r.users}</td>
                  <td className="right num">{r.processes}{period !== 'all' && <div className="hint">+{r.procNew} in period</div>}</td>
                  <td className="right num">{r.aiP.toLocaleString('en-US')}</td>
                  <td><Tag kind={r.status === 'Active' ? 'approved' : 'draft'}>{r.status}</Tag></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="hint">Usage is added up nightly, so today isn’t included yet. Values shown are illustrative.</p>
      </div>
    </>
  )
}
