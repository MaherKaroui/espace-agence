DROP POLICY IF EXISTS "Read poles" ON public.poles;
DROP POLICY IF EXISTS "Direction manages poles" ON public.poles;

CREATE POLICY "Authorized users can read poles"
ON public.poles
FOR SELECT
TO authenticated
USING (
  (SELECT public.is_staff((SELECT auth.uid())))
  OR (
    actif = true
    AND (SELECT public.has_role((SELECT auth.uid()), 'client'::public.app_role))
  )
  OR EXISTS (
    SELECT 1
    FROM public.dossiers d
    WHERE d.pole_id = poles.id
      AND d.client_id = (SELECT auth.uid())
  )
);

CREATE POLICY "Direction inserts poles"
ON public.poles
FOR INSERT
TO authenticated
WITH CHECK (
  (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
  OR (SELECT public.has_role((SELECT auth.uid()), 'direction'::public.app_role))
);

CREATE POLICY "Direction updates poles"
ON public.poles
FOR UPDATE
TO authenticated
USING (
  (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
  OR (SELECT public.has_role((SELECT auth.uid()), 'direction'::public.app_role))
)
WITH CHECK (
  (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
  OR (SELECT public.has_role((SELECT auth.uid()), 'direction'::public.app_role))
);

CREATE POLICY "Direction deletes poles"
ON public.poles
FOR DELETE
TO authenticated
USING (
  (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
  OR (SELECT public.has_role((SELECT auth.uid()), 'direction'::public.app_role))
);