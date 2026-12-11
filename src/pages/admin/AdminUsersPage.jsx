import { useState } from 'react'
import { Link } from 'react-router-dom'
import { createAdminUser } from '../../config/admin.js'

export default function AdminUsersPage({ onLogout }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (busy) return

    setBusy(true)
    setMessage('')
    setError('')

    if (password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères.')
      setBusy(false)
      return
    }

    if (password !== confirmPassword) {
      setError('Les deux mots de passe ne correspondent pas.')
      setBusy(false)
      return
    }

    try {
      await createAdminUser(email, password)
      setMessage(`Le compte administrateur de ${email.trim()} a été créé.`)
      setEmail('')
      setPassword('')
      setConfirmPassword('')
    } catch (createError) {
      setError(createError.message || 'Impossible de créer le compte administrateur.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="admin-page">
      <section className="admin-topbar">
        <div className="container admin-topbar-inner">
          <div>
            <span className="admin-eyebrow">ZEINA'S HOUSE</span>
            <h1 className="admin-page-title">Administrateurs</h1>
            <p className="admin-page-subtitle">
              Créez un compte qui pourra gérer les produits du catalogue.
            </p>
          </div>
          <div className="admin-topbar-actions">
            <Link to="/admin" className="admin-top-link">Retour au tableau de bord</Link>
            <button type="button" className="admin-top-link" onClick={onLogout}>
              Déconnexion
            </button>
          </div>
        </div>
      </section>

      <main className="container admin-content">
        <section className="admin-panel admin-users-panel">
          <div className="admin-panel-header">
            <div>
              <h2 className="admin-panel-title">Ajouter un administrateur</h2>
              <p className="admin-results-count">
                Définissez l’adresse e-mail et le mot de passe de son compte.
              </p>
            </div>
          </div>

          <form className="admin-create-admin-form" onSubmit={handleSubmit}>
            <label className="admin-field">
              <span className="admin-field-label">Adresse e-mail</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="nom@exemple.com"
                autoComplete="email"
                required
              />
            </label>

            <label className="admin-field">
              <span className="admin-field-label">Mot de passe initial</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="8 caractères minimum"
                autoComplete="new-password"
                minLength={8}
                required
              />
            </label>

            <label className="admin-field">
              <span className="admin-field-label">Confirmer le mot de passe</span>
              <input
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Répétez le mot de passe"
                autoComplete="new-password"
                minLength={8}
                required
              />
            </label>

            {message && <p className="admin-notice" role="status">{message}</p>}
            {error && <p className="admin-form-error" role="alert">{error}</p>}

            <button
              type="submit"
              className="btn btn-primary"
              disabled={busy}
            >
              {busy ? 'Création en cours...' : 'Créer le compte administrateur'}
            </button>
          </form>
        </section>
      </main>
    </div>
  )
}
