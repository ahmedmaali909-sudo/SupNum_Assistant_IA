-- Fonctions PostgreSQL, triggers et contrôles de sécurité de SupNum AI.

-- Crée automatiquement un profil étudiant lors de l'inscription Supabase Auth.
-- Les métadonnées OAuth sont utilisées uniquement pour le nom/avatar.
CREATE OR REPLACE FUNCTION private.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, avatar_url, role)
    VALUES (
        NEW.id,
        COALESCE(
            NULLIF(NEW.raw_user_meta_data ->> 'full_name', ''),
            NULLIF(NEW.raw_user_meta_data ->> 'name', '')
        ),
        NULLIF(NEW.raw_user_meta_data ->> 'avatar_url', ''),
        'student'
    )
    ON CONFLICT (id) DO NOTHING;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION private.handle_new_user();

-- Met à jour automatiquement la date de modification d'un enregistrement.
CREATE OR REPLACE FUNCTION private.update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
BEGIN
    NEW.updated_at = pg_catalog.now();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_profiles_updated_at ON public.profiles;
CREATE TRIGGER set_profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION private.update_updated_at();

DROP TRIGGER IF EXISTS set_conversations_updated_at ON public.conversations;
CREATE TRIGGER set_conversations_updated_at
BEFORE UPDATE ON public.conversations
FOR EACH ROW
EXECUTE FUNCTION private.update_updated_at();

DROP TRIGGER IF EXISTS set_documents_updated_at ON public.documents;
CREATE TRIGGER set_documents_updated_at
BEFORE UPDATE ON public.documents
FOR EACH ROW
EXECUTE FUNCTION private.update_updated_at();

-- Empêche un utilisateur authentifié de modifier son propre rôle.
-- Le backend de confiance (service_role) reste autorisé à gérer les rôles.
CREATE OR REPLACE FUNCTION private.protect_profile_role()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
BEGIN
    IF NEW.role IS DISTINCT FROM OLD.role
       AND auth.role() = 'authenticated'
       AND auth.uid() = OLD.id THEN
        RAISE EXCEPTION 'Vous ne pouvez pas modifier votre propre rôle';
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_profile_role_trigger ON public.profiles;
CREATE TRIGGER protect_profile_role_trigger
BEFORE UPDATE OF role ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION private.protect_profile_role();

-- Vérifie si l'utilisateur courant est administrateur sans interroger RLS.
-- SECURITY DEFINER évite toute récursion dans les politiques des tables publiques.
CREATE OR REPLACE FUNCTION private.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.profiles p
        WHERE p.id = auth.uid()
          AND p.role = 'admin'
    );
$$;

-- Recherche les fragments les plus proches du vecteur fourni.
-- Cette fonction est réservée au backend de confiance via la clé service_role.
DO $$
DECLARE
    vector_schema TEXT;
BEGIN
    SELECT n.nspname
    INTO vector_schema
    FROM pg_catalog.pg_extension e
    JOIN pg_catalog.pg_namespace n ON n.oid = e.extnamespace
    WHERE e.extname = 'vector';

    IF vector_schema IS NULL THEN
        RAISE EXCEPTION 'pgvector n''est pas installé';
    END IF;

    EXECUTE format($function$
        CREATE OR REPLACE FUNCTION public.match_documents(
            query_embedding %I.vector(384),
            match_threshold FLOAT,
            match_count INTEGER
        )
        RETURNS TABLE (
            chunk_id UUID,
            document_id UUID,
            document_title TEXT,
            content TEXT,
            page_number INTEGER,
            similarity_score DOUBLE PRECISION
        )
        LANGUAGE plpgsql
        STABLE
        SECURITY INVOKER
        SET search_path = ''
        AS $body$
        BEGIN
            IF auth.role() IS DISTINCT FROM 'service_role' THEN
                RAISE EXCEPTION 'Recherche vectorielle réservée au backend de confiance';
            END IF;

            IF query_embedding IS NULL THEN
                RAISE EXCEPTION 'query_embedding ne peut pas être NULL';
            END IF;

            IF %I.vector_dims(query_embedding) <> 384 THEN
                RAISE EXCEPTION 'query_embedding doit contenir 384 dimensions';
            END IF;

            IF match_threshold IS NULL
               OR match_threshold < -1.0
               OR match_threshold > 1.0 THEN
                RAISE EXCEPTION 'match_threshold doit être compris entre -1.0 et 1.0';
            END IF;

            IF match_count IS NULL
               OR match_count < 1
               OR match_count > 100 THEN
                RAISE EXCEPTION 'match_count doit être compris entre 1 et 100';
            END IF;

            RETURN QUERY
            SELECT
                dc.id AS chunk_id,
                dc.document_id,
                d.title AS document_title,
                dc.content,
                dc.page_number,
                (1.0 - (dc.embedding OPERATOR(%I.<=>) query_embedding))::DOUBLE PRECISION
                    AS similarity_score
            FROM public.document_chunks dc
            JOIN public.documents d ON d.id = dc.document_id
            WHERE d.status = 'ready'
              AND (1.0 - (dc.embedding OPERATOR(%I.<=>) query_embedding)) >= match_threshold
            ORDER BY dc.embedding OPERATOR(%I.<=>) query_embedding ASC
            LIMIT match_count;
        END;
        $body$
    $function$, vector_schema, vector_schema, vector_schema,
                 vector_schema, vector_schema);
END;
$$;

-- Recherche de privilèges minimale pour les fonctions sensibles.
REVOKE ALL ON FUNCTION private.handle_new_user() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION private.handle_new_user() TO postgres, service_role;

REVOKE ALL ON FUNCTION private.update_updated_at() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION private.update_updated_at() TO postgres, service_role;

REVOKE ALL ON FUNCTION private.protect_profile_role() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION private.protect_profile_role() TO postgres, service_role;

REVOKE ALL ON FUNCTION private.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.is_admin() TO authenticated, service_role;

DO $$
DECLARE
    vector_schema TEXT;
BEGIN
    SELECT n.nspname
    INTO vector_schema
    FROM pg_catalog.pg_extension e
    JOIN pg_catalog.pg_namespace n ON n.oid = e.extnamespace
    WHERE e.extname = 'vector';

    EXECUTE format(
        'REVOKE ALL ON FUNCTION public.match_documents(%I.vector(384), FLOAT, INTEGER) FROM PUBLIC, anon, authenticated',
        vector_schema
    );
    EXECUTE format(
        'GRANT EXECUTE ON FUNCTION public.match_documents(%I.vector(384), FLOAT, INTEGER) TO service_role',
        vector_schema
    );
END;
$$;

