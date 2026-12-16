# TrouveTaprod : application du POC

Next.js 16, shadcn/ui, PostgreSQL, Redis, Docker.

## Lancer sur votre ordinateur

Il faut Node 22, Docker et ffmpeg.

```bash
cd web
npm install
docker compose up -d        # base (port 5440) et cache (port 6390)
npm run db:migrate
npm run seed                # 3 prods d'exemple (facultatif)
npm run dev                 # http://localhost:3100
```

Le fichier `.env` local existe déjà. Sur une autre machine, créez-le avec les variables de `.env.example`, plus `DATABASE_URL`, `REDIS_URL`, `BETTER_AUTH_URL=http://localhost:3100` et `STORAGE_DIR=./storage`.

## Devenir administrateur

Créez d'abord votre compte dans l'application, puis :

```bash
npm run admin -- votre@email.com
```

La page `/admin` (lien dans « Moi ») permet de valider les arrangeurs, masquer une prod, traiter les signalements et suspendre un compte.

## Activer « Continuer avec Google »

1. Sur https://console.cloud.google.com, créez un projet.
2. Configurez l'écran de consentement OAuth (type « Externe »).
3. Identifiants → Créer → ID client OAuth → Application Web.
4. URI de redirection autorisés :
   - `http://localhost:3100/api/auth/callback/google`
   - `https://votre-domaine.com/api/auth/callback/google`
5. Copiez l'ID et le secret dans `GOOGLE_CLIENT_ID` et `GOOGLE_CLIENT_SECRET`, puis redémarrez.

## Déployer sur le VPS

Il faut un nom de domaine qui pointe vers le VPS : sans HTTPS, ni la connexion Google ni l'installation sur téléphone ne fonctionnent.

```bash
# copier le dossier web/ sur le VPS, puis dans ce dossier :
cp .env.example .env.production    # et remplir
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build
```

- Si les ports 80 et 443 sont libres, ajoutez `--profile https` avant `up` : le certificat est automatique.
- Sinon, faites pointer votre serveur web existant vers `127.0.0.1:3100`. Il doit transmettre l'en-tête `Host` et accepter des envois de 120 Mo (`client_max_body_size 120m;` avec nginx).

Administrateur sur le VPS :

```bash
docker compose -f docker-compose.prod.yml --env-file .env.production run --rm migrate npx tsx scripts/make-admin.ts votre@email.com
```

## Ce qui n'est pas encore fait

- **Paiement réel.** `PAYMENT_MODE=simulation` : n'importe quel acheteur peut « payer » sans argent. Ne pas ouvrir au public avec de vraies prods.
- Versement de 95 % au beatmaker (dépend du prestataire de paiement).
- Sauvegarde automatique hors du VPS.
- Vérification des e-mails et mot de passe oublié.
- La signature audio de la Maquette est ajoutée par le beatmaker, pas par l'application.
- Mentions légales à compléter ; contrat et confidentialité à faire relire par un juriste.

## Liste d'attente et back-office

- Sur `/arrangeur`, « Réserver ma place » enregistre nom + e-mail et envoie un mail de bienvenue.
- **Back-office** : `/backoffice` (mot de passe = `BACKOFFICE_PASSWORD`). Liste, recherche, export CSV, « Inviter à la bêta » (envoie un lien personnel `/invitation/<jeton>`), renvoi du mail, suppression.
- **Modifier les mails** : fichiers HTML `emails/bienvenue.html` et `emails/invitation.html` (variables `{{prenom}}`, `{{nom}}`, `{{lien}}` ; le sujet = balise `<title>`). Relancer l'appli après modification en production (image Docker à reconstruire).
- **SMTP** : variables `SMTP_*` et `MAIL_FROM` du fichier `.env`. En dev : `docker compose up -d mailpit`, boîte de test sur http://localhost:8026.
- Les invitations ne bloquent pas l'inscription : l'appli reste ouverte à tous pour l'instant.
