import { useMutation } from '@tanstack/react-query';

import { getKakaoState } from '@/domain/auth/api/authApi';
import { saveLoginReturnPath } from '@/domain/auth/utils/loginReturnPath';
import { saveLoginState } from '@/domain/auth/utils/loginState';

// state 저장까지 성공해야 카카오로 이동하도록 mutationFn 안에서 저장 (저장 실패 시 버튼 아래 에러 안내)
async function startKakaoLogin() {
  const response = await getKakaoState('WEB');
  saveLoginState(response.state);
  return response;
}

// state를 발급받은 뒤 현재 화면 경로를 저장하고 카카오 로그인 페이지로 이동
export function useKakaoLoginStartMutation() {
  return useMutation({
    mutationFn: startKakaoLogin,
    onSuccess: ({ kakaoLoginUrl }) => {
      saveLoginReturnPath(window.location.pathname);
      window.location.assign(kakaoLoginUrl);
    },
  });
}
