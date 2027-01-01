// GET /admin/users — 관리자 전용 (BACKEND#22). 최근 가입한 사람부터, 탈퇴한 사람은 빠짐.
export interface AdminUser {
  id: number;
  nickname: string;
  profileImageUrl: string | null;
  createdAt: string;
  discordLinked: boolean;
  groups: { id: number; name: string }[];
  gameAccountCount: number;
  // 참가한 내전 수 — 아직 안 끝난 내전도 포함.
  matchCount: number;
}

export interface AdminUsersPage {
  // 전체 가입자 수 (페이지와 상관없음)
  total: number;
  users: AdminUser[];
}
