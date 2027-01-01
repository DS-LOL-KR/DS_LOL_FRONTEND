import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getChampionMasteries,
  getChampionStats,
  getGameAccountFullStats,
  getGames,
  getMatchHistory,
  getMyGameAccounts,
  linkGameAccount,
  refreshGameAccount,
  syncMatchHistory,
  unlinkGameAccount,
  updatePreferredPosition,
} from './api';
import type { LinkGameAccountRequest, SyncMatchHistoryRequest, UpdatePreferredPositionRequest } from './types';
import { getErrorStatus } from '../../api/client';
import { STALE_TIME } from '../../api/queryClient';

export function useGames() {
  return useQuery({ queryKey: ['games'], queryFn: getGames, staleTime: STALE_TIME.static });
}

export function useMyGameAccounts() {
  return useQuery({ queryKey: ['game-accounts'], queryFn: getMyGameAccounts, staleTime: STALE_TIME.account });
}

// 롤 계정을 연동했는지 — 아직 모르면(불러오는 중·실패) undefined.
export function useHasLolAccount(): boolean | undefined {
  const { data } = useMyGameAccounts();
  return data?.some((a) => a.game.code === 'LOL');
}

// 연동 버튼만 눌러도 티어/전적까지 바로 채워지길 원하는 피드백으로, link 성공 직후
// 그 계정 id로 refresh+sync까지 이어서 실행함 (순서는 useFullSyncGameAccount와 동일한
// 이유로 refresh 먼저 — 라인별 MMR 계산이 그 시점의 internal_mmr을 기준선으로 씀).
// refresh/sync는 아직 League-V4/Match-V5 등 LOL 전용 라이엇 API만 붙어있어서
// (발로란트는 계정 연동까지만, 2026-09-13) gameCode가 "LOL"일 때만 이어서 실행함 —
// 안 그러면 계정 연동 자체는 성공했는데도 그 다음 refresh 호출이 서버 가드에 막혀
// 실패로 보여서 연동 성공이 가려지는 문제가 생김.
export function useLinkAndSyncGameAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: LinkGameAccountRequest & { gameCode: string }) => {
      const { gameCode, ...body } = payload;
      const account = await linkGameAccount(body);
      if (gameCode !== 'LOL') return { account, synced: false };
      // 연동은 됐는데 전적만 못 가져온 경우(라이엇 API 제한 등)를 연동 실패로 보여주면, 다시 눌렀을 때
      // 409 "이미 연결된 계정"으로 막혀서 성공으로 보고 synced로만 알림.
      try {
        await refreshGameAccount(account.id);
        await syncMatchHistory(account.id);
        return { account, synced: true };
      } catch (err) {
        // 429 = 라이엇 요청 한도 — 서버가 줄 세워 뒀다가 몇 분 안에 이어서 받음
        return { account, synced: false, resuming: getErrorStatus(err) === 429 };
      }
    },
    onSuccess: ({ account }) => {
      queryClient.invalidateQueries({ queryKey: ['game-accounts'] });
      queryClient.invalidateQueries({ queryKey: ['game-accounts', account.id, 'match-history'] });
      queryClient.invalidateQueries({ queryKey: ['game-accounts', account.id, 'stats'] });
      queryClient.invalidateQueries({ queryKey: ['game-accounts', account.id, 'champion-stats'] });
      queryClient.invalidateQueries({ queryKey: ['tiers'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
}

export function useUnlinkGameAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (accountId: number) => unlinkGameAccount(accountId),
    // 연동을 끊으면 티어표에서 빠지고 프로필 MMR도 사라짐
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['game-accounts'] });
      queryClient.invalidateQueries({ queryKey: ['tiers'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
}

// 지금까지 주라인은 "판수 1위 라인" 자동 추론뿐이었는데, 직접 지정할 수 있게
// 함(2026-09-09) — 팀 구성(matches.service.ts resolvePreferredPosition)이 이
// 값을 최우선으로 씀. null을 보내면 자동 추론으로 되돌아감.
export function useUpdatePreferredPosition(accountId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdatePreferredPositionRequest) => updatePreferredPosition(accountId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['game-accounts'] });
      queryClient.invalidateQueries({ queryKey: ['game-accounts', accountId, 'stats'] });
      // 티어표/그룹원 목록의 "주 라인" 컬럼이 이 값을 씀
      queryClient.invalidateQueries({ queryKey: ['tiers'] });
    },
  });
}

export function useGameAccountFullStats(accountId: number) {
  return useQuery({
    queryKey: ['game-accounts', accountId, 'stats'],
    queryFn: () => getGameAccountFullStats(accountId),
    enabled: Number.isFinite(accountId),
    staleTime: STALE_TIME.account,
  });
}

export function useMatchHistory(accountId: number) {
  return useQuery({
    queryKey: ['game-accounts', accountId, 'match-history'],
    queryFn: () => getMatchHistory(accountId),
    enabled: Number.isFinite(accountId),
    staleTime: STALE_TIME.account,
  });
}

// "지금 갱신"(라이엇 티어/레벨/숙련도 + internal_mmr), "전적 동기화"(매치 기록 +
// 라인별 MMR), 프로필의 "동기화" 버튼 — 이 셋이 따로 놀아서 하나만 눌러선 전체가
// 최신화되지 않는다는 피드백으로, 버튼 하나로 둘 다 순서대로(리프레시 먼저 —
// 라인별 MMR 계산이 그 시점의 internal_mmr을 기준선으로 쓰기 때문) 실행하도록 합침.
export function useFullSyncGameAccount(accountId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload?: SyncMatchHistoryRequest) => {
      await refreshGameAccount(accountId);
      return syncMatchHistory(accountId, payload);
    },
    // 티어만 받고 전적에서 막혀도 받은 티어는 바로 보여줌
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['game-accounts'] });
      queryClient.invalidateQueries({ queryKey: ['game-accounts', accountId, 'match-history'] });
      queryClient.invalidateQueries({ queryKey: ['game-accounts', accountId, 'stats'] });
      queryClient.invalidateQueries({ queryKey: ['game-accounts', accountId, 'champion-stats'] });
      // internal_mmr/position_mmr이 바뀌면 그룹 티어표도 다시 계산돼야 함.
      queryClient.invalidateQueries({ queryKey: ['tiers'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
}

export function useChampionStats(accountId: number) {
  return useQuery({
    queryKey: ['game-accounts', accountId, 'champion-stats'],
    queryFn: () => getChampionStats(accountId),
    enabled: Number.isFinite(accountId),
    staleTime: STALE_TIME.account,
  });
}

export function useChampionMasteries(accountId: number) {
  return useQuery({
    queryKey: ['game-accounts', accountId, 'champion-masteries'],
    queryFn: () => getChampionMasteries(accountId),
    enabled: Number.isFinite(accountId),
    staleTime: STALE_TIME.account,
  });
}
