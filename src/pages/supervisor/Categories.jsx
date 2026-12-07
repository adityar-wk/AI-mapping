import { useState } from 'react'
import { Plus, Pencil, Trash2, CornerDownRight, FolderTree, Search } from 'lucide-react'
import { Topbar } from '../../App'
import { Modal, Empty, useToast } from '../../components/ui'
import { useCatalog, catalog, nameError, usage, NAME_MAX } from '../../store/catalog'

// Supervisor → Categories: the department's categories and sub categories. Authors pick one
// (and a sub category, when the category has any) before a process is created; reviewers and
// people searching use them to find processes. Renames apply to every process filed there.

const DEPT = 'Office of Sponsored Programs'

export default function Categories() {
  const toast = useToast()
  const { categories, processes } = useCatalog()
  const procs = processes.filter((p) => p.dept === DEPT)
  const [dlg, setDlg] = useState(null) // { kind: 'add' | 'rename' | 'delete', cat, sub }
  const [q, setQ] = useState('')
  const match = (s) => s.toLowerCase().includes(q.trim().toLowerCase())
  const shown = categories.filter((c) => !q.trim() || match(c.name) || c.subs.some((s) => match(s.name)))

  return (
    <>
      <Topbar title="Categories">
        <button className="btn primary" onClick={() => setDlg({ kind: 'add' })}><Plus />New category</button>
      </Topbar>
      <div className="page">
        <p className="lede muted">Categories and sub categories for {DEPT}. Authors choose one before they create a process, and everyone uses them to find processes.</p>
        <div className="row wrap gap2">
          <div className="search" style={{ width: 300 }}><Search /><input className="input" placeholder="Search categories" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search categories" /></div>
          <span className="hint num" style={{ marginLeft: 'auto' }}>{categories.length} categories · {categories.reduce((n, c) => n + c.subs.length, 0)} sub categories</span>
        </div>

        <div className="card">
          {categories.length === 0 && <Empty icon={<FolderTree />} title="No categories yet" body="Create the first category so authors can file their processes." action={<button className="btn primary sm" onClick={() => setDlg({ kind: 'add' })}><Plus />New category</button>} />}
          {categories.length > 0 && (
            <table className="table">
              <thead><tr><th>Name</th><th className="right">Processes</th><th className="actions" /></tr></thead>
              <tbody>
                {shown.length === 0 && <tr><td colSpan={3} className="muted" style={{ textAlign: 'center', padding: 32 }}>No categories match “{q}”.</td></tr>}
                {shown.flatMap((c) => [
                  <tr key={c.id}>
                    <td><div className="stack" style={{ gap: 2 }}><span className="t-title">{c.name}</span><span className="hint">{c.subs.length ? `${c.subs.length} sub categor${c.subs.length === 1 ? 'y' : 'ies'}` : 'No sub categories'}</span></div></td>
                    <td className="right num">{usage(procs, c.name)}</td>
                    <td className="actions"><span className="row gap1" style={{ justifyContent: 'flex-end' }}>
                      <button className="btn ghost sm" onClick={() => setDlg({ kind: 'add', cat: c })}><Plus />Sub category</button>
                      <button className="btn ghost sm icon" aria-label={`Rename ${c.name}`} title="Rename" onClick={() => setDlg({ kind: 'rename', cat: c })}><Pencil /></button>
                      <button className="btn ghost sm icon danger" aria-label={`Delete ${c.name}`} title="Delete" onClick={() => setDlg({ kind: 'delete', cat: c })}><Trash2 /></button>
                    </span></td>
                  </tr>,
                  ...c.subs.map((s) => (
                    <tr key={s.id} className="sub-row">
                      <td><span className="row gap2" style={{ paddingLeft: 18 }}><CornerDownRight size={14} color="var(--ink-4)" />{s.name}</span></td>
                      <td className="right num ink2">{usage(procs, c.name, s.name)}</td>
                      <td className="actions"><span className="row gap1" style={{ justifyContent: 'flex-end' }}>
                        <button className="btn ghost sm icon" aria-label={`Rename ${s.name}`} title="Rename" onClick={() => setDlg({ kind: 'rename', cat: c, sub: s })}><Pencil /></button>
                        <button className="btn ghost sm icon danger" aria-label={`Delete ${s.name}`} title="Delete" onClick={() => setDlg({ kind: 'delete', cat: c, sub: s })}><Trash2 /></button>
                      </span></td>
                    </tr>
                  )),
                ])}
              </tbody>
            </table>
          )}
        </div>
        <p className="hint">Renaming updates every process filed there. Deleting asks where its processes should go; nothing is deleted from the processes themselves.</p>
      </div>

      {dlg?.kind !== 'delete' && dlg && <NameDialog {...dlg} categories={categories} onClose={() => setDlg(null)} onDone={(m) => { setDlg(null); toast(m) }} />}
      {dlg?.kind === 'delete' && <DeleteDialog {...dlg} categories={categories} procs={procs} onClose={() => setDlg(null)} onDone={(m) => { setDlg(null); toast(m) }} />}
    </>
  )
}

function NameDialog({ kind, cat, sub, categories, onClose, onDone }) {
  const isSub = kind === 'add' ? !!cat : !!sub
  const current = kind === 'rename' ? (sub || cat).name : ''
  const [v, setV] = useState(current)
  const [tried, setTried] = useState(false)
  const siblings = (isSub ? cat.subs.map((s) => s.name) : categories.map((c) => c.name)).filter((n) => n !== current)
  const err = nameError(v, siblings)
  const what = isSub ? 'sub category' : 'category'
  const save = () => {
    setTried(true)
    if (err) return
    if (kind === 'add' && isSub) { catalog.addSub(cat.id, v); onDone(`Sub category added to ${cat.name}`) }
    else if (kind === 'add') { catalog.addCategory(v); onDone('Category added') }
    else if (sub) { catalog.renameSub(cat.id, sub.id, v); onDone('Sub category renamed') }
    else { catalog.renameCategory(cat.id, v); onDone('Category renamed') }
  }
  return (
    <Modal title={kind === 'add' ? `New ${what}` : `Rename ${what}`} sub={isSub ? `In ${cat.name}` : undefined} onClose={onClose}
      foot={<><button className="btn ghost" onClick={onClose}>Cancel</button><button className="btn primary" disabled={kind === 'rename' && v.trim() === current} onClick={save}>{kind === 'add' ? `Add ${what}` : 'Save'}</button></>}>
      <div className="field">
        <label htmlFor="cat-name">Name</label>
        <input id="cat-name" className="input" autoFocus value={v} maxLength={NAME_MAX + 10} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()} aria-invalid={tried && !!err} />
        {tried && err ? <span className="field-err">{err}</span> : <span className="hint">Up to {NAME_MAX} characters. {kind === 'rename' && 'Every process filed here shows the new name.'}</span>}
      </div>
    </Modal>
  )
}

function DeleteDialog({ cat, sub, categories, procs, onClose, onDone }) {
  const n = sub ? usage(procs, cat.name, sub.name) : usage(procs, cat.name)
  const others = sub ? cat.subs.filter((s) => s.id !== sub.id) : categories.filter((c) => c.id !== cat.id)
  const [moveTo, setMoveTo] = useState('')
  const name = (sub || cat).name
  // A category in use needs somewhere to move its processes; a sub category's processes can stay in the parent.
  const blocked = !sub && n > 0 && others.length === 0
  const ok = !blocked && (sub || n === 0 || moveTo)
  const confirm = () => {
    if (sub) { catalog.deleteSub(cat.id, sub.id, moveTo); onDone(`${name} deleted`) }
    else { catalog.deleteCategory(cat.id, moveTo); onDone(`${name} deleted`) }
  }
  return (
    <Modal title={`Delete ${name}?`} sub={sub ? `Sub category of ${cat.name}` : cat.subs.length ? `Its ${cat.subs.length} sub categor${cat.subs.length === 1 ? 'y is' : 'ies are'} deleted too.` : undefined} onClose={onClose}
      foot={<><button className="btn ghost" onClick={onClose}>Cancel</button><button className="btn danger solid" disabled={!ok} onClick={confirm}><Trash2 />Delete</button></>}>
      {n === 0 && <p className="ink2">No processes are filed here, so nothing else changes.</p>}
      {blocked && <div className="notice err"><span>{n} process{n === 1 ? ' is' : 'es are'} filed here and there’s no other category to move {n === 1 ? 'it' : 'them'} to. Create another category first.</span></div>}
      {n > 0 && !blocked && (
        <div className="field">
          <label htmlFor="cat-move">Move its {n} process{n === 1 ? '' : 'es'} to</label>
          <select id="cat-move" className="select" value={moveTo} onChange={(e) => setMoveTo(e.target.value)}>
            <option value="">{sub ? `${cat.name} (no sub category)` : 'Choose a category'}</option>
            {others.map((o) => <option key={o.id} value={o.name}>{sub ? `${cat.name} › ${o.name}` : o.name}</option>)}
          </select>
          <span className="hint">Approved versions keep their content; only where they’re filed changes.</span>
        </div>
      )}
    </Modal>
  )
}
