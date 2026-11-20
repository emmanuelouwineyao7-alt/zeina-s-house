import { useProducts } from './productStore.js'

const FAVORITE_IDS = [11, 2, 17]

/** Coups de cœur résolus depuis le store, pour refléter les changements de l'admin. */
export function useFavorites() {
  const products = useProducts()
  return FAVORITE_IDS.map((id) => products.find((perfume) => perfume.id === id)).filter(Boolean)
}
