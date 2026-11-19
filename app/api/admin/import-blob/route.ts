import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { importRateCardSnapshots } from "@/lib/storage";
import type { HamperBoxInstance, RateCardMeta, RateCardSnapshot } from "@/lib/types";

// One-time recovery of rate cards saved while the app used Vercel Blob (before MongoDB).
// Idempotent: cards already in the database are skipped, and images are not copied.
const BLOB_BASE = "https://xgh9nuwn96m1ekv7.public.blob.vercel-storage.com";

function normalize(raw: Partial<RateCardSnapshot> & Pick<RateCardSnapshot, "id" | "createdAt">): RateCardSnapshot {
  const { imageUrl: _imageUrl, ...rest } = raw as typeof raw & { imageUrl?: string };
  void _imageUrl;
  const boxInstances: HamperBoxInstance[] | undefined = rest.boxInstances?.map((b, i) => ({
    ...b,
    key: b.key ?? `${b.boxId ?? "box"}-${i}-${randomUUID().slice(0, 8)}`,
    quantity: b.quantity ?? 1,
    boxCost: b.boxCost ?? 0,
    transportCost: b.transportCost ?? 0,
    boxCostManual: b.boxCostManual ?? false,
    transportCostManual: b.transportCostManual ?? false,
    lineItems: b.lineItems ?? [],
    addOnSelections: (b.addOnSelections ?? []).map((a) => ({ ...a, perBox: a.perBox ?? true })),
  }));
  return {
    orderType: "bulk",
    clientName: null,
    showClientName: false,
    discountPercent: 0,
    transportCostEnabled: false,
    transportCostAmount: 0,
    boxCostTotal: 0,
    addOnsCostTotal: 0,
    itemCount: 0,
    totalAmount: 0,
    ...rest,
    lineItems: rest.lineItems ?? [],
    boxInstances,
  } as RateCardSnapshot;
}

export async function POST() {
  const indexRes = await fetch(`${BLOB_BASE}/ratecards/index.json`, { cache: "no-store" });
  if (!indexRes.ok) {
    return NextResponse.json({ error: `Old store not readable (HTTP ${indexRes.status})` }, { status: 502 });
  }
  const index = (await indexRes.json()) as RateCardMeta[];

  const snapshots: RateCardSnapshot[] = [];
  const failed: string[] = [];
  for (let i = 0; i < index.length; i += 8) {
    const batch = index.slice(i, i + 8);
    const results = await Promise.all(
      batch.map(async (meta) => {
        try {
          const res = await fetch(`${BLOB_BASE}/ratecards/${meta.id}.json`, { cache: "no-store" });
          if (!res.ok) throw new Error();
          return normalize((await res.json()) as RateCardSnapshot);
        } catch {
          failed.push(meta.id);
          return null;
        }
      })
    );
    for (const r of results) if (r) snapshots.push(r);
  }

  const { inserted, skipped } = await importRateCardSnapshots(snapshots);
  return NextResponse.json({ ok: true, found: index.length, inserted, skipped, failed });
}
