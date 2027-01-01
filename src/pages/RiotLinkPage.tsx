import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { Button } from '../components/Button/Button';
import { CardBox, IconBox } from '../components/Card/Card';
import { Icon } from '../components/Icon/Icon';
import { Input } from '../components/Input/Input';
import { Wordmark } from '../components/Wordmark/Wordmark';
import { useMe } from '../features/auth/hooks';
import { useGames, useHasLolAccount, useLinkAndSyncGameAccount } from '../features/game-accounts/hooks';
import { RIOT_ID_INPUT_MAX, parseRiotId } from '../utils/riotId';
import { markRiotLinkPrompted } from '../utils/riotLinkPrompt';

// 처음 로그인한 사람이 거치는 라이엇 계정 연동 화면. App.tsx의 RiotLinkGate가 한 번 보내고,
// "나중에 하기"를 누르면 다시 막지 않음. 끝나면 원래 가려던 화면(state.from)으로 돌아감.
// Standalone (no sidebar shell), same centered-card pattern as DiscordLinkPage.
const Screen = styled.main`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-6);
  min-height: 100vh;
  padding: var(--space-8) var(--space-4);
  background: ${({ theme }) => theme.color.canvas};
`;

const Panel = styled(CardBox)`
  width: 100%;
  max-width: 440px;
  padding: var(--space-8) var(--space-6);

  ${({ theme }) => theme.media.mobile} {
    padding: var(--space-6) var(--space-5);
  }
`;

const Title = styled.h1`
  margin-top: var(--space-4);
  font: ${({ theme }) => theme.type.heading};
  color: ${({ theme }) => theme.color.text.primary};
  text-wrap: balance;
`;

const Lead = styled.p`
  margin-top: var(--space-1);
  font: ${({ theme }) => theme.type.label};
  color: ${({ theme }) => theme.color.text.secondary};
  text-wrap: pretty;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  margin-top: var(--space-6);
`;

const Label = styled.label`
  font: ${({ theme }) => theme.type.labelStrong};
  color: ${({ theme }) => theme.color.text.primary};
`;

const Help = styled.p`
  font: ${({ theme }) => theme.type.caption};
  color: ${({ theme }) => theme.color.text.secondary};
  text-wrap: pretty;
`;

const ErrorText = styled(Help)`
  color: ${({ theme }) => theme.color.state.danger};
`;

const Actions = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  margin-top: var(--space-4);
`;

export function RiotLinkPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/groups';
  const { data: me } = useMe();
  const { data: games } = useGames();
  const hasLolAccount = useHasLolAccount();
  const linkGameAccount = useLinkAndSyncGameAccount();
  const [riotId, setRiotId] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);

  const lolGame = games?.find((g) => g.code === 'LOL');
  const error = inputError ?? (linkGameAccount.isError ? linkGameAccount.error.message || '계정 연동에 실패했습니다' : null);

  const leave = () => {
    if (me) markRiotLinkPrompted(me.id);
    navigate(from, { replace: true });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lolGame || linkGameAccount.isPending) return;
    const parsed = parseRiotId(riotId);
    if ('error' in parsed) {
      setInputError(parsed.error);
      return;
    }
    setInputError(null);
    linkGameAccount.mutate({ gameId: lolGame.id, gameCode: lolGame.code, ...parsed });
  };

  if (linkGameAccount.isSuccess) {
    const { account, synced, resuming } = linkGameAccount.data;
    return (
      <Screen>
        <Wordmark size={20} />
        <Panel aria-live="polite">
          <IconBox aria-hidden="true">
            <Icon name="check" />
          </IconBox>
          <Title>{account.gameNickname} 계정을 연동했습니다</Title>
          <Lead>
            {synced
              ? '티어와 전적을 불러왔습니다. 이제 팀을 짤 때 내 실력이 반영됩니다.'
              : resuming
                ? '지금 요청이 몰려 티어와 전적은 몇 분 안에 자동으로 불러옵니다. 기다리지 않고 시작하셔도 됩니다.'
                : '연동은 되었지만 전적을 아직 불러오지 못했습니다. 잠시 후 내 전적에서 "지금 갱신"을 눌러 주십시오.'}
          </Lead>
          <Actions>
            <Button type="button" $variant="primary" onClick={leave} autoFocus>
              시작하기
            </Button>
          </Actions>
        </Panel>
      </Screen>
    );
  }

  // 이미 연동한 사람이 주소로 직접 들어온 경우. 연동 중에는 목록이 먼저 갱신돼도 결과 화면을 기다림.
  if (hasLolAccount && !linkGameAccount.isPending) return <Navigate to={from} replace />;

  return (
    <Screen>
      <Wordmark size={20} />
      <Panel>
        <IconBox aria-hidden="true">
          <Icon name="link" />
        </IconBox>
        <Title>라이엇 계정을 연동해 주십시오</Title>
        <Lead>티어와 전적을 불러와 팀을 균형 있게 나누는 데 씁니다. 비밀번호는 필요 없습니다.</Lead>
        <Form onSubmit={handleSubmit}>
          <Label htmlFor="riot-id">라이엇 ID</Label>
          <Input
            id="riot-id"
            value={riotId}
            onChange={(e) => {
              setRiotId(e.target.value);
              setInputError(null);
              if (linkGameAccount.isError) linkGameAccount.reset();
            }}
            placeholder="Hide on bush#KR1"
            maxLength={RIOT_ID_INPUT_MAX}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            disabled={linkGameAccount.isPending}
            aria-describedby="riot-id-help"
            aria-invalid={error ? true : undefined}
            autoFocus
          />
          {error && <ErrorText role="alert">{error}</ErrorText>}
          <Help id="riot-id-help">
            이름 뒤의 #태그까지 입력해 주십시오. 롤 클라이언트에서 내 이름에 마우스를 올리면 #태그까지 보입니다.
          </Help>
          <Actions>
            <Button type="submit" $variant="primary" disabled={!lolGame || !riotId.trim() || linkGameAccount.isPending}>
              {linkGameAccount.isPending ? '연동하고 전적 가져오는 중...' : '연동하기'}
            </Button>
            <Button type="button" $variant="ghost" onClick={leave} disabled={linkGameAccount.isPending}>
              나중에 하기
            </Button>
          </Actions>
        </Form>
      </Panel>
    </Screen>
  );
}
