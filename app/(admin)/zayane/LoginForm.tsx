'use client'
import { useActionState } from 'react'
import { login } from './actions'

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, { error: '' })
  return (
    <form action={action} className="mx-auto grid max-w-sm gap-4">
      <label className="grid gap-1 text-sm">
        Mot de passe administrateur
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          maxLength={200}
        />
      </label>
      <button className="btn rounded-md" disabled={pending}>
        {pending ? 'Connexion…' : 'Se connecter'}
      </button>
      <p role="alert" className="text-sm text-red-700">
        {state.error}
      </p>
    </form>
  )
}
