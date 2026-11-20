/**
 * Configuration de l'espace administrateur.
 *
 * Attention : cette protection est volontairement simple. Sans backend, le mot
 * de passe est visible dans le code et la session est stockée dans le
 * navigateur. Elle empêche une navigation accidentelle, elle ne constitue pas
 * une sécurité réelle.
 */
export const ADMIN_PASSWORD = 'admin123'

/** Code secret à connaître pour réinitialiser le mot de passe en cas d'oubli. */
export const ADMIN_RECOVERY_CODE = 'zeinas2026'

export const ADMIN_SESSION_KEY = 'zeinas_admin_session'

export const ADMIN_PASSWORD_KEY = 'zeinas_admin_password'

export const TAG_OPTIONS = [
  { value: 'luxury', label: 'Luxe' },
  { value: 'niche', label: 'Niche' },
  { value: 'oriental', label: 'Orient' },
]

const SESSION_VALUE = 'authenticated'

export function isAdminAuthenticated() {
  try {
    return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === SESSION_VALUE
  } catch {
    return false
  }
}

/** Mot de passe personnalisé enregistré après une réinitialisation, sinon le mot de passe par défaut. */
export function getAdminPassword() {
  try {
    return window.localStorage.getItem(ADMIN_PASSWORD_KEY) || ADMIN_PASSWORD
  } catch {
    return ADMIN_PASSWORD
  }
}

export function setAdminPassword(password) {
  try {
    window.localStorage.setItem(ADMIN_PASSWORD_KEY, password)
  } catch {
    // Le mot de passe reste valable pour la session en cours si le stockage est indisponible.
  }
}

export function signInAdmin(password) {
  if (String(password).trim() !== getAdminPassword()) return false

  try {
    window.sessionStorage.setItem(ADMIN_SESSION_KEY, SESSION_VALUE)
  } catch {
    // Session impossible (mode privé, stockage désactivé) : on accepte quand même
    // la connexion pour la durée de la page.
  }
  return true
}

export function signOutAdmin() {
  try {
    window.sessionStorage.removeItem(ADMIN_SESSION_KEY)
  } catch {
    // Rien à nettoyer si le stockage est indisponible.
  }
}
