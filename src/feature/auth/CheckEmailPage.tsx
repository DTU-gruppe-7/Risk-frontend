import { Link, useSearch } from '@tanstack/react-router'
import { SecondaryButton } from '../../ui/buttons'
import { Alert } from '../../ui/feedback'
import { AuthLayout, linkClass } from './AuthLayout'
import { describeAuthError } from './authErrors'
import { useCooldown } from './useCooldown'
import { useResendConfirmation } from './useAuth'

const RESEND_COOLDOWN_SECONDS = 60

/** After signup: tells the user to open the link in the mail before they can log in. */
export default function CheckEmailPage() {
  const { email } = useSearch({ from: '/check-email' })
  const resendMutation = useResendConfirmation()
  // The mail was just sent at signup, so resending is not possible for the first minute.
  const cooldown = useCooldown(RESEND_COOLDOWN_SECONDS, true)

  function resend() {
    if (!email) return
    resendMutation.mutate({ email }, { onSuccess: cooldown.start })
  }

  return (
    <AuthLayout
      title="Tjek din mail"
      eyebrow="Næsten klar"
      footer={
        <>
          Har du bekræftet?{' '}
          <Link to="/login" className={linkClass}>
            Log ind
          </Link>
        </>
      }
    >
      <div className="flex flex-col gap-4 text-stone-200">
        <MailIcon />
        <p>
          Vi har sendt et link til{' '}
          {email ? <strong className="text-amber-100">{email}</strong> : 'din email'}. Åbn det for
          at bekræfte din email. Så bliver du logget ind.
        </p>
        <p className="text-sm text-stone-400">
          Linket virker i 24 timer. Kan du ikke finde mailen, så tjek spam-mappen.
        </p>

        {resendMutation.isSuccess && <Alert tone="success">Vi har sendt en ny mail.</Alert>}
        {resendMutation.error && (
          <Alert tone="error">{describeAuthError(resendMutation.error).message}</Alert>
        )}

        {email && (
          <SecondaryButton
            onClick={resend}
            disabled={resendMutation.isPending || cooldown.remaining > 0}
            className="self-start"
          >
            {resendMutation.isPending
              ? 'Sender…'
              : cooldown.remaining > 0
                ? `Send mailen igen (${cooldown.remaining} s)`
                : 'Send mailen igen'}
          </SecondaryButton>
        )}
      </div>
    </AuthLayout>
  )
}

function MailIcon() {
  return (
    <div
      aria-hidden
      className="flex h-14 w-14 items-center justify-center self-center rounded-full border border-amber-200/20 bg-amber-300/10 text-amber-200"
    >
      <svg
        viewBox="0 0 24 24"
        className="h-7 w-7"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
      >
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3.5 6.5 8.5 6.5 8.5-6.5" strokeLinejoin="round" />
      </svg>
    </div>
  )
}
