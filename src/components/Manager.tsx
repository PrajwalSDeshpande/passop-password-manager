import { useState, useId, type FC, type FormEvent } from 'react'
import { usePasswords } from '../hooks/usePasswords'
import { useCopyFeedback } from '../hooks/useCopyFeedback'
import { generatePassword } from '../utils/passwordUtils'
import PasswordStrength from './PasswordStrength'
import type { FormState } from '../types/password'

// ─────────────────────────────────────────────────────────────────────────────
// Icon components (inline SVG — no CDN dependency)
// ─────────────────────────────────────────────────────────────────────────────

const CopyIcon: FC = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
)

const CheckIcon: FC = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
    <polyline points="20 6 9 17 4 12" />
  </svg>
)

const EyeIcon: FC = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
)

const EyeOffIcon: FC = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
    <line x1="1" y1="1" x2="23" y2="23" />
  </svg>
)

const EditIcon: FC = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
)

const TrashIcon: FC = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </svg>
)

const SparkleIcon: FC = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
  </svg>
)

const SearchIcon: FC = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
)

const LockIcon: FC = () => (
  <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
)

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

const EMPTY_FORM: FormState = { site: '', username: '', password: '' }

function validateForm(form: FormState): Partial<Record<keyof FormState, string>> {
  const errors: Partial<Record<keyof FormState, string>> = {}
  if (!form.site || form.site.length < 3) errors.site = 'Enter a valid site URL (min 3 chars)'
  if (!form.username || form.username.length < 3) errors.username = 'Username must be at least 3 characters'
  if (!form.password || form.password.length < 4) errors.password = 'Password must be at least 4 characters'
  return errors
}

// ─────────────────────────────────────────────────────────────────────────────
// Manager component
// ─────────────────────────────────────────────────────────────────────────────

const Manager: FC = () => {
  const { passwords, loaded, addPassword, editPassword, deletePassword } = usePasswords()
  const { copied, copy } = useCopyFeedback()

  // Form state
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})
  const [editingId, setEditingId] = useState<string | null>(null)
  const [showFormPassword, setShowFormPassword] = useState(false)

  // Per-row visible password set
  const [visibleRows, setVisibleRows] = useState<Set<string>>(new Set())

  // Delete confirmation
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  // Search
  const [search, setSearch] = useState('')

  // Toast
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  // Unique IDs for accessibility
  const siteId = useId()
  const usernameId = useId()
  const passwordId = useId()
  const searchId = useId()

  // ── Helpers ────────────────────────────────────────────────────────────────

  function showToast(message: string, type: 'success' | 'error' = 'success') {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3500)
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
    // Clear error for the field being edited
    if (errors[name as keyof FormState]) {
      setErrors(prev => ({ ...prev, [name]: undefined }))
    }
  }

  function startEdit(id: string) {
    const entry = passwords.find(p => p.id === id)
    if (!entry) return
    setForm({ site: entry.site, username: entry.username, password: entry.password })
    setEditingId(id)
    setErrors({})
    setShowFormPassword(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function cancelEdit() {
    setForm(EMPTY_FORM)
    setEditingId(null)
    setErrors({})
    setShowFormPassword(false)
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const validationErrors = validateForm(form)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    if (editingId) {
      editPassword(editingId, form)
      showToast('Password updated successfully!')
      setEditingId(null)
    } else {
      addPassword(form)
      showToast('Password saved!')
    }
    setForm(EMPTY_FORM)
    setErrors({})
    setShowFormPassword(false)
  }

  function handleDeleteRequest(id: string) {
    setConfirmDeleteId(id)
  }

  function confirmDelete() {
    if (!confirmDeleteId) return
    deletePassword(confirmDeleteId)
    showToast('Password deleted.', 'success')
    setConfirmDeleteId(null)
    if (editingId === confirmDeleteId) cancelEdit()
  }

  function toggleRowVisibility(id: string) {
    setVisibleRows(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  function insertGeneratedPassword() {
    const pwd = generatePassword(16)
    setForm(prev => ({ ...prev, password: pwd }))
    setShowFormPassword(true) // show so user can see the generated password
  }

  // ── Filtered passwords ─────────────────────────────────────────────────────

  const filtered = passwords.filter(p => {
    const q = search.trim().toLowerCase()
    if (!q) return true
    return p.site.toLowerCase().includes(q) || p.username.toLowerCase().includes(q)
  })

  // ─────────────────────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────────────────────

  return (
    <main className="flex-1 bg-slate-50 min-h-0">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">

        {/* ── Toast ──────────────────────────────────────────────────────── */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className={`fixed top-4 right-4 z-50 px-5 py-3 rounded-lg shadow-lg text-sm font-medium transition-all ${
              toast.type === 'error'
                ? 'bg-red-600 text-white'
                : 'bg-green-600 text-white'
            }`}
          >
            {toast.message}
          </div>
        )}

        {/* ── Header ─────────────────────────────────────────────────────── */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
            <span className="text-green-500">&lt;</span>
            PassOP
            <span className="text-green-500">/&gt;</span>
          </h1>
          <p className="text-slate-500 text-sm">Your passwords, stored locally. Private. Fast.</p>
        </div>

        {/* ── Form ───────────────────────────────────────────────────────── */}
        <section aria-label={editingId ? 'Edit password' : 'Add password'}>
          <form
            onSubmit={handleSubmit}
            noValidate
            className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-5"
          >
            <h2 className="text-lg font-semibold text-slate-800">
              {editingId ? 'Edit entry' : 'Add new entry'}
            </h2>

            {/* Site */}
            <div className="space-y-1">
              <label htmlFor={siteId} className="block text-sm font-medium text-slate-700">
                Site URL
              </label>
              <input
                id={siteId}
                type="url"
                name="site"
                value={form.site}
                onChange={handleChange}
                placeholder="https://example.com"
                autoComplete="url"
                aria-describedby={errors.site ? `${siteId}-error` : undefined}
                aria-invalid={!!errors.site}
                className={`w-full rounded-lg border px-3 py-2 text-sm outline-none transition
                  focus-visible:ring-2 focus-visible:ring-green-400 focus-visible:border-transparent
                  ${errors.site ? 'border-red-400 bg-red-50' : 'border-slate-300 bg-white'}`}
              />
              {errors.site && (
                <p id={`${siteId}-error`} className="text-xs text-red-600" role="alert">
                  {errors.site}
                </p>
              )}
            </div>

            {/* Username / Email — two columns on sm+ */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label htmlFor={usernameId} className="block text-sm font-medium text-slate-700">
                  Username / Email
                </label>
                <input
                  id={usernameId}
                  type="text"
                  name="username"
                  value={form.username}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  autoComplete="username"
                  aria-describedby={errors.username ? `${usernameId}-error` : undefined}
                  aria-invalid={!!errors.username}
                  className={`w-full rounded-lg border px-3 py-2 text-sm outline-none transition
                    focus-visible:ring-2 focus-visible:ring-green-400 focus-visible:border-transparent
                    ${errors.username ? 'border-red-400 bg-red-50' : 'border-slate-300 bg-white'}`}
                />
                {errors.username && (
                  <p id={`${usernameId}-error`} className="text-xs text-red-600" role="alert">
                    {errors.username}
                  </p>
                )}
              </div>

              {/* Password */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label htmlFor={passwordId} className="block text-sm font-medium text-slate-700">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={insertGeneratedPassword}
                    className="flex items-center gap-1 text-xs text-green-600 hover:text-green-700
                      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400
                      rounded px-1 transition-colors"
                    aria-label="Generate a random password"
                  >
                    <SparkleIcon />
                    Generate
                  </button>
                </div>
                <div className="relative">
                  <input
                    id={passwordId}
                    type={showFormPassword ? 'text' : 'password'}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    autoComplete={editingId ? 'current-password' : 'new-password'}
                    aria-describedby={errors.password ? `${passwordId}-error` : undefined}
                    aria-invalid={!!errors.password}
                    className={`w-full rounded-lg border px-3 py-2 pr-10 text-sm outline-none transition
                      focus-visible:ring-2 focus-visible:ring-green-400 focus-visible:border-transparent
                      ${errors.password ? 'border-red-400 bg-red-50' : 'border-slate-300 bg-white'}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowFormPassword(v => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400
                      hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2
                      focus-visible:ring-green-400 rounded transition-colors"
                    aria-label={showFormPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showFormPassword}
                  >
                    {showFormPassword ? <EyeOffIcon /> : <EyeIcon />}
                  </button>
                </div>
                {errors.password && (
                  <p id={`${passwordId}-error`} className="text-xs text-red-600" role="alert">
                    {errors.password}
                  </p>
                )}
                <PasswordStrength password={form.password} />
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                className="flex-1 sm:flex-none sm:px-8 py-2.5 rounded-full bg-green-500 hover:bg-green-600
                  active:bg-green-700 text-slate-900 font-semibold text-sm shadow-sm
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400
                  focus-visible:ring-offset-2 transition-colors"
              >
                {editingId ? 'Update password' : 'Save password'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="flex-1 sm:flex-none sm:px-6 py-2.5 rounded-full border border-slate-300
                    text-slate-600 hover:bg-slate-100 font-medium text-sm
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400
                    focus-visible:ring-offset-2 transition-colors"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* ── Passwords table/cards ──────────────────────────────────────── */}
        <section aria-label="Saved passwords">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <h2 className="text-lg font-semibold text-slate-800">
              Saved passwords
              {passwords.length > 0 && (
                <span className="ml-2 inline-flex items-center justify-center w-6 h-6 text-xs font-bold
                  rounded-full bg-green-100 text-green-700">
                  {passwords.length}
                </span>
              )}
            </h2>

            {/* Search */}
            {passwords.length > 0 && (
              <div className="relative">
                <label htmlFor={searchId} className="sr-only">Search passwords</label>
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                  <SearchIcon />
                </span>
                <input
                  id={searchId}
                  type="search"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search site or username…"
                  className="pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm bg-white
                    outline-none focus-visible:ring-2 focus-visible:ring-green-400
                    focus-visible:border-transparent transition w-full sm:w-64"
                />
              </div>
            )}
          </div>

          {/* Loading skeleton */}
          {!loaded && (
            <div className="space-y-2" aria-label="Loading passwords…">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-14 rounded-xl bg-slate-200 animate-pulse" />
              ))}
            </div>
          )}

          {/* Empty state */}
          {loaded && passwords.length === 0 && (
            <div className="flex flex-col items-center gap-4 py-16 text-slate-400">
              <LockIcon />
              <div className="text-center space-y-1">
                <p className="font-medium text-slate-600">No passwords saved yet</p>
                <p className="text-sm">Add your first entry using the form above.</p>
              </div>
            </div>
          )}

          {/* No search results */}
          {loaded && passwords.length > 0 && filtered.length === 0 && (
            <div className="py-10 text-center text-slate-400 text-sm">
              No passwords match "<span className="font-medium text-slate-600">{search}</span>"
            </div>
          )}

          {/* Table — desktop */}
          {loaded && filtered.length > 0 && (
            <>
              {/* Desktop table */}
              <div className="hidden sm:block overflow-x-auto rounded-xl border border-slate-200 shadow-sm">
                <table className="w-full text-sm text-left bg-white">
                  <thead className="bg-slate-50 text-slate-600 uppercase text-xs tracking-wider">
                    <tr>
                      <th scope="col" className="px-4 py-3 font-semibold">Site</th>
                      <th scope="col" className="px-4 py-3 font-semibold">Username</th>
                      <th scope="col" className="px-4 py-3 font-semibold">Password</th>
                      <th scope="col" className="px-4 py-3 font-semibold text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filtered.map(entry => {
                      const isVisible = visibleRows.has(entry.id)
                      const isConfirming = confirmDeleteId === entry.id
                      return (
                        <tr
                          key={entry.id}
                          className={`transition-colors hover:bg-slate-50 ${
                            editingId === entry.id ? 'bg-green-50' : ''
                          }`}
                        >
                          {/* Site */}
                          <td className="px-4 py-3 max-w-[180px]">
                            <div className="flex items-center gap-2 min-w-0">
                              <a
                                href={entry.site.startsWith('http') ? entry.site : `https://${entry.site}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="truncate text-green-700 hover:underline focus-visible:outline-none
                                  focus-visible:ring-2 focus-visible:ring-green-400 rounded"
                                title={entry.site}
                              >
                                {entry.site}
                              </a>
                              <CopyButton
                                id={`site-${entry.id}`}
                                text={entry.site}
                                copied={copied}
                                onCopy={copy}
                                label="Copy site URL"
                              />
                            </div>
                          </td>

                          {/* Username */}
                          <td className="px-4 py-3 max-w-[200px]">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="truncate text-slate-700" title={entry.username}>
                                {entry.username}
                              </span>
                              <CopyButton
                                id={`user-${entry.id}`}
                                text={entry.username}
                                copied={copied}
                                onCopy={copy}
                                label="Copy username"
                              />
                            </div>
                          </td>

                          {/* Password */}
                          <td className="px-4 py-3 max-w-[200px]">
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className="font-mono text-slate-700 truncate"
                                title={isVisible ? entry.password : undefined}
                              >
                                {isVisible ? entry.password : '••••••••'}
                              </span>
                              <button
                                onClick={() => toggleRowVisibility(entry.id)}
                                className="flex-shrink-0 text-slate-400 hover:text-slate-600
                                  focus-visible:outline-none focus-visible:ring-2
                                  focus-visible:ring-green-400 rounded transition-colors"
                                aria-label={isVisible ? 'Hide password' : 'Reveal password'}
                                aria-pressed={isVisible}
                              >
                                {isVisible ? <EyeOffIcon /> : <EyeIcon />}
                              </button>
                              <CopyButton
                                id={`pwd-${entry.id}`}
                                text={entry.password}
                                copied={copied}
                                onCopy={copy}
                                label="Copy password"
                              />
                            </div>
                          </td>

                          {/* Actions */}
                          <td className="px-4 py-3">
                            {isConfirming ? (
                              <ConfirmStrip
                                onConfirm={confirmDelete}
                                onCancel={() => setConfirmDeleteId(null)}
                              />
                            ) : (
                              <div className="flex items-center justify-center gap-3">
                                <button
                                  onClick={() => startEdit(entry.id)}
                                  className="text-blue-500 hover:text-blue-700 focus-visible:outline-none
                                    focus-visible:ring-2 focus-visible:ring-blue-400 rounded p-0.5
                                    transition-colors"
                                  aria-label={`Edit entry for ${entry.site}`}
                                >
                                  <EditIcon />
                                </button>
                                <button
                                  onClick={() => handleDeleteRequest(entry.id)}
                                  className="text-red-400 hover:text-red-600 focus-visible:outline-none
                                    focus-visible:ring-2 focus-visible:ring-red-400 rounded p-0.5
                                    transition-colors"
                                  aria-label={`Delete entry for ${entry.site}`}
                                >
                                  <TrashIcon />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile stacked cards */}
              <div className="sm:hidden space-y-3">
                {filtered.map(entry => {
                  const isVisible = visibleRows.has(entry.id)
                  const isConfirming = confirmDeleteId === entry.id
                  return (
                    <div
                      key={entry.id}
                      className={`rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-3 ${
                        editingId === entry.id ? 'ring-2 ring-green-400' : ''
                      }`}
                    >
                      {/* Site */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Site</p>
                          <a
                            href={entry.site.startsWith('http') ? entry.site : `https://${entry.site}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-green-700 text-sm truncate hover:underline block"
                            title={entry.site}
                          >
                            {entry.site}
                          </a>
                        </div>
                        <CopyButton
                          id={`m-site-${entry.id}`}
                          text={entry.site}
                          copied={copied}
                          onCopy={copy}
                          label="Copy site URL"
                        />
                      </div>

                      {/* Username */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Username</p>
                          <p className="text-sm text-slate-700 truncate">{entry.username}</p>
                        </div>
                        <CopyButton
                          id={`m-user-${entry.id}`}
                          text={entry.username}
                          copied={copied}
                          onCopy={copy}
                          label="Copy username"
                        />
                      </div>

                      {/* Password */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Password</p>
                          <p className="font-mono text-sm text-slate-700">
                            {isVisible ? entry.password : '••••••••'}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <button
                            onClick={() => toggleRowVisibility(entry.id)}
                            className="text-slate-400 hover:text-slate-600 focus-visible:outline-none
                              focus-visible:ring-2 focus-visible:ring-green-400 rounded transition-colors"
                            aria-label={isVisible ? 'Hide password' : 'Reveal password'}
                            aria-pressed={isVisible}
                          >
                            {isVisible ? <EyeOffIcon /> : <EyeIcon />}
                          </button>
                          <CopyButton
                            id={`m-pwd-${entry.id}`}
                            text={entry.password}
                            copied={copied}
                            onCopy={copy}
                            label="Copy password"
                          />
                        </div>
                      </div>

                      {/* Actions */}
                      {isConfirming ? (
                        <ConfirmStrip
                          onConfirm={confirmDelete}
                          onCancel={() => setConfirmDeleteId(null)}
                        />
                      ) : (
                        <div className="flex gap-3 pt-1 border-t border-slate-100">
                          <button
                            onClick={() => startEdit(entry.id)}
                            className="flex items-center gap-1.5 text-xs text-blue-500 hover:text-blue-700
                              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400
                              rounded px-1 transition-colors"
                          >
                            <EditIcon /> Edit
                          </button>
                          <button
                            onClick={() => handleDeleteRequest(entry.id)}
                            className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-600
                              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400
                              rounded px-1 transition-colors"
                          >
                            <TrashIcon /> Delete
                          </button>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────────────────────

interface CopyButtonProps {
  id: string
  text: string
  label: string
  copied: Record<string, boolean>
  onCopy: (key: string, text: string) => void
}

const CopyButton: FC<CopyButtonProps> = ({ id, text, label, copied, onCopy }) => (
  <button
    onClick={() => onCopy(id, text)}
    className="flex-shrink-0 text-slate-400 hover:text-green-600 focus-visible:outline-none
      focus-visible:ring-2 focus-visible:ring-green-400 rounded transition-colors"
    aria-label={copied[id] ? 'Copied!' : label}
    title={copied[id] ? 'Copied!' : label}
  >
    {copied[id] ? <CheckIcon /> : <CopyIcon />}
  </button>
)

interface ConfirmStripProps {
  onConfirm: () => void
  onCancel: () => void
}

const ConfirmStrip: FC<ConfirmStripProps> = ({ onConfirm, onCancel }) => (
  <div
    className="flex items-center gap-3 text-sm animate-in slide-in-from-top-1"
    role="alertdialog"
    aria-label="Confirm deletion"
  >
    <span className="text-slate-600 text-xs">Delete this entry?</span>
    <button
      onClick={onConfirm}
      className="px-3 py-1 rounded-full bg-red-500 text-white text-xs font-medium hover:bg-red-600
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 transition-colors"
      autoFocus
    >
      Delete
    </button>
    <button
      onClick={onCancel}
      className="px-3 py-1 rounded-full border border-slate-300 text-slate-600 text-xs font-medium
        hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400
        transition-colors"
    >
      Cancel
    </button>
  </div>
)

export default Manager
