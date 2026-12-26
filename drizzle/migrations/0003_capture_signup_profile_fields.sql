CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, phone)
  VALUES (
    NEW.id,
    NULLIF(btrim(COALESCE(NEW.raw_user_meta_data ->> 'name', NEW.raw_user_meta_data ->> 'full_name', '')), ''),
    NULLIF(left(btrim(COALESCE(NEW.raw_user_meta_data ->> 'phone', '')), 30), '')
  );

  INSERT INTO public.user_settings (user_id) VALUES (NEW.id);
  INSERT INTO public.subscriptions (user_id) VALUES (NEW.id);

  INSERT INTO public.user_platforms (user_id, platform_key)
  SELECT NEW.id, platform.value
  FROM jsonb_array_elements_text(
    CASE
      WHEN jsonb_typeof(NEW.raw_user_meta_data -> 'platforms') = 'array'
      THEN NEW.raw_user_meta_data -> 'platforms'
      ELSE '[]'::jsonb
    END
  ) AS platform(value)
  WHERE platform.value IN ('shopee', 'amazon', 'mercado_livre', 'magalu', 'aliexpress', 'tiktok_shop')
  ON CONFLICT DO NOTHING;

  INSERT INTO public.user_platforms (user_id, platform_key, custom_name)
  SELECT NEW.id, 'other', left(btrim(platform.value), 80)
  FROM (
    SELECT value
    FROM jsonb_array_elements_text(
      CASE
        WHEN jsonb_typeof(NEW.raw_user_meta_data -> 'custom_platforms') = 'array'
        THEN NEW.raw_user_meta_data -> 'custom_platforms'
        ELSE '[]'::jsonb
      END
    ) AS custom_platform(value)
    WHERE length(btrim(custom_platform.value)) BETWEEN 1 AND 80
    LIMIT 10
  ) AS platform
  ON CONFLICT DO NOTHING;

  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO service_role;
