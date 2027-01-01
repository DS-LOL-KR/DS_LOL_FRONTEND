// GET /groups/:id includes the member roster inline (no separate "그룹원 목록"
// endpoint) — confirmed against the real response, not just the spec doc.
export interface GroupMembership {
  id: number;
  groupId: number;
  userId: number;
  role: 'OWNER' | 'MEMBER';
  joinedAt: string;
  user: {
    id: number;
    nickname: string;
    profileImageUrl: string | null;
  };
}

export interface Group {
  id: number;
  name: string;
  ownerId: number;
  gameId: number;
  // 관리자가 속하지 않은 그룹을 볼 때만 null (BACKEND 관리자 조회)
  inviteCode: string | null;
  // 팀 구성 완료/내전 종료 알림을 보낼 디스코드 채널 ID — 그룹장이 디스코드에서
  // /알림채널로 정하거나 봇을 처음 쓴 채널로 자동 지정됨(웹 API 없음). 아직 없거나 서버 연동을 해제하면 null(알림 없음).
  discordChannelId: string | null;
  // /티어표 등 슬래시 명령어가 "이 서버가 어느 그룹인지" 찾는 데 쓰는 디스코드
  // 서버(길드) ID. "봇 초대" 버튼으로 자동
  // 채워지거나(2026-09-18), 아직 안 했으면 null.
  discordGuildId: string | null;
  createdAt: string;
}

// GET /groups/:id only — list/create/transfer-owner/refresh-invite-code all
// return the bare Group above (no `include: { members }` on those queries).
export interface GroupDetail extends Group {
  members: GroupMembership[];
}

export interface Membership {
  id: number;
  groupId: number;
  userId: number;
  role: 'OWNER' | 'MEMBER';
  joinedAt: string;
}

export interface CreateGroupRequest {
  name: string;
  gameId: number;
}

export interface JoinGroupRequest {
  inviteCode: string;
}

export interface TransferOwnerRequest {
  newOwnerId: number;
}

// PATCH /groups/:id/discord-guild — 지금은 해제(null)만 씀. 디스코드에서 봇을 추방해도
// 서버가 알 방법이 없어 연결 기록이 남고, 그러면 다른 그룹이 그 서버에 봇을 초대할 때
// 409 "이미 다른 그룹에 연동된 디스코드 서버"로 막혀요 — 그래서 웹에서 직접 해제(2026-10-02).
// 그룹장만 가능(아니면 403).
export interface UpdateDiscordGuildRequest {
  guildId: null;
}

// Merges GET /groups/:id's roster with GET /groups/:id/tiers per member — the
// roster alone has no tier/lane/MMR, and the tiers endpoint has no role/joinedAt.
// internalTier/mainLane/mmr are null when the member has no linked account or no
// synced match history yet (nothing to fake there).
export interface GroupMember {
  userId: number;
  nickname: string;
  profileImageUrl: string | null;
  isOwner: boolean;
  internalTier: 1 | 2 | 3 | 4 | 5 | null;
  mainLane: 'TOP' | 'JUG' | 'MID' | 'ADC' | 'SUP' | null;
  mmr: number | null;
  // 라이엇 계정을 연동하지 않은 게 확실할 때만 true
  unlinked: boolean;
  joinedAt: string;
}
