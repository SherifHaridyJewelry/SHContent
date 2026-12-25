import { useCallback, useEffect, useState } from "react";

export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

/** Must match the inline bootstrap script in index.html. */
export const THEME_STORAGE_KEY = "shcontent-theme";

const MEDIA = "(prefers-color-scheme: dark)";

function readPreference(): ThemePreference {
  try {
    const v = localStorage.getItem(THEME_STORAGE_KEY);
    if (v === "light" || v === "dark" || v === "system") return v;
  } catch {
    /* storage unavailable */
  }
  return "system";
}

function systemTheme(): ResolvedTheme {
  return window.matchMedia?.(MEDIA).matches ? "dark" : "light";
}

function resolve(pref: ThemePreference): ResolvedTheme {
  return pref === "system" ? systemTheme() : pref;
}

function apply(resolved: ResolvedTheme) {
  const root = document.documentElement;
  root.classList.toggle("dark", resolved === "dark");
  root.style.colorScheme = resolved;
}

const listeners = new Set<() => void>();

export function setThemePreference(pref: ThemePreference) {
  try {
    if (pref === "system") localStorage.removeItem(THEME_STORAGE_KEY);
    else localStorage.setItem(THEME_STORAGE_KEY, pref);
  } catch {
    /* storage unavailable */
  }
  apply(resolve(pref));
  listeners.forEach((l) => l());
}

/** Current preference + resolved theme; re-renders on change or OS switch. */
export function useTheme() {
  const [preference, setPref] = useState<ThemePreference>(readPreference);
  const [resolved, setResolved] = useState<ResolvedTheme>(() =>
    resolve(readPreference())
  );

  useEffect(() => {
    const sync = () => {
      const p = readPreference();
      const r = resolve(p);
      apply(r);
      setPref(p);
      setResolved(r);
    };
    sync();
    listeners.add(sync);
    const mq = window.matchMedia?.(MEDIA);
    mq?.addEventListener?.("change", sync);
    const onStorage = (e: StorageEvent) => {
      if (e.key === THEME_STORAGE_KEY) sync();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(sync);
      mq?.removeEventListener?.("change", sync);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const setPreference = useCallback(
    (p: ThemePreference) => setThemePreference(p),
    []
  );

  return { preference, resolved, setPreference };
}
