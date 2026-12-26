# Etapa 1 — Fundação do Smart Seller

## Entrega

Aplicativo web com identidade visual verde profundo e lima, temas claro e escuro, telas de acesso por e-mail e Google, cadastro, confirmação de e-mail, recuperação e redefinição de senha, aceite legal após sessão, painel inicial e configurações de perfil comercial e plataformas.

Lovable Cloud conectado. Foram criadas 18 tabelas privadas com grants, RLS e índices. A criação de contas gera automaticamente perfil, preferências e assinatura Gratuito. Produtos, públicos e conteúdos exigem aceite de Termos e Privacidade.

## Arquivos

- Páginas: `src/routes/index.tsx`, `auth.tsx`, `cadastro.tsx`, `recuperar-senha.tsx`, `reset-password.tsx`, `termos.tsx`, `privacidade.tsx`, `_authenticated/route.tsx`, `_authenticated/boas-vindas.tsx`, `_authenticated/dashboard.tsx`, `_authenticated/configuracoes.tsx`.
- Estrutura: `src/routes/__root.tsx`, `src/styles.css`, `src/start.ts`, `public/favicon.svg`.
- Interface: `src/components/brand.tsx`, `auth-layout.tsx`, `google-button.tsx`, `theme-toggle.tsx`, `app-shell.tsx`, `account-settings-form.tsx`, `legal-page.tsx`, `route-error.tsx`.
- Regras: `src/lib/auth.tsx`, `theme.tsx`, `account.functions.ts`, `account-queries.ts`, `account-schema.ts`, `auth-errors.ts`, `platforms.ts`, `plans.ts`, `legal.ts`, `seo.ts`.
- Banco: `drizzle/migrations/0000_create_account_foundation.sql` a `0005_validate_account_fields.sql`, arquivos gerados pelas ferramentas.
- Testes: `src/test/foundation-rules.test.ts`, `src/test/app-routing.test.tsx`.
- Configuração: dependências, integração Cloud, arquivo de ambiente público e exclusão dos arquivos gerados da análise de estilo.

## Tabelas

`profiles`, `user_settings`, `user_platforms`, `subscriptions`, `legal_acceptances`, `products`, `categories`, `audiences`, `groups`, `product_links`, `product_categories`, `group_memberships`, `generations`, `generation_contents`, `batch_jobs`, `batch_items`, `shares`, `notifications`.

## Funções

- `handle_new_user`: cria registros iniciais e recebe dados de cadastro.
- `set_updated_at`: atualiza datas de edição.
- `has_required_legal_acceptances`: consulta aceites com os privilégios do próprio usuário.
- `getDashboard`, `getAccountSettings`, `saveAccount`: operações autenticadas no servidor com validação de conta; o salvamento valida os campos recebidos.
- Regras auxiliares de plano, franquia exibida e aceite.

## Verificações realizadas

- Oito testes automatizados passaram: rotas, aceites, limites 5/100, trial, expiração e validação de perfil.
- Navegador: acesso, cadastro com plataforma personalizada, recuperação pública, rejeição de reset sem token, bloqueio de visitante, termos, tema e formato de celular.
- Contas temporárias, não a conta do proprietário: aceite, painel real vazio, salvamento de nome e assinatura com recarga, logout e impedimento de novo acesso protegido.
- API com duas contas temporárias: leitura própria permitida; leitura e edição cruzadas bloqueadas; tentativa de alterar assinatura não mudou o plano; leitura anônima bloqueada.
- Auditoria do banco sem apontamentos; as 18 tabelas têm RLS.
- Análise de código sem erros, com avisos de atualização rápida dos componentes.

## Problemas corrigidos

Tipagem de tema e dados opcionais, índices ausentes, privilégio elevado desnecessário da função de aceite, guarda de sessão antes do carregamento, limpeza do cache ao sair e validação de perfil no servidor.

## Pendências e riscos

- O fluxo real do Google e a entrega de e-mails de confirmação e recuperação não foram concluídos com o proprietário. As sessões temporárias verificam conta e acesso, mas não substituem esses testes.
- Termos e Política são minutas produzidas para esta etapa, identificadas como preliminares; precisam de conteúdo definitivo e revisão da AvengerCode antes da publicação comercial.
- Conta nativa, PWA, IA, extração de produtos, pagamentos, trial efetivo, quota de geração, exclusão de conta e exportação ainda não foram entregues. Pertencem às etapas posteriores aprovadas, sem afirmação de integração concluída.
- Configurações agora são salvas em transação única, com validação no servidor e no banco.
- O painel nesta etapa usa dados reais e contagens, sem demonstrações fictícias. Os recursos futuros estão identificados e não operacionais.

## Próxima etapa

Validar esta entrega com o proprietário antes de iniciar a Etapa 2 — Produtos.

## Correções aprovadas e validação gratuita

- Mantidas as 18 tabelas e os dados existentes; vínculos históricos de gerações e itens são validados na criação e sobrevivem à exclusão de produtos, ofertas e públicos.
- Gerações bem-sucedidas não podem perder seu estado, data ou identidade nem ser excluídas enquanto a conta existe. Exclusão integral da conta continua uma decisão separada de privacidade.
- Corrigida a referência de batch_items: a eventual desvinculação limpa apenas generation_id, nunca user_id. O histórico e o consumo não são apagados por exclusão de catálogo.
- Aceites exigem a versão vigente de ambos os documentos e recebem data do banco. Minuta atual: 2026-12-22.preliminar. Aceites anteriores permanecem no histórico e não liberam a nova versão.
- Nome, telefone e ao menos uma plataforma são necessários na conclusão cadastral para e-mail e Google. Configurações usam uma única transação owner-scoped com validação de campos nos dois lados.
- Escritas diretas em perfil, plataformas, assinatura de plano e aceites foram revogadas. Tema, edição do conteúdo atual, compartilhamento iniciado e leitura de notificações mantêm permissões específicas necessárias.
- Duas funções transacionais SECURITY DEFINER são intencionalmente acessíveis ao usuário autenticado: derivam auth.uid(), não recebem proprietário nem plano e possuem search_path fixo. O linter sinaliza essa escolha; não é uma ausência de verificação de proprietário.
- Cancelamento comercial futuro mantém benefícios até a data de fim contratual ou do teste, sem renovação. A validação atual é gratuita e independe da assinatura comercial: benefícios Premium completos, sem preços, cartão, checkout ou conversão automática.
- Cobrança está bloqueada no banco durante a validação, com cancel_at_period_end verdadeiro e rejeição de referências de cobrança. Nenhum provedor de pagamento foi ativado.
- Logout trata falhas sem navegar como se a saída tivesse ocorrido; recuperação exige evento de recuperação e sessão, revalida usuário e trata falhas de conexão.

### Testes das correções

- 22 testes automatizados passaram, incluindo versões legais, cadastro completo, cancelamento pago/trial, renovação desativada, acesso gratuito, logout e recuperação.
- src/test/foundation-database.sql passou via migration de verificação, com subtransações revertidas: preservação do consumo após exclusões, conteúdo e itens preservados, bloqueio de alteração/exclusão do consumo, rollback após falha de configuração, rejeição de versão antiga e data de aceite controlada pelo banco.
- Navegador com conta temporária: conta incompleta direcionada a Boas-vindas, salvamento de perfil e plataformas, aceites atuais, painel gratuito, rejeição de telefone inválido com dados preservados após recarga, logout e bloqueio de retorno, marcador falso de recuperação rejeitado.
- Build/typecheck da plataforma aprovado. Verificação básica de segurança sem apontamentos; análise profunda anterior não cobre estas novas alterações.
- Atualização da dependência indireta semver para versões corrigidas, sem alteração dos recursos.

### Pendências e limites

- Google real e entrega dos e-mails, expiração/reutilização de links e nova senha ainda precisam de validação com caixa de entrada controlada pelo proprietário.
- Textos legais continuam preliminares e exigem revisão final da AvengerCode.
- Sem produtos, IA, pagamentos ou execução da Esteira implementados. Reserva concorrente de franquia será testada na fase de IA, não é entregue pela contagem do painel.
- Monetização futura exige autorização comercial e reconfiguração explícita do modo gratuito; contas nunca são convertidas automaticamente.
- Nenhuma alteração de consumo pode recuperar gerações que tenham sido apagadas antes destas proteções.
- Etapa 2 permanece bloqueada até aprovação explícita.
