import { useMe } from '../auth/hooks';
import { useGroup } from '../groups/hooks';
import { useMatches } from './hooks';
import type { GroupDetail } from '../groups/types';
import type { Match } from './types';

// 결과 입력·다음 판 만들기는 백엔드가 그 판 참가자, 만든 사람, 그룹장에게만 허용함(requireMatchManager).
// 그룹원이 아니면(관리자가 보기 전용으로 보는 중) 백엔드가 막으므로 제외.
export function canManageMatch(match: Match, userId: number | undefined, group: GroupDetail | undefined): boolean {
  if (userId === undefined || !group?.members.some((m) => m.userId === userId)) return false;
  return (
    match.createdBy === userId ||
    group.ownerId === userId ||
    (match.participants ?? []).some((p) => p.userId === userId)
  );
}

// 팀은 짰는데 승리 팀을 아직 안 고른 내전 중 내가 입력할 수 있는 것, 최근 순.
// 승패를 자동으로 판정하는 곳이 없어서 아무도 안 누르면 계속 남아 있음.
export function usePendingResultMatches(groupId: number): Match[] {
  const { data: me } = useMe();
  const { data: group } = useGroup(groupId);
  const { data: matches } = useMatches(groupId);
  return (matches ?? [])
    .filter((m) => m.status === 'MATCHED' && canManageMatch(m, me?.id, group))
    .sort((a, b) => b.id - a.id);
}
