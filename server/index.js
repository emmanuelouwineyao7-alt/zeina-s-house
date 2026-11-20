/**
 * Serveur de production ZEINA'S HOUSE.
 *
 * - API CRUD des produits, stockée dans SQLite (volume persistant)
 * - Authentification administrateur avec jeton et mots de passe hashés
 * - Sert l'interface compilée (dist/) et l'API sur le même domaine
 */
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { DatabaseSync } from 'node:sqlite'
import { PERFUMES } from '../src/data/perfumes.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DIST_DIR = path.resolve(__dirname, '..', 'dist')
const DATA_DIR = process.env.DATA_DIR || __dirname
const DB_FILE = path.join(DATA_DIR, 'zeinas.db')
const PORT = Number(process.env.PORT) || 3001
const ALLOWED_ORIGIN = process.env.APP_URL?.replace(/\/$/, '') || ''
const SESSION_DURATION = 12 * 60 * 60 * 1000
const RATE_LIMIT_WINDOW = 60 * 1000
const RATE_LIMIT_MAX = 10

fs.mkdirSync(DATA_DIR, { recursive: true })

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
}

const clone = (value) => JSON.parse(JSON.stringify(value))
const asText = (value, fallback = '') =>
  typeof value === 'string' ? value : value == null ? fallback : String(value)

function readLegacyJson(file, fallback) {
  try {
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'))
    if (Array.isArray(fallback)) return Array.isArray(parsed) ? parsed : clone(fallback)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return clone(fallback)
    return { ...clone(fallback), ...parsed }
  } catch {
    return clone(fallback)
  }
}

function normalizeProduct(product, fallbackId = 1) {
  return {
    id: Number.isFinite(Number(product.id)) ? Number(product.id) : fallbackId,
    name: asText(product.name),
    brand: asText(product.brand),
    family: asText(product.family),
    size: asText(product.size),
    price: Number.isFinite(Number(product.price)) ? Number(product.price) : 0,
    image: asText(product.image),
    tag: asText(product.tag, 'luxury'),
    tagLabel: asText(product.tagLabel, 'Luxe'),
    description: asText(product.description),
  }
}

/* --------------------------------------------------------------------------
   Base de données
   -------------------------------------------------------------------------- */

const db = new DatabaseSync(DB_FILE)

db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    brand TEXT NOT NULL DEFAULT '',
    family TEXT NOT NULL DEFAULT '',
    size TEXT NOT NULL DEFAULT '',
    price INTEGER NOT NULL DEFAULT 0,
    image TEXT NOT NULL DEFAULT '',
    tag TEXT NOT NULL DEFAULT 'luxury',
    tagLabel TEXT NOT NULL DEFAULT 'Luxe',
    description TEXT NOT NULL DEFAULT ''
  );
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`)

const insertProduct = db.prepare(`
  INSERT INTO products (id, name, brand, family, size, price, image, tag, tagLabel, description)
  VALUES (@id, @name, @brand, @family, @size, @price, @image, @tag, @tagLabel, @description)
`)

const updateProductStatement = db.prepare(`
  UPDATE products SET
    name = @name, brand = @brand, family = @family, size = @size,
    price = @price, image = @image, tag = @tag, tagLabel = @tagLabel,
    description = @description
  WHERE id = @id
`)

const getSetting = db.prepare('SELECT value FROM settings WHERE key = ?')
const setSetting = db.prepare(`
  INSERT INTO settings (key, value) VALUES (?, ?)
  ON CONFLICT(key) DO UPDATE SET value = excluded.value
`)

const rowToProduct = (row) => normalizeProduct({ ...row })

function listProducts() {
  return db.prepare('SELECT * FROM products ORDER BY id').all().map(rowToProduct)
}

function getProduct(id) {
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id)
  return row ? rowToProduct(row) : null
}

function nextId() {
  const row = db.prepare('SELECT MAX(id) AS max FROM products').get()
  return (row?.max || 0) + 1
}

function replaceAll(products) {
  db.exec('BEGIN')
  try {
    db.exec('DELETE FROM products')
    products.forEach((product, index) => insertProduct.run(normalizeProduct(product, index + 1)))
    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

function seedProductsIfEmpty() {
  const row = db.prepare('SELECT COUNT(*) AS count FROM products').get()
  if (row?.count > 0) return

  const candidates = [process.env.INITIAL_PRODUCTS_FILE, path.join(__dirname, 'products.json')]
  let initial = null

  for (const file of candidates.filter(Boolean)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(file, 'utf8'))
      if (Array.isArray(parsed)) {
        initial = parsed
        break
      }
    } catch {
      // Fichier absent ou illisible : on utilise le catalogue intégré.
    }
  }

  replaceAll(initial || PERFUMES)
}

/* --------------------------------------------------------------------------
   Sécurité
   -------------------------------------------------------------------------- */

function hashSecret(value) {
  const salt = crypto.randomBytes(16).toString('hex')
  const hash = crypto.scryptSync(value, salt, 64).toString('hex')
  return `${salt}:${hash}`
}

function verifySecret(value, stored) {
  try {
    const [salt, hash] = String(stored).split(':')
    if (!salt || !hash) return false
    const candidate = crypto.scryptSync(value, salt, 64)
    const expected = Buffer.from(hash, 'hex')
    return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected)
  } catch {
    return false
  }
}

function seedSettingsIfEmpty() {
  const legacy = readLegacyJson(path.join(__dirname, 'settings.json'), {
    password: 'admin123',
    recoveryCode: 'zeinas2026',
  })

  if (!getSetting.get('password_hash')) {
    setSetting.run('password_hash', hashSecret(process.env.ADMIN_PASSWORD || legacy.password))
  }
  if (!getSetting.get('recovery_hash')) {
    setSetting.run(
      'recovery_hash',
      hashSecret(process.env.ADMIN_RECOVERY_CODE || legacy.recoveryCode),
    )
  }
}

seedProductsIfEmpty()
seedSettingsIfEmpty()

const sessions = new Map()

function issueToken() {
  const token = crypto.randomBytes(32).toString('hex')
  sessions.set(token, Date.now() + SESSION_DURATION)
  return token
}

function isAuthorized(req) {
  const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '')
  const expiresAt = sessions.get(token)
  if (!expiresAt) return false
  if (expiresAt < Date.now()) {
    sessions.delete(token)
    return false
  }
  return true
}

const rateLimitHits = new Map()

function isRateLimited(bucket, req) {
  const key = `${bucket}:${req.socket.remoteAddress || 'unknown'}`
  const now = Date.now()
  const entry = rateLimitHits.get(key)

  if (!entry || now - entry.start > RATE_LIMIT_WINDOW) {
    rateLimitHits.set(key, { start: now, count: 1 })
    return false
  }

  entry.count += 1
  return entry.count > RATE_LIMIT_MAX
}

function corsHeaders(req) {
  if (!ALLOWED_ORIGIN) return {}
  const origin = req.headers.origin
  if (origin && origin !== ALLOWED_ORIGIN) return {}

  return {
    'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    Vary: 'Origin',
  }
}

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
}

function sendJson(req, res, status, data) {
  const body = JSON.stringify(data)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    ...SECURITY_HEADERS,
    ...corsHeaders(req),
  })
  res.end(body)
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0

    req.on('data', (chunk) => {
      size += chunk.length
      if (size > 2_000_000) {
        reject(new Error('Requête trop volumineuse'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })

    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({})
        return
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')))
      } catch {
        reject(new Error('JSON invalide'))
      }
    })

    req.on('error', reject)
  })
}

const isValidBody = (body) => body && typeof body === 'object' && !Array.isArray(body)

function serveStatic(req, res, pathname) {
  const relative = decodeURIComponent(pathname).replace(/^\/+/, '')
  let filePath = path.resolve(DIST_DIR, relative || 'index.html')

  if (!filePath.startsWith(DIST_DIR)) {
    sendJson(req, res, 403, { error: 'Accès refusé' })
    return
  }

  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    filePath = path.join(DIST_DIR, 'index.html')
  }

  if (!fs.existsSync(filePath)) {
    sendJson(req, res, 404, { error: 'Dossier dist/ introuvable : lancez `npm run build`.' })
    return
  }

  const type = MIME_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream'
  res.writeHead(200, { 'Content-Type': type, ...SECURITY_HEADERS, ...corsHeaders(req) })
  fs.createReadStream(filePath).pipe(res)
}

/* --------------------------------------------------------------------------
   Routes
   -------------------------------------------------------------------------- */

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`)
  const pathname = url.pathname

  if (req.method === 'OPTIONS') {
    res.writeHead(204, { ...SECURITY_HEADERS, ...corsHeaders(req) })
    res.end()
    return
  }

  try {
    if (pathname.startsWith('/api/')) {
      // Lecture publique du catalogue.
      if (pathname === '/api/products' && req.method === 'GET') {
        sendJson(req, res, 200, listProducts())
        return
      }

      // Toutes les modifications nécessitent un jeton d'administrateur.
      if (req.method !== 'GET' && !isAuthorized(req) && !pathname.startsWith('/api/admin/')) {
        sendJson(req, res, 401, { error: 'Session administrateur requise' })
        return
      }

      if (pathname === '/api/products/import' && req.method === 'POST') {
        const body = await readBody(req)
        if (!Array.isArray(body.products)) {
          sendJson(req, res, 400, { error: 'Liste de produits invalide' })
          return
        }
        replaceAll(body.products)
        sendJson(req, res, 200, listProducts())
        return
      }

      if (pathname === '/api/products/reset' && req.method === 'POST') {
        replaceAll(PERFUMES)
        sendJson(req, res, 200, listProducts())
        return
      }

      if (pathname === '/api/products' && req.method === 'POST') {
        const body = await readBody(req)
        if (!isValidBody(body) || !body.name) {
          sendJson(req, res, 400, { error: 'Nom du produit obligatoire' })
          return
        }
        const product = { ...normalizeProduct(body), id: nextId() }
        insertProduct.run(product)
        sendJson(req, res, 201, product)
        return
      }

      const productMatch = pathname.match(/^\/api\/products\/(\d+)$/)

      if (productMatch && req.method === 'PUT') {
        const id = Number(productMatch[1])
        if (!getProduct(id)) {
          sendJson(req, res, 404, { error: 'Produit introuvable' })
          return
        }
        const body = await readBody(req)
        if (!isValidBody(body)) {
          sendJson(req, res, 400, { error: 'Données invalides' })
          return
        }
        const updated = { ...normalizeProduct(body), id }
        updateProductStatement.run(updated)
        sendJson(req, res, 200, updated)
        return
      }

      if (productMatch && req.method === 'DELETE') {
        db.prepare('DELETE FROM products WHERE id = ?').run(Number(productMatch[1]))
        sendJson(req, res, 200, { ok: true })
        return
      }

      if (pathname === '/api/admin/login' && req.method === 'POST') {
        if (isRateLimited('login', req)) {
          sendJson(req, res, 429, { error: 'Trop de tentatives. Réessayez plus tard.' })
          return
        }
        const body = await readBody(req)
        const stored = getSetting.get('password_hash')?.value
        const ok = verifySecret(String(body.password ?? '').trim(), stored)
        sendJson(req, res, 200, ok ? { ok: true, token: issueToken() } : { ok: false })
        return
      }

      if (pathname === '/api/admin/reset' && req.method === 'POST') {
        if (isRateLimited('reset', req)) {
          sendJson(req, res, 429, { error: 'Trop de tentatives. Réessayez plus tard.' })
          return
        }
        const body = await readBody(req)
        const stored = getSetting.get('recovery_hash')?.value
        if (!verifySecret(String(body.recoveryCode ?? '').trim(), stored)) {
          sendJson(req, res, 200, { ok: false, error: 'Code de récupération incorrect.' })
          return
        }
        const newPassword = String(body.newPassword ?? '').trim()
        if (!newPassword) {
          sendJson(req, res, 200, { ok: false, error: 'Saisissez un nouveau mot de passe.' })
          return
        }
        setSetting.run('password_hash', hashSecret(newPassword))
        sendJson(req, res, 200, { ok: true })
        return
      }

      if (pathname === '/api/admin/logout' && req.method === 'POST') {
        const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '')
        sessions.delete(token)
        sendJson(req, res, 200, { ok: true })
        return
      }

      sendJson(req, res, 404, { error: 'Route API inconnue' })
      return
    }

    serveStatic(req, res, pathname)
  } catch (error) {
    const status = error.message === 'JSON invalide' ? 400 : 500
    sendJson(req, res, status, { error: error.message || 'Erreur serveur' })
  }
})

server.listen(PORT, '0.0.0.0', () => {
  console.log(`ZEINA'S HOUSE — serveur prêt sur http://0.0.0.0:${PORT}`)
  console.log(`Données persistées dans ${DB_FILE}`)
})
