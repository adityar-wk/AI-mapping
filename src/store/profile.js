// Profile photo per persona (design prototype only). Kept in localStorage so it survives a reload;
// in the app the photo is uploaded to storage and the user record holds its URL.
import { useSyncExternalStore } from 'react'

const key = (role) => `pa-photo-${role}`
const listeners = new Set()
const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l) }
const read = (role) => { try { return localStorage.getItem(key(role)) || null } catch { return null } }

export const usePhoto = (role) => useSyncExternalStore(subscribe, () => read(role))

export const PHOTO_TYPES = ['image/png', 'image/jpeg', 'image/webp']
export const PHOTO_MAX_MB = 2

export function setPhoto(role, dataUrl) {
  try { if (dataUrl) localStorage.setItem(key(role), dataUrl); else localStorage.removeItem(key(role)) } catch { /* private mode */ }
  listeners.forEach((l) => l())
}
