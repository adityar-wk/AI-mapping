// Shared in-memory state for categories and process sharing (design prototype only — no backend).
// Categories: created, renamed and deleted by the department's Supervisors; picked by authors before
// a process is created. Shares: a Supervisor gives named people view access to an approved process.
import { useSyncExternalStore } from 'react'
import { CATEGORY_TREE, SHARES, PROCESSES } from '../data'

let state = { categories: CATEGORY_TREE, shares: SHARES, processes: PROCESSES }
const listeners = new Set()
const emit = () => listeners.forEach((l) => l())
const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l) }
const set = (patch) => { state = { ...state, ...patch }; emit() }

export const useCatalog = () => useSyncExternalStore(subscribe, () => state)

export const NAME_MAX = 60
const norm = (s) => s.trim().replace(/\s+/g, ' ')
const today = () => new Date().toISOString().slice(0, 10)

/** Returns an error message, or '' when the name can be used. `siblings` are the names at the same level. */
export function nameError(raw, siblings) {
  const v = norm(raw)
  if (!v) return 'Enter a name.'
  if (v.length > NAME_MAX) return `Use ${NAME_MAX} characters or fewer.`
  if (siblings.some((s) => s.toLowerCase() === v.toLowerCase())) return 'That name is already used here.'
  return ''
}

/** How many processes are filed under a category, or under one of its sub categories. */
export const usage = (processes, cat, sub) => processes.filter((p) => p.category === cat && (!sub || p.subcategory === sub)).length

export const catalog = {
  addCategory(name) { set({ categories: [...state.categories, { id: `c-${Date.now()}`, name: norm(name), subs: [] }] }) },
  renameCategory(id, name) {
    const old = state.categories.find((c) => c.id === id).name
    set({
      categories: state.categories.map((c) => (c.id === id ? { ...c, name: norm(name) } : c)),
      processes: state.processes.map((p) => (p.category === old ? { ...p, category: norm(name) } : p)),
    })
  },
  /** Deletes a category. Processes filed under it move to `moveTo` (a category name, required when any exist). */
  deleteCategory(id, moveTo) {
    const old = state.categories.find((c) => c.id === id).name
    set({
      categories: state.categories.filter((c) => c.id !== id),
      processes: state.processes.map((p) => (p.category === old ? { ...p, category: moveTo, subcategory: undefined } : p)),
    })
  },
  addSub(catId, name) { set({ categories: state.categories.map((c) => (c.id === catId ? { ...c, subs: [...c.subs, { id: `s-${Date.now()}`, name: norm(name) }] } : c)) }) },
  renameSub(catId, subId, name) {
    const cat = state.categories.find((c) => c.id === catId)
    const old = cat.subs.find((s) => s.id === subId).name
    set({
      categories: state.categories.map((c) => (c.id === catId ? { ...c, subs: c.subs.map((s) => (s.id === subId ? { ...s, name: norm(name) } : s)) } : c)),
      processes: state.processes.map((p) => (p.category === cat.name && p.subcategory === old ? { ...p, subcategory: norm(name) } : p)),
    })
  },
  /** Deletes a sub category; its processes stay in the parent category, or move to sub category `moveTo`. */
  deleteSub(catId, subId, moveTo) {
    const cat = state.categories.find((c) => c.id === catId)
    const old = cat.subs.find((s) => s.id === subId).name
    set({
      categories: state.categories.map((c) => (c.id === catId ? { ...c, subs: c.subs.filter((s) => s.id !== subId) } : c)),
      processes: state.processes.map((p) => (p.category === cat.name && p.subcategory === old ? { ...p, subcategory: moveTo || undefined } : p)),
    })
  },
  share(processId, userIds, by) {
    const cur = state.shares[processId] || []
    const add = userIds.filter((u) => !cur.some((s) => s.userId === u)).map((userId) => ({ userId, by, at: today() }))
    set({ shares: { ...state.shares, [processId]: [...cur, ...add] } })
  },
  unshare(processId, userId) { set({ shares: { ...state.shares, [processId]: (state.shares[processId] || []).filter((s) => s.userId !== userId) } }) },
}
