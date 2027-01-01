import { useLocation, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { useIsGroupViewOnly } from '../../features/groups/hooks';
import { clearActiveGroupId, useActiveGroupId } from '../../utils/activeGroup';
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

// 관리자가 속하지 않은 그룹을 보는 동안 표시. 나가면 "현재 그룹"도 비워서 사이드바 메뉴와
// 내 전적이 남의 그룹 기준으로 남지 않게 함.
export function AdminViewBanner() {
  const groupId = Number(useActiveGroupId() ?? NaN);
  const viewOnly = useIsGroupViewOnly(groupId);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  if (!viewOnly || !/^\/(groups|matches)\/\d+/.test(pathname)) return null;
  return (
    <Bar aria-label="관리자 보기 안내">
      <Text>관리자로 보는 중입니다. 속하지 않은 그룹이라 보기만 할 수 있습니다</Text>
      <Button
        $size="sm"
        onClick={() => {
          clearActiveGroupId();
          navigate('/admin');
        }}
      >
        관리자 화면으로
      </Button>
    </Bar>
  );
}
