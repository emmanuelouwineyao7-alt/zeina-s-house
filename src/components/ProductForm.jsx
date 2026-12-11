import { useEffect, useRef, useState } from 'react'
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

const validate = (form, hasImageFile) => {
  const errors = {}

  if (!form.name.trim()) errors.name = 'Le nom est obligatoire.'
  if (!form.brand.trim()) errors.brand = 'La marque est obligatoire.'
  if (!FAMILIES.includes(form.family)) errors.family = 'Choisissez une famille valide.'
  if (!form.size.trim()) errors.size = 'La taille est obligatoire.'
  if (!Number.isFinite(Number(form.price)) || Number(form.price) <= 0) {
    errors.price = 'Saisissez un prix supérieur à 0.'
  }
  if (!form.image.trim() && !hasImageFile) errors.image = 'Choisissez une image.'
  if (!TAG_OPTIONS.some((option) => option.value === form.tag)) {
    errors.tag = 'Choisissez une catégorie valide.'
  }

  return errors
}

export default function ProductForm({ product, onSubmit, onCancel }) {
  const [form, setForm] = useState(() => toFormState(product))
  const [errors, setErrors] = useState({})
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [saving, setSaving] = useState(false)
  const fileInput = useRef(null)

  useEffect(() => {
    if (!imageFile) {
      setImagePreview('')
      return undefined
    }

    const previewUrl = URL.createObjectURL(imageFile)
    setImagePreview(previewUrl)
    return () => URL.revokeObjectURL(previewUrl)
  }, [imageFile])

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

  const handleImageChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setErrors((current) => ({ ...current, image: 'Choisissez une image JPG, PNG ou WEBP.' }))
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrors((current) => ({ ...current, image: 'La photo ne doit pas dépasser 5 Mo.' }))
      event.target.value = ''
      return
    }

    setImageFile(file)
    setErrors((current) => {
      const next = { ...current }
      delete next.image
      return next
    })
    event.target.value = ''
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (saving) return

    const nextErrors = validate(form, Boolean(imageFile))
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSaving(true)
    try {
      await onSubmit({
        name: form.name.trim(),
        brand: form.brand.trim(),
        family: form.family,
        size: form.size.trim(),
        price: Number(form.price),
        image: imageFile ? '' : form.image,
        tag: form.tag,
        tagLabel: TAG_OPTIONS.find((option) => option.value === form.tag).label,
        description: form.description.trim(),
      }, imageFile)
    } finally {
      setSaving(false)
    }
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
                  <img src={imagePreview || form.image} alt="Aperçu du flacon sélectionné" />
                </div>
                <label className={fieldClass('image')}>
                  <span className="admin-field-label">Flacon *</span>
                  <select
                    value={form.image}
                    onChange={(event) => {
                      setImageFile(null)
                      if (fileInput.current) fileInput.current.value = ''
                      setField('image', event.target.value)
                    }}
                  >
                    {!PRODUCT_IMAGE_OPTIONS.some((option) => option.value === form.image) && (
                      <option value={form.image}>Image actuelle</option>
                    )}
                    {PRODUCT_IMAGE_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                  {errors.image && <span className="admin-field-error">{errors.image}</span>}
                </label>
              </div>
              <label className="admin-field admin-image-upload">
                <span className="admin-field-label">Importer une nouvelle photo</span>
                <input
                  ref={fileInput}
                  className="admin-file-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                />
                <span className="admin-field-hint">JPG, PNG ou WEBP, 5 Mo maximum.</span>
                {imageFile && <span className="admin-field-hint">Sélectionnée : {imageFile.name}</span>}
              </label>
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
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving
                ? (imageFile ? 'Téléversement et enregistrement...' : 'Enregistrement...')
                : (product ? 'Enregistrer les modifications' : 'Créer le produit')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
