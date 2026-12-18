import { useSyncExternalStore } from 'react';

import { hasAccessToken, subscribeAuthTokens } from '@/common/storage/authTokenStorage';

// 토큰이 저장되거나 지워질 때마다 다시 그려지도록 로그인 여부를 구독
export function useHasAccessToken() {
  return useSyncExternalStore(subscribeAuthTokens, hasAccessToken);
}
