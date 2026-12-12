# Le Nid du Clair de Lune : guide d'installation

L'application est un calendrier global de tes réservations (Airbnb, Booking.com, Agoda et Trip.com), accessible à une simple adresse web, avec identifiant et mot de passe.

- **Appli :** hébergée sur GitHub Pages (gratuit, dépôt public : seul le code est public).
- **Données, comptes et rôles :** Supabase, dans le projet « tomikoo Project ».
- **Synchronisation iCal :** toutes les 30 minutes.

| Rôle | Calendrier, noms, notes | Montants et revenus | Gestion de l'équipe |
|---|---|---|---|
| Administrateur (toi) | ✅ | ✅ | ✅ |
| Associé | ✅ | ✅ | ❌ |
| Gestionnaire | ✅ | ❌ (bloqué dans la base) | ❌ |
| Ménage | Seulement ses séjours affectés + rapport du jour | ❌ | ❌ |
| En attente (nouveau compte) | ❌ aucun accès | ❌ | ❌ |

## ✅ Déjà fait par Claude dans Supabase
- Tables, rôles et règles de sécurité (RLS).
- Fonction `sync-ical`, qui lit tes 4 calendriers toutes les 30 minutes. Testée : les 4 répondent.
- Fonction `export-ical`, un calendrier combiné à importer dans chaque plateforme.
- Tes liens iCal, rangés dans une table que personne ne peut lire depuis l'appli.
- Les réservations de décembre trouvées dans Gmail.
- `config.js`, rempli avec l'adresse du projet et la clé publique.

---

## Étape 1 : Régler la connexion dans Supabase (2 min)
1. Va dans **Authentication**, puis **Sign In / Providers**, et **désactive « Allow new users to sign up »**. On n'entre que sur invitation.
2. Va dans **Authentication**, puis **URL Configuration** :
   - **Site URL :** `https://<ton-pseudo-github>.github.io/nid-clair-de-lune/`
   - **Redirect URLs :** ajoute la même adresse.

## Étape 2 : Publier l'appli sur GitHub Pages (5 min)
1. Sur GitHub, clique sur **New repository**. Nom : `nid-clair-de-lune`, **Public**, sans README.
2. Dans le dépôt, clique sur **Add file**, puis **Upload files**, et dépose **le contenu du dossier du zip** (pas le dossier lui-même) :
   - `index.html`, `app.js`, `style.css`, `config.js`, `manifest.webmanifest`, `icon.svg`, `.gitignore`, `GUIDE.md` et le dossier `supabase`.
   - Clique ensuite sur **Commit changes**.
   - ⚠️ **Jamais** le fichier `PRIVE-liens-ical.sql`.
3. Va dans **Settings**, puis **Pages**. Dans *Source*, choisis **Deploy from a branch**, puis la branche `main` et le dossier `/ (root)`, et clique sur **Save**.
4. Après 1 à 2 minutes, l'appli est en ligne à l'adresse `https://<ton-pseudo>.github.io/nid-clair-de-lune/`.

## Étape 3 : Créer ton compte administrateur
1. Dans Supabase, va dans **Authentication**, puis **Users**, puis **Invite user**, et saisis ton e-mail.
2. Ouvre le lien reçu. L'appli te demande de choisir un mot de passe (12 caractères minimum).
3. Dis à Claude « passe-moi admin avec l'e-mail … », ou lance la dernière ligne de `PRIVE-liens-ical.sql` dans **SQL Editor**.
4. Recharge l'appli : les onglets **Revenus** et **Équipe** apparaissent.

## Étape 4 : Bloquer les plateformes entre elles (important)
Aujourd'hui, une réservation Trip.com ne bloque pas les dates sur Airbnb ni sur Booking. Pour corriger ça, ouvre `PRIVE-liens-ical.sql` (partie 2). Il y a **un lien par plateforme**. Colle chacun dans la plateforme indiquée :
- **Airbnb :** Calendrier, puis Disponibilités, puis Connecter des calendriers, puis Importer un calendrier.
- **Booking.com :** Extranet, puis Tarifs et disponibilités, puis Synchroniser les calendriers, puis Importer.
- **Agoda et Trip.com :** dans la rubrique iCal ou calendrier de l'espace hôte, choisis Importer.

Chaque lien contient les séjours de toutes les **autres** plateformes. Les dates vendues quelque part sont donc bloquées partout, avec un délai qui dépend de chaque plateforme, de quelques minutes à quelques heures.

## Étape 5 : Ajouter ton associé, les gestionnaires et le personnel de ménage
1. Dans Supabase : **Authentication**, puis **Users**, puis **Add user**, puis **Create new user** (coche **Auto Confirm User**).
2. Un nouveau compte n'a **aucun accès** (« En attente ») tant que tu ne lui as pas donné un rôle dans l'onglet **Équipe** de l'appli.
3. Pour Madé et Komang :
   - rôle **Ménage** ;
   - dans « Personnel de ménage », sur leur fiche, choisis leur **compte de connexion** et saisis leur **numéro WhatsApp** (un numéro en 08… est converti en 628… automatiquement).
   - Leur écran s'ouvre en bahasa indonesia et ne montre que leurs séjours et leur rapport du jour.

**Sur téléphone :** ouvre l'adresse dans Safari ou Chrome, puis choisis *Partager*, puis *Sur l'écran d'accueil*.

---

## Utilisation
- **Calendrier :** une couleur par plateforme. Un séjour vu seulement dans les calendriers iCal s'affiche « Occupé (…) » ou « Bloqué sur Airbnb » : clique dessus pour ajouter le nom et le montant.
- **⚠ :** deux séjours qui se chevauchent, donc une double réservation possible.
- **Revenus :** total net par mois d'arrivée, en roupies et en euros, au taux BCE du jour de réservation. Booking.com y apparaît via sa facture mensuelle, comptée sur les départs.

## Sécurité (résumé)
- Les règles RLS bloquent les montants pour les gestionnaires, même en contournant l'appli.
- Les liens iCal et les clés sont dans la base et dans le coffre chiffré (Vault), jamais dans le code.
- L'inscription libre est désactivée (étape 1).
- Le code publié ne contient que la clé publique (*publishable*), prévue pour ça.
