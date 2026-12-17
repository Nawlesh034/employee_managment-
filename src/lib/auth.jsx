import { createContext, useContext, useState } from 'react'
import { supabase } from './supabase'

const Ctx = createContext(null)
const KEY = 'crystal-people-user'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(KEY) ?? 'null')
    } catch {
      return null
    }
  })

  const login = async (username, password) => {
    const { data, error } = await supabase.rpc('login', { p_username: username, p_password: password })
    if (error) throw new Error('Could not reach the database. Check your Supabase settings.')
    const found = data && data[0]
    if (!found) throw new Error('Wrong username or password.')
    localStorage.setItem(KEY, JSON.stringify(found))
    setUser(found)
  }

  const logout = () => {
    localStorage.removeItem(KEY)
    setUser(null)
  }

  return <Ctx.Provider value={{ user, login, logout }}>{children}</Ctx.Provider>
}

export function useAuth() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useAuth outside AuthProvider')
  return ctx
}
