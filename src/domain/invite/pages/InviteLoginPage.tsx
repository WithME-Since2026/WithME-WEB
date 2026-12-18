import { Navigate, useLocation, useParams } from 'react-router-dom';

import { getApiErrorMessage } from '@/common/api/apiError';
import { ErrorView } from '@/common/components/ErrorView';
import { LoadingView } from '@/common/components/LoadingView';
import { useHasAccessToken } from '@/common/hooks/useHasAccessToken';

import styles from './InvitePage.module.css';

import { useKakaoLoginStartMutation } from '@/domain/auth/hooks/useKakaoLoginStartMutation';
import { InviteLayout } from '@/domain/invite/components/InviteLayout';
import { InviteQuestion } from '@/domain/invite/components/InviteQuestion';
import { KakaoLoginSection } from '@/domain/invite/components/KakaoLoginSection';
import { MeetingInfoCard } from '@/domain/invite/components/MeetingInfoCard';
import { useInviteMeetingQuery } from '@/domain/invite/hooks/useInviteMeetingQuery';

export type InviteLoginLocationState = {
  isSessionExpired?: boolean;
};

const SESSION_EXPIRED_MESSAGE = '로그인이 만료됐어요. 다시 로그인해주세요.';

function getLoginSectionMessage(kakaoLoginError: Error | null, isSessionExpired: boolean) {
  if (kakaoLoginError) {
    return getApiErrorMessage(kakaoLoginError, '카카오 로그인을 시작하지 못했어요.');
  }

  if (isSessionExpired) {
    return SESSION_EXPIRED_MESSAGE;
  }

  return undefined;
}

export function InviteLoginPage() {
  const { inviteCode = '' } = useParams();
  const location = useLocation();
  const isLoggedIn = useHasAccessToken();
  const { data: meeting, isLoading, isError } = useInviteMeetingQuery(inviteCode);
  const {
    mutate: startKakaoLogin,
    isPending: isKakaoLoginPending,
    error: kakaoLoginError,
  } = useKakaoLoginStartMutation();

  const { isSessionExpired = false } = (location.state as InviteLoginLocationState | null) ?? {};

  // 이미 로그인한 참여자(카카오 로그인 후 돌아온 경우 포함)는 바로 응답 화면으로
  if (isLoggedIn) {
    return <Navigate to={`/invite/${inviteCode}/respond`} replace />;
  }

  if (isLoading) {
    return <LoadingView />;
  }

  if (isError || !meeting) {
    return <ErrorView message="모임 정보를 불러오지 못했습니다." />;
  }

  return (
    <InviteLayout meeting={meeting}>
      <InviteQuestion
        title={meeting.title}
        inviterName={meeting.inviterName}
        inviterAvatarUrl={meeting.inviterAvatarUrl}
      />
      <div className={styles.horizontalPadding}>
        <MeetingInfoCard
          dateText={meeting.dateText}
          timeText={meeting.timeText}
          locationText={meeting.locationText}
        />
      </div>
      <KakaoLoginSection
        onKakaoLogin={() => startKakaoLogin()}
        isPending={isKakaoLoginPending}
        errorMessage={getLoginSectionMessage(kakaoLoginError, isSessionExpired)}
      />
    </InviteLayout>
  );
}
