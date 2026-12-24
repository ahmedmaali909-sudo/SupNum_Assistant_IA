// Accepte uniquement un chemin interne qui commence par "/".
// Empêche les redirections ouvertes vers un autre site.
export function getSafeRedirectPath(
  value: string | null | undefined,
  fallback = "/",
): string {
  if (!value) return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return fallback;
  }
  return value;
}
