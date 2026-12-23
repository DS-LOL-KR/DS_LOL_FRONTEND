import { Body, LegalDocument, List, SectionTitle } from '../components/LegalDocument/LegalDocument';

export function TermsPage() {
  return (
    <LegalDocument title="이용약관" effectiveDate="2026년 12월 23일">
      <Body>이 약관은 DS_LOL(이하 "서비스")을 이용할 때 이용자와 운영자가 지켜야 할 내용을 정합니다.</Body>

      <SectionTitle>1. 서비스 내용</SectionTitle>
      <Body>
        서비스는 리그 오브 레전드 내전을 위한 그룹 관리, 전적 기반 MMR과 티어 계산, 팀 자동 구성, 내전 기록, 디스코드
        연동 기능을 무료로 제공합니다.
      </Body>

      <SectionTitle>2. 가입과 계정</SectionTitle>
      <List>
        <li>구글 계정으로 로그인하면 이 약관과 개인정보처리방침에 동의하고 가입한 것으로 봅니다.</li>
        <li>게임 계정과 디스코드 계정은 본인의 것만 연동할 수 있습니다.</li>
      </List>

      <SectionTitle>3. 하지 말아야 할 행동</SectionTitle>
      <List>
        <li>다른 사람의 계정을 연동하거나 다른 사람인 것처럼 행동하는 행위</li>
        <li>내전 결과나 평가를 거짓으로 입력하는 행위</li>
        <li>닉네임, 자기소개, 프로필 사진, 평가 코멘트로 다른 사람을 모욕하거나 불쾌하게 하는 행위</li>
        <li>자동화된 요청 등으로 서비스 운영을 방해하거나 권한 없는 정보에 접근하려는 행위</li>
      </List>
      <Body>이를 어기면 운영자가 해당 내용을 삭제하거나 이용을 제한할 수 있습니다.</Body>

      <SectionTitle>4. MMR, 티어, 팀 구성 결과</SectionTitle>
      <Body>
        서비스가 계산하는 MMR, 티어, 예상 승률은 내전을 재미있게 하기 위한 참고 자료이며 라이엇 게임즈의 공식 등급이
        아닙니다. 계산 방식은 더 나은 결과를 위해 바뀔 수 있습니다.
      </Body>

      <SectionTitle>5. 서비스 변경과 중단</SectionTitle>
      <Body>
        점검, 장애, 라이엇·디스코드·구글 등 외부 서비스의 사정으로 기능이 바뀌거나 중단될 수 있습니다. 서비스는 무료로
        제공되며, 운영자의 고의나 중대한 과실이 없는 한 이로 인한 손해를 책임지지 않습니다.
      </Body>

      <SectionTitle>6. 탈퇴</SectionTitle>
      <Body>
        이용자는 언제든지 프로필 설정 화면에서 탈퇴할 수 있습니다. 그룹장은 먼저 그룹장을 위임하거나 그룹을 삭제해야
        합니다. 삭제되는 정보와 남는 기록은 개인정보처리방침에서 확인할 수 있습니다.
      </Body>

      <SectionTitle>7. 약관 변경</SectionTitle>
      <Body>약관이 바뀌면 이 페이지에 바뀐 내용과 시행일을 표시합니다.</Body>

      <SectionTitle>8. 라이엇 게임즈와의 관계</SectionTitle>
      <Body>
        DS_LOL은 라이엇 게임즈가 만들거나 보증하는 서비스가 아닙니다. League of Legends와 Riot Games는 Riot Games,
        Inc.의 상표입니다.
      </Body>

      <SectionTitle>9. 문의처</SectionTitle>
      <Body>서비스 이용 문의: qlalfql123@gmail.com</Body>
    </LegalDocument>
  );
}
