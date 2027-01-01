import { useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { Avatar } from '../components/Avatar/Avatar';
import { Badge } from '../components/Badge/Badge';
import { Button } from '../components/Button/Button';
import { Card, SectionHeader } from '../components/Card/Card';
import { Icon } from '../components/Icon/Icon';
import { PageHeader as Header, PageTitle as Title } from '../components/layout/PageHeader';
import { PageLayout } from '../components/layout/PageLayout';
import { Modal } from '../components/Modal/Modal';
import { Table, type Column } from '../components/Table/Table';
import { useAdminGroup, useAdminUsers } from '../features/admin/hooks';
import type { AdminUser } from '../features/admin/types';
import { useMe } from '../features/auth/hooks';
import { resolveAssetUrl } from '../utils/assetUrl';
import { formatDate, formatDateTime } from '../utils/formatDateTime';
import { NotFoundPage } from './NotFoundPage';

const UserLink = styled(Link)`
  display: flex;
  align-items: center;
  gap: var(--space-2);
  min-width: 0;
  color: inherit;
  text-decoration: none;
`;

const UserName = styled.span`
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font: ${({ theme }) => theme.type.bodyStrong};
  color: ${({ theme }) => theme.color.text.primary};

  ${UserLink}:hover & {
    text-decoration: underline;
  }
`;

const Value = styled.span`
  font: ${({ theme }) => theme.type.label};
  color: ${({ theme }) => theme.color.text.secondary};
`;

const None = styled(Value)`
  color: ${({ theme }) => theme.color.text.muted};
`;

const Notice = styled.p`
  padding: var(--space-6) var(--card-padding);
  font: ${({ theme }) => theme.type.label};
  color: ${({ theme }) => theme.color.text.secondary};
`;

const ErrorText = styled.p`
  font: ${({ theme }) => theme.type.caption};
  color: ${({ theme }) => theme.color.state.danger};
`;

const More = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-4) var(--card-padding);
`;

// 그룹마다 한 줄 — 한 줄에 이어 쓰면 표 칸에서 잘린 그룹은 누를 수 없음.
const GroupNames = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: var(--space-2) 0;
`;

const GroupButton = styled.button`
  max-width: 100%;
  min-height: 24px;
  padding: 0;
  border: 0;
  background: none;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font: ${({ theme }) => theme.type.label};
  color: ${({ theme }) => theme.color.text.primary};
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
`;

const GroupTitle = styled.h2`
  font: ${({ theme }) => theme.type.heading};
  color: ${({ theme }) => theme.color.text.primary};
  overflow-wrap: anywhere;
`;

const GroupInfo = styled.p`
  margin-top: var(--space-1);
  font: ${({ theme }) => theme.type.label};
  color: ${({ theme }) => theme.color.text.secondary};
`;

const MemberList = styled.ul`
  margin: var(--space-4) 0 0;
  padding: 0;
  list-style: none;
`;

const MemberRow = styled.li`
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-height: 44px;

  ${UserLink} {
    flex: 1;
  }

  ${None}, ${Value} {
    flex: none;
    white-space: nowrap;
  }
`;

const ModalActions = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-top: var(--space-5);
`;

const userColumns = (openGroup: (id: number) => void): Column<AdminUser>[] => [
  {
    key: 'nickname',
    header: '이름',
    render: (u) => (
      <UserLink to={`/users/${u.id}`}>
        <Avatar name={u.nickname} imageUrl={resolveAssetUrl(u.profileImageUrl)} size={24} />
        <UserName>{u.nickname}</UserName>
      </UserLink>
    ),
  },
  { key: 'createdAt', header: '가입일', width: 152, render: (u) => <Value>{formatDateTime(u.createdAt)}</Value> },
  {
    key: 'groups',
    header: '그룹',
    render: (u) =>
      u.groups.length > 0 ? (
        <GroupNames>
          {u.groups.map((g) => (
            <GroupButton key={g.id} type="button" title={g.name} aria-haspopup="dialog" onClick={() => openGroup(g.id)}>
              {g.name}
            </GroupButton>
          ))}
        </GroupNames>
      ) : (
        <None>없음</None>
      ),
  },
  {
    key: 'gameAccountCount',
    header: '롤 계정',
    width: 88,
    render: (u) => (u.gameAccountCount > 0 ? <Value>연동됨</Value> : <None>없음</None>),
  },
  {
    key: 'discordLinked',
    header: '디스코드',
    width: 88,
    render: (u) => (u.discordLinked ? <Value>연결됨</Value> : <None>없음</None>),
  },
  {
    key: 'matchCount',
    header: '내전',
    width: 80,
    align: 'right',
    render: (u) => <Value>{u.matchCount.toLocaleString()}판</Value>,
  },
];

// 메뉴와 화면을 숨기는 건 보기 편하라고 하는 것 — 권한은 백엔드가 요청마다 확인함.
export function AdminPage() {
  const { data: me } = useMe();
  return me?.isAdmin ? <AdminUsers /> : <NotFoundPage />;
}

function AdminUsers() {
  const { data, error, isPending, hasNextPage, isFetchingNextPage, fetchNextPage } = useAdminUsers();
  const users = data?.pages.flatMap((page) => page.users) ?? [];
  // 더 보기를 누르는 사이 가입한 사람까지 세도록 가장 나중에 받은 값을 씀.
  const total = data?.pages[data.pages.length - 1]?.total;

  const [groupId, setGroupId] = useState<number | null>(null);

  return (
    <PageLayout>
      <Header>
        <div>
          <Title>관리자</Title>
        </div>
      </Header>
      <Card flush>
        <SectionHeader
          inset
          icon={<Icon name="user" />}
          title={total === undefined ? '가입자' : `가입자 ${total.toLocaleString()}명`}
          hint="최근에 가입한 순서입니다. 탈퇴한 사람은 빠지고, 내전 수에는 아직 안 끝난 내전도 들어갑니다"
        />
        {isPending ? (
          <Notice>불러오는 중...</Notice>
        ) : !data ? (
          <Notice role="alert">{error?.message || '가입자 목록을 불러오지 못했습니다'}</Notice>
        ) : (
          <>
            <Table columns={userColumns(setGroupId)} data={users} minWidth={720} rowKey={(u) => u.id} />
            {(hasNextPage || error) && (
              <More>
                {error && <ErrorText role="alert">{error.message || '가입자 목록을 불러오지 못했습니다'}</ErrorText>}
                {hasNextPage && (
                  <Button onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
                    {isFetchingNextPage ? '불러오는 중...' : '더 보기'}
                  </Button>
                )}
              </More>
            )}
          </>
        )}
      </Card>
      <Modal open={groupId !== null} onClose={() => setGroupId(null)}>
        {groupId !== null && <GroupMembers groupId={groupId} />}
        <ModalActions>
          <Button onClick={() => setGroupId(null)}>닫기</Button>
        </ModalActions>
      </Modal>
    </PageLayout>
  );
}

function GroupMembers({ groupId }: { groupId: number }) {
  const { data: group, error } = useAdminGroup(groupId);
  if (!group) {
    return error ? (
      <ErrorText role="alert">{error.message || '그룹원을 불러오지 못했습니다'}</ErrorText>
    ) : (
      <GroupInfo>불러오는 중...</GroupInfo>
    );
  }

  return (
    <>
      <GroupTitle>{group.name}</GroupTitle>
      <GroupInfo>
        {formatDate(group.createdAt)} 생성 · 그룹원 {group.members.length}명 · 내전 {group.matchCount.toLocaleString()}판
      </GroupInfo>
      <MemberList>
        {group.members.map((m) => (
          <MemberRow key={m.id}>
            <UserLink to={`/users/${m.id}`}>
              <Avatar name={m.nickname} imageUrl={resolveAssetUrl(m.profileImageUrl)} size={24} />
              <UserName>{m.nickname}</UserName>
              {m.role === 'OWNER' && <Badge>그룹장</Badge>}
            </UserLink>
            {m.gameAccountCount === 0 && <None>롤 계정 없음</None>}
            <Value title="그룹에 들어온 날">{formatDate(m.joinedAt)}</Value>
          </MemberRow>
        ))}
      </MemberList>
    </>
  );
}
