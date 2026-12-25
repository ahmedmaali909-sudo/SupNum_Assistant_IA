import { useEffect, useSyncExternalStore } from "react";

const KEY = "supnum-theme";
let dark: boolean | null = null;
const listeners = new Set<() => void>();

function read() {
  if (dark !== null) return dark;
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch {}
  dark = saved
    ? saved === "dark"
    : window.matchMedia("(prefers-color-scheme: dark)").matches;
  return dark;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useTheme() {
  const isDark = useSyncExternalStore(subscribe, read, () => false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  const toggle = () => {
    dark = !read();
    try {
      localStorage.setItem(KEY, dark ? "dark" : "light");
    } catch {}
    listeners.forEach((notify) => notify());
  };

  return { isDark, toggle };
}
