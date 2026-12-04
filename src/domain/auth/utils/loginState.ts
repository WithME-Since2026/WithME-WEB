// 서버가 발급한 state를 로그인을 시작한 탭에 저장해 두고, 콜백에서 같은 값인지 확인해
// 다른 사람이 시작한 로그인(콜백 링크 공유 등)이 이 탭에 연결되지 않도록 막음
const LOGIN_STATE_KEY = 'withme.kakaoLoginState';

// 저장하지 못하면 콜백에서 확인할 수 없어 로그인이 실패하므로, 카카오로 이동하기 전에 에러로 알림
export function saveLoginState(state: string) {
  sessionStorage.setItem(LOGIN_STATE_KEY, state);
}

export function peekLoginState(): string | null {
  try {
    return sessionStorage.getItem(LOGIN_STATE_KEY);
  } catch {
    return null;
  }
}

export function clearLoginState() {
  try {
    sessionStorage.removeItem(LOGIN_STATE_KEY);
  } catch {
    // 남은 값은 다음 로그인 시작 때 덮어써짐
  }
}
