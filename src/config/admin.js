/**
 * Configuration de l'espace administrateur.
 *
 * La source de vérité est l'API sécurisée (base SQLite). En mode hors ligne,
 * on retombe sur le mot de passe enregistré dans le navigateur.
 */
const API_BASE = '/api'
const SESSION_VALUE = 'authenticated'

const DEFAULT_PASSWORD = 'admin123'
const DEFAULT_RECOVERY_CODE = 'zeinas2026'

export const ADMIN_SESSION_KEY = 'zeinas_admin_session'
const ADMIN_TOKEN_KEY = 'zeinas_admin_token'
const OFFLINE_PASSWORD_KEY = 'zeinas_admin_password'

export const TAG_OPTIONS = [
  { value: 'luxury', label: 'Luxe' },
  { value: 'niche', label: 'Niche' },
  { value: 'oriental', label: 'Orient' },
]

function getOfflinePassword() {
  try {
    return window.localStorage.getItem(OFFLINE_PASSWORD_KEY) || DEFAULT_PASSWORD
  } catch {
    return DEFAULT_PASSWORD
  }
}

function setOfflinePassword(password) {
  try {
    window.localStorage.setItem(OFFLINE_PASSWORD_KEY, password)
  } catch {
    // Mot de passe valable pour la session en cours uniquement.
  }
}

async function adminRequest(endpoint, payload) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  if (!response.ok) throw new Error('Serveur indisponible')
  return response.json()
}

export async function verifyAdminPassword(password) {
  const value = String(password ?? '').trim()

  try {
    const data = await adminRequest('/admin/login', { password: value })
    return { ok: data.ok === true, token: data.token || '' }
  } catch {
    return { ok: value === getOfflinePassword(), token: '' }
  }
}

export function getAdminToken() {
  try {
    return window.sessionStorage.getItem(ADMIN_TOKEN_KEY) || ''
  } catch {
    return ''
  }
}

export async function resetAdminPassword(recoveryCode, newPassword) {
  const code = String(recoveryCode ?? '').trim()
  const value = String(newPassword ?? '').trim()

  if (!value) {
    return { ok: false, error: 'Saisissez un nouveau mot de passe.' }
  }

  try {
    const data = await adminRequest('/admin/reset', {
      recoveryCode: code,
      newPassword: value,
    })
    return { ok: data.ok === true, error: data.error || '' }
  } catch {
    if (code !== DEFAULT_RECOVERY_CODE) {
      return { ok: false, error: 'Code de récupération incorrect.' }
    }
    setOfflinePassword(value)
    return { ok: true }
  }
}

export function isAdminAuthenticated() {
  try {
    return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === SESSION_VALUE
  } catch {
    return false
  }
}

export function startAdminSession(token = '') {
  try {
    window.sessionStorage.setItem(ADMIN_SESSION_KEY, SESSION_VALUE)
    window.sessionStorage.setItem(ADMIN_TOKEN_KEY, token)
  } catch {
    // Session impossible : la page reste connectée jusqu'au rechargement.
  }
}

export function signOutAdmin() {
  const token = getAdminToken()

  if (token) {
    fetch('/api/admin/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    }).catch(() => {})
  }

  try {
    window.sessionStorage.removeItem(ADMIN_SESSION_KEY)
    window.sessionStorage.removeItem(ADMIN_TOKEN_KEY)
  } catch {
    // Rien à nettoyer si le stockage est indisponible.
  }
}
