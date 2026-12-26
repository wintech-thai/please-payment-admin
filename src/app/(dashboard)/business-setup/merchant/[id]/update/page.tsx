'use client'

import { useState, useEffect, useRef, useMemo } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { merchantApi } from '@/lib/api/merchant.api'
import { riskPolicyApi, type RiskPolicyItem } from '@/lib/api/risk-policy.api'
import { paymentGatewayApi } from '@/lib/api/payment-gateway.api'
import type { PaymentGatewayItem } from '@/lib/api/types'
import type { MerchantItem } from '@/lib/api/types'
import { toast } from 'sonner'
import { ChevronLeft, Mail, Phone, X, Copy, Check } from 'lucide-react'
import clsx from 'clsx'
import { useUnsavedChanges } from '@/hooks/useUnsavedChanges'
import LeaveConfirmModal from '@/components/LeaveConfirmModal'
import { useLang } from '@/context/LanguageContext'

function highlightJson(json: string): string {
  return json.replace(
    /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
    (match) => {
      if (/^"/.test(match)) {
        if (/:$/.test(match)) return `<span style="color:#6366f1;font-weight:600">${match}</span>`
        return `<span style="color:#059669">${match}</span>`
      }
      if (/true|false/.test(match)) return `<span style="color:#d97706">${match}</span>`
      if (/null/.test(match)) return `<span style="color:#9ca3af">${match}</span>`
      return `<span style="color:#0284c7">${match}</span>`
    }
  )
}

function RawJsonModal({ data, onClose }: { data: unknown; onClose: () => void }) {
  const [copied, setCopied] = useState(false)
  const json = JSON.stringify(data, null, 2)
  const copy = () => {
    navigator.clipboard.writeText(json)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[80vh] flex flex-col mx-4" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 flex-none">
          <span className="text-sm font-semibold text-gray-700 font-mono">Raw JSON</span>
          <div className="flex items-center gap-2">
            <button onClick={copy} className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors">
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        <pre
          className="overflow-auto p-5 text-xs font-mono leading-relaxed whitespace-pre-wrap break-all bg-gray-50"
          dangerouslySetInnerHTML={{ __html: highlightJson(json) }}
        />
      </div>
    </div>
  )
}

export default function UpdateMerchantPage() {
  const { t } = useLang()
  const m = t.merchant
  const router = useRouter()
  const params = useParams()
  const id = params.id as string

  const [merchant, setMerchant] = useState<MerchantItem | null>(null)
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [payInFee, setPayInFee] = useState<string>('0')
  const [payOutFee, setPayOutFee] = useState<string>('0')
  const [payInMin, setPayInMin] = useState<string>('0')
  const [payInMax, setPayInMax] = useState<string>('0')
  const [payOutMin, setPayOutMin] = useState<string>('0')
  const [payOutMax, setPayOutMax] = useState<string>('0')
  const [payoutPartialCountLimitP2P, setPayoutPartialCountLimitP2P] = useState<string>('5')
  const [payoutNotMatchActionP2P, setPayoutNotMatchActionP2P] = useState<string>('')
  const [payoutSelectionTypeP2P, setPayoutSelectionTypeP2P] = useState<string>('')
  const [payinDailyAmountLimit, setPayinDailyAmountLimit] = useState<string>('0')
  const [payinDailyCountLimit, setPayinDailyCountLimit] = useState<string>('0')
  const [discardCent, setDiscardCent] = useState(false)
  const [includeGlobalBankAccount, setIncludeGlobalBankAccount] = useState(true)
  const [bankAccountSelectionPolicy, setBankAccountSelectionPolicy] = useState<string>('')
  const [payInFeeWalletSource, setPayInFeeWalletSource] = useState<string>('MerchantWallet')
  const [payOutFeeWalletSource, setPayOutFeeWalletSource] = useState<string>('MerchantWallet')
  const [payinExpireMinute, setPayinExpireMinute] = useState<string>('15')
  const [whitelistNames, setWhitelistNames] = useState<string[]>([])
  const [whitelistInput, setWhitelistInput] = useState('')
  const [riskPolicies, setRiskPolicies] = useState<RiskPolicyItem[]>([])
  const [riskPolicyId, setRiskPolicyId] = useState('')
  const [riskPolicyQuery, setRiskPolicyQuery] = useState('')
  const [riskPolicyDropdownOpen, setRiskPolicyDropdownOpen] = useState(false)
  const riskPolicyDropdownRef = useRef<HTMLDivElement>(null)
  const [paymentGateways, setPaymentGateways] = useState<PaymentGatewayItem[]>([])
  const [paymentGatewayId, setPaymentGatewayId] = useState('')
  const [paymentGatewayQuery, setPaymentGatewayQuery] = useState('')
  const [paymentGatewayDropdownOpen, setPaymentGatewayDropdownOpen] = useState(false)
  const paymentGatewayDropdownRef = useRef<HTMLDivElement>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [isDirty, setIsDirty] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [showRawJson, setShowRawJson] = useState(false)
  const { showConfirm, guardNavigation, confirmLeave, cancelLeave } = useUnsavedChanges(isDirty)

  const markDirty = () => { if (!isDirty) setIsDirty(true) }
  const clearErr = (key: string) => setErrors(p => ({ ...p, [key]: '' }))

  const validate = () => {
    const errs: Record<string, string> = {}
    if (payInFee === '' || isNaN(parseFloat(payInFee))) errs.payInFee = m.payInFeeRequired
    if (payOutFee === '' || isNaN(parseFloat(payOutFee))) errs.payOutFee = m.payOutFeeRequired
    if (payInMin === '' || isNaN(parseFloat(payInMin))) errs.payInMin = m.payInMinRequired
    if (payInMax === '' || isNaN(parseFloat(payInMax))) errs.payInMax = m.payInMaxRequired
    if (payOutMin === '' || isNaN(parseFloat(payOutMin))) errs.payOutMin = m.payOutMinRequired
    if (payOutMax === '' || isNaN(parseFloat(payOutMax))) errs.payOutMax = m.payOutMaxRequired
    const expireVal = parseInt(payinExpireMinute)
    if (isNaN(expireVal) || expireVal < 5 || expireVal > 60) errs.payinExpireMinute = m.payinExpireMinuteInvalid
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const addWhitelistName = () => {
    const v = whitelistInput.trim()
    if (!v) return
    if (whitelistNames.includes(v)) {
      setErrors(p => ({ ...p, whitelist: m.whitelistBankNameDuplicate }))
      return
    }
    setWhitelistNames(p => [...p, v])
    setWhitelistInput('')
    clearErr('whitelist')
    markDirty()
  }
  const removeWhitelistName = (name: string) => {
    setWhitelistNames(p => p.filter(n => n !== name))
    markDirty()
  }

  useEffect(() => {
    merchantApi.getMerchantById(id)
      .then(res => {
        const raw = (res.data as any)?.merchant ?? res.data
        const merch: MerchantItem = raw
        setMerchant(merch)
        setEmail(merch.contactEmail ?? '')
        setPhone(merch.contactPhone ?? '')
        setPayInFee(merch.payinFeePct != null ? String(merch.payinFeePct) : '0')
        setPayOutFee(merch.payoutFeePct != null ? String(merch.payoutFeePct) : '0')
        setPayInMin(merch.payinMinAmount != null ? String(merch.payinMinAmount) : '0')
        setPayInMax(merch.payinMaxAmount != null ? String(merch.payinMaxAmount) : '0')
        setPayOutMin(merch.payoutMinAmount != null ? String(merch.payoutMinAmount) : '0')
        setPayOutMax(merch.payoutMaxAmount != null ? String(merch.payoutMaxAmount) : '0')
        setPayoutPartialCountLimitP2P(merch.payoutPartialCountLimitP2P != null ? String(merch.payoutPartialCountLimitP2P) : '5')
        setPayoutNotMatchActionP2P(merch.payoutNotMatchActionP2P ?? '')
        setPayoutSelectionTypeP2P(merch.payoutSelectionTypeP2P ?? '')
        setPayinDailyAmountLimit(merch.payinDailyTxAmountLimit != null ? String(merch.payinDailyTxAmountLimit) : '0')
        setPayinDailyCountLimit(merch.payinDailyTxCountLimit != null ? String(merch.payinDailyTxCountLimit) : '0')
        setDiscardCent(merch.discardCent ?? false)
        setIncludeGlobalBankAccount(merch.includeGlobalBankAccount ?? true)
        setBankAccountSelectionPolicy(merch.bankAccountSelectionPolicy ?? '')
        setPayInFeeWalletSource(merch.payInFeeWalletSource ?? 'MerchantWallet')
        setPayOutFeeWalletSource(merch.payOutFeeWalletSource ?? 'MerchantWallet')
        setPayinExpireMinute(merch.payinExpireMinute != null ? String(merch.payinExpireMinute) : '15')
        setWhitelistNames(merch.whitelistBankAccountNamesArr ?? [])
        setRiskPolicyId(merch.riskPolicyId ?? '')
        setPaymentGatewayId(merch.paymentGatewayId ?? '')
      })
      .catch(() => {
        toast.error(m.failedToLoadMerchant)
        router.push(`/business-setup/merchant?highlight=${id}`)
      })
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => {
    riskPolicyApi.getRiskPolicies({ Limit: 200 })
      .then(res => {
        const raw = res.data as any
        setRiskPolicies(Array.isArray(raw) ? raw : [])
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    paymentGatewayApi.getPaymentGateways({ Limit: 200 })
      .then(res => {
        const raw = res.data as any
        const list: PaymentGatewayItem[] = Array.isArray(raw) ? raw : (raw?.paymentGateways ?? raw?.items ?? [])
        setPaymentGateways(list)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (riskPolicyDropdownRef.current && !riskPolicyDropdownRef.current.contains(e.target as Node)) setRiskPolicyDropdownOpen(false)
      if (paymentGatewayDropdownRef.current && !paymentGatewayDropdownRef.current.contains(e.target as Node)) setPaymentGatewayDropdownOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const isMerchantOwn = merchant?.payInBankCustodyType === 'MerchantOwn'
  const selectedRiskPolicy = riskPolicies.find(p => p.id === riskPolicyId)
  const selectedPaymentGateway = paymentGateways.find(p => p.id === paymentGatewayId)
  const filteredPaymentGateways = useMemo(() => {
    if (!paymentGatewayQuery) return paymentGateways
    const q = paymentGatewayQuery.toLowerCase()
    return paymentGateways.filter(p => p.code?.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q))
  }, [paymentGateways, paymentGatewayQuery])
  const filteredRiskPolicies = useMemo(() => {
    if (!riskPolicyQuery) return riskPolicies
    const q = riskPolicyQuery.toLowerCase()
    return riskPolicies.filter(p => p.name?.toLowerCase().includes(q))
  }, [riskPolicies, riskPolicyQuery])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isDirty) {
      router.push(`/business-setup/merchant?highlight=${id}`)
      return
    }
    if (!validate()) return
    setSaving(true)
    try {
      await merchantApi.updateMerchantById(id, {
        Code: merchant?.code ?? undefined,
        Name: merchant?.name ?? undefined,
        ContactEmail: email.trim() || undefined,
        ContactPhone: phone.trim() || undefined,
        PayinFeePct: payInFee,
        PayoutFeePct: payOutFee,
        PayinMinAmount: payInMin,
        PayinMaxAmount: payInMax,
        PayoutMinAmount: payOutMin,
        PayoutMaxAmount: payOutMax,
        PayoutPartialCountLimitP2P: parseInt(payoutPartialCountLimitP2P || '0', 10),
        PayoutNotMatchActionP2P: payoutNotMatchActionP2P || undefined,
        PayoutSelectionTypeP2P: payoutSelectionTypeP2P || undefined,
        PayinDailyTxAmountLimit: payinDailyAmountLimit,
        PayinDailyTxCountLimit: payinDailyCountLimit,
        DiscardCent: discardCent,
        IncludeGlobalBankAccount: includeGlobalBankAccount,
        BankAccountSelectionPolicy: bankAccountSelectionPolicy || undefined,
        PayInFeeWalletSource: isMerchantOwn ? 'PointWallet' : payInFeeWalletSource,
        PayOutFeeWalletSource: isMerchantOwn ? 'PointWallet' : payOutFeeWalletSource,
        PayinExpireMinute: parseInt(payinExpireMinute),
        WhitelistBankAccountNamesArr: whitelistNames,
        RiskPolicyId: riskPolicyId || null,
        PaymentGatewayId: paymentGatewayId || null,
      })
      setIsDirty(false)
      toast.success(m.updatedSuccess)
      router.push(`/business-setup/merchant?highlight=${id}`)
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : m.failedToUpdate)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400">
        <svg className="w-6 h-6 animate-spin mr-2 text-primary-500" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        {t.admin.loading}
      </div>
    )
  }

  return (
    <div className="flex flex-col overflow-hidden h-[calc(100dvh-5rem)] sm:h-[calc(100dvh-6.5rem)]">
      {showConfirm && <LeaveConfirmModal onConfirm={confirmLeave} onCancel={cancelLeave} />}

      <div className="flex-none flex items-center gap-3 mb-6">
        <button
          onClick={() => guardNavigation(() => router.push(`/business-setup/merchant?highlight=${id}`))}
          className="p-2 rounded-lg text-gray-500 hover:bg-gray-200 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">{m.editTitle}</h1>
          <p className="text-base text-gray-500 mt-0.5">
            {m.editSubtitle} &quot;{merchant?.name || id.slice(0, 8)}&quot;
          </p>
        </div>
        {merchant && (
          <button
            type="button"
            onClick={() => setShowRawJson(true)}
            className="px-2 py-1 text-[11px] font-mono font-semibold text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-md border border-gray-200 transition-colors"
          >
            {'{ }'}
          </button>
        )}
      </div>

      {showRawJson && merchant && <RawJsonModal data={merchant} onClose={() => setShowRawJson(false)} />}

      <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
        <div className="flex-1 overflow-y-auto flex flex-col gap-4 pb-2 custom-scrollbar">

          {/* Merchant Info */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 px-7 py-6">
            <SectionHeader>{m.merchantInfoSection}</SectionHeader>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Locked fields */}
              <FormField label={m.fieldCode}>
                <input
                  value={merchant?.code ?? ''}
                  readOnly
                  className={clsx(inputCls(false), 'bg-gray-50 text-gray-500 cursor-not-allowed')}
                />
              </FormField>

              <FormField label={m.fieldName}>
                <input
                  value={merchant?.name ?? ''}
                  readOnly
                  className={clsx(inputCls(false), 'bg-gray-50 text-gray-500 cursor-not-allowed')}
                />
              </FormField>

              {/* Editable fields */}
              <FormField label={m.fieldEmail}>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  <input
                    type="email"
                    value={email}
                    onChange={e => { setEmail(e.target.value); markDirty() }}
                    placeholder={m.fieldEmailPlaceholder}
                    className={clsx(inputCls(false), 'pl-9')}
                  />
                </div>
              </FormField>

              <FormField label={m.fieldPhone}>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  <input
                    value={phone}
                    onChange={e => { setPhone(e.target.value); markDirty() }}
                    placeholder={m.fieldPhonePlaceholder}
                    className={clsx(inputCls(false), 'pl-9')}
                  />
                </div>
              </FormField>

              <div className="sm:col-span-2">
                <FormField label={m.fieldRiskPolicy}>
                  <div ref={riskPolicyDropdownRef} className="relative">
                    <div className={clsx(inputCls(false), 'flex items-center gap-2 cursor-text')} onClick={() => setRiskPolicyDropdownOpen(true)}>
                      {riskPolicyId && selectedRiskPolicy ? (
                        <>
                          <span className="flex-1 truncate">{selectedRiskPolicy.name}</span>
                          <RiskPolicyStatusBadge status={selectedRiskPolicy.status} m={m} />
                          <button
                            type="button"
                            onClick={e => { e.stopPropagation(); setRiskPolicyId(''); setRiskPolicyQuery(''); markDirty() }}
                            className="text-gray-400 hover:text-red-500 transition-colors flex-shrink-0"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : (
                        <input
                          type="text"
                          value={riskPolicyQuery}
                          onChange={e => { setRiskPolicyQuery(e.target.value); setRiskPolicyDropdownOpen(true) }}
                          onFocus={() => setRiskPolicyDropdownOpen(true)}
                          placeholder={m.fieldRiskPolicyPlaceholder}
                          className="flex-1 outline-none bg-transparent"
                        />
                      )}
                    </div>
                    {riskPolicyDropdownOpen && (
                      <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-56 overflow-y-auto">
                        {filteredRiskPolicies.length === 0 ? (
                          <div className="px-4 py-3 text-sm text-gray-400">{m.noRiskPolicyFound}</div>
                        ) : (
                          filteredRiskPolicies.map(p => (
                            <div
                              key={p.id}
                              onMouseDown={e => {
                                e.preventDefault()
                                setRiskPolicyId(p.id)
                                setRiskPolicyQuery('')
                                setRiskPolicyDropdownOpen(false)
                                markDirty()
                              }}
                              className={clsx(
                                'flex items-center justify-between gap-2 px-4 py-2.5 text-sm cursor-pointer hover:bg-primary-50 transition-colors',
                                riskPolicyId === p.id && 'bg-primary-50 text-primary-700 font-medium'
                              )}
                            >
                              <span className="truncate">{p.name}</span>
                              <RiskPolicyStatusBadge status={p.status} m={m} />
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                </FormField>
              </div>

              <div className="sm:col-span-2">
                <FormField label={m.fieldPaymentGateway}>
                  <div ref={paymentGatewayDropdownRef} className="relative">
                    <div className={clsx(inputCls(false), 'flex items-center gap-2 cursor-text')} onClick={() => setPaymentGatewayDropdownOpen(true)}>
                      {paymentGatewayId && selectedPaymentGateway ? (
                        <>
                          <span className="flex-1 truncate">
                            {selectedPaymentGateway.code}
                            {selectedPaymentGateway.description && <span className="text-gray-400"> — {selectedPaymentGateway.description}</span>}
                          </span>
                          <button
                            type="button"
                            onClick={e => { e.stopPropagation(); setPaymentGatewayId(''); setPaymentGatewayQuery(''); markDirty() }}
                            className="text-gray-400 hover:text-red-500 transition-colors flex-shrink-0"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : (
                        <input
                          type="text"
                          value={paymentGatewayQuery}
                          onChange={e => { setPaymentGatewayQuery(e.target.value); setPaymentGatewayDropdownOpen(true) }}
                          onFocus={() => setPaymentGatewayDropdownOpen(true)}
                          placeholder={m.fieldPaymentGatewayPlaceholder}
                          className="flex-1 outline-none bg-transparent"
                        />
                      )}
                    </div>
                    {paymentGatewayDropdownOpen && (
                      <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-56 overflow-y-auto">
                        {filteredPaymentGateways.length === 0 ? (
                          <div className="px-4 py-3 text-sm text-gray-400">{m.noPaymentGatewayFound}</div>
                        ) : (
                          filteredPaymentGateways.map(p => (
                            <div
                              key={p.id}
                              onMouseDown={e => {
                                e.preventDefault()
                                setPaymentGatewayId(p.id)
                                setPaymentGatewayQuery('')
                                setPaymentGatewayDropdownOpen(false)
                                markDirty()
                              }}
                              className={clsx(
                                'flex flex-col gap-0.5 px-4 py-2.5 text-sm cursor-pointer hover:bg-primary-50 transition-colors',
                                paymentGatewayId === p.id && 'bg-primary-50 text-primary-700 font-medium'
                              )}
                            >
                              <span className="font-semibold truncate">{p.code}</span>
                              {p.description && <span className="text-xs text-gray-400 truncate">{p.description}</span>}
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                </FormField>
              </div>
            </div>
          </div>

          {/* Currency tabs */}
          <div className="flex-none flex gap-1">
            <button type="button" className="px-4 py-1.5 text-sm font-semibold rounded-full bg-primary-600 text-white shadow-sm">THB</button>
            <button type="button" disabled className="px-4 py-1.5 text-sm font-semibold rounded-full text-gray-400 border border-gray-200 cursor-not-allowed" title="Coming Soon">Crypto</button>
          </div>

          {/* Fee & Limits (THB) */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 px-7 py-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label={m.fieldPayInFee} error={errors.payInFee}>
                <div className="relative">
                  <input
                    type="number"
                    min={0}
                    step={0.01}
                    value={payInFee}
                    onChange={e => { setPayInFee(e.target.value); markDirty(); clearErr('payInFee') }}
                    className={clsx(inputCls(!!errors.payInFee), 'pr-8')}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400 pointer-events-none">%</span>
                </div>
              </FormField>

              <FormField label={m.fieldPayOutFee} error={errors.payOutFee}>
                <div className="relative">
                  <input
                    type="number"
                    min={0}
                    step={0.01}
                    value={payOutFee}
                    onChange={e => { setPayOutFee(e.target.value); markDirty(); clearErr('payOutFee') }}
                    className={clsx(inputCls(!!errors.payOutFee), 'pr-8')}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400 pointer-events-none">%</span>
                </div>
              </FormField>
            </div>

            {/* Discard Cent / Include Global Bank Account / PayinExpireMinute */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex items-start gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={discardCent}
                  onChange={e => { setDiscardCent(e.target.checked); markDirty() }}
                  className="mt-0.5 w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500 cursor-pointer"
                />
                <div>
                  <span className="text-sm font-semibold text-gray-700">{m.fieldDiscardCent}</span>
                  <p className="text-xs text-gray-400 mt-0.5">{m.fieldDiscardCentHint}</p>
                </div>
              </label>

              <label className="flex items-start gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={includeGlobalBankAccount}
                  onChange={e => { setIncludeGlobalBankAccount(e.target.checked); markDirty() }}
                  className="mt-0.5 w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500 cursor-pointer"
                />
                <div>
                  <span className="text-sm font-semibold text-gray-700">{m.fieldIncludeGlobalBankAccount}</span>
                  <p className="text-xs text-gray-400 mt-0.5">{m.fieldIncludeGlobalBankAccountHint}</p>
                </div>
              </label>

              <FormField label={m.fieldBankAccountSelectionPolicy} hint={m.fieldBankAccountSelectionPolicyHint}>
                <select
                  value={bankAccountSelectionPolicy}
                  onChange={e => { setBankAccountSelectionPolicy(e.target.value); markDirty() }}
                  className={inputCls(false)}
                >
                  <option value="">{m.bankAccountSelectionPolicyNotSet}</option>
                  <option value="DailyBalance">{m.bankAccountSelectionPolicyDailyBalance}</option>
                  <option value="DailyCount">{m.bankAccountSelectionPolicyDailyCount}</option>
                  <option value="LastTimePayIn">{m.bankAccountSelectionPolicyLastTimePayIn}</option>
                </select>
              </FormField>

              <FormField label={m.fieldPayInBankCustodyType} hint={m.fieldPayInBankCustodyTypeLockedHint}>
                <input
                  value={merchant?.payInBankCustodyType === 'MerchantOwn' ? m.custodyTypeMerchantOwn : m.custodyTypePlatformOwn}
                  readOnly
                  className={clsx(inputCls(false), 'bg-gray-50 text-gray-500 cursor-not-allowed')}
                />
              </FormField>

              <FormField label={m.fieldPayinExpireMinute} error={errors.payinExpireMinute}>
                <input
                  type="number"
                  min={5}
                  max={60}
                  step={1}
                  value={payinExpireMinute}
                  onChange={e => { setPayinExpireMinute(e.target.value); markDirty(); clearErr('payinExpireMinute') }}
                  className={inputCls(!!errors.payinExpireMinute)}
                />
                <p className="text-xs text-gray-400 mt-1">{m.hintPayinExpireMinute}</p>
              </FormField>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label={m.fieldPayInFeeWalletSource} hint={isMerchantOwn ? m.feeWalletSourceLockedHint : undefined}>
                <select
                  value={isMerchantOwn ? 'PointWallet' : payInFeeWalletSource}
                  disabled={isMerchantOwn}
                  onChange={e => { setPayInFeeWalletSource(e.target.value); markDirty() }}
                  className={clsx(inputCls(false), isMerchantOwn && 'bg-gray-50 text-gray-500 cursor-not-allowed')}
                >
                  <option value="MerchantWallet">{m.feeWalletSourceMerchantWallet}</option>
                  <option value="PointWallet">{m.feeWalletSourcePointWallet}</option>
                </select>
              </FormField>

              <FormField label={m.fieldPayOutFeeWalletSource} hint={isMerchantOwn ? m.feeWalletSourceLockedHint : undefined}>
                <select
                  value={isMerchantOwn ? 'PointWallet' : payOutFeeWalletSource}
                  disabled={isMerchantOwn}
                  onChange={e => { setPayOutFeeWalletSource(e.target.value); markDirty() }}
                  className={clsx(inputCls(false), isMerchantOwn && 'bg-gray-50 text-gray-500 cursor-not-allowed')}
                >
                  <option value="MerchantWallet">{m.feeWalletSourceMerchantWallet}</option>
                  <option value="PointWallet">{m.feeWalletSourcePointWallet}</option>
                </select>
              </FormField>
            </div>

            <div className="border-t border-gray-100 mt-5 pt-5">
              <p className="text-xs font-bold text-gray-700 uppercase tracking-wide mb-4">{m.sectionTransactionLimits}</p>

              <div className="mb-4 rounded-xl border border-blue-100 bg-blue-50/40 p-4">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 uppercase tracking-wide mb-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  {m.fieldPayIn}
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <FormField label={m.fieldMinAmount} error={errors.payInMin}>
                    <input
                      type="number"
                      min={0}
                      value={payInMin}
                      onChange={e => { setPayInMin(e.target.value); markDirty(); clearErr('payInMin') }}
                      className={inputCls(!!errors.payInMin)}
                    />
                  </FormField>
                  <FormField label={m.fieldMaxAmount} error={errors.payInMax}>
                    <input
                      type="number"
                      min={0}
                      value={payInMax}
                      onChange={e => { setPayInMax(e.target.value); markDirty(); clearErr('payInMax') }}
                      className={inputCls(!!errors.payInMax)}
                    />
                  </FormField>
                  <FormField label={m.fieldPayinDailyTxAmountLimit}>
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={payinDailyAmountLimit}
                      onChange={e => { setPayinDailyAmountLimit(e.target.value); markDirty() }}
                      className={inputCls(false)}
                    />
                    <p className="text-xs text-gray-400 mt-1">{m.hintZeroNoLimit}</p>
                  </FormField>
                  <FormField label={m.fieldPayinDailyTxCountLimit}>
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={payinDailyCountLimit}
                      onChange={e => { setPayinDailyCountLimit(e.target.value); markDirty() }}
                      className={inputCls(false)}
                    />
                    <p className="text-xs text-gray-400 mt-1">{m.hintZeroNoLimit}</p>
                  </FormField>
                </div>
              </div>

              <div className="rounded-xl border border-amber-100 bg-amber-50/40 p-4">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 uppercase tracking-wide mb-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  {m.fieldPayOut}
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <FormField label={m.fieldMinAmount} error={errors.payOutMin}>
                    <input
                      type="number"
                      min={0}
                      value={payOutMin}
                      onChange={e => { setPayOutMin(e.target.value); markDirty(); clearErr('payOutMin') }}
                      className={inputCls(!!errors.payOutMin)}
                    />
                  </FormField>
                  <FormField label={m.fieldMaxAmount} error={errors.payOutMax}>
                    <input
                      type="number"
                      min={0}
                      value={payOutMax}
                      onChange={e => { setPayOutMax(e.target.value); markDirty(); clearErr('payOutMax') }}
                      className={inputCls(!!errors.payOutMax)}
                    />
                  </FormField>
                  <FormField label={m.fieldPayoutPartialCountLimitP2P}>
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={payoutPartialCountLimitP2P}
                      onChange={e => { setPayoutPartialCountLimitP2P(e.target.value); markDirty() }}
                      className={inputCls(false)}
                    />
                    <p className="text-xs text-gray-400 mt-1">{m.hintZeroNoLimit}</p>
                  </FormField>
                  <FormField label={m.fieldPayoutNotMatchActionP2P}>
                    <select
                      value={payoutNotMatchActionP2P}
                      onChange={e => { setPayoutNotMatchActionP2P(e.target.value); markDirty() }}
                      className={inputCls(false)}
                    >
                      <option value="">{m.payoutNotMatchActionNotSet}</option>
                      <option value="UseNative">{m.payoutNotMatchActionUseNative}</option>
                      <option value="Reject">{m.payoutNotMatchActionReject}</option>
                    </select>
                    <p className="text-xs text-gray-400 mt-1">{m.fieldPayoutNotMatchActionP2PHint}</p>
                  </FormField>
                  <div className="col-span-2">
                    <FormField label={m.fieldPayoutSelectionTypeP2P}>
                      <select
                        value={payoutSelectionTypeP2P}
                        onChange={e => { setPayoutSelectionTypeP2P(e.target.value); markDirty() }}
                        className={inputCls(false)}
                      >
                        <option value="">{m.payoutSelectionTypeNotSet}</option>
                        <option value="AllowAll">{m.payoutSelectionTypeAllowAll}</option>
                        <option value="AllowForSameMerchant">{m.payoutSelectionTypeAllowForSameMerchant}</option>
                        <option value="NotAllow">{m.payoutSelectionTypeNotAllow}</option>
                      </select>
                      <p className="text-xs text-gray-400 mt-1">{m.fieldPayoutSelectionTypeP2PHint}</p>
                    </FormField>
                  </div>
                </div>
              </div>
            </div>

            {/* Whitelist Bank Account Names */}
            <div className="border-t border-gray-100 mt-5 pt-5">
              <div className="flex items-baseline justify-between mb-3">
                <p className="text-xs font-bold text-gray-700 uppercase tracking-wide">{m.sectionWhitelistBankNames}</p>
                <span className="text-[11px] text-gray-400 normal-case tracking-normal">{m.sectionWhitelistBankNamesHint}</span>
              </div>

              {whitelistNames.length > 0 && (
                <div className="flex flex-col gap-2 mb-3">
                  {whitelistNames.map(n => (
                    <div key={n} className="flex items-center justify-between gap-2 px-3.5 py-2.5 border border-gray-200 rounded-lg bg-white">
                      <span className="text-sm text-gray-700">{n}</span>
                      <button
                        type="button"
                        onClick={() => removeWhitelistName(n)}
                        className="text-gray-400 hover:text-red-500 transition-colors flex-shrink-0"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-2">
                <input
                  value={whitelistInput}
                  onChange={e => { setWhitelistInput(e.target.value); clearErr('whitelist') }}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addWhitelistName() } }}
                  placeholder={m.whitelistBankNamePlaceholder}
                  className={inputCls(!!errors.whitelist)}
                />
                <button
                  type="button"
                  onClick={addWhitelistName}
                  className="px-4 py-2.5 text-sm font-semibold text-primary-600 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors flex-shrink-0"
                >
                  {m.whitelistBankNameAdd}
                </button>
              </div>
              {errors.whitelist && <p className="text-red-500 text-xs mt-1">{errors.whitelist}</p>}
            </div>
          </div>

        </div>

        {/* Sticky footer */}
        <div className="flex-none -mx-3 sm:-mx-6 px-4 sm:px-8 py-4 flex items-center justify-end gap-3 bg-white border-t border-gray-100 shadow-[0_-4px_12px_rgba(0,0,0,0.06)]">
          <button
            type="button"
            onClick={() => guardNavigation(() => router.push(`/business-setup/merchant?highlight=${id}`))}
            className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            {t.admin.cancel}
          </button>
          <button type="submit" disabled={saving} className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-60 transition-colors">
            {saving && (
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            )}
            {saving ? t.admin.saving : t.admin.saveChanges}
          </button>
        </div>
      </form>
    </div>
  )
}

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-2.5 text-sm font-bold text-gray-900 mb-5">
      <span className="w-1 h-5 bg-primary-500 rounded-full flex-shrink-0" />
      {children}
    </h2>
  )
}

function RiskPolicyStatusBadge({ status, m }: { status?: string | null; m: any }) {
  const isActive = status?.toLowerCase() === 'active'
  return (
    <span className={clsx(
      'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold flex-shrink-0',
      isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'
    )}>
      <span className={clsx('w-1.5 h-1.5 rounded-full', isActive ? 'bg-emerald-500' : 'bg-gray-400')} />
      {isActive ? m.riskPolicyStatusActive : m.riskPolicyStatusDisabled}
    </span>
  )
}

function FormField({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-baseline justify-between mb-1.5">
        <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wide">
          {label}
        </label>
        {hint && <span className="text-[11px] text-gray-400 normal-case tracking-normal">{hint}</span>}
      </div>
      {children}
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  )
}

const inputCls = (hasError: boolean) =>
  clsx(
    'w-full px-3 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent bg-white transition-colors',
    hasError ? 'border-red-400 focus:ring-red-400' : 'border-gray-200 focus:ring-primary-500'
  )
