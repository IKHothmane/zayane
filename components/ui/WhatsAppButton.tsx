'use client'

import { usePathname } from 'next/navigation'

export default function WhatsAppButton({ url }: { url: string }) {
  const path = usePathname()
  const product = path.startsWith('/collection/')
  const message = product
    ? `Bonjour ZAYANE, j’ai une question sur ce sac : https://zayane.ma${path}`
    : 'Bonjour ZAYANE, j’ai une question sur vos sacs de voyage.'
  return (
    <a
      data-floating-whatsapp=""
      href={`${url}?text=${encodeURIComponent(message)}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contacter ZAYANE sur WhatsApp"
      title="Discuter sur WhatsApp"
      className={`fixed right-4 z-40 grid size-13 place-items-center rounded-full border-2 border-white bg-[#087c47] text-white shadow-lg hover:bg-[#056137] focus-visible:outline-2 focus-visible:outline-offset-2 ${product ? 'bottom-[calc(5.5rem+env(safe-area-inset-bottom))] min-[900px]:bottom-5' : 'bottom-[calc(1rem+env(safe-area-inset-bottom))]'}`}
    >
      <svg viewBox="0 0 24 24" width="30" height="30" fill="none" aria-hidden="true">
        <path
          stroke="currentColor"
          strokeWidth="1.65"
          d="M3.8 16.9A9.6 9.6 0 1 1 7.2 20.3L2.4 21.6Z"
        />
        <path
          fill="currentColor"
          d="M8.1 6.8c.3-.2.7-.2 1.1-.1.3 0 .5.4.6.7l.9 2.1c.1.3 0 .5-.2.8l-.8 1c-.2.2.1.6.3.9a8.5 8.5 0 0 0 3.5 2.8c.4.2.6.1.8-.2l1-1.2c.2-.3.5-.3.9-.1l2.1 1c.3.2.4.4.3.8-.1 1.4-1.5 2.4-2.9 2.4-1.5 0-4.2-1.2-6.2-3.2-1.7-1.7-3.8-5.4-1.4-7.7Z"
        />
      </svg>
    </a>
  )
}
