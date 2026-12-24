# SupNum AI

Projet universitaire collaboratif : futur assistant intelligent pour les étudiants de SupNum.
Ce dépôt contient uniquement un squelette fonctionnel, sans chatbot, RAG, authentification ni connexion externe.

## Technologies

- Frontend : Next.js App Router, TypeScript, Tailwind CSS, ESLint et npm.
- Backend : Routes Next.js App Router, TypeScript et Server Components/Route Handlers.
- Intégrations futures (non installées) : Supabase PostgreSQL, Authentication, Google OAuth, Storage, pgvector, Gemini API, Sentence Transformers et architecture RAG.

## Structure et responsabilités

| Répertoire | Responsabilité |
| --- | --- |
| frontend/app/chatbot | Développeur UI chatbot |
| frontend/app/admin | Développeur UI administration ; documents et utilisateurs |
| frontend/app/auth | Développeur UI authentification ; callback réservé (HTTP 501) |
| frontend/components | Composants futurs chatbot, admin, auth et shared |
| frontend/lib | Développeur intégration ; API et Supabase |
| frontend/types | Types TypeScript partagés |
| frontend/public | Ressources publiques |
| frontend/src/backend | Logique backend TypeScript partagée |
| frontend/app/api | Route Handlers Next.js |
| database | Développeur base de données ; tables, fonctions et politiques futures |
| documents | Documents privés : reglement, cours, stages et planning |
| docs | Développeur documentation |

Le dossier préexistant SupNum_Assistant_IA est conservé sans modification.

### Team responsibilities

| Member | Responsibility |
| --- | --- |
| Siham | Chatbot UI |
| Mariem | Administration UI |
| Yehdihe | Authentication UI |
| Fatima | Landing Page |
| Mohamed | Report and presentation |
| Khabouze | Document collection, preparation and test questions |

## Frontend

Prérequis : Node.js 20.9 ou supérieur et npm.

```powershell
cd frontend
npm install
Copy-Item .env.example .env.local
npm run dev
```

Application : http://localhost:3000. Sous PowerShell, utiliser npm.cmd si npm.ps1 est bloqué.

```sh
npm run build
npm run typecheck
npm run lint
```

Pages : /, /chatbot, /admin, /admin/documents, /admin/users, /auth/login,
/auth/register et /auth/forgot-password. Chaque page contient seulement son titre.

## Backend

Depuis `frontend`, démarrer le serveur Next.js unique :

```powershell
npm run dev
```

API : http://localhost:3000/api ; GET /api/health renvoie `{"status":"ok"}`.

## Environnement

Les modèles .env.example ne contiennent aucun secret. Laisser les variables des
services externes vides à ce stade : aucune connexion n’est configurée.
Les variables NEXT_PUBLIC_* sont publiques. SUPABASE_SERVICE_ROLE_KEY et GEMINI_API_KEY
doivent rester exclusivement côté backend. Les fichiers locaux d’environnement sont ignorés.
Les modèles ne sont pas chargés par le backend minimal.

## Collaboration

- Travailler dans le périmètre attribué et coordonner les changements partagés.
- Garder les composants et intégrations non implémentés jusqu’à leur développement prévu.
- Proposer des changements ciblés et les faire relire par un autre membre.
- Vérifier build, TypeScript et ESLint avant de partager les changements frontend.
- Ne jamais versionner de secrets, environnements virtuels, dépendances ou PDF privés.
- Conserver les .gitkeep tant que les répertoires sont vides.
- Aucun service externe ni schéma SQL n’est activé par cette initialisation.

