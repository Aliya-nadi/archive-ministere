# 🗄️ GED Ministérielle

Système de Gestion Électronique des Documents et Archives Ministérielles. Plateforme de dépôt, recherche, workflow de validation et audit des documents archivés.

## Stack technique

- **Backend** : Node.js, Express, PostgreSQL (`pg`), JWT pour l'authentification, bcrypt pour les mots de passe, Multer pour l'upload de fichiers, Helmet et express-rate-limit pour la sécurité
- **Frontend** : HTML/CSS/JS statique, Tailwind CSS (via CDN)

## Fonctionnalités principales

- Authentification et gestion des rôles (RBAC)
- Dépôt et consultation de documents
- Recherche de documents
- Workflow de validation
- Journal d'audit
- Gestion des utilisateurs

## Prérequis

- Node.js (v18 ou plus recommandé)
- npm
- PostgreSQL installé et un serveur actif

## Installation

1. Cloner le dépôt

```bash
git clone https://github.com/Aliya-nadi/archive-ministere.git
cd archive-ministere
```

2. Installer les dépendances

```bash
npm install
```

## Configuration

Créer un fichier `.env` à la racine du projet avec les variables suivantes :
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=nom_de_ta_base
DB_USER=ton_utilisateur_postgres
DB_PASSWORD=ton_mot_de_passe
JWT_SECRET=une_cle_secrete_a_definir


Adapter les valeurs selon ta configuration PostgreSQL locale.

## Base de données

Le schéma de la base de données se trouve dans `backend/models/db.sql`. Importer ce fichier dans PostgreSQL avant de lancer le serveur :

```bash
psql -U ton_utilisateur -d nom_de_ta_base -f backend/models/db.sql
```

## Lancement

Depuis la racine du projet :

```bash
npm start
```

Le serveur démarre par défaut sur `http://localhost:3000` et sert à la fois l'API et le frontend.

- Page de connexion : `http://localhost:3000/pages/login.html`
- Tableau de bord : `http://localhost:3000/pages/dashboard.html`

## Structure du projet

archive-ministere/
├── backend/
│ ├── controllers/
│ ├── middleware/
│ ├── models/
│ │ └── db.sql
│ ├── routes/
│ ├── services/
│ ├── uploads/
│ └── server.js
├── frontend/
│ ├── assets/
│ ├── components/
│ └── pages/
└── index.html
