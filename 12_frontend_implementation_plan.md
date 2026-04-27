# 12. Frontend Implementation Plan

## 1. 목적
본 문서는 Next.js 기반 프론트엔드 및 풀스택 구현을 위한 화면 구조, 컴포넌트 구조, 상태관리 방향, 폼 전략을 정의한다.

## 2. 기술스택
- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- React Hook Form
- Zod
- Firebase Web SDK
- 필요 시 TanStack Query 또는 서버 액션 기반 데이터 패칭

---

## 3. 라우트 구조(예시)

```text
/app
  /(public)
    /login
    /signup
    /reset-password
  /(protected)
    /dashboard
    /alerts
    /mypage
    /performances
    /performances/new
    /performances/[id]
    /performances/[id]/edit
    /performances/[id]/star
    /reports
    /reports/new
    /reports/[id]
    /reports/[id]/share
  /(assistant)
    /assistant/reviews
    /assistant/reviews/[id]
    /assistant/students
    /assistant/students/[id]
    /assistant/base/courses
    /assistant/base/companies
    /assistant/base/codes
    /assistant/logs
  /(professor)
    /professor/students
    /professor/students/[id]
    /professor/reports
    /professor/analytics
  /(shared)
    /r/[token]
```

---

## 4. 레이아웃 구조
- PublicLayout: 로그인/회원가입
- ProtectedLayout: 공통 인증 영역
- StudentLayout
- AssistantLayout
- ProfessorLayout
- SharedReportLayout

---

## 5. 페이지 우선순위

### 5.1 1차 구현(MVP)
- 로그인
- 역할 분기 대시보드
- 성과 목록
- 성과 등록(핵심 유형)
- 성과 상세
- STAR 작성
- 조교 검토 목록/상세
- 기준정보 관리(교과목/기업)
- 리포트 생성/상세
- 공유설정
- 교수 학생 조회

### 5.2 2차 구현
- 통계/분석
- 고급 필터
- 워터마크 옵션
- 1회성 링크
- 마스킹 정책 사용자 재정의
- 고급 HR 피드백 UI

---

## 6. 컴포넌트 구조

### 6.1 공통 UI
- AppSidebar
- PageHeader
- StatusBadge
- FilterBar
- SearchInput
- EmptyState
- SectionCard
- ConfirmDialog
- FileUploader
- DateRangePicker
- AccessDeniedView

### 6.2 성과 관련
- PerformanceTypeCard
- PerformanceListTable
- PerformanceFormLayout
- PerformanceMetaFields
- PerformanceDetailFieldsPaper
- PerformanceDetailFieldsIP
- PerformanceDetailFieldsReport
- PerformanceDetailFieldsConference
- PerformanceDetailFieldsAward
- PerformanceDetailFieldsIndustryProject
- PerformanceAttachmentsSection
- PerformanceTimeline
- ReviewActionPanel

### 6.3 STAR 관련
- StarForm
- StarFieldSection
- CompetencyTagSelector

### 6.4 리포트 관련
- ReportTypeSelector
- ReportItemsSelector
- ReportOptionPanel
- ShareConfigForm
- MaskingPolicySelect
- ReportPreviewFrame
- ShareLinkCard
- AccessLogTable
- HrFeedbackPanel

---

## 7. 폼 구성 전략
- React Hook Form + Zod를 기본으로 사용한다.
- 성과 등록은 공통 메타폼 + 유형별 상세폼 구조로 분리한다.
- draft 저장과 submitted 저장 로직을 분리한다.
- validation schema는 성과 유형별로 나눈다.
- 첨부 업로드는 비동기 업로드 후 attachment_id 배열로 연결한다.

---

## 8. 상태관리 전략
- 인증 사용자 상태: Firebase Auth 기반
- 화면 로컬 상태: React state / form state
- 서버 데이터: 서버 액션 또는 클라이언트 fetch
- 필터 상태: URL search params 활용 권장
- 성과 등록 임시 상태: form state + draft 저장

---

## 9. UX 원칙
- 학생 화면은 단순하고 안내가 명확해야 한다.
- 조교 화면은 테이블/필터/처리 효율이 중요하다.
- 교수 화면은 요약 정보와 리포트 접근성이 중요하다.
- 입력 폼은 가능한 단계형 또는 섹션형으로 구성한다.
- 저장/제출/검토 상태를 시각적으로 구분한다.

---

## 10. 반응형 원칙
- 모바일에서도 학생 성과 등록과 리포트 확인이 가능해야 한다.
- 조교 검토 화면은 태블릿 이상 최적화를 우선한다.
- 대시보드 카드와 리스트는 모바일에서 1열 구성으로 축소 가능해야 한다.

---

## 11. 에러/예외 처리 원칙
- 권한 없음: 별도 상태 화면 표시
- 만료된 링크: 전용 에러 화면 표시
- 업로드 실패: 재시도 가능 UI 제공
- 저장 실패: 토스트 + 폼 유지
- 네트워크 오류: 재시도 버튼 제공

---

## 12. 디자인 원칙
- 심플하고 가벼운 UI
- 교육/관리 서비스에 적합한 안정감
- 상태 강조 색상 일관화
- 지나치게 복잡한 카드/애니메이션 지양
- 게이미피케이션은 학생 대시보드 중심으로 최소 적용

---

## 13. 프론트 구현 순서
1. 앱 레이아웃 / 인증 분기
2. 공통 UI 컴포넌트
3. 학생 대시보드
4. 성과 목록 / 상세
5. 성과 등록 폼
6. STAR 입력
7. 조교 검토 목록 / 상세
8. 기준정보 관리
9. 리포트 생성 / 상세
10. 공유설정 / 접근 로그
11. 교수 화면
12. 고도화 UI
