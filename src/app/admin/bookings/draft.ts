// An unfinished new booking, kept in this browser until it's added or the person signs out
export type Draft = Record<string, string>;

const key = "unfinished-booking";

export function readDraft(): Draft | undefined {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? undefined;
  } catch {
    return undefined;
  }
}

export function keepDraft(form: HTMLFormElement) {
  const draft = Object.fromEntries(new FormData(form)) as Draft;
  // Driving and status always have a value, so they don't count as started
  const started = Object.entries(draft).some(
    ([name, value]) => value && name !== "drive" && name !== "status",
  );
  if (!started) return clearDraft();
  try {
    localStorage.setItem(key, JSON.stringify(draft));
  } catch {
    // The browser blocks storage. The form still works, it just isn't kept
  }
}

export function clearDraft() {
  try {
    localStorage.removeItem(key);
  } catch {
    // Nothing was kept
  }
}