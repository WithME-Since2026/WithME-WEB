// 백엔드 attendanceStatus enum(ATTEND / PENDING / ABSENT / RERESPONSE) 중 웹에서 고를 수 있는 값
// (RERESPONSE는 일정 변경 후 재응답 요청 상태라 참여자가 직접 선택하지 않음)
export type InviteAttendanceStatus = 'ATTEND' | 'ABSENT' | 'PENDING';

export type InviteMeetingResponse = {
  inviteCode: string;
  roundLabel: string;
  title: string;
  coverImageUrl: string;
  memberCount: number;
  memberAvatarUrls: string[];
  inviterName: string;
  inviterAvatarUrl: string;
  dateText: string;
  timeText: string;
  locationText: string;
};

export type SubmitInviteResponseRequest = {
  inviteCode: string;
  attendanceStatus: InviteAttendanceStatus;
  // TODO: 서버 응답 제출 API에 이름 필드가 없어, 이름 입력칸을 유지할지(프로필 이름 저장 등) 팀 결정 후 정리
  name: string;
  // 서버 SubmitGroupResponseRequest의 absenceReason에 대응 (웹의 "내용 작성" 입력값)
  absenceReason?: string;
};

export type SubmitInviteResponseResponse = {
  attendanceStatus: InviteAttendanceStatus;
};
