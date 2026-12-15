import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'

export default function ProtectedRoute({ children, role }: { children: ReactNode; role?: 'admin' }) {
    const { user } = useAuth()
    const location = useLocation()
    // Remember where the visitor was going, so the login page can send them back
    if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
    if (role && user.role !== role) return <Navigate to="/user" replace />
    return <>{children}</>
}
