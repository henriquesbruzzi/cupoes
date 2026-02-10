import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

const Layout = ({ children }) => {
  const location = useLocation()
  const { isAuthenticated } = useAuth()

  const isActive = (path) => location.pathname === path

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-primary to-primary-dark text-white shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="bg-white/20 backdrop-blur-sm p-2 rounded-xl group-hover:bg-white/30 transition-colors">
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                  />
                </svg>
              </div>
              <span className="text-2xl font-bold">Cupões PT</span>
            </Link>
            <nav className="flex items-center gap-4">
              {isAuthenticated ? (
                <Link
                  to="/perfil"
                  className="px-5 py-2.5 rounded-xl hover:bg-white/20 transition-all duration-200 font-medium backdrop-blur-sm"
                >
                  Perfil
                </Link>
              ) : (
                <Link
                  to="/login"
                  className="px-5 py-2.5 rounded-xl hover:bg-white/20 transition-all duration-200 font-medium backdrop-blur-sm"
                >
                  Entrar
                </Link>
              )}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">{children}</main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-lg border-t border-gray-200 shadow-2xl z-50">
        <div className="container mx-auto px-4">
          <div className="flex justify-around items-center py-3">
            <Link
              to="/cupoes"
              className={`flex flex-col items-center py-2 px-6 rounded-xl transition-all duration-200 ${
                isActive('/cupoes') || isActive('/')
                  ? 'text-primary bg-primary/10'
                  : 'text-gray-600 hover:text-primary hover:bg-gray-50'
              }`}
            >
              <svg
                className={`w-6 h-6 ${isActive('/cupoes') || isActive('/') ? 'scale-110' : ''} transition-transform`}
                fill={isActive('/cupoes') || isActive('/') ? 'currentColor' : 'none'}
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                />
              </svg>
              <span className="text-xs mt-1 font-medium">Cupões</span>
            </Link>

            {isAuthenticated && (
              <Link
                to="/guardados"
                className={`flex flex-col items-center py-2 px-6 rounded-xl transition-all duration-200 ${
                  isActive('/guardados')
                    ? 'text-primary bg-primary/10'
                    : 'text-gray-600 hover:text-primary hover:bg-gray-50'
                }`}
              >
                <svg
                  className={`w-6 h-6 ${isActive('/guardados') ? 'scale-110' : ''} transition-transform`}
                  fill={isActive('/guardados') ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                  />
                </svg>
                <span className="text-xs mt-1 font-medium">Guardados</span>
              </Link>
            )}

            <Link
              to="/perfil"
              className={`flex flex-col items-center py-2 px-6 rounded-xl transition-all duration-200 ${
                isActive('/perfil')
                  ? 'text-primary bg-primary/10'
                  : 'text-gray-600 hover:text-primary hover:bg-gray-50'
              }`}
            >
              <svg
                className={`w-6 h-6 ${isActive('/perfil') ? 'scale-110' : ''} transition-transform`}
                fill={isActive('/perfil') ? 'currentColor' : 'none'}
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
              <span className="text-xs mt-1 font-medium">Perfil</span>
            </Link>
          </div>
        </div>
      </nav>

      {/* Spacer for bottom nav */}
      <div className="h-20"></div>
    </div>
  )
}

export default Layout
