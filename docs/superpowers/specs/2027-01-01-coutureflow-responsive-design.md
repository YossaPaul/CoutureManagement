# CoutureFlow — design responsive et parcours multi-ateliers

## Intention
Donner à CoutureFlow une présentation professionnelle adaptée aux ateliers de couture et utilisable confortablement sur téléphone, tablette et ordinateur. La direction visuelle combine une identité couture premium et la lisibilité d'un SaaS moderne.

## Objectifs
- Rendre la page d'accueil élégante, claire et convaincante.
- Harmoniser les composants communs des espaces atelier (navigation, cartes, formulaires, tableaux, états vides).
- Garantir une mise en page mobile-first sans débordement horizontal.
- Préserver le fonctionnement Next.js, Supabase, l'authentification et les règles d'isolation multi-ateliers.
- Vérifier le build du commit final et le parcours de sélection d'atelier.

## Hors périmètre
- Pas de refonte du backend ou du schéma Supabase.
- Pas de mise en production ni de fusion dans main.
- Pas de création des rôles employés ou du portail client dans cette phase.

## Approches considérées
1. Ajouter Tailwind et reconstruire l'interface : écarté, car cela augmente le risque et le coût sans nécessité dans ce dépôt qui utilise déjà CSS global.
2. Remplacer uniquement le hero d'accueil : trop limité, car les pages de gestion ont aussi besoin d'une meilleure adaptation mobile.
3. Conserver Next.js et les composants existants, refondre l'accueil avec des classes dédiées et consolider les règles CSS partagées : approche retenue pour limiter les régressions et traiter l'expérience globale.

## Direction retenue
- Palette : ivoire doux, vert forêt, accents laiton discrets, textes anthracite.
- Typographie : titres Manrope, interface DM Sans, avec des tailles fluides.
- Accueil : navigation simple, hero en deux colonnes qui s'empilent sur mobile, aperçu de tableau de bord, fonctionnalités et appel à l'action.
- Espace atelier : cartes et formulaires cohérents, tableaux défilants dans leur conteneur, grilles qui passent en une colonne, zones tactiles confortables.
- Responsive : petits écrans à partir de 360 px, tablettes, ordinateurs et grands écrans; aucune largeur fixe ne doit provoquer de scroll horizontal.

## Contraintes et sécurité
- Garder la branche `fix/initial-order-payment`.
- Ne jamais pousser sur `main` ni promouvoir en production.
- Ne pas modifier les contrôles RLS ou les données réelles pour simuler des comptes.
- Une vérification RLS par inspection des politiques n'est pas équivalente à un test de bout en bout avec deux sessions utilisateur réelles; cette limite doit être rapportée clairement.
