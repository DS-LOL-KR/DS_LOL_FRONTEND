import { apiClient } from '../../api/client';
import type { User } from './types';

// GET /auth/google is a server-side redirect into Google's OAuth consent screen,
// not a fetchable JSON endpoint — navigate the browser to it directly.
export function googleLoginUrl(): string {
  return `${apiClient.defaults.baseURL}/auth/google`;
}

export async function getMe(): Promise<User> {
  const { data } = await apiClient.get<{ user: User }>('/users/me');
  return data.user;
}

export async function logout(): Promise<void> {
  await apiClient.post('/auth/logout');
}

// 회원 탈퇴 — 되돌릴 수 없음. 409 = 아직 그룹장인 그룹이 있음(메시지에 그룹 이름이 들어 있음).
export async function deleteAccount(): Promise<void> {
  await apiClient.delete('/users/me');
}
