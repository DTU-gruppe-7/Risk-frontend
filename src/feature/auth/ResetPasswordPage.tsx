import { useId, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearch } from '@tanstack/react-router'
import { PrimaryButton } from '../../ui/buttons'
import { Alert } from '../../ui/feedback'
import { PasswordField } from '../../ui/fields'
import { AuthLayout, linkClass } from './AuthLayout'
import { describeAuthError } from './authErrors'
import { useLinkParams } from './linkParams'
import { PasswordChecklist } from './PasswordChecklist'
import { isPasswordAcceptable, passwordRequirements } from './passwordRequirements'
import { useAuth, useResetPassword } from './useAuth'

/** The page the link in the reset mail opens: choose a new password. */
export default function ResetPasswordPage() {
  const { userId, token } = useLinkParams(useSearch({ from: '/reset-password' }))
  const navigate = useNavigate()
  const { user } = useAuth()
  const resetMutation = useResetPassword()
  const checklistId = useId()
  const [password, setPassword] = useState('')

  // Logged in (the link was asked for from the lobby): the email is known and can be checked live.
  // Otherwise the backend checks it and its answer shows under the field.
  const email = user?.email ?? null
  const requirements = passwordRequirements(password, email)
  const brokenLink = !userId || !token

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!userId || !token || !isPasswordAcceptable(password, email)) return
    resetMutation.mutate(
      { userId, token, newPassword: password },
      { onSuccess: () => navigate({ to: '/login', search: { reset: true }, replace: true }) },
    )
  }

  const error = resetMutation.error ? describeAuthError(resetMutation.error) : null
  const invalidLink = brokenLink || error?.code === 'InvalidToken'

  return (
    <AuthLayout
      title="Vælg nyt password"
      eyebrow="Ny adgang"
      footer={
        <Link to="/login" className={linkClass}>
          Til login
        </Link>
      }
    >
      {invalidLink ? (
        <div className="flex flex-col gap-4">
          <Alert tone="error">
            {brokenLink
              ? 'Linket mangler noget. Kopiér hele linket fra mailen.'
              : (error?.message ?? 'Linket virker ikke.')}
          </Alert>
          <p className="text-sm text-stone-300">
            Et link virker i 1 time og kun én gang.{' '}
            <Link
              to="/forgot-password"
              search={{ email: email ?? undefined }}
              className={linkClass}
            >
              Få et nyt link
            </Link>
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <div>
            <PasswordField
              label="Nyt password"
              autoComplete="new-password"
              required
              autoFocus
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                if (resetMutation.error) resetMutation.reset()
              }}
              error={error?.fields.password}
              describedBy={checklistId}
            />
            <PasswordChecklist id={checklistId} requirements={requirements} />
          </div>

          {error?.message && <Alert tone="error">{error.message}</Alert>}

          <PrimaryButton
            type="submit"
            disabled={resetMutation.isPending || !isPasswordAcceptable(password, email)}
          >
            {resetMutation.isPending ? 'Gemmer…' : 'Gem nyt password'}
          </PrimaryButton>
          <p className="text-center text-xs text-stone-400">
            Du bliver logget ud alle steder og skal logge ind igen med det nye password.
          </p>
        </form>
      )}
    </AuthLayout>
  )
}
