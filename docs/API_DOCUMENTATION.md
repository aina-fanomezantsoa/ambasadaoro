# Server Actions

Entrées validées avec Zod. Réponse : `{ ok: true, data }` ou `{ ok: false, error }` (message en français).

| Action | Rôle | Entrées → sortie | Erreurs |
|--------|------|------------------|---------|
| `submitPayment` | public + code et téléphone | opérateur, ID → statut | expirée, ID déjà utilisé |
| `trackOrder` | public | code, téléphone → état | introuvable, trop d'essais |
| `createReview` | public + code et téléphone | note, commentaire | non livrée, déjà noté |
| `addView` | public | annonce | — |
| `saveListing`, `publishListing`, `withdrawListing` | admin | champs d'annonce | champs manquants, non autorisé |
| `markSold` | admin | annonce | non publiée, commande en cours |
| `signUpload`, `addPhoto`, `deletePhoto` | admin | annonce ou photo | 8 photos atteintes, photo trop lourde ou mauvais format, dernière photo d'une annonce publiée |
| `signBackground`, `saveBackground`, `removeBackground` | admin | image d'accueil | photo trop lourde ou mauvais format |
| `saveHome` | admin | titre, bio | texte trop long |
| `acceptPayment`, `rejectPayment` | admin | paiement | déjà traité |
| `markDelivered`, `cancelOrder` | admin | commande | statut incompatible |
| `openDispute`, `closeDispute` | admin | commande, motif, issue | délai de 7 jours dépassé |
| `requestEmail`, `verifyEmail` | admin | nouvel e-mail, puis code | adresse invalide, code incorrect ou expiré, trop d'essais |
| `changePassword` | admin | ancien, nouveau, confirmation | ancien incorrect, trop court, confirmation différente |
| `changeWhatsapp` | admin | numéro, mot de passe actuel | numéro invalide, mot de passe incorrect |

Toute action admin vérifie la session côté serveur. Le catalogue et la fiche sont lus par des Server Components.
