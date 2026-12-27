import axios from 'axios';

import { getApiErrorMessage } from '@/common/api/apiError';
import { AuthTokenStorageError } from '@/common/storage/authTokenStorage';
import type { ApiResponse } from '@/common/types/api';

import type { DeletedUserErrorData } from '@/domain/auth/types';

// 카카오 로그인 실패를 화면에서 다르게 안내해야 하는 경우로 나눔
export type KakaoLoginFailure =
  // 탈퇴한 계정: restoreToken으로 웹에서 바로 복구할 수 있음
  | { type: 'deletedUser'; restoreToken: string }
  // 같은 이메일의 아이디 계정이 이미 있음: 웹에는 아이디 로그인이 없어 앱에서 연동해야 함
  | { type: 'emailAlreadyRegistered' }
  | { type: 'other'; message: string };

export function getKakaoLoginFailure(error: Error): KakaoLoginFailure {
  if (error instanceof AuthTokenStorageError) {
    return { type: 'other', message: error.message };
  }

  if (axios.isAxiosError<ApiResponse<DeletedUserErrorData | null>>(error)) {
    const status = error.response?.status;
    const restoreToken = error.response?.data?.data?.restoreToken;

    if (status === 403 && restoreToken) {
      return { type: 'deletedUser', restoreToken };
    }

    if (status === 409) {
      return { type: 'emailAlreadyRegistered' };
    }
  }

  return {
    type: 'other',
    message: getApiErrorMessage(error, '카카오 로그인에 실패했어요. 다시 시도해주세요.'),
  };
}
