# ZEINA'S HOUSE

Boutique de parfums React + Vite avec espace administrateur (CRUD produits) et API Node/SQLite.

## Développement local

Prérequis : Node.js **>= 22.5** (utilise `node:sqlite`).

```bash
npm install
npm run server   # API sur http://localhost:3001
npm run dev      # Interface sur http://127.0.0.1:5173
```

Le serveur de dev Vite proxifie `/api` vers `localhost:3001`.

## Version compilée locale

```bash
npm run build
npm run server
```

Ouvrez ensuite `http://localhost:3001` : l'interface et l'API sont servies ensemble.

## Données et comptes

- Catalogue : `server/zeinas.db` (table `products`), créé automatiquement.
- Admin : table `settings` avec mots de passe hashés (`scrypt` + sel).
- Par défaut : mot de passe `admin123`, code de récupération `zeinas2026`.
- Ces valeurs peuvent être définies via `ADMIN_PASSWORD` et `ADMIN_RECOVERY_CODE` au premier lancement.
- `DATA_DIR` permet de déplacer la base sur un volume persistant.

### Importer un catalogue existant

Depuis une instance en ligne :

```bash
API_URL=https://votre-app.up.railway.app ADMIN_PASSWORD=admin123 \
  npm run import-products -- server/products.json
```

La session administrateur est renvoyée sous forme de jeton, utilisé par l'interface pour les operations CRUD. Les mots de passe ne sont jamais stockés en clair.

## Déploiement en ligne

### Railway

1. Créez un projet Railway et ajoutez un **volume** monté sur `/data`.
2. Connectez le dépôt : le `Dockerfile` est détecté automatiquement.
3. Ajoutez les variables d'environnement de `.env.example` (`PORT=3000`, `DATA_DIR=/data`, `ADMIN_PASSWORD`, `ADMIN_RECOVERY_CODE`).
4. Déployez et utilisez l'URL HTTPS fournie.

### Fly.io

```bash
fly launch --no-deploy
fly volumes create zeinas_data --region cdg --size 1
fly deploy
```

`fly.toml` monte le volume sur `/data`, force HTTPS et configure le healthcheck sur `/api/products`.

## Sécurité

- Les endpoints de modification exigent un jeton renvoyé lors de la connexion.
- Les tentatives de connexion et de réinitialisation sont limitées à 10 par minute.
- CORS est limité à `APP_URL` si cette variable est définie.
- Pour une utilisation publique, changez impérativement les identifiants par défaut.
