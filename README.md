# bourse-des-livres — MVP

Boilerplate pour la "Bourse des Livres" (livres + manuels) :
- Next.js API routes pour listings (CRUD), uploads présignés S3
- Prisma + PostgreSQL schema
- Upload S3 via presigned PUT
- Socket.IO server minimal pour messagerie en temps réel
- Script pour promouvoir un utilisateur en admin

Prérequis
- Node 18+
- PostgreSQL (DATABASE_URL)
- AWS S3 credentials (AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, S3_BUCKET, AWS_REGION)
- NEXTAUTH_SECRET, JWT_SECRET pour sockets

Installation rapide (local)
1. Copier les fichiers du repo localement.
2. Installer dépendances:
   npm install
3. Configurer .env (voir .env.example)
4. Générer Prisma client + migration:
   npx prisma generate
   npx prisma migrate dev --name init
5. Créer un utilisateur via UI / endpoint signup, puis promouvoir en admin:
   node scripts/set-admin.js --email=votre.email@exemple.com
6. Lancer Next.js (frontend + API):
   npm run dev
7. Lancer le serveur Socket.IO (optionnel):
   node server/socket.js

Commandes Git / création du dépôt GitHub (si vous créez le repo manuellement)
# initialiser et push
git init
git add .
git commit -m "Initial commit — bourse-des-livres MVP"
# créer le repo sur GitHub via l'interface web ou gh CLI, puis:
git remote add origin git@github.com:<votre-utilisateur>/bourse-des-livres.git
git branch -M main
git push -u origin main

Notes de sécurité
- Ne mettez jamais vos clés AWS ou secrets directement dans le repo.
- Activez 2FA pour votre compte admin.
- Restreindre l'origine CORS en prod et sécuriser le Socket.IO avec JWT ou session validée.