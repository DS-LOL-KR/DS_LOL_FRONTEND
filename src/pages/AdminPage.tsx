import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { Avatar } from '../components/Avatar/Avatar';
import { Button } from '../components/Button/Button';
import { Card, SectionHeader } from '../components/Card/Card';
import { Icon } from '../components/Icon/Icon';
import { PageHeader as Header, PageTitle as Title } from '../components/layout/PageHeader';
import { PageLayout } from '../components/layout/PageLayout';
import { Table, type Column } from '../components/Table/Table';
import { useAdminUsers } from '../features/admin/hooks';
import type { AdminUser } from '../features/admin/types';
import { useMe } from '../features/auth/hooks';
import { resolveAssetUrl } from '../utils/assetUrl';
import { formatDateTime } from '../utils/formatDateTime';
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

const GroupLink = styled(Link)`
  max-width: 100%;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font: ${({ theme }) => theme.type.label};
  line-height: 24px;
  color: ${({ theme }) => theme.color.text.primary};

  &:hover {
    text-decoration: underline;
  }
`;

const columns: Column<AdminUser>[] = [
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
            <GroupLink key={g.id} to={`/groups/${g.id}/matches`} title={g.name}>
              {g.name}
            </GroupLink>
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
          hint="최근에 가입한 순서입니다. 그룹 이름을 누르면 그 그룹의 내전과 티어표를 볼 수 있습니다. 탈퇴한 사람은 빠지고, 내전 수에는 아직 안 끝난 내전도 들어갑니다"
        />
        {isPending ? (
          <Notice>불러오는 중...</Notice>
        ) : !data ? (
          <Notice role="alert">{error?.message || '가입자 목록을 불러오지 못했습니다'}</Notice>
        ) : (
          <>
            <Table columns={columns} data={users} minWidth={720} rowKey={(u) => u.id} />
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
    </PageLayout>
  );
}
