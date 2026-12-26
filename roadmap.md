# Roadmap

- [x] Etapa 1 — Fundação: projeto, Lovable Cloud, 18 tabelas com RLS, autenticação, aceite legal, painel, configurações e temas; testes de navegação, conta e isolamento realizados.
- [x] Correções da Fundação: histórico/consumo, aceites vigentes, relação batch/generation e cancelamento.
- [x] Correções da Fundação: configurações atômicas, menor privilégio, cadastro consistente, logout e recuperação; testes.
- [x] Aplicar validação gratuita: cobrança desligada, sem ofertas, cartões ou conversão automática; preservar planos futuros.
- [ ] Obter validação das correções da Etapa 1 antes de iniciar a Etapa 2 — Produtos.
- [ ] Etapas 2 a 7: produtos, IA, divulgação, Esteira Inteligente, monetização e finalização; cada etapa aguarda validação da anterior.
- [ ] Antes da publicação comercial: receber textos legais definitivos e contato real da central de ajuda; validar Google e e-mails de confirmação/recuperação com o proprietário.


## Etapa 2 — Catálogo de produtos (implementação inicial)
- [x] Rota autenticada de produtos
- [x] Cadastro e edição de dados e links de afiliado
- [x] Preço atual, preço anterior e cálculo do desconto informado
- [x] Categoria por produto, favoritos, busca e filtro
- [x] Exclusão de produtos
- [x] Upload de imagem para bucket privado com política por usuário
- [x] Limite de produtos validado na interface e por trigger no banco
- [ ] Aplicar migração 0010 no Supabase conectado
- [ ] Validar operações com duas contas distintas e testar build completo
- [ ] Automatizar extração de metadados de páginas (não incluído nesta entrega)
