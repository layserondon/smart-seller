CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 160),
  description text,
  image_path text,
  is_favorite boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (id, user_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT ALL ON public.products TO service_role;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own products" ON public.products FOR SELECT TO authenticated USING (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());
CREATE POLICY "Users create own products" ON public.products FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());
CREATE POLICY "Users update own products" ON public.products FOR UPDATE TO authenticated USING (user_id = (select auth.uid()) AND public.has_required_legal_acceptances()) WITH CHECK (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());
CREATE POLICY "Users delete own products" ON public.products FOR DELETE TO authenticated USING (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());

CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 80),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (id, user_id),
  UNIQUE (user_id, name)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.categories TO authenticated;
GRANT ALL ON public.categories TO service_role;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own categories" ON public.categories FOR SELECT TO authenticated USING (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());
CREATE POLICY "Users create own categories" ON public.categories FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());
CREATE POLICY "Users update own categories" ON public.categories FOR UPDATE TO authenticated USING (user_id = (select auth.uid()) AND public.has_required_legal_acceptances()) WITH CHECK (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());
CREATE POLICY "Users delete own categories" ON public.categories FOR DELETE TO authenticated USING (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());

CREATE TABLE public.audiences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 100),
  category text NOT NULL CHECK (length(btrim(category)) BETWEEN 1 AND 80),
  description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (id, user_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.audiences TO authenticated;
GRANT ALL ON public.audiences TO service_role;
ALTER TABLE public.audiences ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own audiences" ON public.audiences FOR SELECT TO authenticated USING (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());
CREATE POLICY "Users create own audiences" ON public.audiences FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());
CREATE POLICY "Users update own audiences" ON public.audiences FOR UPDATE TO authenticated USING (user_id = (select auth.uid()) AND public.has_required_legal_acceptances()) WITH CHECK (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());
CREATE POLICY "Users delete own audiences" ON public.audiences FOR DELETE TO authenticated USING (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());

CREATE TABLE public.groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 80),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (id, user_id),
  UNIQUE (user_id, name)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.groups TO authenticated;
GRANT ALL ON public.groups TO service_role;
ALTER TABLE public.groups ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own groups" ON public.groups FOR SELECT TO authenticated USING (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());
CREATE POLICY "Users create own groups" ON public.groups FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());
CREATE POLICY "Users update own groups" ON public.groups FOR UPDATE TO authenticated USING (user_id = (select auth.uid()) AND public.has_required_legal_acceptances()) WITH CHECK (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());
CREATE POLICY "Users delete own groups" ON public.groups FOR DELETE TO authenticated USING (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());

CREATE TABLE public.product_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_id uuid NOT NULL,
  original_url text NOT NULL CHECK (length(original_url) BETWEEN 8 AND 4096 AND original_url ~ '^https?://'),
  destination_url text CHECK (destination_url IS NULL OR (length(destination_url) <= 4096 AND destination_url ~ '^https?://')),
  store text,
  current_price numeric(14,2) CHECK (current_price IS NULL OR current_price >= 0),
  previous_price numeric(14,2) CHECK (previous_price IS NULL OR previous_price >= 0),
  discount_informed numeric(5,2) CHECK (discount_informed IS NULL OR discount_informed BETWEEN 0 AND 100),
  data_source text,
  extraction_status text NOT NULL DEFAULT 'manual' CHECK (extraction_status IN ('manual', 'success', 'failed')),
  extracted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (id, user_id),
  UNIQUE (id, product_id, user_id),
  FOREIGN KEY (product_id, user_id) REFERENCES public.products(id, user_id) ON DELETE CASCADE
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_links TO authenticated;
GRANT ALL ON public.product_links TO service_role;
ALTER TABLE public.product_links ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own product links" ON public.product_links FOR SELECT TO authenticated USING (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());
CREATE POLICY "Users create own product links" ON public.product_links FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());
CREATE POLICY "Users update own product links" ON public.product_links FOR UPDATE TO authenticated USING (user_id = (select auth.uid()) AND public.has_required_legal_acceptances()) WITH CHECK (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());
CREATE POLICY "Users delete own product links" ON public.product_links FOR DELETE TO authenticated USING (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());

CREATE TABLE public.product_categories (
  product_id uuid NOT NULL,
  category_id uuid NOT NULL,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (product_id, category_id),
  FOREIGN KEY (product_id, user_id) REFERENCES public.products(id, user_id) ON DELETE CASCADE,
  FOREIGN KEY (category_id, user_id) REFERENCES public.categories(id, user_id) ON DELETE CASCADE
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_categories TO authenticated;
GRANT ALL ON public.product_categories TO service_role;
ALTER TABLE public.product_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own product categories" ON public.product_categories FOR SELECT TO authenticated USING (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());
CREATE POLICY "Users create own product categories" ON public.product_categories FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());
CREATE POLICY "Users update own product categories" ON public.product_categories FOR UPDATE TO authenticated USING (user_id = (select auth.uid()) AND public.has_required_legal_acceptances()) WITH CHECK (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());
CREATE POLICY "Users delete own product categories" ON public.product_categories FOR DELETE TO authenticated USING (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());

CREATE TABLE public.group_memberships (
  group_id uuid NOT NULL,
  audience_id uuid NOT NULL,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (group_id, audience_id),
  FOREIGN KEY (group_id, user_id) REFERENCES public.groups(id, user_id) ON DELETE CASCADE,
  FOREIGN KEY (audience_id, user_id) REFERENCES public.audiences(id, user_id) ON DELETE CASCADE
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.group_memberships TO authenticated;
GRANT ALL ON public.group_memberships TO service_role;
ALTER TABLE public.group_memberships ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own group memberships" ON public.group_memberships FOR SELECT TO authenticated USING (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());
CREATE POLICY "Users create own group memberships" ON public.group_memberships FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());
CREATE POLICY "Users update own group memberships" ON public.group_memberships FOR UPDATE TO authenticated USING (user_id = (select auth.uid()) AND public.has_required_legal_acceptances()) WITH CHECK (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());
CREATE POLICY "Users delete own group memberships" ON public.group_memberships FOR DELETE TO authenticated USING (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());

CREATE TABLE public.generations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_id uuid NOT NULL,
  product_link_id uuid NOT NULL,
  audience_id uuid NOT NULL,
  channel text NOT NULL CHECK (channel IN ('whatsapp', 'instagram')),
  status text NOT NULL DEFAULT 'reserved' CHECK (status IN ('reserved', 'processing', 'succeeded', 'failed', 'cancelled')),
  idempotency_key text NOT NULL CHECK (length(idempotency_key) BETWEEN 16 AND 160),
  error_code text,
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  UNIQUE (id, user_id),
  UNIQUE (user_id, idempotency_key),
  FOREIGN KEY (product_id, user_id) REFERENCES public.products(id, user_id) ON DELETE CASCADE,
  FOREIGN KEY (product_link_id, product_id, user_id) REFERENCES public.product_links(id, product_id, user_id) ON DELETE CASCADE,
  FOREIGN KEY (audience_id, user_id) REFERENCES public.audiences(id, user_id) ON DELETE CASCADE
);
GRANT SELECT ON public.generations TO authenticated;
GRANT ALL ON public.generations TO service_role;
ALTER TABLE public.generations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own generations" ON public.generations FOR SELECT TO authenticated USING (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());

CREATE TABLE public.generation_contents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  generation_id uuid NOT NULL UNIQUE,
  original_titles jsonb NOT NULL CHECK (jsonb_typeof(original_titles) = 'array'),
  original_message text NOT NULL,
  original_cta text NOT NULL,
  current_titles jsonb NOT NULL CHECK (jsonb_typeof(current_titles) = 'array'),
  current_message text NOT NULL,
  current_cta text NOT NULL,
  edited_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (id, user_id),
  FOREIGN KEY (generation_id, user_id) REFERENCES public.generations(id, user_id) ON DELETE CASCADE
);
GRANT SELECT, UPDATE ON public.generation_contents TO authenticated;
GRANT ALL ON public.generation_contents TO service_role;
ALTER TABLE public.generation_contents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own generation contents" ON public.generation_contents FOR SELECT TO authenticated USING (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());
CREATE POLICY "Users edit own generation contents" ON public.generation_contents FOR UPDATE TO authenticated USING (user_id = (select auth.uid()) AND public.has_required_legal_acceptances()) WITH CHECK (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());

CREATE TABLE public.batch_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'queued', 'processing', 'paused', 'completed', 'cancelled', 'failed')),
  sort_by text NOT NULL DEFAULT 'product' CHECK (sort_by IN ('product', 'audience', 'channel')),
  estimated_generations integer NOT NULL DEFAULT 0 CHECK (estimated_generations >= 0),
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (id, user_id)
);
GRANT SELECT ON public.batch_jobs TO authenticated;
GRANT ALL ON public.batch_jobs TO service_role;
ALTER TABLE public.batch_jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own batch jobs" ON public.batch_jobs FOR SELECT TO authenticated USING (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());

CREATE TABLE public.batch_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  batch_job_id uuid NOT NULL,
  product_id uuid NOT NULL,
  product_link_id uuid NOT NULL,
  audience_id uuid NOT NULL,
  generation_id uuid,
  channel text NOT NULL CHECK (channel IN ('whatsapp', 'instagram')),
  position integer NOT NULL CHECK (position >= 0),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reserved', 'processing', 'completed', 'failed', 'cancelled')),
  error_code text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (id, user_id),
  UNIQUE (batch_job_id, position),
  FOREIGN KEY (batch_job_id, user_id) REFERENCES public.batch_jobs(id, user_id) ON DELETE CASCADE,
  FOREIGN KEY (product_id, user_id) REFERENCES public.products(id, user_id) ON DELETE CASCADE,
  FOREIGN KEY (product_link_id, product_id, user_id) REFERENCES public.product_links(id, product_id, user_id) ON DELETE CASCADE,
  FOREIGN KEY (audience_id, user_id) REFERENCES public.audiences(id, user_id) ON DELETE CASCADE,
  FOREIGN KEY (generation_id, user_id) REFERENCES public.generations(id, user_id) ON DELETE SET NULL
);
GRANT SELECT ON public.batch_items TO authenticated;
GRANT ALL ON public.batch_items TO service_role;
ALTER TABLE public.batch_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own batch items" ON public.batch_items FOR SELECT TO authenticated USING (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());

CREATE TABLE public.shares (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  generation_content_id uuid NOT NULL,
  channel text NOT NULL CHECK (channel IN ('whatsapp', 'instagram')),
  status text NOT NULL DEFAULT 'initiated' CHECK (status = 'initiated'),
  initiated_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (generation_content_id, user_id) REFERENCES public.generation_contents(id, user_id) ON DELETE CASCADE
);
GRANT SELECT, INSERT ON public.shares TO authenticated;
GRANT ALL ON public.shares TO service_role;
ALTER TABLE public.shares ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own shares" ON public.shares FOR SELECT TO authenticated USING (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());
CREATE POLICY "Users record own shares" ON public.shares FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()) AND public.has_required_legal_acceptances());

CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('quota_near_limit', 'trial_ending', 'subscription_expiring', 'import_failed', 'operation')),
  title text NOT NULL,
  body text NOT NULL,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.notifications TO authenticated;
GRANT UPDATE (read_at) ON public.notifications TO authenticated;
GRANT ALL ON public.notifications TO service_role;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own notifications" ON public.notifications FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Users mark own notifications read" ON public.notifications FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));

CREATE TRIGGER products_set_updated_at BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER categories_set_updated_at BEFORE UPDATE ON public.categories FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER audiences_set_updated_at BEFORE UPDATE ON public.audiences FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER groups_set_updated_at BEFORE UPDATE ON public.groups FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER product_links_set_updated_at BEFORE UPDATE ON public.product_links FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER generation_contents_set_updated_at BEFORE UPDATE ON public.generation_contents FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER batch_jobs_set_updated_at BEFORE UPDATE ON public.batch_jobs FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER batch_items_set_updated_at BEFORE UPDATE ON public.batch_items FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX products_user_created_idx ON public.products (user_id, created_at DESC);
CREATE INDEX products_user_favorite_idx ON public.products (user_id, is_favorite, created_at DESC);
CREATE INDEX categories_user_name_idx ON public.categories (user_id, name);
CREATE INDEX audiences_user_created_idx ON public.audiences (user_id, created_at DESC);
CREATE INDEX groups_user_name_idx ON public.groups (user_id, name);
CREATE INDEX product_links_user_created_idx ON public.product_links (user_id, created_at DESC);
CREATE INDEX product_links_product_idx ON public.product_links (product_id, created_at DESC);
CREATE INDEX product_links_store_idx ON public.product_links (user_id, store);
CREATE INDEX product_categories_category_idx ON public.product_categories (category_id, product_id);
CREATE INDEX product_categories_user_idx ON public.product_categories (user_id, created_at DESC);
CREATE INDEX group_memberships_audience_idx ON public.group_memberships (audience_id, group_id);
CREATE INDEX group_memberships_user_idx ON public.group_memberships (user_id, created_at DESC);
CREATE INDEX generations_user_created_idx ON public.generations (user_id, created_at DESC);
CREATE INDEX generations_product_idx ON public.generations (product_id, created_at DESC);
CREATE INDEX generations_link_idx ON public.generations (product_link_id, created_at DESC);
CREATE INDEX generations_audience_idx ON public.generations (audience_id, created_at DESC);
CREATE INDEX generation_contents_user_created_idx ON public.generation_contents (user_id, created_at DESC);
CREATE INDEX batch_jobs_user_created_idx ON public.batch_jobs (user_id, created_at DESC);
CREATE INDEX batch_items_user_idx ON public.batch_items (user_id, created_at DESC);
CREATE INDEX batch_items_product_idx ON public.batch_items (product_id, position);
CREATE INDEX batch_items_link_idx ON public.batch_items (product_link_id, position);
CREATE INDEX batch_items_audience_idx ON public.batch_items (audience_id, position);
CREATE INDEX batch_items_generation_idx ON public.batch_items (generation_id);
CREATE INDEX shares_user_initiated_idx ON public.shares (user_id, initiated_at DESC);
CREATE INDEX shares_content_idx ON public.shares (generation_content_id, initiated_at DESC);
CREATE INDEX notifications_user_created_idx ON public.notifications (user_id, created_at DESC);
CREATE INDEX notifications_user_unread_idx ON public.notifications (user_id, created_at DESC) WHERE read_at IS NULL;
