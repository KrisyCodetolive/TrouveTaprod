# TrouveTaprod

## Déploiement avec un outil Docker Compose

Choisissez le dossier de travail `web` et le fichier `docker-compose.yml`.
Si l’outil demande un chemin depuis la racine du dépôt, indiquez `web/docker-compose.yml`.

- Dirigez le domaine vers le service **`app`**, en HTTP sur le port interne **3000**.
- Si le proxy tourne directement sur l’hôte, utilisez `127.0.0.1:3100` (port configurable avec `APP_PORT`).
- Définissez `APP_URL` (URL publique en HTTPS), `POSTGRES_PASSWORD` et `BETTER_AUTH_SECRET` dans l’outil. Utilisez deux secrets distincts, par exemple générés chacun avec `openssl rand -hex 32`. Conservez le mot de passe existant si la base est déjà initialisée.
- Gardez les volumes persistants. Le service `migrate` se termine après la mise à jour de la base, puis `app` démarre.

Le paiement est simulé. Consultez le [guide de développement et de déploiement VPS](web/README.md) avant toute mise en vente.
