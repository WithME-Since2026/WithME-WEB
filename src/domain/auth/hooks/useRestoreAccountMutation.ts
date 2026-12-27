import { useMutation } from '@tanstack/react-query';

import { setAuthTokens } from '@/common/storage/authTokenStorage';

import { restoreAccount } from '@/domain/auth/api/authApi';
import type { RestoreAccountRequest } from '@/domain/auth/types';

// 로그인과 같이 토큰 저장까지 성공해야 복구 성공으로 처리
async function restoreAndSaveTokens(request: RestoreAccountRequest) {
  const tokens = await restoreAccount(request);
  setAuthTokens(tokens);
  return tokens;
}

export function useRestoreAccountMutation() {
  return useMutation({
    mutationFn: restoreAndSaveTokens,
  });
}
