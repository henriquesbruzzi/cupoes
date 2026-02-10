import { createContext, useContext, useState, useEffect } from 'react'
import { authService, supabase } from '../services/supabase'
import toast from 'react-hot-toast'

const AuthContext = createContext(null)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkSession()
    
    // Listener para mudanças de autenticação
    if (supabase) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange(
        async (event, session) => {
          if (session) {
            setUser(session.user)
            localStorage.setItem('supabase_token', session.access_token)
          } else {
            setUser(null)
            localStorage.removeItem('supabase_token')
          }
        }
      )
      
      return () => subscription.unsubscribe()
    }
  }, [])

  const checkSession = async () => {
    try {
      const session = await authService.getSession()
      if (session) {
        setUser(session.user)
      }
    } catch (error) {
      console.error('Error checking session:', error)
    } finally {
      setLoading(false)
    }
  }

  const signIn = async (email, password) => {
    try {
      const data = await authService.signIn(email, password)
      setUser(data.user)
      toast.success('Login realizado com sucesso!')
      return data
    } catch (error) {
      toast.error(error.message || 'Erro ao fazer login')
      throw error
    }
  }

  const signUp = async (email, password) => {
    try {
      const data = await authService.signUp(email, password)
      setUser(data.user)
      toast.success('Conta criada com sucesso!')
      return data
    } catch (error) {
      toast.error(error.message || 'Erro ao criar conta')
      throw error
    }
  }

  const signOut = async () => {
    try {
      await authService.signOut()
      setUser(null)
      toast.success('Logout realizado com sucesso!')
    } catch (error) {
      toast.error('Erro ao fazer logout')
      throw error
    }
  }

  const signInWithGoogle = async () => {
    try {
      await authService.signInWithGoogle()
    } catch (error) {
      toast.error('Erro ao fazer login com Google')
      throw error
    }
  }

  const signInWithApple = async () => {
    try {
      await authService.signInWithApple()
    } catch (error) {
      toast.error('Erro ao fazer login com Apple')
      throw error
    }
  }

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    signIn,
    signUp,
    signOut,
    signInWithGoogle,
    signInWithApple,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
