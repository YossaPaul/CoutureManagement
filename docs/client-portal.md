# Portail client CoutureFlow

## Parcours d'accès
1. Le client crée un compte depuis la page de connexion avec son nom, son adresse e-mail et un mot de passe.
2. Le code à usage unique est envoyé par Resend.
3. Après validation du code, le serveur confirme l'adresse auprès de Supabase Auth.
4. Le serveur associe les fiches `clients` dont l'adresse correspond exactement (comparaison insensible à la casse) et qui ne sont pas déjà liées à un autre compte.
5. À la connexion, l'application appelle `get_client_portal_data`. Un compte ayant des fiches client est dirigé vers `/portail-client`; les autres comptes conservent le parcours atelier.

## Données exposées
Le portail retourne uniquement :
- le nom du client et le nom de l'atelier ;
- la référence, la description, le statut et la date prévue des commandes ;
- l'historique des statuts (sans notes internes) ;
- les mensurations enregistrées (sans notes internes).

Aucun montant, acompte, paiement, dépense, note interne ou donnée d'un autre client n'est exposé par cette fonction.

## Sécurité
- Les routes du portail sont protégées par le middleware d'authentification.
- `get_client_portal_data()` est une fonction SQL SECURITY DEFINER avec `search_path` vide et un filtre strict sur `clients.user_id = auth.uid()`.
- La fonction de liaison `link_verified_client_profiles(uuid,text)` est exécutable uniquement par `service_role`; elle est appelée depuis le serveur après validation du code OTP.
- Les clients ne reçoivent aucun droit SELECT direct sur les tables métier. Les politiques RLS existantes du personnel ne sont pas élargies.
- Les données restent en lecture seule depuis le portail client.

## Limites de cette première livraison
- Le portail affiche les commandes, leur progression et les mensurations. Il ne permet pas encore de modifier une commande, réserver un rendez-vous ou envoyer un message.
- Une fiche client doit contenir la même adresse e-mail que celle vérifiée par le client.
- L'interface est en français pour cette première livraison ; l'internationalisation FR/EN sera harmonisée dans une étape dédiée.
