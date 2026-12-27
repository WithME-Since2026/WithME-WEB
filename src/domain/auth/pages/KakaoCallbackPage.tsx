import { useEffect, useRef, useState } from 'react';

import { useNavigate, useSearchParams } from 'react-router-dom';

import { ErrorView } from '@/common/components/ErrorView';
import { LoadingView } from '@/common/components/LoadingView';
import { AuthTokenStorageError } from '@/common/storage/authTokenStorage';

import { useKakaoLoginMutation } from '@/domain/auth/hooks/useKakaoLoginMutation';
import { useRestoreAccountMutation } from '@/domain/auth/hooks/useRestoreAccountMutation';
import { getKakaoLoginFailure } from '@/domain/auth/utils/kakaoLoginError';
import { clearLoginReturnPath, peekLoginReturnPath } from '@/domain/auth/utils/loginReturnPath';
import { clearLoginState, peekLoginState } from '@/domain/auth/utils/loginState';

const STATE_MISMATCH_MESSAGE =
  '로그인 요청을 확인할 수 없어요. 로그인을 처음부터 다시 시도해주세요.';
const DELETED_USER_MESSAGE =
  '탈퇴한 계정이에요. 계정을 복구하면 이어서 참석 응답을 남길 수 있어요.';
const EMAIL_ALREADY_REGISTERED_MESSAGE =
  '같은 이메일로 가입한 계정이 이미 있어요. 앱에서 아이디로 로그인한 뒤 마이페이지에서 카카오 계정을 연동해주세요.';
const RESTORE_FAILED_MESSAGE = '계정을 복구하지 못했어요. 다시 로그인한 뒤 복구해주세요.';

function getRestoreErrorMessage(error: Error) {
  if (error instanceof AuthTokenStorageError) {
    return error.message;
  }

  // 복구 토큰은 10분간 한 번만 쓸 수 있어, 실패하면 다시 로그인해 새 토큰을 받아야 함
  return RESTORE_FAILED_MESSAGE;
}

// 카카오 로그인 후 돌아오는 화면. 인가 코드를 서버에 보내 토큰을 받고, 로그인을 시작한 화면으로 되돌려 보냄
export function KakaoCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { mutate: login, error: loginError } = useKakaoLoginMutation();
  const {
    mutate: restore,
    isPending: isRestorePending,
    error: restoreError,
  } = useRestoreAccountMutation();
  // state는 한 번 쓰면 서버에서 삭제되므로, 개발 모드(StrictMode)의 effect 중복 실행에도 한 번만 요청
  const hasRequestedRef = useRef(false);

  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const returnPath = peekLoginReturnPath() ?? '/';
  // 저장된 state는 effect에서 지우므로, 화면에 처음 들어왔을 때의 비교 결과를 고정해 둠
  const [isStateVerified] = useState(() => state !== null && peekLoginState() === state);

  const goToReturnPath = () => {
    clearLoginReturnPath();
    navigate(returnPath, { replace: true });
  };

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

  if (code && !isStateVerified) {
    return (
      <ErrorView
        message={STATE_MISMATCH_MESSAGE}
        actionLabel="다시 로그인하기"
        onAction={goToReturnPath}
      />
    );
  }

  if (isRestorePending) {
    return <LoadingView />;
  }

  if (restoreError) {
    return (
      <ErrorView
        message={getRestoreErrorMessage(restoreError)}
        actionLabel="다시 로그인하기"
        onAction={goToReturnPath}
      />
    );
  }

  if (!loginError) {
    return <LoadingView />;
  }

  const failure = getKakaoLoginFailure(loginError);

  if (failure.type === 'deletedUser') {
    return (
      <ErrorView
        message={DELETED_USER_MESSAGE}
        actionLabel="계정 복구하기"
        onAction={() =>
          restore({ restoreToken: failure.restoreToken }, { onSuccess: goToReturnPath })
        }
      />
    );
  }

  // 다시 로그인해도 같은 결과라, 로그인 재시도 대신 초대 화면으로 돌아가는 버튼만 제공
  if (failure.type === 'emailAlreadyRegistered') {
    return (
      <ErrorView
        message={EMAIL_ALREADY_REGISTERED_MESSAGE}
        actionLabel="돌아가기"
        onAction={goToReturnPath}
      />
    );
  }

  return (
    <ErrorView message={failure.message} actionLabel="다시 로그인하기" onAction={goToReturnPath} />
  );
}
