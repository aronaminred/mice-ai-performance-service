# 04. Screen Specifications

## 공통 상태값
- draft
- submitted
- revision_requested
- approved
- rejected
- archived

---

## 1. AUTH-COM-001 로그인

### 목적
사용자 인증 및 역할 기반 진입

### 주요 기능
- 이메일/비밀번호 로그인
- 비밀번호 재설정 이동
- 역할별 대시보드 분기

### 입력 항목
- email
- password

### 버튼
- 로그인
- 비밀번호 재설정
- 회원가입

### 권한
- 비로그인 사용자

### 예외 처리
- 인증 실패 메시지
- 비활성 계정 차단

---

## 2. DASH-STU-001 학생 대시보드

### 목적
학생 본인의 성과 현황, 알림, 빠른 작업 진입 제공

### 주요 기능
- 총 성과 수 표시
- 상태별 현황 표시
- 최근 성과 표시
- 추천 입력 항목 표시
- 빠른 실행 버튼

### 입력 항목
없음

### 버튼
- 성과 등록
- 성과 목록
- 리포트 생성
- STAR 작성

### 권한
- student only

---

## 3. PERF-STU-001 성과 목록

### 목적
학생이 본인 성과를 조회/관리

### 주요 기능
- 검색
- 유형 필터
- 상태 필터
- 기간 필터
- 상세 이동

### 입력 항목
- searchKeyword
- performanceType
- status
- semester

### 버튼
- 검색
- 초기화
- 성과 등록
- 상세 보기

### 권한
- student own only

---

## 4. PERF-STU-002 성과 등록-유형 선택

### 목적
신규 성과 작성 시작

### 주요 기능
- 성과유형 카드 선택
- 유형별 입력 화면 이동

### 입력 항목
- performanceType

### 권한
- student only

---

## 5. PERF-STU-003 ~ PERF-STU-009 성과 등록 공통 사양

### 목적
성과 유형별 데이터 입력

### 공통 입력 항목
- title
- summary
- semester
- occurredAt or startDate/endDate
- relatedCourseIds
- relatedCompanyIds
- attachmentIds
- visibility

### 공통 버튼
- 임시저장
- 제출하기
- 취소

### 공통 검증
- 필수값 누락 시 제출 차단
- 날짜 형식 검증
- 상태가 approved이면 학생 수정 불가

### 권한
- student own only

---

## 6. PERF-STU-010 성과 상세

### 목적
성과 상세 조회 및 상태 확인

### 주요 기능
- 입력값 표시
- 첨부 조회
- 검토 이력 조회
- 상태 확인
- 수정 이동(조건부)

### 버튼
- 수정
- STAR 작성
- 목록으로

### 권한
- student own
- assistant
- professor(권한 범위)

---

## 7. STAR-STU-001 STAR 작성

### 목적
선택 성과 기반 구조화 경력기술 작성

### 입력 항목
- situation
- task
- action
- result
- competencyTags
- includeInReportDefault

### 버튼
- 저장
- 취소

### 검증
- performanceId 필수
- 각 항목 최소 길이 정책 적용 가능
- 완전 비어 있는 상태 저장 금지

### 권한
- student own only
- assistant/professor read only 가능(정책에 따라)

---

## 8. REVIEW-AST-001 제출대기 목록

### 목적
조교가 제출된 성과를 검토하기 위한 목록 제공

### 주요 기능
- 제출대기 조회
- 검색/필터
- 상세 진입

### 입력 항목
- performanceType
- semester
- keyword

### 버튼
- 상세보기
- 필터 초기화

### 권한
- assistant only

---

## 9. REVIEW-AST-004 성과 검토 상세

### 목적
조교가 성과를 검토하고 처리

### 주요 기능
- 원본 입력값 조회
- 첨부 조회
- STAR 확인
- 승인/보완요청/반려
- 검토 코멘트 저장

### 입력 항목
- reviewComment
- actionType

### 버튼
- 승인
- 보완요청
- 반려

### 권한
- assistant only

---

## 10. BASE-AST-001 교과목 관리

### 목적
산학프로젝트 및 성과 연계용 교과목 관리

### 주요 기능
- 목록 조회
- 신규 등록
- 수정
- 비활성화

### 입력 항목
- courseName
- courseCode
- year
- semester
- professorIds
- isActive

### 권한
- assistant only

---

## 11. BASE-AST-002 협력기업 관리

### 목적
산학프로젝트 연계 기업 기준정보 관리

### 입력 항목
- companyName
- companyType
- contactName
- industry
- isActive

### 권한
- assistant only

---

## 12. REPORT-STU-002 / REPORT-AST-001 리포트 생성

### 목적
선택 성과 기반 PDF 리포트 생성

### 입력 항목
- reportType
- title
- description
- selectedPerformanceIds
- includeStar
- includeAttachments
- includeHrFeedback
- shareEnabled
- shareMode
- expiresAt
- maskingPolicyId
- downloadAllowed
- oneTimeAccess

### 주요 기능
- 성과 on/off
- 미리보기
- 생성
- 버전 관리

### 권한
- student own
- assistant
- professor(제한적 생성 가능)

---

## 13. REPORT-STU-003 / REPORT-AST-003 리포트 상세

### 목적
생성된 PDF 리포트 조회

### 주요 기능
- PDF 미리보기
- 메타정보 확인
- 버전 확인
- 공유설정 이동

### 버튼
- 공유설정
- 재생성
- 링크 복사(권한 시)

---

## 14. SHARE-AST-001 / SHARE-STU-001 공유설정 관리

### 목적
공유 리포트 링크와 접근 통제 설정

### 입력 항목
- shareEnabled
- shareMode
- expiresAt
- passwordProtected
- oneTimeAccess
- downloadAllowed
- copyAllowed
- watermarkEnabled
- maskingPolicyId

### 버튼
- 저장
- 링크 재발급
- 즉시 만료
- 비활성화

### 권한
- student own report
- assistant
- professor(정책 범위)

---

## 15. USER-PRO-002 학생 상세

### 목적
교수가 특정 학생의 성과를 종합 조회

### 주요 기능
- 학생 프로필
- 성과 요약
- 최근 성과
- STAR 보기
- 리포트 보기
- HR 피드백 보기

### 권한
- professor scope only
- assistant

---

## 16. FEEDBACK-PRO-001 HR 피드백 조회

### 목적
리포트/학생 기준 HR 관점 평가 확인

### 주요 기능
- 강점
- 보완점
- 트랙 적합도
- 추천 강조 포인트

### 권한
- professor
- assistant
- student 본인(정책에 따라)
