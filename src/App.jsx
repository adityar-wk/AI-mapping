import { createContext, useContext, useState } from 'react'
import { Routes, Route, Navigate, NavLink, Outlet, Link, useNavigate, useLocation } from 'react-router-dom'
import {
  FileStack, Plus, Inbox, LayoutDashboard, Users, Building2, ShieldCheck, KeyRound,
  Landmark, BarChart3, SlidersHorizontal, Bell, ChevronRight, LogOut, FlaskConical, FolderKanban, UserCog,
  Search, Share2, FolderTree,
} from 'lucide-react'
import { PERSONAS, VISIBLE_PERSONAS, HIDDEN_PERSONAS, INSTITUTE, NOTIFICATIONS } from './data'
import { Avatar, ToastHost } from './components/ui'
import { usePhoto } from './store/profile'
import NotificationBell from './components/Notifications'

import { SignIn, SuperAdminSignIn, Activate, ForgotPassword } from './pages/Auth'
import Home from './pages/user/Home'
import Capture from './pages/user/Capture'
import Extraction from './pages/user/Extraction'
import Editor from './pages/Editor'
import ProcessView from './pages/ProcessView'
import Queue from './pages/supervisor/Queue'
import DeptDashboard from './pages/dept/Dashboard'
import People from './pages/dept/People'
import InstOverview from './pages/inst/Overview'
import DeptAdmins from './pages/inst/Admins'
import Institutes from './pages/platform/Institutes'
import InstituteDetail from './pages/platform/InstituteDetail'
import Usage from './pages/platform/Usage'
import UserManagement from './pages/platform/UserManagement'
import Categories from './pages/supervisor/Categories'
import Shared from './pages/user/Shared'
import Profile from './pages/Profile'

const RoleCtx = createContext(null)
export const useRole = () => useContext(RoleCtx)

export const HOME = {
  user: '/home', supervisor: '/reviews', deptAdmin: '/dept', instAdmin: '/institute', superAdmin: '/platform',
}

// Department Admins, Supervisors and Users can create processes; Institute Admins can't (app:
// PROCESS_AUTHOR_ROLES, decision 1 Dec 2026, TEMPORARY until the product team confirms). "Work" is the last section.
const WORK = (count) => ({ label: 'Work', items: [
  { to: '/home', icon: FileStack, label: 'My processes', count },
  { to: '/capture/new', icon: Plus, label: 'New process' },
  { to: '/shared', icon: Share2, label: 'Shared with me' },
] })

const NAV = {
  user: [WORK(4)],
  supervisor: [
    { label: 'Review', items: [
      { to: '/reviews', icon: Inbox, label: 'Review queue', count: 3 },
      { to: '/department-processes', icon: FolderKanban, label: 'Department processes' },
      { to: '/categories', icon: FolderTree, label: 'Categories' },
    ] },
    WORK(),
  ],
  deptAdmin: [
    { label: 'Office of Sponsored Programs', items: [
      { to: '/dept', icon: LayoutDashboard, label: 'Department summary', end: true },
      { to: '/dept/people', icon: Users, label: 'Users & supervisors' },
    ] },
    WORK(),
  ],
  instAdmin: [
    { label: 'Institute', items: [
      { to: '/institute', icon: LayoutDashboard, label: 'Overview & departments', end: true },
      { to: '/institute/admins', icon: UserCog, label: 'Department admins' },
    ] },
  ],
  superAdmin: [
    { label: 'Platform', items: [
      { to: '/platform', icon: Landmark, label: 'Institutes', end: true, also: '/platform/institutes' },
      { to: '/platform/users', icon: UserCog, label: 'User management' },
      { to: '/platform/usage', icon: BarChart3, label: 'Usage by institute' },
    ] },
  ],
}

function Shell() {
  const { role, setRole } = useRole()
  const { pathname } = useLocation()
  const p = PERSONAS[role]
  const nav = useNavigate()
  const photo = usePhoto(role)
  return (
    <div className="shell">
      <aside className="side">
        <div className="brand">
          <div className="brand-mark">UD</div>
          <div className="stack">
            <span className="brand-name">Process Atlas</span>
            <span className="brand-sub">{role === 'superAdmin' ? 'Platform administration' : INSTITUTE.name}</span>
          </div>
        </div>

        {(role === 'user' || role === 'supervisor' || role === 'deptAdmin') && (
          <label className="side-search">
            <Search />
            <input placeholder="Search processes" aria-label="Search processes" />
          </label>
        )}

        {NAV[role].map((g) => (
          <nav key={g.label} className="nav-group" aria-label={g.label}>
            <div className="nav-label">{g.label}</div>
            {g.items.map((it) => (
              <NavLink key={it.to} to={it.to} end={it.end} className={({ isActive }) => `nav-item ${isActive || (it.also && pathname.startsWith(it.also)) ? 'active' : ''}`}>
                <it.icon />{it.label}{it.count != null && <span className="nav-count">{it.count}</span>}
              </NavLink>
            ))}
          </nav>
        ))}

        <div className="side-foot">
          <div className="persona-switch">
            <span className="hint row" style={{ gap: 6 }}><FlaskConical size={13} />View as persona</span>
            <select className="select" value={role} onChange={(e) => { setRole(e.target.value); nav(HOME[e.target.value]) }} aria-label="Switch persona">
              {VISIBLE_PERSONAS.map((x) => <option key={x.key} value={x.key}>{x.role} — {x.name}</option>)}
            </select>
          </div>
          {/* Photo + name opens My profile (every role). Sign out sits beside it. */}
          <div className="account-row">
            <button className={`tenant-chip row gap2 ${pathname === '/profile' ? 'on' : ''}`} onClick={() => nav('/profile')} title="My profile" aria-label={`My profile: ${p.name}`}
              style={{ border: 0, cursor: 'pointer', flexDirection: 'row', textAlign: 'left' }}>
              <Avatar name={p.name} src={photo} />
              <div className="stack grow" style={{ lineHeight: 1.25, minWidth: 0 }}>
                <span style={{ fontWeight: 600, fontSize: 13 }}>{p.name}</span>
                <span className="hint" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.role}</span>
              </div>
            </button>
            <button className="btn ghost icon sm" onClick={() => nav(role === 'superAdmin' ? '/auth/super-admin/sign-in' : '/auth/sign-in')} aria-label="Sign out" title="Sign out"><LogOut /></button>
          </div>
        </div>
      </aside>
      <div className="main"><Outlet /></div>
    </div>
  )
}

export function Topbar({ crumbs = [], title, children, wide }) {
  const { role } = useRole()
  const notes = NOTIFICATIONS[role] || null
  return (
    <>
    <header className={`topbar ${wide ? 'wide' : ''}`}>
      <div className="topbar-inner">
      <div className="crumbs">
        {crumbs.map((c, i) => (
          <span key={i} className="row" style={{ gap: 8, minWidth: 0 }}>
            {i > 0 && <ChevronRight size={14} />}
            {c.to ? <Link to={c.to}>{c.label}</Link> : <span className="here">{c.label}</span>}
          </span>
        ))}
      </div>
      <div className="topbar-right">
        {children}
        {notes && <NotificationBell items={notes} />}
      </div>
      </div>
    </header>
    {/* page title sits on the canvas, aligned with the content column */}
    {title && <div className={`page-title ${wide ? 'wide' : ''}`}><h1 className="top-title">{title}</h1></div>}
    </>
  )
}

export default function App() {
  const [role, setRoleState] = useState(() => {
    try { const r = localStorage.getItem('pa-role'); return r && !HIDDEN_PERSONAS.includes(r) ? r : 'user' } catch { return 'user' }
  })
  const setRole = (r) => { setRoleState(r); try { localStorage.setItem('pa-role', r) } catch { /* private mode */ } }
  return (
    <RoleCtx.Provider value={{ role, setRole }}>
      <ToastHost>
        <Routes>
          {/* Sign-in screens, same paths as the app (app/auth/*) */}
          <Route path="/auth/sign-in" element={<SignIn />} />
          <Route path="/auth/activate" element={<Activate />} />
          <Route path="/auth/forgot-password" element={<ForgotPassword />} />
          <Route path="/auth/super-admin/sign-in" element={<SuperAdminSignIn />} />
          <Route path="/login" element={<Navigate to="/auth/sign-in" replace />} />
          <Route element={<Shell />}>
            <Route path="/" element={<Navigate to={HOME[role]} replace />} />
            <Route path="/home" element={<Home />} />
            <Route path="/capture/new" element={<Capture />} />
            <Route path="/capture/:id/extraction" element={<Extraction />} />
            <Route path="/process/:id/edit" element={<Editor mode="author" />} />
            <Route path="/review/:id" element={<Editor mode="review" />} />
            <Route path="/process/:id" element={<ProcessView />} />
            <Route path="/department-processes" element={<Queue tab="all" />} />
            <Route path="/reviews" element={<Queue tab="queue" />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/shared" element={<Shared />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/dept" element={<DeptDashboard />} />
            <Route path="/dept/people" element={<People />} />
            <Route path="/institute" element={<InstOverview />} />
            <Route path="/institute/departments" element={<Navigate to="/institute" replace />} />
            <Route path="/institute/admins" element={<DeptAdmins />} />
            <Route path="/platform" element={<Institutes />} />
            <Route path="/platform/institutes/:id" element={<InstituteDetail />} />
            <Route path="/platform/institutes/:id/:tab" element={<InstituteDetail />} />
            <Route path="/platform/usage" element={<Usage />} />
            <Route path="/platform/users" element={<UserManagement />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </ToastHost>
    </RoleCtx.Provider>
  )
}
