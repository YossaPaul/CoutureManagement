# CoutureFlow — rôles et permissions des ateliers

## Rôles conservés
- owner : propriétaire, contrôle total et gestion des membres.
- manager : gestion opérationnelle et financière, sans administration de l'équipe.
- tailor : clients, commandes, mesures et modèles ; pas de finances.
- assistant : consultation uniquement.

## Implémentation
- Les contrôles applicatifs sont centralisés dans `lib/atelier-permissions.ts`.
- Les Server Actions vérifient la permission avant toute écriture.
- La migration SQL applique des politiques RLS distinctes et sécurise les RPC.
- Le propriétaire seul peut ajouter, modifier ou retirer les membres.

## Sécurité et déploiement
La migration est préparée dans le dépôt mais n'est pas exécutée sur le projet Supabase connecté. Elle doit être testée sur une base de staging avec des comptes de chaque rôle avant toute application en production.
