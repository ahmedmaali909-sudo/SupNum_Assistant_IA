-- Politiques RLS Supabase de SupNum AI.
-- Aucun utilisateur anonyme ne reçoit d'accès aux données publiques.

-- Privilèges SQL de base : aucun accès direct pour les anonymes.
REVOKE ALL ON TABLE
    public.profiles,
    public.conversations,
    public.messages,
    public.documents,
    public.document_chunks,
    public.message_sources
FROM anon;

REVOKE ALL ON TABLE
    public.profiles,
    public.conversations,
    public.messages,
    public.documents,
    public.document_chunks,
    public.message_sources
FROM authenticated;

GRANT ALL ON TABLE
    public.profiles,
    public.conversations,
    public.messages,
    public.documents,
    public.document_chunks,
    public.message_sources
TO service_role;

-- La lecture des profils est limitée au propriétaire.
GRANT SELECT ON TABLE public.profiles TO authenticated;
REVOKE UPDATE ON TABLE public.profiles FROM authenticated;
GRANT UPDATE (full_name, avatar_url) ON TABLE public.profiles TO authenticated;

DROP POLICY IF EXISTS profiles_select_own ON public.profiles;
CREATE POLICY profiles_select_own
ON public.profiles
FOR SELECT
TO authenticated
USING (id = auth.uid());

DROP POLICY IF EXISTS profiles_update_own ON public.profiles;
CREATE POLICY profiles_update_own
ON public.profiles
FOR UPDATE
TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS profiles_service_role ON public.profiles;
CREATE POLICY profiles_service_role
ON public.profiles
FOR ALL
TO service_role
USING (TRUE)
WITH CHECK (TRUE);

-- Les utilisateurs peuvent gérer uniquement leurs propres conversations.
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.conversations TO authenticated;

DROP POLICY IF EXISTS conversations_select_own ON public.conversations;
CREATE POLICY conversations_select_own
ON public.conversations
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

DROP POLICY IF EXISTS conversations_insert_own ON public.conversations;
CREATE POLICY conversations_insert_own
ON public.conversations
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS conversations_update_own ON public.conversations;
CREATE POLICY conversations_update_own
ON public.conversations
FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS conversations_delete_own ON public.conversations;
CREATE POLICY conversations_delete_own
ON public.conversations
FOR DELETE
TO authenticated
USING (user_id = auth.uid());

DROP POLICY IF EXISTS conversations_service_role ON public.conversations;
CREATE POLICY conversations_service_role
ON public.conversations
FOR ALL
TO service_role
USING (TRUE)
WITH CHECK (TRUE);

-- Les utilisateurs peuvent lire les messages de leurs conversations
-- et soumettre uniquement des messages avec le rôle 'user'.
GRANT SELECT, INSERT ON TABLE public.messages TO authenticated;
REVOKE UPDATE, DELETE ON TABLE public.messages FROM authenticated;

DROP POLICY IF EXISTS messages_select_own ON public.messages;
CREATE POLICY messages_select_own
ON public.messages
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.conversations c
        WHERE c.id = messages.conversation_id
          AND c.user_id = auth.uid()
    )
);

DROP POLICY IF EXISTS messages_insert_user ON public.messages;
CREATE POLICY messages_insert_user
ON public.messages
FOR INSERT
TO authenticated
WITH CHECK (
    role = 'user'
    AND EXISTS (
        SELECT 1
        FROM public.conversations c
        WHERE c.id = messages.conversation_id
          AND c.user_id = auth.uid()
    )
);

DROP POLICY IF EXISTS messages_service_role ON public.messages;
CREATE POLICY messages_service_role
ON public.messages
FOR ALL
TO service_role
USING (TRUE)
WITH CHECK (TRUE);

-- Les administrateurs sont les seuls à gérer les documents.
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.documents TO authenticated;

DROP POLICY IF EXISTS documents_admin_all ON public.documents;
CREATE POLICY documents_admin_all
ON public.documents
FOR ALL
TO authenticated
USING (private.is_admin())
WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS documents_service_role ON public.documents;
CREATE POLICY documents_service_role
ON public.documents
FOR ALL
TO service_role
USING (TRUE)
WITH CHECK (TRUE);

-- Les fragments sont réservés aux administrateurs et au backend de confiance.
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.document_chunks TO authenticated;

DROP POLICY IF EXISTS document_chunks_admin_all ON public.document_chunks;
CREATE POLICY document_chunks_admin_all
ON public.document_chunks
FOR ALL
TO authenticated
USING (private.is_admin())
WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS document_chunks_service_role ON public.document_chunks;
CREATE POLICY document_chunks_service_role
ON public.document_chunks
FOR ALL
TO service_role
USING (TRUE)
WITH CHECK (TRUE);

-- Le propriétaire peut lire les sources de ses conversations.
-- Seul le backend de confiance peut créer, modifier ou supprimer ces liens.
GRANT SELECT ON TABLE public.message_sources TO authenticated;
REVOKE INSERT, UPDATE, DELETE ON TABLE public.message_sources FROM authenticated;

DROP POLICY IF EXISTS message_sources_select_own ON public.message_sources;
CREATE POLICY message_sources_select_own
ON public.message_sources
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.messages m
        JOIN public.conversations c
          ON c.id = m.conversation_id
        WHERE m.id = message_sources.message_id
          AND c.user_id = auth.uid()
    )
);

DROP POLICY IF EXISTS message_sources_service_role ON public.message_sources;
CREATE POLICY message_sources_service_role
ON public.message_sources
FOR ALL
TO service_role
USING (TRUE)
WITH CHECK (TRUE);

