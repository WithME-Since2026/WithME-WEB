// 백엔드는 platform 값에 따라 카카오 redirect_uri를 고름 (WEB이면 웹 콜백 주소)
export type KakaoLoginPlatform = 'WEB';

export type KakaoStateResponse = {
  state: string;
  kakaoLoginUrl: string;
};

export type KakaoLoginRequest = {
  code: string;
  state: string;
};

export type KakaoLoginResponse = {
  userId: number;
  nickname: string;
  accessToken: string;
  refreshToken: string;
  newUser: boolean;
};

// 탈퇴한 계정으로 로그인하면 403 응답의 data에 담겨 오는 값 (10분간 한 번만 사용 가능)
export type DeletedUserErrorData = {
  restoreToken?: string;
};

export type RestoreAccountRequest = {
  restoreToken: string;
};

export type RestoreAccountResponse = {
  accessToken: string;
  refreshToken: string;
};
