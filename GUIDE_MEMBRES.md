# Guide - Gestion Dynamique des Membres

## Vue d'ensemble

Ce guide explique comment utiliser la nouvelle fonctionnalité de gestion dynamique des membres dans les tontines.

## Fonctionnalités Principales

### 1. Création de Groupe avec Membres
Lors de la création d'un groupe, vous pouvez maintenant ajouter des membres directement :

- **Étape 1** : Informations de base (nom, description, max membres)
- **Étape 2** : Configuration financière (montant, fréquence, dates)
- **Étape 3** : **Ajouter les membres** (NOUVEAU - Nom et téléphone)
- **Étape 4** : Paramètres avancés

### 2. Ajout/Suppression de Membres
Après la création du groupe, vous pouvez :
- Ajouter de nouveaux membres via le bouton "+ Ajouter un membre"
- Supprimer des membres avec le bouton corbeille
- Voir la liste complète des membres avec leurs coordonnées

### 3. Visualisation des Données

#### Dashboard
- Affiche le nombre de membres par groupe
- Montre les 3 groupes les plus récents avec leurs stats

#### Détails du Groupe (GroupDetails)
- Information complète sur le groupe
- Liste tous les membres avec numéro de téléphone
- Bouton pour ajouter rapidement des membres
- Stats du groupe : montant, fréquence, nombre de membres max

#### Page Membres (Members)
- Affichage structuré de tous les membres
- Numérotation des membres
- Suppression individuelle des membres
- Formul aire d'ajout rapide

## Structure des Données

### Modèle Tontine
```javascript
{
  name: String,
  description: String,
  cotisationAmount: Number,
  frequency: String,
  startDate: Date,
  maxMembers: Number,
  isPrivate: Boolean,
  autoDistribution: Boolean,
  paymentMethods: [String],
  createdBy: ObjectId,
  members: [
    {
      _id: ObjectId,
      name: String,        // Nom du membre
      phone: String,       // Numéro de téléphone
      userId: ObjectId     // Référence utilisateur (optionnel)
    }
  ],
  tours: [...],
  timestamps: true
}
```

## API Endpoints

### Créer une Tontine avec Membres
```
POST /api/tontines
Content-Type: application/json

{
  "name": "Groupe Test",
  "description": "Mon groupe",
  "cotisationAmount": 5000,
  "frequency": "monthly",
  "startDate": "2025-12-20",
  "maxMembers": 10,
  "isPrivate": false,
  "autoDistribution": true,
  "paymentMethods": ["mobile_money", "cash"],
  "createdBy": "USER_ID",
  "members": [
    { "name": "Jean Dupont", "phone": "+229 97 45 67 89" },
    { "name": "Marie Assi", "phone": "+229 96 32 54 76" }
  ]
}
```

### Ajouter un Membre à une Tontine Existante
```
POST /api/tontines/:tontineId/members
Content-Type: application/json

{
  "name": "Nouveau Membre",
  "phone": "+229 95 11 22 33"
}
```

### Récupérer les Détails d'une Tontine
```
GET /api/tontines/:id
```

### Supprimer un Membre
```
DELETE /api/tontines/:tontineId/members/:memberId
```

## Composants Frontend

### CreateGroup.tsx
- 4 étapes pour créer un groupe
- Étape 3 : Ajouter les membres avec nom et téléphone
- Affiche le nombre de membres ajoutés vs max

### Members.tsx
- Gestion complète des membres du groupe
- Utilise useParams pour récupérer l'ID du groupe
- Interface moderne avec lucide-react

### GroupDetails.tsx
- Affiche les détails du groupe
- Section complète pour gérer les membres
- Stats du groupe (cotisation, fréquence, etc.)
- Buttons pour ajouter/supprimer des membres

## Flux d'Utilisation Typique

1. **Créer un groupe**
   - Aller sur "Nouveau Groupe"
   - Remplir étapes 1 et 2
   - **À l'étape 3** : Ajouter les membres (nom + téléphone)
   - Valider et créer

2. **Ajouter des membres après création**
   - Aller sur le groupe
   - Cliquer "+ Ajouter un membre"
   - Remplir nom et téléphone
   - Valider

3. **Gérer les membres**
   - Voir le groupe → Cliquer "Voir les détails"
   - Affichage de tous les membres
   - Suppression possible par membre
   - Addition facile de nouveaux membres

4. **Suivi des groupes**
   - Dashboard affiche les groupes avec stats
   - Voir nombre de membres pour chaque groupe
   - Stats dynamiques calculées en temps réel

## Validation & Règles

- **Nom requis** : Chaque membre doit avoir un nom
- **Téléphone requis** : Chaque membre doit avoir un numéro
- **Max membres** : Nombre limité par groupe (si défini)
- **Doublons** : Pas de vérification actuellement (à implémenter si nécessaire)

## Points d'Amélioration Futurs

- Validation des numéros de téléphone (format pays)
- Prévention des doublons
- Import CSV de membres
- Export de la liste des membres
- Assignation de rôles (admin, bénéficiaire)
- Historique des modifications de membres
- Notifications d'ajout de membres
- Photos de profil des membres

## Dépannage

### Erreur "Groupe non trouvé"
- Vérifier l'ID du groupe dans l'URL
- S'assurer que le groupe existe en base de données

### Erreur "Nombre maximum de membres atteint"
- Le groupe a atteint sa limite de membres
- Augmenter maxMembers ou créer un nouveau groupe

### Les membres n'apparaissent pas
- Vérifier que la requête POST a bien créé les membres
- Rafraîchir la page
- Vérifier dans la console les erreurs réseau

## Support
Pour toute question ou problème, consultez les logs du serveur et vérifiez :
1. Les routes sont correctement importées
2. MongoDB est connecté
3. Les modèles sont à jour
4. Les tokens d'authentification sont valides
