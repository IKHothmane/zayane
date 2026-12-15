const files = new Set((process.env.HOME_IMAGES ?? '').split(','))

/** Dossiers d’images, dans l’ordre de recherche (les noms de fichiers sont uniques). */
const folders = ['home', 'produits']

/** Chemin public si le fichier était présent dans public/images/{home,produits} au build, sinon null. */
export function image(file: string): string | null {
  const folder = folders.find((f) => files.has(`${f}/${file}`))
  return folder ? `/images/${folder}/${file}` : null
}
