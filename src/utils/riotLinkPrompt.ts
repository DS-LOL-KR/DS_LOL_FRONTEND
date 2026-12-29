// 라이엇 계정 연동 화면(/link-riot)을 이 사용자에게 이미 거치게 했는지 — 연동했거나
// "나중에 하기"를 누른 사람은 다시 막지 않고, 미연동이면 화면 위 띠(RiotLinkBanner)로만 알림.
const key = (userId: number) => `riotLinkPrompted:${userId}`;

// 저장이 막힌 환경에서도 "나중에 하기"가 먹히게 메모리에도 적어둠 — 안 그러면 연동 화면에 갇힘.
const prompted = new Set<number>();

export function wasRiotLinkPrompted(userId: number): boolean {
  if (prompted.has(userId)) return true;
  try {
    return localStorage.getItem(key(userId)) === '1';
  } catch {
    return false;
  }
}

export function markRiotLinkPrompted(userId: number): void {
  prompted.add(userId);
  try {
    localStorage.setItem(key(userId), '1');
  } catch {
    // 저장이 막혀도 이 탭에서는 메모리 값으로 동작함.
  }
}
