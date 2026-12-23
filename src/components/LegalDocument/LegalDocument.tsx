import type { ReactNode } from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { CardBox } from '../Card/Card';
import { Button } from '../Button/Button';

// Standalone (no sidebar shell) — 개인정보 처리방침과 이용약관이 같이 쓰는 틀. 로그인 화면에서
// 링크되므로 세션 없이도 읽혀야 함.
const Screen = styled.main`
  min-height: 100vh;
  display: flex;
  justify-content: center;
  padding: var(--space-8) var(--space-6) var(--space-12);
  background: ${({ theme }) => theme.color.canvas};

  ${({ theme }) => theme.media.mobile} {
    padding: var(--space-4) var(--space-4) var(--space-12);
  }
`;

const Column = styled.div`
  width: 100%;
  max-width: 720px;
  min-width: 0;
`;

const BackLink = styled(Button)`
  margin-bottom: var(--space-3);
  margin-left: calc(-1 * var(--space-2));
`;

const Document = styled(CardBox)`
  padding: var(--space-8);

  ${({ theme }) => theme.media.mobile} {
    padding: var(--space-6) var(--card-padding);
  }
`;

const Title = styled.h1`
  font: ${({ theme }) => theme.type.display};
  letter-spacing: var(--type-display-tracking);
  color: ${({ theme }) => theme.color.text.primary};
`;

export const SectionTitle = styled.h2`
  margin-top: var(--space-8);
  font: ${({ theme }) => theme.type.heading};
  color: ${({ theme }) => theme.color.text.primary};
`;

export const Body = styled.p`
  margin-top: var(--space-2);
  font: ${({ theme }) => theme.type.body};
  line-height: 1.7;
  color: ${({ theme }) => theme.color.text.secondary};
`;

export const List = styled.ul`
  margin-top: var(--space-2);
  padding-left: var(--space-5);
  font: ${({ theme }) => theme.type.body};
  line-height: 1.7;
  color: ${({ theme }) => theme.color.text.secondary};
`;

export const SubHeading = styled.h3`
  margin-top: var(--space-4);
  font: ${({ theme }) => theme.type.labelStrong};
  color: ${({ theme }) => theme.color.text.primary};
`;

const EffectiveDate = styled.p`
  margin-top: var(--space-8);
  padding-top: var(--space-4);
  border-top: 1px solid ${({ theme }) => theme.color.border.base};
  font: ${({ theme }) => theme.type.caption};
  color: ${({ theme }) => theme.color.text.muted};
`;

export function LegalDocument({ title, effectiveDate, children }: { title: string; effectiveDate: string; children: ReactNode }) {
  return (
    <Screen>
      <Column>
        <BackLink as={Link} to="/" $variant="ghost">
          ← DS_LOL로 돌아가기
        </BackLink>
        <Document as="article">
          <Title>{title}</Title>
          {children}
          <EffectiveDate>시행일: {effectiveDate}</EffectiveDate>
        </Document>
      </Column>
    </Screen>
  );
}
