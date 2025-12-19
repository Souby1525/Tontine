# 🎯 TONTINE - Gestion Dynamique des Membres

> Système complet pour créer et gérer les tontines avec ajout dynamique des membres

## ✨ Qu'est-ce que C'est?

Un système d'application web moderne pour gérer les **tontines** (associations d'épargne) avec la possibilité de:
- ✅ Créer des groupes/tontines avec ses membres directement
- ✅ Ajouter/Supprimer des membres après création
- ✅ Gérer les cotisations et les distributions
- ✅ Suivre l'historique des transactions
- ✅ Interface moderne et intuitive

---

## 🚀 Démarrage Rapide

### 1️⃣ Installation

```bash
# Backend
cd backend
npm install
npm start

# Frontend (dans un autre terminal)
cd Front-end
npm install
npm run dev
```

### 2️⃣ Ouvrir l'Application
```
Frontend: http://localhost:5173
Backend API: http://localhost:5000/api
```

### 3️⃣ Tester
1. S'authentifier
2. Créer un groupe
3. À l'étape 3: Ajouter des membres
4. Créer et gérer!

---

## 📦 Technologies

| Stack | Technologies |
|-------|--------------|
| **Frontend** | React 18, TypeScript, Tailwind CSS, Lucide React |
| **Backend** | Node.js, Express.js, MongoDB, Mongoose |
| **Build** | Vite, npm |
| **Auth** | JWT |
| **API** | RESTful |

---

## 📂 Structure du Projet

```
Tontine/
├── backend/               # API Express
│   ├── models/           # Modèles MongoDB
│   ├── controllers/       # Logique métier
│   ├── routes/           # Endpoints API
│   └── server.js         # Démarrage
├── Front-end/            # React App
│   ├── src/components/   # Composants
│   ├── src/utils/        # Utilitaires API
│   └── vite.config.ts    # Config Vite
└── Documentation/        # Guides & docs
```

---

## 🎯 Fonctionnalités Principales

### 1. Création de Tontine
```
Étape 1: Informations de base
  → Nom, Description, Max membres

Étape 2: Configuration financière
  → Montant, Fréquence, Date début

Étape 3: ✨ AJOUTER LES MEMBRES
  → Nom et Téléphone directement

Étape 4: Paramètres avancés
  → Distribution, Méthodes paiement
```

### 2. Gestion des Membres
- ✅ Ajouter des membres à la création
- ✅ Ajouter des membres après création
- ✅ Voir tous les membres avec coordonnées
- ✅ Supprimer des membres
- ✅ Respecter les limites de taille

### 3. Dashboard Dynamique
- ✅ Vue d'ensemble de tous les groupes
- ✅ Stats en temps réel
- ✅ Groupes récents avec nombre de membres
- ✅ Transactions récentes

---

## 📖 Documentation

Consultez nos guides complets:

| Document | Description |
|----------|-------------|
| [README_DOCUMENTATION.md](README_DOCUMENTATION.md) | 📚 Guide de navigation de la doc |
| [GUIDE_MEMBRES.md](GUIDE_MEMBRES.md) | 📖 Guide complet d'utilisation |
| [RESUME_IMPLEMENTATION.md](RESUME_IMPLEMENTATION.md) | 📋 Résumé technique |
| [CHECKLIST_DEPLOIEMENT.md](CHECKLIST_DEPLOIEMENT.md) | ✅ Avant production |
| [CHANGELOG.md](CHANGELOG.md) | 🔄 Ce qui a changé |
| [STRUCTURE.md](STRUCTURE.md) | 📁 Arborescence |
| [EXEMPLES_API.json](EXEMPLES_API.json) | 📚 Exemples API |
| [TEST_MEMBRES.js](TEST_MEMBRES.js) | 🧪 Cas de test |

---

## 🔧 Configuration

### Backend (.env)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/tontine
JWT_SECRET=your_secret_key
NODE_ENV=development
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 📊 API Endpoints

### Tontines
```
POST   /api/tontines                    Créer une tontine
GET    /api/tontines                    Lister les tontines
GET    /api/tontines/:id                Détails d'une tontine
```

### Membres
```
POST   /api/tontines/:id/members        Ajouter un membre
DELETE /api/tontines/:id/members/:mid   Supprimer un membre
```

📚 Voir [EXEMPLES_API.json](EXEMPLES_API.json) pour tous les exemples

---

## ✅ Checklist d'Installation

- [ ] Node.js installé
- [ ] MongoDB démarré
- [ ] Backend npm dependencies installées
- [ ] Backend démarre sans erreur
- [ ] Frontend npm dependencies installées
- [ ] Frontend démarre sans erreur
- [ ] API répond sur localhost:5000
- [ ] Frontend accède à localhost:5173

---

## 🆘 Troubleshooting

| Problème | Solution |
|----------|----------|
| Port déjà utilisé | Changer PORT dans .env |
| MongoDB non connectée | Vérifier MONGODB_URI et service MongoDB |
| CORS error | Vérifier config CORS dans server.js |
| 404 API | Vérifier que les routes sont importées |
| Les membres n'apparaissent pas | Rafraîchir, consulter console |

---

## 🎓 Apprentissage

Concepts utilisés dans ce projet:
- ✅ React Hooks (useState, useEffect, useParams)
- ✅ Gestion d'état
- ✅ Appels API (Axios)
- ✅ Express.js RESTful API
- ✅ MongoDB & Mongoose
- ✅ Tailwind CSS & Lucide React
- ✅ TypeScript
- ✅ Validation & Erreur handling

---

## 🚀 Déploiement

Voir [CHECKLIST_DEPLOIEMENT.md](CHECKLIST_DEPLOIEMENT.md)

### Résumé Rapide
```bash
# 1. Vérifier la checklist
# 2. Backend: npm start
# 3. Frontend: npm run build
# 4. Déployer dist/
```

---

## 📞 Support

### Questions?
1. Consulter la [documentation](README_DOCUMENTATION.md)
2. Voir [GUIDE_MEMBRES.md](GUIDE_MEMBRES.md)
3. Consulter [EXEMPLES_API.json](EXEMPLES_API.json)

### Erreurs?
1. Vérifier [CHECKLIST_DEPLOIEMENT.md](CHECKLIST_DEPLOIEMENT.md)
2. Consulter section Troubleshooting ci-dessus
3. Voir logs backend & frontend

---

## 📈 Roadmap Futur

- [ ] Import CSV de membres
- [ ] Export de rapports
- [ ] Photos de profil
- [ ] Notifications
- [ ] Mobile app
- [ ] Paiements en ligne
- [ ] Historique complet

---

## 📝 Licence

À définir selon votre projet

---

## 👥 Contribuer

Les contributions sont les bienvenues!
1. Fork le projet
2. Créer une branche
3. Faire les changements
4. Push et Pull Request

---

## 🎉 Remerciements

Merci d'utiliser ce système de gestion de tontines!

---

## 📅 Dates Importantes

- **Création:** 16 décembre 2025
- **Dernière mise à jour:** 16 décembre 2025
- **Statut:** ✅ **Production Ready**

---

## 📞 Contact

Pour des questions ou des suggestions, n'hésitez pas à contacter!

---

**Prêt à gérer vos tontines? 🚀**

Consulter [README_DOCUMENTATION.md](README_DOCUMENTATION.md) pour démarrer!
