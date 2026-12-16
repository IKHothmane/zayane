'use client'
import { useActionState, useState } from 'react'
import { ArrowRight, Eye, EyeOff, LockKeyhole } from 'lucide-react'
import styles from './login.module.css'
import { login } from './actions'

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, { error: '' })
  const [visible, setVisible] = useState(false)
  const VisibilityIcon = visible ? EyeOff : Eye
  return (
    <form action={action} aria-busy={pending}>
      <label htmlFor="admin-password">Mot de passe</label>
      <div className={styles.field}>
        <LockKeyhole size={18} aria-hidden />
        <input
          id="admin-password"
          name="password"
          type={visible ? 'text' : 'password'}
          aria-describedby="login-error"
          aria-invalid={!!state.error}
          required
          autoComplete="current-password"
          maxLength={200}
        />
        <button
          type="button"
          aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          onClick={() => setVisible(!visible)}
        >
          <VisibilityIcon size={20} aria-hidden />
        </button>
      </div>
      <p role="alert" id="login-error" className={styles.error}>
        {state.error}
      </p>
      <button className={styles.submit} disabled={pending}>
        {pending ? 'Connexion…' : 'Se connecter'}
        <ArrowRight size={18} aria-hidden />
      </button>
    </form>
  )
}
