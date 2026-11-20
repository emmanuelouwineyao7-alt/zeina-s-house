/**
 * Configuration WhatsApp et génération des liens - ZEINA'S HOUSE
 */
export const WHATSAPP_CONFIG = {
  phoneNumber: '92302421',
  shopName: "ZEINA'S HOUSE",
}

/** Lien de commande pour un parfum donné. */
export function getWhatsAppProductLink(name, brand, price) {
  const message = `Bonjour *${WHATSAPP_CONFIG.shopName}*, je suis très intéressé(e) par le parfum *${name}* de la marque *${brand}* affiché à *${price} FCFA*. Est-il disponible en boutique ?`
  return `https://wa.me/${WHATSAPP_CONFIG.phoneNumber}?text=${encodeURIComponent(message)}`
}

/** Lien de contact général (catalogue, disponibilités...). */
export function getWhatsAppGeneralLink() {
  const message = `Bonjour *${WHATSAPP_CONFIG.shopName}*, je souhaiterais obtenir des informations sur votre catalogue de parfums de luxe et vos disponibilités actuelles. Merci !`
  return `https://wa.me/${WHATSAPP_CONFIG.phoneNumber}?text=${encodeURIComponent(message)}`
}
