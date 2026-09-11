import type { FC } from 'react'
import { getPasswordStrength } from '../utils/passwordUtils'

interface PasswordStrengthProps {
  password: string
}

const PasswordStrength: FC<PasswordStrengthProps> = ({ password }) => {
  if (!password) return null

  const strength = getPasswordStrength(password)

  const config = {
    weak:   { label: 'Weak',   width: 'w-1/3', color: 'bg-red-500' },
    medium: { label: 'Medium', width: 'w-2/3', color: 'bg-amber-400' },
    strong: { label: 'Strong', width: 'w-full', color: 'bg-green-500' },
  }[strength]

  return (
    <div className="mt-1 space-y-0.5" aria-live="polite" aria-label={`Password strength: ${config.label}`}>
      <div className="h-1 w-full bg-slate-200 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${config.width} ${config.color}`}
          role="presentation"
        />
      </div>
      <p className="text-xs text-slate-500">
        Strength:{' '}
        <span
          className={
            strength === 'strong'
              ? 'text-green-600 font-medium'
              : strength === 'medium'
              ? 'text-amber-600 font-medium'
              : 'text-red-600 font-medium'
          }
        >
          {config.label}
        </span>
      </p>
    </div>
  )
}

export default PasswordStrength
