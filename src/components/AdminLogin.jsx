import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  resetAdminPassword,
  startAdminSession,
  verifyAdminPassword,
} from '../config/admin.js'
import { syncLocalCatalogue } from '../data/productStore.js'

export default function AdminLogin({ onSuccess }) {
  const [mode, setMode] = useState('login')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [recoveryCode, setRecoveryCode] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [error, setError] = useState('')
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
    const result = await verifyAdminPassword(password)
    setBusy(false)

    if (result.ok) {
      startAdminSession(result.token)
      void syncLocalCatalogue()
      onSuccess()
    } else {
      setError('Mot de passe incorrect. Veuillez réessayer.')
    }
  }

  const handleRecoverySubmit = async (event) => {
    event.preventDefault()
    if (busy) return

    if (!newPassword.trim()) {
      setError('Saisissez un nouveau mot de passe.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('Les deux mots de passe ne correspondent pas.')
      return
    }

    setBusy(true)
    setError('')
    const result = await resetAdminPassword(recoveryCode, newPassword)
    setBusy(false)

    if (!result.ok) {
      setError(result.error || 'Impossible de réinitialiser le mot de passe.')
      return
    }

    setPassword('')
    setRecoveryCode('')
    setNewPassword('')
    setConfirmPassword('')
    setShowNewPassword(false)
    setNotice('Mot de passe mis à jour. Vous pouvez maintenant vous connecter.')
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
            ? 'Saisissez votre code de récupération pour choisir un nouveau mot de passe.'
            : 'Connectez-vous pour gérer le catalogue de parfums.'}
        </p>

        {notice && (
          <p className="admin-notice" role="status">{notice}</p>
        )}

        {isRecovery ? (
          <form className="admin-login-form" onSubmit={handleRecoverySubmit}>
            <label className="admin-field">
              <span className="admin-field-label">Code de récupération</span>
              <input
                type="text"
                value={recoveryCode}
                onChange={(event) => {
                  setRecoveryCode(event.target.value)
                  setError('')
                }}
                placeholder="Votre code de récupération"
                autoComplete="off"
                autoFocus
                required
              />
            </label>

            <div className="admin-field admin-password-field">
              <label className="admin-field-label" htmlFor="new-admin-password">
                Nouveau mot de passe
              </label>
              <div className="admin-password-wrapper">
                <input
                  id="new-admin-password"
                  type={showNewPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(event) => {
                    setNewPassword(event.target.value)
                    setError('')
                  }}
                  placeholder="Choisissez un nouveau mot de passe"
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  className="admin-password-toggle"
                  onClick={() => setShowNewPassword((visible) => !visible)}
                  aria-label={showNewPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                  aria-pressed={showNewPassword}
                >
                  {showNewPassword ? 'Masquer' : 'Afficher'}
                </button>
              </div>
            </div>

            <label className="admin-field">
              <span className="admin-field-label">Confirmer le mot de passe</span>
              <input
                type="password"
                value={confirmPassword}
                onChange={(event) => {
                  setConfirmPassword(event.target.value)
                  setError('')
                }}
                placeholder="Résaisissez le nouveau mot de passe"
                autoComplete="new-password"
                required
              />
            </label>

            {error && (
              <p className="admin-form-error" role="alert">{error}</p>
            )}

            <button type="submit" className="btn btn-primary admin-login-submit" disabled={busy}>
              {busy ? 'Réinitialisation...' : 'Réinitialiser le mot de passe'}
            </button>

            <button
              type="button"
              className="admin-text-link"
              onClick={() => switchMode('login')}
            >
              ← Retour à la connexion
            </button>
          </form>
        ) : (
          <form className="admin-login-form" onSubmit={handleSubmit}>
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
                  autoFocus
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

            {error && (
              <p className="admin-form-error" role="alert">{error}</p>
            )}

            <button type="submit" className="btn btn-primary admin-login-submit" disabled={busy}>
              {busy ? 'Connexion...' : 'Se connecter'}
            </button>

            <button
              type="button"
              className="admin-text-link"
              onClick={() => switchMode('recovery')}
            >
              Mot de passe oublié ?
            </button>
          </form>
        )}

        <Link to="/" className="admin-back-link">← Retour au site</Link>
      </div>
    </div>
  )
}
