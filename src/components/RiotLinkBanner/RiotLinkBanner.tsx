import { Link, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { useHasLolAccount } from '../../features/game-accounts/hooks';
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

// 연동할 때까지 계속 보임(닫기 없음) — 미연동이면 기본 MMR로 계산돼 팀 밸런스가 어긋남.
export function RiotLinkBanner() {
  const hasLolAccount = useHasLolAccount();
  const { pathname, search } = useLocation();
  if (hasLolAccount !== false) return null;
  return (
    <Bar aria-label="라이엇 계정 연동 안내">
      <Text>라이엇 계정을 연동해야 내 티어와 MMR이 팀 밸런스에 반영됩니다</Text>
      <Button as={Link} to="/link-riot" state={{ from: pathname + search }} $variant="primary" $size="sm">
        연동하기
      </Button>
    </Bar>
  );
}
