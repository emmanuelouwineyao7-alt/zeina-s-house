import { useSyncExternalStore } from 'react'
import { supabase, supabaseConfigured } from '../config/supabase.js'
import { PERFUMES } from './perfumes.js'

const STORAGE_KEY = 'zeinas_products'
const PRODUCT_TABLE = 'products'
const IMAGE_BUCKET = 'product-images'
const MAX_IMAGE_SIZE = 5 * 1024 * 1024
const IMAGE_EXTENSIONS = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}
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
    return parsed.map((item, index) => normalize(item, index + 1))
  } catch {
    return cloneSeed()
  }
}

function persist() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(products))
  } catch {
    // Supabase reste la source de vérité si le cache local est indisponible.
  }
}

function apply(nextProducts) {
  products = nextProducts
  persist()
  listeners.forEach((listener) => listener())
}

function requireSupabase() {
  if (!supabaseConfigured || !supabase) {
    throw new Error('Supabase n’est pas configuré pour ce site.')
  }
}

function throwSupabaseError(error) {
  if (error?.code === '42501' || error?.message?.includes('row-level security')) {
    throw new Error('Supabase a refusé la modification. Vérifiez les règles SQL et le compte admin.')
  }
  if (error?.code === 'PGRST205' || error?.code === '42P01') {
    throw new Error('La table products est introuvable. Exécutez le fichier supabase/schema.sql.')
  }
  throw new Error(error?.message || 'Impossible d’enregistrer le produit dans Supabase.')
}

async function loadProducts() {
  if (!supabase) return

  const { data, error } = await supabase
    .from(PRODUCT_TABLE)
    .select('*')
    .order('id')

  if (error) {
    console.error('Lecture Supabase impossible:', error)
    return
  }

  apply(data.map((item) => normalize(item)))
}

let products = typeof window === 'undefined' ? cloneSeed() : readStoredProducts()

if (supabase) {
  void loadProducts()

  const channel = supabase
    .channel('public-products')
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: PRODUCT_TABLE,
    }, () => {
      void loadProducts()
    })
    .subscribe()

  if (typeof window !== 'undefined') {
    window.setInterval(() => {
      if (document.visibilityState === 'visible') void loadProducts()
    }, 10000)
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('beforeunload', () => {
      void supabase.removeChannel(channel)
    }, { once: true })
  }
}

export function useProducts() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => products,
    () => products,
  )
}

export function getProductById(id) {
  return products.find((perfume) => perfume.id === Number(id)) || null
}

export async function uploadProductImage(file) {
  requireSupabase()

  const extension = IMAGE_EXTENSIONS[file?.type]
  if (!extension) {
    throw new Error('Choisissez une image JPG, PNG ou WEBP.')
  }
  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error('La photo ne doit pas dépasser 5 Mo.')
  }

  const filePath = `${Date.now()}-${crypto.randomUUID()}.${extension}`
  const { error } = await supabase.storage
    .from(IMAGE_BUCKET)
    .upload(filePath, file, {
      cacheControl: '31536000',
      contentType: file.type,
      upsert: false,
    })

  if (error) {
    if (error.message?.includes('row-level security') || error.message?.includes('not allowed')) {
      throw new Error('Supabase a refusé la photo. Vérifiez les règles du bucket product-images.')
    }
    throw new Error(error.message || 'Impossible de téléverser la photo.')
  }

  const { data } = supabase.storage.from(IMAGE_BUCKET).getPublicUrl(filePath)
  return data.publicUrl
}

export async function initializeProductCatalogue() {
  requireSupabase()
  const { data: isAdmin, error: adminError } = await supabase.rpc('is_catalog_admin')
  if (adminError) throwSupabaseError(adminError)
  if (!isAdmin) {
    throw new Error('Ce compte n’a pas accès à l’administration.')
  }

  const { data, error } = await supabase.from(PRODUCT_TABLE).select('id').limit(1)
  if (error) throwSupabaseError(error)
  if (data.length > 0) return

  const seed = cloneSeed().map((perfume) => {
    const product = normalize(perfume)
    delete product.id
    return product
  })
  const { error: insertError } = await supabase.from(PRODUCT_TABLE).insert(seed)
  if (insertError) throwSupabaseError(insertError)

  await loadProducts()
}

export async function createProduct(values) {
  requireSupabase()
  const payload = normalize(values)
  delete payload.id

  const { data, error } = await supabase
    .from(PRODUCT_TABLE)
    .insert(payload)
    .select()
    .single()

  if (error) throwSupabaseError(error)
  const created = normalize(data)
  apply([...products, created].sort((a, b) => a.id - b.id))
  return created
}

export async function updateProduct(id, values) {
  requireSupabase()
  const numericId = Number(id)
  if (!products.some((perfume) => perfume.id === numericId)) return null

  const payload = normalize({ ...values, id: numericId }, numericId)
  const { data, error } = await supabase
    .from(PRODUCT_TABLE)
    .update(payload)
    .eq('id', numericId)
    .select()
    .single()

  if (error) throwSupabaseError(error)
  const updated = normalize(data, numericId)
  apply(products.map((perfume) => (perfume.id === numericId ? updated : perfume)))
  return updated
}

export async function deleteProduct(id) {
  requireSupabase()
  const numericId = Number(id)
  if (!products.some((perfume) => perfume.id === numericId)) return false

  const { error } = await supabase.from(PRODUCT_TABLE).delete().eq('id', numericId)
  if (error) throwSupabaseError(error)
  apply(products.filter((perfume) => perfume.id !== numericId))
  return true
}

export async function resetProducts() {
  requireSupabase()
  const maxSeedId = Math.max(...PERFUMES.map((perfume) => Number(perfume.id)))

  const { error: deleteError } = await supabase
    .from(PRODUCT_TABLE)
    .delete()
    .gt('id', maxSeedId)
  if (deleteError) throwSupabaseError(deleteError)

  for (const perfume of cloneSeed()) {
    const { error } = await supabase
      .from(PRODUCT_TABLE)
      .upsert(normalize(perfume))
    if (error) throwSupabaseError(error)
  }

  await loadProducts()
}

export { STORAGE_KEY }
