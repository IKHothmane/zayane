import SiteNotifications from './SiteNotifications'
import Link from 'next/link'
import { STATUSES, adminConfigured, isAdmin, statusOf } from '@/lib/admin'
import { listOrders, sheetConfigured, type SheetOrder } from '@/lib/sheet'
import { logout, setStatus } from './actions'
import LoginForm from './LoginForm'
import PushToggle from './PushToggle'
import { pushPublicKey } from '@/lib/push'
import Image from 'next/image'
import { ArrowUpRight, KeyRound } from 'lucide-react'
import styles from './login.module.css'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'Administration des commandes',
  robots: { index: false, follow: false },
}

const dh = (n: number) => `${Number(n).toLocaleString('fr-FR')} DH`

export default async function Admin() {
  if (!adminConfigured())
    return (
      <main className="wrap py-16">
        <h1>Administration</h1>
        <p className="mt-4">
          Définissez le mot de passe : variable <strong>ADMIN_PASSWORD</strong>, ou fichier local{' '}
          <strong>.admin-password</strong>, puis redémarrez le serveur.
        </p>
      </main>
    )
  if (!(await isAdmin()))
    return (
      <div className={styles.screen}>
        <header>
          <nav className={styles.row} aria-label="Navigation de l’administration">
            <Link href="/" className={styles.brand}>
              <Image src="/logo.png" width={54} height={36} alt="" />
              ZAYANE
            </Link>
            <Link href="/contact">Contact</Link>
            <Link href="/" className={styles.shop}>
              Boutique <ArrowUpRight size={16} aria-hidden />
            </Link>
          </nav>
        </header>
        <main className={styles.main}>
          <Image
            src="/images/home/contact-riad.webp"
            alt=""
            fill
            sizes="(max-width: 760px) 1100px, 100vw"
            preload
            className={styles.riad}
          />
          <div className={styles.panel}>
            <div className={styles.badge}>
              <KeyRound size={24} strokeWidth={1.5} aria-hidden />
            </div>
            <h1>Administration</h1>
            <p>Connectez-vous pour gérer vos commandes.</p>
            <LoginForm />
          </div>
        </main>
        <footer>
          <div className={styles.row}>
            <span>© {new Date().getFullYear()} ZAYANE</span>
            <Link href="/confidentialite">Confidentialité</Link>
            <Link href="/mentions-legales">Mentions légales</Link>
          </div>
        </footer>
      </div>
    )

  let orders: SheetOrder[] = []
  let problem = ''
  if (!sheetConfigured())
    problem =
      'l’adresse du script (SHEETS_WEBHOOK_URL) n’est pas définie (fichier .zayane-local ou variable d’environnement).'
  else
    try {
      orders = await listOrders()
    } catch (e) {
      problem = e instanceof Error ? e.message : 'lecture impossible'
    }
  const count = (v: string) => orders.filter((o) => (o.statut || 'Nouvelle') === v).length

  return (
    <main className="wrap py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1>Commandes ({orders.length})</h1>
        <form action={logout}>
          <button className="btn rounded-md">Se déconnecter</button>
        </form>
      </div>

      <PushToggle publicKey={pushPublicKey()} />
      <SiteNotifications />

      {problem && (
        <p role="alert" className="mt-4 rounded-md bg-red-100 p-3 text-sm text-red-900">
          Impossible de lire le Google Sheet : {problem}
          <br />
          Vérifiez le script (nouvelle version déployée, accès « Tout le monde », SECRET identique à
          votre mot de passe) et l’adresse du script.
        </p>
      )}

      <ul className="mt-4 flex flex-wrap gap-2 text-sm">
        {STATUSES.map((s) => (
          <li key={s.value} className="rounded-full px-3 py-1" style={{ background: s.color }}>
            {s.label} : {count(s.value)}
          </li>
        ))}
      </ul>

      {!problem && orders.length === 0 && <p className="mt-8">Aucune commande pour le moment.</p>}

      <div className="mt-6 grid gap-4">
        {orders.map((o) => {
          const current = statusOf(o.statut || 'Nouvelle')
          return (
            <article
              key={o.id}
              className="rounded-xl border border-ink/15 p-4"
              style={{ background: current.color }}
            >
              <header className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-semibold">
                  {o.date} · <span className="font-mono text-xs">{o.id}</span>
                </p>
                <p className="rounded-full bg-white/70 px-3 py-0.5 text-sm font-semibold">
                  {current.label}
                </p>
              </header>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <dl className="grid gap-1 text-sm">
                  <div>
                    <dt className="inline font-semibold">Nom : </dt>
                    <dd className="inline">{o.name}</dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold">Téléphone : </dt>
                    <dd className="inline">
                      <a href={`tel:${o.phone}`}>{o.phone}</a>
                    </dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold">Ville et adresse : </dt>
                    <dd className="inline">{o.address}</dd>
                  </div>
                </dl>
                <div className="text-sm">
                  <p className="whitespace-pre-line">{o.produits}</p>
                  <p className="mt-1 font-semibold">
                    Total : {dh(o.total)} · {o.qte} article(s) · livraison gratuite
                  </p>
                </div>
              </div>
              <form action={setStatus} className="mt-4 flex flex-wrap gap-2">
                <input type="hidden" name="id" value={o.id} />
                {STATUSES.map((s) => (
                  <button
                    key={s.value}
                    name="status"
                    value={s.value}
                    disabled={current.value === s.value}
                    className="min-h-10 rounded-md border border-ink/25 bg-white px-3 text-sm font-semibold enabled:hover:bg-ink/5 disabled:opacity-50"
                  >
                    {s.label}
                  </button>
                ))}
              </form>
            </article>
          )
        })}
      </div>
    </main>
  )
}
