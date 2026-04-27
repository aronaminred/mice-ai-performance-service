# 06. Firestore Indexes and Queries

## 목적
Firestore에서 자주 사용하는 검색/정렬/필터 쿼리를 안정적으로 지원하기 위한 인덱스 설계 문서

---

## 1. performances 인덱스

### 1.1 학생별 성과 목록
- owner_user_id ASC
- updated_at DESC

### 1.2 학생별 상태 필터
- owner_user_id ASC
- status ASC
- updated_at DESC

### 1.3 학생별 유형 필터
- owner_user_id ASC
- performance_type ASC
- updated_at DESC

### 1.4 학생별 학기 필터
- owner_user_id ASC
- semester ASC
- updated_at DESC

### 1.5 조교 제출대기 검토
- status ASC
- submitted_at DESC

### 1.6 조교 유형+상태 검토
- performance_type ASC
- status ASC
- submitted_at DESC

### 1.7 교수 지도학생 조회
- advisor_professor_ids ARRAY
- updated_at DESC

### 1.8 학기+유형 통계
- semester ASC
- performance_type ASC
- created_at DESC

---

## 2. reports 인덱스

### 2.1 사용자별 리포트 목록
- owner_user_id ASC
- created_at DESC

### 2.2 생성자 기준 관리
- generated_by ASC
- created_at DESC

### 2.3 상태/만료일 조회
- status ASC
- expires_at ASC

---

## 3. report_share_configs 인덱스

### 3.1 리포트별 최신 공유설정
- report_id ASC
- created_at DESC

### 3.2 토큰 기반 조회
- shared_link_token ASC

### 3.3 활성 링크 만료조회
- share_status ASC
- expires_at ASC

---

## 4. approval_logs 인덱스
- performance_id ASC
- created_at DESC

---

## 5. access_logs 인덱스
- target_id ASC
- created_at DESC
- actor_user_id ASC
- created_at DESC

---

## 6. 예시 쿼리

### 학생 본인 성과 목록
```ts
query(
  collection(db, "performances"),
  where("owner_user_id", "==", userId),
  orderBy("updated_at", "desc")
)
```

### 학생 본인 성과 목록 + 상태 필터
```ts
query(
  collection(db, "performances"),
  where("owner_user_id", "==", userId),
  where("status", "==", "submitted"),
  orderBy("updated_at", "desc")
)
```

### 조교 제출대기 조회
```ts
query(
  collection(db, "performances"),
  where("status", "==", "submitted"),
  orderBy("submitted_at", "desc")
)
```

### 교수 지도학생 관련 성과 조회
```ts
query(
  collection(db, "performances"),
  where("advisor_professor_ids", "array-contains", professorId),
  orderBy("updated_at", "desc")
)
```

### 공유 토큰 조회
```ts
query(
  collection(db, "report_share_configs"),
  where("shared_link_token", "==", token)
)
```

### 리포트 접근 로그 조회
```ts
query(
  collection(db, "access_logs"),
  where("target_id", "==", reportId),
  orderBy("created_at", "desc")
)
```

---

## 7. 구현 시 주의사항
- Firestore 복합 인덱스 미생성 시 쿼리 오류가 발생하므로 초기 개발 단계에서 인덱스 목록을 미리 준비한다.
- 통계 화면에서 지나치게 복잡한 ad-hoc query는 피하고, 필요 시 aggregate collection 또는 Cloud Function 집계를 도입한다.
- 대량 로그는 보존기간 정책을 두고 아카이빙 전략을 고려한다.
