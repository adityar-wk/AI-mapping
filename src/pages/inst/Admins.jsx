import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus, Search, Eye, UserMinus, UserCheck } from 'lucide-react'
import { Topbar } from '../../App'
import { CreateAdmin, AdminProfile, adminName, statusTag, AccountStatusDialog, STATUS_FILTER, reactivatedStatus } from '../../components/AdminForm'
import { FilterButton, useToast } from '../../components/ui'
import { useInstitute, inst, departmentScope } from './store'

// Institute Admin → Department admins: onboard and maintain Department Admins.
// Separate from creating a department: POST /departments/:id/admins creates
// app_user (INVITED) + role_assignment(DEPT_ADMIN) + an invitation email.
// Address fields aren't collected for Department Admins.
const strip = ({ address, country, state, city, zipcode, ...rest }) => rest

export default function DeptAdmins() {
  const { departments, admins } = useInstitute()
  const toast = useToast()
  const [qs, setQs] = useSearchParams()
  const preset = qs.get('new')
  const [creating, setCreating] = useState(preset !== null)
  const [q, setQ] = useState('')
  const [openId, setOpenId] = useState(null)
  const [status, setStatus] = useState('all')
  const [acting, setActing] = useState(null) // { admin, action: 'deactivate' | 'reactivate' }
  const scope = departmentScope(departments)
  const deptName = (id) => departments.find((d) => d.id === id)?.name || '—'
  const rows = admins.filter((a) => (status === 'all' || a.status === status)
    && (!q || `${adminName(a)} ${deptName(a.departmentId)} ${a.email}`.toLowerCase().includes(q.toLowerCase())))
  const open = admins.find((a) => a.id === openId)
  const closeCreate = () => { setCreating(false); if (preset !== null) setQs({}, { replace: true }) }
  const statusButton = (a) => (a.status === 'Deactivated'
    ? <button className="btn sm" onClick={() => setActing({ admin: a, action: 'reactivate' })} aria-label={`Reactivate ${adminName(a)}`}><UserCheck />Reactivate</button>
    : <button className="btn ghost sm danger" onClick={() => setActing({ admin: a, action: 'deactivate' })} aria-label={`Deactivate ${adminName(a)}`}><UserMinus />Deactivate</button>)

  return (
    <>
      <Topbar title="Department admins">
        <button className="btn primary" onClick={() => setCreating(true)}><Plus />Create user</button>
      </Topbar>
      <div className="page">
        <p className="lede muted">Department Admins manage the users and supervisors of their department. Admin rights don’t include editing or approving processes.</p>
        <div className="row wrap gap2">
          <div className="search" style={{ width: 340 }}><Search /><input className="input" placeholder="Search by name, department or email" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search department admins" /></div>
          <FilterButton groups={[STATUS_FILTER]} values={{ status }} onChange={(_, v) => setStatus(v)} onClear={() => setStatus('all')} />
          <span className="hint num" style={{ marginLeft: 'auto' }}>{rows.length} of {admins.length} admins</span>
        </div>
        <div className="card">
          <table className="table">
            <thead><tr><th style={{ width: 72 }}>Sr. No</th><th>Admin name</th><th>Department</th><th>Email ID</th><th>Status</th><th className="right">Action</th></tr></thead>
            <tbody>
              {rows.length === 0 && <tr><td colSpan={6} className="muted" style={{ textAlign: 'center', padding: 32 }}>{admins.length ? 'No admins match your search or filter.' : 'No Department Admins yet. Use Create user to onboard one.'}</td></tr>}
              {rows.map((a, n) => (
                <tr key={a.id} className="clickable" onClick={() => setOpenId(a.id)}>
                  <td className="num ink2">{n + 1}</td>
                  <td className="t-title">{adminName(a)}</td>
                  <td>{deptName(a.departmentId)}</td>
                  <td className="ink2">{a.email}</td>
                  <td>{statusTag(a.status)}{a.status === 'Deactivated' && <div className="hint">{a.replacedBy ? `Replaced by ${a.replacedBy}` : a.removedOn ? `since ${a.removedOn}` : ''}</div>}</td>
                  <td className="right" onClick={(e) => e.stopPropagation()}><span className="row gap1" style={{ justifyContent: 'flex-end' }}>
                    <button className="btn sm" onClick={() => setOpenId(a.id)} aria-label={`View profile of ${adminName(a)}`}><Eye />View profile</button>
                    {statusButton(a)}
                  </span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {creating && (
        <CreateAdmin scope={scope} people={admins} preset={preset || ''} onClose={closeCreate}
          sub="Onboard a Department Admin. They get an email to activate their account (email OTP, then set a password) or can sign in with ADFS if it’s enabled."
          onCreate={(v) => inst.addAdmin({ ...strip(v), id: `da-${Date.now()}`, status: 'Invited', created: new Date().toISOString().slice(0, 10) })} />
      )}
      {open && <AdminProfile key={open.id} admin={open} scope={scope} people={admins} onSave={inst.updateAdmin} onClose={() => setOpenId(null)} actions={statusButton(open)} />}
      {acting && <DeptAdminStatus {...acting} departments={departments} admins={admins} onClose={() => setActing(null)} onDone={(msg) => { setActing(null); toast(msg) }} />}
    </>
  )
}

function DeptAdminStatus({ admin, action, departments, admins, onClose, onDone }) {
  const dept = departments.find((d) => d.id === admin.departmentId)
  const activeHere = admins.filter((a) => a.departmentId === admin.departmentId && a.status !== 'Deactivated')
  const blocked = action === 'reactivate' && dept?.status !== 'Active'
    ? `${dept?.name} is archived. Admins of an archived department can’t be reactivated.` : ''
  const confirm = (reason) => {
    const on = new Date().toISOString().slice(0, 10)
    if (action === 'deactivate') inst.updateAdmin(admin.id, { status: 'Deactivated', deactivatedFrom: admin.status, removedOn: on, replacedBy: null, statusReason: reason || null })
    else inst.updateAdmin(admin.id, { status: reactivatedStatus(admin), removedOn: null, replacedBy: null, statusReason: reason || null })
    onDone(action === 'deactivate' ? `${adminName(admin)} deactivated` : `${adminName(admin)} reactivated${reactivatedStatus(admin) === 'Invited' ? ' — invitation sent again' : ''}`)
  }
  return <AccountStatusDialog person={{ ...admin, roleLabel: 'Department Admin' }} action={action} scopeName={dept?.name}
    onlyOne={action === 'deactivate' && activeHere.length === 1 && activeHere[0].id === admin.id} blocked={blocked} onConfirm={confirm} onClose={onClose} />
}
