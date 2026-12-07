import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus, Search, Eye, UserMinus, UserCheck } from 'lucide-react'
import { Topbar } from '../../App'
import { CreateAdmin, AdminProfile, adminName, statusTag, AccountStatusDialog, STATUS_FILTER, reactivatedStatus } from '../../components/AdminForm'
import { FilterButton, useToast } from '../../components/ui'
import { usePlatform, platform } from './store'

// Super Admin → User management: onboard and maintain Institute Admins.
// Field rules follow cc-superadmin-web UserForm; the email must use the selected institute's domain.

const instituteScope = (institutes) => ({
  key: 'instituteId', label: 'Institute', role: 'Institute Admin',
  options: institutes.map((i) => ({ id: i.id, name: i.name, disabled: i.status !== 'Active', note: i.status !== 'Active' ? i.status : '' })),
  domainOf: (id) => institutes.find((i) => i.id === id)?.domains[0],
  pickHint: 'One institute per user. Archived institutes can’t be selected.',
  lockHint: 'An admin’s institute can’t be changed. Create a new user for another institute.',
})

export default function UserManagement() {
  const { institutes, admins } = usePlatform()
  const [q, setQ] = useState('')
  // ?new=<instituteId> (from an institute's page) opens Create with that institute selected
  const [qs, setQs] = useSearchParams()
  const preset = qs.get('new') || ''
  const [creating, setCreating] = useState(Boolean(preset))
  const closeCreate = () => { setCreating(false); if (preset) setQs({}, { replace: true }) }
  const [openId, setOpenId] = useState(null)
  const [status, setStatus] = useState('all')
  const [acting, setActing] = useState(null) // { admin, action: 'deactivate' | 'reactivate' }
  const toast = useToast()
  const instName = (id) => institutes.find((i) => i.id === id)?.name || '—'
  const rows = admins.filter((a) => (status === 'all' || a.status === status)
    && (!q || `${adminName(a)} ${instName(a.instituteId)} ${a.email}`.toLowerCase().includes(q.toLowerCase())))
  const open = admins.find((a) => a.id === openId)
  const scope = instituteScope(institutes)

  return (
    <>
      <Topbar title="User management">
        <button className="btn primary" onClick={() => setCreating(true)}><Plus />Create user</button>
      </Topbar>
      <div className="page">
        <p className="lede muted">Institute Admins onboarded on the platform. Each admin belongs to one institute and manages its departments and Department Admins.</p>
        <div className="row wrap gap2">
          <div className="search" style={{ width: 340 }}><Search /><input className="input" placeholder="Search by name, institute or email" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search users" /></div>
          <FilterButton groups={[STATUS_FILTER]} values={{ status }} onChange={(_, v) => setStatus(v)} onClear={() => setStatus('all')} />
          <span className="hint num" style={{ marginLeft: 'auto' }}>{rows.length} of {admins.length} users</span>
        </div>
        <div className="card">
          <table className="table">
            <thead><tr><th style={{ width: 72 }}>Sr. No</th><th>Admin name</th><th>Institute name</th><th>Email ID</th><th>Status</th><th className="right">Action</th></tr></thead>
            <tbody>
              {rows.length === 0 && <tr><td colSpan={6} className="muted" style={{ textAlign: 'center', padding: 32 }}>{admins.length ? 'No users match your search or filter.' : 'No Institute Admins yet. Use Create user to onboard one.'}</td></tr>}
              {rows.map((a, n) => (
                <tr key={a.id} className="clickable" onClick={() => setOpenId(a.id)}>
                  <td className="num ink2">{n + 1}</td>
                  <td className="t-title">{adminName(a)}</td>
                  <td>{instName(a.instituteId)}</td>
                  <td className="ink2">{a.email}</td>
                  <td>{statusTag(a.status)}{a.status === 'Deactivated' && a.deactivatedOn && <div className="hint">since {a.deactivatedOn}</div>}</td>
                  <td className="right" onClick={(e) => e.stopPropagation()}><span className="row gap1" style={{ justifyContent: 'flex-end' }}>
                    <button className="btn sm" onClick={() => setOpenId(a.id)} aria-label={`View profile of ${adminName(a)}`}><Eye />View profile</button>
                    {a.status === 'Deactivated'
                      ? <button className="btn sm" onClick={() => setActing({ admin: a, action: 'reactivate' })} aria-label={`Reactivate ${adminName(a)}`}><UserCheck />Reactivate</button>
                      : <button className="btn ghost sm danger" onClick={() => setActing({ admin: a, action: 'deactivate' })} aria-label={`Deactivate ${adminName(a)}`}><UserMinus />Deactivate</button>}
                  </span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {creating && (
        <CreateAdmin scope={scope} people={admins} preset={preset} onClose={closeCreate}
          sub="Onboard an Institute Admin. They get an email to activate their account (email OTP, then set a password) or can sign in with ADFS if it’s enabled."
          onCreate={(v) => platform.addAdmin({ ...v, id: `ia-${Date.now()}`, status: 'Invited', created: new Date().toISOString().slice(0, 10) })} />
      )}
      {open && <AdminProfile key={open.id} admin={open} scope={scope} people={admins} onSave={platform.updateAdmin} onClose={() => setOpenId(null)}
        actions={open.status === 'Deactivated'
          ? <button className="btn sm" onClick={() => setActing({ admin: open, action: 'reactivate' })}><UserCheck />Reactivate</button>
          : <button className="btn ghost sm danger" onClick={() => setActing({ admin: open, action: 'deactivate' })}><UserMinus />Deactivate</button>} />}
      {acting && <InstituteAdminStatus {...acting} onClose={() => setActing(null)} onDone={(msg) => { setActing(null); toast(msg) }} />}
    </>
  )
}

/** Deactivate / reactivate one Institute Admin. Shared with the institute page's "Institute admins" tab. */
export function InstituteAdminStatus({ admin, action, onClose, onDone }) {
  const { institutes, admins } = usePlatform()
  const institute = institutes.find((i) => i.id === admin.instituteId)
  const activeHere = admins.filter((a) => a.instituteId === admin.instituteId && a.status !== 'Deactivated')
  const blocked = action === 'reactivate' && institute?.status !== 'Active'
    ? `${institute?.name} is archived. Unarchive the institute before reactivating its admins.` : ''
  const confirm = (reason) => {
    const on = new Date().toISOString().slice(0, 10)
    if (action === 'deactivate') platform.updateAdmin(admin.id, { status: 'Deactivated', deactivatedFrom: admin.status, deactivatedOn: on, statusReason: reason || null })
    else platform.updateAdmin(admin.id, { status: reactivatedStatus(admin), deactivatedOn: null, statusReason: reason || null })
    onDone(action === 'deactivate' ? `${adminName(admin)} deactivated` : `${adminName(admin)} reactivated${reactivatedStatus(admin) === 'Invited' ? ' — invitation sent again' : ''}`)
  }
  return <AccountStatusDialog person={{ ...admin, roleLabel: 'Institute Admin' }} action={action} scopeName={institute?.name}
    onlyOne={action === 'deactivate' && activeHere.length === 1 && activeHere[0].id === admin.id} blocked={blocked} onConfirm={confirm} onClose={onClose} />
}
