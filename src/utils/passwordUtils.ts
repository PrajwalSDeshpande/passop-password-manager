/** Returns weak | medium | strong based on password content */
export function getPasswordStrength(password: string): 'weak' | 'medium' | 'strong' {
  if (password.length < 8) return 'weak'
  const hasUpper = /[A-Z]/.test(password)
  const hasLower = /[a-z]/.test(password)
  const hasDigit = /[0-9]/.test(password)
  const hasSpecial = /[^A-Za-z0-9]/.test(password)
  const score = [hasUpper, hasLower, hasDigit, hasSpecial].filter(Boolean).length
  if (password.length >= 12 && score >= 3) return 'strong'
  if (password.length >= 8 && score >= 2) return 'medium'
  return 'weak'
}

/** Generates a random password with mixed chars */
export function generatePassword(length = 16): string {
  const chars =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=[]{}|;:,.<>?'
  const arr = new Uint8Array(length)
  crypto.getRandomValues(arr)
  return Array.from(arr)
    .map(n => chars[n % chars.length])
    .join('')
}
