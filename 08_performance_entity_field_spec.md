# 08. Performance Entity Field Specification

## 1. 공통 필드

| 항목명 | 필드명 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| 성과 ID | performance_id | string | Y | 문서 식별자 |
| 소유자 | owner_user_id | string | Y | 학생 사용자 ID |
| 성과유형 | performance_type | string | Y | 성과 분류 |
| 세부유형 | subtype | string | N | 세부 구분 |
| 제목 | title | string | Y | 대표 성과명 |
| 요약 | summary | string | N | 간단 설명 |
| 상태 | status | string | Y | draft/submitted/... |
| 공개범위 | visibility | string | Y | private/internal/report_only |
| 발생일 | occurred_at | date | 조건부 | 단일일 성과 |
| 시작일 | start_date | date | 조건부 | 기간형 성과 |
| 종료일 | end_date | date | 조건부 | 기간형 성과 |
| 학기 | semester | string | Y | 예: 2026-1 |
| 연도 | academic_year | number | Y | 예: 2026 |
| 관련 교과목 | related_course_ids | array | N | 기준정보 참조 |
| 관련 기업 | related_company_ids | array | N | 기준정보 참조 |
| 태그 | tags | array | N | 검색용 |
| 첨부 | attachment_ids | array | N | 증빙 참조 |

---

## 2. 논문

| 항목명 | 필드명 | 타입 | 필수 | 검증 |
|---|---|---|---|---|
| 논문명 | paper_title | string | Y | 1자 이상 |
| 학술지명 | journal_name | string | Y | 1자 이상 |
| 게재일 | publish_date | date | Y | 날짜 |
| 국제여부 | international_flag | boolean | Y | true/false |
| SCIE 여부 | scie_flag | boolean | N | true/false |
| DOI | doi | string | N | 형식 검증 가능 |
| ISSN | issn | string | N | 형식 검증 가능 |
| 저자명 | authors | array<string> | Y | 1명 이상 |
| 주저자 여부 | first_author_flag | boolean | N | |
| 초록 | abstract | text | N | |
| 키워드 | keywords | array<string> | N | |

---

## 3. 지식재산권

| 항목명 | 필드명 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| 구분 | ip_type | string | Y | 특허/실용신안/디자인/상표/SW 등 |
| 명칭 | ip_title | string | Y | |
| 출원/등록 구분 | ip_stage | string | Y | application/registration |
| 번호 | reg_no | string | Y | 출원번호 또는 등록번호 |
| 일자 | reg_date | date | Y | |
| 국가 | country | string | Y | |
| 권리자 | holders | array<string> | N | |
| 발명자/저작자 | inventors | array<string> | N | |
| 설명 | description | text | N | |

---

## 4. 보고서

| 항목명 | 필드명 | 타입 | 필수 |
|---|---|---|---|
| 보고서명 | report_title | string | Y |
| 보고서 유형 | report_subtype | string | Y |
| 작성일/발행일 | issue_date | date | Y |
| 작성자 | authors | array<string> | N |
| 요약 | abstract | text | N |
| 키워드 | keywords | array<string> | N |

---

## 5. 학술대회

| 항목명 | 필드명 | 타입 | 필수 |
|---|---|---|---|
| 학술대회명 | conference_name | string | Y |
| 발표제목 | presentation_title | string | Y |
| 개최일 | conference_date | date | Y |
| 개최국 | country | string | Y |
| 장소 | place | string | N |
| 개최방식 | mode | string | N |
| 국제여부 | international_flag | boolean | Y |
| 발표자 | presenters | array<string> | Y |

---

## 6. 포상 및 수상

| 항목명 | 필드명 | 타입 | 필수 |
|---|---|---|---|
| 수상명 | award_name | string | Y |
| 수상기관 | award_org | string | Y |
| 수상일 | award_date | date | Y |
| 수상구분 | award_type | string | Y |
| 수상등급 | award_level | string | N |
| 수상내용 | award_desc | text | N |
| 관련활동 | related_activity | string | N |

---

## 7. 산학프로젝트

| 항목명 | 필드명 | 타입 | 필수 |
|---|---|---|---|
| 프로젝트명 | project_name | string | Y |
| 수행기간 | project_period | map | Y |
| 반영교과 ID | course_id | string | N |
| 반영교과명 | course_name | string | N |
| 협력기업 ID | company_id | string | N |
| 협력기업명 | company_name | string | N |
| 추진배경 | background | text | Y |
| 추진목표 | goal | text | Y |
| 수행내용 | activities | text | Y |
| 산출물 | outputs | text | N |
| 결과 및 성과 | results | text | Y |
| 참여학생 | participants_student_ids | array | N |
| 참여교수 | participants_professor_ids | array | N |

---

## 8. 비교과

| 항목명 | 필드명 | 타입 | 필수 |
|---|---|---|---|
| 프로그램명 | program_name | string | Y |
| 운영기관 | provider | string | Y |
| 이수일 | completion_date | date | Y |
| 이수시간 | hours | number | N |
| 설명 | description | text | N |

---

## 9. 자격증

| 항목명 | 필드명 | 타입 | 필수 |
|---|---|---|---|
| 자격증명 | certificate_name | string | Y |
| 발급기관 | issuer | string | Y |
| 취득일 | acquired_date | date | Y |
| 등급/점수 | score_or_level | string | N |
| 자격번호 | certificate_no | string | N |

---

## 10. 어학

| 항목명 | 필드명 | 타입 | 필수 |
|---|---|---|---|
| 시험명 | exam_name | string | Y |
| 점수/등급 | score_or_grade | string | Y |
| 취득일 | acquired_date | date | Y |
| 시행기관 | issuer | string | N |

---

## 11. 경력/경험/활동

| 항목명 | 필드명 | 타입 | 필수 |
|---|---|---|---|
| 활동명 | activity_name | string | Y |
| 기관명 | organization | string | Y |
| 시작일 | start_date | date | Y |
| 종료일 | end_date | date | N |
| 역할 | role_name | string | N |
| 설명 | description | text | N |

---

## 12. 스킬

| 항목명 | 필드명 | 타입 | 필수 |
|---|---|---|---|
| 스킬명 | skill_name | string | Y |
| 숙련도 | proficiency | string | N |
| 활용경험 | experience_summary | text | N |
| 관련 성과 | related_performance_ids | array | N |

---

## 13. STAR 공통 필드

| 항목명 | 필드명 | 타입 | 필수 |
|---|---|---|---|
| Situation | situation | text | N |
| Task | task | text | N |
| Action | action | text | N |
| Result | result | text | N |
| 역량 태그 | competency_tags | array<string> | N |
| 리포트 기본 포함 | include_in_report_default | boolean | Y |
