# BebePoulpette 🐙

Un jeu cozy façon Tamagotchi : prends soin de **bebePoulpette**, une adorable bébé pieuvre orange. Jouable sur mobile depuis le web. React + TypeScript + Vite + SCSS, déployé en site statique sur **Azure Static Web Apps**.

## Développement local (Docker uniquement)

Aucune installation de Node requise sur la machine : tout tourne dans un container.

- **VS Code** : `Ctrl+Maj+B` → lance la tâche « 🐙 Lancer BebePoulpette (Docker) ».
- **Terminal** : `docker compose -f docker-compose.dev.yml up --build`

Puis ouvrir **http://localhost:5173** (HMR activé via polling de fichiers).

Arrêter : tâche « 🛑 Arrêter BebePoulpette (Docker) » ou `docker compose -f docker-compose.dev.yml down`.

## Build de production

```bash
npm run build   # tsc -b && vite build  →  dist/
```

## Déploiement GitHub Pages

En ligne sur **https://bebepoulpette.masquence.fr/**, publié par `.github/workflows/deploy-pages.yml` à chaque push sur `master` : build Vite, puis `index.html` copié en `404.html` pour que `/debug` fonctionne en accès direct.

Les fichiers de `public/` référencés en code passent par `import.meta.env.BASE_URL`, pour rester valides si le site est un jour servi sous un sous-chemin (`BASE_PATH`).

## Déploiement (Azure DevOps)

Deux pipelines, **sans Docker côté Azure** :

| Pipeline | Fichier | Rôle |
|---|---|---|
| Infra | `pipelines/infra-deploy.yml` | Provisionne le Static Web App via **Bicep** (`infra/main.bicep`). |
| Code | `pipelines/app-deploy.yml` | Build Vite sur agent hébergé puis déploie `dist/` sur le Static Web App. |

Les deux utilisent une **service connection Azure** déjà configurée dans le projet Azure DevOps.
Variables à adapter en tête de chaque pipeline : `azureServiceConnection`, `resourceGroup`, `staticWebAppName`, `location`.

## Structure

Voir le plan d'architecture pour le détail des dossiers `src/game` (logique pure), `src/hooks`, `src/components`, `src/minigames`.
