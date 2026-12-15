import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { AuthProvider } from './AuthContext'
import ProtectedRoute from './ProtectedRoute'
import Header from './components/Header'
import { LogoMark } from './components/Logo'
import UserLoginView from './views/UserLoginView'
import AdminView from './views/AdminView'
import BookingView from './views/BookingView'
import CheckoutView from './views/CheckoutView'
import HomeView from './views/HomeView'
import UserView from './views/UserView'

function Footer() {
    return (
        <footer className="border-t border-line bg-subtle">
            <div className="container-page flex flex-col items-center justify-between gap-2 py-8 text-sm text-muted sm:flex-row">
                <span className="flex items-center gap-2">
                    <LogoMark className="h-5 w-5" /> © 2026 VAMK Stays
                </span>
                <span>VAMK DevOps course project</span>
            </div>
        </footer>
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

    // Put the dark class on <html>, so the whole page, dialogs included, follows it
    useEffect(() => {
        document.documentElement.classList.toggle('dark', isDark)
    }, [isDark])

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
                <div className="flex min-h-screen flex-col bg-page text-ink">
                    <Header isDark={isDark} toggleTheme={toggleTheme} />
                    <main className="flex-1">
                        <Routes>
                            <Route path="/booking" element={<BookingView />} />
                            <Route path="/book/:roomId" element={<CheckoutView />} />
                            <Route path="/admin" element={<ProtectedRoute role="admin"><AdminView /></ProtectedRoute>} />
                            <Route path="/" element={<HomeView />} />
                            <Route path="/login" element={<UserLoginView />} />
                            <Route path="/user" element={<ProtectedRoute><UserView /></ProtectedRoute>} />
                            <Route path="*" element={<Navigate to="/" replace />} />
                        </Routes>
                    </main>
                    <Footer />
                </div>
            </BrowserRouter>
        </AuthProvider>
    )
}
