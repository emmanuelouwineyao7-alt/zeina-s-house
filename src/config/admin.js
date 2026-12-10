import {
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth'
import { auth, firebaseConfigured } from './firebase.js'

export const TAG_OPTIONS = [
  { value: 'luxury', label: 'Luxe' },
  { value: 'niche', label: 'Niche' },
  { value: 'oriental', label: 'Orient' },
]

function getAuthError(error) {
  if (error?.code === 'auth/invalid-credential') {
    return 'E-mail ou mot de passe incorrect.'
  }
  if (error?.code === 'auth/operation-not-allowed') {
    return 'Activez la connexion par e-mail et mot de passe dans Firebase.'
  }
  if (error?.code === 'auth/network-request-failed') {
    return 'Firebase est inaccessible. Vérifiez votre connexion Internet.'
  }
  if (error?.code === 'auth/too-many-requests') {
    return 'Trop de tentatives. Réessayez plus tard.'
  }
  return 'Impossible de se connecter à Firebase. Vérifiez la configuration du projet.'
}

export async function verifyAdminPassword(email, password) {
  if (!firebaseConfigured) {
    return { ok: false, error: 'La configuration Firebase du site est manquante.' }
  }

  try {
    await signInWithEmailAndPassword(auth, email.trim(), password)
    return { ok: true }
  } catch (error) {
    return { ok: false, error: getAuthError(error) }
  }
}

export async function resetAdminPassword(email) {
  if (!firebaseConfigured) {
    return { ok: false, error: 'La configuration Firebase du site est manquante.' }
  }

  try {
    await sendPasswordResetEmail(auth, email.trim())
    return { ok: true }
  } catch (error) {
    return { ok: false, error: getAuthError(error) }
  }
}

export function watchAdminSession(onChange, onError) {
  if (!auth) {
    onChange(null)
    return () => {}
  }

  return onAuthStateChanged(auth, onChange, onError)
}

export async function signOutAdmin() {
  if (auth) await signOut(auth)
}
