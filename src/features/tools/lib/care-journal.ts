export interface CareEntry {
  id: string;
  date: string;
  humidity: string;
  note: string;
}

export const CARE_JOURNAL_KEY = "bioterralab:care-journal:v1";
export const CARE_JOURNAL_LIMIT = 60;

function isEntry(value: unknown): value is CareEntry {
  if (!value || typeof value !== "object") return false;
  const entry = value as Record<string, unknown>;
  return (
    typeof entry.id === "string" &&
    typeof entry.date === "string" &&
    typeof entry.humidity === "string" &&
    typeof entry.note === "string"
  );
}

export function parseJournal(raw: string | null): CareEntry[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isEntry).slice(0, CARE_JOURNAL_LIMIT);
  } catch {
    return [];
  }
}

export function serializeJournal(entries: CareEntry[]): string {
  return JSON.stringify(entries.slice(0, CARE_JOURNAL_LIMIT));
}

export function addJournalEntry(
  entries: CareEntry[],
  input: { id: string; date: string; humidity?: string; note: string },
): CareEntry[] {
  const entry: CareEntry = {
    id: input.id,
    date: input.date,
    humidity: (input.humidity ?? "").trim(),
    note: input.note.trim(),
  };
  return [entry, ...entries.filter((item) => item.id !== entry.id)].slice(0, CARE_JOURNAL_LIMIT);
}

export function removeJournalEntry(entries: CareEntry[], id: string): CareEntry[] {
  return entries.filter((entry) => entry.id !== id);
}

export function journalSummary(entries: CareEntry[]): { count: number; latest: string | null } {
  if (entries.length === 0) return { count: 0, latest: null };
  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date));
  return { count: entries.length, latest: sorted[0]?.date ?? null };
}

export function formatEntryDate(date: string): string {
  if (!date) return "No date";
  const parsed = new Date(`${date}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
