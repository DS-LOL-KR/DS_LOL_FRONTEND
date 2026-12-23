const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

// "최근 30일" 기준을 화면마다 따로 계산하다가 내 전적만 전체 기간을 더하고 있었음 — 한 곳에서 씀.
export function isWithin30Days(date: string): boolean {
  return Date.now() - new Date(date).getTime() <= THIRTY_DAYS_MS;
}
