export const SimpleFooter = ({ long }: { long?: boolean }) => (
  <footer className="border-t border-line bg-white">
    <div className="mx-auto max-w-6xl px-6 h-16 flex items-center justify-between text-xs text-muted">
      <span>
        © 2026 InclusiLink. {long ? "Todos os direitos reservados." : "Conectando talentos, criando oportunidades."}
      </span>
      <nav className="flex gap-6" aria-label="Links legais">
        <a href="#" className="hover:text-brand-blue">
          {long ? "Política de Privacidade" : "Privacidade"}
        </a>
        <a href="#" className="hover:text-brand-blue">
          Termos de uso
        </a>
        <a href="#" className="font-semibold text-brand-blue">
          Acessibilidade
        </a>
      </nav>
    </div>
  </footer>
);
