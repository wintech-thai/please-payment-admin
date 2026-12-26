'use client'

import { useState } from 'react'
import clsx from 'clsx'

export default function RejectReasonModal({
  onConfirm, onCancel, loading, title, desc, reasonLabel, placeholder, reasonRequiredMsg, cancelLabel, confirmLabel, required = true,
}: {
  onConfirm: (reason: string) => void
  onCancel: () => void
  loading: boolean
  title: string
  desc: string
  reasonLabel: string
  placeholder: string
  reasonRequiredMsg: string
  cancelLabel: string
  confirmLabel: string
  required?: boolean
}) {
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = () => {
    const trimmed = reason.trim()
    if (required && !trimmed) { setError(reasonRequiredMsg); return }
    onConfirm(trimmed)
  }

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onCancel}>
      <div className="w-full max-w-md rounded-2xl shadow-2xl bg-white px-6 py-6" onClick={e => e.stopPropagation()}>
        <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
        <p className="text-sm text-gray-500 mb-4">{desc}</p>
        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1.5">{reasonLabel}</label>
        <textarea
          value={reason}
          onChange={e => { setReason(e.target.value); setError('') }}
          placeholder={placeholder}
          rows={4}
          className={clsx(
            'w-full text-sm border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-200 resize-none',
            error ? 'border-red-300' : 'border-gray-200'
          )}
        />
        {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
        <div className="flex gap-3 mt-5">
          <button onClick={onCancel} disabled={loading} className="flex-1 py-2.5 text-sm font-semibold text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-60">
            {cancelLabel}
          </button>
          <button onClick={handleSubmit} disabled={loading} className="flex-1 py-2.5 text-sm font-semibold text-white bg-red-600 rounded-xl hover:bg-red-700 disabled:opacity-60 transition-colors">
            {loading ? '...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
