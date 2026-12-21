'use client'
import { useState, useEffect, useRef } from 'react'
import { useInstall } from './HeaderClient'
import { Bell, Download, X } from 'lucide-react'
import Link from 'next/link'
import { parseNotice, type Notice } from '@/lib/site-notice'

export default function SiteNotice() {
  const { installed, install, help } = useInstall()
  const dismissed = useRef('')
  const [notice, setNotice] = useState<Notice | null>(null)
  useEffect(() => {
    const controller = new AbortController()
    let busy = false
    async function refresh() {
      if (document.hidden || busy) return
      busy = true
      try {
        const response = await fetch('/api/notifications', { signal: controller.signal })
        const current = parseNotice(await response.json())
        if (!controller.signal.aborted)
          setNotice(current?.id === dismissed.current ? null : current)
      } catch {
      } finally {
        busy = false
      }
    }
    try {
      dismissed.current = localStorage.getItem('zayane-notice') || ''
    } catch {}
    void refresh()
    const timer = setInterval(refresh, 60000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      controller.abort()
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  useEffect(() => {
    if (!notice) return
    const timer = setInterval(() => {
      if (notice.expires <= Date.now()) setNotice(null)
    }, 1000)
    return () => clearInterval(timer)
  }, [notice])
  useEffect(() => {
    if (!notice || (notice.slug === 'install' && installed)) return
    const active = notice
    let cancelled = false
    async function notify() {
      if (
        document.hidden ||
        window.Notification?.permission !== 'granted' ||
        !navigator.serviceWorker
      )
        return
      try {
        const registration = await navigator.serviceWorker.ready
        const key = 'zayane-notified'
        if (
          cancelled ||
          document.hidden ||
          active.expires <= Date.now() ||
          localStorage.getItem(key) === active.id
        )
          return
        await registration.showNotification('ZAYANE', {
          body: active.message,
          tag: 'zayane-' + active.id,
          icon: '/icons/icon-192.png',
          data: { slug: active.slug },
        })
        localStorage.setItem(key, active.id)
      } catch {}
    }
    void notify()
    window.addEventListener('zayane-notifications-enabled', notify)
    return () => {
      cancelled = true
      window.removeEventListener('zayane-notifications-enabled', notify)
    }
  }, [notice, installed])
  if (!notice || (notice.slug === 'install' && installed)) return null
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-2 bg-ink px-3 text-sm text-ivory"
    >
      {notice.slug === 'install' ? (
        <>
          <Download size={18} aria-hidden className="shrink-0" />
          <div className="min-w-0 py-3 text-center break-words">
            <button type="button" className="underline underline-offset-4" onClick={install}>
              {notice.message}
            </button>
            {help && <p className="mt-2">{help}</p>}
          </div>
        </>
      ) : (
        <>
          <Bell size={18} aria-hidden className="shrink-0" />
          <Link
            className="min-w-0 py-3 break-words underline underline-offset-4"
            href={notice.slug ? '/collection/' + notice.slug : '/#collection'}
          >
            {notice.message}
          </Link>
        </>
      )}
      <button
        aria-label="Fermer la notification"
        className="icon-btn shrink-0"
        onClick={() => {
          dismissed.current = notice.id
          try {
            localStorage.setItem('zayane-notice', notice.id)
          } catch {}
          setNotice(null)
        }}
      >
        <X size={18} />
      </button>
    </div>
  )
}
