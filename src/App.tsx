import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import { useMe } from './features/auth/hooks';
import { LoginPage } from './pages/LoginPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { TermsPage } from './pages/TermsPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { useHasLolAccount, useMyGameAccounts } from './features/game-accounts/hooks';
import { consumeReturnTo, saveReturnTo } from './utils/returnTo';
import { markRiotLinkPrompted, wasRiotLinkPrompted } from './utils/riotLinkPrompt';

// 로그인/개인정보/404는 첫 화면이라 바로 불러오고, 나머지 페이지는 들어갈 때 청크로 받아요.
const ProfileSetupPage = lazy(() => import('./pages/ProfileSetupPage').then((m) => ({ default: m.ProfileSetupPage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));
const GroupsPage = lazy(() => import('./pages/GroupsPage').then((m) => ({ default: m.GroupsPage })));
const GroupManagePage = lazy(() => import('./pages/GroupManagePage').then((m) => ({ default: m.GroupManagePage })));
const TierTablePage = lazy(() => import('./pages/TierTablePage').then((m) => ({ default: m.TierTablePage })));
const MatchCreatePage = lazy(() => import('./pages/MatchCreatePage').then((m) => ({ default: m.MatchCreatePage })));
const TeamFormationPage = lazy(() => import('./pages/TeamFormationPage').then((m) => ({ default: m.TeamFormationPage })));
const MatchResultPage = lazy(() => import('./pages/MatchResultPage').then((m) => ({ default: m.MatchResultPage })));
const MatchHistoryPage = lazy(() => import('./pages/MatchHistoryPage').then((m) => ({ default: m.MatchHistoryPage })));
const StatsPage = lazy(() => import('./pages/StatsPage').then((m) => ({ default: m.StatsPage })));
const UserProfilePage = lazy(() => import('./pages/UserProfilePage').then((m) => ({ default: m.UserProfilePage })));
const RiotLinkPage = lazy(() => import('./pages/RiotLinkPage').then((m) => ({ default: m.RiotLinkPage })));
const DiscordLinkPage = lazy(() => import('./pages/DiscordLinkPage').then((m) => ({ default: m.DiscordLinkPage })));

const spin = keyframes`
  to { transform: rotate(360deg); }
`;

const LoadingScreen = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
`;

const Spinner = styled.div`
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 3px solid ${({ theme }) => theme.color.border.base};
  border-top-color: ${({ theme }) => theme.color.text.primary};
  animation: ${spin} 0.7s linear infinite;
`;

// Every session check below goes through this instead of returning null —
// a blank tab during the GET /users/me round trip reads as "the page is
// broken", not "still loading".
function SessionCheck() {
  return (
    <LoadingScreen>
      <Spinner />
    </LoadingScreen>
  );
}

// GET /users/me doubles as the session check: 200 means the Google OAuth
// cookie is valid, anything else (401, network error, no backend) means logged out.
// "/" needs to render real homepage content (app name, purpose, privacy link) for
// signed-out visitors instead of bouncing straight to /login — Google's OAuth app
// verification requires the registered homepage URL to show that content directly,
// not redirect to a sign-in page first.
function RootGate() {
  const { data, isPending, isError } = useMe();
  if (isPending) return <SessionCheck />;
  // 저장해둔 원래 주소는 /groups 안쪽의 ReturnToRedirect가 꺼내요 — 렌더 중에 꺼내면
  // StrictMode 이중 렌더에서 값이 먼저 지워질 수 있어서 effect 한 곳에서만 읽음.
  if (!isError && data) return <Navigate to="/groups" replace />;
  return <LoginPage />;
}

// 로그인 직후 OAuth 콜백이 떨어진 첫 화면에서, 로그인 전에 적어둔 원래 주소가 있으면
// 그리로 보냄 (utils/returnTo.ts).
function ReturnToRedirect({ onDone }: { onDone: () => void }) {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  useEffect(() => {
    const target = consumeReturnTo();
    if (target && target !== pathname + search) navigate(target, { replace: true });
    onDone();
    // 세션이 확인된 직후 한 번만.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}

// 라이엇 계정을 안 연동한 사람을 /link-riot으로 한 번 보냄 — 연동하는 곳이 프로필 설정 안쪽이라
// 처음 온 사람이 모르고 지나쳤음(2026-12-29). 연동했거나 "나중에 하기"를 누른 사람은 기록이 남아
// 계정 목록을 기다리지 않고 바로 통과함.
// /discord/link는 링크가 10분이면 만료돼서, /onboarding은 거기서도 연동할 수 있어서 막지 않음.
const RIOT_LINK_EXEMPT = ['/link-riot', '/onboarding', '/discord/link'];

function RiotLinkGate({ userId }: { userId: number }) {
  const { pathname, search } = useLocation();
  const { isPending } = useMyGameAccounts();
  const hasLolAccount = useHasLolAccount();
  useEffect(() => {
    if (hasLolAccount) markRiotLinkPrompted(userId);
  }, [hasLolAccount, userId]);

  if (RIOT_LINK_EXEMPT.includes(pathname) || wasRiotLinkPrompted(userId)) return <Outlet />;
  if (isPending) return <SessionCheck />;
  if (hasLolAccount === false) return <Navigate to="/link-riot" state={{ from: pathname + search }} replace />;
  return <Outlet />;
}

// Every route besides "/", "/login", "/privacy", "/terms" and the 404 catch-all needs a
// live session — anonymous access falls through to the 401 the page's own
// queries get, which reads as "the server is broken" rather than "log in".
function RequireAuth() {
  const { data, isPending, isError } = useMe();
  const { pathname, search } = useLocation();
  const [returnChecked, setReturnChecked] = useState(false);
  // isLoading이 아니라 isPending — 새로고침 직후 저장된 캐시를 복원하는 동안에는 요청이 멈춰 있어
  // isLoading이 false라, 그대로 두면 세션 확인 전에 /login으로 튕겨요.
  if (isPending) return <SessionCheck />;
  if (isError || !data) {
    saveReturnTo(pathname + search);
    return <Navigate to="/login" replace />;
  }
  return (
    <>
      <ReturnToRedirect onDone={() => setReturnChecked(true)} />
      {/* 원래 주소로 돌아간 다음에 확인해야, 연동을 마치고 그 주소로 다시 보낼 수 있음 */}
      {returnChecked && <RiotLinkGate userId={data.id} />}
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<SessionCheck />}>
        <Routes>
          <Route path="/" element={<RootGate />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route element={<RequireAuth />}>
            <Route path="/onboarding" element={<ProfileSetupPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/groups" element={<GroupsPage />} />
            <Route path="/groups/:id/manage" element={<GroupManagePage />} />
            <Route path="/groups/:id/tiers" element={<TierTablePage />} />
            <Route path="/groups/:id/matches/new" element={<MatchCreatePage />} />
            <Route path="/groups/:id/matches" element={<MatchHistoryPage />} />
            <Route path="/matches/:id/teams" element={<TeamFormationPage />} />
            <Route path="/matches/:id" element={<MatchResultPage />} />
            <Route path="/stats" element={<StatsPage />} />
            <Route path="/users/:id" element={<UserProfilePage />} />
            <Route path="/link-riot" element={<RiotLinkPage />} />
            <Route path="/discord/link" element={<DiscordLinkPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
