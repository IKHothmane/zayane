'use client'
import { useEffect } from 'react'

/** Enregistre le service worker (nécessaire pour installer le site comme application). */
export default function PwaRegister({
  sw = '/sw.js',
  scope = '/',
}: {
  sw?: string
  scope?: string
}) {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return
    navigator.serviceWorker.register(sw, { scope, updateViaCache: 'none' }).catch(() => {})
  }, [sw, scope])
  return null
}
