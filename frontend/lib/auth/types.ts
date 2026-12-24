// Rôle d'un utilisateur défini dans la table public.profiles.
export type UserRole = "student" | "admin";

// Profil d'un utilisateur (table public.profiles).
export type Profile = {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
};

// Résultat simple renvoyé par les fonctions d'authentification.
export type AuthResult = {
  error: string | null;
};

// Résultat d'une lecture de profil.
export type UserProfileResult = {
  profile: Profile | null;
  error: string | null;
};
