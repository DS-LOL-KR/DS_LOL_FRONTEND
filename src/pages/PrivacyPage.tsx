import { Body, LegalDocument, List, SectionTitle, SubHeading } from '../components/LegalDocument/LegalDocument';

export function PrivacyPage() {
  return (
    <LegalDocument title="개인정보처리방침" effectiveDate="2026년 12월 23일">
      <Body>
        DS_LOL(이하 "서비스")은 이용자의 개인정보를 아래와 같이 수집·이용·보관합니다.
      </Body>

      <SectionTitle>1. 수집하는 개인정보 항목</SectionTitle>
      <SubHeading>구글 로그인 시 (필수)</SubHeading>
      <List>
        <li>이메일 주소</li>
        <li>이름, 프로필 사진 (구글 계정 기본 정보)</li>
      </List>
      <SubHeading>서비스 이용 중 직접 입력 (선택)</SubHeading>
      <List>
        <li>닉네임, 자기소개</li>
        <li>업로드한 프로필 이미지</li>
      </List>
      <SubHeading>라이엇 게임 계정 연동 시 (선택)</SubHeading>
      <List>
        <li>라이엇 ID(소환사명#태그), puuid</li>
        <li>게임 티어, 소환사 레벨, 프로필 아이콘</li>
        <li>챔피언 숙련도, 매치 기록(챔피언, 포지션, KDA, 승패, 매치 시각 등)</li>
        <li>라인별 전적 및 내부 MMR</li>
      </List>
      <SubHeading>디스코드 연동 시 (선택)</SubHeading>
      <List>
        <li>디스코드 사용자 ID</li>
        <li>그룹에 연결한 디스코드 서버 ID, 내전 메시지의 채널·메시지 ID</li>
        <li>디스코드 알림 채널 ID (그룹장이 지정한 채널 또는 봇을 처음 쓴 채널)</li>
      </List>
      <SubHeading>서비스 이용 과정에서 생성되는 정보</SubHeading>
      <List>
        <li>그룹 가입/탈퇴 이력, 내전 참여 기록 및 결과</li>
        <li>내전 종료 후 팀원 간 상호 평가(점수, 코멘트)</li>
      </List>
      <SubHeading>자동 수집 정보</SubHeading>
      <List>
        <li>로그인 상태 유지를 위한 인증 쿠키</li>
      </List>

      <SectionTitle>2. 개인정보 수집·이용 목적</SectionTitle>
      <List>
        <li>회원 식별 및 로그인</li>
        <li>그룹 내 팀 자동 구성 및 내부 티어 산정</li>
        <li>개인 전적·숙련도 통계 제공</li>
        <li>매너 점수 등 그룹 내 신뢰도 지표 산출</li>
        <li>디스코드에서 내전 모집·팀 구성·결과 입력을 한 사람 확인, 내전 알림 전송</li>
      </List>

      <SectionTitle>3. 개인정보의 보유 및 이용 기간</SectionTitle>
      <Body>회원 탈퇴 시 또는 게임 계정 연동 해제 시 지체 없이 파기합니다.</Body>
      <Body>
        회원 탈퇴 시 이메일, 닉네임, 프로필 사진, 자기소개, 디스코드 사용자 ID, 게임 계정과 전적, 그룹 가입 정보, 받은
        평가, 작성한 평가 코멘트를 삭제합니다. 함께한 이용자의 기록을 유지하기 위해 끝난 내전의 팀·라인·MMR 변동과 다른
        이용자에게 준 평가 점수는 "탈퇴한 사용자"로 남습니다.
      </Body>
      <Body>
        이미 디스코드 채널에 전송된 메시지는 서비스가 삭제하지 않습니다. 장애 복구용 백업에 포함된 정보는 백업 보관
        기간(30일)이 지나면 삭제됩니다.
      </Body>
      <Body>
        게임 계정 연동을 해제하면 해당 계정으로 동기화된 전적·숙련도·라인 기록도 함께
        삭제됩니다.
      </Body>

      <SectionTitle>4. 개인정보 제3자 제공</SectionTitle>
      <Body>
        서비스는 아래 5항의 외부 서비스 연동에 필요한 경우 외에는 이용자의 개인정보를 외부에 제공하지 않습니다. 다만
        닉네임, 프로필 사진, 게임 티어, 전적, 매너 점수 등 일부 정보는 같은 그룹에 속한 다른 이용자에게 노출될 수
        있습니다.
      </Body>

      <SectionTitle>5. 외부 서비스 연동</SectionTitle>
      <List>
        <li>Google: 로그인 인증 목적</li>
        <li>Riot Games API: 이용자가 직접 연동한 게임 계정의 전적·티어 조회 목적</li>
        <li>
          Discord: 그룹장이 디스코드를 연동한 그룹에 한해, 내전 참가자의 닉네임, 팀, 라인, 티어, MMR, 전적과 내전 결과를 해당
          디스코드 서버의 메시지로 표시하는 목적
        </li>
      </List>

      <SectionTitle>6. 이용자의 권리</SectionTitle>
      <Body>이용자는 언제든지 다음을 직접 수행할 수 있습니다.</Body>
      <List>
        <li>프로필(닉네임, 자기소개, 프로필 사진) 수정</li>
        <li>연동한 게임 계정과 디스코드 계정 해제</li>
        <li>회원 탈퇴 (프로필 설정 화면 아래쪽의 "회원 탈퇴")</li>
      </List>

      <SectionTitle>7. 문의처</SectionTitle>
      <Body>개인정보 관련 문의: qlalfql123@gmail.com</Body>
    </LegalDocument>
  );
}
