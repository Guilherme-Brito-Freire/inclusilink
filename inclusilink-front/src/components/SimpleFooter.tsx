import { useState } from "react";

export const SimpleFooter = ({ long }: { long?: boolean }) => {
  const [legalModal, setLegalModal] = useState<"privacidade" | "termos" | "acessibilidade" | null>(null);

  return (
    <>
      <footer className="border-t border-line bg-white">
        <div className="mx-auto max-w-6xl px-6 h-16 flex items-center justify-between text-xs text-muted">
          <span>
            © 2026 InclusiLink. {long ? "Todos os direitos reservados." : "Conectando talentos, criando oportunidades."}
          </span>
          <nav className="flex gap-6" aria-label="Links legais">
            <button
              type="button"
              onClick={() => setLegalModal("privacidade")}
              className="hover:text-brand-blue cursor-pointer"
            >
              {long ? "Política de Privacidade" : "Privacidade"}
            </button>
            <button
              type="button"
              onClick={() => setLegalModal("termos")}
              className="hover:text-brand-blue cursor-pointer"
            >
              Termos de uso
            </button>
            <button
              type="button"
              onClick={() => setLegalModal("acessibilidade")}
              className="font-semibold text-brand-blue hover:underline cursor-pointer"
            >
              Acessibilidade
            </button>
          </nav>
        </div>
      </footer>

      {legalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-line w-full max-w-lg overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-5 border-b border-line flex items-center justify-between bg-surface">
              <h3 className="text-base font-bold text-brand-navy">
                {legalModal === "privacidade" && "Política de Privacidade (LGPD)"}
                {legalModal === "termos" && "Termos de Uso InclusiLink"}
                {legalModal === "acessibilidade" && "Declaração de Acessibilidade Digital"}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="w-8 h-8 rounded-full bg-white border border-line text-ink hover:bg-slate-100 flex items-center justify-center text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-3 text-xs text-ink leading-relaxed">
              {legalModal === "privacidade" && (
                <>
                  <p>
                    O <strong>InclusiLink</strong> tem o compromisso de proteger a privacidade e os dados pessoais de todos os usuários, candidatos e empresas parceiras, em estrita conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018 - LGPD).
                  </p>
                  <p>
                    Dados de acessibilidade e preferências de inclusão informados no perfil são utilizados exclusivamente para fins de conexão afirmativa com oportunidades de emprego e facilitação da rota e entrevista acessível.
                  </p>
                </>
              )}

              {legalModal === "termos" && (
                <>
                  <p>
                    Ao utilizar a plataforma InclusiLink, empresas e profissionais comprometem-se com a promoção ativa de um ecossistema inclusivo, repudiando qualquer prática discriminatória por motivo de deficiência, gênero, raça ou orientação.
                  </p>
                  <p>
                    As empresas parceiras garantem que todas as vagas cadastradas com selo afirmativo oferecem suporte real, adaptações e respeito à legislação de cotas e inclusão no trabalho.
                  </p>
                </>
              )}

              {legalModal === "acessibilidade" && (
                <>
                  <p>
                    Esta aplicação foi desenvolvida sob os padrões internacionais de acessibilidade digital <strong>WCAG 2.1 (Web Content Accessibility Guidelines)</strong> no nível AA.
                  </p>
                  <p>
                    Contempla suporte a leitores de tela semânticos, navegação por teclado, contraste ajustado e cálculo de rotas com filtros de mobilidade reduzida e transporte acessível.
                  </p>
                </>
              )}

              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="w-full mt-4 py-2.5 rounded-xl bg-brand-blue hover:bg-brand-navy text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Entendido e Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
