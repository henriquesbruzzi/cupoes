import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase credentials not found. Authentication will not work.')
}

export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

export const authService = {
  async signIn(email, password) {
    if (!supabase) throw new Error('Supabase not configured')
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (error) throw error
    if (data.session) {
      localStorage.setItem('supabase_token', data.session.access_token)
    }
    return data
  },

  async signUp(email, password) {
    if (!supabase) throw new Error('Supabase not configured')
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    })
    if (error) throw error
    if (data.session) {
      localStorage.setItem('supabase_token', data.session.access_token)
    }
    return data
  },

  async signInWithGoogle() {
    if (!supabase) throw new Error('Supabase not configured')
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
    })
    if (error) throw error
    return data
  },

  async signInWithApple() {
    if (!supabase) throw new Error('Supabase not configured')
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'apple',
    })
    if (error) throw error
    return data
  },

  async signOut() {
    if (!supabase) return
    await supabase.auth.signOut()
    localStorage.removeItem('supabase_token')
  },

  async getSession() {
    if (!supabase) return null
    const { data } = await supabase.auth.getSession()
    if (data.session) {
      localStorage.setItem('supabase_token', data.session.access_token)
    }
    return data.session
  },

  async getUser() {
    if (!supabase) return null
    const { data } = await supabase.auth.getUser()
    return data.user
  },
}
