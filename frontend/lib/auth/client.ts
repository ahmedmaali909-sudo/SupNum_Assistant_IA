import type { AuthError, SupabaseClient, User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { getSafeRedirectPath } from "./safe-redirect";
import type { AuthResult, Profile, UserProfileResult } from "./types";

// Construit l'URL de retour vers /auth/callback avec le chemin interne "next".
function getCallbackUrl(next: string): string {
  const url = new URL("/auth/callback", window.location.origin);
  url.searchParams.set("next", getSafeRedirectPath(next, "/test-auth"));
  return url.toString();
}

// Traduit les erreurs Supabase les plus courantes en message clair.
function toErrorMessage(error: AuthError | null, fallback: string): string | null {
  if (!error) return null;
  const code = String(error.code ?? "");

  if (code === "invalid_credentials") return "Email ou mot de passe incorrect.";
  if (code === "user_already_exists" || code === "email_exists") {
    return "Un compte existe déjà avec cet email.";
  }
  if (code === "weak_password") return "Le mot de passe est trop faible (6 caractères minimum).";
  if (code === "email_not_confirmed") {
    return "Confirmez votre email avant de vous connecter.";
  }
  if (code === "over_email_send_rate_limit" || code === "over_request_rate_limit") {
    return "Trop de tentatives. Réessayez plus tard.";
  }
  if (code === "same_password") return "Le nouveau mot de passe doit être différent.";

  return fallback;
}

// Lit le profil dans public.profiles. Ne lève jamais le rôle : le rôle vient
// uniquement de la base de données (RLS).
export async function fetchProfile(
  supabase: SupabaseClient,
  userId: string,
): Promise<UserProfileResult> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, avatar_url, role, created_at, updated_at")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    return { profile: null, error: "Impossible de charger le profil." };
  }
  // Profil absent : on renvoie null sans erreur (cas traité par l'interface).
  return { profile: (data as Profile | null) ?? null, error: null };
}

// Inscription avec nom complet, email et mot de passe.
// Le trigger SQL crée automatiquement le profil avec le rôle "student".
export async function signUp(input: {
  fullName: string;
  email: string;
  password: string;
}): Promise<AuthResult & { needsEmailConfirmation: boolean }> {
  const supabase = createClient();
  const { data, error } = await supabase.auth.signUp({
    email: input.email.trim(),
    password: input.password,
    options: {
      // Le trigger lit "full_name" dans les métadonnées.
      data: { full_name: input.fullName.trim() },
      emailRedirectTo: getCallbackUrl("/test-auth"),
    },
  });

  if (error) {
    return {
      error: toErrorMessage(error, "Inscription impossible. Réessayez."),
      needsEmailConfirmation: false,
    };
  }

  // Si la confirmation d'email est activée, aucune session n'est créée.
  return { error: null, needsEmailConfirmation: !data.session };
}

// Connexion avec email et mot de passe.
export async function signIn(email: string, password: string): Promise<AuthResult> {
  const supabase = createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) return { error: toErrorMessage(error, "Connexion impossible. Réessayez.") };
  return { error: null };
}

// Connexion avec Google OAuth (flux PKCE). Le navigateur est redirigé vers Google.
export async function signInWithGoogle(next = "/test-auth"): Promise<AuthResult> {
  const supabase = createClient();
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: getCallbackUrl(next) },
  });

  if (error) return { error: toErrorMessage(error, "Connexion Google impossible.") };
  return { error: null };
}

// Déconnexion de l'utilisateur courant.
export async function signOut(): Promise<AuthResult> {
  const supabase = createClient();
  const { error } = await supabase.auth.signOut();
  if (error) return { error: toErrorMessage(error, "Déconnexion impossible.") };
  return { error: null };
}

// Envoie un lien de récupération de mot de passe.
// Le lien revient sur /auth/callback puis sur /test-auth?recovery=1.
export async function requestPasswordReset(email: string): Promise<AuthResult> {
  const supabase = createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: getCallbackUrl("/test-auth?recovery=1"),
  });

  if (error) return { error: toErrorMessage(error, "Envoi du lien impossible. Réessayez.") };
  return { error: null };
}

// Définit un nouveau mot de passe (utilisé après le lien de récupération).
export async function updatePassword(newPassword: string): Promise<AuthResult> {
  const supabase = createClient();
  const { error } = await supabase.auth.updateUser({ password: newPassword });

  if (error) return { error: toErrorMessage(error, "Modification du mot de passe impossible.") };
  return { error: null };
}

// Utilisateur courant vérifié auprès du serveur Supabase (getUser).
export async function getCurrentUser(): Promise<{ user: User | null; error: string | null }> {
  const supabase = createClient();
  const { data, error } = await supabase.auth.getUser();

  // "Auth session missing" veut dire : pas connecté. Ce n'est pas une erreur.
  if (error || !data.user) return { user: null, error: null };
  return { user: data.user, error: null };
}

// Profil de l'utilisateur courant.
export async function getCurrentProfile(): Promise<UserProfileResult> {
  const supabase = createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) return { profile: null, error: null };
  return fetchProfile(supabase, data.user.id);
}

// Indique si un utilisateur est connecté.
export async function isAuthenticated(): Promise<boolean> {
  const { user } = await getCurrentUser();
  return user !== null;
}

// Indique si l'utilisateur connecté est administrateur.
// Le rôle est lu dans public.profiles, jamais dans les métadonnées utilisateur.
export async function isAdmin(): Promise<boolean> {
  const { profile } = await getCurrentProfile();
  return profile?.role === "admin";
}

// Fournisseur d'authentification utilisé ("email", "google", ...).
export function getAuthProvider(user: User): string {
  return String(user.app_metadata?.provider ?? "email");
}

// Vérifie qu'une session existe. Pour l'affichage uniquement, pas pour l'autorisation.
export async function hasActiveSession(): Promise<boolean> {
  const supabase = createClient();
  const { data } = await supabase.auth.getSession();
  return Boolean(data.session);
}

// Écoute les changements d'état (connexion, déconnexion, récupération...).
// Renvoie une fonction pour arrêter l'écoute.
export function onAuthChange(callback: (event: string) => void): () => void {
  const supabase = createClient();
  const { data } = supabase.auth.onAuthStateChange((event) => {
    // Différer l'appel : Supabase interdit d'autres appels auth dans ce callback.
    setTimeout(() => callback(event), 0);
  });

  return () => data.subscription.unsubscribe();
}
