'use client'
import { useEffect, useState } from 'react'
import { subscribePush, unsubscribePush } from './actions'
import type { PushDevice } from '@/lib/sheet'

type State = 'loading' | 'unsupported' | 'off' | 'on'

const registration = () =>
  navigator.serviceWorker.register('/zayane-sw.js', { scope: '/zayane', updateViaCache: 'none' })

/** Attend que ce service worker soit actif (nécessaire avant de s'abonner). */
async function activeRegistration() {
  const reg = await registration()
  const worker = reg.installing ?? reg.waiting
  if (!reg.active && worker)
    await new Promise<void>((resolve) =>
      worker.addEventListener('statechange', () => {
        if (worker.state === 'activated') resolve()
      }),
    )
  return reg
}

/** Clé VAPID (base64url) en octets : certains iPhone refusent le texte. */
const keyBytes = (key: string) =>
  Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))

export default function PushToggle({ publicKey }: { publicKey: string }) {
  const [state, setState] = useState<State>('loading')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    const check = async (): Promise<State> => {
      if (!('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window))
        return 'unsupported'
      const sub = await (await registration()).pushManager.getSubscription()
      return sub && Notification.permission === 'granted' ? 'on' : 'off'
    }
    check()
      .then(setState)
      .catch(() => setState('unsupported'))
  }, [])

  async function enable() {
    setBusy(true)
    setMessage('')
    try {
      // Demandée directement après le clic : obligatoire sur iPhone.
      if ((await Notification.requestPermission()) !== 'granted') {
        setMessage('Notifications refusées : autorisez-les dans les réglages du téléphone.')
        return
      }
      const reg = await activeRegistration()
      // Un ancien abonnement (autre clé) empêcherait le nouveau.
      await (await reg.pushManager.getSubscription())?.unsubscribe()
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: keyBytes(publicKey),
      })
      const { error } = await subscribePush(sub.toJSON() as PushDevice)
      if (error) {
        await sub.unsubscribe()
        setMessage(error)
      } else setState('on')
    } catch {
      setMessage('Activation impossible sur cet appareil.')
    } finally {
      setBusy(false)
    }
  }

  async function disable() {
    setBusy(true)
    setMessage('')
    try {
      const sub = await (await registration()).pushManager.getSubscription()
      if (sub) {
        await unsubscribePush(sub.endpoint)
        await sub.unsubscribe()
      }
      setState('off')
    } finally {
      setBusy(false)
    }
  }

  if (state === 'loading') return null

  return (
    <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
      {!publicKey ? (
        <p>Notifications non configurées (variables VAPID_PUBLIC_KEY et VAPID_PRIVATE_KEY).</p>
      ) : state === 'unsupported' ? (
        <p>
          Notifications non disponibles ici. Sur iPhone : « Partager » puis « Sur l’écran d’accueil
          », et ouvrez l’application installée.
        </p>
      ) : (
        <button
          type="button"
          onClick={state === 'on' ? disable : enable}
          disabled={busy}
          className="btn rounded-md disabled:opacity-50"
        >
          {state === 'on' ? 'Désactiver les notifications' : 'Activer les notifications'}
        </button>
      )}
      {message && <p role="alert">{message}</p>}
    </div>
  )
}
