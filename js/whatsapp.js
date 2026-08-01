/**
 * Configuration WhatsApp et Génération des Liens
 * Boutique : ZeinaShop
 */

const WHATSAPP_CONFIG = {
  // Numéro de téléphone au format international (sans le '+' ni les espaces)
  // Par exemple : '221770000000' (Sénégal)
  phoneNumber: '221770000000',
  
  // Nom de la boutique à utiliser dans les signatures de message
  shopName: 'ZeinaShop'
};

/**
 * Génère le lien vers WhatsApp pour l'achat d'un parfum spécifique
 * @param {string} name - Nom du parfum
 * @param {string} brand - Marque du parfum
 * @param {string} price - Prix formaté (ex: "95 000")
 * @returns {string} - Lien wa.me encodé
 */
function getWhatsAppProductLink(name, brand, price) {
  const message = `Bonjour *${WHATSAPP_CONFIG.shopName}*, je suis très intéressé(e) par le parfum *${name}* de la marque *${brand}* affiché à *${price} FCFA*. Est-il disponible en boutique ?`;
  return `https://wa.me/${WHATSAPP_CONFIG.phoneNumber}?text=${encodeURIComponent(message)}`;
}

/**
 * Génère le lien vers WhatsApp pour une demande générale d'informations
 * @returns {string} - Lien wa.me encodé
 */
function getWhatsAppGeneralLink() {
  const message = `Bonjour *${WHATSAPP_CONFIG.shopName}*, je souhaiterais obtenir des informations sur votre catalogue de parfums de luxe et vos disponibilités actuelles. Merci !`;
  return `https://wa.me/${WHATSAPP_CONFIG.phoneNumber}?text=${encodeURIComponent(message)}`;
}

// Lier automatiquement les éléments HTML avec la classe ".whatsapp-general" au chargement
document.addEventListener('DOMContentLoaded', () => {
  const generalLinks = document.querySelectorAll('.whatsapp-general');
  const generalHref = getWhatsAppGeneralLink();
  
  generalLinks.forEach(link => {
    link.setAttribute('href', generalHref);
    link.setAttribute('target', '_blank');
    link.setAttribute('rel', 'noopener noreferrer');
  });
});

// Exportation globale pour les scripts spécifiques (ex: collection.js)
window.WHATSAPP_CONFIG = WHATSAPP_CONFIG;
window.getWhatsAppProductLink = getWhatsAppProductLink;
window.getWhatsAppGeneralLink = getWhatsAppGeneralLink;
