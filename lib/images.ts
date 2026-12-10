import { existsSync } from 'node:fs'
import path from 'node:path'

/** Chemin public si le fichier a été déposé dans public/images/home, sinon null. */
export function image(file: string): string | null {
  return existsSync(path.join(process.cwd(), 'public', 'images', 'home', file))
    ? `/images/home/${file}`
    : null
}
