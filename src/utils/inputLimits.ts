// 백엔드 입력 제한값 (DS-LOL-KR/DS_LOL_BACKEND#13). 넘기면 서버가 영어 "Validation failed"로
// 400을 주므로 프론트에서 먼저 막는다. 값을 바꿀 땐 백엔드와 같이 바꿀 것.
export const GROUP_NAME_MAX = 50;
export const NICKNAME_MAX = 50;
export const BIO_MAX = 2000;
export const RIOT_GAME_NAME_MAX = 16;
export const RIOT_TAG_LINE_MAX = 5;
// 공백·하이픈을 뺀 뒤 정확히 이 길이 (예: A1B2C3D4)
export const INVITE_CODE_LENGTH = 8;
// generate-teams 참가자 / teams 수동 조정 인원
export const MATCH_PARTICIPANTS_MIN = 2;
export const MATCH_PARTICIPANTS_MAX = 10;
export const COMMENT_MAX = 500;
