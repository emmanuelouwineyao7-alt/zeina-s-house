/**
 * Importe un catalogue JSON vers une instance en ligne.
 *
 * Usage :
 *   API_URL=https://mon-app.up.railway.app ADMIN_PASSWORD=admin123 \
 *     node server/import.js server/products.json
 */
import fs from 'node:fs'

const base = (process.env.API_URL || 'http://localhost:3001').replace(/\/$/, '')
const password = process.env.ADMIN_PASSWORD || 'admin123'
const file = process.argv[2] || 'server/products.json'

const products = JSON.parse(fs.readFileSync(file, 'utf8'))
if (!Array.isArray(products)) throw new Error('Le fichier doit contenir un tableau de produits.')

const loginResponse = await fetch(`${base}/api/admin/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ password }),
})
const login = await loginResponse.json()

if (!login.ok || !login.token) {
  throw new Error('Connexion administrateur refusée. Vérifiez ADMIN_PASSWORD.')
}

const response = await fetch(`${base}/api/products/import`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${login.token}`,
  },
  body: JSON.stringify({ products }),
})

console.log(`Import ${response.status} : ${await response.text()}`)
