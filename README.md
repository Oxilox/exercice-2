# Lab `exercice-2` — Exercices 2 et 4

Mini-dépôt d'entraînement pour **réparer** puis **compléter** un workflow GitHub Actions avant de toucher au fil rouge.

Le code est volontairement minuscule : un module de validation des notes MémoAtelier (`src/notes.js`) et ses tests (`test/notes.test.js`). Aucune dépendance externe : seul Node.js est nécessaire.

> Ce lab **n'est pas noté** et reste séparé du TP fil rouge. Une fois le principe compris, vous écrirez le pipeline du fil rouge dans **son** dépôt (`fil-rouge/TP.md`).

## Préparer le dépôt

1. Copiez **le contenu** de ce dossier dans un nouveau dossier hors du dépôt de cours (ex. `~/labs/exercice-2`).
2. Vérifiez en local :

   ```bash
   npm ci
   npm test        # 5 tests verts attendus
   ```

3. Créez un dépôt **personnel** sur GitHub (public ou privé), puis :

   ```bash
   git init
   git add .
   git commit -m "chore: initial lab"
   git branch -M main
   git remote add origin https://github.com/<vous>/exercice-2.git
   git push -u origin main
   ```

## Exercice 2 — Réparer un workflow cassé

Le fichier `ci-a-reparer.yml` fourni est un workflow qui contient **4 erreurs**. En local, tout marche ; sur GitHub, rien ne va.

Première étape : placez-le **là où GitHub cherche les workflows**, sous le nom `ci.yml`, puis committez et poussez.

**Objectif :** obtenir une pastille **verte** sur `main`.

Règles du jeu :

- On **ne réécrit pas** le fichier : on corrige **une erreur à la fois**, on pousse, on regarde ce qui change.
- Chaque correction doit s'appuyer sur ce que GitHub affiche (onglet Actions, nom du step rouge, ligne du log).
- La doc officielle est autorisée : <https://docs.github.com/actions>.

Pour chaque erreur, notez dans un tableau :

| # | Symptôme (ce que vous avez vu, et où) | Cause | Correction |
|---|---|---|---|
| 1 | | | |

**Livrable :** le tableau des 4 erreurs, rempli.

Questions à se poser :

- Pourquoi votre tout premier push n'a-t-il lancé **aucun** run ?
- L'erreur de `npm ci` parle de `package-lock.json`, qui est pourtant dans votre dépôt. Pourquoi le runner ne le voit-il pas ?
- Un **avertissement** affiché par `npm ci` annonçait une erreur avant qu'elle n'arrive. Lequel ?
- Pourquoi `npm ci` plutôt que `npm install` dans une CI ?

## Exercice 4 — Ajouter un scan

**Objectif :** brancher deux scans et constater qu'un secret supprimé reste détectable.

1. Ajoutez un job `gitleaks` qui :
   - récupère **tout l'historique** (`fetch-depth: 0` sur l'action de checkout) ;
   - lance gitleaks dans un conteneur :
     `docker run --rm -v "$PWD:/repo" zricethezav/gitleaks:v8.21.2 detect --source=/repo --verbose`
2. Ajoutez un job `audit` qui lance `npm audit --audit-level=high`.
3. Poussez : les trois jobs (`test`, `gitleaks`, `audit`) doivent être verts **en parallèle**.
4. Simulez une fuite sur une branche à part :

   ```bash
   git switch -c demo-fuite
   ```

   Générez un **faux** secret aléatoire (il ne donne accès à rien) :

   ```bash
   # Git Bash / Linux / macOS
   echo "SUPABASE_SERVICE_KEY=$(openssl rand -hex 32)" > src/secrets.txt
   ```

   ```powershell
   # PowerShell
   "SUPABASE_SERVICE_KEY=" + [guid]::NewGuid().ToString("N") + [guid]::NewGuid().ToString("N") | Set-Content src/secrets.txt
   ```

   Puis :

   ```bash
   git add src/secrets.txt && git commit -m "test: oups"
   git rm src/secrets.txt && git commit -m "fix: remove secret"
   git push -u origin demo-fuite
   ```

5. Ouvrez une **pull request** `demo-fuite` → `main`. Le job `gitleaks` est **rouge** alors que le fichier n'existe plus. Expliquez pourquoi.
6. Ajoutez un job `deploy` factice (`run: echo "deploy"`) avec `needs: [test, gitleaks, audit]` et une condition pour ne tourner que sur `main`. Sur la PR, vérifiez qu'il n'est **pas** exécuté.
7. Fermez la PR **sans la fusionner** et supprimez la branche `demo-fuite`.

Questions à se poser :

- Dans la vraie vie, que faut-il faire **en premier** quand un vrai secret a fuité ?
- Que se passerait-il sans `fetch-depth: 0` ?

## Pour aller plus loin (facultatif)

- Ajoutez `permissions: contents: read` en haut du workflow : à quoi cela sert-il ?
- Ajoutez un cache npm avec `actions/setup-node` (`cache: npm`) : pourquoi le `package-lock.json` est-il indispensable ?
- Remplacez `npm audit` par `trivy fs .` (image `aquasec/trivy`) et comparez les sorties.
