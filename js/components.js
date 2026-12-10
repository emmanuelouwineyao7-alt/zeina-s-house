(function () {
  'use strict';
  const ZH = window.ZH;
  const { icon, escapeHtml, formatPrice, whatsappGeneralLink, whatsappProductLink, updateBodyLock } = ZH;
  const { FAMILIES, PRODUCT_IMAGE_OPTIONS, TAG_OPTIONS } = ZH.data;
  const { getProductById } = ZH.store;

/** Fragments HTML partagés : en-tête, pied de page, cartes produit et modales. */


const NAV_ITEMS = [
  { path: '/', label: 'Accueil' },
  { path: '/collection', label: 'Collection' },
  { path: '/a-propos', label: 'À propos' },
]

const TAG_CLASSES = {
  luxury: 'tag-luxury',
  niche: 'tag-niche',
  oriental: 'tag-oriental',
}

const isHomePage = document.body.dataset.page === 'home'
const pagesPrefix = isHomePage ? 'pages/' : '../pages/'
const homeHref = isHomePage ? 'index.html' : '../index.html'

function hrefFor(path) {
  if (path === '/') return homeHref
  if (path === '/collection') return `${pagesPrefix}collection.html`
  if (path === '/a-propos') return `${pagesPrefix}a-propos.html`
  return homeHref
}

function adminHref() {
  return isHomePage ? 'admin/index.html' : '../admin/index.html'
}

function navLinks(className = 'nav-link') {
  return NAV_ITEMS.map(({ path, label }) => {
    const active = path === '/'
      ? activePath === '/'
      : activePath.startsWith(path)
    return `<a href="${hrefFor(path)}" class="${className}${active ? ' active' : ''}"${active ? ' aria-current="page"' : ''}>${label}</a>`
  }).join('')
}

// Chemin courant, mis à jour par le routeur avant le rendu de l'en-tête.
let activePath = '/'

function setActivePath(path) {
  activePath = path
}

function headerHtml() {
  const adminActive = activePath.startsWith('/admin')

  return `
    <header class="header" id="site-header">
      <div class="container nav-container">
        <a href="${hrefFor('/')}" class="logo">ZEINA'S<span>HOUSE</span></a>

        <nav class="nav-menu" aria-label="Navigation principale">
          ${navLinks()}
        </nav>

        <div class="header-actions">
          <a href="${adminHref()}" class="admin-nav-link${adminActive ? ' active' : ''}" aria-label="Espace administrateur" title="Espace administrateur">
            ${icon('admin')}
          </a>
          <button class="theme-toggle-btn" type="button" data-action="theme-toggle" aria-label="Changer de thème">
            ${icon('sun', 'sun-icon')}
            ${icon('moon', 'moon-icon')}
          </button>
          <button class="burger-menu-btn" type="button" data-action="mobile-menu" aria-label="Ouvrir le menu mobile" aria-expanded="false">
            ${icon('menu', 'menu-icon')}
            ${icon('close', 'close-icon')}
          </button>
        </div>
      </div>
    </header>

    <div class="nav-overlay" data-action="close-menu" aria-hidden="true"></div>
    <nav class="mobile-nav" aria-label="Navigation mobile">
      ${navLinks()}
    </nav>
  `
}

function footerHtml() {
  return `
    <footer class="footer">
      <div class="container footer-grid">
        <div class="footer-col">
          <h3 class="logo">ZEINA'S<span>HOUSE</span></h3>
          <p>Votre adresse d'exception pour les parfums les plus recherchés d'Occident et d'Orient. Qualité authentique garantie.</p>
          <div class="social-links">
            <a href="#" class="social-link" aria-label="Facebook ZEINA'S HOUSE">${icon('facebook')}</a>
            <a href="#" class="social-link" aria-label="Instagram ZEINA'S HOUSE">${icon('instagram')}</a>
            <a href="#" class="social-link" aria-label="TikTok ZEINA'S HOUSE">${icon('tiktok')}</a>
          </div>
        </div>

        <div class="footer-col">
          <h4>Navigation</h4>
          <ul class="footer-links">
            <li><a href="${hrefFor('/')}">Accueil</a></li>
            <li><a href="${hrefFor('/collection')}">Collection</a></li>
            <li><a href="${hrefFor('/a-propos')}">À propos</a></li>
            <li><a href="${adminHref()}">Administration</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h4>Horaires d'ouverture</h4>
          <ul class="footer-links">
            <li>Lundi - Dimanche : 06h00 - 23h00</li>
            <li>Conseil en ligne : 24h/24 via WhatsApp</li>
          </ul>
        </div>

        <div class="footer-col">
          <h4>Contact & Adresse</h4>
          <div class="footer-contact-info">
            <div class="footer-contact-item">${icon('mapPin')}<span>Kara, Togo</span></div>
            <div class="footer-contact-item">${icon('phone')}<span>+228 92 30 12 34</span></div>
          </div>
        </div>
      </div>

      <div class="container footer-bottom">
        <p class="copyright">&copy; 2026 ZEINA'S HOUSE. Tous droits réservés. Réalisé pour les passionnés de haute parfumerie.</p>
        <div class="footer-legal">
          <a href="#">Mentions légales</a>
          <a href="#">Politique de confidentialité</a>
        </div>
      </div>
    </footer>
  `
}

function floatingWhatsAppHtml() {
  return `
    <a href="${whatsappGeneralLink()}" class="floating-whatsapp whatsapp-general" aria-label="Discuter sur WhatsApp" target="_blank" rel="noopener noreferrer">
      ${icon('whatsapp')}
    </a>
  `
}

/** Carte produit. Sur l'accueil, « Détail » pointe vers la modale via l'URL. */
function productCardHtml(product, { reveal = false, detailButton = false } = {}) {
  const price = formatPrice(product.price)
  const tagClass = TAG_CLASSES[product.tag] || 'tag-luxury'
  const detail = detailButton
    ? `<button type="button" class="btn-card-detail" data-action="open-product" data-id="${product.id}" aria-label="Voir les détails de ${escapeHtml(product.name)}">Détail</button>`
    : `<a href="${hrefFor('/collection')}#detail-${product.id}" class="btn-card-detail" aria-label="Voir les détails de ${escapeHtml(product.name)}">Détail</a>`

  return `
    <article class="product-card"${reveal ? ' data-reveal' : ''}>
      <div class="product-image-wrapper">
        <img src="${escapeHtml(product.image)}" alt="Flacon ${escapeHtml(product.name)} de ${escapeHtml(product.brand)}" class="product-img" loading="lazy" />
        ${product.tag ? `<span class="product-tag ${tagClass}">${escapeHtml(product.tagLabel)}</span>` : ''}
      </div>
      <div class="product-details">
        <div class="product-meta">
          <span class="product-brand">${escapeHtml(product.brand)}</span>
          <span class="product-size">${escapeHtml(product.size)}</span>
        </div>
        <h3 class="product-name">${escapeHtml(product.name)}</h3>
        <p class="product-family">${escapeHtml(product.family)}</p>
        <div class="product-bottom">
          <div class="product-price">${price} FCFA</div>
          <div class="product-actions">
            ${detail}
            <a href="${whatsappProductLink(product.name, product.brand, price)}" target="_blank" rel="noopener noreferrer" class="btn-card-whatsapp" aria-label="Acheter ${escapeHtml(product.name)} via WhatsApp">
              ${icon('whatsapp')}
              Acheter
            </a>
          </div>
        </div>
      </div>
    </article>
  `
}

function productModalHtml(product) {
  const price = formatPrice(product.price)

  return `
    <div class="modal-overlay active" role="dialog" aria-modal="true" aria-label="Détails de ${escapeHtml(product.name)}" data-action="close-modal">
      <div class="modal-content" data-stop-overlay="true">
        <button class="modal-close-btn" type="button" data-action="close-modal" aria-label="Fermer la modale">
          ${icon('close')}
        </button>
        <div class="modal-body" id="modal-body-content">
          <div class="modal-grid">
            <div class="modal-image-col">
              <img src="${escapeHtml(product.image)}" alt="Flacon ${escapeHtml(product.name)}" />
            </div>
            <div class="modal-info-col">
              <span class="modal-brand">${escapeHtml(product.brand)}</span>
              <h2 class="modal-name">${escapeHtml(product.name)}</h2>
              <div class="modal-family-size">
                <span class="modal-family-tag">${escapeHtml(product.family)}</span>
                <span class="modal-size-tag">${escapeHtml(product.size)}</span>
              </div>
              <div class="modal-price">${price} FCFA</div>
              <p class="modal-description">${escapeHtml(product.description)}</p>
              <div class="modal-actions-row">
                <a href="${whatsappProductLink(product.name, product.brand, price)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">
                  ${icon('whatsapp')}
                  Commander sur WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
}

function confirmDialogHtml({ title, message, confirmLabel = 'Confirmer', cancelLabel = 'Annuler', danger = false }) {
  return `
    <div class="admin-modal-overlay" data-action="close-overlay">
      <div class="admin-modal admin-confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="confirm-dialog-title" aria-describedby="confirm-dialog-message" data-stop-overlay="true">
        <div class="admin-confirm-icon${danger ? ' danger' : ''}" aria-hidden="true">${danger ? '!' : '↺'}</div>
        <h2 id="confirm-dialog-title" class="admin-confirm-title">${escapeHtml(title)}</h2>
        <p id="confirm-dialog-message" class="admin-confirm-message">${escapeHtml(message)}</p>
        <div class="admin-confirm-actions">
          <button type="button" class="btn btn-outline" data-action="close-overlay">${escapeHtml(cancelLabel)}</button>
          <button type="button" class="btn ${danger ? 'admin-btn-danger' : 'btn-primary'}" data-action="confirm-accept" autofocus>${escapeHtml(confirmLabel)}</button>
        </div>
      </div>
    </div>
  `
}

function productFormHtml(product = null) {
  const editing = Boolean(product)
  const selectedTag = product?.tag || TAG_OPTIONS[0].value
  const selectedImage = product?.image || PRODUCT_IMAGE_OPTIONS[0].value

  const field = (name, label, control, required = false) => `
    <label class="admin-field" data-field="${name}">
      <span class="admin-field-label">${label}${required ? ' *' : ''}</span>
      ${control}
      <span class="admin-field-error" data-error-for="${name}"></span>
    </label>
  `

  const textInput = (name, value, placeholder) =>
    `<input type="text" name="${name}" value="${escapeHtml(value)}" placeholder="${escapeHtml(placeholder)}" />`

  return `
    <div class="admin-modal-overlay" data-action="close-overlay">
      <div class="admin-modal admin-form-modal" role="dialog" aria-modal="true" aria-labelledby="product-form-title" data-stop-overlay="true">
        <div class="admin-modal-header">
          <div>
            <span class="admin-eyebrow">Catalogue</span>
            <h2 id="product-form-title" class="admin-modal-title">${editing ? 'Modifier le produit' : 'Nouveau produit'}</h2>
          </div>
          <button type="button" class="admin-icon-btn" data-action="close-overlay" aria-label="Fermer le formulaire">×</button>
        </div>

        <form id="product-form" novalidate>
          <div class="admin-form-body">
            <section class="admin-form-section">
              <h3 class="admin-section-title">Informations principales</h3>
              <div class="admin-form-grid">
                ${field('name', 'Nom du parfum', textInput('name', product?.name || '', 'Ex. Sauvage'), true)}
                ${field('brand', 'Marque', textInput('brand', product?.brand || '', 'Ex. Dior'), true)}
                ${field('family', 'Famille olfactive', `<select name="family">${FAMILIES.map((item) => `<option value="${escapeHtml(item)}"${product?.family === item ? ' selected' : ''}>${escapeHtml(item)}</option>`).join('')}</select>`, true)}
                ${field('size', 'Contenance', textInput('size', product?.size || '100ml', 'Ex. 100ml'), true)}
                ${field('price', 'Prix (FCFA)', `<input type="number" name="price" min="1" step="1" value="${escapeHtml(product?.price ?? '')}" placeholder="Ex. 95000" />`, true)}
                ${field('tag', 'Catégorie', `<select name="tag">${TAG_OPTIONS.map((option) => `<option value="${option.value}"${selectedTag === option.value ? ' selected' : ''}>${option.label}</option>`).join('')}</select>`, true)}
              </div>
            </section>

            <section class="admin-form-section">
              <h3 class="admin-section-title">Visuel</h3>
              <div class="admin-image-picker">
                <div class="admin-image-preview">
                  <img id="form-image-preview" src="${escapeHtml(selectedImage)}" alt="Aperçu du flacon sélectionné" />
                </div>
                ${field('image', 'Flacon', `<select name="image" id="form-image">${PRODUCT_IMAGE_OPTIONS.map((option) => `<option value="${escapeHtml(option.value)}"${selectedImage === option.value ? ' selected' : ''}>${escapeHtml(option.label)}</option>`).join('')}</select>`, true)}
              </div>
            </section>

            <section class="admin-form-section">
              <h3 class="admin-section-title">Description</h3>
              <label class="admin-field" data-field="description">
                <span class="admin-field-label">Description</span>
                <textarea name="description" rows="4" placeholder="Présentez la fragrance...">${escapeHtml(product?.description || '')}</textarea>
              </label>
            </section>
          </div>

          <div class="admin-modal-footer">
            <button type="button" class="btn btn-outline" data-action="close-overlay">Annuler</button>
            <button type="submit" class="btn btn-primary">${editing ? 'Enregistrer les modifications' : 'Créer le produit'}</button>
          </div>
        </form>
      </div>
    </div>
  `
}

  ZH.components = {
    setActivePath,
    headerHtml,
    footerHtml,
    floatingWhatsAppHtml,
    productCardHtml,
    productModalHtml,
    confirmDialogHtml,
    productFormHtml,
  };
})();
