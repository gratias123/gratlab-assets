# GratLab Assets

Banque de visuels type Pinterest : affiches, mockups, textures, logos, fonds… à télécharger en **PSD** ou **PNG** pour vos projets web et mobile.

**Stack :** Express (Vercel Functions) · Supabase Postgres (recherche plein texte sans accents) · Supabase Storage (fichiers + miniatures servis par CDN) · front HTML/CSS/JS sans framework.

## Fonctionnalités
- Grille *masonry* responsive (2 → 6 colonnes), défilement infini, squelettes de chargement
- Recherche instantanée (accents ignorés, préfixes), filtres catégorie / format, tris
- Fiche détail avec URL partageable (`/a/:id`), assets similaires, favoris, compteur de téléchargements
- Les fichiers ne passent jamais par la fonction serverless : envoi direct navigateur → Supabase (URLs signées), téléchargement par redirection vers le CDN
- Réponses de l'API mises en cache sur le CDN Vercel (`s-maxage` + `stale-while-revalidate`)
- Ajout / suppression protégés par jeton admin ; PSD accepté avec une image d'aperçu
- Helmet (CSP), limitation de débit, validation stricte des chemins/formats, RLS activée (la base n'est lisible que par le serveur)
- Accessible (clavier, `aria-*`, `prefers-reduced-motion`), mode sombre automatique

## Mise en route locale
```bash
npm install
cp .env.example .env     # renseigner SUPABASE_SERVICE_ROLE_KEY et ADMIN_TOKEN
npm run seed             # (optionnel) envoie 31 visuels de démo originaux
npm run dev              # http://localhost:3000
```

## Déploiement sur Vercel
1. Importer le dépôt GitHub sur vercel.com (preset détecté automatiquement).
2. Variables d'environnement : `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_TOKEN`.
3. Déployer. Les visuels de démo : lancer `npm run seed` une fois en local, ou ajouter les vôtres depuis le bouton **Ajouter**.

## Base de données (déjà appliquée)
Tables et fonctions préfixées `ga_` (`ga_assets`, `ga_search_assets`, `ga_bump`) + bucket public `ga-assets`. RLS activée sans policy : seul `service_role` y accède.

## API
| Méthode | Route | Rôle |
|---|---|---|
| GET | `/api/assets?q=&category=&format=&sort=&page=` | Liste paginée (24/page) |
| GET | `/api/assets/:id` | Détail + similaires |
| GET | `/api/assets/:id/download` | +1 téléchargement puis redirection CDN |
| POST | `/api/assets/:id/like` | Favori (+1 / `{undo:true}`) |
| POST | `/api/admin/upload-urls` | URLs signées d'envoi (admin) |
| POST | `/api/admin/assets` | Enregistre un asset envoyé (admin) |
| DELETE | `/api/assets/:id` | Suppression (admin) |

Limite de taille d'un fichier : 50 Mo (plan gratuit Supabase).

## Mise à jour (Vercel)

- Les 31 assets de démo (PNG + PSD à calques) sont **générés au build** (`npm run build` → `scripts/build-demo.js`) dans `public/demo/`.
- Variables Vercel : `SUPABASE_URL`, `SUPABASE_ANON_KEY` (lecture), `ADMIN_TOKEN`.
- Pour activer « Ajouter » / suppression : ajouter `SUPABASE_SERVICE_ROLE_KEY` dans Vercel (jamais dans Git) puis redéployer.
