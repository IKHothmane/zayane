Photos des PRODUITS, un dossier par modèle : vintage/, heritage/, cognac/, atlas/ (.webp, 4:3 conseillé).
Noms de fichiers descriptifs, en minuscules, mots séparés par des tirets, sans accents (Google lit le nom pour comprendre l'image) :

- sac-voyage-homme-cuir-vintage-zayane.webp… : photo de la fiche et des cartes (champ `photo` de lib/catalogue.ts)
- sac-voyage-cuir-vintage-ouvert.webp… : photos de la galerie (champ `gallery`, avec un texte `alt` qui décrit la photo)
  Pour ajouter une photo : la déposer dans le dossier du modèle, l'ajouter dans `gallery`, puis redémarrer `npm run dev`.
  Viser 1600 px de large et moins de 300 Ko par photo ; Next.js sert ensuite des versions AVIF/WebP à la bonne taille.
  Changer le nom du fichier à chaque nouvelle photo (cache).
