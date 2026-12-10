(function () {
  'use strict';
  const ZH = window.ZH;
  const { PERFUMES, TAG_OPTIONS, FAVORITE_IDS } = ZH.data;

  const memoryStorage = new Map()
  function getStorage(kind) {
    try {
      const storage = kind === 'session' ? window['sessionStorage'] : window['localStorage']
      storage.getItem('zeinas_storage_probe')
      return storage
    } catch {
      return {
        getItem: (key) => (memoryStorage.has(key) ? memoryStorage.get(key) : null),
        setItem: (key, value) => memoryStorage.set(key, String(value)),
        removeItem: (key) => memoryStorage.delete(key),
      }
    }
  }
  const localStore = getStorage('local')
  const sessionStore = getStorage('session')

/**
 * Catalogue et session administrateur.
 *
 * Version statique : le catalogue est conservé dans le localStorage du
 * navigateur, avec les 20 parfums de `data.js` comme jeu initial.
 */


const STORAGE_KEY = 'zeinas_products'
const ADMIN_SESSION_KEY = 'zeinas_admin_session'
const ADMIN_PASSWORD_KEY = 'zeinas_admin_password'
const DEFAULT_PASSWORD = 'admin123'
const DEFAULT_RECOVERY_CODE = 'zeinas2026'

const listeners = new Set()

function cloneSeed() {
  return PERFUMES.map((perfume) => ({ ...perfume }))
}

function toText(value, fallback = '') {
  return typeof value === 'string' ? value : value == null ? fallback : String(value)
}

function normalize(perfume, fallbackId = 1) {
  return {
    id: Number.isFinite(Number(perfume.id)) ? Number(perfume.id) : fallbackId,
    name: toText(perfume.name),
    brand: toText(perfume.brand),
    family: toText(perfume.family, 'Boisé'),
    size: toText(perfume.size),
    price: Number.isFinite(Number(perfume.price)) ? Number(perfume.price) : 0,
    image: toText(perfume.image),
    tag: toText(perfume.tag, 'luxury'),
    tagLabel: toText(perfume.tagLabel, TAG_OPTIONS.find((option) => option.value === perfume.tag)?.label || 'Luxe'),
    description: toText(perfume.description),
  }
}

function readStoredProducts() {
  try {
    const raw = localStore.getItem(STORAGE_KEY)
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

let products = readStoredProducts()

function persist() {
  try {
    localStore.setItem(STORAGE_KEY, JSON.stringify(products))
  } catch {
    // Stockage indisponible : les changements restent valides en mémoire.
  }
}

function notify() {
  listeners.forEach((listener) => listener())
}

function apply(nextProducts) {
  products = nextProducts.map((perfume, index) => normalize(perfume, index + 1))
  persist()
  notify()
}

function nextId() {
  return products.reduce((max, perfume) => Math.max(max, Number(perfume.id) || 0), 0) + 1
}

/* --------------------------------------------------------------------------
   Catalogue
   -------------------------------------------------------------------------- */

function getProducts() {
  return products
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getProductById(id) {
  return products.find((perfume) => perfume.id === Number(id)) || null
}

function getFavorites() {
  return FAVORITE_IDS.map((id) => products.find((perfume) => perfume.id === id)).filter(Boolean)
}

function createProduct(values) {
  const created = normalize({ ...values, id: nextId() })
  apply([...products, created])
  return created
}

function updateProduct(id, values) {
  const numericId = Number(id)
  if (!products.some((perfume) => perfume.id === numericId)) return null

  const updated = normalize({ ...values, id: numericId }, numericId)
  apply(products.map((perfume) => (perfume.id === numericId ? updated : perfume)))
  return updated
}

function deleteProduct(id) {
  const numericId = Number(id)
  if (!products.some((perfume) => perfume.id === numericId)) return false
  apply(products.filter((perfume) => perfume.id !== numericId))
  return true
}

function resetProducts() {
  apply(cloneSeed())
}

// Synchronise les onglets ouverts sur le même navigateur.
try {
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY) return
    products = readStoredProducts()
    notify()
  })
} catch {
  // Pas d'événement de stockage disponible.
}

/* --------------------------------------------------------------------------
   Administration (côté navigateur uniquement)
   -------------------------------------------------------------------------- */

function isAdminAuthenticated() {
  try {
    return sessionStore.getItem(ADMIN_SESSION_KEY) === 'authenticated'
  } catch {
    return false
  }
}

function getPassword() {
  try {
    return localStore.getItem(ADMIN_PASSWORD_KEY) || DEFAULT_PASSWORD
  } catch {
    return DEFAULT_PASSWORD
  }
}

function loginAdmin(password) {
  if (String(password ?? '').trim() !== getPassword()) return false
  try {
    sessionStore.setItem(ADMIN_SESSION_KEY, 'authenticated')
  } catch {
    // Session impossible : elle restera active jusqu'au rechargement.
  }
  return true
}

function logoutAdmin() {
  try {
    sessionStore.removeItem(ADMIN_SESSION_KEY)
  } catch {
    // Rien à nettoyer.
  }
}

function resetAdminPassword(recoveryCode, newPassword) {
  const value = String(newPassword ?? '').trim()
  if (!value) return { ok: false, error: 'Saisissez un nouveau mot de passe.' }
  if (String(recoveryCode ?? '').trim() !== DEFAULT_RECOVERY_CODE) {
    return { ok: false, error: 'Code de récupération incorrect.' }
  }

  try {
    localStore.setItem(ADMIN_PASSWORD_KEY, value)
  } catch {
    return { ok: false, error: 'Impossible d’enregistrer le mot de passe dans ce navigateur.' }
  }
  return { ok: true }
}

  ZH.store = {
    getProducts,
    getProductById,
    getFavorites,
    createProduct,
    updateProduct,
    deleteProduct,
    resetProducts,
    isAdminAuthenticated,
    loginAdmin,
    logoutAdmin,
    resetAdminPassword,
    setTheme: (value) => localStore.setItem('theme', value),
  };
})();
