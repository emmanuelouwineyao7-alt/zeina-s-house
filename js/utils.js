(function () {
  'use strict';
  const ZH = window.ZH;

/** Utilitaires partagés : échappement HTML, prix, liens WhatsApp et routage. */

const WHATSAPP_CONFIG = {
  phoneNumber: '92302421',
  shopName: "ZEINA'S HOUSE",
}

const HTML_ENTITIES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

/** Échappe une valeur avant insertion dans du HTML. */
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => HTML_ENTITIES[character])
}

/** Formate un prix en ajoutant des espaces comme séparateur de milliers. */
function formatPrice(price) {
  return String(price ?? 0).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}

/** Lien de commande pour un parfum donné. */
function whatsappProductLink(name, brand, price) {
  const message = `Bonjour *${WHATSAPP_CONFIG.shopName}*, je suis très intéressé(e) par le parfum *${name}* de la marque *${brand}* affiché à *${price} FCFA*. Est-il disponible en boutique ?`
  return `https://wa.me/${WHATSAPP_CONFIG.phoneNumber}?text=${encodeURIComponent(message)}`
}

/** Lien de contact général (catalogue, disponibilités...). */
function whatsappGeneralLink() {
  const message = `Bonjour *${WHATSAPP_CONFIG.shopName}*, je souhaite obtenir des informations sur votre catalogue de parfums de luxe et vos disponibilités actuelles. Merci !`
  return `https://wa.me/${WHATSAPP_CONFIG.phoneNumber}?text=${encodeURIComponent(message)}`
}

/** Lit la route courante depuis le hash (#/collection?id=3). */
function parseRoute() {
  const raw = String(window.location.hash || '').replace(/^#/, '') || '/'
  const [pathPart, queryPart = ''] = raw.split('?')
  const path = pathPart.startsWith('/') ? pathPart : `/${pathPart}`
  return { path, params: new URLSearchParams(queryPart) }
}

/** Verrouille le défilement si au moins une modale est ouverte. */
function updateBodyLock() {
  const modal = document.getElementById('modal-root')
  const overlay = document.getElementById('overlay-root')
  const open = Boolean(modal?.children.length || overlay?.children.length)
  document.body.classList.toggle('modal-open', open)
}

  Object.assign(ZH, {
    WHATSAPP_CONFIG,
    escapeHtml,
    formatPrice,
    whatsappProductLink,
    whatsappGeneralLink,
    parseRoute,
    updateBodyLock,
  });
})();
