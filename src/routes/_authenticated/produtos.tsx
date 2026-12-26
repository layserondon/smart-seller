import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Heart, ImagePlus, Loader2, PackagePlus, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/seo";
import { hasPremiumAccess } from "@/lib/plans";

export const Route = createFileRoute("/_authenticated/produtos")({
  head: () => pageHead("Produtos — Smart Seller", "Cadastre e organize seus produtos afiliados."),
  component: ProductsPage,
});

type Product = {
  id: string; name: string; description: string | null; image_path: string | null;
  is_favorite: boolean; created_at: string;
  link: { id: string; original_url: string; destination_url: string | null; store: string | null; current_price: number | null; previous_price: number | null } | null;
  categories: string[]; imageUrl: string | null;
};
type Draft = { name: string; description: string; url: string; destinationUrl: string; store: string; currentPrice: string; previousPrice: string; category: string };
const emptyDraft: Draft = { name: "", description: "", url: "", destinationUrl: "", store: "", currentPrice: "", previousPrice: "", category: "" };
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function validHttpUrl(value: string) {
  try { const url = new URL(value); return url.protocol === "http:" || url.protocol === "https:"; }
  catch { return false; }
}

function ProductsPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [search, setSearch] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [limit, setLimit] = useState(4);

  const loadProducts = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [{ data: rows, error }, { data: subscription }] = await Promise.all([
        supabase.from("products").select("id,name,description,image_path,is_favorite,created_at").order("created_at", { ascending: false }),
        supabase.from("subscriptions").select("plan,status,trial_ends_at,current_period_end").eq("user_id", user.id).maybeSingle(),
      ]);
      if (error) throw error;
      // Durante a validação gratuita, os benefícios Premium estão liberados; fora dela, o limite gratuito é 2.
      const premium = hasPremiumAccess(subscription ?? null);
      setLimit(premium ? 4 : 2);
      const ids = (rows ?? []).map((item) => item.id);
      const [{ data: links, error: linksError }, { data: joins, error: joinsError }] = ids.length
        ? await Promise.all([
            supabase.from("product_links").select("id,product_id,original_url,destination_url,store,current_price,previous_price").in("product_id", ids),
            supabase.from("product_categories").select("product_id,category_id").in("product_id", ids),
          ])
        : [{ data: [], error: null }, { data: [], error: null }];
      if (linksError) throw linksError;
      if (joinsError) throw joinsError;
      const categoryIds = [...new Set((joins ?? []).map((join) => join.category_id))];
      const { data: categoryRows, error: categoryError } = categoryIds.length
        ? await supabase.from("categories").select("id,name").in("id", categoryIds)
        : { data: [], error: null };
      if (categoryError) throw categoryError;
      const categoryNames = new Map((categoryRows ?? []).map((category) => [category.id, category.name]));
      const mapped = await Promise.all((rows ?? []).map(async (item) => {
        const path = item.image_path;
        const { data: signed } = path ? await supabase.storage.from("product-images").createSignedUrl(path, 3600) : { data: null };
        return {
          ...item,
          link: (links ?? []).find((link) => link.product_id === item.id) ?? null,
          categories: (joins ?? []).filter((join) => join.product_id === item.id).map((join) => categoryNames.get(join.category_id)).filter((name): name is string => Boolean(name)),
          imageUrl: signed?.signedUrl ?? null,
        } satisfies Product;
      }));
      setProducts(mapped);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível carregar os produtos.");
    } finally { setLoading(false); }
  }, [user]);

  useEffect(() => { void loadProducts(); }, [loadProducts]);

  const visibleProducts = useMemo(() => products.filter((product) => {
    const matchesSearch = `${product.name} ${product.description ?? ""} ${product.link?.store ?? ""} ${product.categories.join(" ")}`.toLocaleLowerCase("pt-BR").includes(search.toLocaleLowerCase("pt-BR"));
    return matchesSearch && (!favoritesOnly || product.is_favorite);
  }), [products, search, favoritesOnly]);

  function openCreate() { setEditing(null); setDraft(emptyDraft); setImageFile(null); setDialogOpen(true); }
  function openEdit(product: Product) {
    setEditing(product);
    setDraft({ name: product.name, description: product.description ?? "", url: product.link?.original_url ?? "", destinationUrl: product.link?.destination_url ?? "", store: product.link?.store ?? "", currentPrice: product.link?.current_price?.toString() ?? "", previousPrice: product.link?.previous_price?.toString() ?? "", category: product.categories[0] ?? "" });
    setImageFile(null); setDialogOpen(true);
  }

  async function saveProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || saving) return;
    if (!draft.name.trim()) return toast.error("Informe o nome do produto.");
    if (!validHttpUrl(draft.url.trim())) return toast.error("Informe um link de afiliado válido (http ou https).");
    if (draft.destinationUrl.trim() && !validHttpUrl(draft.destinationUrl.trim())) return toast.error("O link de destino precisa ser uma URL válida.");
    if (imageFile && (! ["image/jpeg", "image/png", "image/webp", "image/gif"].includes(imageFile.type) || imageFile.size > MAX_IMAGE_BYTES)) return toast.error("Escolha uma imagem JPG, PNG, WEBP ou GIF de até 5 MB.");
    const current = draft.currentPrice.trim() ? Number(draft.currentPrice.replace(",", ".")) : null;
    const previous = draft.previousPrice.trim() ? Number(draft.previousPrice.replace(",", ".")) : null;
    if ((current !== null && (!Number.isFinite(current) || current < 0)) || (previous !== null && (!Number.isFinite(previous) || previous < 0))) return toast.error("Informe preços válidos e positivos.");
    setSaving(true);
    try {
      let productId = editing?.id;
      let oldImagePath = editing?.image_path ?? null;
      if (editing) {
        const { error } = await supabase.from("products").update({ name: draft.name.trim(), description: draft.description.trim() || null }).eq("id", editing.id);
        if (error) throw error;
      } else {
        if (products.length >= limit) throw new Error(`Seu limite atual é de ${limit} produtos.`);
        const { data, error } = await supabase.from("products").insert({ user_id: user.id, name: draft.name.trim(), description: draft.description.trim() || null }).select("id").single();
        if (error) throw error;
        productId = data.id;
      }
      if (!productId) throw new Error("Não foi possível identificar o produto.");
      let imagePath = oldImagePath;
      if (imageFile) {
        const extension = imageFile.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
        const nextPath = `${user.id}/${productId}/${crypto.randomUUID()}.${extension}`;
        const { error: uploadError } = await supabase.storage.from("product-images").upload(nextPath, imageFile, { upsert: false, contentType: imageFile.type });
        if (uploadError) throw uploadError;
        imagePath = nextPath;
        const { error: imageError } = await supabase.from("products").update({ image_path: imagePath }).eq("id", productId);
        if (imageError) throw imageError;
        if (oldImagePath) await supabase.storage.from("product-images").remove([oldImagePath]);
      }
      const discount = current !== null && previous !== null && previous > 0 && previous > current
        ? Number((((previous - current) / previous) * 100).toFixed(2))
        : null;
      const linkPayload = { user_id: user.id, product_id: productId, original_url: draft.url.trim(), destination_url: draft.destinationUrl.trim() || null, store: draft.store.trim() || null, current_price: current, previous_price: previous, discount_informed: discount, extraction_status: "manual" as const };
      const existingLink = editing?.link;
      const linkResult = existingLink
        ? await supabase.from("product_links").update(linkPayload).eq("id", existingLink.id)
        : await supabase.from("product_links").insert(linkPayload);
      if (linkResult.error) throw linkResult.error;
      const categoryName = draft.category.trim();
      if (categoryName) {
        const { data: existingCategory, error: categoryLookupError } = await supabase.from("categories").select("id").eq("user_id", user.id).ilike("name", categoryName).maybeSingle();
        if (categoryLookupError) throw categoryLookupError;
        let categoryId = existingCategory?.id;
        if (!categoryId) {
          const { data: created, error: categoryInsertError } = await supabase.from("categories").insert({ user_id: user.id, name: categoryName }).select("id").single();
          if (categoryInsertError) throw categoryInsertError;
          categoryId = created.id;
        }
        const { error: clearCategoryError } = await supabase.from("product_categories").delete().eq("product_id", productId);
        if (clearCategoryError) throw clearCategoryError;
        const { error: joinError } = await supabase.from("product_categories").insert({ user_id: user.id, product_id: productId, category_id: categoryId });
        if (joinError) throw joinError;
      } else if (editing) {
        const { error: clearCategoryError } = await supabase.from("product_categories").delete().eq("product_id", productId);
        if (clearCategoryError) throw clearCategoryError;
      }
      toast.success(editing ? "Produto atualizado." : "Produto cadastrado.");
      setDialogOpen(false);
      await loadProducts();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível salvar o produto.");
    } finally { setSaving(false); }
  }

  async function toggleFavorite(product: Product) {
    const { error } = await supabase.from("products").update({ is_favorite: !product.is_favorite }).eq("id", product.id);
    if (error) toast.error("Não foi possível atualizar o favorito."); else await loadProducts();
  }
  async function deleteProduct(product: Product) {
    if (!window.confirm(`Excluir “${product.name}”? Esta ação não pode ser desfeita.`)) return;
    const { error } = await supabase.from("products").delete().eq("id", product.id);
    if (error) toast.error("Não foi possível excluir o produto."); else {
      if (product.image_path) await supabase.storage.from("product-images").remove([product.image_path]);
      toast.success("Produto excluído."); await loadProducts();
    }
  }

  return <AppShell userName={user?.user_metadata["name"] || user?.email?.split("@")[0] || "Afiliado"}>
    <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 lg:py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Operação · Etapa 2</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">Meus produtos</h1><p className="mt-2 text-sm text-muted-foreground">Organize seus links de afiliado em um só lugar.</p></div>
        <Button onClick={openCreate} disabled={products.length >= limit}><Plus className="mr-2 h-4 w-4"/>Adicionar produto</Button>
      </div>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"/><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por produto, loja ou categoria" className="pl-9"/></div>
        <Button type="button" variant={favoritesOnly ? "default" : "outline"} onClick={() => setFavoritesOnly((value) => !value)}><Heart className="mr-2 h-4 w-4"/>Favoritos</Button>
      </div>
      <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground"><span>{products.length} de {limit} produtos utilizados</span><span>Validação gratuita · sem cobrança</span></div>
      <div className="mt-7">
        {loading ? <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-primary"/></div> : visibleProducts.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{visibleProducts.map((product) => <article key={product.id} className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="relative flex aspect-[16/10] items-center justify-center bg-muted">{product.imageUrl ? <img src={product.imageUrl} alt={product.name} className="h-full w-full object-contain"/> : <PackagePlus className="h-10 w-10 text-muted-foreground/40"/>}<button type="button" aria-label={product.is_favorite ? "Remover dos favoritos" : "Adicionar aos favoritos"} onClick={() => void toggleFavorite(product)} className="absolute right-3 top-3 rounded-full bg-background/90 p-2 shadow"><Heart className={`h-4 w-4 ${product.is_favorite ? "fill-rose-500 text-rose-500" : "text-muted-foreground"}`}/></button></div>
          <div className="p-4"><div className="flex items-start justify-between gap-3"><h2 className="line-clamp-2 font-semibold">{product.name}</h2><span className="shrink-0 text-sm font-semibold">{product.link?.current_price !== null && product.link?.current_price !== undefined ? product.link.current_price.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) : "Preço não informado"}</span></div>
            {product.link?.store ? <p className="mt-1 text-xs text-muted-foreground">{product.link.store}</p> : null}{product.description ? <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{product.description}</p> : null}
            <div className="mt-3 flex flex-wrap gap-1">{product.categories.map((category) => <span key={category} className="rounded-full bg-muted px-2 py-1 text-[10px] text-muted-foreground">{category}</span>)}</div>
            <div className="mt-4 flex items-center justify-between border-t border-border pt-3"><a href={product.link?.destination_url || product.link?.original_url} target="_blank" rel="noreferrer" className="max-w-[55%] truncate text-xs font-semibold text-primary underline">Abrir link</a><div className="flex gap-1"><Button size="icon" variant="ghost" aria-label="Editar produto" onClick={() => openEdit(product)}><Pencil className="h-4 w-4"/></Button><Button size="icon" variant="ghost" aria-label="Excluir produto" onClick={() => void deleteProduct(product)}><Trash2 className="h-4 w-4 text-destructive"/></Button></div></div>
          </div></article>)}</div> : <div className="rounded-2xl border border-dashed border-border px-6 py-16 text-center"><PackagePlus className="mx-auto h-9 w-9 text-muted-foreground/50"/><h2 className="mt-4 font-semibold">{search || favoritesOnly ? "Nenhum produto encontrado" : "Seu catálogo começa aqui"}</h2><p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">{search || favoritesOnly ? "Tente outro termo ou desative o filtro de favoritos." : "Cadastre seu primeiro produto afiliado para começar a organizar suas divulgações."}</p>{!search && !favoritesOnly ? <Button className="mt-5" onClick={openCreate}><Plus className="mr-2 h-4 w-4"/>Cadastrar primeiro produto</Button> : null}</div>}
      </div>
      {products.length >= limit ? <p className="mt-5 text-xs text-muted-foreground">Você atingiu o limite de {limit} produtos desta fase de validação.</p> : null}
    </div>
    {dialogOpen ? <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) setDialogOpen(false); }}><section role="dialog" aria-modal="true" aria-labelledby="product-dialog-title" className="my-6 max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-background p-5 shadow-xl sm:p-7">
      <div className="flex items-start justify-between"><div><h2 id="product-dialog-title" className="text-xl font-semibold">{editing ? "Editar produto" : "Novo produto"}</h2><p className="mt-1 text-sm text-muted-foreground">Os dados podem ser preenchidos manualmente nesta versão.</p></div><Button variant="ghost" size="icon" onClick={() => setDialogOpen(false)} disabled={saving} aria-label="Fechar"><X className="h-4 w-4"/></Button></div>
      <form onSubmit={(event) => void saveProduct(event)} className="mt-6 space-y-4">
        <label className="block space-y-1.5 text-sm font-medium">Nome do produto<Input required maxLength={160} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Ex.: Fone Bluetooth"/></label>
        <label className="block space-y-1.5 text-sm font-medium">Link de afiliado<Input required type="url" value={draft.url} onChange={(e) => setDraft({ ...draft, url: e.target.value })} placeholder="https://..."/></label>
        <div className="grid gap-4 sm:grid-cols-2"><label className="block space-y-1.5 text-sm font-medium">Loja / plataforma<Input maxLength={120} value={draft.store} onChange={(e) => setDraft({ ...draft, store: e.target.value })} placeholder="Ex.: Amazon"/></label><label className="block space-y-1.5 text-sm font-medium">Categoria<Input maxLength={80} value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} placeholder="Ex.: Eletrônicos"/></label></div>
        <div className="grid gap-4 sm:grid-cols-2"><label className="block space-y-1.5 text-sm font-medium">Preço atual (R$)<Input inputMode="decimal" value={draft.currentPrice} onChange={(e) => setDraft({ ...draft, currentPrice: e.target.value })} placeholder="0,00"/></label><label className="block space-y-1.5 text-sm font-medium">Preço anterior (R$)<Input inputMode="decimal" value={draft.previousPrice} onChange={(e) => setDraft({ ...draft, previousPrice: e.target.value })} placeholder="0,00"/></label></div>
        <label className="block space-y-1.5 text-sm font-medium">Link da página do produto (opcional)<Input type="url" value={draft.destinationUrl} onChange={(e) => setDraft({ ...draft, destinationUrl: e.target.value })} placeholder="https://..."/></label>
        <label className="block space-y-1.5 text-sm font-medium">Descrição (opcional)<Textarea rows={3} maxLength={2000} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} placeholder="Características e detalhes do produto"/></label>
        <label className="block space-y-2 text-sm font-medium">Imagem do produto (opcional)<span className="flex items-center gap-3 rounded-lg border border-dashed border-border p-3"><ImagePlus className="h-5 w-5 text-muted-foreground"/><span className="min-w-0 flex-1 text-xs text-muted-foreground">{imageFile?.name ?? "PNG, JPG ou WEBP · máximo 5 MB"}</span><Input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="max-w-[180px] text-xs" onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}/></span></label>
        <div className="flex justify-end gap-2 border-t border-border pt-4"><Button type="button" variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>Cancelar</Button><Button type="submit" disabled={saving}>{saving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/>Salvando</> : editing ? "Salvar alterações" : "Cadastrar produto"}</Button></div>
      </form>
    </section></div> : null}
  </AppShell>;
}
