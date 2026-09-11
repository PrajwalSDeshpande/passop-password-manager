export interface PasswordEntry {
  id: string
  site: string
  username: string
  password: string
  createdAt: number
}

export type FormState = Omit<PasswordEntry, 'id' | 'createdAt'>
