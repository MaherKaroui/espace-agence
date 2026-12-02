-- Fiche client : prestations réalisées ajoutées à la main par l'équipe
-- (complète ce qui est déduit automatiquement des dossiers, tâches, documents, RDV).
-- Mêmes droits que client_notes : périmètre de pôles, auteur ou admin pour modifier.

CREATE TABLE IF NOT EXISTS public.client_prestations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  dossier_id UUID REFERENCES public.dossiers(id) ON DELETE SET NULL,
  date_realisation DATE NOT NULL DEFAULT CURRENT_DATE,
  libelle TEXT NOT NULL CHECK (btrim(libelle) <> ''),
  detail TEXT,
  author_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS client_prestations_client_idx ON public.client_prestations(client_id, date_realisation DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.client_prestations TO authenticated;
GRANT ALL ON public.client_prestations TO service_role;

ALTER TABLE public.client_prestations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "client_prestations_select_scope" ON public.client_prestations;
CREATE POLICY "client_prestations_select_scope"
  ON public.client_prestations FOR SELECT TO authenticated
  USING (public.client_in_scope(auth.uid(), client_id));

DROP POLICY IF EXISTS "client_prestations_insert_scope" ON public.client_prestations;
CREATE POLICY "client_prestations_insert_scope"
  ON public.client_prestations FOR INSERT TO authenticated
  WITH CHECK (author_id = auth.uid() AND public.client_in_scope(auth.uid(), client_id));

DROP POLICY IF EXISTS "client_prestations_update_scope" ON public.client_prestations;
CREATE POLICY "client_prestations_update_scope"
  ON public.client_prestations FOR UPDATE TO authenticated
  USING (public.client_in_scope(auth.uid(), client_id) AND (author_id = auth.uid() OR public.has_role(auth.uid(), 'admin')))
  WITH CHECK (public.client_in_scope(auth.uid(), client_id));

DROP POLICY IF EXISTS "client_prestations_delete_scope" ON public.client_prestations;
CREATE POLICY "client_prestations_delete_scope"
  ON public.client_prestations FOR DELETE TO authenticated
  USING (public.client_in_scope(auth.uid(), client_id) AND (author_id = auth.uid() OR public.has_role(auth.uid(), 'admin')));

DROP TRIGGER IF EXISTS trg_client_prestations_updated_at ON public.client_prestations;
CREATE TRIGGER trg_client_prestations_updated_at BEFORE UPDATE ON public.client_prestations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
