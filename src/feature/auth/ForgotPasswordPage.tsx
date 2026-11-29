import { useState, type FormEvent } from 'react'
import { Link, useSearch } from '@tanstack/react-router'
import { PrimaryButton } from '../../ui/buttons'
import { Alert } from '../../ui/feedback'
import { TextField } from '../../ui/fields'
import { AuthLayout, linkClass } from './AuthLayout'
import { describeAuthError } from './authErrors'
import { useForgotPassword } from './useAuth'

/** Asks for a link to choose a new password. */
export default function ForgotPasswordPage() {
  const search = useSearch({ from: '/forgot-password' })
  const forgotMutation = useForgotPassword()
  const [email, setEmail] = useState(search.email ?? '')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    forgotMutation.mutate({ email: email.trim() })
  }

  return (
    <AuthLayout
      title="Glemt password"
      eyebrow="Ny adgang"
      footer={
        <>
          Kom du i tanke om det?{' '}
          <Link to="/login" className={linkClass}>
            Log ind
          </Link>
        </>
      }
    >
      {forgotMutation.isSuccess ? (
        <div className="flex flex-col gap-3 text-stone-200">
          {/* The backend answers the same for unknown addresses, so the page cannot know either. */}
          <Alert tone="success">
            Hvis der findes en bruger med <strong>{email.trim()}</strong>, har vi sendt et link til
            at vælge et nyt password.
          </Alert>
          <p className="text-sm text-stone-400">
            Linket virker i 1 time og kun én gang. Kan du ikke finde mailen, så tjek spam-mappen.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <p className="text-sm text-stone-300">
            Skriv din email, så sender vi et link, hvor du kan vælge et nyt password.
          </p>
          <TextField
            label="Email"
            type="email"
            autoComplete="email"
            required
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {forgotMutation.error && (
            <Alert tone="error">{describeAuthError(forgotMutation.error).message}</Alert>
          )}
          <PrimaryButton type="submit" disabled={forgotMutation.isPending || !email.trim()}>
            {forgotMutation.isPending ? 'Sender…' : 'Send link'}
          </PrimaryButton>
        </form>
      )}
    </AuthLayout>
  )
}
