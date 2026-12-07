import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Archive, Users, KeyRound, UserPlus, CheckCircle2, Circle, ArrowRight, Sparkles, Mail, UserMinus, UserCheck } from 'lucide-react'
import { Topbar } from '../../App'
import { usePlatform, platform, adminName } from './store'
import { useToast } from '../../components/ui'
import { InstituteAdminStatus } from './UserManagement'
import { statusTag } from '../../components/AdminForm'
import { stTag, ssoTag, AdfsPanel, EditInstitute, ACTIONS_BY_STATUS, STATUS_ACTIONS, StatusDialog } from './instituteParts'

// Super Admin → one institute, on its own page (not a side panel): every section has room,
// its own URL (/platform/institutes/:id/:tab) and its own Save. Design prototype only.

const TABS = [
  { key: 'overview', label: 'Overview' },
  { key: 'details', label: 'Details' },
  { key: 'adfs', label: 'ADFS sign-in' },
  { key: 'admins', label: 'Institute admins' },
  { key: 'usage', label: 'Usage' },
]

const ADFS_STEPS = [
  'Copy the redirect URI (left) and send it to the institute’s IT team. They register Process Atlas in their ADFS.',
  'They send back the discovery URL, client ID and client secret. Enter them here and save.',
  'Test the connection. Process Atlas reads their ADFS settings and checks they’re valid.',
  'Enable. The “Sign in with ADFS” button appears for this institute; email and password keep working.',
]

export default function InstituteDetail() {
  const { id, tab = 'overview' } = useParams()
  const nav = useNavigate()
  const toast = useToast()
  const { institutes, admins } = usePlatform()
  const [dlg, setDlg] = useState(null)
  const inst = institutes.find((i) => i.id === id)

  if (!inst) {
    return (
      <>
        <Topbar crumbs={[{ label: 'Institutes', to: '/platform' }, { label: 'Not found' }]} />
        <div className="page"><div className="card card-pad stack gap2">
          <h2>Institute not found</h2>
          <span className="hint">The link may be wrong, or the institute no longer exists.</span>
          <Link to="/platform">Back to institutes</Link>
        </div></div>
      </>
    )
  }

  const active = TABS.some((t) => t.key === tab) ? tab : 'overview'
  const go = (t) => nav(`/platform/institutes/${inst.id}${t === 'overview' ? '' : `/${t}`}`)
  const update = (patch) => platform.setInstitutes((l) => l.map((x) => (x.id === inst.id ? { ...x, ...patch } : x)))
  const instAdmins = admins.filter((a) => a.instituteId === inst.id && a.status !== 'Deactivated')
  const setStatus = (status) => { update({ status, statusChangedAt: new Date().toISOString().slice(0, 16).replace('T', ' ') }); toast(STATUS_ACTIONS[dlg].done); setDlg(null) }

  return (
    <>
      <Topbar crumbs={[{ label: 'Institutes', to: '/platform' }, { label: inst.name }]}>
        {ACTIONS_BY_STATUS[inst.status].map((a) => {
          const Icon = STATUS_ACTIONS[a].icon
          return <button key={a} className={`btn ${a === 'archive' ? 'danger' : ''}`} onClick={() => setDlg(a)}><Icon />{STATUS_ACTIONS[a].label}</button>
        })}
      </Topbar>

      <div className="page">
        <div className="stack" style={{ gap: 8 }}>
          <h1>{inst.name}</h1>
          <div className="row wrap gap2 hint">
            {stTag(inst.status)}
            <span>{inst.domains.join(', ')}</span><span>· created {inst.created}</span>
          </div>
          {inst.status === 'Archived' && <div className="notice"><Archive /><span>Archived: nobody can sign in and the details are read-only. Use Unarchive to make it active again.{inst.statusChangedAt && <span className="hint" style={{ display: 'block' }}>Archived {inst.statusChangedAt}</span>}</span></div>}
        </div>

        <div className="tabs" role="tablist" aria-label="Institute sections">
          {TABS.map((t) => (
            <button key={t.key} role="tab" aria-selected={active === t.key} className={active === t.key ? 'on' : ''} onClick={() => go(t.key)}>
              {t.label}
              {t.key === 'admins' && <span className="hint num">{instAdmins.length}</span>}
            </button>
          ))}
        </div>

        {active === 'overview' && <Overview inst={inst} instAdmins={instAdmins} go={go} />}

        {active === 'details' && (
          <div className="card card-pad stack gap4" style={{ maxWidth: 880 }}>
            <div className="stack" style={{ gap: 2 }}><h2>Institute details</h2><span className="hint">Used on sign-in and shown to the institute’s people.</span></div>
            {inst.status === 'Archived'
              ? <ReadOnlyDetails inst={inst} />
              : <EditInstitute key={inst.id} inst={inst} list={institutes} onSave={(patch) => { update(patch); toast('Institute details saved') }} />}
          </div>
        )}

        {active === 'adfs' && (
          <div className="grid-2" style={{ gridTemplateColumns: 'minmax(0, 1.6fr) minmax(0, 1fr)', gap: 20, alignItems: 'start' }}>
            <div className="card card-pad"><AdfsPanel key={inst.id} inst={inst} onChange={(sso) => update({ sso })} /></div>
            <aside className="card card-pad stack gap3">
              <h3 style={{ fontSize: 15 }}>How ADFS sign-in is set up</h3>
              <ol className="stack gap2" style={{ margin: 0, paddingLeft: 18 }}>
                {ADFS_STEPS.map((s) => <li key={s} className="small ink2">{s}</li>)}
              </ol>
            </aside>
          </div>
        )}

        {active === 'admins' && <Admins inst={inst} instAdmins={instAdmins} />}
        {active === 'usage' && <Usage inst={inst} />}
      </div>

      {dlg && <StatusDialog inst={inst} action={dlg} onClose={() => setDlg(null)} onConfirm={setStatus} />}
    </>
  )
}

function Overview({ inst, instAdmins, go }) {
  const sso = inst.sso?.status || 'Not configured'
  const steps = [
    { done: true, label: 'Institute details', hint: 'Name, domains and address are saved.', tab: 'details', action: 'Review' },
    { done: instAdmins.length > 0, label: 'Institute Admin', hint: instAdmins.length ? instAdmins.map(adminName).join(', ') : 'Nobody can manage departments until an admin is added.', tab: 'admins', action: instAdmins.length || inst.status !== 'Active' ? 'View' : 'Add admin' },
    { done: sso === 'Active', label: 'ADFS sign-in (optional)', hint: sso === 'Active' ? 'Enabled. People can also use email and password.' : sso === 'Not configured' ? 'Not set up yet. People sign in with email and password.' : `${sso}: test the connection, then enable.`, tab: 'adfs', action: sso === 'Active' || inst.status === 'Archived' ? 'View' : 'Set up' },
  ]
  return (
    <div className="stack gap5">
      <div className="ledger">
        <div><span className="eyebrow">Users</span><span className="big">{inst.users}</span><span className="sub"><Users size={12} /> not deactivated</span></div>
        <div><span className="eyebrow">Processes</span><span className="big">{inst.processes}</span></div>
        <div><span className="eyebrow">AI usage since onboarding</span><span className="big">{tokensFor(inst, 'all').toLocaleString()}</span><span className="sub"><Sparkles size={12} /> tokens · since {inst.created}</span></div>
        <div><span className="eyebrow">ADFS sign-in</span><span className="big" style={{ fontSize: 20, marginTop: 10 }}>{ssoTag(sso)}</span><span className="sub"><KeyRound size={12} /> email + password always on</span></div>
      </div>
      <div className="card card-pad stack gap3" style={{ maxWidth: 880 }}>
        <h2 style={{ fontSize: 16 }}>Setup</h2>
        {steps.map((s) => (
          <div key={s.label} className="row spread gap3" style={{ alignItems: 'flex-start' }}>
            <span className="row gap2" style={{ alignItems: 'flex-start' }}>
              {s.done ? <CheckCircle2 size={18} color="var(--approved)" /> : <Circle size={18} color="var(--ink-4)" />}
              <span className="stack" style={{ gap: 2 }}><b>{s.label}</b><span className="hint">{s.hint}</span></span>
            </span>
            <button className="btn sm" onClick={() => go(s.tab)}>{s.action}<ArrowRight /></button>
          </div>
        ))}
      </div>
      <div className="card card-pad stack gap2" style={{ maxWidth: 880 }}>
        <div className="row spread"><h2 style={{ fontSize: 16 }}>Details</h2><button className="btn ghost sm" onClick={() => go('details')}>Edit details</button></div>
        <DetailRows inst={inst} />
      </div>
    </div>
  )
}

function DetailRows({ inst }) {
  const address = [inst.address, inst.city, inst.state, inst.zipcode, inst.country].filter(Boolean).join(', ')
  const rows = [['Website', <a key="w" href={inst.website} target="_blank" rel="noopener noreferrer">{inst.website}</a>], ['Email domains', inst.domains.join(', ')], ['Address', address], ['Description', inst.description || '—']]
  return (
    <dl style={{ margin: 0 }}>
      {rows.map(([k, v]) => <div key={k} style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: 16, padding: '8px 0' }} className="small"><dt className="hint">{k}</dt><dd style={{ margin: 0 }}>{v}</dd></div>)}
    </dl>
  )
}

// Archived institutes can't be edited (the app shows the same details read-only).
function ReadOnlyDetails({ inst }) {
  return (
    <DetailRows inst={inst} />
  )
}

// Institute admins tab: Resend invitation (invited only), Deactivate per admin, then "Deactivated admins"
// with Reactivate. Same dialog as User management.
function Admins({ inst, instAdmins }) {
  const toast = useToast()
  const { admins } = usePlatform()
  const [acting, setActing] = useState(null) // { admin, action }
  const active = inst.status === 'Active'
  const deactivated = admins.filter((a) => a.instituteId === inst.id && a.status === 'Deactivated')
  const addLink = `/platform/users?new=${inst.id}`
  return (
    <div className="stack gap4">
      <div className="row spread wrap gap2">
        <span className="hint">Institute Admins manage this institute’s departments and Department Admins.{!active && inst.status !== 'Archived' && ' Admins can be added or reactivated while the institute is active.'}</span>
        {active && <Link className="btn primary" to={addLink}><UserPlus />Add Institute Admin</Link>}
      </div>
      <div className="card">
        <table className="table">
          <thead><tr><th>Name</th><th>Email</th><th>Status</th><th>Added</th>{inst.status !== 'Archived' && <th className="actions" />}</tr></thead>
          <tbody>
            {instAdmins.length === 0 && <tr><td colSpan={5} className="muted" style={{ textAlign: 'center', padding: 32 }}>No active Institute Admin. Nobody can manage departments until one is added or reactivated.</td></tr>}
            {instAdmins.map((a) => (
              <tr key={a.id}>
                <td className="t-title">{adminName(a)}</td><td className="ink2">{a.email}</td><td>{statusTag(a.status)}</td><td className="hint">{a.created || '—'}</td>
                {inst.status !== 'Archived' && <td className="actions"><span className="row gap1" style={{ justifyContent: 'flex-end' }}>
                  {active && a.status === 'Invited' && <button className="btn ghost sm" onClick={() => toast(`Invitation sent again to ${a.email}`)}><Mail />Resend invitation</button>}
                  <button className="btn ghost sm danger" onClick={() => setActing({ admin: a, action: 'deactivate' })}><UserMinus />Deactivate</button>
                </span></td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {deactivated.length > 0 && (
        <div className="stack gap2">
          <div className="stack" style={{ gap: 2 }}><h3 style={{ fontSize: 15 }}>Deactivated admins</h3><span className="hint">They can’t sign in. Their history is kept, and they can be reactivated with the same access.</span></div>
          <div className="card">
            <table className="table">
              <thead><tr><th>Name</th><th>Email</th><th>Added</th><th>Deactivated</th>{active && <th className="actions" />}</tr></thead>
              <tbody>
                {deactivated.map((a) => (
                  <tr key={a.id}>
                    <td>{adminName(a)}</td><td className="muted">{a.email}</td><td className="hint">{a.created || '—'}</td>
                    <td className="hint">{a.deactivatedOn || 'Not recorded'}{a.statusReason && <div>{a.statusReason}</div>}</td>
                    {active && <td className="actions"><button className="btn sm" onClick={() => setActing({ admin: a, action: 'reactivate' })}><UserCheck />Reactivate</button></td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {acting && <InstituteAdminStatus {...acting} onClose={() => setActing(null)} onDone={(msg) => { setActing(null); toast(msg) }} />}
    </div>
  )
}

// Usage tab: AI tokens (no cost) since the institute was onboarded (default) or for a recent
// period, processes, users and AI usage by feature. Storage isn't shown on the institute's page.
const PERIODS = [['all', 'Since onboarding'], ['90', 'Last 90 days'], ['30', 'Last 30 days']]
// `ai` = last 30 days; `aiTotal` = everything since the institute was onboarded.
const tokensFor = (inst, period) => (period === 'all' ? inst.aiTotal ?? Math.round(inst.ai * 5.1) : Math.round(inst.ai * { '30': 1, '90': 2.6 }[period]))
const FEATURES = [['Process capture (AI chat)', 0.46], ['Review assistant', 0.18], ['Voice transcription', 0.2], ['Document reading', 0.1], ['Summaries', 0.06]]
function Usage({ inst }) {
  const [period, setPeriod] = useState('all')
  const tokens = tokensFor(inst, period)
  return (
    <div className="stack gap4" style={{ maxWidth: 980 }}>
      <div className="row spread wrap gap2">
        <span className="hint">Monitoring only: no billing or quotas. Usage is added up nightly, so today isn’t included yet.</span>
        <div className="seg" aria-label="Reporting period">{PERIODS.map(([k, l]) => <button key={k} className={period === k ? 'on' : ''} onClick={() => setPeriod(k)}>{l}</button>)}</div>
      </div>
      <div className="ledger" style={{ '--cols': 3 }}>
        <div><span className="eyebrow">AI usage (tokens)</span><span className="big">{tokens.toLocaleString()}</span><span className="sub"><Sparkles size={12} /> {period === 'all' ? `since onboarding (${inst.created})` : `last ${period} days`}</span></div>
        <div><span className="eyebrow">Processes</span><span className="big">{inst.processes}</span></div>
        <div><span className="eyebrow">Users</span><span className="big">{inst.users}</span><span className="sub">not deactivated</span></div>
      </div>
      <div className="stack gap2">
        <h3 style={{ fontSize: 15 }}>AI usage by feature</h3>
        <div className="card">
          <table className="table">
            <thead><tr><th>Feature</th><th className="right">Tokens</th></tr></thead>
            <tbody>
              {tokens === 0 && <tr><td colSpan={2} className="muted" style={{ textAlign: 'center', padding: 32 }}>No AI usage in this period.</td></tr>}
              {tokens > 0 && FEATURES.map(([f, share]) => <tr key={f}><td>{f}</td><td className="right num">{Math.round(tokens * share).toLocaleString()}</td></tr>)}
            </tbody>
          </table>
        </div>
      </div>
      <Link className="hint" to="/platform/usage">Compare all institutes in Usage by institute</Link>
    </div>
  )
}
