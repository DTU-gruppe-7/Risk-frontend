import { useId, useState, type FormEvent } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { PrimaryButton } from '../../ui/buttons'
import { Alert } from '../../ui/feedback'
import { PasswordField, TextField } from '../../ui/fields'
import { AuthLayout, linkClass } from './AuthLayout'
import { describeAuthError } from './authErrors'
import { PasswordChecklist } from './PasswordChecklist'
import { isPasswordAcceptable, passwordRequirements } from './passwordRequirements'
import { useRegister } from './useAuth'

export default function RegisterPage() {
  const navigate = useNavigate()
  const registerMutation = useRegister()
  const checklistId = useId()
  const [userName, setUserName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const requirements = passwordRequirements(password, email)
  const canSubmit =
    userName.trim() !== '' && email.trim() !== '' && isPasswordAcceptable(password, email)

  // The backend's errors are about what was submitted, so they go away once the user changes something.
  function edit(setter: (value: string) => void, value: string) {
    setter(value)
    if (registerMutation.error) registerMutation.reset()
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSubmit) return
    registerMutation.mutate(
      { userName: userName.trim(), email: email.trim(), password },
      {
        onSuccess: (response) =>
          navigate({ to: '/check-email', search: { email: response.email } }),
      },
    )
  }

  const error = registerMutation.error ? describeAuthError(registerMutation.error) : null

  return (
    <AuthLayout
      title="Opret bruger"
      eyebrow="Ny general"
      footer={
        <>
          Har du allerede en bruger?{' '}
          <Link to="/login" className={linkClass}>
            Log ind
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <TextField
          label="Brugernavn"
          autoComplete="nickname"
          required
          autoFocus
          value={userName}
          onChange={(e) => edit(setUserName, e.target.value)}
          error={error?.fields.userName}
        />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => edit(setEmail, e.target.value)}
          error={error?.fields.email}
        />
        <div>
          <PasswordField
            label="Password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => edit(setPassword, e.target.value)}
            error={error?.fields.password}
            describedBy={checklistId}
          />
          <PasswordChecklist id={checklistId} requirements={requirements} />
        </div>

        {error?.message && <Alert tone="error">{error.message}</Alert>}

        <PrimaryButton
          type="submit"
          disabled={registerMutation.isPending || !canSubmit}
          className="mt-1"
        >
          {registerMutation.isPending ? 'Opretter…' : 'Opret bruger'}
        </PrimaryButton>
        <p className="text-center text-xs text-stone-400">
          Vi sender en mail med et link, som du skal åbne, før du kan logge ind.
        </p>
      </form>
    </AuthLayout>
  )
}
