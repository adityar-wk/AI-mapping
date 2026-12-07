import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowRight, Building2, CheckCircle2, Eye, EyeOff, Info, KeyRound, LineChart, Lock, MessagesSquare,
  ShieldCheck, TriangleAlert, Workflow,
} from 'lucide-react'
import { useRole, HOME } from '../App'
import { PERSONAS } from '../data'
import { usePlatform } from './platform/store'

// Sign-in screens, the same as the app (ai-mapping-frontend app/auth/* + components/auth/*):
//   /auth/sign-in              institute email → institute found → email + password
//   /auth/activate             invitation: email → 6-digit code → choose password → done
//   /auth/forgot-password      same steps, "Reset your password"
//   /auth/super-admin/sign-in  platform staff: email + password
// Design prototype only: no real accounts. Any password signs in; the persona follows the email.
// ADFS sign-in is added here when the app's ADFS login is built.

const PRODUCT = 'Process Atlas'

const SCREEN = {
  institute: {
    badge: null,
    title: 'Welcome back',
    subtitle: 'Sign in with your institute email and password.',
    footnote: 'Your session ends after 30 minutes of inactivity.',
    headline: 'Map how your institution really works.',
    lead: 'Capture a process by talking it through, get it reviewed, and keep one approved version everyone trusts.',
    features: [
      [MessagesSquare, 'Capture by voice or chat', 'Describe the steps; the map builds as you talk.'],
      [ShieldCheck, 'Reviewed before it’s published', 'Supervisors approve every version.'],
      [Building2, 'Your institute’s own space', 'Each institute’s data is kept separate.'],
    ],
  },
  platform: {
    badge: 'Platform administration',
    title: 'Sign in to the platform',
    subtitle: 'For Process Atlas platform staff only.',
    footnote: 'Sign-in activity on this page is recorded.',
    headline: 'Run the platform behind every institute.',
    lead: 'Onboard institutes, connect their single sign-on, and keep an eye on usage, all from one console.',
    features: [
      [Building2, 'Onboard institutes', 'Details, email domains and admins.'],
      [KeyRound, 'Connect ADFS', 'Per-institute sign-on, with secrets kept encrypted.'],
      [LineChart, 'Watch usage', 'AI and storage use for each institute.'],
    ],
  },
}

const FLOW = {
  activation: {
    title: 'Activate your account',
    subtitle: 'Set your password using the email address your invitation was sent to.',
    codeSent: (email) => `If ${email} is waiting for activation, a code is on its way. It expires in 10 minutes. Already activated? Use Forgot password instead.`,
    passwordTitle: 'Choose your password',
    submit: 'Activate account',
    doneTitle: 'Your account is ready',
    doneBody: 'Sign in with your email and new password.',
  },
  reset: {
    title: 'Reset your password',
    subtitle: 'Enter your institutional email and we’ll send you a code.',
    codeSent: (email) => `If ${email} has an active account, a code is on its way. It expires in 10 minutes.`,
    passwordTitle: 'Choose a new password',
    submit: 'Reset password',
    doneTitle: 'Your password was changed',
    doneBody: 'You’ve been signed out everywhere. Sign in with your new password.',
  },
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const emailError = (v) => (!v.trim() ? 'Enter your email' : !EMAIL_RE.test(v.trim()) ? 'Enter a valid email' : '')
const PASSWORD_MIN = 12
const withEmail = (path, email) => (email ? `${path}?email=${encodeURIComponent(email)}` : path)

/* ── Layout: brand panel left (wide screens), form right ── */
function AuthLayout({ kind, title, subtitle, children }) {
  const c = SCREEN[kind]
  return (
    <div className="auth">
      <aside className="auth-brand">
        <span className="auth-blob a" aria-hidden /><span className="auth-blob b" aria-hidden />
        <div className="row gap3" style={{ position: 'relative' }}>
          <span className="auth-mark"><Workflow size={20} /></span>
          <span style={{ fontSize: 18, fontWeight: 600, letterSpacing: '-0.01em' }}>{PRODUCT}</span>
        </div>
        <div style={{ position: 'relative', maxWidth: 448 }}>
          <h2 className="auth-headline">{c.headline}</h2>
          <p className="auth-lead">{c.lead}</p>
          <ul className="auth-features">
            {c.features.map(([Icon, t, d]) => (
              <li key={t}><span className="auth-feature-icon"><Icon size={18} /></span><span className="stack" style={{ gap: 2 }}><b style={{ fontWeight: 500 }}>{t}</b><span className="auth-feature-text">{d}</span></span></li>
            ))}
          </ul>
        </div>
        <p className="auth-copy">© {new Date().getFullYear()} {PRODUCT}</p>
      </aside>

      <main className="auth-main">
        <div className="auth-card">
          <div className="auth-mobile-brand row gap2"><Workflow size={22} /><span>{PRODUCT}</span></div>
          {c.badge && <span className="auth-badge"><ShieldCheck size={14} />{c.badge}</span>}
          <h1 className="auth-title">{title ?? c.title}</h1>
          <p className="auth-subtitle">{subtitle ?? c.subtitle}</p>
          {children}
          <p className="auth-foot"><Lock size={12} />{c.footnote}</p>
        </div>
      </main>
    </div>
  )
}

/* ── Small form pieces (antd-like: large inputs, alerts) ── */
function Field({ id, label, error, hint, children }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children}
      {error ? <span className="field-err" role="alert">{error}</span> : hint && <span className="hint">{hint}</span>}
    </div>
  )
}

function PasswordInput({ id, value, onChange, autoComplete, autoFocus }) {
  const [show, setShow] = useState(false)
  return (
    <div className="auth-input-wrap">
      <input id={id} className="input auth-input" type={show ? 'text' : 'password'} value={value} autoComplete={autoComplete} autoFocus={autoFocus} maxLength={128}
        onChange={(e) => onChange(e.target.value)} />
      <button type="button" className="auth-input-suffix" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>{show ? <EyeOff size={16} /> : <Eye size={16} />}</button>
    </div>
  )
}

function Alert({ kind = 'info', children }) {
  const Icon = kind === 'error' ? TriangleAlert : kind === 'success' ? CheckCircle2 : Info
  return <div className={`auth-alert ${kind}`} role={kind === 'error' ? 'alert' : undefined}><Icon size={16} /><span>{children}</span></div>
}

/* ── Sign in (email + password), shared by institute and platform ── */
function SignInForm({ kind, email: fixedEmail, onChangeEmail, footer }) {
  const nav = useNavigate()
  const { setRole } = useRole()
  const [email, setEmail] = useState(fixedEmail || '')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const submit = (e) => {
    e.preventDefault()
    const errs = { email: emailError(email), password: password ? '' : 'Enter your password' }
    setErrors(errs)
    if (errs.email || errs.password) return
    setBusy(true)
    setTimeout(() => {
      // The persona follows the email (prototype); an unknown institute email signs in as a User.
      const persona = kind === 'platform' ? PERSONAS.superAdmin : Object.values(PERSONAS).find((p) => p.key !== 'superAdmin' && p.email === email.trim().toLowerCase()) || PERSONAS.user
      setRole(persona.key); nav(HOME[persona.key])
    }, 600)
  }
  return (
    <form className="stack gap4" noValidate onSubmit={submit}>
      <Field id="sign-in-email" label="Email" error={errors.email}>
        <div className="auth-input-wrap">
          <input id="sign-in-email" className="input auth-input" type="email" autoComplete="username" placeholder="name@institute.edu" value={email}
            readOnly={Boolean(fixedEmail)} autoFocus={!fixedEmail} onChange={(e) => setEmail(e.target.value)} />
          {fixedEmail && onChangeEmail && <button type="button" className="auth-input-suffix link" onClick={onChangeEmail}>Change</button>}
        </div>
      </Field>
      <Field id="sign-in-password" label="Password" error={errors.password}>
        <PasswordInput id="sign-in-password" value={password} onChange={setPassword} autoComplete="current-password" autoFocus={Boolean(fixedEmail)} />
      </Field>
      <button className="btn primary auth-btn" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      {footer}
    </form>
  )
}

/* /auth/sign-in — email first: the domain finds the institute, then email + password. */
export function SignIn() {
  const { institutes } = usePlatform()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [found, setFound] = useState(null) // { email, institute }

  const links = (e) => (
    <div className="auth-links">
      <Link to={withEmail('/auth/forgot-password', e)}>Forgot password?</Link>
      <span>Received an invitation email? <Link to={withEmail('/auth/activate', e)}>Activate your account</Link></span>
    </div>
  )

  const discover = (e) => {
    e.preventDefault()
    const err = emailError(email); setError(err)
    if (err) return
    go(email.trim())
  }
  // Prototype: never blocks. The domain picks the institute when it's known, otherwise University of Dallas.
  // (The app answers "Your institute isn't set up on GLR" / "…access to GLR is paused" here.)
  const go = (e) => {
    const domain = e.toLowerCase().split('@')[1]
    const inst = institutes.find((i) => i.domains.includes(domain)) || institutes[0]
    setFound({ email: e, institute: inst })
  }

  return (
    <AuthLayout kind="institute">
      {found ? (
        <div className="stack gap4">
          <div className="auth-institute"><Building2 size={18} color="var(--navy)" /><span className="stack" style={{ gap: 0, minWidth: 0 }}><b style={{ fontWeight: 500 }}>{found.institute.name}</b><span className="hint">Sign in with your email and password.</span></span></div>
          <SignInForm kind="institute" email={found.email} onChangeEmail={() => setFound(null)} footer={links(found.email)} />
        </div>
      ) : (
        <form className="stack gap4" noValidate onSubmit={discover}>
          <Field id="sign-in-email" label="Institutional email" error={error}>
            <input id="sign-in-email" className="input auth-input" type="email" autoFocus autoComplete="username" placeholder="name@institute.edu" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <button className="btn primary auth-btn" type="submit">Continue <ArrowRight /></button>
          <div className="auth-links"><span>Received an invitation email? <Link to="/auth/activate">Activate your account</Link></span></div>
          <DemoAccounts onPick={go} />
        </form>
      )}
    </AuthLayout>
  )
}

/* Prototype only (not in the app): one click picks each persona's email. */
function DemoAccounts({ onPick }) {
  return (
    <div className="auth-demo">
      <span className="hint">Design prototype: sign in as</span>
      <div className="row wrap gap1">
        {Object.values(PERSONAS).filter((p) => p.key !== 'superAdmin').map((p) => (
          <button key={p.key} type="button" className="chip" onClick={() => onPick(p.email)}>{p.role}</button>
        ))}
        <Link className="chip" to="/auth/super-admin/sign-in">Super Admin</Link>
      </div>
      <span className="hint">Any email and any password work.</span>
    </div>
  )
}

/* /auth/super-admin/sign-in */
export function SuperAdminSignIn() {
  return <AuthLayout kind="platform"><SignInForm kind="platform" /></AuthLayout>
}

/* Activate account and Forgot password: email → 6-digit code → new password → done. */
function CodeFlow({ purpose }) {
  const [qs] = useSearchParams()
  const copy = FLOW[purpose]
  const [step, setStep] = useState('email') // email | code | password | done
  const [email, setEmail] = useState(qs.get('email') || '')
  const [code, setCode] = useState('')
  const [pw, setPw] = useState({ password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [resent, setResent] = useState(false)

  const sendCode = (e) => {
    e.preventDefault()
    const err = emailError(email); setErrors({ email: err })
    if (!err) { setCode(''); setResent(false); setStep('code') }
  }
  const verify = (e) => {
    e.preventDefault()
    const err = /^\d{6}$/.test(code) ? '' : 'Enter the 6-digit code from the email'
    setErrors({ otp: err })
    if (!err) setStep('password')
  }
  const save = (e) => {
    e.preventDefault()
    const name = email.split('@')[0].toLowerCase()
    const errs = {
      password: pw.password.length < PASSWORD_MIN ? `Use at least ${PASSWORD_MIN} characters`
        : name.length >= 3 && pw.password.toLowerCase().includes(name) ? 'Don’t use your email name in the password' : '',
      confirm: !pw.confirm ? 'Enter the password again' : pw.confirm !== pw.password ? 'The passwords don’t match' : '',
    }
    setErrors(errs)
    if (!errs.password && !errs.confirm) setStep('done')
  }

  if (step === 'done') {
    return (
      <div className="stack gap4" style={{ alignItems: 'center', textAlign: 'center', padding: '8px 0' }}>
        <CheckCircle2 size={56} color="var(--approved)" />
        <h2 style={{ fontSize: 22 }}>{copy.doneTitle}</h2>
        <p className="ink2">{copy.doneBody}</p>
        <Link className="btn primary auth-btn" style={{ width: 'auto', padding: '0 24px' }} to="/auth/sign-in">Go to sign in</Link>
      </div>
    )
  }

  return (
    <div className="stack gap5">
      {step === 'email' && (
        <form className="stack gap4" noValidate onSubmit={sendCode}>
          <Field id="flow-email" label="Institutional email" error={errors.email} hint="We’ll email you a 6-digit code.">
            <input id="flow-email" className="input auth-input" type="email" autoFocus autoComplete="username" placeholder="name@institute.edu" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <button className="btn primary auth-btn" type="submit">Send code</button>
        </form>
      )}
      {step === 'code' && (
        <form className="stack gap4" noValidate onSubmit={verify}>
          <Alert>{copy.codeSent(email.trim())}</Alert>
          {resent && <Alert kind="success">A new code is on its way if your account can use it.</Alert>}
          <Field id="flow-code" label="6-digit code" error={errors.otp}>
            <input id="flow-code" className="input auth-input auth-code" inputMode="numeric" autoComplete="one-time-code" autoFocus maxLength={6} value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
          </Field>
          <button className="btn primary auth-btn" type="submit">Verify code</button>
          <div className="row spread wrap gap2 small">
            <button type="button" className="auth-link-btn" onClick={() => { setResent(true); setCode('') }}>Send a new code</button>
            <button type="button" className="auth-link-btn" onClick={() => { setStep('email'); setErrors({}) }}>Use a different email</button>
          </div>
        </form>
      )}
      {step === 'password' && (
        <form className="stack gap4" noValidate onSubmit={save}>
          <h2 style={{ fontSize: 17 }}>{copy.passwordTitle}</h2>
          <Field id="flow-password" label="New password" error={errors.password} hint="At least 12 characters. Don’t use your email name. A short sentence works well.">
            <PasswordInput id="flow-password" value={pw.password} autoFocus autoComplete="new-password" onChange={(v) => setPw((p) => ({ ...p, password: v }))} />
          </Field>
          <Field id="flow-confirm" label="Confirm new password" error={errors.confirm}>
            <PasswordInput id="flow-confirm" value={pw.confirm} autoComplete="new-password" onChange={(v) => setPw((p) => ({ ...p, confirm: v }))} />
          </Field>
          <button className="btn primary auth-btn" type="submit">{copy.submit}</button>
        </form>
      )}
      <Link className="small" to="/auth/sign-in">Back to sign in</Link>
    </div>
  )
}

export function Activate() {
  return <AuthLayout kind="institute" title={FLOW.activation.title} subtitle={FLOW.activation.subtitle}><CodeFlow key="activation" purpose="activation" /></AuthLayout>
}

export function ForgotPassword() {
  return <AuthLayout kind="institute" title={FLOW.reset.title} subtitle={FLOW.reset.subtitle}><CodeFlow key="reset" purpose="reset" /></AuthLayout>
}
