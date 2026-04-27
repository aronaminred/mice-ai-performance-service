import "server-only";

import { randomUUID } from "crypto";

import { getAdminFirestore } from "@/lib/firebase/admin";
import { REPORT_ITEMS_COLLECTION, type ReportItem } from "@/types/report";

const MOCK_REPORT_ITEMS: Record<string, ReportItem> = {};

function buildReportItemId(reportId: string) {
  return `rpi_${reportId}_${randomUUID().slice(0, 8)}`;
}

export async function createReportItems(
  reportId: string,
  items: Omit<ReportItem, "report_item_id" | "report_id">[],
) {
  const reportItems = items.map((item) => ({
    ...item,
    report_id: reportId,
    report_item_id: buildReportItemId(reportId),
  }));

  const db = getAdminFirestore();

  if (!db) {
    for (const item of reportItems) {
      MOCK_REPORT_ITEMS[item.report_item_id] = item;
    }

    return { items: reportItems, isMock: true };
  }

  const batch = db.batch();
  for (const item of reportItems) {
    batch.set(db.collection(REPORT_ITEMS_COLLECTION).doc(item.report_item_id), item);
  }
  await batch.commit();

  return { items: reportItems, isMock: false };
}

export async function listReportItems(reportId: string) {
  const db = getAdminFirestore();

  if (!db) {
    return Object.values(MOCK_REPORT_ITEMS)
      .filter((item) => item.report_id === reportId)
      .sort((a, b) => a.order - b.order);
  }

  const snapshot = await db
    .collection(REPORT_ITEMS_COLLECTION)
    .where("report_id", "==", reportId)
    .orderBy("order", "asc")
    .get();

  return snapshot.docs.map((doc) => doc.data() as ReportItem);
}
