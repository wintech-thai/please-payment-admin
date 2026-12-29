import { client } from '@/lib/axios'
import type { AdminOrgUserItem, UserOrganizationItem } from './types'

const BASE = '/admin-api/AdminOrgUsers/org/global/action'

export interface GetAdminOrgUsersPayload {
  FullTextSearch?: string
  HasOrganizations?: boolean
  Offset?: number
  Limit?: number
}

export const adminOrgUserApi = {
  getUsers: (payload: GetAdminOrgUsersPayload = {}) =>
    client.post<AdminOrgUserItem[]>(`${BASE}/GetUsers`, payload),

  getUserCount: (payload: GetAdminOrgUsersPayload = {}) =>
    client.post<number>(`${BASE}/GetUserCount`, payload),

  getUserOrganizations: (userName: string) =>
    client.get<UserOrganizationItem[]>(`${BASE}/GetUserOrganizations/${encodeURIComponent(userName)}`),

  deleteUserEverywhere: (userName: string) =>
    client.delete(`${BASE}/DeleteUserEverywhere/${encodeURIComponent(userName)}`),
}
