import { Navigate, useLocation, useSearchParams } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import AuthForm from '../components/AuthForm'
import { LogoMark } from '../components/Logo'

function UserLoginView() {
  const { user } = useAuth()
  const location = useLocation()
  const [params] = useSearchParams()
  const signup = params.get('signup') === '1'

  // Logged in: go back to the page the visitor wanted, otherwise
  // admins go to the admin page and everyone else to their trips
  if (user) {
    const from = (location.state as { from?: string } | null)?.from
    return <Navigate to={from ?? (user.role === 'admin' ? '/admin' : '/user')} replace />
  }

  return (
      <section className="flex justify-center px-5 py-12 sm:py-20">
        <div className="card w-full max-w-md shadow-[0_8px_28px_rgba(0,0,0,0.08)]">
          <div className="border-b border-line px-6 py-4 text-center font-semibold text-ink">
            Log in or sign up
          </div>
          <div className="p-6 sm:p-8">
            <LogoMark className="mb-4 h-10 w-10" />
            <h1 className="text-2xl font-bold tracking-tight text-ink">Welcome to VAMK Stays</h1>
            <p className="mb-6 mt-1 text-sm text-muted">Log in to book rooms and see your trips.</p>
            <AuthForm key={signup ? 'signup' : 'login'} startWithSignup={signup} />
          </div>
        </div>
      </section>
  )
}

export default UserLoginView
