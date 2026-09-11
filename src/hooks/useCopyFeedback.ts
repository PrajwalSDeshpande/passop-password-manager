import { useState, useCallback } from 'react'

interface CopiedState {
  [key: string]: boolean
}

/** Returns a helper that briefly shows a "copied" state for a given key. */
export function useCopyFeedback(durationMs = 1500) {
  const [copied, setCopied] = useState<CopiedState>({})

  const copy = useCallback(async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // Fallback for browsers without clipboard API
      const el = document.createElement('textarea')
      el.value = text
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
    }
    setCopied(prev => ({ ...prev, [key]: true }))
    setTimeout(() => {
      setCopied(prev => ({ ...prev, [key]: false }))
    }, durationMs)
  }, [durationMs])

  return { copied, copy }
}
