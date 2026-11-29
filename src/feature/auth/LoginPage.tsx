import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearch } from '@tanstack/react-router'
import { PrimaryButton, SecondaryButton } from '../../ui/buttons'
import { Alert } from '../../ui/feedback'
import { PasswordField, TextField } from '../../ui/fields'
import { AuthLayout, linkClass } from './AuthLayout'
import { describeAuthError } from './authErrors'
import { useLogin, useResendConfirmation } from './useAuth'

export default function LoginPage() {
  const { redirect, reset } = useSearch({ from: '/login' })
  const navigate = useNavigate()
  const loginMutation = useLogin()
  const resendMutation = useResendConfirmation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    resendMutation.reset()
    loginMutation.mutate(
      { email: email.trim(), password },
      // Back to the page the user tried to open, e.g. a game after a reload.
      { onSuccess: () => navigate({ href: redirect ?? '/' }) },
    )
  }

  const error = loginMutation.error ? describeAuthError(loginMutation.error) : null
  const notConfirmed = error?.code === 'EmailNotConfirmed'

  return (
    <AuthLayout
      title="Log ind"
      eyebrow="Velkommen tilbage"
      footer={
        <>
          Ny her?{' '}
          <Link to="/register" className={linkClass}>
            Opret en bruger
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        {reset && !loginMutation.error && (
          <Alert tone="success">Dit password er ændret. Log ind med det nye password.</Alert>
        )}

        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          required
          autoFocus
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <div>
          <PasswordField
            label="Password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {/* After the field, so Tab goes from email straight to password. */}
          <div className="mt-1.5 text-right">
            <Link
              to="/forgot-password"
              search={{ email: email.trim() || undefined }}
              className="text-xs text-amber-200/80 underline-offset-4 hover:text-amber-100 hover:underline"
            >
              Glemt password?
            </Link>
          </div>
        </div>

        {error && notConfirmed && (
          <Alert tone="info">
            <p className="font-medium">Bekræft din email først</p>
            <p className="mt-1 text-amber-50/80">
              Vi har sendt et link til {email.trim()}. Åbn det for at aktivere din bruger. Kan du
              ikke finde mailen, så tjek spam-mappen.
            </p>
            {resendMutation.isSuccess ? (
              <p className="mt-2 text-emerald-200">Vi har sendt en ny mail.</p>
            ) : (
              <SecondaryButton
                className="mt-3"
                disabled={resendMutation.isPending}
                onClick={() => resendMutation.mutate({ email: email.trim() })}
              >
                {resendMutation.isPending ? 'Sender…' : 'Send mailen igen'}
              </SecondaryButton>
            )}
            {resendMutation.error && (
              <p className="mt-2 text-red-200">{describeAuthError(resendMutation.error).message}</p>
            )}
          </Alert>
        )}
        {error && !notConfirmed && error.message && <Alert tone="error">{error.message}</Alert>}

        <PrimaryButton
          type="submit"
          disabled={loginMutation.isPending || !email.trim() || !password}
          className="mt-1"
        >
          {loginMutation.isPending ? 'Logger ind…' : 'Log ind'}
        </PrimaryButton>
      </form>
    </AuthLayout>
  )
}
