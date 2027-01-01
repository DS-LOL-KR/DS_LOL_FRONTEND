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

// GET /admin/groups/:id — 관리자 전용. 내가 속하지 않은 그룹도 볼 수 있음(초대 코드·디스코드 ID는 안 내려옴).
export interface AdminGroupMember {
  id: number;
  nickname: string;
  profileImageUrl: string | null;
  role: 'OWNER' | 'MEMBER';
  joinedAt: string;
  gameAccountCount: number;
}

export interface AdminGroup {
  id: number;
  name: string;
  createdAt: string;
  // 아직 안 끝난 내전도 포함.
  matchCount: number;
  // 그룹장 먼저, 그다음 들어온 순서
  members: AdminGroupMember[];
}
