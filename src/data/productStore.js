import { useSyncExternalStore } from 'react'
import { PERFUMES } from './perfumes.js'

/**
 * Store des produits partagé entre le catalogue public et l'administration.
 * Les données sont persistées dans localStorage : aucune API n'est nécessaire,
 * mais elles restent propres au navigateur utilisé.
 */
const STORAGE_KEY = 'zeinas_products'

const listeners = new Set()

const cloneSeed = () => PERFUMES.map((perfume) => ({ ...perfume }))

const toText = (value, fallback = '') =>
  typeof value === 'string' ? value : value == null ? fallback : String(value)

const normalize = (perfume, fallbackId = 1) => ({
  id: Number.isFinite(Number(perfume.id)) ? Number(perfume.id) : fallbackId,
  name: toText(perfume.name),
  brand: toText(perfume.brand),
  family: toText(perfume.family, 'Boisé'),
  size: toText(perfume.size),
  price: Number.isFinite(Number(perfume.price)) ? Number(perfume.price) : 0,
  image: toText(perfume.image),
  tag: toText(perfume.tag, 'luxury'),
  tagLabel: toText(perfume.tagLabel, 'Luxe'),
  description: toText(perfume.description),
})

function readStoredProducts() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return cloneSeed()

    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return cloneSeed()

    return parsed
      .filter((item) => item && typeof item === 'object' && item.name)
      .map((item, index) => normalize(item, index + 1))
  } catch {
    return cloneSeed()
  }
}

let products = []

function nextId(existing = products) {
  return existing.reduce((max, perfume) => {
    const id = Number(perfume.id)
    return Number.isFinite(id) && id > max ? id : max
  }, 0) + 1
}

function persist() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(products))
  } catch {
    // Stockage plein ou indisponible : les changements restent valides en mémoire.
  }
}

function commit(nextProducts) {
  products = nextProducts
  persist()
  listeners.forEach((listener) => listener())
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getSnapshot() {
  return products
}

products = typeof window === 'undefined' ? cloneSeed() : readStoredProducts()

if (typeof window !== 'undefined') {
  // Nettoie les anciennes données qui contiennent encore le champ « notes ».
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw && JSON.parse(raw).some((item) => item && 'notes' in item)) persist()
  } catch {
    // Données illisibles : elles ont déjà été remplacées par le seed.
  }

  // Synchronise les onglets ouverts sur la même origine.
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY) return
    products = readStoredProducts()
    listeners.forEach((listener) => listener())
  })
}

export function useProducts() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

export function getProductById(id) {
  return products.find((perfume) => perfume.id === Number(id)) || null
}

export function createProduct(values) {
  const id = nextId()
  const product = normalize({ ...values, id }, id)
  commit([...products, product])
  return product
}

export function updateProduct(id, values) {
  const numericId = Number(id)
  if (!products.some((perfume) => perfume.id === numericId)) return null

  const updated = normalize({ ...values, id: numericId })
  commit(products.map((perfume) => (perfume.id === numericId ? updated : perfume)))
  return updated
}

export function deleteProduct(id) {
  const numericId = Number(id)
  if (!products.some((perfume) => perfume.id === numericId)) return false

  commit(products.filter((perfume) => perfume.id !== numericId))
  return true
}

export function resetProducts() {
  commit(cloneSeed())
}

export { STORAGE_KEY }
