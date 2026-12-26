-- Etapa 2: armazenamento privado das imagens dos produtos.
-- O caminho obrigatório é: <auth.uid()>/<product_id>/<arquivo>.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('product-images', 'product-images', false, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

DROP POLICY IF EXISTS "Users read own product images" ON storage.objects;
CREATE POLICY "Users read own product images" ON storage.objects
FOR SELECT TO authenticated
USING (
  bucket_id = 'product-images'
  AND (storage.foldername(name))[1] = (select auth.uid())::text
  AND public.has_required_legal_acceptances()
);

DROP POLICY IF EXISTS "Users upload own product images" ON storage.objects;
CREATE POLICY "Users upload own product images" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'product-images'
  AND (storage.foldername(name))[1] = (select auth.uid())::text
  AND public.has_required_legal_acceptances()
);

DROP POLICY IF EXISTS "Users update own product images" ON storage.objects;
CREATE POLICY "Users update own product images" ON storage.objects
FOR UPDATE TO authenticated
USING (
  bucket_id = 'product-images'
  AND (storage.foldername(name))[1] = (select auth.uid())::text
  AND public.has_required_legal_acceptances()
)
WITH CHECK (
  bucket_id = 'product-images'
  AND (storage.foldername(name))[1] = (select auth.uid())::text
  AND public.has_required_legal_acceptances()
);

DROP POLICY IF EXISTS "Users delete own product images" ON storage.objects;
CREATE POLICY "Users delete own product images" ON storage.objects
FOR DELETE TO authenticated
USING (
  bucket_id = 'product-images'
  AND (storage.foldername(name))[1] = (select auth.uid())::text
  AND public.has_required_legal_acceptances()
);

-- Limite comercial protegido também no banco (não depende apenas da interface).
CREATE OR REPLACE FUNCTION public.enforce_product_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  product_limit integer := 2;
  active_premium boolean := false;
  current_count integer := 0;
BEGIN
  IF auth.uid() IS NOT NULL AND auth.uid() <> NEW.user_id THEN
    RAISE EXCEPTION 'Operação não autorizada';
  END IF;

  -- Serializa inclusões simultâneas do mesmo usuário para evitar ultrapassar o limite.
  PERFORM pg_advisory_xact_lock(hashtextextended(NEW.user_id::text, 0));

  SELECT EXISTS (
    SELECT 1 FROM public.subscriptions s
    WHERE s.user_id = NEW.user_id
      AND s.plan = 'premium'
      AND (
        (s.status = 'trialing' AND s.trial_ends_at > now())
        OR (s.status IN ('active', 'cancelled') AND COALESCE(s.current_period_end, s.trial_ends_at) > now())
      )
  ) INTO active_premium;

  IF public.mvp_validation_active() OR active_premium THEN
    product_limit := 4;
  END IF;

  SELECT count(*)::integer INTO current_count
  FROM public.products p
  WHERE p.user_id = NEW.user_id;

  IF current_count >= product_limit THEN
    RAISE EXCEPTION 'Limite de % produtos atingido para esta conta', product_limit
      USING ERRCODE = 'check_violation';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS products_enforce_limit ON public.products;
CREATE TRIGGER products_enforce_limit
BEFORE INSERT ON public.products
FOR EACH ROW EXECUTE FUNCTION public.enforce_product_limit();
REVOKE ALL ON FUNCTION public.enforce_product_limit() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.enforce_product_limit() TO authenticated, service_role;
