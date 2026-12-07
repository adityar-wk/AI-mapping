import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, ChevronRight, Search, KeyRound, MoreHorizontal } from 'lucide-react'
import { Topbar } from '../../App'
import { usePlatform, platform, adminName } from './store'
import { Dropdown, Modal, useToast } from '../../components/ui'
import { stTag, ssoTag, EMPTY, newTenant, validate, clean, InstituteFields, useInstituteForm, ACTIONS_BY_STATUS, STATUS_ACTIONS, StatusDialog } from './instituteParts'

// Super Admin → Institutes: the list and the "New institute" popup. Each row opens the
// institute's own page (InstituteDetail.jsx), where details, ADFS, admins and usage are managed.
// Matches the app (ai-mapping-frontend InstitutesPage / InstitutesTable): search, status filter,
// "Showing x of y", and a ⋯ menu per row with Archive / Unarchive.

const STATUS_FILTERS = [['All', 'All statuses'], ['Active', 'Active'], ['Archived', 'Archived']]

export default function Institutes() {
  const toast = useToast()
  const nav = useNavigate()
  const { institutes: list, admins } = usePlatform()
  const adminsOf = (id) => admins.filter((a) => a.instituteId === id && a.status !== 'Deactivated')
  const [creating, setCreating] = useState(false)
  const [pending, setPending] = useState(null) // { inst, action }
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('All')
  const filtered = Boolean(q) || status !== 'All'
  const rows = list.filter((i) => (status === 'All' || i.status === status)
    && (!q || `${i.name} ${i.domains.join(' ')}`.toLowerCase().includes(q.toLowerCase())))

  return (
    <>
      <Topbar title="Institutes">
        <button className="btn primary" onClick={() => setCreating(true)}><Plus />New institute</button>
      </Topbar>
      <div className="page">
        <p className="lede muted">Each institute is kept separate: its people, departments, files and processes are never visible to another.</p>
        <div className="row wrap gap2">
          <div className="search" style={{ width: 320 }}><Search /><input className="input" placeholder="Search by name or domain" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search institutes" /></div>
          <select className="select" style={{ width: 176 }} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
            {STATUS_FILTERS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          <span className="hint num" style={{ marginLeft: 'auto' }}>Showing {rows.length} of {list.length}</span>
        </div>
        <div className="card">
          <table className="table">
            <thead><tr><th>Institute</th><th>Institute Admin</th><th>ADFS</th><th className="right">Users</th><th className="right">Processes</th><th>Status</th><th className="actions" /></tr></thead>
            <tbody>
              {rows.length === 0 && <tr><td colSpan={7} className="muted" style={{ textAlign: 'center', padding: 32 }}>{filtered ? 'No institutes match your search or filter.' : 'No institutes yet. Create the first institute to start onboarding its admins.'}</td></tr>}
              {rows.map((i) => (
                <tr key={i.id} className="clickable" onClick={() => nav(`/platform/institutes/${i.id}`)}>
                  <td><div className="stack" style={{ gap: 0 }}><span className="t-title">{i.name}</span><span className="hint">{i.domains.join(', ')} · since {i.created}</span></div></td>
                  <td>{adminsOf(i.id).map(adminName).join(', ') || <span style={{ color: 'var(--returned)' }}>Not assigned</span>}</td>
                  <td>{ssoTag(i.sso?.status || 'Not configured')}</td>
                  <td className="right num">{i.users}</td>
                  <td className="right num">{i.processes}</td>
                  <td>{stTag(i.status)}</td>
                  <td className="actions" onClick={(e) => e.stopPropagation()}>
                    <span className="row" style={{ gap: 2, justifyContent: 'flex-end' }}>
                      <button className="btn ghost sm icon" aria-label={`Open ${i.name}`} title="Open institute" onClick={() => nav(`/platform/institutes/${i.id}`)}><ChevronRight /></button>
                      {ACTIONS_BY_STATUS[i.status].length > 0 && (
                        <Dropdown width={180} trigger={({ toggle }) => <button className="btn ghost sm icon" onClick={toggle} aria-label={`More actions for ${i.name}`}><MoreHorizontal /></button>}>
                          {ACTIONS_BY_STATUS[i.status].map((a) => {
                            const Icon = STATUS_ACTIONS[a].icon
                            return <button key={a} className={a === 'archive' ? 'danger' : ''} onClick={() => setPending({ inst: i, action: a })}><Icon />{STATUS_ACTIONS[a].label}</button>
                          })}
                        </Dropdown>
                      )}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {creating && <CreateInstitute list={list} onClose={() => setCreating(false)} onCreate={(inst) => {
        platform.setInstitutes((l) => [inst, ...l]); setCreating(false)
        nav(`/platform/institutes/${inst.id}/adfs`)
        toast(`Institute created: ${inst.name}. Set up ADFS here when its IT team sends the details, and add its admin.`)
      }} />}
      {pending && <StatusDialog inst={pending.inst} action={pending.action} onClose={() => setPending(null)}
        onConfirm={(st) => {
          platform.setInstitutes((l) => l.map((x) => (x.id === pending.inst.id ? { ...x, status: st } : x)))
          toast(STATUS_ACTIONS[pending.action].done); setPending(null)
        }} />}
    </>
  )
}

function CreateInstitute({ list, onClose, onCreate }) {
  const f = useInstituteForm(EMPTY)
  const check = (v) => validate(v, list)
  const set = (patch) => { f.set(patch); if (f.tried) f.setErrors(check({ ...f.v, ...patch })) }
  const submit = () => {
    f.setTried(true)
    const e = check(f.v); f.setErrors(e)
    if (Object.keys(e).length) return
    // The tenant ID is generated by the server and is never shown in the UI. ADFS is set up later on the
    // institute's page (LLD §5.9).
    const tenant = newTenant()
    onCreate({ ...clean(f.v), sso: null, id: tenant, tenant, status: 'Active', users: 0, processes: 0, storage: 0, ai: 0, created: new Date().toISOString().slice(0, 10) })
  }
  return (
    <Modal lg title="New institute" sub="Its people, departments and processes are kept separate from every other institute. Institute Admins are added separately." onClose={onClose}
      foot={<><button className="btn ghost" onClick={onClose}>Cancel</button><button className="btn primary" onClick={submit}>Create institute</button></>}>
      <InstituteFields v={f.v} set={set} errors={f.errors} />
      <div className="notice"><KeyRound /><span><b>ADFS sign-in is set up after the institute is created</b>, once its IT team sends the details. Until then, people sign in with email and password.</span></div>
    </Modal>
  )
}
