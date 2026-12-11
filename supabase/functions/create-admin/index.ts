import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Méthode non autorisée.' }, 405)
  }

  const authorization = request.headers.get('Authorization')
  const token = authorization?.replace(/^Bearer\s+/i, '')
  if (!token) {
    return jsonResponse({ error: 'Connexion administrateur requise.' }, 401)
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return jsonResponse({ error: 'Configuration Supabase incomplète.' }, 500)
  }

  const userClient = createClient(supabaseUrl, anonKey)
  const { data: userData, error: userError } = await userClient.auth.getUser(token)
  if (userError || !userData.user) {
    return jsonResponse({ error: 'Session administrateur invalide.' }, 401)
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  const { data: adminRecord, error: adminCheckError } = await adminClient
    .from('admin_users')
    .select('user_id')
    .eq('user_id', userData.user.id)
    .maybeSingle()

  if (adminCheckError) {
    return jsonResponse({ error: 'Impossible de vérifier les droits administrateur.' }, 500)
  }
  if (!adminRecord) {
    return jsonResponse({ error: 'Seul un administrateur peut créer un autre compte administrateur.' }, 403)
  }

  let email = ''
  let password = ''
  try {
    const body = await request.json()
    email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    password = typeof body.password === 'string' ? body.password : ''
  } catch {
    return jsonResponse({ error: 'Adresse e-mail ou mot de passe invalide.' }, 400)
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return jsonResponse({ error: 'Saisissez une adresse e-mail valide.' }, 400)
  }
  if (password.length < 8) {
    return jsonResponse({ error: 'Le mot de passe doit contenir au moins 8 caractères.' }, 400)
  }

  const { data: createdUser, error: createError } = await adminClient.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  })

  if (createError || !createdUser.user) {
    const message = createError?.message.includes('already been registered')
      ? 'Un compte existe déjà avec cette adresse e-mail.'
      : createError?.message || 'Supabase n’a pas créé le compte.'
    return jsonResponse({ error: message }, 400)
  }

  const { error: grantError } = await adminClient
    .from('admin_users')
    .insert({ user_id: createdUser.user.id })

  if (grantError) {
    const { error: rollbackError } = await adminClient.auth.admin.deleteUser(createdUser.user.id)
    if (rollbackError) {
      return jsonResponse({
        error: 'Le compte a été créé sans droits admin. Supprimez-le dans Supabase Auth puis réessayez.',
      }, 500)
    }
    return jsonResponse({ error: 'Impossible d’attribuer les droits admin; le compte a été annulé.' }, 500)
  }

  return jsonResponse({ ok: true })
})
