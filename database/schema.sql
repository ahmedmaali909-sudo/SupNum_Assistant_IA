-- Schéma PostgreSQL Supabase/pgvector de l'assistant SupNum AI.
-- Ce script crée uniquement les tables publiques nécessaires au RAG.

-- Active pgcrypto sans déplacer une extension déjà installée.
CREATE SCHEMA IF NOT EXISTS extensions;
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- Installe pgvector dans le schéma extensions pour une nouvelle installation.
-- Si pgvector existe déjà ailleurs, aucune extension n'est déplacée.
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_catalog.pg_extension
        WHERE extname = 'vector'
    ) THEN
        EXECUTE 'CREATE EXTENSION vector WITH SCHEMA extensions';
    END IF;
END;
$$;

-- Schéma privé pour les fonctions auxiliaires qui ne doivent pas être exposées
-- directement par l'API Supabase.
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
REVOKE ALL ON SCHEMA private FROM anon;
REVOKE ALL ON SCHEMA private FROM authenticated;
GRANT USAGE ON SCHEMA private TO authenticated;
GRANT USAGE ON SCHEMA private TO postgres, service_role;

-- Profile lié à l'utilisateur Supabase Auth.
-- Le rôle est restreint à 'student' ou 'admin'.
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    avatar_url TEXT,
    role TEXT NOT NULL DEFAULT 'student',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT profiles_role_check CHECK (role IN ('student', 'admin'))
);

-- Conversation appartenant à un seul utilisateur.
-- La suppression d'un profil supprime aussi ses conversations.
CREATE TABLE IF NOT EXISTS public.conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Message utilisateur ou assistant appartenant à une conversation.
-- Chaque rôle est limité aux valeurs attendues par l'application.
CREATE TABLE IF NOT EXISTS public.messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
    role TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT messages_role_check CHECK (role IN ('user', 'assistant'))
);

-- Document PDF enregistré par son chemin de stockage, jamais par son binaire.
-- Le champ uploaded_by peut devenir NULL si le compte du téléverseur est supprimé.
CREATE TABLE IF NOT EXISTS public.documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    file_name TEXT NOT NULL,
    file_path TEXT NOT NULL,
    category TEXT,
    uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT documents_status_check
        CHECK (status IN ('pending', 'processing', 'ready', 'failed'))
);

-- Fragment d'un document avec son vecteur de 384 dimensions.
-- Le type vector est lu depuis le schéma réel de l'installation existante.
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

    EXECUTE format($sql$
        CREATE TABLE IF NOT EXISTS public.document_chunks (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            document_id UUID NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
            content TEXT NOT NULL,
            embedding %I.vector(384) NOT NULL,
            page_number INTEGER,
            chunk_index INTEGER NOT NULL,
            created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
            CONSTRAINT document_chunks_page_number_check
                CHECK (page_number IS NULL OR page_number >= 1),
            CONSTRAINT document_chunks_chunk_index_check
                CHECK (chunk_index >= 0),
            CONSTRAINT document_chunks_document_chunk_unique
                UNIQUE (document_id, chunk_index)
        )
    $sql$, vector_schema);
END;
$$;

-- Relation entre une réponse et les fragments utilisés comme sources.
-- La contrainte unique empêche plusieurs liens identiques.
CREATE TABLE IF NOT EXISTS public.message_sources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    message_id UUID NOT NULL REFERENCES public.messages(id) ON DELETE CASCADE,
    chunk_id UUID NOT NULL REFERENCES public.document_chunks(id) ON DELETE CASCADE,
    similarity_score DOUBLE PRECISION NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT message_sources_similarity_check
        CHECK (similarity_score BETWEEN -1.0 AND 1.0),
    CONSTRAINT message_sources_message_chunk_unique
        UNIQUE (message_id, chunk_id)
);

-- Index pour accélérer les recherches fréquentes selon les clés étrangères.
CREATE INDEX IF NOT EXISTS idx_conversations_user_id
    ON public.conversations(user_id);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id
    ON public.messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at
    ON public.messages(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_documents_uploaded_by
    ON public.documents(uploaded_by);
CREATE INDEX IF NOT EXISTS idx_documents_status
    ON public.documents(status);
CREATE INDEX IF NOT EXISTS idx_document_chunks_document_id
    ON public.document_chunks(document_id);
CREATE INDEX IF NOT EXISTS idx_message_sources_message_id
    ON public.message_sources(message_id);
CREATE INDEX IF NOT EXISTS idx_message_sources_chunk_id
    ON public.message_sources(chunk_id);

-- Index HNSW utilisant l'opclass du schéma où pgvector est installé.
DO $$
DECLARE
    vector_schema TEXT;
BEGIN
    SELECT n.nspname
    INTO vector_schema
    FROM pg_catalog.pg_extension e
    JOIN pg_catalog.pg_namespace n ON n.oid = e.extnamespace
    WHERE e.extname = 'vector';

    EXECUTE format($sql$
        CREATE INDEX IF NOT EXISTS idx_document_chunks_embedding_cosine
        ON public.document_chunks
        USING hnsw (embedding %I.vector_cosine_ops)
    $sql$, vector_schema);
END;
$$;

-- Active RLS sur chaque table publique manipulée par l'application.
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_chunks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_sources ENABLE ROW LEVEL SECURITY;

