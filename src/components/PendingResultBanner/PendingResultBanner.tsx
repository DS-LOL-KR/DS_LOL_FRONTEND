import { Link, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { usePendingResultMatches } from '../../features/matches/pendingResult';
import { useActiveGroupId } from '../../utils/activeGroup';
import { formatDateTime } from '../../utils/formatDateTime';
import { Button } from '../Button/Button';

const Bar = styled.aside`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3) var(--space-4);
  margin-bottom: var(--space-6);
  padding: var(--space-3) var(--space-4);
  background: ${({ theme }) => theme.color.surface.subtle};
  border: 1px solid ${({ theme }) => theme.color.border.strong};
  border-radius: ${({ theme }) => theme.radius.control}px;
`;

const Text = styled.p`
  flex: 1 1 240px;
  font: ${({ theme }) => theme.type.label};
  color: ${({ theme }) => theme.color.text.primary};
  text-wrap: pretty;
`;

// 오래 방치된 판까지 모든 화면에서 계속 알리지는 않음 — 그런 판은 사이드바 숫자와 내전 목록에만 남음.
const RECENT_MS = 3 * 24 * 60 * 60 * 1000;

export function PendingResultBanner() {
  const pending = usePendingResultMatches(Number(useActiveGroupId() ?? NaN));
  const { pathname } = useLocation();
  const latest = pending[0];
  // 내전 화면 안에서는 바로 아래에 승리 팀 버튼이 있어서 띄우지 않음.
  if (!latest || pathname.startsWith('/matches/')) return null;
  if (Date.now() - new Date(latest.createdAt).getTime() > RECENT_MS) return null;
  return (
    <Bar aria-label="내전 결과 입력 안내">
      <Text>진행 중인 내전이 있습니다 ({formatDateTime(latest.createdAt)}). 끝났으면 이긴 팀을 골라 주십시오</Text>
      <Button as={Link} to={`/matches/${latest.id}`} $variant="primary" $size="sm">
        결과 입력
      </Button>
    </Bar>
  );
}
