import { useState } from 'react'
import { Link } from 'react-router-dom'
import { resetAdminPassword, verifyAdminPassword } from '../../config/admin.js'

export default function LoginPage({ initialError = '' }) {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState(initialError)
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setError('')
    setNotice('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (busy) return

    setBusy(true)
    setError('')
    const result = await verifyAdminPassword(email, password)
    setBusy(false)

    if (!result.ok) setError(result.error || 'Connexion impossible.')
  }

  const handleRecoverySubmit = async (event) => {
    event.preventDefault()
    if (busy) return

    setBusy(true)
    setError('')
    const result = await resetAdminPassword(email)
    setBusy(false)

    if (!result.ok) {
      setError(result.error || 'Impossible d’envoyer le lien de réinitialisation.')
      return
    }

    setNotice('Un lien de réinitialisation a été envoyé à votre adresse e-mail.')
    setMode('login')
  }

  const isRecovery = mode === 'recovery'

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <span className="admin-eyebrow">ZEINA'S HOUSE</span>
        <h1 className="admin-login-title">
          {isRecovery ? 'Mot de passe oublié' : 'Espace administrateur'}
        </h1>
        <p className="admin-login-desc">
          {isRecovery
            ? 'Recevez un lien pour choisir un nouveau mot de passe.'
            : 'Connectez-vous pour gérer les parfums.'}
        </p>

        {notice && <p className="admin-notice" role="status">{notice}</p>}

        <form
          className="admin-login-form"
          onSubmit={isRecovery ? handleRecoverySubmit : handleSubmit}
        >
          <label className="admin-field">
            <span className="admin-field-label">Adresse e-mail</span>
            <input
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                setError('')
              }}
              placeholder="Votre adresse e-mail"
              autoComplete="email"
              autoFocus
              required
            />
          </label>

          {!isRecovery && (
            <div className="admin-field admin-password-field">
              <label className="admin-field-label" htmlFor="admin-password">Mot de passe</label>
              <div className="admin-password-wrapper">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value)
                    setError('')
                  }}
                  placeholder="Saisissez votre mot de passe"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="admin-password-toggle"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                  aria-pressed={showPassword}
                >
                  {showPassword ? 'Masquer' : 'Afficher'}
                </button>
              </div>
            </div>
          )}

          {error && <p className="admin-form-error" role="alert">{error}</p>}

          <button type="submit" className="btn btn-primary admin-login-submit" disabled={busy}>
            {busy
              ? (isRecovery ? 'Envoi...' : 'Connexion...')
              : (isRecovery ? 'Envoyer le lien' : 'Se connecter')}
          </button>

          <button
            type="button"
            className="admin-text-link"
            onClick={() => switchMode(isRecovery ? 'login' : 'recovery')}
          >
            {isRecovery ? '← Retour à la connexion' : 'Mot de passe oublié ?'}
          </button>
        </form>

        <Link to="/" className="admin-back-link">← Retour au site</Link>
      </div>
    </div>
  )
}
