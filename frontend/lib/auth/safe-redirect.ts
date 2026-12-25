const APPROVED_INTERNAL_PATHS = new Set([
  "/",
  "/test-auth",
  "/chatbot",
  "/admin",
  "/admin/users",
  "/admin/documents",
  "/auth/login",
  "/auth/register",
  "/auth/forgot-password",
]);

// Accepte uniquement des destinations internes approuvées.
// Empêche les redirections ouvertes et les chemins ambigus contenant "\\".
export function getSafeRedirectPath(
  value: string | null | undefined,
  fallback = "/",
): string {
  const fallbackPathname = fallback.split(/[?#]/, 1)[0];
  const safeFallback = APPROVED_INTERNAL_PATHS.has(fallbackPathname)
    ? fallback
    : "/";

  if (!value) return safeFallback;
  if (
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    /[\u0000-\u001F\u007F]/.test(value)
  ) {
    return safeFallback;
  }

  const pathname = value.split(/[?#]/, 1)[0];
  if (!APPROVED_INTERNAL_PATHS.has(pathname)) return safeFallback;

  return value;
}
