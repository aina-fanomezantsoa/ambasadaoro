# Rôles

| Action | Visiteur / acheteur | Admin |
|--------|:---:|:---:|
| Voir le catalogue publié, favoris | oui | oui |
| Commander, envoyer un ID | oui (sa commande, avec code et téléphone) | non nécessaire |
| Suivre une commande, laisser un avis | oui (la sienne) | non |
| Créer, publier, retirer une annonce | non | oui |
| Valider ou refuser un paiement, livrer, annuler | non | oui |
| Gérer les litiges, changer les paramètres du compte | non | oui |
| Voir noms, téléphones | non | oui |

- Un seul admin : un e-mail et un mot de passe, ceux de `/admin/parametres` ou à défaut `ADMIN_EMAIL` et `ADMIN_PASSWORD_HASH` (BR-50). Tout autre essai est refusé.
- Aucun compte acheteur, aucune inscription. L'e-mail et le mot de passe se changent dans `/admin/parametres` ; en cas d'accès perdu, `npm run admin:reset` revient aux valeurs de l'environnement.
- L'admin ne peut pas supprimer une commande ni modifier un avis.
