const files = new Set((process.env.HOME_IMAGES ?? '').split(','))

/** Chemin public si le fichier était présent dans public/images/home au build, sinon null. */
export function image(file: string): string | null {
  return files.has(file) ? `/images/home/${file}` : null
}
