# 13. Backend Implementation Plan

## 1. 목적
본 문서는 Firebase 기반 백엔드/BaaS 구조, 서버 로직 책임, 상태 전이, PDF 생성 및 공유 접근 처리 전략을 정의한다.

## 2. 기술스택
- Firebase Authentication
- Cloud Firestore
- Firebase Storage
- Firebase Cloud Functions
- 필요 시 Next.js Route Handlers / Server Actions

---

## 3. 백엔드 책임 범위

### 3.1 인증
- Firebase Authentication 기반 로그인
- Custom Claims를 통한 role 부여
- student / assistant / professor / admin 역할 관리

### 3.2 데이터 저장
- 성과 CRUD
- STAR CRUD
- 기준정보 CRUD
- 리포트 메타 저장
- 공유설정 저장
- 승인/접근 로그 저장

### 3.3 서버 로직
- 리포트 snapshot 생성
- PDF 렌더링
- 공유 토큰 검증
- 만료일 검사
- 1회성 링크 처리
- 민감정보 마스킹 처리
- 접근 로그 기록
- 알림 생성

---

## 4. 핵심 서버 액션 / 함수 목록

### 성과 관련
- createPerformanceDraft()
- updatePerformanceDraft()
- submitPerformance()
- getPerformanceDetail()
- requestRevision()
- approvePerformance()
- rejectPerformance()

### STAR 관련
- savePerformanceStar()
- getLatestPerformanceStar()

### 기준정보 관련
- createCourse()
- updateCourse()
- createCompany()
- updateCompany()
- createTaxonomyCode()

### 리포트 관련
- createReportSnapshot()
- renderReportPdf()
- getReportDetail()
- regenerateReport()
- createShareConfig()
- revokeShareLink()
- reissueShareLink()
- validateSharedReportAccess()
- downloadSharedReport()

### 로그/알림 관련
- logApprovalEvent()
- logAccessEvent()
- createNotification()

---

## 5. 상태 전이 로직

### 성과 상태
- draft
- submitted
- revision_requested
- approved
- rejected
- archived

### 허용 전이
- student: draft → submitted
- student: revision_requested → submitted
- assistant: submitted → approved / revision_requested / rejected
- assistant: revision_requested → approved / rejected

### 서버 검증 필수 항목
- 역할 검증
- owner 검증
- 현재 상태 검증
- 필수 필드 검증
- 첨부/상세 payload 유효성 검증

---

## 6. PDF 생성 흐름
1. 사용자가 리포트 생성 요청
2. 서버가 선택 성과 목록을 조회
3. report_items 기준으로 포함 항목 정리
4. masking_policy 적용
5. snapshot JSON 생성
6. HTML 템플릿에 주입
7. PDF 렌더링
8. Storage 업로드
9. reports 문서 업데이트
10. 필요 시 share_config 생성

---

## 7. 공유 접근 흐름
1. 외부 사용자가 `/r/[token]` 접근
2. 서버가 `report_share_configs.shared_link_token` 조회
3. share_enabled, share_status, expires_at 검증
4. one_time_access 정책 검증
5. linked report 조회
6. 마스킹 적용된 snapshot 또는 PDF 반환
7. access_logs 기록
8. one_time_access면 상태 갱신

---

## 8. 마스킹 처리 위치
마스킹은 가능하면 서버에서 최종 적용한다.
- 원본 데이터는 Firestore에 저장
- 외부 공유 렌더 시 마스킹 적용
- PDF snapshot에는 마스킹된 데이터만 사용
- 원본 첨부는 직접 외부 노출 금지

---

## 9. Storage 전략
- `/performances/{year}/{attachmentId}` : 첨부 원본
- `/reports/{year}/{reportId}.pdf` : 생성 리포트
- `/reports/{year}/{reportId}.json` : snapshot(optional)
- `/reports/{year}/{reportId}_masked.pdf` : 외부 공유 전용 파일(optional)

---

## 10. 로그 전략

### approval_logs
- submit
- request_revision
- approve
- reject

### access_logs
- shared report view
- shared report download
- revoked access attempt
- expired link attempt

### notifications
- revision requested
- approved
- report ready
- link expiring soon(optional)

---

## 11. Cloud Functions 권장 작업
- onPerformanceSubmitted
- onPerformanceApproved
- onReportCreated
- onShareConfigCreated
- onShareLinkAccessed
- scheduledExpireShares

---

## 12. 백엔드 구현 순서
1. Firebase 프로젝트 설정
2. Auth + Custom Claims
3. Firestore 컬렉션/타입 정의
4. 성과 CRUD
5. STAR CRUD
6. 조교 승인 흐름
7. 기준정보 CRUD
8. 리포트 snapshot 생성
9. PDF 렌더링
10. 공유 토큰 접근
11. 마스킹 정책 적용
12. 로그/알림 자동화
