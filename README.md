# Screenshot Perfect

Implement exactly the screenshot and nothing else

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/328309ca-cf6d-4bae-8979-111738f5bd95).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```


## Etapa 2 — Catálogo de produtos

A rota autenticada `/produtos` implementa cadastro, edição, exclusão, favoritos, busca, categoria, link de afiliado, loja, preços e upload privado de imagem.

### Aplicação da migração

Antes de testar upload de imagens, aplique `drizzle/migrations/0010_smart_seller_product_images.sql` no banco Supabase conectado ao projeto. A migração cria o bucket privado `product-images` e políticas de Storage restritas ao diretório do usuário autenticado.

### Limites nesta validação

A interface aplica o limite de 4 produtos para usuários com acesso Premium e 2 para usuários gratuitos. Durante a validação gratuita, os benefícios Premium permanecem liberados, sem cobrança ou renovação. A imposição do limite comercial no banco deve ser adicionada a uma função transacional antes de abrir cadastro público em produção.

### Variáveis de ambiente

Não versione `.env`. Configure as variáveis `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY` no ambiente de desenvolvimento/hospedagem.
