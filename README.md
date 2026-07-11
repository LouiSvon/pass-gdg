# GDG Marseille — Pass Digital (MVP)

Carte de membre digitale certifiée avec QR code de vérification signé HMAC.
Stack : **Next.js 14 (App Router) + TypeScript + Tailwind + SQLite** (dev) / **Supabase** (prod).

## Démarrage rapide

```bash
# 1. Installer les dépendances
pnpm install     # ou npm install / yarn

# 2. Configurer l'environnement
cp .env.example .env
# Générer un vrai secret :
openssl rand -base64 32
# Coller le résultat dans HMAC_SECRET
# Renseigner ADMIN_EMAILS avec votre email

# 3. Seed la base (10 membres fictifs)
pnpm seed

# 4. Lancer le dev server
pnpm dev

# → Ouvrir http://localhost:3000
```

## Ce qui est inclus

| Feature | Route | Statut |
|---|---|---|
| Landing avec cartes d'exemple | `/` | ✓ |
| Carte digitale publique (avec flip CSS) | `/pass/[id]?sig=...` | ✓ |
| Page de vérification (QR) | `/verify/[id]?sig=...` | ✓ |
| Dashboard admin (KPIs, liste, check-in) | `/admin` | ✓ |
| API création membre | `POST /api/pass` | ✓ |
| API vérification | `GET /api/verify/[id]` | ✓ |
| API check-in événement | `POST /api/checkin` | ✓ |
| Signature HMAC + tests | `lib/hmac.ts` + `tests/` | ✓ |
| Migration Supabase (prod) | `supabase/migrations/001_init.sql` | ✓ |

## Sécurité

L'URL du pass est signée : `sig = HMAC_SHA256(HMAC_SECRET, memberId + ":" + valid_until)`.
Modifier l'ID dans l'URL invalide automatiquement la signature. La comparaison utilise
`crypto.timingSafeEqual` pour éviter les timing attacks.

**Tester :**
```bash
pnpm test
```

## RGPD

- Consentement obligatoire (`rgpd_consent = true`) avant toute exposition publique
- Une carte sans consentement renvoie « Vérification échouée » sur `/verify/[id]`
- Endpoint `DELETE /api/pass/[id]` à implémenter pour le droit à l'effacement
- Champ `rgpd_consent_at` horodaté pour traçabilité
- Voir avec Mathias pour registre des traitements

## Passage en production (Supabase)

Le MVP utilise SQLite pour tourner instantanément en local. Pour la prod :

1. Créer un projet Supabase → récupérer les clés
2. Exécuter `supabase/migrations/001_init.sql` dans le SQL editor
3. Remplacer `lib/db.ts` par un client Supabase (`@supabase/supabase-js`)
4. Remplacer `lib/auth.ts` (cookie basique) par Supabase Auth Google OAuth
5. Configurer les Row Level Security policies (déjà dans la migration)
6. Déployer sur Vercel avec les env vars

## Architecture

```
app/
├── page.tsx                    # Landing avec cartes de démo
├── pass/[id]/
│   ├── page.tsx                # Server: vérifie la signature
│   └── PassCard.tsx            # Client: composant carte avec flip
├── verify/[id]/page.tsx        # Page publique de vérification
├── admin/
│   ├── page.tsx                # Login + dashboard (server)
│   └── AdminUI.tsx             # UI cliente (search, check-in)
└── api/
    ├── pass/route.ts           # POST création
    ├── verify/[id]/route.ts    # GET vérif JSON
    ├── checkin/route.ts        # POST scan
    └── admin/
        ├── login/route.ts      # POST/DELETE cookie admin
        └── members/route.ts    # GET liste

lib/
├── db.ts       # SQLite + helpers
├── hmac.ts     # Signature + vérif timing-safe
├── qr.ts       # Génération QR code
└── auth.ts     # Vérif cookie admin

tests/hmac.test.ts   # 8 tests Vitest
```

## Roadmap (post-MVP)

**V2 — Gamification**
- Table `xp_events` déjà en place
- Ajouter `/api/xp` + badges dynamiques sur la carte
- Shop / catalogue de récompenses
- Leaderboard admin

**V3 — Notifications & avantages partenaires**
- Push notifications (Web Push API)
- Face arrière : codes promo dynamiques, QR partenaire

## Migration vers le site principal

Deux options avec Moussandou :
1. **Sous-domaine dédié** : `pass.gdg-marseille.dev` → ce repo déployé tel quel
2. **Route intégrée** : copier les dossiers `app/pass`, `app/verify` et `lib/` dans son Next.js

L'API et le front sont volontairement découplés pour permettre les deux.
