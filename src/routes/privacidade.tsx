import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/legal-page";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/privacidade")({
  head: () =>
    pageHead(
      "Política de Privacidade — Smart Seller",
      "Minuta preliminar da Política de Privacidade do Smart Seller.",
    ),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <LegalPage title="Política de Privacidade">
      <section>
        <h2>1. Dados tratados</h2>
        <p>
          O Smart Seller pode tratar nome, e-mail, telefone, plataformas de afiliados, preferências,
          produtos, links, públicos, conteúdos e registros de uso fornecidos ou gerados na conta.
        </p>
      </section>
      <section>
        <h2>2. Finalidades</h2>
        <p>
          Os dados são utilizados para autenticar o acesso, disponibilizar as funcionalidades,
          personalizar conteúdos, controlar planos e franquias, manter o histórico e proteger a
          plataforma.
        </p>
      </section>
      <section>
        <h2>3. Conteúdo com IA</h2>
        <p>
          Dados do produto, público, canal, link e assinatura podem ser processados pelo serviço de
          inteligência artificial para produzir a mensagem solicitada. Nenhuma geração deve ocorrer
          sem uma ação confirmada pelo usuário.
        </p>
      </section>
      <section>
        <h2>4. Armazenamento e acesso</h2>
        <p>
          Os registros privados são isolados por conta e protegidos por regras de acesso.
          Credenciais e chaves técnicas não devem ser expostas no navegador.
        </p>
      </section>
      <section>
        <h2>5. Compartilhamento</h2>
        <p>
          O compartilhamento em WhatsApp ou Instagram depende de ação do usuário. O Smart Seller não
          afirma que uma publicação foi entregue, lida ou gerou vendas.
        </p>
      </section>
      <section>
        <h2>6. Seus direitos</h2>
        <p>
          O usuário poderá consultar e corrigir seus dados. As funcionalidades de download e
          exclusão definitiva serão disponibilizadas durante a conclusão da V1.
        </p>
      </section>
      <section>
        <h2>7. Comunicações promocionais</h2>
        <p>
          A autorização para comunicações promocionais é opcional, separada do aceite deste
          documento e pode ser alterada nas configurações.
        </p>
      </section>
      <section>
        <h2>8. Revisão desta minuta</h2>
        <p>
          Esta política preliminar precisa de revisão da AvengerCode e das informações finais de
          contato, retenção e operadores antes da publicação comercial.
        </p>
      </section>
    </LegalPage>
  );
}
