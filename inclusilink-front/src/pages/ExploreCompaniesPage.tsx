import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MainHeader } from "../components/MainHeader";
import { PageBanner } from "../components/PageBanner";
import { SimpleFooter } from "../components/SimpleFooter";
import { InclusiSpinner } from "../components/feedback/InclusiSpinner";
import { CompanyApiService, type CompanyResponse } from "../services/api/companyService";
import { BriefcaseIcon, CheckCircle, SearchIcon } from "../components/ui/Icons";

export const ExploreCompaniesPage: React.FC = () => {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState<CompanyResponse[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [search, setSearch] = useState<string>("");

  useEffect(() => {
    let isMounted = true;
    const fetchCompanies = async () => {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const data = await CompanyApiService.getAll();
        if (isMounted) {
          setCompanies(data);
        }
      } catch (err: unknown) {
        if (isMounted) {
          const msg =
            err instanceof Error ? err.message : "Falha ao carregar lista de empresas parceiras.";
          setErrorMessage(msg);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchCompanies();
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredCompanies = companies.filter((c) => {
    const term = search.toLowerCase().trim();
    if (!term) return true;
    return (
      c.name.toLowerCase().includes(term) ||
      c.email.toLowerCase().includes(term) ||
      (c.cnpj && c.cnpj.includes(term))
    );
  });

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <MainHeader />
      <PageBanner
        crumbs={["Início", "Empresas", "Empresas Parceiras"]}
        title="Empresas Parceiras Inclusivas"
        subtitle="Conheça as organizações comprometidas com a acessibilidade, diversidade e inclusão de profissionais PCD."
      />

      <main className="flex-1 mx-auto w-full max-w-6xl px-6 py-8 space-y-6">
        {/* Barra de Filtros e Busca */}
        <div className="bg-white rounded-2xl border border-line p-5 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative flex-1 w-full">
            <SearchIcon className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar empresas parceiras por nome, CNPJ ou e-mail..."
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-line bg-surface/40 focus:bg-white focus:outline-hidden focus:border-brand-blue transition-colors"
            />
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto justify-end">
            <span className="text-xs font-semibold text-muted whitespace-nowrap">
              {filteredCompanies.length} empresa(s) encontrada(s)
            </span>
            <button
              type="button"
              onClick={() => navigate("/cadastro-empresa")}
              className="px-4 py-2.5 rounded-xl bg-brand-blue hover:bg-brand-navy text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              + Cadastrar Organização
            </button>
          </div>
        </div>

        {/* Estado de Carregamento */}
        {isLoading && (
          <div className="py-20 flex flex-col items-center justify-center bg-white rounded-2xl border border-line">
            <InclusiSpinner size="lg" label="Carregando empresas parceiras..." showText />
          </div>
        )}

        {/* Estado de Erro */}
        {!isLoading && errorMessage && (
          <div className="p-8 text-center bg-white rounded-2xl border border-line space-y-3">
            <p className="text-sm font-bold text-red-600">{errorMessage}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg bg-brand-blue text-white text-xs font-bold hover:bg-brand-navy cursor-pointer"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {/* Estado Vazio */}
        {!isLoading && !errorMessage && filteredCompanies.length === 0 && (
          <div className="p-12 text-center bg-white rounded-2xl border border-line space-y-3">
            <BriefcaseIcon className="w-10 h-10 text-brand-teal mx-auto" />
            <h3 className="text-base font-bold text-brand-navy">Nenhuma empresa encontrada</h3>
            <p className="text-xs text-muted max-w-md mx-auto">
              Não encontramos nenhuma organização com o filtro aplicado. Cadastre a sua empresa parceira ou tente outro termo de busca.
            </p>
            <button
              type="button"
              onClick={() => setSearch("")}
              className="px-4 py-2 rounded-lg bg-surface border border-line text-xs font-semibold hover:bg-slate-100 cursor-pointer text-ink"
            >
              Limpar busca
            </button>
          </div>
        )}

        {/* Grid de Empresas */}
        {!isLoading && !errorMessage && filteredCompanies.length > 0 && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCompanies.map((company) => {
              const initials = company.name.slice(0, 2).toUpperCase();
              return (
                <div
                  key={company.id}
                  className="bg-white rounded-2xl border border-line p-6 shadow-xs hover:shadow-md hover:border-brand-teal/40 transition-all flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-navy to-brand-blue text-white font-black text-xl flex items-center justify-center shrink-0 shadow-xs">
                        {initials}
                      </div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold border border-emerald-200">
                        <CheckCircle className="w-3.5 h-3.5" /> Verificada
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-extrabold text-brand-navy line-clamp-1">{company.name}</h3>
                      <p className="text-xs text-brand-teal font-medium mt-0.5 truncate">{company.email}</p>
                    </div>

                    <div className="pt-2 border-t border-line/70 grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2 rounded-lg bg-surface">
                        <p className="text-[10px] text-muted font-bold uppercase tracking-wider">CNPJ</p>
                        <p className="font-semibold text-ink truncate mt-0.5">{company.cnpj || "Não informado"}</p>
                      </div>
                      <div className="p-2 rounded-lg bg-surface">
                        <p className="text-[10px] text-muted font-bold uppercase tracking-wider">Equipe</p>
                        <p className="font-semibold text-ink mt-0.5">
                          {company.totalEmployees ?? company.employees?.length ?? 1} colaborador(es)
                        </p>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      navigate(`/empresas/${company.id}`);
                      window.scrollTo({ top: 0 });
                    }}
                    className="w-full py-2.5 rounded-xl bg-brand-sky hover:bg-brand-blue text-brand-blue hover:text-white font-bold text-xs transition-colors cursor-pointer text-center"
                  >
                    Conhecer Empresa & Vagas →
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <SimpleFooter />
    </div>
  );
};

export default ExploreCompaniesPage;
