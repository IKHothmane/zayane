import { readFileSync } from 'node:fs'

let cache: Record<string, string> | null = null

/** Réglages locaux : fichier .zayane-local (CLE=valeur par ligne), ignoré par git. */
function fromLocalFile() {
  if (cache) return cache
  const out: Record<string, string> = {}
  try {
    for (const raw of readFileSync('.zayane-local', 'utf8').split(/\r?\n/)) {
      const m = raw.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/)
      if (m && !raw.trim().startsWith('#')) out[m[1]] = m[2]
    }
  } catch {
    // fichier absent
  }
  return (cache = out)
}

/** Variable d'environnement, sinon valeur du fichier local .zayane-local. */
export function getEnv(name: string): string {
  return process.env[name] || fromLocalFile()[name] || ''
}
