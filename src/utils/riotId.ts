import { RIOT_GAME_NAME_MAX, RIOT_TAG_LINE_MAX } from './inputLimits';

export const RIOT_ID_INPUT_MAX = RIOT_GAME_NAME_MAX + 1 + RIOT_TAG_LINE_MAX;

export type ParsedRiotId = { gameName: string; tagLine: string } | { error: string };

// "이름#태그" 입력을 나누고 길이까지 확인 — 연동 화면과 프로필 설정이 같이 씀.
export function parseRiotId(input: string): ParsedRiotId {
  const [rawGameName = '', rawTagLine = ''] = input.split('#');
  const gameName = rawGameName.trim();
  const tagLine = rawTagLine.trim();
  if (!gameName || !tagLine) return { error: '"이름#태그" 형식으로 입력해 주십시오 (예: Hide on bush#KR1)' };
  if (gameName.length > RIOT_GAME_NAME_MAX) return { error: `라이엇 이름은 ${RIOT_GAME_NAME_MAX}자까지입니다` };
  if (tagLine.length > RIOT_TAG_LINE_MAX) return { error: `태그는 ${RIOT_TAG_LINE_MAX}자까지입니다` };
  return { gameName, tagLine };
}
