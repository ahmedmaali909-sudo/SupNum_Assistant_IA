# SupNum AI

Projet universitaire collaboratif : futur assistant intelligent pour les étudiants de SupNum.
Ce dépôt contient uniquement un squelette fonctionnel, sans chatbot, RAG, authentification ni connexion externe.

## Technologies

- Frontend : Next.js App Router, TypeScript, Tailwind CSS, ESLint et npm.
- Backend : Python, FastAPI et Uvicorn.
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
| backend | Développeur backend et IA |
| backend/app/routers | Routes futures |
| backend/app/services | Services externes futurs |
| backend/app/rag | Extraction, découpage, embeddings, recherche, prompts et pipeline futurs |
| backend/app/schemas | Schémas de données futurs |
| backend/app/core | Configuration et sécurité futures |
| backend/tests | Tests futurs |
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

Prérequis : Python 3.10 ou supérieur. Depuis la racine :

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
cd backend
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload
```

Si l’activation PowerShell est bloquée, utiliser directement
`..\.venv\Scripts\python.exe -m pip install -r requirements.txt` puis
`..\.venv\Scripts\python.exe -m uvicorn app.main:app --reload`.

Sur macOS/Linux : `source .venv/bin/activate` et `cp` à la place de `Copy-Item`.
API : http://localhost:8000 ; GET / renvoie
`{"message":"SupNum AI API is running"}` et GET /health renvoie `{"status":"ok"}`.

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

