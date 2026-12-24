import { NextResponse, type NextRequest } from "next/server";
import { getSafeRedirectPath } from "@/lib/auth/safe-redirect";
import { createClient } from "@/lib/supabase/server";

// Callback Supabase Auth (Google OAuth, confirmation d'email, récupération).
// Échange le code PKCE contre une session, puis redirige vers un chemin interne.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  // Seuls les chemins internes sont acceptés (pas de redirection ouverte).
  const next = getSafeRedirectPath(searchParams.get("next"), "/test-auth");

  // Derrière un proxy inverse en production, utiliser l'hôte transmis.
  const forwardedHost = request.headers.get("x-forwarded-host");
  const isLocal = process.env.NODE_ENV === "development";
  const baseUrl = isLocal || !forwardedHost ? origin : `https://${forwardedHost}`;

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(`${baseUrl}${next}`);
    }
  }

  // Code absent ou invalide (ou erreur renvoyée par Supabase) :
  // retour à la page de test avec un message d'erreur.
  return NextResponse.redirect(`${baseUrl}/test-auth?error=auth`);
}
