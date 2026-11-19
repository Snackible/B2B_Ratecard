import Link from "next/link";
import { listRateCards } from "@/lib/storage";
import SavedCardsList, { type SavedCardView } from "@/components/SavedCardsList";
import UsageStatsButton from "@/components/UsageStatsButton";

export const dynamic = "force-dynamic";

export default async function SavedRateCardsPage() {
  const cards = await listRateCards();
  const views: SavedCardView[] = cards.map((card) => ({
    ...card,
    dateLabel: new Date(card.updatedAt ?? card.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
    dateKey: new Date(card.updatedAt ?? card.createdAt).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }),
  }));

  return (
    <div>
      <span className="rounded-full border border-[var(--panel-border)] bg-[var(--panel-bg)]/70 px-3 py-1 text-[10px] font-medium tracking-[0.2em] text-[var(--text-muted)] uppercase">
        History
      </span>
      <h1 className="mt-3 mb-1 text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl">Saved Rate Cards</h1>
      <p className="mb-7 text-sm text-[var(--text-muted)]">
        {cards.length > 0
          ? `${cards.length} rate card${cards.length === 1 ? "" : "s"} saved`
          : "Rate cards you save will show up here."}
      </p>
      {cards.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-[var(--panel-border)] bg-[var(--panel-bg)] px-6 py-16 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent-soft-bg)] text-[var(--accent-soft-fg)]">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="14" rx="2" />
              <path d="M7 9h10M7 13h6" />
            </svg>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">No rate cards saved yet.</p>
          <Link
            href="/"
            className="rounded-md bg-[var(--accent)] px-3.5 py-1.5 text-xs font-medium text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
          >
            Build your first rate card
          </Link>
        </div>
      ) : (
        <SavedCardsList cards={views} />
      )}
      {cards.length > 0 && <UsageStatsButton />}
    </div>
  );
}
