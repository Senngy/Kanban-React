# Documentation API - Kanban SaaS (Phase 2)

Cette documentation détaille les endpoints ajoutés lors de la Phase 2 pour la gestion des tableaux, de la collaboration et de l'audit log.

## Authentification
Tous les endpoints (sauf validation d'invitation) nécessitent un Header `Authorization: Bearer <JWT_TOKEN>`.

---

## 📋 Tableaux (Boards)

### Lister mes tableaux
`GET /boards`
- **Description** : Récupère tous les tableaux dont l'utilisateur est membre.
- **Réponse (200 OK)** : `Array<Board>`

### Créer un tableau
`POST /boards`
- **Corps de la requête** :
  ```json
  {
    "name": "Mon Projet",
    "visibility": "private" // ou "workspace"
  }
  ```
- **Réponse (201 Created)** : `Board` object.

### Détails d'un tableau
`GET /boards/:boardId`
- **Description** : Récupère les métadonnées d'un tableau spécifique.
- **Accès** : Membre (viewer minimum).

### Mettre à jour un tableau (Personnalisation)
`PATCH /boards/:boardId`
- **Description** : Modifier le nom, la visibilité, la couleur, le thème ou l'image de fond.
- **Accès** : Owner uniquement.
- **Corps de la requête (Optionnel)** :
  ```json
  {
    "name": "Nouveau Nom",
    "color": "#10B981",
    "theme": "dark",
    "background_url": "https://example.com/image.jpg"
  }
  ```
- **Réponse (200 OK)** : Tableau mis à jour.

---

## 👥 Collaboration & Membres

### Inviter un utilisateur par Email
`POST /boards/:boardId/invitations`
- **Description** : Action réservée à l'**Owner**. Envoie une invitation (gère l'existence de l'utilisateur ou non).
- **Corps de la requête** :
  ```json
  {
    "email": "collab@example.com",
    "role": "editor" // 'owner', 'editor', 'viewer'
  }
  ```
- **Réponse (201 Created)** : Objet invitation avec token (pour démo/débug).

### Accepter une invitation
`POST /boards/invitations/accept`
- **Description** : Rejoindre un tableau via un token reçu.
- **Corps de la requête** :
  ```json
  {
    "token": "32_chars_hex_token"
  }
  ```
- **Réponse (200 OK)** : Objet membre.

### Lister les membres
`GET /boards/:boardId/members`
- **Description** : Liste tous les collaborateurs d'un tableau avec leurs rôles.

### Gérer les rôles et transférer la propriété
`PATCH /boards/:boardId/members/:userId`
- **Description** : Changer le rôle d'un membre. Si le nouveau rôle est `owner`, la propriété globale du tableau est transférée à cet utilisateur.
- **Accès** : Owner uniquement.
- **Corps de la requête** :
  ```json
  {
    "role": "editor" // ou 'owner', 'viewer'
  }
  ```

### Expulser / Quitter un tableau
`DELETE /boards/:boardId/members/:userId` (Expulser - Owner uniquement)
`DELETE /boards/:boardId/leave` (Quitter soi-même)
- **Règle de sécurité** : Interdit si l'utilisateur est le **dernier owner** du tableau.

---

## 👤 Profil Utilisateur (Nouveau)

### Voir son profil
`GET /users/me`
- **Description** : Récupère les données de l'utilisateur connecté asynchrone (pour rafraîchir l'interface).

### Modifier son profil
`PATCH /users/me`
- **Description** : Mettre à jour son nom, email, préférences globales.
- **Corps de la requête** :
  ```json
  {
    "first_name": "John",
    "preferences": { "theme": "dark", "notifications": false }
  }
  ```

---

## 📜 Audit Log (Activités)

### Historique du tableau
`GET /boards/:boardId/activities`
- **Description** : Flux des 50 dernières actions majeures sur le tableau.
- **Types d'évènements** :
  - `card_created`, `card_moved`, `card_deleted`
  - `list_created`, `list_updated`, `list_deleted`
  - `member_invited`, `member_joined`, `member_left`, `member_role_updated`
  - `board_updated`, `ownership_transferred`
- **Payload** : Détails techniques de l'action (ex: listId source/destination).

---

## 🛠️ Schémas des Erreurs
- `400 Bad Request` : Paramètres invalides (ex: dernier owner quittant le board).
- `401 Unauthorized` : Token manquant ou expiré.
- `403 Forbidden` : Permissions insuffisantes (ex: viewer tentant d'inviter).
- `404 Not Found` : Tableau ou invitation inexistante.
- `410 Gone` : Invitation expirée (48h).
