import { NextResponse, type NextRequest } from "next/server";
import { getSafeRedirectPath } from "@/lib/auth/safe-redirect";
import { createClient } from "@/lib/supabase/server";

// Callback Supabase Auth (Google OAuth, confirmation d'email, récupération).
// Échange le code PKCE contre une session, puis redirige vers un chemin interne.
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  // Seuls les chemins internes sont acceptés (pas de redirection ouverte).
  const next = getSafeRedirectPath(searchParams.get("next"), "/test-auth");

  // Utiliser uniquement une origine serveur explicitement configurée.
  // APP_ORIGIN ne doit pas être publié avec un préfixe NEXT_PUBLIC.
  const configuredOrigin = process.env.APP_ORIGIN?.trim();
  const baseUrl =
    process.env.NODE_ENV === "development"
      ? configuredOrigin || "http://localhost:3000"
      : configuredOrigin;

  if (!baseUrl) {
    return NextResponse.json(
      { error: "Application origin is not configured." },
      { status: 500 },
    );
  }

  let baseUrlObject: URL;
  try {
    baseUrlObject = new URL(baseUrl);
  } catch {
    return NextResponse.json(
      { error: "Application origin is invalid." },
      { status: 500 },
    );
  }

  if (
    (baseUrlObject.protocol !== "https:" && baseUrlObject.protocol !== "http:") ||
    baseUrlObject.username ||
    baseUrlObject.password ||
    (baseUrlObject.pathname !== "/" && baseUrlObject.pathname !== "") ||
    baseUrlObject.search ||
    baseUrlObject.hash
  ) {
    return NextResponse.json(
      { error: "Application origin is invalid." },
      { status: 500 },
    );
  }

  const trustedOrigin = baseUrlObject.origin;

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(`${trustedOrigin}${next}`);
    }
  }

  // Code absent ou invalide (ou erreur renvoyée par Supabase) :
  // retour à la page de test avec un message d'erreur.
  return NextResponse.redirect(`${trustedOrigin}/test-auth?error=auth`);
}
