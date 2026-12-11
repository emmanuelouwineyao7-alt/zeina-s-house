import { supabase, supabaseConfigured } from './supabase.js'

export const TAG_OPTIONS = [
  { value: 'luxury', label: 'Luxe' },
  { value: 'niche', label: 'Niche' },
  { value: 'oriental', label: 'Orient' },
]

function getAuthError(error) {
  if (error?.message?.includes('Invalid login credentials')) {
    return 'E-mail ou mot de passe incorrect.'
  }
  if (error?.message?.includes('Email not confirmed')) {
    return 'Confirmez votre adresse e-mail avant de vous connecter.'
  }
  if (error?.message?.includes('fetch')) {
    return 'Supabase est inaccessible. Vérifiez votre connexion Internet.'
  }
  return error?.message || 'Connexion Supabase impossible. Vérifiez la configuration.'
}

export async function verifyAdminPassword(email, password) {
  if (!supabaseConfigured) {
    return { ok: false, error: 'La configuration Supabase du site est manquante.' }
  }

  const { error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  })

  return error ? { ok: false, error: getAuthError(error) } : { ok: true }
}

export async function resetAdminPassword(email) {
  if (!supabaseConfigured) {
    return { ok: false, error: 'La configuration Supabase du site est manquante.' }
  }

  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: `${window.location.origin}${import.meta.env.BASE_URL}#/admin`,
  })

  return error ? { ok: false, error: getAuthError(error) } : { ok: true }
}

export async function createAdminUser(email, password) {
  if (!supabaseConfigured || !supabase) {
    throw new Error('La configuration Supabase du site est manquante.')
  }

  const { data, error } = await supabase.functions.invoke('create-admin', {
    body: { email: email.trim(), password },
  })

  if (error) {
    if (error.context instanceof Response) {
      const response = await error.context.json()
      throw new Error(response.error || error.message)
    }
    throw new Error(error.message || 'Impossible de créer le compte administrateur.')
  }

  if (!data?.ok) {
    throw new Error(data?.error || 'Impossible de créer le compte administrateur.')
  }
}

export function watchAdminSession(onChange, onError) {
  if (!supabase) {
    onChange(null)
    return () => {}
  }

  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    onChange(session?.user || null)
  })

  supabase.auth.getSession().then(({ data: sessionData, error }) => {
    if (error) {
      onError(error)
      return
    }
    onChange(sessionData.session?.user || null)
  })

  return () => data.subscription.unsubscribe()
}

export async function signOutAdmin() {
  if (!supabase) return

  const { error } = await supabase.auth.signOut()
  if (error) throw new Error(getAuthError(error))
}
