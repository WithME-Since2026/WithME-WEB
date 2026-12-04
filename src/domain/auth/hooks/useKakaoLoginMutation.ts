import { useMutation } from '@tanstack/react-query';

import { setAuthTokens } from '@/common/storage/authTokenStorage';

import { loginWithKakao } from '@/domain/auth/api/authApi';
import type { KakaoLoginRequest } from '@/domain/auth/types';

// 토큰 저장까지 성공해야 로그인 성공으로 보도록 mutationFn 안에서 저장 (저장 실패 시 mutation 에러로 처리)
async function loginAndSaveTokens(request: KakaoLoginRequest) {
  const response = await loginWithKakao(request);
  setAuthTokens({ accessToken: response.accessToken, refreshToken: response.refreshToken });
  return response;
}

export function useKakaoLoginMutation() {
  return useMutation({
    mutationFn: loginAndSaveTokens,
  });
}
