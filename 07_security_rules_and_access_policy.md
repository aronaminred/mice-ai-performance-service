# 07. Security Rules and Access Policy

## 1. 보안 목표
- 학생 간 데이터 완전 분리
- 역할 기반 접근 통제
- 승인된 공유 링크만 외부 접근 허용
- 민감정보 기본 비노출
- 접근 로그 기록

---

## 2. 역할 정의
- student
- assistant
- professor
- admin
- external_shared_viewer

---

## 3. 역할별 접근 정책

| 리소스 | student | assistant | professor | admin | external |
|---|---|---|---|---|---|
| users | 본인 조회/수정 | 제한 조회 | 제한 조회 | 가능 | 불가 |
| user_profiles | 본인 조회/수정 | 제한 조회 | 제한 조회 | 가능 | 불가 |
| performances | 본인 조회/생성/일부수정 | 조회/검토/상태변경 | 권한 범위 조회 | 가능 | 불가 |
| performance_details | 본인 | 조회/검토 | 권한 범위 조회 | 가능 | 불가 |
| performance_star | 본인 작성/수정 | 조회 | 권한 범위 조회 | 가능 | 불가 |
| reports | 본인 조회/생성 | 생성/조회/관리 | 조회/일부생성 | 가능 | 직접 접근 불가 |
| report_share_configs | 본인 리포트 범위 | 가능 | 제한 가능 | 가능 | 직접 접근 불가 |
| access_logs | 불가 | 조회 | 제한 조회 | 가능 | 생성만 서버 처리 |
| approval_logs | 본인 관련 조회 | 생성/조회 | 조회 | 가능 | 불가 |

---

## 4. 상태 전이 정책

### 학생이 가능한 상태 전이
- draft → submitted
- revision_requested → submitted
- draft → draft
- revision_requested → revision_requested

### 조교가 가능한 상태 전이
- submitted → approved
- submitted → revision_requested
- submitted → rejected
- revision_requested → approved
- revision_requested → rejected

### 학생 직접 수정 금지 상태
- approved
- rejected
- archived

---

## 5. 공유 링크 정책
- 공유 기본값은 비활성
- 외부 공유 시 expires_at 설정 권장
- revoked 상태 즉시 차단
- one_time_access 설정 시 첫 정상 접근 후 비활성
- 다운로드 허용 여부 별도 제어
- 원본 Storage URL 직접 노출 금지
- 서버를 통한 서명 URL 또는 프록시 다운로드 권장

---

## 6. 민감정보 기본 보호 정책
기본 외부 공유 시 아래 항목은 마스킹 또는 비노출한다.
- 전화번호
- 이메일
- 학번
- 생년월일
- 상세주소
- 내부메모
- 교수/조교 검토 코멘트
- 민감정보 포함 첨부 원본

---

## 7. Firestore Security Rules 초안

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    function isSignedIn() {
      return request.auth != null;
    }

    function role() {
      return request.auth.token.role;
    }

    function isStudent() {
      return isSignedIn() && role() == 'student';
    }

    function isAssistant() {
      return isSignedIn() && role() == 'assistant';
    }

    function isProfessor() {
      return isSignedIn() && role() == 'professor';
    }

    function isAdmin() {
      return isSignedIn() && role() == 'admin';
    }

    function isOwner(userId) {
      return isSignedIn() && request.auth.uid == userId;
    }

    match /users/{userId} {
      allow read, update: if isOwner(userId) || isAdmin();
      allow create: if isSignedIn();
    }

    match /user_profiles/{profileId} {
      allow read, update: if isSignedIn();
    }

    match /performances/{performanceId} {
      allow read: if isSignedIn() && (
        resource.data.owner_user_id == request.auth.uid ||
        isAssistant() ||
        isAdmin() ||
        (isProfessor() && request.auth.uid in resource.data.advisor_professor_ids)
      );

      allow create: if isStudent() &&
        request.resource.data.owner_user_id == request.auth.uid;

      allow update: if isSignedIn() && (
        (
          isStudent() &&
          resource.data.owner_user_id == request.auth.uid &&
          resource.data.status in ['draft', 'revision_requested']
        ) ||
        isAssistant() ||
        isAdmin()
      );
    }

    match /performance_details/{detailId} {
      allow read, write: if isSignedIn();
    }

    match /performance_star/{starId} {
      allow read: if isSignedIn();
      allow create, update: if isStudent();
    }

    match /reports/{reportId} {
      allow read: if isSignedIn() && (
        resource.data.owner_user_id == request.auth.uid ||
        resource.data.generated_by == request.auth.uid ||
        isAssistant() ||
        isAdmin() ||
        isProfessor()
      );
      allow create: if isSignedIn();
    }

    match /report_share_configs/{shareId} {
      allow read, write: if isSignedIn();
    }

    match /approval_logs/{logId} {
      allow read: if isSignedIn();
      allow create: if isAssistant() || isAdmin();
    }

    match /access_logs/{logId} {
      allow read: if isAssistant() || isAdmin();
      allow create: if true;
    }
  }
}
```

---

## 8. 서버 로직에서 처리할 것
- 공유 토큰 검증
- 만료일 확인
- one_time_access 처리
- PDF 다운로드 권한 확인
- 민감정보 마스킹 후 렌더링
- access_logs 기록
- share_status 갱신

---

## 9. Storage 정책
- 원본 첨부는 권한 사용자만 접근
- 리포트 PDF는 외부 직접 공개 금지
- 다운로드 요청은 서버에서 검증 후 제공
- 민감 첨부는 마스킹본 별도 생성 가능 구조 고려

---

## 10. 감사 로그 정책
아래 이벤트는 반드시 로그를 남긴다.
- 성과 제출
- 보완 요청
- 승인 / 반려
- 리포트 생성
- 공유 링크 생성
- 링크 만료 / 철회 / 재발급
- 외부 조회 / 다운로드
