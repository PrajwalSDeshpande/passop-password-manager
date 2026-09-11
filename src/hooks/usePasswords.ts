import { useEffect, useState, useCallback } from 'react'
import type { PasswordEntry, FormState } from '../types/password'

const STORAGE_KEY = 'passop-passwords'

export function usePasswords() {
  const [passwords, setPasswords] = useState<PasswordEntry[]>([])
  const [loaded, setLoaded] = useState(false)

  // Load from localStorage once on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        setPasswords(JSON.parse(raw) as PasswordEntry[])
      }
    } catch {
      // ignore malformed data
    }
    setLoaded(true)
  }, [])

  // Persist whenever passwords array changes (after initial load)
  useEffect(() => {
    if (!loaded) return
    localStorage.setItem(STORAGE_KEY, JSON.stringify(passwords))
  }, [passwords, loaded])

  const addPassword = useCallback((form: FormState) => {
    const entry: PasswordEntry = {
      ...form,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    }
    setPasswords(prev => [...prev, entry])
    return entry
  }, [])

  const editPassword = useCallback((id: string, form: FormState) => {
    setPasswords(prev =>
      prev.map(p => (p.id === id ? { ...p, ...form } : p))
    )
  }, [])

  const deletePassword = useCallback((id: string) => {
    setPasswords(prev => prev.filter(p => p.id !== id))
  }, [])

  return { passwords, loaded, addPassword, editPassword, deletePassword }
}
