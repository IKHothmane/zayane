# ZAYANE

Prototype e-commerce Next.js / TypeScript / Tailwind 4 / PostgreSQL / Prisma 6.

## Démarrage

Node.js 22 recommandé. Installer PostgreSQL, créer une base, copier `.env.example` vers `.env` et renseigner DATABASE_URL. Puis :

```
npm install
npm run db:push
npm run dev
```

Production : définir NEXT_PUBLIC_SITE_URL avec le domaine HTTPS réel, appliquer des migrations Prisma versionnées, puis `npm run build` et `npm start`. Ne pas indexer le staging (protection par authentification).

## État

Catalogue SSR, fiches, panier local, demande de commande persistée en PostgreSQL avec prix recalculés serveur. Pas de paiement en ligne, stock réel, administration, authentification, confirmation automatique ni frais de livraison calculés. Les photos sont des emplacements explicites. Aucun avis inventé. Le logo SVG est une approximation vectorielle.

Avant publication : ajouter photos réelles, vérifier matériaux et prix, disponibilité, mentions légales, politique de confidentialité et retours, contact, protection anti-abus distribuée, idempotence, stock transactionnel, interface admin sécurisée, sauvegardes et tests. Ne pas utiliser la base en production avant ces étapes. Le build n'a pas été exécuté dans cet environnement.
