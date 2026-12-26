import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/legal-page";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/termos")({
  head: () =>
    pageHead(
      "Termos de Uso — Smart Seller",
      "Minuta preliminar dos Termos de Uso do Smart Seller.",
    ),
  component: TermsPage,
});

function TermsPage() {
  return (
    <LegalPage title="Termos de Uso">
      <section>
        <h2>1. Sobre o serviço</h2>
        <p>
          O Smart Seller, sob responsabilidade da AvengerCode, é uma ferramenta de produtividade
          para organizar produtos, links e conteúdos de divulgação. O serviço não garante vendas,
          conversões, comissões ou alcance.
        </p>
      </section>
      <section>
        <h2>2. Sua conta</h2>
        <p>
          Você deve fornecer informações corretas, proteger sua senha e utilizar a conta de acordo
          com a legislação aplicável. Ações realizadas após o seu acesso são de sua
          responsabilidade.
        </p>
      </section>
      <section>
        <h2>3. Conteúdo e divulgação</h2>
        <p>
          A inteligência artificial auxilia na redação, mas toda mensagem deve ser revisada pelo
          usuário. Você é responsável por conferir dados, links, ofertas e adequação ao canal antes
          de compartilhar.
        </p>
        <p>
          O Smart Seller não publica ou envia automaticamente. O compartilhamento depende sempre de
          sua ação.
        </p>
      </section>
      <section>
        <h2>4. Validação gratuita e limites</h2>
        <p>
          Durante a validação do MVP, o acesso às funcionalidades liberadas é gratuito, inclusive
          aos benefícios selecionados para avaliação. Não há cobrança, solicitação de cartão ou
          conversão automática em assinatura paga. A estrutura de planos permanece preparada para
          uma decisão comercial futura da AvengerCode, sem ativação de pagamentos nesta fase.
        </p>
      </section>
      <section>
        <h2>5. Condutas não permitidas</h2>
        <ul>
          <li>Tentar acessar dados de outra pessoa.</li>
          <li>Utilizar o serviço para fraude, spam ou afirmações comerciais falsas.</li>
          <li>Contornar limites, controles de segurança ou proteções da plataforma.</li>
        </ul>
      </section>
      <section>
        <h2>6. Cancelamento e exclusão</h2>
        <p>
          A validação gratuita não possui renovação automática ou cobrança futura programada. Os
          dados permanecem preservados. A solicitação de exclusão definitiva da conta será tratada
          nas configurações quando essa funcionalidade estiver disponível.
        </p>
      </section>
      <section>
        <h2>7. Revisão desta minuta</h2>
        <p>
          Este documento está em fase preliminar de desenvolvimento e não deve ser interpretado como
          a versão jurídica final do serviço.
        </p>
      </section>
    </LegalPage>
  );
}
