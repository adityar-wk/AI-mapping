import { useState } from 'react'
import { Search, ChevronLeft, ChevronRight } from 'lucide-react'
import { Topbar } from '../../App'
import { USERS, SUPERVISORS, fmtDate } from '../../data'
import { Tag, FilterButton, STATUS } from '../../components/ui'
import { useCatalog } from '../../store/catalog'

const PAGE = 10

const DEPT = 'Office of Sponsored Programs'

export default function DeptDashboard() {
  const { processes } = useCatalog()
  const procs = processes.filter((p) => p.dept === DEPT)
  const by = (s) => procs.filter((p) => p.status === s).length
  const total = procs.length
  const split = [['approved', by('approved'), 'var(--approved)', 'Approved'], ['review', by('review'), 'var(--navy)', 'Under review'], ['returned', by('returned'), 'var(--returned)', 'Returned'], ['draft', by('draft'), 'var(--ink-4)', 'Draft']].filter((x) => x[1] > 0)
  const st = (list, s) => list.filter((x) => x.status === s).length
  const breakdown = (list) => [['active', st(list, 'Active')], ['invited', st(list, 'Invited')], ['deactivated', st(list, 'Deactivated')]].filter(([, n]) => n).map(([k, n]) => `${n} ${k}`).join(' · ')

  return (
    <>
      <Topbar title="Department summary" />
      <div className="page">
        <div className="page-head">
          <div><p className="lede">People, reporting lines and processes in {DEPT}</p></div>
        </div>

        <div className="ledger" style={{ '--cols': 3 }}>
          <div><span className="eyebrow">Users</span><span className="big">{USERS.length}</span><span className="sub">{breakdown(USERS)}</span></div>
          <div><span className="eyebrow">Supervisors</span><span className="big">{SUPERVISORS.length}</span><span className="sub">{breakdown(SUPERVISORS)}</span></div>
          <div>
            <span className="eyebrow">Processes</span><span className="big">{total}</span>
            <div className="stackbar" style={{ marginTop: 6 }}>{split.map(([k, n, c]) => <i key={k} style={{ width: `${(n / total) * 100}%`, background: c }} title={`${n} ${k}`} />)}</div>
            <span className="sub row wrap" style={{ gap: 10, marginTop: 2 }}>{split.map(([k, n, c, l]) => <span key={k} className="row" style={{ gap: 4 }}><i style={{ width: 6, height: 6, borderRadius: 2, background: c }} />{n} {l.toLowerCase()}</span>)}</span>
          </div>
        </div>

        <ProcessTable procs={procs} />
      </div>
    </>
  )
}

// Every process in the department, newest first. View only: Department Admins manage people, not processes.
function ProcessTable({ procs }) {
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('any')
  const [page, setPage] = useState(0)
  const rows = procs
    .filter((p) => (status === 'any' || p.status === status) && (!q || `${p.name} ${p.creator}`.toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => new Date(b.updated) - new Date(a.updated))
  const pages = Math.max(1, Math.ceil(rows.length / PAGE))
  const at = Math.min(page, pages - 1)
  const shown = rows.slice(at * PAGE, at * PAGE + PAGE)
  const reset = (fn) => (v) => { fn(v); setPage(0) }
  return (
    <section className="stack gap3" aria-label="Processes">
      <div className="stack" style={{ gap: 2 }}><h2 style={{ fontSize: 17 }}>Processes</h2><span className="hint">Every process created in the department, in any state.</span></div>
      <div className="row wrap gap2">
        <div className="search" style={{ width: 300 }}><Search /><input className="input" placeholder="Search by title or creator" value={q} onChange={(e) => reset(setQ)(e.target.value)} aria-label="Search processes" /></div>
        <FilterButton groups={[{ key: 'status', label: 'Status', options: [['any', 'Any status'], ...Object.entries(STATUS).map(([k, v]) => [k, v.label])] }]}
          values={{ status }} onChange={(_, v) => reset(setStatus)(v)} onClear={() => reset(setStatus)('any')} />
        <span className="hint num" style={{ marginLeft: 'auto' }}>{rows.length} of {procs.length} processes</span>
      </div>
      <div className="card">
        <table className="table">
          <thead><tr><th>Created by</th><th>Process title</th><th>Status</th><th>Updated</th></tr></thead>
          <tbody>
            {shown.length === 0 && <tr><td colSpan={4} className="muted" style={{ textAlign: 'center', padding: 32 }}>{procs.length ? 'No processes match your search or filter.' : 'No processes have been created in this department yet.'}</td></tr>}
            {shown.map((p) => (
              <tr key={p.id}>
                <td>{p.creator}</td>
                <td><div className="stack" style={{ gap: 2 }}><span className="t-title">{p.name}</span><span className="hint">{p.category}{p.subcategory && ` › ${p.subcategory}`}</span></div></td>
                <td><Tag status={p.status} /></td>
                <td className="ink2 num">{fmtDate(p.updated)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length > PAGE && (
          <div className="row spread" style={{ padding: '10px 16px', borderTop: '1px solid var(--rule)' }}>
            <span className="hint num">{at * PAGE + 1}–{Math.min(rows.length, (at + 1) * PAGE)} of {rows.length}</span>
            <span className="row gap1">
              <button className="btn sm icon" disabled={at === 0} onClick={() => setPage(at - 1)} aria-label="Previous page"><ChevronLeft /></button>
              <button className="btn sm icon" disabled={at >= pages - 1} onClick={() => setPage(at + 1)} aria-label="Next page"><ChevronRight /></button>
            </span>
          </div>
        )}
      </div>
    </section>
  )
}
