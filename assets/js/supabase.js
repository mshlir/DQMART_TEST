// ============================================================
// KONFIGURASI SUPABASE — ganti dengan milik Anda
// Dashboard: https://supabase.com/dashboard → Settings → API
// ============================================================
const SUPABASE_URL = 'https://yyhunkjbbtfjyztrykug.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl5aHVua2piYnRmanl6dHJ5a3VnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY1MTI2MDcsImV4cCI6MjA5MjA4ODYwN30.69QotqK1CDdJQnWDiLj1gC7UI-Su5t9vAvms4LJfIXE'

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

// ─── Auth helpers ─────────────────────────────────────────────
export async function getUser() {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data: profile } = await supabase
    .from('profiles').select('*').eq('id', user.id).single()
  return profile ? { ...user, ...profile } : user
}

export async function requireAuth() {
  const user = await getUser()
  if (!user) { window.location.href = '/login'; return null }
  return user
}

export async function requireAdmin() {
  const user = await requireAuth()
  if (!user) return null
  if (user.role !== 'admin') { window.location.href = '/'; return null }
  return user
}

export async function logout() {
  await supabase.auth.signOut()
  window.location.href = '/login'
}

// ─── Utilities ────────────────────────────────────────────────
export const fmt = {
  rupiah: (n) => 'Rp ' + Number(n).toLocaleString('id-ID'),
  date:   (d) => d ? new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '',
  dateShort: (d) => d ? new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '',
  ago:    (d) => {
    const s = (Date.now() - new Date(d)) / 1000
    if (s < 60) return 'baru saja'
    if (s < 3600) return Math.floor(s/60) + ' menit lalu'
    if (s < 86400) return Math.floor(s/3600) + ' jam lalu'
    return Math.floor(s/86400) + ' hari lalu'
  },
  slug: (t) => t.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

export function toast(msg, type = 'success') {
  const el = document.createElement('div')
  el.className = `toast toast-${type}`
  el.textContent = msg
  document.body.appendChild(el)
  setTimeout(() => el.remove(), 3500)
}
