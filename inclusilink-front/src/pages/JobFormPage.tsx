import { useState, useEffect } from "react";
import { MainHeader } from "../components/MainHeader";
import { PageBanner } from "../components/PageBanner";
import { SimpleFooter } from "../components/SimpleFooter";
import { InclusiSpinner } from "../components/feedback/InclusiSpinner";
import { Field, TextInput } from "../components/ui/FormElements";
import {
  AccessIcon,
  BuildingIcon,
  CalendarIcon,
  ChatIcon,
  CheckCircle,
  ChevronDown,
  ClockIcon,
  EyeOutline,
  HeartHand,
  InfoIcon,
  PinIcon,
} from "../components/ui/Icons";
import { SectionHeader } from "../components/ui/SectionHeader";
import { Tag } from "../components/ui/Tag";
import { useAppState } from "../hooks/useAppState";
import { useNavigation } from "../hooks/useNavigation";
import { useAuth } from "../hooks/useAuth";
import { DEFAULT_USER_LOCATION } from "../services/locationService";
import { inputBase } from "../styles/formStyles";
import type { Page } from "../types";
import { fmtDate } from "../utils/date";
import { JobDataClass } from "../domain/models/JobDataClass";
import { ValidationErrorHandler, type ErrorReport } from "../domain/validation/ValidationErrorHandler";
import { JobApiService } from "../services/api/jobService";

export const JobFormPage = ({ go: goProp }: { go?: (p: Page) => void }) => {
  const { go: navGo } = useNavigation();
  const { user } = useAuth();
  const { addJob } = useAppState();
  const go = goProp ?? navGo;

  const [company, setCompany] = useState(user?.companyName || "Viva Conecta");
  const [title, setTitle] = useState("Assistente administrativo(a)");
  const [type, setType] = useState("Efetivo (CLT)");
  const [mode, setMode] = useState("Híbrido");
  const [place, setPlace] = useState("São Paulo, SP");
  const [disability, setDisability] = useState("Todas as deficiências");
  const [description, setDescription] = useState(
    "Buscamos uma pessoa para apoiar as rotinas administrativas, organizar documentos e acompanhar planilhas. Nosso escritório possui acesso sem degraus e oferecemos adaptações no processo seletivo.",
  );
  const [start, setStart] = useState("2026-10-28");
  const [end, setEnd] = useState("2026-11-28");
  const [confirmed, setConfirmed] = useState(true);
  const [errorReport, setErrorReport] = useState<ErrorReport | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [draftSaved, setDraftSaved] = useState(false);

  useEffect(() => {
    if (user?.companyName) {
      setCompany(user.companyName);
    }
  }, [user?.companyName]);

  const selectCls = `${inputBase} appearance-none pr-10 cursor-pointer`;

  const initials =
    company
      .split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "VC";

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorReport(null);

    if (!user) {
      setErrorReport({
        hasErrors: true,
        message: "É necessário fazer login para publicar uma oportunidade.",
        fieldErrors: { auth: "Usuário não autenticado." },
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (!user.companyId) {
      setErrorReport({
        hasErrors: true,
        message:
          "Sua conta precisa estar vinculada a uma Empresa cadastrada para criar vagas. Por favor, vincule ou cadastre sua organização na aba 'Empresas'.",
        fieldErrors: { companyId: "Empresa não vinculada à conta do usuário." },
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const resolvedCompanyId = user.companyId;

    // Validação estrita via JobDataClass
    const validation = ValidationErrorHandler.executeSafe(() => {
      const job = new JobDataClass();
      job.name = title;
      job.type = type;
      job.disabilityType = disability;
      job.workModel = mode;
      job.salaryRange = "A combinar • " + type;
      job.location = place;
      job.address = place.includes(",") ? place : `${place}, São Paulo, SP`;
      job.fullDescription = description;
      job.startDate = start;
      job.expirationDate = end;
      job.companyId = resolvedCompanyId;
      job.companyName = company || user?.companyName || "Empresa Parceira";
      job.requirements = [
        `Modalidade ${mode} (${type})`,
        "Compromisso com ambiente colaborativo e inclusivo",
      ];
      job.benefits = [
        "Adaptações personalizadas no processo seletivo e no trabalho",
        "Pacote completo de benefícios compatível com o mercado",
      ];
      job.accessibilityBadges = [disability, "Acesso sem Degraus", "Processo Seletivo Acessível"];
      return job;
    });

    if (validation.report) {
      setErrorReport(validation.report);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (!confirmed) {
      setErrorReport({
        hasErrors: true,
        message: "Por favor, confirme as diretrizes de acessibilidade antes de publicar.",
        fieldErrors: { confirmed: "Confirmação obrigatória." },
      });
      return;
    }

    const jobItem = {
      id: `job_${Date.now()}`,
      co: initials,
      company: company || user?.companyName || "Empresa Parceira",
      time: "Agora",
      title: title || "Assistente administrativo(a)",
      place: place || "São Paulo, SP",
      address: `${place || "Avenida Paulista, 1000, São Paulo, SP"}`,
      mode,
      salary: "A combinar • " + type,
      note: `Inclusão: ${disability}`,
      accessibilityBadges: [disability, "Acesso sem Degraus", "Processo Seletivo Acessível"],
      fullDescription: description,
      requirements: [
        `Modalidade ${mode} (${type})`,
        "Compromisso com ambiente colaborativo e inclusivo",
      ],
      benefits: [
        "Adaptações personalizadas no processo seletivo e no trabalho",
        "Pacote completo de benefícios compatível com o mercado",
      ],
      coordinates: {
        lat: DEFAULT_USER_LOCATION.lat + 0.008,
        lng: DEFAULT_USER_LOCATION.lng - 0.006,
      },
    };

    setIsSubmitting(true);
    try {
      if (validation.result) {
        await JobApiService.create(validation.result);
      }
      addJob(jobItem);
      go(user?.companyId ? "empresa" : "explorar");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro ao cadastrar a vaga no sistema.";
      setErrorReport({
        hasErrors: true,
        message: msg,
        fieldErrors: {},
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveDraft = () => {
    try {
      localStorage.setItem(
        "inclusilink:job-draft",
        JSON.stringify({ company, title, type, mode, place, disability, description, start, end })
      );
      setDraftSaved(true);
      setTimeout(() => setDraftSaved(false), 3000);
    } catch {
      // Ignora falha de storage
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <MainHeader go={go} />
      <PageBanner
        crumbs={["Início", "Área da empresa", "Cadastrar vaga"]}
        title="Cadastrar vaga"
        subtitle="Conecte sua empresa a novos talentos. Uma oportunidade pode transformar muitas histórias."
      />

      <main className="flex-1 mx-auto w-full max-w-6xl px-6 py-8">
        {errorReport && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            <p className="font-bold text-base mb-1">Não foi possível publicar a vaga:</p>
            <p>{errorReport.message}</p>
          </div>
        )}

        <form
          onSubmit={handlePublish}
          className="grid lg:grid-cols-[1fr_300px] gap-6 items-start"
        >
          <div>
            <div className="rounded-2xl bg-white border border-line p-7">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-xl font-bold text-brand-navy">Informações da vaga</h2>
                <span className="text-xs text-muted">* Campos obrigatórios</span>
              </div>

              <Field label="Nome da empresa" required htmlFor="v-empresa">
                <TextInput id="v-empresa" value={company} onChange={setCompany} icon={<BuildingIcon />} />
              </Field>
              <Field label="Título da vaga" required htmlFor="v-titulo">
                <TextInput id="v-titulo" value={title} onChange={setTitle} />
              </Field>

              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Tipo de vaga" required htmlFor="v-tipo">
                  <div className="relative">
                    <select
                      id="v-tipo"
                      value={type}
                      onChange={(e) => setType(e.target.value)}
                      className={selectCls}
                    >
                      {["Efetivo (CLT)", "Estágio", "Temporário", "Aprendiz", "PJ"].map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none">
                      <ChevronDown />
                    </span>
                  </div>
                </Field>
                <Field label="Modalidade de trabalho" required htmlFor="v-modo">
                  <div className="relative">
                    <select
                      id="v-modo"
                      value={mode}
                      onChange={(e) => setMode(e.target.value)}
                      className={selectCls}
                    >
                      {["Presencial", "Híbrido", "Remoto"].map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none">
                      <ChevronDown />
                    </span>
                  </div>
                </Field>
              </div>

              <Field
                label="Local"
                required
                htmlFor="v-local"
                hint='Informe a cidade e o estado. Para vagas remotas, escreva "Remoto".'
              >
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">
                    <PinIcon />
                  </span>
                  <input
                    id="v-local"
                    value={place}
                    onChange={(e) => setPlace(e.target.value)}
                    className={`${inputBase} pl-10`}
                  />
                </div>
              </Field>

              <hr className="my-6 border-line" />

              <SectionHeader
                icon={<AccessIcon className="w-5 h-5" />}
                title="Inclusão e acessibilidade"
                text="Ajude as pessoas candidatas a conhecer a oportunidade."
              />
              <Field
                label="Tipo de deficiência"
                required
                htmlFor="v-def"
                hint="Selecione um ou mais tipos. Priorize as habilidades e os requisitos da função."
              >
                <div className="relative">
                  <select
                    id="v-def"
                    value={disability}
                    onChange={(e) => setDisability(e.target.value)}
                    className={selectCls}
                  >
                    {["Todas as deficiências", "Física", "Visual", "Auditiva", "Intelectual", "Múltipla"].map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none">
                    <ChevronDown />
                  </span>
                </div>
              </Field>

              <Field
                label="Descrição da vaga (opcional)"
                htmlFor="v-desc"
                hint="Inclua atividades, requisitos e recursos de acessibilidade disponíveis."
              >
                <textarea
                  id="v-desc"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-lg border border-line bg-white p-3.5 text-sm text-ink focus:border-brand-teal resize-y"
                />
              </Field>

              <hr className="my-6 border-line" />

              <SectionHeader
                icon={<CalendarIcon className="w-5 h-5" />}
                title="Período de publicação"
                text="Defina quando a vaga ficará disponível para candidaturas."
              />
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Data de início" required htmlFor="v-ini">
                  <input
                    id="v-ini"
                    type="date"
                    value={start}
                    onChange={(e) => setStart(e.target.value)}
                    className={inputBase}
                  />
                </Field>
                <Field label="Data de expiração" required htmlFor="v-fim">
                  <input
                    id="v-fim"
                    type="date"
                    value={end}
                    min={start}
                    onChange={(e) => setEnd(e.target.value)}
                    className={inputBase}
                  />
                </Field>
              </div>
              <div className="rounded-lg bg-brand-sky text-brand-blue text-xs px-4 py-3 flex items-center gap-2">
                <InfoIcon className="w-4 h-4" /> Após a data de expiração, a vaga deixará de receber novas
                candidaturas.
              </div>
            </div>

            <label className="mt-5 flex items-start gap-3 text-xs text-muted cursor-pointer">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-brand-blue cursor-pointer"
              />
              Confirmo que as informações estão corretas e que a empresa se compromete com um processo seletivo
              inclusivo e sem discriminação.
            </label>

            <div className="mt-5 flex items-center justify-between">
              <button
                type="button"
                onClick={() => go("home")}
                className="h-11 px-6 rounded-lg border border-line bg-white text-sm font-semibold text-ink hover:border-brand-blue cursor-pointer"
              >
                Cancelar
              </button>
              <div className="flex gap-3 items-center">
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  className="h-11 px-6 rounded-lg border border-line bg-white text-sm font-semibold text-ink hover:border-brand-blue cursor-pointer transition-colors"
                >
                  {draftSaved ? "✓ Rascunho salvo!" : "Salvar rascunho"}
                </button>
                <button
                  type="submit"
                  disabled={!confirmed || isSubmitting}
                  className="h-11 px-6 rounded-lg bg-brand-blue hover:bg-brand-navy disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors cursor-pointer flex items-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <InclusiSpinner size="sm" />
                      <span>Publicando vaga...</span>
                    </>
                  ) : (
                    <span>Publicar vaga</span>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Coluna lateral */}
          <aside className="space-y-5 lg:sticky lg:top-24">
            <div className="rounded-2xl bg-white border border-line overflow-hidden">
              <div className="bg-brand-sky px-5 py-3 flex items-center gap-2 text-sm font-bold text-brand-blue">
                <EyeOutline /> Prévia da vaga
              </div>
              <div className="p-5">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-lg bg-brand-mint text-emerald-700 text-sm font-bold flex items-center justify-center">
                    {initials}
                  </span>
                  <div className="leading-tight">
                    <p className="text-sm font-bold text-ink">{company || "Nome da empresa"}</p>
                    <p className="text-xs text-muted">Serviços e tecnologia</p>
                  </div>
                </div>
                <h3 className="mt-4 text-lg font-bold text-brand-navy">{title || "Título da vaga"}</h3>
                <div className="mt-3 flex gap-1.5">
                  <Tag>{type}</Tag>
                  <Tag>{mode}</Tag>
                </div>
                <ul className="mt-4 space-y-2 text-xs text-muted">
                  <li className="flex items-center gap-2">
                    <PinIcon className="w-3.5 h-3.5" /> {place || "—"}
                  </li>
                  <li className="flex items-center gap-2">
                    <AccessIcon className="w-3.5 h-3.5" /> {disability}
                  </li>
                  <li className="flex items-center gap-2">
                    <CalendarIcon className="w-3.5 h-3.5" /> Inscrições até {fmtDate(end)}
                  </li>
                </ul>
                <p className="mt-4 pt-3 border-t border-line flex items-center gap-2 text-xs text-muted">
                  <ClockIcon className="w-3.5 h-3.5" /> Ainda não publicada
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-brand-mint p-5">
              <HeartHand className="w-6 h-6 text-brand-teal" />
              <p className="mt-2 text-base font-bold text-brand-teal">Uma boa vaga abre portas.</p>
              <ul className="mt-3 space-y-3 text-xs text-emerald-800">
                {[
                  "Descreva as atividades com clareza e linguagem inclusiva.",
                  "Destaque os recursos de acessibilidade da empresa.",
                  "Peça apenas os requisitos essenciais para a função.",
                ].map((t) => (
                  <li key={t} className="flex gap-2">
                    <CheckCircle className="w-4 h-4 shrink-0 text-brand-teal" /> {t}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex gap-2 text-xs text-muted px-1">
              <ChatIcon className="w-4 h-4 mt-0.5" />
              <div>
                <p>Precisa de ajuda para cadastrar sua vaga?</p>
                <a
                  href="mailto:suporte@inclusilink.com.br"
                  className="font-semibold text-brand-blue hover:underline cursor-pointer"
                >
                  Fale com nossa equipe de suporte →
                </a>
              </div>
            </div>
          </aside>
        </form>
      </main>
      <SimpleFooter />
    </div>
  );
};

export default JobFormPage;
