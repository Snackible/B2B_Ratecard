"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { RateCardMeta } from "@/lib/types";
import { formatINR } from "@/lib/rows";
import DownloadRateCardButton from "./DownloadRateCardButton";
import DeleteRateCardButton from "./DeleteRateCardButton";

// dateKey is the card's date in IST as YYYY-MM-DD, for comparing against the date filters.
export type SavedCardView = RateCardMeta & { dateLabel: string; dateKey: string };

function displayNameOf(card: SavedCardView): string {
  return card.clientName?.trim() || "Untitled rate card";
}

function searchText(card: SavedCardView): string {
  return [
    displayNameOf(card),
    card.orderType === "hamper" ? "hamper" : "bulk",
    formatINR(card.totalAmount),
    String(card.totalAmount),
    card.discountPercent > 0 ? `${card.discountPercent}% off` : "no discount",
    card.dateLabel,
  ]
    .join(" ")
    .toLowerCase();
}

export default function SavedCardsList({ cards }: { cards: SavedCardView[] }) {
  const [query, setQuery] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [type, setType] = useState<"all" | "bulk" | "hamper">("all");

  const haystacks = useMemo(() => new Map(cards.map((c) => [c.id, searchText(c)])), [cards]);
  const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const filtering = tokens.length > 0 || Boolean(dateFrom) || Boolean(dateTo) || type !== "all";
  const visible = filtering
    ? cards.filter((c) => {
        const text = haystacks.get(c.id) ?? "";
        if (type !== "all" && c.orderType !== type) return false;
        if (!tokens.every((t) => text.includes(t))) return false;
        if (dateFrom && c.dateKey < dateFrom) return false;
        if (dateTo && c.dateKey > dateTo) return false;
        return true;
      })
    : cards;

  // Picking a start date defaults the window to that single day; an existing end date that's
  // still on or after the new start is left alone.
  function changeFrom(value: string) {
    setDateFrom(value);
    if (value && (!dateTo || dateTo < value)) setDateTo(value);
  }

  function snapToToday() {
    const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
    setDateTo(today);
    if (dateFrom && dateFrom > today) setDateFrom(today);
  }

  function clearAll() {
    setQuery("");
    setDateFrom("");
    setDateTo("");
    setType("all");
  }

  const counts = {
    all: cards.length,
    bulk: cards.filter((c) => c.orderType !== "hamper").length,
    hamper: cards.filter((c) => c.orderType === "hamper").length,
  };

  return (
    <>
      <div className="relative mb-2.5">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[var(--text-faint)]"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by client, type or amount"
          aria-label="Search saved rate cards"
          className="h-11 w-full rounded-full border border-[var(--input-border)] bg-[var(--panel-bg)] pr-11 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-faint)] focus:border-[var(--accent)] focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="absolute top-1/2 right-1.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-faint)] hover:bg-[var(--input-bg)] hover:text-[var(--text-primary)]"
          >
            ✕
          </button>
        )}
      </div>

      <div className="mb-3 flex flex-wrap gap-1.5" role="group" aria-label="Order type">
        {(["all", "bulk", "hamper"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setType(t)}
            aria-pressed={type === t}
            className={`rounded-full border px-3 py-1 text-xs font-medium active:scale-[0.97] ${
              type === t
                ? "border-[var(--accent)] bg-[var(--accent-soft-bg)] text-[var(--accent-soft-fg)]"
                : "border-[var(--input-border)] text-[var(--text-secondary)] hover:bg-[var(--input-bg)]"
            }`}
          >
            {t === "all" ? "All" : t === "bulk" ? "Bulk" : "Hamper"}{" "}
            <span className="tabular-nums opacity-60">{counts[t]}</span>
          </button>
        ))}
      </div>

      <div className="mb-4 grid grid-cols-2 items-end gap-2 sm:flex sm:flex-wrap sm:gap-3">
        <label className="min-w-0 text-[11px] font-medium text-[var(--text-muted)]">
          From
          <input
            type="date"
            value={dateFrom}
            max={dateTo || undefined}
            onChange={(e) => changeFrom(e.target.value)}
            className="mt-1 block h-10 w-full rounded-full border border-[var(--input-border)] bg-[var(--panel-bg)] px-3.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none sm:w-44"
          />
        </label>
        <div className="min-w-0 text-[11px] font-medium text-[var(--text-muted)]">
          <div className="flex items-center justify-between">
            <label htmlFor="saved-date-to">To</label>
            <button
              type="button"
              onClick={snapToToday}
              className="rounded-full px-1.5 py-0.5 text-[11px] font-medium text-[var(--accent)] hover:bg-[var(--accent-soft-bg)]"
            >
              Today
            </button>
          </div>
          <input
            id="saved-date-to"
            type="date"
            value={dateTo}
            min={dateFrom || undefined}
            onChange={(e) => setDateTo(e.target.value)}
            className="mt-1 block h-10 w-full rounded-full border border-[var(--input-border)] bg-[var(--panel-bg)] px-3.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none sm:w-44"
          />
        </div>
        {filtering && (
          <div className="col-span-2 flex items-center justify-between gap-3 sm:ml-auto sm:justify-end">
            <span className="text-xs text-[var(--text-muted)]">
              {visible.length} of {cards.length} rate card{cards.length === 1 ? "" : "s"}
            </span>
            <button type="button" onClick={clearAll} className="text-xs font-medium text-[var(--accent)] hover:underline">
              Clear filters
            </button>
          </div>
        )}
      </div>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-[var(--panel-border)] bg-[var(--panel-bg)] px-6 py-14 text-center">
          <p className="text-sm text-[var(--text-secondary)]">No rate cards match these filters.</p>
          <button type="button" onClick={clearAll} className="text-xs font-medium text-[var(--accent)] hover:underline">
            Clear filters
          </button>
        </div>
      ) : (
        <div className="rounded-[2rem] border border-[var(--panel-border)] bg-[var(--panel-border)]/40 p-1.5 sm:p-2">
          <div className="divide-y divide-[var(--panel-border)] overflow-hidden rounded-[calc(2rem-0.375rem)] bg-[var(--panel-bg)] shadow-sm sm:rounded-[calc(2rem-0.5rem)]">
            {visible.map((card) => {
              const displayName = displayNameOf(card);
              const filename = `${displayName.replace(/\s+/g, "-").toLowerCase()}.jpg`;
              return (
                <div
                  key={card.id}
                  className="flex flex-wrap items-center gap-x-4 gap-y-2 p-3.5 hover:bg-[var(--input-bg)]"
                >
                  <div className="min-w-0 flex-1 basis-full sm:basis-auto">
                    <div className="flex items-center gap-2">
                      <span className="truncate font-medium text-[var(--text-primary)]">{displayName}</span>
                      <span className="shrink-0 rounded bg-[var(--input-bg)] px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-[var(--text-muted)] uppercase">
                        {card.orderType === "hamper" ? "Hamper" : "Bulk"}
                      </span>
                    </div>
                    <div className="tabular-nums mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-[var(--text-muted)]">
                      <span>
                        {card.itemCount} item{card.itemCount === 1 ? "" : "s"}
                      </span>
                      <span aria-hidden>&middot;</span>
                      {card.discountPercent > 0 ? (
                        <span className="rounded bg-[var(--secondary-soft-bg)] px-1.5 py-0.5 text-[var(--secondary-accent)]">
                          {card.discountPercent}% off
                        </span>
                      ) : (
                        <span>No discount</span>
                      )}
                      <span aria-hidden>&middot;</span>
                      <span className="font-medium text-[var(--text-secondary)]">{formatINR(card.totalAmount)}</span>
                      <span aria-hidden>&middot;</span>
                      <span>
                        {card.dateLabel}
                        {card.updatedAt ? " (edited)" : ""}
                      </span>
                    </div>
                  </div>
                  <div className="flex w-full shrink-0 items-center gap-3 text-xs font-medium sm:w-auto">
                    <DownloadRateCardButton id={card.id} filename={filename} />
                    <Link href={`/?edit=${card.id}`} className="text-[var(--text-secondary)] hover:text-[var(--accent)]">
                      Edit
                    </Link>
                    <Link href={`/?from=${card.id}`} className="text-[var(--accent)] hover:text-[var(--accent-hover)]">
                      Load
                    </Link>
                    <DeleteRateCardButton id={card.id} name={displayName} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
