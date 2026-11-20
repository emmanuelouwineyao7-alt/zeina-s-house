import { useSyncExternalStore } from 'react'
import { getAdminToken, signOutAdmin } from '../config/admin.js'
import { PERFUMES } from './perfumes.js'

/**
 * Store des produits partagé entre le catalogue public et l'administration.
 *
 * Source de vérité : l'API locale (/api/products) servie par `npm run server`.
 * Le localStorage sert de secours quand le serveur est arrêté et de cache pour
 * un affichage immédiat au chargement.
 */
const STORAGE_KEY = 'zeinas_products'
const MIGRATION_KEY = 'zeinas_api_migrated'
const API_BASE = '/api'

const listeners = new Set()

let products = []
let apiAvailable = false
let localCatalogueOnLoad = null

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

function emit() {
  listeners.forEach((listener) => listener())
}

function apply(nextProducts) {
  products = nextProducts
  persist()
  emit()
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getSnapshot() {
  return products
}

async function apiRequest(endpoint, options = {}) {
  const method = options.method || 'GET'
  const token = method === 'GET' ? '' : getAdminToken()

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  })

  if (!response.ok) {
    throw Object.assign(new Error(`Erreur API (${response.status})`), { status: response.status })
  }
  return response.status === 204 ? null : response.json()
}

/** Charge le catalogue partagé. */
async function loadFromApi() {
  try {
    const remote = await apiRequest('/products')
    apiAvailable = true
    apply(Array.isArray(remote) ? remote.map(normalize) : cloneSeed())
  } catch {
    apiAvailable = false
  }
}

/**
 * Pousse vers le serveur le catalogue présent dans le navigateur avant la
 * première connexion à l'API. Nécessite le jeton administrateur, donc appelé
 * juste après une connexion réussie.
 */
export async function syncLocalCatalogue() {
  const token = getAdminToken()
  if (!token || !localCatalogueOnLoad) return

  try {
    if (window.localStorage.getItem(MIGRATION_KEY) === '1') return

    const local = localCatalogueOnLoad.map((item) => normalize(item))
    if (JSON.stringify(local) === JSON.stringify(cloneSeed())) {
      window.localStorage.setItem(MIGRATION_KEY, '1')
      return
    }

    const remote = await apiRequest('/products')
    if (JSON.stringify(remote.map(normalize)) !== JSON.stringify(cloneSeed())) {
      window.localStorage.setItem(MIGRATION_KEY, '1')
      return
    }

    const imported = await apiRequest('/products/import', {
      method: 'POST',
      body: JSON.stringify({ products: local }),
    })
    apply(Array.isArray(imported) ? imported.map(normalize) : local)
    window.localStorage.setItem(MIGRATION_KEY, '1')
  } catch {
    // On réessaiera lors de la prochaine connexion.
  }
}

products = typeof window === 'undefined' ? cloneSeed() : readStoredProducts()
localCatalogueOnLoad = products.map((item) => ({ ...item }))

if (typeof window !== 'undefined') {
  // Nettoie les anciennes données qui contiennent encore le champ « notes ».
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw && JSON.parse(raw).some((item) => item && 'notes' in item)) persist()
  } catch {
    // Données illisibles : elles ont déjà été remplacées par le seed.
  }

  // Synchronise les onglets d'un même navigateur (le serveur gère les autres navigateurs).
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY) return
    const local = readStoredProducts()
    if (apiAvailable) return
    apply(local)
  })

  loadFromApi()

  // Rafraîchit périodiquement pour voir les changements faits ailleurs.
  window.setInterval(() => {
    if (document.visibilityState === 'visible') refreshProducts()
  }, 10000)
}

export function useProducts() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

export function getProductById(id) {
  return products.find((perfume) => perfume.id === Number(id)) || null
}

export async function refreshProducts() {
  try {
    const remote = await apiRequest('/products')
    apiAvailable = true
    if (Array.isArray(remote)) apply(remote.map(normalize))
  } catch {
    apiAvailable = false
  }
}

export async function createProduct(values) {
  const id = nextId()
  const payload = normalize({ ...values, id }, id)

  try {
    const created = await apiRequest('/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
    apiAvailable = true
    apply([...products, normalize(created, id)])
    return created
  } catch (error) {
    if (error?.status === 401) {
      signOutAdmin()
      throw new Error('Session expirée. Reconnectez-vous à l’espace administrateur.')
    }
    apiAvailable = false
    apply([...products, payload])
    return payload
  }
}

export async function updateProduct(id, values) {
  const numericId = Number(id)
  if (!products.some((perfume) => perfume.id === numericId)) return null

  try {
    const updated = await apiRequest(`/products/${numericId}`, {
      method: 'PUT',
      body: JSON.stringify(values),
    })
    apiAvailable = true
    apply(products.map((perfume) => (perfume.id === numericId ? normalize(updated, numericId) : perfume)))
    return updated
  } catch (error) {
    if (error?.status === 401) {
      signOutAdmin()
      throw new Error('Session expirée. Reconnectez-vous à l’espace administrateur.')
    }
    apiAvailable = false
    const updated = normalize({ ...values, id: numericId }, numericId)
    apply(products.map((perfume) => (perfume.id === numericId ? updated : perfume)))
    return updated
  }
}

export async function deleteProduct(id) {
  const numericId = Number(id)
  if (!products.some((perfume) => perfume.id === numericId)) return false

  try {
    await apiRequest(`/products/${numericId}`, { method: 'DELETE' })
    apiAvailable = true
    apply(products.filter((perfume) => perfume.id !== numericId))
    return true
  } catch (error) {
    if (error?.status === 401) {
      signOutAdmin()
      throw new Error('Session expirée. Reconnectez-vous à l’espace administrateur.')
    }
    apiAvailable = false
    apply(products.filter((perfume) => perfume.id !== numericId))
    return true
  }
}

export async function resetProducts() {
  try {
    const fresh = await apiRequest('/products/reset', { method: 'POST' })
    apiAvailable = true
    apply(Array.isArray(fresh) ? fresh.map(normalize) : cloneSeed())
  } catch (error) {
    if (error?.status === 401) {
      signOutAdmin()
      throw new Error('Session expirée. Reconnectez-vous à l’espace administrateur.')
    }
    apiAvailable = false
    apply(cloneSeed())
  }
}

export { STORAGE_KEY }
