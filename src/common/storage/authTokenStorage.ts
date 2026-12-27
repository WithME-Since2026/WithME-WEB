// 웹 참여자는 응답 한 번으로 끝나는 경우가 많아 탭을 닫으면 사라지는 sessionStorage에 보관
// (저장소 접근이 막힌 환경에서도 앱이 멈추지 않도록 모든 접근을 try/catch로 감쌈)
const ACCESS_TOKEN_KEY = 'withme.accessToken';
const REFRESH_TOKEN_KEY = 'withme.refreshToken';

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

// sessionStorage 변경은 React가 알 수 없으므로, 토큰을 저장·삭제할 때 구독 중인 화면에 직접 알림
// (인터셉터에서 재발급 실패로 토큰을 지우면 로그인이 필요한 화면이 바로 다시 그려짐)
const listeners = new Set<() => void>();

function notifyAuthTokensChange() {
  listeners.forEach((listener) => listener());
}

export function subscribeAuthTokens(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getAccessToken(): string | null {
  try {
    return sessionStorage.getItem(ACCESS_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function getRefreshToken(): string | null {
  try {
    return sessionStorage.getItem(REFRESH_TOKEN_KEY);
  } catch {
    return null;
  }
}

// 브라우저 저장소가 막혀 있거나 가득 차서 토큰을 저장하지 못한 경우
export class AuthTokenStorageError extends Error {
  constructor() {
    super(
      '로그인 정보를 저장하지 못했어요. 브라우저의 저장소(쿠키 및 사이트 데이터) 설정을 확인해주세요.',
    );
    this.name = 'AuthTokenStorageError';
  }
}

// 두 토큰은 함께 저장돼야 쓸 수 있으므로, 하나라도 실패하면 둘 다 지우고 에러를 던짐
export function setAuthTokens({ accessToken, refreshToken }: AuthTokens) {
  try {
    sessionStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    sessionStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  } catch {
    clearAuthTokens();
    throw new AuthTokenStorageError();
  }
  notifyAuthTokensChange();
}

export function clearAuthTokens() {
  try {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    sessionStorage.removeItem(REFRESH_TOKEN_KEY);
  } catch {
    // 지울 수 없는 환경이면 남은 토큰은 탭을 닫을 때 함께 사라짐
  }
  notifyAuthTokensChange();
}

export function hasAccessToken() {
  return Boolean(getAccessToken());
}
