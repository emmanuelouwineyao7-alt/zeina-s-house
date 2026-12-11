import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { SearchIcon } from '../../components/Icons.jsx'
import ConfirmDialog from '../../components/ConfirmDialog.jsx'
import ProductForm from '../../components/ProductForm.jsx'
import { TAG_OPTIONS } from '../../config/admin.js'
import {
  createProduct,
  deleteProduct,
  resetProducts,
  updateProduct,
  uploadProductImage,
  useProducts,
} from '../../data/productStore.js'
import { formatPrice } from '../../utils/format.js'

const TAG_CLASSES = {
  luxury: 'tag-luxury',
  niche: 'tag-niche',
  oriental: 'tag-oriental',
}

export default function DashboardPage({ onLogout }) {
  const products = useProducts()
  const [search, setSearch] = useState('')
  const [tag, setTag] = useState('all')
  const [formMode, setFormMode] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [toast, setToast] = useState(null)

  const closeForm = useCallback(() => setFormMode(null), [])
  const closeConfirm = useCallback(() => setConfirm(null), [])

  useEffect(() => {
    if (!toast) return undefined
    const timeout = window.setTimeout(() => setToast(null), 3500)
    return () => window.clearTimeout(timeout)
  }, [toast])

  const stats = useMemo(() => {
    const countByTag = (value) => products.filter((item) => item.tag === value).length
    const total = products.length
    const average = total
      ? Math.round(products.reduce((sum, item) => sum + item.price, 0) / total)
      : 0

    return {
      total,
      average,
      luxury: countByTag('luxury'),
      niche: countByTag('niche'),
      oriental: countByTag('oriental'),
    }
  }, [products])

  const visibleProducts = useMemo(() => {
    const term = search.toLowerCase().trim()

    return [...products]
      .sort((a, b) => b.id - a.id)
      .filter((item) => {
        if (tag !== 'all' && item.tag !== tag) return false
        if (!term) return true

        return [item.name, item.brand, item.family, item.size, item.description]
          .filter(Boolean)
          .some((field) => String(field).toLowerCase().includes(term))
      })
  }, [products, search, tag])

  const handleFormSubmit = async (values, imageFile) => {
    try {
      const productValues = imageFile
        ? { ...values, image: await uploadProductImage(imageFile) }
        : values

      if (formMode?.product) {
        const updated = await updateProduct(formMode.product.id, productValues)
        setToast({
          message: `« ${updated?.name || 'Le produit'} » a été mis à jour.`,
          type: 'success',
        })
      } else {
        const created = await createProduct(productValues)
        setToast({
          message: `« ${created?.name || 'Le produit'} » a été ajouté au catalogue.`,
          type: 'success',
        })
      }
      setFormMode(null)
    } catch (error) {
      setToast({
        message: error?.message || 'Impossible d’enregistrer le produit.',
        type: 'error',
      })
    }
  }

  const handleConfirm = async () => {
    try {
      if (confirm?.type === 'delete') {
        await deleteProduct(confirm.product.id)
        setToast({
          message: `« ${confirm.product.name} » a été supprimé.`,
          type: 'success',
        })
      } else if (confirm?.type === 'reset') {
        await resetProducts()
        setToast({ message: 'Le catalogue a été réinitialisé.', type: 'success' })
      }
      setConfirm(null)
    } catch (error) {
      setToast({
        message: error?.message || 'Impossible d’effectuer cette action.',
        type: 'error',
      })
    }
  }

  const resetFilters = () => {
    setSearch('')
    setTag('all')
  }

  return (
    <div className="admin-page">
      <section className="admin-topbar">
        <div className="container admin-topbar-inner">
          <div>
            <span className="admin-eyebrow">ZEINA'S HOUSE</span>
            <h1 className="admin-page-title">Tableau de bord</h1>
            <p className="admin-page-subtitle">Gérez les parfums de votre catalogue.</p>
          </div>
          <div className="admin-topbar-actions">
            <Link to="/admin/administrateurs" className="admin-top-link">
              Gérer les administrateurs
            </Link>
            <Link to="/" className="admin-top-link">Voir le site</Link>
            <button type="button" className="admin-top-link" onClick={onLogout}>
              Déconnexion
            </button>
          </div>
        </div>
      </section>

      <div className="container admin-content">
        <div className="admin-stats">
          <div className="admin-stat-card">
            <span className="admin-stat-label">Total produits</span>
            <strong className="admin-stat-value">{stats.total}</strong>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-label">Prix moyen</span>
            <strong className="admin-stat-value">{formatPrice(stats.average)}</strong>
            <span className="admin-stat-hint">FCFA</span>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-label">Luxe</span>
            <strong className="admin-stat-value">{stats.luxury}</strong>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-label">Niche</span>
            <strong className="admin-stat-value">{stats.niche}</strong>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-label">Orient</span>
            <strong className="admin-stat-value">{stats.oriental}</strong>
          </div>
        </div>

        <section className="admin-panel">
          <div className="admin-panel-header">
            <div>
              <h2 className="admin-panel-title">Liste des produits</h2>
              <p className="admin-results-count">
                {visibleProducts.length} sur {products.length} produit{products.length > 1 ? 's' : ''}
              </p>
            </div>
            <div className="admin-panel-actions">
              <button
                type="button"
                className="btn btn-outline admin-reset-btn"
                onClick={() => setConfirm({ type: 'reset' })}
              >
                Réinitialiser
              </button>
              <button
                type="button"
                className="btn btn-primary admin-add-btn"
                onClick={() => setFormMode({ product: null })}
              >
                + Ajouter un produit
              </button>
            </div>
          </div>

          <div className="admin-toolbar">
            <div className="admin-search-wrapper">
              <SearchIcon className="admin-search-icon" />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Rechercher un nom, une marque, une famille..."
                aria-label="Rechercher un produit"
              />
            </div>
            <select
              className="admin-toolbar-select"
              value={tag}
              onChange={(event) => setTag(event.target.value)}
              aria-label="Filtrer par catégorie"
            >
              <option value="all">Toutes les catégories</option>
              {TAG_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>

          {visibleProducts.length === 0 ? (
            <div className="admin-empty">
              <p>Aucun produit ne correspond à votre recherche.</p>
              <button type="button" className="btn btn-outline" onClick={resetFilters}>
                Effacer les filtres
              </button>
            </div>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Produit</th>
                    <th>Famille</th>
                    <th>Contenance</th>
                    <th>Prix</th>
                    <th>Catégorie</th>
                    <th className="admin-actions-head">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleProducts.map((product) => (
                    <tr key={product.id}>
                      <td data-label="Produit">
                        <div className="admin-product-cell">
                          <img src={product.image} alt={`Flacon ${product.name}`} />
                          <div>
                            <strong>{product.name}</strong>
                            <span>{product.brand}</span>
                          </div>
                        </div>
                      </td>
                      <td data-label="Famille">{product.family}</td>
                      <td data-label="Contenance">{product.size}</td>
                      <td data-label="Prix" className="admin-price-cell">{formatPrice(product.price)} FCFA</td>
                      <td data-label="Catégorie">
                        <span className={`admin-tag ${TAG_CLASSES[product.tag] || 'tag-luxury'}`}>
                          {product.tagLabel}
                        </span>
                      </td>
                      <td data-label="Actions">
                        <div className="admin-row-actions">
                          <button
                            type="button"
                            className="admin-action-btn edit"
                            aria-label={`Modifier ${product.name}`}
                            title="Modifier"
                            onClick={() => setFormMode({ product })}
                          >
                            Modifier
                          </button>
                          <button
                            type="button"
                            className="admin-action-btn delete"
                            aria-label={`Supprimer ${product.name}`}
                            title="Supprimer"
                            onClick={() => setConfirm({ type: 'delete', product })}
                          >
                            Supprimer
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <p className="admin-storage-note">
          Les modifications sont enregistrées sur le serveur local (fichier partagé) et
          apparaissent dans le catalogue public. Sans serveur, elles restent dans ce navigateur.
        </p>
      </div>

      {formMode && (
        <ProductForm
          product={formMode.product}
          onSubmit={handleFormSubmit}
          onCancel={closeForm}
        />
      )}

      {confirm && (
        <ConfirmDialog
          title={confirm.type === 'delete' ? 'Supprimer ce produit ?' : 'Réinitialiser le catalogue ?'}
          message={
            confirm.type === 'delete'
              ? `« ${confirm.product.name} » sera retiré définitivement du catalogue.`
              : 'Toutes vos modifications seront effacées et les 20 produits d’origine restaurés.'
          }
          confirmLabel={confirm.type === 'delete' ? 'Supprimer' : 'Réinitialiser'}
          danger={confirm.type === 'delete'}
          onConfirm={handleConfirm}
          onCancel={closeConfirm}
        />
      )}

      {toast && (
        <div className={`admin-toast${toast.type === 'success' ? ' success' : ''}`} role="status">
          {toast.message}
        </div>
      )}
    </div>
  )
}
