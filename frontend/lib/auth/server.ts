import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "./types";

// Identité vérifiée côté serveur à partir du JWT (getClaims).
export type ServerClaims = {
  sub: string;
  email: string | null;
};

// Vérifie la session sur le serveur avec getClaims().
// Renvoie null si l'utilisateur n'est pas connecté.
export async function getServerClaims(): Promise<ServerClaims | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims) return null;

  const claims = data.claims as Record<string, unknown>;
  if (typeof claims.sub !== "string") return null;

  return {
    sub: claims.sub,
    email: typeof claims.email === "string" ? claims.email : null,
  };
}

// Lit le profil de l'utilisateur connecté dans public.profiles.
// Renvoie null si non connecté, profil absent ou erreur.
export async function getServerProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();

  if (claimsError || !claimsData?.claims) return null;

  const claims = claimsData.claims as Record<string, unknown>;
  if (typeof claims.sub !== "string") return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, avatar_url, role, created_at, updated_at")
    .eq("id", claims.sub)
    .maybeSingle();

  if (error || !data) return null;
  return data as Profile;
}

// Vrai si l'utilisateur connecté a le rôle administrateur (lu dans la base).
export async function isServerAdmin(): Promise<boolean> {
  const profile = await getServerProfile();
  return profile?.role === "admin";
}

// À utiliser dans une page protégée : redirige vers la connexion si besoin.
export async function requireServerUser(redirectTo = "/auth/login"): Promise<ServerClaims> {
  const claims = await getServerClaims();
  if (!claims) redirect(redirectTo);
  return claims;
}

// À utiliser dans une page d'administration : exige le rôle administrateur.
export async function requireServerAdmin(
  redirectTo = "/auth/login",
  forbiddenRedirectTo = "/",
): Promise<Profile> {
  const profile = await getServerProfile();
  if (!profile) redirect(redirectTo);
  if (profile.role !== "admin") redirect(forbiddenRedirectTo);
  return profile;
}
