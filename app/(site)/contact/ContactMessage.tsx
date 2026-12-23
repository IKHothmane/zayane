'use client'

import { Send } from 'lucide-react'
import styles from './contact.module.css'

export default function ContactMessage({ recipient }: { recipient: string }) {
  return (
    <form
      data-clarity-mask="true"
      className={styles.panel}
      onSubmit={(event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        const body = String(data.get('message')).trim()
        const subject = String(data.get('subject'))
        window.location.href = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
      }}
    >
      <h2>Envoyez-nous un message</h2>
      <label>
        {' '}
        Sujet
        <select name="subject">
          <option>Question sur un sac</option>
          <option>Suivi de commande</option>
          <option>Livraison et retours</option>
          <option>Partager mon avis et mes photos</option>
          <option>Autre demande</option>
        </select>
      </label>
      <label>
        Votre message
        <textarea
          name="message"
          required
          rows={3}
          maxLength={1000}
          placeholder="Décrivez votre demande…"
        />
      </label>
      <button type="submit">
        <Send size={17} aria-hidden />
        Ouvrir ma messagerie
      </button>
      <p>Vous pourrez relire et envoyer votre message depuis votre application e-mail.</p>
    </form>
  )
}
