// Modified by LaborandoNet for Flowing Mind.
// The localStorage preference keys the app writes (theme, panel layout, first-run flag, ⌘K recents,
// saved filters, named styles, branch clipboard). Centralised so the Settings "clear all local data"
// action can wipe them in one place — and so they're enumerable + testable rather than hard-coded at
// the call site. The IndexedDB library itself is cleared separately (mapStore.clearAllData).

export const LOCAL_PREF_KEYS = [
  "flowing-mind-first-run-seen",
  "flowing-mind-cmdk-recent",
  "flowing-mind-branch-clipboard",
  "flowing-mind-panels",
  "flowing-mind-saved-filters",
  "flowing-mind-theme",
  "flowing-mind-custom-themes",
  "flowing-mind-appearance",
  "flowing-mind-named-styles",
  "flowing-mind-install-dismissed",
  "flowing-mind-edit-hint",
  "flowing-mind-relate-hint",
  "flowing-mind-cinematic-walk",
  "flowing-mind-reduce-motion",
  "flowing-mind-locale",
  // Added 2026-07-27. These were written by the app but missing from this list, so "clear all local
  // data" silently left them behind and they never travelled in a settings file. The list had drifted
  // because nothing checked it — `test/local-prefs.test.ts` only ever asserted that the keys IT names
  // get cleared, which is true of any list, including a wrong one. There is a completeness guard now.
  "flowing-mind-contrast",
  "flowing-mind-info-tab",
  "flowing-mind-last-export",
  "flowing-mind-layout",
  "flowing-mind-minimap-open",
  "flowing-mind-search-history",
  "flowing-mind-sticky-color",
] as const;

/** Remove every app preference key from localStorage (best-effort — never throws). */
export function clearAllLocalPreferences(): void {
  for (const k of LOCAL_PREF_KEYS) {
    try {
      localStorage.removeItem(k);
    } catch {
      // best-effort — a single failed key shouldn't abort the wipe
    }
  }
}
