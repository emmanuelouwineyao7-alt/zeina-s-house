(function () {
  'use strict';
  const ZH = window.ZH;
  const { icon, escapeHtml, formatPrice, updateBodyLock } = ZH;
  const { FAMILIES, TAG_OPTIONS } = ZH.data;
  const { getProducts, getProductById, createProduct, updateProduct, deleteProduct, resetProducts, isAdminAuthenticated, loginAdmin, logoutAdmin, resetAdminPassword } = ZH.store;
  const { confirmDialogHtml, productFormHtml } = ZH.components;

/** Espace administrateur : connexion, tableau de bord et CRUD des parfums. */


const ADMIN_TAG_CLASSES = {
  luxury: 'tag-luxury',
  niche: 'tag-niche',
  oriental: 'tag-oriental',
}

const adminState = { search: '', tag: 'all' }
let editingProduct = null
let pendingConfirm = null
let loginMode = 'login'
let loginError = ''
let loginNotice = ''
const loginPageHtml = document.getElementById('app-main').innerHTML

function requestRerender() {
  ZH.rerender()
}

/** Lit la valeur d'un champ nommé sans dépendre de l'API FormData. */
function formValue(form, name) {
  const field = form.elements?.namedItem(name) || form.querySelector(`[name="${name}"]`)
  return field ? field.value : ''
}

/* --------------------------------------------------------------------------
   Connexion
   -------------------------------------------------------------------------- */

function loginHtml() {
  return loginPageHtml
}

function restoreLoginMode() {
  const recovery = loginMode === 'recovery'
  const loginForm = document.getElementById('login-form')
  const recoveryForm = document.getElementById('recovery-form')
  const title = document.getElementById('admin-login-title')
  const desc = document.getElementById('admin-login-desc')
  const notice = document.getElementById('admin-notice')
  const loginErrorEl = document.getElementById('login-error')
  const recoveryErrorEl = document.getElementById('recovery-error')

  if (loginForm) loginForm.hidden = recovery
  if (recoveryForm) recoveryForm.hidden = !recovery
  if (title) title.textContent = recovery ? 'Mot de passe oublié' : 'Espace administrateur'
  if (desc) desc.textContent = recovery
    ? 'Saisissez votre code de récupération pour choisir un nouveau mot de passe.'
    : 'Connectez-vous pour gérer le catalogue de parfums.'
  if (notice) {
    notice.textContent = loginNotice
    notice.hidden = !loginNotice
  }
  if (loginErrorEl) {
    loginErrorEl.textContent = loginError
    loginErrorEl.hidden = !loginError
  }
  if (recoveryErrorEl) {
    recoveryErrorEl.textContent = recovery ? loginError : ''
    recoveryErrorEl.hidden = !recovery || !loginError
  }
}

function setLoginError(message) {
  loginError = message
  restoreLoginMode()
}

/* --------------------------------------------------------------------------
   Tableau de bord
   -------------------------------------------------------------------------- */

function dashboardHtml() {
  return `
    <div class="admin-page">
      <section class="admin-topbar">
        <div class="container admin-topbar-inner">
          <div>
            <span class="admin-eyebrow">ZEINA'S HOUSE</span>
            <h1 class="admin-page-title">Tableau de bord</h1>
            <p class="admin-page-subtitle">Gérez les parfums de votre catalogue.</p>
          </div>
          <div class="admin-topbar-actions">
            <a href="../index.html" class="admin-top-link">Voir le site</a>
            <button type="button" class="admin-top-link" data-action="admin-logout">Déconnexion</button>
          </div>
        </div>
      </section>

      <div class="container admin-content">
        <div class="admin-stats" id="admin-stats"></div>

        <section class="admin-panel">
          <div class="admin-panel-header">
            <div>
              <h2 class="admin-panel-title">Liste des produits</h2>
              <p class="admin-results-count" id="admin-results-count"></p>
            </div>
            <div class="admin-panel-actions">
              <button type="button" class="btn btn-outline admin-reset-btn" data-action="admin-reset-request">Réinitialiser</button>
              <button type="button" class="btn btn-primary admin-add-btn" data-action="admin-add">+ Ajouter un produit</button>
            </div>
          </div>

          <div class="admin-toolbar">
            <div class="admin-search-wrapper">
              ${icon('search', 'admin-search-icon')}
              <input type="text" id="admin-search" value="${escapeHtml(adminState.search)}" placeholder="Rechercher un nom, une marque, une famille..." aria-label="Rechercher un produit" autocomplete="off" />
            </div>
            <select class="admin-toolbar-select" id="admin-tag" aria-label="Filtrer par catégorie">
              <option value="all">Toutes les catégories</option>
              ${TAG_OPTIONS.map((option) => `<option value="${option.value}"${adminState.tag === option.value ? ' selected' : ''}>${option.label}</option>`).join('')}
            </select>
          </div>

          <div id="admin-results-area"></div>
        </section>

        <p class="admin-storage-note">Les modifications sont enregistrées dans ce navigateur (localStorage) et apparaissent immédiatement dans le catalogue public.</p>
      </div>
    </div>
  `
}

function adminHtml() {
  return isAdminAuthenticated() ? dashboardHtml() : loginHtml()
}

function mountAdmin() {
  if (!isAdminAuthenticated()) {
    restoreLoginMode()
    return
  }
  refreshAdmin()
}

function getVisibleProducts() {
  const term = adminState.search.toLowerCase().trim()

  return [...getProducts()]
    .sort((a, b) => b.id - a.id)
    .filter((item) => {
      if (adminState.tag !== 'all' && item.tag !== adminState.tag) return false
      if (!term) return true

      return [item.name, item.brand, item.family, item.size, item.description]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(term))
    })
}

function statsHtml() {
  const products = getProducts()
  const countByTag = (value) => products.filter((item) => item.tag === value).length
  const total = products.length
  const average = total
    ? Math.round(products.reduce((sum, item) => sum + item.price, 0) / total)
    : 0

  return `
    <div class="admin-stat-card"><span class="admin-stat-label">Total produits</span><strong class="admin-stat-value">${total}</strong></div>
    <div class="admin-stat-card"><span class="admin-stat-label">Prix moyen</span><strong class="admin-stat-value">${formatPrice(average)}</strong><span class="admin-stat-hint">FCFA</span></div>
    <div class="admin-stat-card"><span class="admin-stat-label">Luxe</span><strong class="admin-stat-value">${countByTag('luxury')}</strong></div>
    <div class="admin-stat-card"><span class="admin-stat-label">Niche</span><strong class="admin-stat-value">${countByTag('niche')}</strong></div>
    <div class="admin-stat-card"><span class="admin-stat-label">Orient</span><strong class="admin-stat-value">${countByTag('oriental')}</strong></div>
  `
}

function resultsHtml() {
  const visible = getVisibleProducts()
  const total = getProducts().length

  if (visible.length === 0) {
    return `
      <div class="admin-empty">
        <p>Aucun produit ne correspond à votre recherche.</p>
        <button type="button" class="btn btn-outline" data-action="clear-admin-filters">Effacer les filtres</button>
      </div>
    `
  }

  const rows = visible.map((product) => {
    const tagClass = ADMIN_TAG_CLASSES[product.tag] || 'tag-luxury'
    return `
      <tr>
        <td data-label="Produit">
          <div class="admin-product-cell">
            <img src="${escapeHtml(product.image)}" alt="Flacon ${escapeHtml(product.name)}" />
            <div>
              <strong>${escapeHtml(product.name)}</strong>
              <span>${escapeHtml(product.brand)}</span>
            </div>
          </div>
        </td>
        <td data-label="Famille">${escapeHtml(product.family)}</td>
        <td data-label="Contenance">${escapeHtml(product.size)}</td>
        <td data-label="Prix" class="admin-price-cell">${formatPrice(product.price)} FCFA</td>
        <td data-label="Catégorie"><span class="admin-tag ${tagClass}">${escapeHtml(product.tagLabel)}</span></td>
        <td data-label="Actions">
          <div class="admin-row-actions">
            <button type="button" class="admin-action-btn edit" data-action="admin-edit" data-id="${product.id}" aria-label="Modifier ${escapeHtml(product.name)}" title="Modifier">Modifier</button>
            <button type="button" class="admin-action-btn delete" data-action="admin-delete" data-id="${product.id}" aria-label="Supprimer ${escapeHtml(product.name)}" title="Supprimer">Supprimer</button>
          </div>
        </td>
      </tr>
    `
  }).join('')

  return `
    <div class="admin-table-wrapper">
      <table class="admin-table">
        <thead>
          <tr>
            <th>Produit</th>
            <th>Famille</th>
            <th>Contenance</th>
            <th>Prix</th>
            <th>Catégorie</th>
            <th class="admin-actions-head">Actions</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `
}

function refreshAdmin() {
  const stats = document.getElementById('admin-stats')
  const count = document.getElementById('admin-results-count')
  const results = document.getElementById('admin-results-area')
  if (!stats || !count || !results) return

  stats.innerHTML = statsHtml()
  count.textContent = `${getVisibleProducts().length} sur ${getProducts().length} produit${getProducts().length > 1 ? 's' : ''}`
  results.innerHTML = resultsHtml()
}

/* --------------------------------------------------------------------------
   Modales et notifications
   -------------------------------------------------------------------------- */

function closeOverlay() {
  document.getElementById('overlay-root').innerHTML = ''
  editingProduct = null
  pendingConfirm = null
  updateBodyLock()
}

function refreshAfterCatalogChange() {
  ZH.rerender()
  refreshAdmin()
}

function showProductForm(product = null) {
  editingProduct = product
  ZH.openOverlay(productFormHtml(product))
  document.querySelector('#overlay-root input[name="name"]')?.focus()
}

function showConfirm() {
  const isDelete = pendingConfirm?.type === 'delete'
  ZH.openOverlay(confirmDialogHtml({
    title: isDelete ? 'Supprimer ce produit ?' : 'Réinitialiser le catalogue ?',
    message: isDelete
      ? `« ${pendingConfirm.product.name} » sera retiré définitivement du catalogue.`
      : 'Toutes vos modifications seront effacées et les 20 produits d’origine restaurés.',
    confirmLabel: isDelete ? 'Supprimer' : 'Réinitialiser',
    danger: isDelete,
  }))
}

function validate(values) {
  const errors = {}

  if (!values.name.trim()) errors.name = 'Le nom est obligatoire.'
  if (!values.brand.trim()) errors.brand = 'La marque est obligatoire.'
  if (!FAMILIES.includes(values.family)) errors.family = 'Choisissez une famille valide.'
  if (!values.size.trim()) errors.size = 'La taille est obligatoire.'
  if (!Number.isFinite(Number(values.price)) || Number(values.price) <= 0) errors.price = 'Saisissez un prix supérieur à 0.'
  if (!values.image.trim()) errors.image = 'Choisissez une image.'
  if (!TAG_OPTIONS.some((option) => option.value === values.tag)) errors.tag = 'Choisissez une catégorie valide.'

  return errors
}

function showFormErrors(errors) {
  document.querySelectorAll('#overlay-root [data-field]').forEach((wrapper) => {
    const field = wrapper.dataset.field
    const message = errors[field] || ''
    wrapper.classList.toggle('has-error', Boolean(message))
    const errorElement = wrapper.querySelector('[data-error-for]')
    if (errorElement) errorElement.textContent = message
  })
}

/* --------------------------------------------------------------------------
   Délégation des événements
   -------------------------------------------------------------------------- */

function handleAdminClick(target) {
  const action = target.dataset.action

  switch (action) {
    case 'admin-logout':
      logoutAdmin()
      requestRerender()
      return true

    case 'admin-reset-request':
      pendingConfirm = { type: 'reset' }
      showConfirm()
      return true

    case 'admin-add':
      showProductForm(null)
      return true

    case 'admin-edit': {
      const product = getProductById(target.dataset.id)
      if (product) showProductForm(product)
      return true
    }

    case 'admin-delete': {
      const product = getProductById(target.dataset.id)
      if (product) {
        pendingConfirm = { type: 'delete', product }
        showConfirm()
      }
      return true
    }

    case 'clear-admin-filters':
      adminState.search = ''
      adminState.tag = 'all'
      const search = document.getElementById('admin-search')
      const tag = document.getElementById('admin-tag')
      if (search) search.value = ''
      if (tag) tag.value = 'all'
      refreshAdmin()
      return true

    case 'show-recovery':
      loginMode = 'recovery'
      loginError = ''
      restoreLoginMode()
      return true

    case 'show-login':
      loginMode = 'login'
      loginError = ''
      restoreLoginMode()
      return true

    case 'toggle-password': {
      const input = document.getElementById(target.dataset.target)
      if (!input) return true
      const nowVisible = input.type === 'password'
      input.type = nowVisible ? 'text' : 'password'
      target.textContent = nowVisible ? 'Masquer' : 'Afficher'
      target.setAttribute('aria-label', nowVisible ? 'Masquer le mot de passe' : 'Afficher le mot de passe')
      target.setAttribute('aria-pressed', String(nowVisible))
      return true
    }

    case 'confirm-accept': {
      if (!pendingConfirm) {
        closeOverlay()
        return true
      }

      if (pendingConfirm.type === 'delete') {
        const product = pendingConfirm.product
        deleteProduct(product.id)
        ZH.showToast(`« ${product.name} » a été supprimé.`)
      } else {
        resetProducts()
        ZH.showToast('Le catalogue a été réinitialisé.')
      }

      closeOverlay()
      refreshAfterCatalogChange()
      return true
    }

    default:
      return false
  }
}

function handleAdminInput(target) {
  if (target.id !== 'admin-search') return false
  adminState.search = target.value
  refreshAdmin()
  return true
}

function handleAdminChange(target) {
  if (target.id === 'admin-tag') {
    adminState.tag = target.value
    refreshAdmin()
    return true
  }

  if (target.id === 'form-image') {
    const preview = document.getElementById('form-image-preview')
    if (preview) preview.src = target.value
    return true
  }

  return false
}

function handleAdminSubmit(form) {
  if (form.id === 'login-form') {
    const password = formValue(form, 'password')
    if (loginAdmin(password)) {
      loginError = ''
      requestRerender()
    } else {
      setLoginError('Mot de passe incorrect. Veuillez réessayer.')
    }
    return true
  }

  if (form.id === 'recovery-form') {
    const newPassword = formValue(form, 'newPassword').trim()
    const confirmPassword = formValue(form, 'confirmPassword')

    if (!newPassword) {
      setLoginError('Saisissez un nouveau mot de passe.')
      return true
    }
    if (newPassword !== confirmPassword) {
      setLoginError('Les deux mots de passe ne correspondent pas.')
      return true
    }

    const result = resetAdminPassword(formValue(form, 'recoveryCode'), newPassword)
    if (!result.ok) {
      setLoginError(result.error || 'Impossible de réinitialiser le mot de passe.')
      return true
    }

    loginError = ''
    loginNotice = 'Mot de passe mis à jour. Vous pouvez maintenant vous connecter.'
    loginMode = 'login'
    form.reset()
    restoreLoginMode()
    return true
  }

  if (form.id === 'product-form') {
    const values = {
      name: formValue(form, 'name').trim(),
      brand: formValue(form, 'brand').trim(),
      family: formValue(form, 'family'),
      size: formValue(form, 'size').trim(),
      price: Number(formValue(form, 'price')),
      image: formValue(form, 'image').trim(),
      tag: formValue(form, 'tag'),
      tagLabel: TAG_OPTIONS.find((option) => option.value === formValue(form, 'tag'))?.label || 'Luxe',
      description: formValue(form, 'description').trim(),
    }

    const errors = validate(values)
    if (Object.keys(errors).length > 0) {
      showFormErrors(errors)
      return true
    }

    if (editingProduct) {
      const updated = updateProduct(editingProduct.id, values)
      ZH.showToast(`« ${updated?.name || 'Le produit'} » a été mis à jour.`)
    } else {
      const created = createProduct(values)
      ZH.showToast(`« ${created.name} » a été ajouté au catalogue.`)
    }

    closeOverlay()
    refreshAfterCatalogChange()
    return true
  }

  return false
}

  ZH.registerPage({
    render() { document.getElementById('app-main').innerHTML = adminHtml(); },
    mount() { mountAdmin(); },
    handleClick: handleAdminClick,
    handleInput: handleAdminInput,
    handleChange: handleAdminChange,
    handleSubmit: handleAdminSubmit,
    closeOverlay,
  });
})();
