# CoutureFlow — rôles et permissions des ateliers

## Rôles conservés
- owner : propriétaire, contrôle total et gestion des membres.
- manager : gestion opérationnelle et financière, sans administration de l'équipe.
- tailor : clients, commandes, mesures et modèles ; pas de finances.
- assistant : consultation des données autorisées et traitement des demandes de rendez-vous ; aucun accès aux commandes ni aux finances.

## Permissions applicatives
- Les contrôles sont centralisés dans `lib/atelier-permissions.ts`.
- Les Server Actions vérifient les permissions côté serveur avant toute écriture.
- Les actions sur les rendez-vous sont réservées à `owner`, `manager` et `assistant`.
- Le propriétaire seul peut ajouter, modifier ou retirer les membres.

## Sécurité et déploiement
Les migrations de rôles doivent être validées sur une base de staging avec des comptes de chaque rôle avant toute application en production. L'audit dynamique multi-comptes et inter-ateliers reste un prérequis avant certification de la séparation des données.
