/** Formate un prix en ajoutant des espaces comme séparateur de milliers. */
export function formatPrice(price) {
  return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}
