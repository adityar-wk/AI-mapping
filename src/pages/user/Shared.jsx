import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Share2 } from 'lucide-react'
import { Topbar, useRole } from '../../App'
import { PERSONAS, DIRECTORY, fmtDate } from '../../data'
import { Seal, Empty, FilterButton } from '../../components/ui'
import { useCatalog } from '../../store/catalog'
import { catalogLine } from '../../components/CatalogPanel'

// Cross-department access: approved processes from other departments that a Supervisor there
// shared with this person. View and export only; approved versions only.
export default function Shared() {
  const nav = useNavigate()
  const { role } = useRole()
  const me = PERSONAS[role] || PERSONAS.user
  const myId = DIRECTORY.find((d) => d.email === me.email)?.id
  const { processes, shares } = useCatalog()
  const [q, setQ] = useState('')
  const [dept, setDept] = useState('')
  const mine = processes
    .filter((p) => p.approvedVersion && p.dept !== me.dept)
    .map((p) => ({ p, share: (shares[p.id] || []).find((s) => s.userId === myId) }))
    .filter((x) => x.share)
    .sort((a, b) => new Date(b.share.at) - new Date(a.share.at))
  const depts = [...new Set(mine.map((x) => x.p.dept))].sort()
  const rows = mine.filter(({ p }) => (!dept || p.dept === dept)
    && (!q || `${p.name} ${p.category} ${p.subcategory || ''} ${p.tags.join(' ')}`.toLowerCase().includes(q.toLowerCase())))

  return (
    <>
      <Topbar title="Shared with me" />
      <div className="page">
        <p className="lede muted">Approved processes from other departments that you’ve been given access to. You can view and export them; changes are made by their own department.</p>
        {mine.length === 0 ? (
          <div className="card"><Empty icon={<Share2 />} title="Nothing shared with you yet" body="When a Supervisor in another department shares a process with you, it appears here and you get a notification." /></div>
        ) : (
          <>
            <div className="row wrap gap2">
              <div className="search" style={{ width: 320 }}><Search /><input className="input" placeholder="Search by title, category or tag" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search shared processes" /></div>
              <FilterButton groups={[{ key: 'dept', label: 'Department', options: [['', 'Any department'], ...depts.map((d) => [d, d])] }]}
                values={{ dept }} onChange={(_, v) => setDept(v)} onClear={() => setDept('')} />
              <span className="hint num" style={{ marginLeft: 'auto' }}>{rows.length} of {mine.length} processes</span>
            </div>
            <div className="card">
              <table className="table">
                <thead><tr><th>Process</th><th>Department</th><th>Shared by</th><th>Shared on</th><th>Approved version</th></tr></thead>
                <tbody>
                  {rows.length === 0 && <tr><td colSpan={5} className="muted" style={{ textAlign: 'center', padding: 32 }}>No shared processes match your search or filter.</td></tr>}
                  {rows.map(({ p, share }) => (
                    <tr key={p.id} className="clickable" onClick={() => nav(`/process/${p.id}`)}>
                      <td><div className="stack" style={{ gap: 2 }}><span className="t-title">{p.name}</span><span className="hint">{catalogLine(p)}{p.tags.length > 0 && ` · ${p.tags.map((t) => `#${t}`).join(' ')}`}</span></div></td>
                      <td className="ink2">{p.dept}</td>
                      <td className="ink2">{share.by}</td>
                      <td className="ink2 num">{fmtDate(share.at)}</td>
                      <td><Seal v={p.approvedVersion} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </>
  )
}
