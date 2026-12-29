'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams, usePathname } from 'next/navigation'
import { adminOrgUserApi } from '@/lib/api/adminOrgUser.api'
import { merchantApi } from '@/lib/api/merchant.api'
import type { AdminOrgUserItem, UserOrganizationItem } from '@/lib/api/types'
import { toast } from 'sonner'
import { Search, ChevronLeft, ChevronRight, Trash2, Key, Ban, CheckCircle, X, Users, Building2 } from 'lucide-react'
import clsx from 'clsx'
import { useLang } from '@/context/LanguageContext'
import RowActionsMenu from '@/components/RowActionsMenu'

const HIGHLIGHT_KEY = 'merchant_users_highlight'

function MerchantUsersContent() {
  const { t } = useLang()
  const m = t.merchantUsers
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const highlightIdParam = searchParams.get('highlight')

  const [users, setUsers] = useState<AdminOrgUserItem[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(25)
  const [searchTerm, setSearchTerm] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')
  const [orgFilter, setOrgFilter] = useState<'all' | 'has' | 'none'>('all')
  const [loading, setLoading] = useState(true)
  const [selectedRowId, setSelectedRowId] = useState<string | null>(() => {
    if (highlightIdParam) return highlightIdParam
    if (typeof window !== 'undefined') return sessionStorage.getItem(HIGHLIGHT_KEY) ?? null
    return null
  })

  useEffect(() => {
    if (highlightIdParam) {
      setSelectedRowId(highlightIdParam)
      sessionStorage.setItem(HIGHLIGHT_KEY, highlightIdParam)
      const params = new URLSearchParams(searchParams.toString())
      params.delete('highlight')
      window.history.replaceState(null, '', `${pathname}?${params.toString()}`)
    }
  }, [highlightIdParam, pathname, searchParams])

  const selectRow = (userName: string) => {
    setSelectedRowId(userName)
    sessionStorage.setItem(HIGHLIGHT_KEY, userName)
  }

  const [orgsModal, setOrgsModal] = useState<{ open: boolean; userName?: string; orgs?: UserOrganizationItem[]; loading?: boolean }>({ open: false })
  const [resetLinkModal, setResetLinkModal] = useState<{ open: boolean; link?: string; loading?: boolean }>({ open: false })
  const [deleteModal, setDeleteModal] = useState<{ open: boolean; userName?: string; confirmText?: string }>({ open: false })
  const [deleting, setDeleting] = useState(false)

  const fetchUsers = async (currentPage: number, search: string, filter: 'all' | 'has' | 'none') => {
    setLoading(true)
    try {
      const hasOrganizations = filter === 'all' ? undefined : filter === 'has'
      const payload = { FullTextSearch: search.trim() || undefined, HasOrganizations: hasOrganizations, Offset: currentPage, Limit: itemsPerPage }
      const [listRes, countRes] = await Promise.all([
        adminOrgUserApi.getUsers(payload),
        adminOrgUserApi.getUserCount({ FullTextSearch: payload.FullTextSearch, HasOrganizations: payload.HasOrganizations }),
      ])
      const raw = listRes.data as unknown
      setUsers(Array.isArray(raw) ? raw : [])
      const rawCount = countRes.data as unknown
      setTotal(typeof rawCount === 'number' ? rawCount : 0)
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : m.failedToLoad)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers(page, appliedSearch, orgFilter)
  }, [page, itemsPerPage, orgFilter])

  const handleSearchTrigger = () => {
    setAppliedSearch(searchTerm)
    setPage(1)
    fetchUsers(1, searchTerm, orgFilter)
  }

  const handleOrgFilterChange = (value: 'all' | 'has' | 'none') => {
    setOrgFilter(value)
    setPage(1)
  }

  const openOrgsModal = async (userName: string) => {
    setOrgsModal({ open: true, userName, loading: true })
    try {
      const res = await adminOrgUserApi.getUserOrganizations(userName)
      const raw = res.data as unknown
      setOrgsModal({ open: true, userName, orgs: Array.isArray(raw) ? raw : [], loading: false })
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : m.failedToLoad)
      setOrgsModal({ open: false })
    }
  }

  const refreshOrgsModal = async (userName: string) => {
    try {
      const res = await adminOrgUserApi.getUserOrganizations(userName)
      const raw = res.data as unknown
      setOrgsModal(prev => ({ ...prev, orgs: Array.isArray(raw) ? raw : [] }))
    } catch {
      // ไม่ต้องแจ้ง error ซ้ำ เพราะ toast ของ enable/disable แสดงไปแล้ว
    }
  }

  const handleToggleOrg = async (org: UserOrganizationItem, enable: boolean) => {
    try {
      if (enable) {
        await merchantApi.enableOrgUser(org.orgCustomId!, org.orgUserId)
        toast.success(m.enabledOrgSuccess)
      } else {
        await merchantApi.disableOrgUser(org.orgCustomId!, org.orgUserId)
        toast.success(m.disabledOrgSuccess)
      }
      if (orgsModal.userName) refreshOrgsModal(orgsModal.userName)
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : (enable ? m.failedToEnableOrg : m.failedToDisableOrg))
    }
  }

  const processUrl = (url: string): string => {
    if (!url) return url
    try {
      const parsed = new URL(url)
      parsed.host = window.location.host
      parsed.protocol = window.location.protocol
      return parsed.toString()
    } catch {
      const pathMatch = url.match(/^https?:\/\/[^/]+(\/.*)?$/)
      if (pathMatch) return window.location.origin + (pathMatch[1] ?? '')
    }
    return url
  }

  const handleGetResetLink = async (userName: string) => {
    setResetLinkModal({ open: true, loading: true })
    try {
      const orgsRes = await adminOrgUserApi.getUserOrganizations(userName)
      const orgs = Array.isArray(orgsRes.data) ? orgsRes.data : []
      const firstOrg = orgs[0]
      if (!firstOrg) {
        toast.error(m.failedToGetResetLink)
        setResetLinkModal({ open: false })
        return
      }
      const res = await merchantApi.getOrgUserForgotPasswordLink(firstOrg.orgCustomId!, firstOrg.orgUserId)
      const raw = res.data?.forgotPasswordUrl ?? ''
      setResetLinkModal({ open: true, link: raw ? processUrl(raw) : '' })
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : m.failedToGetResetLink)
      setResetLinkModal({ open: false })
    }
  }

  const handleDelete = async () => {
    if (!deleteModal.userName) return
    setDeleting(true)
    try {
      await adminOrgUserApi.deleteUserEverywhere(deleteModal.userName)
      toast.success(m.deletedSuccess)
      setDeleteModal({ open: false })
      fetchUsers(page, appliedSearch, orgFilter)
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : m.failedToDelete)
    } finally {
      setDeleting(false)
    }
  }

  const startRow = total === 0 ? 0 : (page - 1) * itemsPerPage + 1
  const endRow = Math.min(page * itemsPerPage, total)
  const totalPages = Math.max(1, Math.ceil(total / itemsPerPage))
  const deleteConfirmMatches = deleteModal.confirmText === deleteModal.userName

  return (
    <div className="flex flex-col overflow-hidden h-[calc(100dvh-5rem)] sm:h-[calc(100dvh-6.5rem)]">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{m.title}</h1>
          <p className="text-base text-gray-500 mt-1">{m.subtitle}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col flex-1 min-h-0">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center px-6 py-4 border-b border-gray-100">
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearchTrigger()}
              placeholder={m.searchPlaceholder}
              className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent placeholder-gray-400 sm:min-w-[260px]"
            />
            <button
              onClick={handleSearchTrigger}
              className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm rounded-lg transition-colors flex items-center justify-center gap-1.5"
            >
              <Search className="w-4 h-4" />
            </button>
            <select
              value={orgFilter}
              onChange={e => handleOrgFilterChange(e.target.value as 'all' | 'has' | 'none')}
              className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">{m.filterOrgAll}</option>
              <option value="has">{m.filterOrgHas}</option>
              <option value="none">{m.filterOrgNone}</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-auto flex-1 min-h-0">
          <table className="min-w-full">
            <thead>
              <tr className="bg-gray-50/70 border-b border-gray-100">
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{m.colUsername}</th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{m.colEmail}</th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{m.colName}</th>
                <th className="px-6 py-3.5 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">{m.colOrgCount}</th>
                <th className="w-14 px-4 py-3.5 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">{m.colAction}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="py-20 text-center"><LoadingRow /></td></tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-20 text-center">
                    <EmptyRow icon={<Users className="w-7 h-7 text-gray-400" />} title={m.noUsersFound} subtitle={m.noUsersSubtitle} />
                  </td>
                </tr>
              ) : (
                users.map(user => {
                  const isSelected = selectedRowId === user.userName
                  return (
                    <tr
                      key={user.userId}
                      onClick={() => selectRow(user.userName!)}
                      className={clsx(
                        'border-l-[3px] transition-all cursor-pointer',
                        isSelected
                          ? '!bg-primary-100 border-l-primary-500'
                          : 'border-l-transparent hover:bg-gray-50/50'
                      )}
                    >
                      <td className={clsx('px-6 py-4 text-sm font-semibold', isSelected ? 'text-primary-700' : 'text-gray-900')}>{user.userName}</td>
                      <td className="px-6 py-4 text-sm text-gray-500">{user.userEmail || '—'}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{[user.name, user.lastName].filter(Boolean).join(' ') || '—'}</td>
                      <td className="px-6 py-4 text-center" onClick={e => e.stopPropagation()}>
                        <button
                          onClick={() => openOrgsModal(user.userName!)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-primary-50 text-primary-700 rounded-full hover:bg-primary-100 transition-colors"
                        >
                          <Building2 className="w-3.5 h-3.5" />
                          {user.orgCount ?? 0}
                        </button>
                      </td>
                      <td className="px-4 py-4 text-center" onClick={e => e.stopPropagation()}>
                        <RowActionsMenu items={[
                          {
                            label: m.resetPasswordLink,
                            icon: <Key className="w-4 h-4" />,
                            onClick: () => handleGetResetLink(user.userName!),
                          },
                          {
                            label: m.deleteUser,
                            icon: <Trash2 className="w-4 h-4" />,
                            danger: true,
                            onClick: () => setDeleteModal({ open: true, userName: user.userName!, confirmText: '' }),
                          },
                        ]} />
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex items-center justify-end px-6 py-3 border-t border-gray-100 gap-4 sm:gap-6">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span>{t.admin.rowsPerPage}</span>
            <select
              value={itemsPerPage}
              onChange={e => { setItemsPerPage(Number(e.target.value)); setPage(1) }}
              className="bg-transparent border-none text-gray-700 focus:ring-0 cursor-pointer font-medium outline-none text-sm"
            >
              {[25, 50, 100, 200].map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-gray-400">{total === 0 ? '0-0' : `${startRow}-${endRow}`} of {total}</span>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1 || loading} className="p-1.5 rounded hover:bg-gray-100 text-gray-400 disabled:opacity-30 transition-colors">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages || total === 0 || loading} className="p-1.5 rounded hover:bg-gray-100 text-gray-400 disabled:opacity-30 transition-colors">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Organizations Drilldown Modal */}
      {orgsModal.open && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={() => setOrgsModal({ open: false })}>
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-base font-bold text-gray-900">{m.orgsModalTitle.replace('{userName}', orgsModal.userName ?? '')}</h3>
              <button onClick={() => setOrgsModal({ open: false })} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto">
              {orgsModal.loading ? (
                <div className="py-14 text-center"><LoadingRow /></div>
              ) : !orgsModal.orgs?.length ? (
                <p className="py-14 text-center text-sm text-gray-400">{m.noOrgs}</p>
              ) : (
                <table className="min-w-full">
                  <thead>
                    <tr className="bg-gray-50/70 border-b border-gray-100">
                      <th className="px-5 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{m.colOrgName}</th>
                      <th className="px-5 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{m.colOrgStatus}</th>
                      <th className="w-10 px-3 py-2.5" />
                    </tr>
                  </thead>
                  <tbody>
                    {orgsModal.orgs.map(org => {
                      const active = org.userStatus?.toLowerCase() === 'active'
                      const isPending = org.userStatus?.toLowerCase() === 'pending'
                      return (
                        <tr key={org.orgUserId} className="border-b border-gray-50 last:border-0">
                          <td className="px-5 py-3 text-sm font-medium text-gray-800">{org.orgName || org.orgCustomId || '—'}</td>
                          <td className="px-5 py-3">
                            <span className={clsx('text-xs font-medium',
                              active ? 'text-emerald-600' : isPending ? 'text-amber-500' : 'text-gray-400'
                            )}>
                              {org.userStatus || '—'}
                            </span>
                          </td>
                          <td className="px-3 py-3 text-center">
                            {active ? (
                              <button title={m.disableOrg} onClick={() => handleToggleOrg(org, false)} className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors">
                                <Ban className="w-4 h-4" />
                              </button>
                            ) : !isPending ? (
                              <button title={m.enableOrg} onClick={() => handleToggleOrg(org, true)} className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors">
                                <CheckCircle className="w-4 h-4" />
                              </button>
                            ) : null}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Reset Link Modal */}
      {resetLinkModal.open && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setResetLinkModal({ open: false })}>
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
            <div
              className="px-7 py-5 flex items-center justify-between"
              style={{ background: 'linear-gradient(135deg, rgb(var(--color-primary-800)) 0%, rgb(var(--color-primary-700)) 40%, rgb(var(--color-primary-500)) 100%)' }}
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center flex-shrink-0">
                  <Key className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">{m.resetLinkTitle}</h2>
                  <p className="text-xs text-orange-200 mt-0.5">{m.resetLinkSubtitle}</p>
                </div>
              </div>
              <button onClick={() => setResetLinkModal({ open: false })} className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="px-7 py-6">
              {resetLinkModal.loading ? (
                <div className="flex items-center justify-center gap-2 py-8 text-gray-400">
                  <span className="text-sm">{m.generatingLink}</span>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2 p-3 bg-primary-50 rounded-xl border border-primary-100">
                    <span className="flex-1 text-sm text-primary-800 break-all line-clamp-2 font-mono">{resetLinkModal.link}</span>
                    <CopyButton text={resetLinkModal.link ?? ''} label={m.copy} copiedLabel={m.copied} />
                  </div>
                  <p className="text-xs text-gray-400 mt-3">{m.resetLinkExpiry}</p>
                </>
              )}
            </div>
            <div className="flex justify-end px-7 pb-5">
              <button onClick={() => setResetLinkModal({ open: false })} className="px-5 py-2.5 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors">{m.close}</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteModal.open && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={() => setDeleteModal({ open: false })}>
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="px-6 pt-6 pb-5 text-center">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-5 h-5 text-red-600" />
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-1">{m.deleteUserTitle}</h3>
              <p className="text-sm text-gray-500">{m.deleteUserDesc}</p>
              <input
                type="text"
                value={deleteModal.confirmText ?? ''}
                onChange={e => setDeleteModal(prev => ({ ...prev, confirmText: e.target.value }))}
                placeholder={deleteModal.userName ?? m.deleteConfirmPlaceholder}
                className="mt-3 w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-400 focus:border-transparent text-center"
              />
            </div>
            <div className="flex gap-2 px-6 pb-5">
              <button onClick={() => setDeleteModal({ open: false })} className="flex-1 px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">{t.admin.cancel}</button>
              <button
                onClick={handleDelete}
                disabled={!deleteConfirmMatches || deleting}
                className="flex-1 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                {deleting ? t.admin.deleting : t.admin.delete}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function MerchantUsersPage() {
  return (
    <Suspense>
      <MerchantUsersContent />
    </Suspense>
  )
}

function CopyButton({ text, label, copiedLabel }: { text: string; label: string; copiedLabel: string }) {
  const [copied, setCopied] = useState(false)
  const handleCopy = () => {
    if (!text) return
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button
      onClick={handleCopy}
      className={clsx('flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors', copied ? 'bg-green-100 text-green-700' : 'bg-white border border-primary-200 text-primary-600 hover:bg-primary-100')}
    >
      {copied ? copiedLabel : label}
    </button>
  )
}

function LoadingRow() {
  const { t } = useLang()
  return (
    <div className="flex items-center justify-center gap-2 text-gray-400">
      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
      </svg>
      <span className="text-sm">{t.admin.loading}</span>
    </div>
  )
}

function EmptyRow({ icon, title, subtitle }: { icon: React.ReactNode; title: string; subtitle: string }) {
  return (
    <>
      <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">{icon}</div>
      <p className="text-base font-medium text-gray-500">{title}</p>
      <p className="text-sm text-gray-400 mt-1">{subtitle}</p>
    </>
  )
}
