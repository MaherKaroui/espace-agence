-- Suivi des demandes d'extension NDA & UAI des centres de formation
-- (reprend le classeur « Suivi_Extensions_NDA_UAI.xlsx »). Réservé à l'équipe.

CREATE TABLE IF NOT EXISTS public.suivi_extensions_nda_uai (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  centre TEXT NOT NULL CHECK (btrim(centre) <> ''),
  date_demande_nda DATE,
  extension_nda TEXT CHECK (extension_nda IN ('OUI', 'NON', 'EN COURS', 'Pas Besoin')),
  date_demande_uai DATE,
  extension_uai TEXT CHECK (extension_uai IN ('OUI', 'NON', 'EN COURS', 'Pas Besoin')),
  statut_global TEXT CHECK (statut_global IN ('OK', 'PAS OK', 'EN ATTENTE')),
  observations TEXT,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.suivi_extensions_nda_uai TO authenticated;
GRANT ALL ON public.suivi_extensions_nda_uai TO service_role;

ALTER TABLE public.suivi_extensions_nda_uai ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "suivi_nda_uai staff full access" ON public.suivi_extensions_nda_uai;
CREATE POLICY "suivi_nda_uai staff full access"
ON public.suivi_extensions_nda_uai FOR ALL TO authenticated
USING (public.is_staff(auth.uid()))
WITH CHECK (public.is_staff(auth.uid()));

CREATE INDEX IF NOT EXISTS idx_suivi_nda_uai_date ON public.suivi_extensions_nda_uai(date_demande_nda);

DROP TRIGGER IF EXISTS trg_suivi_nda_uai_updated_at ON public.suivi_extensions_nda_uai;
CREATE TRIGGER trg_suivi_nda_uai_updated_at BEFORE UPDATE ON public.suivi_extensions_nda_uai
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
