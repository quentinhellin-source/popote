# Popote – repas de la semaine & liste de courses

Application iPhone (web app installable) : planification des repas, recettes en ligne, liste de courses rangée par rayon.

## Mettre l'app sur iPhone

L'app doit être en ligne à une adresse https. Le plus simple et gratuit :

**Option A – Netlify Drop (2 minutes)**
1. Allez sur https://app.netlify.com/drop et créez un compte gratuit.
2. Glissez-déposez **tout le dossier `popote`** dans la page.
3. Netlify vous donne une adresse du type `https://xxxx.netlify.app`.

**Option B – GitHub Pages** : mettez le contenu du dossier dans un dépôt GitHub, puis Settings → Pages → « Deploy from branch ».

**Ensuite, sur chaque iPhone :**
1. Ouvrez l'adresse dans **Safari**.
2. Bouton **Partager** → **« Sur l'écran d'accueil »** → Ajouter.
3. L'app « Popote » apparaît avec son icône et s'ouvre en plein écran.

## Bon à savoir
- **Recettes** : ~790 recettes avec photos (TheMealDB), téléchargées une fois puis gardées sur le téléphone (mise à jour chaque semaine). Titres, ingrédients et étapes sont traduits automatiquement en français.
- **Plus de recettes** : Réglages → Fonctionnalités → « Source Spoonacular », puis collez une clé gratuite (spoonacular.com/food-api) pour +5000 recettes et des filtres temps/régime plus précis.
- **Rayons** : l'ordre par défaut suit un parcours type Colruyt. Ajustez-le dans Réglages → Rayons pour coller exactement à votre magasin. Quand vous changez le rayon d'un article, l'app s'en souvient.
- **Données** : elles restent sur chaque téléphone. Pour partager la liste : bouton Partager (envoi par message), puis « Coller une liste reçue » sur l'autre iPhone. Sauvegarde complète via Réglages → Données → Exporter.
- **Hors connexion** : la liste de courses et les repas planifiés fonctionnent sans réseau (pratique au magasin).
