# MICE-AI Student Performance Platform

MICE기획경영전공 전시-AI 특화트랙 석사과정을 위한 학생 성과등록·관리·활용 웹서비스 프로젝트입니다.

이 프로젝트는 학생이 자신의 성과를 구조적으로 입력하고, 조교/교수가 이를 검토·관리·활용하며, 선택형 PDF 리포트와 안전한 공유 기능을 통해 외부 제출 및 상담에 활용할 수 있도록 설계됩니다.

## 핵심 특징
- 학생 / 조교 / 교수 역할 기반 서비스
- 성과입력 엔티티 중심 데이터 구조
- IRIS 일부 성과체계 차용
- STAR 기반 경력기술은 AI 자동생성이 아닌 구조화 입력
- 공유 리포트 PDF 생성
- 성과별 on/off 선택 출력
- 민감정보 자동 마스킹
- 공개범위 / 만료일 / 링크 철회 / 접근 로그 지원
- 전시-AI 특화트랙 관점의 HR 피드백 제공

## 권장 기술스택
- Frontend / Fullstack: Next.js (App Router), TypeScript
- UI: Tailwind CSS, shadcn/ui
- Form / Validation: React Hook Form, Zod
- Backend / BaaS: Firebase
- Auth: Firebase Authentication
- DB: Cloud Firestore
- Storage: Firebase Storage
- Server Logic: Firebase Cloud Functions or Next.js Server Actions / Route Handlers
- PDF: HTML 기반 렌더링 후 PDF 생성
- Deploy: Vercel 또는 Firebase Hosting

## 문서 읽는 순서
아래 순서대로 문서를 읽고 구현을 시작합니다.

1. `00_project_overview.md`
2. `01_product_requirements.md`
3. `02_information_architecture_ia.md`
4. `03_user_flows_and_wireframes.md`
5. `04_screen_specifications.md`
6. `05_firestore_data_model.md`
7. `06_firestore_indexes_and_queries.md`
8. `07_security_rules_and_access_policy.md`
9. `08_performance_entity_field_spec.md`
10. `09_report_pdf_template_spec.md`
11. `10_sharing_and_masking_policy.md`
12. `11_acceptance_criteria_and_test_checklist.md`
13. `12_frontend_implementation_plan.md`
14. `13_backend_implementation_plan.md`
15. `14_mvp_scope_and_build_order.md`

## 구현 원칙
- 빠르게 만들되 데이터 구조는 확장 가능하게 설계한다.
- 성과 엔티티를 공통 메타 + 유형별 상세 payload 구조로 설계한다.
- 화면보다 권한, 데이터모델, 상태전이, 공유보안을 우선 정확히 설계한다.
- 학생 간 데이터는 절대 노출되지 않도록 한다.
- 외부 공유 링크는 항상 안전한 접근제어가 가능해야 한다.
- 성과 리포트는 snapshot 기반으로 생성하여, 생성 시점 기준 데이터를 보존한다.
- MVP를 먼저 완성하고, 이후 고도화한다.

## MVP 우선 범위
- 인증 / 역할 분기
- 학생 성과 CRUD
- 조교 검토 / 승인
- 기준정보 관리
- STAR 입력
- 리포트 생성
- 공유설정 / 만료일 / 마스킹
- 기본 HR 피드백
- 로그 / 알림 기초 구현

## 참고 문서
IRIS 성과 분류(논문, 지식재산권, 보고서, 학술대회, 포상 및 수상 실적 등) 및 공통 관리 원칙은 아래 문서를 참고하여 일부 차용합니다. [Source](https://www.genspark.ai/api/files/s/NjISLetn)

## 개발 방식
이 프로젝트는 “풀스택 바이브코딩” 방식으로 진행합니다.
즉, 문서 기반으로 빠르게 구조를 확정하고, 작은 단위로 화면/데이터/보안/리포트를 순차 구현합니다.

## 우선 구현 순서
1. 앱 기본 구조 / 인증
2. 역할별 레이아웃 / 대시보드
3. 성과입력 CRUD
4. 첨부 업로드
5. STAR 입력
6. 조교 검토 / 승인
7. 기준정보 관리
8. 리포트 생성
9. 공유설정 / 마스킹 / 만료
10. HR 피드백 / 통계 / 고도화
