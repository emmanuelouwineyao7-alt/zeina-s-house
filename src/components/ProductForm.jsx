import { useEffect, useState } from 'react'
import { TAG_OPTIONS } from '../config/admin.js'
import { FAMILIES, PRODUCT_IMAGE_OPTIONS } from '../data/perfumes.js'

const emptyForm = {
  name: '',
  brand: '',
  family: FAMILIES[0],
  size: '100ml',
  price: '',
  image: PRODUCT_IMAGE_OPTIONS[0].value,
  tag: TAG_OPTIONS[0].value,
  description: '',
}

const toFormState = (product) => {
  if (!product) return emptyForm

  return {
    name: product.name ?? '',
    brand: product.brand ?? '',
    family: product.family ?? FAMILIES[0],
    size: product.size ?? '',
    price: String(product.price ?? ''),
    image: product.image ?? PRODUCT_IMAGE_OPTIONS[0].value,
    tag: product.tag ?? TAG_OPTIONS[0].value,
    description: product.description ?? '',
  }
}

const validate = (form) => {
  const errors = {}

  if (!form.name.trim()) errors.name = 'Le nom est obligatoire.'
  if (!form.brand.trim()) errors.brand = 'La marque est obligatoire.'
  if (!FAMILIES.includes(form.family)) errors.family = 'Choisissez une famille valide.'
  if (!form.size.trim()) errors.size = 'La taille est obligatoire.'
  if (!Number.isFinite(Number(form.price)) || Number(form.price) <= 0) {
    errors.price = 'Saisissez un prix supérieur à 0.'
  }
  if (!form.image.trim()) errors.image = 'Choisissez une image.'
  if (!TAG_OPTIONS.some((option) => option.value === form.tag)) {
    errors.tag = 'Choisissez une catégorie valide.'
  }

  return errors
}

export default function ProductForm({ product, onSubmit, onCancel }) {
  const [form, setForm] = useState(() => toFormState(product))
  const [errors, setErrors] = useState({})

  const setField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onCancel()
    }

    document.addEventListener('keydown', onKeyDown)
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = ''
    }
  }, [onCancel])

  const handleSubmit = (event) => {
    event.preventDefault()

    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    onSubmit({
      name: form.name.trim(),
      brand: form.brand.trim(),
      family: form.family,
      size: form.size.trim(),
      price: Number(form.price),
      image: form.image,
      tag: form.tag,
      tagLabel: TAG_OPTIONS.find((option) => option.value === form.tag).label,
      description: form.description.trim(),
    })
  }

  const fieldClass = (field) => `admin-field${errors[field] ? ' has-error' : ''}`

  return (
    <div
      className="admin-modal-overlay"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onCancel()
      }}
    >
      <div
        className="admin-modal admin-form-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-form-title"
      >
        <div className="admin-modal-header">
          <div>
            <span className="admin-eyebrow">Catalogue</span>
            <h2 id="product-form-title" className="admin-modal-title">
              {product ? 'Modifier le produit' : 'Nouveau produit'}
            </h2>
          </div>
          <button
            type="button"
            className="admin-icon-btn"
            aria-label="Fermer le formulaire"
            onClick={onCancel}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="admin-form-body">
            <section className="admin-form-section">
              <h3 className="admin-section-title">Informations principales</h3>
              <div className="admin-form-grid">
                <label className={fieldClass('name')}>
                  <span className="admin-field-label">Nom du parfum *</span>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(event) => setField('name', event.target.value)}
                    placeholder="Ex. Sauvage"
                  />
                  {errors.name && <span className="admin-field-error">{errors.name}</span>}
                </label>

                <label className={fieldClass('brand')}>
                  <span className="admin-field-label">Marque *</span>
                  <input
                    type="text"
                    value={form.brand}
                    onChange={(event) => setField('brand', event.target.value)}
                    placeholder="Ex. Dior"
                  />
                  {errors.brand && <span className="admin-field-error">{errors.brand}</span>}
                </label>

                <label className={fieldClass('family')}>
                  <span className="admin-field-label">Famille olfactive *</span>
                  <select
                    value={form.family}
                    onChange={(event) => setField('family', event.target.value)}
                  >
                    {FAMILIES.map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                  {errors.family && <span className="admin-field-error">{errors.family}</span>}
                </label>

                <label className={fieldClass('size')}>
                  <span className="admin-field-label">Contenance *</span>
                  <input
                    type="text"
                    value={form.size}
                    onChange={(event) => setField('size', event.target.value)}
                    placeholder="Ex. 100ml"
                  />
                  {errors.size && <span className="admin-field-error">{errors.size}</span>}
                </label>

                <label className={fieldClass('price')}>
                  <span className="admin-field-label">Prix (FCFA) *</span>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={form.price}
                    onChange={(event) => setField('price', event.target.value)}
                    placeholder="Ex. 95000"
                  />
                  {errors.price && <span className="admin-field-error">{errors.price}</span>}
                </label>

                <label className={fieldClass('tag')}>
                  <span className="admin-field-label">Catégorie *</span>
                  <select
                    value={form.tag}
                    onChange={(event) => setField('tag', event.target.value)}
                  >
                    {TAG_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                  {errors.tag && <span className="admin-field-error">{errors.tag}</span>}
                </label>
              </div>
            </section>

            <section className="admin-form-section">
              <h3 className="admin-section-title">Visuel</h3>
              <div className="admin-image-picker">
                <div className="admin-image-preview">
                  <img src={form.image} alt="Aperçu du flacon sélectionné" />
                </div>
                <label className={fieldClass('image')}>
                  <span className="admin-field-label">Flacon *</span>
                  <select
                    value={form.image}
                    onChange={(event) => setField('image', event.target.value)}
                  >
                    {PRODUCT_IMAGE_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                  {errors.image && <span className="admin-field-error">{errors.image}</span>}
                </label>
              </div>
            </section>

            <section className="admin-form-section">
              <h3 className="admin-section-title">Description</h3>
              <label className="admin-field">
                <span className="admin-field-label">Description</span>
                <textarea
                  rows="4"
                  value={form.description}
                  onChange={(event) => setField('description', event.target.value)}
                  placeholder="Présentez la fragrance..."
                />
              </label>
            </section>
          </div>

          <div className="admin-modal-footer">
            <button type="button" className="btn btn-outline" onClick={onCancel}>
              Annuler
            </button>
            <button type="submit" className="btn btn-primary">
              {product ? 'Enregistrer les modifications' : 'Créer le produit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
