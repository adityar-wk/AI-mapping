import { useState } from 'react'
import { Search, UserPlus, X, Eye, Share2 } from 'lucide-react'
import { Modal, Avatar, useToast } from './ui'
import { DIRECTORY, fmtDate } from '../data'
import { useCatalog, catalog } from '../store/catalog'

// Supervisor → Share: give named people (usually in other departments) view access to an approved
// process. They see it under "Shared with me", approved versions only — no drafts, no editing.
// People in the process's own department already see it, so they can't be picked.
export default function ShareDialog({ process, by, onClose }) {
  const toast = useToast()
  const { shares } = useCatalog()
  const current = shares[process.id] || []
  const [q, setQ] = useState('')
  const [picked, setPicked] = useState([])
  const person = (id) => DIRECTORY.find((d) => d.id === id)
  const hasAccess = (p) => p.dept === process.dept || current.some((s) => s.userId === p.id)
  const results = q.trim().length < 2 ? [] : DIRECTORY
    .filter((p) => `${p.name} ${p.email} ${p.dept}`.toLowerCase().includes(q.trim().toLowerCase()))
    .slice(0, 8)
  const toggle = (id) => setPicked((x) => (x.includes(id) ? x.filter((y) => y !== id) : [...x, id]))
  const share = () => {
    catalog.share(process.id, picked, by)
    toast(`Shared with ${picked.length} ${picked.length === 1 ? 'person' : 'people'} — they’ve been notified`)
    setPicked([]); setQ('')
  }

  return (
    <Modal lg title={`Share “${process.name}”`} sub="People you add can view the approved version. They can’t edit it, see drafts or share it on." onClose={onClose}
      foot={<><button className="btn ghost" onClick={onClose}>Done</button><button className="btn primary" disabled={!picked.length} onClick={share}><Share2 />Share{picked.length > 0 && ` with ${picked.length}`}</button></>}>
      <div className="field">
        <label htmlFor="share-q">Add people</label>
        <div className="search"><Search /><input id="share-q" className="input" autoFocus placeholder="Search by name, email or department" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        {q.trim().length < 2 && <span className="hint">Type at least 2 characters. Anyone at the institute can be added.</span>}
      </div>
      {picked.length > 0 && (
        <div className="row wrap gap1">
          {picked.map((id) => <span key={id} className="chip">{person(id).name}<button className="chip-x" aria-label={`Remove ${person(id).name}`} onClick={() => toggle(id)}>×</button></span>)}
        </div>
      )}
      {q.trim().length >= 2 && (
        <div className="card share-results">
          {results.length === 0 && <div className="muted small" style={{ padding: 16, textAlign: 'center' }}>Nobody matches “{q}”.</div>}
          {results.map((p) => {
            const already = hasAccess(p)
            return (
              <label key={p.id} className={`list-row ${already ? 'muted' : 'clickable'}`} style={{ padding: '10px 14px', gap: 12 }}>
                <input type="checkbox" disabled={already} checked={already || picked.includes(p.id)} onChange={() => toggle(p.id)} aria-label={`Share with ${p.name}`} />
                <Avatar name={p.name} sm />
                <span className="stack grow" style={{ gap: 0 }}><span className="small" style={{ fontWeight: 500 }}>{p.name}</span><span className="hint">{p.email} · {p.dept}</span></span>
                {already && <span className="hint">{p.dept === process.dept ? 'Same department' : 'Has access'}</span>}
              </label>
            )
          })}
        </div>
      )}

      <div className="stack gap2">
        <span className="eyebrow">People with access · {current.length}</span>
        <span className="hint row gap1"><Eye size={12} />Everyone in {process.dept} can also view it.</span>
        {current.length === 0 && <span className="hint">Not shared with anyone outside the department yet.</span>}
        {current.length > 0 && (
          <div className="card">
            {current.map((s) => {
              const p = person(s.userId)
              return (
                <div key={s.userId} className="list-row" style={{ padding: '10px 14px', gap: 12 }}>
                  <Avatar name={p.name} sm />
                  <span className="stack grow" style={{ gap: 0 }}><span className="small" style={{ fontWeight: 500 }}>{p.name}</span><span className="hint">{p.dept} · shared by {s.by} on {fmtDate(s.at)}</span></span>
                  <button className="btn ghost sm" onClick={() => { catalog.unshare(process.id, s.userId); toast(`${p.name} no longer has access`) }} aria-label={`Remove access for ${p.name}`}><X />Remove</button>
                </div>
              )
            })}
          </div>
        )}
      </div>
      <div className="notice info"><UserPlus /><span>People you add get an email and an in-app notification with a link. Removing someone takes effect at once.</span></div>
    </Modal>
  )
}
