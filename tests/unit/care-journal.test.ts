import { describe, expect, it } from "vitest";
import {
  CARE_JOURNAL_LIMIT,
  addJournalEntry,
  formatEntryDate,
  journalSummary,
  parseJournal,
  removeJournalEntry,
  serializeJournal,
  type CareEntry,
} from "@/features/tools/lib/care-journal";

function entry(id: string, date = "2026-05-01", note = "Checked moisture"): CareEntry {
  return { id, date, humidity: "80", note };
}

describe("care journal", () => {
  it("round-trips entries through storage", () => {
    const entries = [entry("a"), entry("b")];
    expect(parseJournal(serializeJournal(entries))).toEqual(entries);
  });

  it("ignores malformed storage", () => {
    expect(parseJournal(null)).toEqual([]);
    expect(parseJournal("not json")).toEqual([]);
    expect(parseJournal('{"note":"wrong shape"}')).toEqual([]);
    expect(parseJournal('[{"id":"a"}]')).toEqual([]);
  });

  it("adds the newest entry first and trims the note", () => {
    const next = addJournalEntry([entry("a")], { id: "b", date: "2026-06-01", note: "  new growth  " });
    expect(next[0]?.id).toBe("b");
    expect(next[0]?.note).toBe("new growth");
    expect(next).toHaveLength(2);
  });

  it("replaces an entry with the same id instead of duplicating", () => {
    const next = addJournalEntry([entry("a")], { id: "a", date: "2026-06-01", note: "updated" });
    expect(next).toHaveLength(1);
    expect(next[0]?.note).toBe("updated");
  });

  it("caps the journal length", () => {
    let entries: CareEntry[] = [];
    for (let index = 0; index < CARE_JOURNAL_LIMIT + 5; index += 1) {
      entries = addJournalEntry(entries, { id: String(index), date: "2026-05-01", note: "check" });
    }
    expect(entries).toHaveLength(CARE_JOURNAL_LIMIT);
  });

  it("removes an entry by id", () => {
    expect(removeJournalEntry([entry("a"), entry("b")], "a")).toHaveLength(1);
  });

  it("summarises count and latest date", () => {
    expect(journalSummary([])).toEqual({ count: 0, latest: null });
    expect(journalSummary([entry("a", "2026-05-01"), entry("b", "2026-06-02")])).toEqual({
      count: 2,
      latest: "2026-06-02",
    });
  });

  it("formats a stored date", () => {
    expect(formatEntryDate("2026-05-01")).toBe("1 May 2026");
    expect(formatEntryDate("")).toBe("No date");
  });
});
