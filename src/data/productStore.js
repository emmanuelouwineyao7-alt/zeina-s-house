import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  runTransaction,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore'
import { useSyncExternalStore } from 'react'
import { auth, db, firebaseConfigured } from '../config/firebase.js'
import { PERFUMES } from './perfumes.js'

const STORAGE_KEY = 'zeinas_products'
const PRODUCT_COLLECTION = 'products'
const COUNTER_DOCUMENT = 'settings/catalogue'
const listeners = new Set()
const productsRef = db ? collection(db, PRODUCT_COLLECTION) : null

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

function persist() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(products))
  } catch {
    // Firestore reste la source de vérité si le cache local est indisponible.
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

function requireDatabase() {
  if (!firebaseConfigured || !db) {
    throw new Error('Firebase n’est pas configuré pour ce site.')
  }
  if (!auth?.currentUser) {
    throw new Error('Connectez-vous à l’administration pour modifier les produits.')
  }
}

function throwFirestoreError(error) {
  if (error?.code === 'permission-denied') {
    throw new Error('Firebase a refusé la modification. Vérifiez les règles Firestore et le compte admin.')
  }
  if (error?.code === 'unavailable') {
    throw new Error('Firebase est inaccessible. Vérifiez votre connexion Internet.')
  }
  throw new Error(error?.message || 'Impossible d’enregistrer le produit dans Firebase.')
}

function nextId() {
  const counterRef = doc(db, COUNTER_DOCUMENT)
  const largestProductId = products.reduce(
    (largest, perfume) => Math.max(largest, Number(perfume.id) || 0),
    0,
  )

  return runTransaction(db, async (transaction) => {
    const counter = await transaction.get(counterRef)
    const lastId = counter.exists() ? Number(counter.data().lastProductId) || 0 : 0
    const id = Math.max(lastId, largestProductId) + 1
    transaction.set(counterRef, { lastProductId: id })
    return id
  })
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getSnapshot() {
  return products
}

let products = typeof window === 'undefined' ? cloneSeed() : readStoredProducts()

if (productsRef) {
  onSnapshot(
    productsRef,
    (snapshot) => {
      if (snapshot.empty) {
        apply(cloneSeed())
        return
      }

      const remoteProducts = snapshot.docs
        .map((item) => normalize(item.data(), Number(item.id)))
        .sort((a, b) => a.id - b.id)
      apply(remoteProducts)
    },
    (error) => {
      console.error('Lecture Firestore impossible:', error)
    },
  )
}

export function useProducts() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

export function getProductById(id) {
  return products.find((perfume) => perfume.id === Number(id)) || null
}

export async function initializeProductCatalogue() {
  requireDatabase()

  try {
    const snapshot = await getDocs(productsRef)
    if (!snapshot.empty) return

    const seed = cloneSeed()
    const batch = writeBatch(db)
    seed.forEach((product) => {
      batch.set(doc(db, PRODUCT_COLLECTION, String(product.id)), normalize(product))
    })
    batch.set(doc(db, COUNTER_DOCUMENT), {
      lastProductId: seed.reduce((largest, product) => Math.max(largest, product.id), 0),
    })
    await batch.commit()
  } catch (error) {
    throwFirestoreError(error)
  }
}

export async function createProduct(values) {
  requireDatabase()

  try {
    const id = await nextId()
    const created = normalize({ ...values, id }, id)
    await setDoc(doc(db, PRODUCT_COLLECTION, String(id)), created)
    apply([...products, created])
    return created
  } catch (error) {
    throwFirestoreError(error)
  }
}

export async function updateProduct(id, values) {
  requireDatabase()
  const numericId = Number(id)
  if (!products.some((perfume) => perfume.id === numericId)) return null

  try {
    const updated = normalize({ ...values, id: numericId }, numericId)
    await updateDoc(doc(db, PRODUCT_COLLECTION, String(numericId)), updated)
    apply(products.map((perfume) => (perfume.id === numericId ? updated : perfume)))
    return updated
  } catch (error) {
    throwFirestoreError(error)
  }
}

export async function deleteProduct(id) {
  requireDatabase()
  const numericId = Number(id)
  if (!products.some((perfume) => perfume.id === numericId)) return false

  try {
    await deleteDoc(doc(db, PRODUCT_COLLECTION, String(numericId)))
    apply(products.filter((perfume) => perfume.id !== numericId))
    return true
  } catch (error) {
    throwFirestoreError(error)
  }
}

export async function resetProducts() {
  requireDatabase()

  try {
    const snapshot = await getDocs(productsRef)
    const seed = cloneSeed()
    const batch = writeBatch(db)

    snapshot.docs.forEach((item) => batch.delete(item.ref))
    seed.forEach((product) => {
      batch.set(doc(db, PRODUCT_COLLECTION, String(product.id)), normalize(product))
    })
    batch.set(doc(db, COUNTER_DOCUMENT), {
      lastProductId: seed.reduce((largest, product) => Math.max(largest, product.id), 0),
    })

    await batch.commit()
    apply(seed)
  } catch (error) {
    throwFirestoreError(error)
  }
}

export { STORAGE_KEY }
