# Invitations des employés — CoutureFlow

## Configuration serveur requise

Ajouter la variable d'environnement **SUPABASE_SERVICE_ROLE_KEY** dans Vercel (Preview d'abord, puis Production uniquement après validation). Utiliser la clé secrète serveur du projet Supabase, jamais une clé publishable/anon. Cette variable ne doit jamais porter le préfixe `NEXT_PUBLIC_` et ne doit jamais être exposée dans le navigateur ou les journaux.

Définir également `NEXT_PUBLIC_SITE_URL` sur l'URL publique de l'environnement concerné afin que les liens d'invitation reviennent vers le bon domaine. Ajouter cette URL à la liste des URLs de redirection autorisées dans Supabase Auth. Pour Preview, utiliser l'URL Preview du déploiement testé.

Dans le modèle d'e-mail **Invite user** de Supabase Auth, conserver le lien de confirmation Supabase (`{{ .ConfirmationURL }}`) afin que le paramètre de redirection configuré par l'application soit respecté. Le callback `/auth/confirm` prend en charge le retour PKCE (`code`) et le retour `token_hash`.

## Parcours

1. Le propriétaire ouvre `/atelier/equipe`.
2. Il saisit l'adresse e-mail et choisit Responsable, Couturier ou Assistant.
3. Le serveur vérifie la permission `team.manage`.
4. Supabase Auth envoie l'invitation par e-mail.
5. Le serveur enregistre une invitation en attente liée à l'identifiant Auth, à l'atelier et au rôle.
6. Le destinataire confirme son adresse. `/auth/confirm` vérifie le token puis appelle `accept_atelier_invitation()`.
7. La fonction SQL vérifie l'identité, l'e-mail, le statut et l'expiration avant de créer l'adhésion.

Les rôles et l'identifiant de l'atelier ne sont jamais acceptés depuis les métadonnées utilisateur modifiables.

## Activation

- Appliquer d'abord les migrations de rôles puis d'invitations sur un projet Supabase de staging.
- Configurer les URLs de redirection Auth pour inclure `/auth/confirm`.
- Configurer la clé serveur dans les variables Preview.
- Tester invitation, acceptation, lien expiré, e-mail incorrect, doublon, tentative d'appel RPC sans invitation et séparation entre ateliers.
- Ne déployer en production qu'après validation explicite.
