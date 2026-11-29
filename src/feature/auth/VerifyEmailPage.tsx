import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearch } from '@tanstack/react-router'
import { SecondaryButton } from '../../ui/buttons'
import { Alert } from '../../ui/feedback'
import { TextField } from '../../ui/fields'
import { AuthLayout, linkClass } from './AuthLayout'
import { describeAuthError } from './authErrors'
import { useLinkParams } from './linkParams'
import { useConfirmEmail, useResendConfirmation } from './useAuth'

/**
 * The page the link in the confirmation mail opens. Confirms at once and logs the user in,
 * so the link leads straight to the lobby.
 */
export default function VerifyEmailPage() {
  const { userId, token } = useLinkParams(useSearch({ from: '/verify-email' }))
  const navigate = useNavigate()
  const confirmMutation = useConfirmEmail()
  const { mutate } = confirmMutation
  // The link works only once, and StrictMode runs effects twice in development.
  const started = useRef(false)

  useEffect(() => {
    if (started.current || !userId || !token) return
    started.current = true
    mutate({ userId, token }, { onSuccess: () => navigate({ to: '/', replace: true }) })
  }, [userId, token, mutate, navigate])

  const brokenLink = !userId || !token
  const failed = brokenLink || confirmMutation.isError

  return (
    <AuthLayout
      title={failed ? 'Linket virker ikke' : 'Bekræfter din email'}
      eyebrow="Bekræftelse"
      footer={
        <Link to="/login" className={linkClass}>
          Til login
        </Link>
      }
    >
      {failed ? (
        <div className="flex flex-col gap-4">
          <Alert tone="error">
            {brokenLink
              ? 'Linket mangler noget. Kopiér hele linket fra mailen, eller få en ny mail.'
              : describeAuthError(confirmMutation.error).message}
          </Alert>
          <p className="text-sm text-stone-300">
            Har du allerede bekræftet din email, kan du bare{' '}
            <Link to="/login" className={linkClass}>
              logge ind
            </Link>
            . Ellers kan du få en ny mail her.
          </p>
          <ResendForm />
        </div>
      ) : (
        <div role="status" className="flex items-center gap-3 text-stone-200">
          <span
            aria-hidden
            className="h-5 w-5 animate-spin rounded-full border-2 border-amber-200/30 border-t-amber-200"
          />
          Et øjeblik…
        </div>
      )}
    </AuthLayout>
  )
}

function ResendForm() {
  const resendMutation = useResendConfirmation()
  const [email, setEmail] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    resendMutation.mutate({ email: email.trim() })
  }

  if (resendMutation.isSuccess)
    return (
      <Alert tone="success">
        Hvis {email.trim()} har en bruger, der ikke er bekræftet, har vi sendt en ny mail.
      </Alert>
    )

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      {resendMutation.error && (
        <Alert tone="error">{describeAuthError(resendMutation.error).message}</Alert>
      )}
      <SecondaryButton type="submit" disabled={resendMutation.isPending || !email.trim()}>
        {resendMutation.isPending ? 'Sender…' : 'Send en ny mail'}
      </SecondaryButton>
    </form>
  )
}
