-- Integration assertions run inside rollback-only subtransactions.
-- No fixture or changes to an existing profile survive this script.
DO $$
DECLARE
  uid uuid;
  product uuid := gen_random_uuid();
  offer uuid := gen_random_uuid();
  audience uuid := gen_random_uuid();
  generation uuid := gen_random_uuid();
  job uuid := gen_random_uuid();
  item uuid := gen_random_uuid();
  before_profile jsonb;
  before_settings jsonb;
  rejected boolean;
  accepted timestamptz;
BEGIN
  SELECT id INTO uid FROM public.profiles ORDER BY id LIMIT 1;
  IF uid IS NULL THEN RAISE EXCEPTION 'Integration tests require an existing account'; END IF;
  BEGIN
    PERFORM set_config('request.jwt.claim.sub',uid::text,true);
    INSERT INTO public.products(id,user_id,name) VALUES(product,uid,'Fixture de integridade');
    INSERT INTO public.product_links(id,user_id,product_id,original_url) VALUES(offer,uid,product,'https://example.com/integrity');
    INSERT INTO public.audiences(id,user_id,name,category) VALUES(audience,uid,'Fixture de público','Fixture');
    INSERT INTO public.generations(id,user_id,product_id,product_link_id,audience_id,channel,status,idempotency_key) VALUES(generation,uid,product,offer,audience,'whatsapp','succeeded',gen_random_uuid()::text);
    INSERT INTO public.batch_jobs(id,user_id) VALUES(job,uid);
    INSERT INTO public.batch_items(id,user_id,batch_job_id,product_id,product_link_id,audience_id,generation_id,channel,position,status) VALUES(item,uid,job,product,offer,audience,generation,'whatsapp',0,'completed');
    INSERT INTO public.generation_contents(user_id,generation_id,original_titles,original_message,original_cta,current_titles,current_message,current_cta) VALUES(uid,generation,'[]','Mensagem preservada','CTA','[]','Mensagem preservada','CTA');
    DELETE FROM public.product_links WHERE id=offer;
    IF NOT EXISTS(SELECT 1 FROM public.generations WHERE id=generation AND status='succeeded') THEN RAISE EXCEPTION 'Offer deletion refunded consumption'; END IF;
    DELETE FROM public.products WHERE id=product;
    DELETE FROM public.audiences WHERE id=audience;
    IF NOT EXISTS(SELECT 1 FROM public.generations WHERE id=generation AND status='succeeded') OR NOT EXISTS(SELECT 1 FROM public.batch_items WHERE id=item AND user_id=uid AND generation_id=generation) OR NOT EXISTS(SELECT 1 FROM public.generation_contents WHERE generation_id=generation AND current_message='Mensagem preservada') THEN RAISE EXCEPTION 'Catalog deletion erased history'; END IF;
    rejected:=false;
    BEGIN DELETE FROM public.generations WHERE id=generation; EXCEPTION WHEN raise_exception THEN rejected:=true; END;
    IF NOT rejected THEN RAISE EXCEPTION 'Consumption deletion was allowed'; END IF;
    rejected:=false;
    BEGIN UPDATE public.generations SET status='failed' WHERE id=generation; EXCEPTION WHEN raise_exception THEN rejected:=true; END;
    IF NOT rejected THEN RAISE EXCEPTION 'Successful consumption was mutable'; END IF;
    IF (SELECT confdelsetcols FROM pg_constraint WHERE conrelid='public.batch_items'::regclass AND conname='batch_items_generation_id_user_id_fkey') IS DISTINCT FROM ARRAY[(SELECT attnum FROM pg_attribute WHERE attrelid='public.batch_items'::regclass AND attname='generation_id')]::smallint[] THEN RAISE EXCEPTION 'Batch deletion nullifies ownership'; END IF;
    RAISE EXCEPTION USING ERRCODE='P0002', MESSAGE='rollback fixtures';
  EXCEPTION WHEN no_data_found THEN NULL;
  END;
  BEGIN
    PERFORM set_config('request.jwt.claim.sub',uid::text,true);
    SELECT to_jsonb(p) INTO before_profile FROM public.profiles p WHERE id=uid;
    SELECT to_jsonb(s) INTO before_settings FROM public.user_settings s WHERE user_id=uid;
    rejected:=false;
    BEGIN
      DELETE FROM public.user_settings WHERE user_id=uid;
      PERFORM public.save_account_atomic(jsonb_build_object('name','Teste atômico','phone','11999999999','pageName','','presentation','','signature','Não deve persistir','platforms',jsonb_build_array('amazon'),'customPlatforms','[]'::jsonb,'marketing',true));
    EXCEPTION WHEN raise_exception THEN rejected:=true;
    END;
    IF NOT rejected OR (SELECT to_jsonb(p) FROM public.profiles p WHERE id=uid) IS DISTINCT FROM before_profile OR (SELECT to_jsonb(s) FROM public.user_settings s WHERE user_id=uid) IS DISTINCT FROM before_settings THEN RAISE EXCEPTION 'Atomic account rollback failed'; END IF;
    rejected:=false;
    BEGIN PERFORM public.accept_current_documents(true,true,'old','old'); EXCEPTION WHEN raise_exception THEN rejected:=true; END;
    IF NOT rejected THEN RAISE EXCEPTION 'Old document version accepted'; END IF;
    INSERT INTO public.legal_acceptances(user_id,document_type,document_version,accepted_at) VALUES(uid,'terms',public.current_legal_version('terms'),'2000-01-01') ON CONFLICT(user_id,document_type,document_version) DO NOTHING;
    SELECT accepted_at INTO accepted FROM public.legal_acceptances WHERE user_id=uid AND document_type='terms' AND document_version=public.current_legal_version('terms');
    IF accepted='2000-01-01'::timestamptz THEN RAISE EXCEPTION 'Client forged legal acceptance timestamp'; END IF;
    IF has_table_privilege('authenticated','public.profiles','UPDATE') OR has_table_privilege('authenticated','public.legal_acceptances','INSERT') OR has_table_privilege('authenticated','public.subscriptions','UPDATE') OR has_table_privilege('anon','public.profiles','SELECT') THEN RAISE EXCEPTION 'Excess table privileges remain'; END IF;
    IF EXISTS(SELECT 1 FROM public.subscriptions WHERE cancel_at_period_end=false) THEN RAISE EXCEPTION 'Renewal enabled during free validation'; END IF;
    RAISE EXCEPTION USING ERRCODE='P0002', MESSAGE='rollback account fixtures';
  EXCEPTION WHEN no_data_found THEN NULL;
  END;
END $$;
