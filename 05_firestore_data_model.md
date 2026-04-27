# 05. Firestore Data Model

## 설계 원칙
- Firestore 문서형 구조 사용
- 성과는 `performances` 마스터 + `performance_details` 상세 payload 분리
- STAR는 별도 컬렉션
- 리포트는 snapshot 성격으로 관리
- 공유설정은 리포트와 분리
- 마스킹 정책과 접근 로그는 별도 관리

## 컬렉션 목록
- users
- user_profiles
- performances
- performance_details
- performance_star
- attachments
- courses
- partner_companies
- taxonomy_codes
- reports
- report_items
- report_share_configs
- masking_policies
- hr_feedbacks
- approval_logs
- access_logs
- notifications

---

## 1. users

### 목적
사용자 기본정보와 역할 보관

### 주요 필드
- user_id
- role
- name
- email
- phone
- department
- track
- status
- created_at
- updated_at
- last_login_at

### JSON 예시
```json
{
  "user_id": "usr_a1f93c2d",
  "role": "student",
  "name": "홍길동",
  "email": "hong@example.ac.kr",
  "phone": "010-1234-5678",
  "department": "MICE기획경영전공",
  "track": "전시-AI 특화트랙",
  "status": "active",
  "created_at": "2026-04-27T09:00:00Z",
  "updated_at": "2026-04-27T09:00:00Z",
  "last_login_at": "2026-04-27T09:20:00Z"
}
```

---

## 2. user_profiles

### 목적
학생/교수/조교 역할별 세부 프로필

### 주요 필드
- profile_id
- user_id
- student_no
- faculty_no
- grade_level
- advisor_professor_id
- interests
- skills
- privacy_settings

### JSON 예시
```json
{
  "profile_id": "upr_usr_a1f93c2d",
  "user_id": "usr_a1f93c2d",
  "student_no": "20261234",
  "grade_level": "석사 3학기",
  "advisor_professor_id": "usr_prof_0001",
  "interests": ["전시기획", "AI콘텐츠"],
  "skills": ["기획서작성", "Python"],
  "privacy_settings": {
    "show_phone_internal": true,
    "show_email_internal": true,
    "allow_report_share": true
  }
}
```

---

## 3. performances

### 목적
모든 성과의 공통 메타 저장

### 주요 필드
- performance_id
- owner_user_id
- performance_type
- subtype
- title
- summary
- status
- visibility
- occurred_at
- start_date
- end_date
- semester
- academic_year
- related_course_ids
- related_company_ids
- related_user_ids
- advisor_professor_ids
- tags
- attachment_ids
- latest_star_id
- quality_score
- completeness_score
- created_by
- updated_by
- created_at
- updated_at
- submitted_at
- approved_at
- schema_version
- soft_deleted

### JSON 예시
```json
{
  "performance_id": "pfm_2026_01ab92",
  "owner_user_id": "usr_a1f93c2d",
  "performance_type": "industry_project",
  "subtype": "course_linked",
  "title": "AI 기반 전시기획 프로젝트",
  "summary": "전시-AI 특화트랙 산학연계 프로젝트 수행",
  "status": "submitted",
  "visibility": "report_only",
  "occurred_at": "2026-04-10",
  "start_date": "2026-03-02",
  "end_date": "2026-04-10",
  "semester": "2026-1",
  "academic_year": 2026,
  "related_course_ids": ["crs_2026_MICE501"],
  "related_company_ids": ["cmp_ab120f"],
  "related_user_ids": ["usr_a1f93c2d", "usr_std_0002"],
  "advisor_professor_ids": ["usr_prof_0001"],
  "tags": ["산학프로젝트", "AI활용"],
  "attachment_ids": ["att_2026_ab8821"],
  "latest_star_id": "str_pfm_2026_01ab92_v1",
  "quality_score": 84,
  "completeness_score": 95,
  "created_by": "usr_a1f93c2d",
  "updated_by": "usr_a1f93c2d",
  "created_at": "2026-04-20T03:10:00Z",
  "updated_at": "2026-04-20T03:15:00Z",
  "submitted_at": "2026-04-20T03:16:00Z",
  "approved_at": null,
  "schema_version": "1.0.0",
  "soft_deleted": false
}
```

---

## 4. performance_details

### 목적
성과 유형별 상세 payload 저장

### 주요 필드
- detail_id
- performance_id
- performance_type
- payload
- validation_version
- created_at
- updated_at

### JSON 예시
```json
{
  "detail_id": "pfd_pfm_2026_01ab92",
  "performance_id": "pfm_2026_01ab92",
  "performance_type": "industry_project",
  "payload": {
    "project_name": "AI 기반 전시기획 프로젝트",
    "project_period": {
      "start": "2026-03-02",
      "end": "2026-04-10"
    },
    "course_id": "crs_2026_MICE501",
    "course_name": "전시기획세미나",
    "company_id": "cmp_ab120f",
    "company_name": "ABC 전시기획사",
    "background": "전시 기획에 AI를 적용한 프로젝트",
    "goal": "행사 콘셉트 기획 및 시안 제작",
    "activities": "시장조사, 콘셉트 기획, 자료 제작",
    "outputs": "전시기획안, 제안서",
    "results": "내부 우수사례 선정",
    "participants_student_ids": ["usr_a1f93c2d"],
    "participants_professor_ids": ["usr_prof_0001"]
  },
  "validation_version": "v1.0",
  "created_at": "2026-04-20T03:10:00Z",
  "updated_at": "2026-04-20T03:15:00Z"
}
```

---

## 5. performance_star

### 목적
성과별 STAR 구조화 기록

### 주요 필드
- star_id
- performance_id
- owner_user_id
- situation
- task
- action
- result
- competency_tags
- include_in_report_default
- visibility
- version
- created_at
- updated_at

### JSON 예시
```json
{
  "star_id": "str_pfm_2026_01ab92_v1",
  "performance_id": "pfm_2026_01ab92",
  "owner_user_id": "usr_a1f93c2d",
  "situation": "산학 연계 전시기획 과제가 주어졌다.",
  "task": "기획안 구조 수립과 시안 제작을 담당했다.",
  "action": "AI 도구를 활용해 콘셉트 보드와 기획안을 제작했다.",
  "result": "최종 제안서 완성도를 높였고 우수 사례로 선정되었다.",
  "competency_tags": ["기획력", "AI활용", "협업"],
  "include_in_report_default": true,
  "visibility": "report_allowed",
  "version": 1,
  "created_at": "2026-04-20T03:30:00Z",
  "updated_at": "2026-04-20T03:30:00Z"
}
```

---

## 6. attachments

### 주요 필드
- attachment_id
- owner_user_id
- performance_id
- file_name
- file_url
- file_type
- file_size
- is_sensitive
- masking_required
- uploaded_at

### JSON 예시
```json
{
  "attachment_id": "att_2026_ab8821",
  "owner_user_id": "usr_a1f93c2d",
  "performance_id": "pfm_2026_01ab92",
  "file_name": "project_final.pdf",
  "file_url": "gs://bucket/performances/2026/project_final.pdf",
  "file_type": "application/pdf",
  "file_size": 2848821,
  "is_sensitive": true,
  "masking_required": true,
  "uploaded_at": "2026-04-20T03:12:00Z"
}
```

---

## 7. courses

```json
{
  "course_id": "crs_2026_MICE501",
  "course_name": "전시기획세미나",
  "course_code": "MICE501",
  "year": 2026,
  "semester": "2026-1",
  "professor_ids": ["usr_prof_0001"],
  "is_active": true,
  "sort_order": 1
}
```

---

## 8. partner_companies

```json
{
  "company_id": "cmp_ab120f",
  "company_name": "ABC 전시기획사",
  "company_type": "협력기업",
  "industry": "전시/행사",
  "contact_name": "김담당",
  "is_active": true
}
```

---

## 9. taxonomy_codes

```json
{
  "code_id": "tax_perf_paper",
  "group": "performance_type",
  "code": "paper",
  "label": "논문",
  "is_active": true,
  "sort_order": 1
}
```

---

## 10. reports

### 목적
생성된 PDF 리포트 메타정보

### 주요 필드
- report_id
- owner_user_id
- generated_by
- report_type
- title
- description
- pdf_url
- version
- status
- include_hr_feedback
- generated_at
- last_refreshed_at
- expires_at
- visibility
- snapshot_version

### JSON 예시
```json
{
  "report_id": "rpt_2026_4412fa",
  "owner_user_id": "usr_a1f93c2d",
  "generated_by": "usr_asst_0001",
  "report_type": "external_share",
  "title": "2026 상반기 성과 리포트",
  "description": "외부 제출용 포트폴리오",
  "pdf_url": "gs://bucket/reports/2026/rpt_2026_4412fa.pdf",
  "version": 3,
  "status": "ready",
  "include_hr_feedback": true,
  "generated_at": "2026-04-27T10:10:00Z",
  "last_refreshed_at": "2026-04-27T10:10:00Z",
  "expires_at": "2026-06-30T23:59:59Z",
  "visibility": "shared",
  "snapshot_version": "snap_v3"
}
```

---

## 11. report_items

```json
{
  "report_item_id": "rpi_rpt_2026_4412fa_01",
  "report_id": "rpt_2026_4412fa",
  "performance_id": "pfm_2026_01ab92",
  "star_id": "str_pfm_2026_01ab92_v1",
  "included": true,
  "sort_order": 1,
  "section_name": "산학프로젝트",
  "include_attachments": false,
  "include_star": true,
  "include_metadata": true,
  "masked_fields_override": ["participants_student_ids"]
}
```

---

## 12. report_share_configs

```json
{
  "share_config_id": "rsc_rpt_2026_4412fa_v1",
  "report_id": "rpt_2026_4412fa",
  "share_enabled": true,
  "share_mode": "link",
  "shared_link_token": "sh_9fA1xYkLm2",
  "allowed_user_ids": [],
  "password_protected": false,
  "access_password_hash": null,
  "expires_at": "2026-06-30T23:59:59Z",
  "one_time_access": false,
  "download_allowed": true,
  "copy_allowed": false,
  "watermark_enabled": true,
  "masking_policy_id": "msk_default_v1",
  "public_scope": "selected_items",
  "share_status": "active",
  "created_by": "usr_asst_0001",
  "created_at": "2026-04-27T10:11:00Z",
  "updated_at": "2026-04-27T10:11:00Z",
  "revoked_at": null
}
```

---

## 13. masking_policies

```json
{
  "masking_policy_id": "msk_default_v1",
  "policy_name": "기본 외부공유 마스킹 정책",
  "mask_phone": true,
  "mask_email": true,
  "mask_student_no": true,
  "mask_birthdate": true,
  "mask_address": true,
  "mask_detailed_affiliation": false,
  "mask_attachment_sensitive_area": true,
  "extra_mask_fields": ["internal_memo", "advisor_comment"],
  "rule_description": "외부 공유 시 전화번호, 이메일, 학번, 생년월일, 내부메모를 기본 마스킹"
}
```

---

## 14. hr_feedbacks

```json
{
  "feedback_id": "hrf_rpt_2026_4412fa",
  "report_id": "rpt_2026_4412fa",
  "user_id": "usr_a1f93c2d",
  "context_track": "전시-AI 특화트랙",
  "strengths": [
    "산학프로젝트 기반 실무 경험이 구체적임",
    "전시 기획과 AI 활용 경험이 함께 드러남"
  ],
  "improvement_points": [
    "성과별 정량지표 보강 필요",
    "본인 기여도 설명 강화 필요"
  ],
  "hr_summary": "전시-AI 융합형 실무역량이 보이며, 프로젝트 중심 성과가 강점으로 판단됨.",
  "planning_capability_score": 4.4,
  "execution_score": 4.2,
  "ai_utilization_score": 4.5,
  "communication_score": 3.9,
  "documentation_score": 4.1,
  "collaboration_score": 4.0,
  "portfolio_fit_comment": "전시-AI 특화트랙 포트폴리오 적합도가 높음"
}
```

---

## 15. approval_logs

```json
{
  "log_id": "apl_pfm_2026_01ab92_1712345678",
  "performance_id": "pfm_2026_01ab92",
  "actor_user_id": "usr_asst_0001",
  "action": "request_revision",
  "comment": "결과 및 성과 항목을 좀 더 구체적으로 작성해주세요.",
  "from_status": "submitted",
  "to_status": "revision_requested",
  "created_at": "2026-04-21T09:00:00Z"
}
```

---

## 16. access_logs

```json
{
  "access_log_id": "acl_rpt_2026_4412fa_1712349999",
  "target_type": "report",
  "target_id": "rpt_2026_4412fa",
  "actor_user_id": null,
  "actor_type": "external",
  "ip_hash": "hashed_ip_value",
  "user_agent": "Mozilla/5.0",
  "action": "view",
  "success": true,
  "created_at": "2026-04-27T11:10:00Z"
}
```

---

## 17. notifications

```json
{
  "notification_id": "ntf_usr_a1f93c2d_1712300000",
  "user_id": "usr_a1f93c2d",
  "type": "revision_requested",
  "title": "보완 요청이 도착했습니다",
  "message": "산학프로젝트 성과를 수정 후 재제출해주세요.",
  "read": false,
  "target_type": "performance",
  "target_id": "pfm_2026_01ab92",
  "created_at": "2026-04-21T09:01:00Z"
}
```
