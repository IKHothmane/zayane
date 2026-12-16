// Après chaque déploiement : node scripts/verify-env.mjs https://zayane.ma  (mot de passe admin dans HEALTH_KEY)
// Affiche les variables manquantes (jamais les valeurs). Code de sortie 1 si une variable manque.
const site = process.argv[2] ?? 'https://zayane.ma'
const key = process.env.HEALTH_KEY
if (!key) {
  console.error('Définissez HEALTH_KEY (mot de passe administrateur) dans votre terminal.')
  process.exit(2)
}
const r = await fetch(`${site}/api/health`, { headers: { 'x-health-key': key } })
if (r.status === 404) {
  console.error('Clé refusée ou route absente : ADMIN_PASSWORD du site ≠ HEALTH_KEY, ou ADMIN_PASSWORD manquant.')
  process.exit(1)
}
const j = await r.json()
for (const [name, present] of Object.entries(j.vars)) console.log(present ? 'OK     ' : 'ABSENT ', name)
process.exit(j.ok ? 0 : 1)
