import { apiClient } from '../../api/client';
import type { AdminGroup, AdminUsersPage } from './types';

export const ADMIN_USERS_LIMIT = 50;

// before = 앞 페이지 마지막 유저의 id. 그 사람보다 먼저 가입한 사람부터 받음.
export async function getAdminUsers(before?: number): Promise<AdminUsersPage> {
  const { data } = await apiClient.get<AdminUsersPage>('/admin/users', {
    params: { limit: ADMIN_USERS_LIMIT, before },
  });
  return data;
}

export async function getAdminGroup(id: number): Promise<AdminGroup> {
  const { data } = await apiClient.get<{ group: AdminGroup }>(`/admin/groups/${id}`);
  return data.group;
}
