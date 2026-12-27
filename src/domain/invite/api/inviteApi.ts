import type {
  InviteMeetingResponse,
  SubmitInviteResponseRequest,
  SubmitInviteResponseResponse,
} from '@/domain/invite/types';

import mockAvatar1 from '@/assets/images/mock-avatar-1.jpg';
import mockAvatar2 from '@/assets/images/mock-avatar-2.jpg';
import mockAvatar3 from '@/assets/images/mock-avatar-3.jpg';
import mockAvatar4 from '@/assets/images/mock-avatar-4.jpg';
import mockMeetingCover from '@/assets/images/mock-meeting-cover.jpg';

// TODO: 초대 코드로 모임 정보를 조회하는 백엔드 API 확정 후 apiClient.get으로 교체
export async function getInviteMeeting(inviteCode: string): Promise<InviteMeetingResponse> {
  return {
    inviteCode,
    roundLabel: '3회차',
    title: '화요 독서모임',
    coverImageUrl: mockMeetingCover,
    memberCount: 12,
    memberAvatarUrls: [mockAvatar1, mockAvatar2, mockAvatar3, mockAvatar4],
    inviterName: '서연',
    inviterAvatarUrl: mockAvatar1,
    dateText: '2026년 11월 17일 (화)',
    timeText: '오후 7:30 – 9:30',
    locationText: '서울 마포구 연남로 1, 2층',
  };
}

// TODO: 초대 코드 기반 응답 제출 API가 서버에 추가되면 apiClient.patch로 교체
// (현재 서버 API는 roundId 기준이고 모임 멤버만 제출 가능해 링크로 들어온 참여자는 사용할 수 없음)
export async function submitInviteResponse(
  request: SubmitInviteResponseRequest,
): Promise<SubmitInviteResponseResponse> {
  return { attendanceStatus: request.attendanceStatus };
}
