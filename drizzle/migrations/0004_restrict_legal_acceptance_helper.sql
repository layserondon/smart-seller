CREATE OR REPLACE FUNCTION public.has_required_legal_acceptances()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.legal_acceptances
    WHERE user_id = (select auth.uid()) AND document_type = 'terms'
  ) AND EXISTS (
    SELECT 1 FROM public.legal_acceptances
    WHERE user_id = (select auth.uid()) AND document_type = 'privacy'
  );
$$;
REVOKE EXECUTE ON FUNCTION public.has_required_legal_acceptances() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_required_legal_acceptances() TO authenticated, service_role;
