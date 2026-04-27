import "server-only";

import { randomUUID } from "crypto";

import { getAdminFirestore } from "@/lib/firebase/admin";
import {
  PERFORMANCE_COLLECTION,
  PERFORMANCE_STAR_COLLECTION,
  type PerformanceStar,
} from "@/types/performance";

const MOCK_PERFORMANCE_STARS: Record<string, PerformanceStar> = {
  "str-pfm-demo-paper-v1": {
    star_id: "str-pfm-demo-paper-v1",
    performance_id: "pfm-demo-paper",
    owner_user_id: "student-demo",
    situation: "캡스톤 결과를 외부 제출용 문장으로 정리할 필요가 있었습니다.",
    task: "논문의 배경과 기여도를 STAR 구조로 풀어내야 했습니다.",
    action: "작성 흐름을 STAR 문장으로 분해하고 핵심 키워드를 정리했습니다.",
    result: "리포트 포함 기본값을 켠 상태의 STAR 초안이 준비되었습니다.",
    competency_tags: ["문서화", "분석"],
    include_in_report_default: true,
    visibility: "report_allowed",
    version: 1,
    created_at: "2026-04-20T03:30:00.000Z",
    updated_at: "2026-04-20T03:30:00.000Z",
  },
};

export async function getLatestPerformanceStar(performanceId: string) {
  const db = getAdminFirestore();

  if (!db) {
    const mock = Object.values(MOCK_PERFORMANCE_STARS).find(
      (star) => star.performance_id === performanceId,
    );

    return mock ?? null;
  }

  const snapshot = await db
    .collection(PERFORMANCE_STAR_COLLECTION)
    .where("performance_id", "==", performanceId)
    .orderBy("version", "desc")
    .limit(1)
    .get();

  if (snapshot.empty) {
    return null;
  }

  return snapshot.docs[0].data() as PerformanceStar;
}

export interface SavePerformanceStarInput {
  performance_id: string;
  owner_user_id: string;
  actor_user_id: string;
  situation: string;
  task: string;
  action: string;
  result: string;
  competency_tags: string[];
  include_in_report_default: boolean;
}

function now() {
  return new Date().toISOString();
}

function buildStarId(performanceId: string, version: number) {
  return `str_${performanceId}_v${version}_${randomUUID().slice(0, 6)}`;
}

export async function savePerformanceStar(input: SavePerformanceStarInput) {
  const existing = await getLatestPerformanceStar(input.performance_id);
  const version = existing ? existing.version + 1 : 1;
  const starId = buildStarId(input.performance_id, version);
  const timestamp = now();

  const star: PerformanceStar = {
    star_id: starId,
    performance_id: input.performance_id,
    owner_user_id: input.owner_user_id,
    situation: input.situation,
    task: input.task,
    action: input.action,
    result: input.result,
    competency_tags: input.competency_tags,
    include_in_report_default: input.include_in_report_default,
    visibility: input.include_in_report_default ? "report_allowed" : "private",
    version,
    created_at: timestamp,
    updated_at: timestamp,
  };

  const db = getAdminFirestore();

  if (!db) {
    MOCK_PERFORMANCE_STARS[starId] = star;
    return { star, isMock: true };
  }

  const batch = db.batch();
  batch.set(db.collection(PERFORMANCE_STAR_COLLECTION).doc(starId), star);
  batch.update(db.collection(PERFORMANCE_COLLECTION).doc(input.performance_id), {
    latest_star_id: starId,
    updated_at: timestamp,
    updated_by: input.actor_user_id,
  });
  await batch.commit();

  return { star, isMock: false };
}
