# 02. Information Architecture (IA)

## 화면 ID 규칙
- 공통: COM
- 학생: STU
- 조교: AST
- 교수: PRO
- 관리자: ADM

형식:
`[도메인]-[역할]-[번호]`

예시:
- DASH-STU-001
- PERF-STU-002
- REVIEW-AST-001
- REPORT-COM-001

---

## 1. 공통 IA

### 인증
- AUTH-COM-001 로그인
- AUTH-COM-002 회원가입
- AUTH-COM-003 비밀번호 재설정

### 홈
- DASH-STU-001 학생 대시보드
- DASH-AST-001 조교 대시보드
- DASH-PRO-001 교수 대시보드
- ALERT-COM-001 알림센터
- MY-COM-001 마이페이지

---

## 2. 학생 IA

### 성과관리
- PERF-STU-001 성과 목록
- PERF-STU-002 성과 등록-유형 선택
- PERF-STU-003 성과 등록-논문
- PERF-STU-004 성과 등록-지식재산권
- PERF-STU-005 성과 등록-보고서
- PERF-STU-006 성과 등록-학술대회
- PERF-STU-007 성과 등록-포상 및 수상
- PERF-STU-008 성과 등록-산학프로젝트
- PERF-STU-009 성과 등록-개인성장
- PERF-STU-010 성과 상세
- STAR-STU-001 STAR 작성

### 리포트
- REPORT-STU-001 리포트 목록
- REPORT-STU-002 리포트 생성
- REPORT-STU-003 리포트 상세
- SHARE-STU-001 공유설정 확인

---

## 3. 조교 IA

### 검토관리
- REVIEW-AST-001 제출대기 목록
- REVIEW-AST-002 보완요청 목록
- REVIEW-AST-003 승인완료 목록
- REVIEW-AST-004 성과 검토 상세

### 기준정보관리
- BASE-AST-001 교과목 관리
- BASE-AST-002 협력기업 관리
- BASE-AST-003 분류코드 관리
- BASE-AST-004 학기/연도 관리

### 학생관리
- USER-AST-001 학생 목록
- USER-AST-002 학생 상세

### 리포트관리
- REPORT-AST-001 리포트 생성
- REPORT-AST-002 리포트 목록
- REPORT-AST-003 리포트 상세
- SHARE-AST-001 공유설정 관리
- LOG-AST-001 접근 로그

---

## 4. 교수 IA

### 학생조회
- USER-PRO-001 학생 목록
- USER-PRO-002 학생 상세
- PERF-PRO-001 성과 상세

### 리포트
- REPORT-PRO-001 리포트 조회
- REPORT-PRO-002 리포트 생성
- FEEDBACK-PRO-001 HR 피드백 조회

### 분석
- ANALYTICS-PRO-001 트랙 분석 대시보드
- ANALYTICS-PRO-002 학기별 성과 현황

---

## 5. 시스템 공통 보조 IA
- NOTICE-COM-001 공지사항
- LOG-COM-001 감사 로그(권한 제한)
- ERROR-COM-001 권한 없음
- ERROR-COM-002 만료된 링크
- ERROR-COM-003 존재하지 않는 리포트

---

## 6. 핵심 탐색 경로

### 학생
로그인 → 대시보드 → 성과 등록/성과 목록 → STAR 작성 → 리포트 생성

### 조교
로그인 → 대시보드 → 제출대기 → 성과 검토 → 승인/보완요청 → 리포트 생성/공유관리

### 교수
로그인 → 대시보드 → 학생 목록 → 학생 상세 → 리포트/HR 피드백 확인

---

## 7. MVP 포함 화면
- 로그인
- 학생 대시보드
- 성과 목록
- 성과 등록(핵심 6종)
- 성과 상세
- STAR 작성
- 조교 제출대기 / 검토 상세
- 기준정보 관리(교과목, 기업)
- 리포트 생성 / 상세
- 공유설정 관리
- 교수 학생 조회 / 리포트 조회
