import { useState, type ChangeEvent, type FormEvent } from 'react'
import { useAuth, type User } from '../AuthContext'

type Props = {
  startWithSignup?: boolean
  submitLabel?: string // e.g. "Log in and continue"
}

// Login / sign-up form. After signing up the user is logged in straight away.
export default function AuthForm({ startWithSignup = false, submitLabel }: Props) {
  const { login } = useAuth()
  const [registering, setRegistering] = useState(startWithSignup)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const updateForm = (event: ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  const post = async (path: string, body: object) => {
    const response = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(result.error || `Request failed (${response.status})`)
    return result
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (registering) await post('/api/register', form)
      const user = await post('/api/login', { email: form.email, password: form.password })
      login(user as User)
    } catch (err) {
      const message = (err as Error).message
      setError(message === 'Failed to fetch' ? 'Unable to connect to the server' : message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <form className="space-y-4" onSubmit={submit}>
        {registering && (
          <label className="block">
            <span className="field-label">Name</span>
            <input className="field" name="name" placeholder="Name" value={form.name}
                   onChange={updateForm} autoComplete="name" required />
          </label>
        )}
        <label className="block">
          <span className="field-label">Email</span>
          <input className="field" name="email" type="email" placeholder="Email" value={form.email}
                 onChange={updateForm} autoComplete="email" required />
        </label>
        <label className="block">
          <span className="field-label">Password</span>
          <input className="field" name="password" type="password"
                 placeholder={registering ? 'At least 8 characters' : 'Password'}
                 value={form.password} onChange={updateForm}
                 autoComplete={registering ? 'new-password' : 'current-password'}
                 minLength={registering ? 8 : undefined} required />
        </label>

        {error && <p className="notice-bad">{error}</p>}

        <button className="btn-primary w-full" type="submit" disabled={loading}>
          {loading ? 'Please wait...' : submitLabel ?? (registering ? 'Sign up' : 'Log in')}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-muted">
        {registering ? 'Already have an account? ' : 'New here? '}
        <button
          className="btn-link"
          type="button"
          onClick={() => {
            setRegistering(!registering)
            setError('')
          }}
        >
          {registering ? 'Log in' : 'Create an account'}
        </button>
      </p>
    </div>
  )
}
