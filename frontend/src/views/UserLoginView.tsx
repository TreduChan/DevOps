import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Navigate, useLocation, useSearchParams } from 'react-router-dom'
import { useAuth, type User } from '../AuthContext'
import { LogoMark } from '../components/Logo'

type FormData = {
  name: string
  email: string
  password: string
}

function UserLoginView() {
  const { user, login } = useAuth()
  const location = useLocation()
  const [params] = useSearchParams()
  const [registering, setRegistering] = useState(params.get('signup') === '1')
  const [form, setForm] = useState<FormData>({ name: '', email: '', password: '' })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Already logged in: go back to the page the visitor wanted, otherwise
  // admins go to the admin page and everyone else to their trips
  if (user) {
    const from = (location.state as { from?: string } | null)?.from
    return <Navigate to={from ?? (user.role === 'admin' ? '/admin' : '/user')} replace />
  }

  const updateForm = (event: ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage('')
    setError('')
    setLoading(true)

    try {
      const response = await fetch(registering ? '/api/register' : '/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
            registering ? form : { email: form.email, password: form.password }
        ),
      })
      const result = await response.json().catch(() => ({}))

      if (!response.ok) {
        setError(result.error || `Request failed (${response.status})`)
        return
      }

      if (registering) {
        setRegistering(false)
        setForm({ name: '', email: form.email, password: '' })
        setMessage('Account created. Log in to continue.')
      } else {
        login(result as User) // saves the user and token, then the redirect above runs
      }
    } catch {
      setError('Unable to connect to the server')
    } finally {
      setLoading(false)
    }
  }

  return (
      <section className="flex justify-center px-5 py-12 sm:py-20">
        <div className="card w-full max-w-md shadow-[0_8px_28px_rgba(0,0,0,0.08)]">
          <div className="border-b border-line px-6 py-4 text-center font-semibold text-ink">
            {registering ? 'Sign up' : 'Log in'}
          </div>
          <div className="p-6 sm:p-8">
            <LogoMark className="mb-4 h-10 w-10" />
            <h1 className="text-2xl font-bold tracking-tight text-ink">
              {registering ? 'Create your account' : 'Welcome back'}
            </h1>
            <p className="mt-1 text-sm text-muted">
              {registering ? 'It only takes a moment.' : 'Log in to book rooms and see your trips.'}
            </p>

            <form className="mt-6 space-y-4" onSubmit={submit}>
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

              {message && <p className="notice-good">{message}</p>}
              {error && <p className="notice-bad">{error}</p>}

              <button className="btn-primary w-full" type="submit" disabled={loading}>
                {loading ? 'Please wait...' : registering ? 'Sign up' : 'Log in'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-muted">
              {registering ? 'Already have an account? ' : 'New here? '}
              <button
                  className="btn-link"
                  type="button"
                  onClick={() => {
                    setRegistering(!registering)
                    setMessage('')
                    setError('')
                  }}
              >
                {registering ? 'Log in' : 'Create an account'}
              </button>
            </p>
          </div>
        </div>
      </section>
  )
}

export default UserLoginView
