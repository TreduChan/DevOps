import { BrowserRouter, Routes, Route, Navigate, NavLink } from 'react-router-dom'
import { useState } from 'react'
import { AuthProvider, useAuth } from './AuthContext'
import ProtectedRoute from './ProtectedRoute'
import UserLoginView from './views/UserLoginView'
import AdminView from './views/AdminView'
import BookingView from './views/BookingView'
import HomeView from './views/HomeView'
import UserView from './views/UserView'

const linkClass = ({ isActive }: { isActive: boolean }) =>
    isActive ? 'font-semibold text-blue-600' : 'text-gray-700 hover:text-blue-600'

function Nav({ isDark, toggleTheme }: { isDark: boolean; toggleTheme: () => void }) {
    const { user, logout } = useAuth()
//navbar
    return (
        <nav className="flex gap-4 bg-white p-4 shadow">
            <NavLink to="/" end className={linkClass}>Home</NavLink>
            {user && <NavLink to="/booking" className={linkClass}>Book a Room</NavLink>}
            {user && <NavLink to="/user" className={linkClass}>User</NavLink>}
            {user?.role === 'admin' && <NavLink to="/admin" className={linkClass}>Admin</NavLink>}

            <div className="ml-auto flex items-center gap-4">
                <button
                    type="button"
                    onClick={toggleTheme}
                    aria-pressed={isDark}
                    className="text-gray-700 hover:text-blue-600"
                >
                    {isDark ? 'Light mode' : 'Dark mode'}
                </button>
                {user ? (
                    <button onClick={logout} className="text-gray-700 hover:text-blue-600">
                        Log out ({user.name})
                    </button>
                ) : (
                    <NavLink to="/login" className={linkClass}>Login</NavLink>
                )}
            </div>
        </nav>
    )
}

export default function App() {
    const [isDark, setIsDark] = useState(() => {
        try {
            return localStorage.getItem('theme') === 'dark'
        } catch (error) {
            console.warn('Unable to read the saved theme preference.', error)
            return false
        }
    })

    const toggleTheme = () => {
        const nextIsDark = !isDark
        setIsDark(nextIsDark)
        try {
            localStorage.setItem('theme', nextIsDark ? 'dark' : 'light')
        } catch (error) {
            console.warn('Unable to save the theme preference.', error)
        }
    }

    return (
        <AuthProvider>
            <BrowserRouter>
                <div className={`min-h-screen bg-gray-50 ${isDark ? 'dark' : ''}`}>
                    <Nav isDark={isDark} toggleTheme={toggleTheme} />
                    <main className="p-6">
                        <Routes>
                            <Route path="/booking" element={<ProtectedRoute><BookingView /></ProtectedRoute>} />
                            <Route path="/admin" element={<ProtectedRoute role="admin"><AdminView /></ProtectedRoute>} />
                            <Route path="/" element={<HomeView />} />
                            <Route path="/login" element={<UserLoginView />} />
                            <Route path="/user" element={<ProtectedRoute><UserView /></ProtectedRoute>} />
                            <Route path="*" element={<Navigate to="/" replace />} />
                        </Routes>
                    </main>
                </div>
            </BrowserRouter>
        </AuthProvider>
    )
}