import { useRef, useState } from 'react'
import { Save, KeyRound, Eye, EyeOff, Mail, Camera, Trash2 } from 'lucide-react'
import { usePhoto, setPhoto, PHOTO_TYPES, PHOTO_MAX_MB } from '../store/profile'
import { Link } from 'react-router-dom'
import { Topbar, useRole } from '../App'
import { PERSONAS, INSTITUTE } from '../data'
import { Avatar, Tag, Modal, useToast } from '../components/ui'

// My profile: every signed-in person (all five roles) sees and edits their own details here.
// Email is the sign-in ID and the role/scope are set by an admin, so both are read-only.
// Password rules match activation (Auth.jsx): at least 12 characters, not the email name, must match.

const NAME_RE = /^[A-Za-z][A-Za-z '-]*$/
const PHONE_RE = /^\d{7,15}$/

function validate(v) {
  const e = {}
  for (const [k, label] of [['firstName', 'first name'], ['lastName', 'last name']]) {
    const x = v[k].trim()
    if (!x) e[k] = `Enter your ${label}.`
    else if (x.length > 50) e[k] = 'Use 50 characters or fewer.'
    else if (!NAME_RE.test(x)) e[k] = 'Use letters, spaces, hyphens or apostrophes.'
  }
  if (v.phone && !PHONE_RE.test(v.phone)) e.phone = 'Use 7 to 15 digits, no spaces.'
  return e
}

export default function Profile() {
  const { role } = useRole()
  const toast = useToast()
  const p = PERSONAS[role] || PERSONAS.user
  const start = { firstName: p.name.split(' ')[0], lastName: p.name.split(' ').slice(1).join(' '), countryCode: '+1', phone: '9727215100' }
  const [saved, setSaved] = useState(start)
  const [v, setV] = useState(start)
  const [tried, setTried] = useState(false)
  const [pw, setPw] = useState(false)
  const errors = validate(v)
  const show = tried ? errors : {}
  const dirty = JSON.stringify(v) !== JSON.stringify(saved)
  const save = () => { setTried(true); if (Object.keys(errors).length) return; setSaved(v); setTried(false); toast('Profile updated') }
  const set = (k) => (e) => setV({ ...v, [k]: k === 'phone' ? e.target.value.replace(/\D/g, '') : e.target.value })
  const platform = role === 'superAdmin'
  const scope = [
    ['Role', p.role],
    !platform && ['Institute', INSTITUTE.name],
    ['user', 'supervisor', 'deptAdmin'].includes(role) && ['Department', p.dept],
    role === 'user' && ['Supervisor', p.supervisor],
    platform && ['Access', 'Platform administration (all institutes)'],
  ].filter(Boolean)

  return (
    <>
      <Topbar title="My profile" />
      <div className="page" style={{ maxWidth: 880 }}>
        <div className="row gap3">
          <PhotoPicker role={role} name={`${saved.firstName} ${saved.lastName}`} />
          <div className="stack" style={{ gap: 2 }}>
            <h2>{saved.firstName} {saved.lastName}</h2>
            <span className="hint">{p.role} · {p.email}</span>
          </div>
          <span className="grow" />
          <Tag kind="approved">Active</Tag>
        </div>

        <section className="card card-pad stack gap4" aria-labelledby="pf-details">
          <div className="stack" style={{ gap: 2 }}><h3 id="pf-details" style={{ fontSize: 16 }}>Personal details</h3><span className="hint">Shown to people you work with.</span></div>
          <div className="grid-2" style={{ gap: 16 }}>
            <div className="field"><label htmlFor="pf-first">First name</label><input id="pf-first" className="input" value={v.firstName} maxLength={60} onChange={set('firstName')} aria-invalid={!!show.firstName} />{show.firstName && <span className="field-err">{show.firstName}</span>}</div>
            <div className="field"><label htmlFor="pf-last">Last name</label><input id="pf-last" className="input" value={v.lastName} maxLength={60} onChange={set('lastName')} aria-invalid={!!show.lastName} />{show.lastName && <span className="field-err">{show.lastName}</span>}</div>
            <div className="field"><label htmlFor="pf-email">Email</label><input id="pf-email" className="input" value={p.email} readOnly /><span className="hint">Your email is your sign-in ID. {platform ? 'Contact platform support to change it.' : 'Ask your admin to change it.'}</span></div>
            <div className="field">
              <label htmlFor="pf-phone">Contact number <span className="opt">optional</span></label>
              <div className="row gap2">
                <select className="select" style={{ width: 92 }} value={v.countryCode} onChange={set('countryCode')} aria-label="Country code">{['+1', '+44', '+61', '+91'].map((c) => <option key={c}>{c}</option>)}</select>
                <input id="pf-phone" className="input" inputMode="numeric" value={v.phone} maxLength={15} onChange={set('phone')} aria-invalid={!!show.phone} />
              </div>
              {show.phone && <span className="field-err">{show.phone}</span>}
            </div>
          </div>
          <div className="row gap2">
            <button className="btn primary" disabled={!dirty} onClick={save}><Save />Save changes</button>
            <button className="btn ghost" disabled={!dirty} onClick={() => { setV(saved); setTried(false) }}>Discard</button>
            {!dirty && <span className="hint">No unsaved changes</span>}
          </div>
        </section>

        <section className="card card-pad stack gap3" aria-labelledby="pf-role">
          <div className="stack" style={{ gap: 2 }}><h3 id="pf-role" style={{ fontSize: 16 }}>Role and access</h3><span className="hint">Set by {platform ? 'the platform team' : role === 'instAdmin' ? 'the platform team' : 'your admin'}. Ask them if something is wrong.</span></div>
          <dl style={{ margin: 0 }}>
            {scope.map(([k, val]) => <div key={k} style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: 16, padding: '6px 0' }} className="small"><dt className="hint">{k}</dt><dd style={{ margin: 0 }}>{val}</dd></div>)}
          </dl>
        </section>

        <section className="card card-pad stack gap3" aria-labelledby="pf-sec">
          <div className="stack" style={{ gap: 2 }}><h3 id="pf-sec" style={{ fontSize: 16 }}>Sign-in and security</h3>
            <span className="hint">{platform ? 'You sign in with email and password.' : `You can sign in with email and password, or with ${INSTITUTE.short} ADFS. Your password is used only for email sign-in.`}</span></div>
          <div className="row wrap gap2">
            <button className="btn" onClick={() => setPw(true)}><KeyRound />Change password</button>
          </div>
          <span className="hint">Password last changed on Nov 2, 2026.</span>
        </section>
      </div>

      {pw && <ChangePassword email={p.email} onClose={() => setPw(false)} onDone={() => { setPw(false); toast('Password changed') }} />}
    </>
  )
}

function ChangePassword({ email, onClose, onDone }) {
  const [v, setV] = useState({ current: '', next: '', confirm: '' })
  const [showPw, setShowPw] = useState(false)
  const [tried, setTried] = useState(false)
  const local = email.split('@')[0].toLowerCase()
  const e = {}
  if (!v.current) e.current = 'Enter your current password.'
  if (v.next.length < 12) e.next = 'Use at least 12 characters.'
  else if (v.next.toLowerCase().includes(local)) e.next = 'Don’t use your email name in the password.'
  else if (v.next === v.current) e.next = 'Choose a password you haven’t used here.'
  if (v.confirm !== v.next) e.confirm = 'The passwords don’t match.'
  const show = tried ? e : {}
  const type = showPw ? 'text' : 'password'
  const submit = () => { setTried(true); if (!Object.keys(e).length) onDone() }
  const field = (k, label, hint) => (
    <div className="field">
      <label htmlFor={`cp-${k}`}>{label}</label>
      <input id={`cp-${k}`} className="input" type={type} autoComplete={k === 'current' ? 'current-password' : 'new-password'} value={v[k]} onChange={(x) => setV({ ...v, [k]: x.target.value })} aria-invalid={!!show[k]} />
      {show[k] ? <span className="field-err">{show[k]}</span> : hint && <span className="hint">{hint}</span>}
    </div>
  )
  return (
    <Modal title="Change password" sub="Use at least 12 characters." onClose={onClose}
      foot={<><button className="btn ghost" onClick={onClose}>Cancel</button><button className="btn primary" onClick={submit}><KeyRound />Change password</button></>}>
      {field('current', 'Current password')}
      {field('next', 'New password', 'At least 12 characters, and not your email name.')}
      {field('confirm', 'Confirm new password')}
      <div className="row spread">
        <button type="button" className="btn ghost sm" onClick={() => setShowPw((s) => !s)}>{showPw ? <EyeOff /> : <Eye />}{showPw ? 'Hide passwords' : 'Show passwords'}</button>
        <Link className="hint row gap1" to="/auth/forgot-password"><Mail size={12} />Forgot your current password?</Link>
      </div>
    </Modal>
  )
}

// Profile photo: PNG, JPG or WEBP up to 2 MB. Shown in the sidebar account chip and wherever the
// person's avatar appears. The app stores the file and serves it from its own storage, never a
// user-supplied URL.
function PhotoPicker({ role, name }) {
  const toast = useToast()
  const photo = usePhoto(role)
  const input = useRef(null)
  const [err, setErr] = useState('')
  const pick = (e) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    if (!PHOTO_TYPES.includes(f.type)) return setErr('Use a PNG, JPG or WEBP image.')
    if (f.size > PHOTO_MAX_MB * 1024 * 1024) return setErr(`Use an image up to ${PHOTO_MAX_MB} MB.`)
    setErr('')
    const r = new FileReader()
    r.onload = () => { setPhoto(role, String(r.result)); toast('Profile photo updated') }
    r.readAsDataURL(f)
  }
  return (
    <div className="stack" style={{ gap: 6, alignItems: 'center' }}>
      <button type="button" className="photo-pick" onClick={() => input.current?.click()} aria-label={photo ? 'Change profile photo' : 'Upload profile photo'} title={photo ? 'Change photo' : 'Upload photo'}>
        <Avatar lg name={name} src={photo} />
        <span className="photo-pick-badge"><Camera size={13} /></span>
      </button>
      <input ref={input} type="file" accept={PHOTO_TYPES.join(',')} onChange={pick} hidden />
      {photo && <button type="button" className="btn ghost sm" onClick={() => { setPhoto(role, null); toast('Profile photo removed') }}><Trash2 />Remove</button>}
      {err && <span className="field-err" role="alert">{err}</span>}
    </div>
  )
}
