import { useEffect, useRef, useState } from 'react';

import { useNavigate, useSearchParams } from 'react-router-dom';

import { getApiErrorMessage } from '@/common/api/apiError';
import { ErrorView } from '@/common/components/ErrorView';
import { LoadingView } from '@/common/components/LoadingView';
import { AuthTokenStorageError } from '@/common/storage/authTokenStorage';

import { useKakaoLoginMutation } from '@/domain/auth/hooks/useKakaoLoginMutation';
import { clearLoginReturnPath, peekLoginReturnPath } from '@/domain/auth/utils/loginReturnPath';
import { clearLoginState, peekLoginState } from '@/domain/auth/utils/loginState';

const STATE_MISMATCH_MESSAGE =
  '로그인 요청을 확인할 수 없어요. 로그인을 처음부터 다시 시도해주세요.';

function getLoginErrorMessage(error: Error) {
  if (error instanceof AuthTokenStorageError) {
    return error.message;
  }

  return getApiErrorMessage(error, '카카오 로그인에 실패했어요. 다시 시도해주세요.');
}

// 카카오 로그인 후 돌아오는 화면. 인가 코드를 서버에 보내 토큰을 받고, 로그인을 시작한 화면으로 되돌려 보냄
export function KakaoCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { mutate: login, error } = useKakaoLoginMutation();
  // state는 한 번 쓰면 서버에서 삭제되므로, 개발 모드(StrictMode)의 effect 중복 실행에도 한 번만 요청
  const hasRequestedRef = useRef(false);

  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const returnPath = peekLoginReturnPath() ?? '/';
  // 저장된 state는 effect에서 지우므로, 화면에 처음 들어왔을 때의 비교 결과를 고정해 둠
  const [isStateVerified] = useState(() => state !== null && peekLoginState() === state);

  useEffect(() => {
    if (hasRequestedRef.current) {
      return;
    }
    hasRequestedRef.current = true;
    clearLoginState();

    // 사용자가 카카오 동의 화면에서 취소하면 code 없이 돌아옴 → 원래 화면으로 복귀
    if (!code || !state) {
      clearLoginReturnPath();
      navigate(returnPath, { replace: true });
      return;
    }

    // 이 탭에서 시작한 로그인이 아니면 로그인 API를 호출하지 않음
    if (!isStateVerified) {
      return;
    }

    login(
      { code, state },
      {
        onSuccess: () => {
          clearLoginReturnPath();
          navigate(returnPath, { replace: true });
        },
      },
    );
  }, [code, state, isStateVerified, login, navigate, returnPath]);

  const handleRetry = () => {
    clearLoginReturnPath();
    navigate(returnPath, { replace: true });
  };

  if (code && !isStateVerified) {
    return (
      <ErrorView
        message={STATE_MISMATCH_MESSAGE}
        actionLabel="다시 로그인하기"
        onAction={handleRetry}
      />
    );
  }

  if (error) {
    return (
      <ErrorView
        message={getLoginErrorMessage(error)}
        actionLabel="다시 로그인하기"
        onAction={handleRetry}
      />
    );
  }

  return <LoadingView />;
}
