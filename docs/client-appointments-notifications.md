# Rendez-vous clients et notifications

## Parcours client
1. Le client se connecte avec un compte dont l'adresse e-mail est vérifiée.
2. Depuis « Mon espace client », il choisit son dossier atelier, une date/heure et peut ajouter une précision (500 caractères maximum).
3. La demande est enregistrée avec le statut « pending ».
4. Une notification interne est créée dans l'atelier concerné.
5. Le client retrouve le statut et la réponse de l'atelier dans son portail.

## Parcours atelier
- Ouvrir « Rendez-vous » depuis l'accueil de l'atelier.
- Consulter les demandes, le client, la date et les précisions.
- Un owner, manager ou assistant peut accepter ou refuser une demande, avec une note facultative.
- Les membres de l'atelier peuvent consulter les notifications et les marquer comme lues.

## Sécurité
- La création passe par une RPC qui vérifie auth.uid() et l'association clients.user_id.
- La date demandée doit se situer entre une heure et 90 jours dans le futur.
- Les tables sont protégées par RLS et les lectures staff sont limitées à l'atelier membre.
- Le client n'a aucun accès direct aux tables de demandes ou de notifications.
- Les demandes ne peuvent être traitées que par owner, manager ou assistant.
- Les montants, paiements et notes internes des commandes ne sont pas inclus dans les données du portail.

## Vérifications manuelles à effectuer avant Preview
- Compte client vérifié et associé à une fiche client : créer une demande.
- Vérifier qu'un autre compte client ne peut pas créer une demande sur cette fiche.
- Vérifier que la notification apparaît uniquement dans l'atelier concerné.
- Accepter puis refuser deux demandes distinctes et vérifier le statut dans le portail client.
- Vérifier qu'un membre d'un autre atelier ne voit ni demande ni notification.
- Vérifier qu'un tailor peut consulter les demandes mais ne peut pas les traiter.
- Vérifier le rendu mobile et les erreurs de date.

Aucun e-mail n'est envoyé pour les notifications de rendez-vous dans cette version : elles sont internes à CoutureFlow.
