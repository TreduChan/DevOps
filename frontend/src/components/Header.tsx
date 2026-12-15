import { startTransition, useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import Logo from './Logo'

type Props = { isDark: boolean; toggleTheme: () => void }

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
    </svg>
  )
}

function ThemeIcon({ isDark }: { isDark: boolean }) {
  return isDark ? (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" strokeLinecap="round" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" strokeLinejoin="round" />
    </svg>
  )
}

function Avatar({ name }: { name?: string }) {
  if (!name) {
    return (
      <svg viewBox="0 0 32 32" className="h-8 w-8 text-muted" aria-hidden="true">
        <circle cx="16" cy="16" r="16" fill="currentColor" />
        <circle cx="16" cy="12.5" r="5.5" fill="var(--surface)" />
        <path d="M6.5 26.5a10.5 10.5 0 0 1 19 0" fill="var(--surface)" />
      </svg>
    )
  }
  return (
    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-sm font-semibold text-page">
      {name.charAt(0).toUpperCase()}
    </span>
  )
}

export default function Header({ isDark, toggleTheme }: Props) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  // Close the menu when clicking outside it or pressing Escape
  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const close = () => setOpen(false)
  const item = 'block px-4 py-2.5 text-sm text-ink hover:bg-subtle'
  const activeItem = ({ isActive }: { isActive: boolean }) => `${item} ${isActive ? 'font-semibold' : ''}`

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-page/90 backdrop-blur">
      <div className="container-page flex h-20 items-center justify-between gap-4">
        <Logo />

        <nav className="flex items-center gap-1" aria-label="Main">
          <NavLink
            to="/booking"
            className={({ isActive }) =>
              `hidden rounded-full px-4 py-2.5 text-sm font-medium hover:bg-subtle md:block ${isActive ? 'text-ink underline underline-offset-8' : 'text-ink'}`
            }
          >
            Find a room
          </NavLink>

          <button
            type="button"
            onClick={toggleTheme}
            aria-pressed={isDark}
            aria-label={isDark ? 'Light mode' : 'Dark mode'}
            title={isDark ? 'Light mode' : 'Dark mode'}
            className="rounded-full p-2.5 text-ink hover:bg-subtle"
          >
            <ThemeIcon isDark={isDark} />
          </button>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              aria-haspopup="menu"
              aria-label="Open menu"
              className="flex items-center gap-3 rounded-full border border-line py-1.5 pl-3.5 pr-1.5 text-ink transition hover:shadow-md"
            >
              <MenuIcon />
              <Avatar name={user?.name} />
            </button>

            {open && (
              <div role="menu" className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-line bg-surface py-2 shadow-[0_8px_28px_rgba(0,0,0,0.18)]">
                {user ? (
                  <>
                    <div className="px-4 pb-2 pt-1">
                      <p className="text-sm font-semibold text-ink">{user.name}</p>
                      <p className="truncate text-xs text-muted">{user.email}</p>
                    </div>
                    <div className="my-1 border-t border-line" />
                    <NavLink to="/booking" className={activeItem} onClick={close} role="menuitem">Find a room</NavLink>
                    <NavLink to="/user" className={activeItem} onClick={close} role="menuitem">Trips</NavLink>
                    {user.role === 'admin' && (
                      <NavLink to="/admin" className={activeItem} onClick={close} role="menuitem">Admin</NavLink>
                    )}
                    <div className="my-1 border-t border-line" />
                    <button type="button" className={`${item} w-full text-left`} role="menuitem"
                            onClick={() => {
                              close()
                              // one update, so protected pages never see the logged-out state first
                              startTransition(() => {
                                logout()
                                navigate('/', { replace: true })
                              })
                            }}>
                      Log out
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className={`${item} font-semibold`} onClick={close} role="menuitem">Log in</Link>
                    <Link to="/login?signup=1" className={item} onClick={close} role="menuitem">Sign up</Link>
                    <div className="my-1 border-t border-line" />
                    <NavLink to="/booking" className={activeItem} onClick={close} role="menuitem">Find a room</NavLink>
                  </>
                )}
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  )
}
