'use client'

import { useActionState, useEffect, useRef } from 'react'
import { login } from './actions'

const initialState = { error: '' }

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(login, initialState)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (state?.error) inputRef.current?.focus()
  }, [state?.error])

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ background: '#060c1a' }}
    >
      {/* Subtle radial glow behind the card */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 60% 40% at 50% 50%, rgba(232,93,38,0.06) 0%, transparent 70%)',
        }}
      />

      <div
        className="relative w-full max-w-sm mx-4 rounded-2xl p-8"
        style={{
          background: '#0b1426',
          border: '1px solid #1a2d50',
          boxShadow: '0 0 40px rgba(0,0,0,0.6)',
        }}
      >
        {/* Logo / Title */}
        <div className="mb-8 text-center">
          <div
            className="inline-flex items-center justify-center w-12 h-12 rounded-xl mb-4"
            style={{ background: 'rgba(232,93,38,0.12)', border: '1px solid rgba(232,93,38,0.25)' }}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#E85D26"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <h1 className="text-xl font-semibold" style={{ color: '#e8e4de' }}>
            AutoHeal
          </h1>
          <p className="text-sm mt-1" style={{ color: '#6B7280' }}>
            Enter your access password to continue
          </p>
        </div>

        {/* Form */}
        <form action={formAction} className="space-y-4">
          <div>
            <label
              htmlFor="password"
              className="block text-xs font-medium mb-2"
              style={{ color: '#9CA3AF' }}
            >
              Password
            </label>
            <input
              ref={inputRef}
              id="password"
              name="password"
              type="password"
              required
              autoFocus
              autoComplete="current-password"
              placeholder="••••••••••••"
              className="w-full px-3 py-2.5 rounded-lg text-sm outline-none transition-all"
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: state?.error ? '1px solid #ef4444' : '1px solid #1a2d50',
                color: '#e8e4de',
              }}
              onFocus={(e) => {
                e.currentTarget.style.border = state?.error
                  ? '1px solid #ef4444'
                  : '1px solid rgba(232,93,38,0.5)'
              }}
              onBlur={(e) => {
                e.currentTarget.style.border = state?.error
                  ? '1px solid #ef4444'
                  : '1px solid #1a2d50'
              }}
            />
            {state?.error && (
              <p className="text-xs mt-2" style={{ color: '#ef4444' }}>
                {state.error}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={pending}
            className="w-full py-2.5 rounded-lg text-sm font-medium transition-all"
            style={{
              background: pending ? 'rgba(232,93,38,0.5)' : '#E85D26',
              color: '#fff',
              cursor: pending ? 'not-allowed' : 'pointer',
            }}
          >
            {pending ? 'Verifying…' : 'Unlock'}
          </button>
        </form>
      </div>
    </div>
  )
}
