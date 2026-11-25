# GratLab Assets

Banque de visuels type Pinterest : affiches, mockups, textures, logos, fonds… à télécharger en **PSD** ou **PNG** pour vos projets web et mobile.

## Fonctionnalités
- Grille *masonry* responsive (2 → 6 colonnes), défilement infini, squelettes de chargement
- Recherche plein texte instantanée (SQLite FTS5, insensible aux accents), filtres catégorie / format, tris
- Fiche détail avec URL partageable (`/a/:id`), assets similaires, favoris (locaux), compteur de téléchargements
- Miniatures WebP générées à l'import (sharp), mises en cache 30 jours
- Upload / suppression protégés par jeton admin ; PSD accepté avec image d'aperçu
- Sécurité : Helmet (CSP), limitation de débit, validation stricte des formats, requêtes SQL préparées
- Accessible (clavier, `aria-*`, `prefers-reduced-motion`) et mode sombre automatique

## Démarrer
```bash
npm install
cp .env.example .env        # puis définir ADMIN_TOKEN
npm start                   # génère 31 assets de démo au 1er lancement, puis sert sur :3000
```
Sans `ADMIN_TOKEN`, le site est en lecture seule (aucun bouton d'ajout).

## API
| Méthode | Route | Rôle |
|---|---|---|
| GET | `/api/assets?q=&category=&format=&sort=&page=` | Liste paginée (24/page) |
| GET | `/api/assets/:id` | Détail + similaires |
| GET | `/api/assets/:id/download` | Téléchargement (compte +1) |
| POST | `/api/assets/:id/like` | Favori (+1 / `{undo:true}`) |
| POST | `/api/assets` | Upload (en-tête `x-admin-token`) |
| DELETE | `/api/assets/:id` | Suppression (admin) |

## Déploiement (Render)
`render.yaml` est fourni. Définir `ADMIN_TOKEN` ; pour conserver les uploads, ajouter un disque persistant et `DATA_DIR=/var/data` (le disque gratuit est éphémère : la démo est régénérée au redémarrage).

## Structure
`server.js` (API) · `db.js` (SQLite + FTS) · `lib/ingest.js` (import + miniatures) · `scripts/seed.js` (assets de démo originaux) · `public/` (interface)
