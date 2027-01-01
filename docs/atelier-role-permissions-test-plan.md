# Plan de test — permissions des ateliers CoutureFlow

Ce plan doit être exécuté sur une base Supabase de staging avec des comptes de test distincts. Ne pas créer de données fictives dans la base de production.

| Test | Owner | Manager | Tailor | Assistant |
|---|---|---|---|---|
| Lire clients | Oui | Oui | Oui | Oui |
| Créer/modifier clients | Oui | Oui | Oui | Non |
| Lire commandes | Oui | Oui | Oui | Non |
| Créer/modifier commandes | Oui | Oui | Oui | Non |
| Enregistrer acompte/paiement | Oui | Oui | Non | Non |
| Lire paiements et dépenses | Oui | Oui | Non | Non |
| Créer/modifier dépenses | Oui | Oui | Non | Non |
| Lire mesures et modèles | Oui | Oui | Oui | Oui |
| Créer/modifier mesures et modèles | Oui | Oui | Oui | Non |
| Traiter les demandes de rendez-vous | Oui | Oui | Non | Oui |
| Gérer les membres et leurs rôles | Oui | Non | Non | Non |

## Cas de sécurité obligatoires
1. Un membre de l'atelier A ne lit ni ne modifie aucune donnée de l'atelier B.
2. Un assistant ne peut pas appeler directement une Server Action d'écriture non autorisée.
3. Un tailor ne peut pas appeler directement les RPC de paiement.
4. Un manager ne peut pas ajouter, retirer ou promouvoir un membre.
5. Aucun utilisateur ne peut rétrograder ou supprimer le propriétaire.
6. Une tentative d'écriture non autorisée est refusée par RLS, même si elle contourne l'interface.
7. Une commande avec acompte initial exige les droits de gestion des commandes et des finances.
8. Seuls owner, manager et assistant peuvent traiter une demande de rendez-vous ; tailor est refusé.

## Conditions avant production
- Exécuter et valider les migrations sur staging.
- Tester chaque cas avec des sessions authentifiées distinctes.
- Vérifier les politiques RLS, les fonctions RPC et les journaux.
- Obtenir une revue de sécurité avant d'appliquer les migrations en production.
