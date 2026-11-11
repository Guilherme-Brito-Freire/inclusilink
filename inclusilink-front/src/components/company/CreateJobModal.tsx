import React, { useState } from "react";
import { JobApiService } from "../../services/api/jobService";
import { JobDataClass } from "../../domain/models/JobDataClass";
import { ValidationErrorHandler } from "../../domain/validation/ValidationErrorHandler";
import { InclusiSpinner } from "../feedback/InclusiSpinner";

interface CreateJobModalProps {
  isOpen: boolean;
  companyId: number;
  companyName: string;
  onClose: () => void;
  onSuccess: () => void;
}

const ACCESSIBILITY_OPTIONS = [
  "Rampa de Acesso",
  "Banheiro Adaptado",
  "Intérprete de Libras",
  "Software Leitor de Tela",
  "Piso Tátil",
  "Elevador Adaptado",
  "Mesa Regulável",
  "Vaga Estacionamento PCD",
  "Horário Flexível",
  "Tecnologia Assistiva",
];

export const CreateJobModal: React.FC<CreateJobModalProps> = ({
  isOpen,
  companyId,
  companyName,
  onClose,
  onSuccess,
}) => {
  const [name, setName] = useState("");
  const [type, setType] = useState("Efetivo (CLT)");
  const [workModel, setWorkModel] = useState("Presencial");
  const [disabilityType, setDisabilityType] = useState("Qualquer deficiência");
  const [salaryRange, setSalaryRange] = useState("");
  const [location, setLocation] = useState("");
  const [address, setAddress] = useState("");
  const [fullDescription, setFullDescription] = useState("");
  const [requirementsText, setRequirementsText] = useState("");
  const [benefitsText, setBenefitsText] = useState("");
  const [accessibilityBadges, setAccessibilityBadges] = useState<string[]>([
    "Rampa de Acesso",
    "Banheiro Adaptado",
  ]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleBadge = (badge: string) => {
    setAccessibilityBadges((prev) =>
      prev.includes(badge) ? prev.filter((b) => b !== badge) : [...prev, badge]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const requirements = requirementsText
      .split("\n")
      .map((r) => r.trim())
      .filter(Boolean);

    const benefits = benefitsText
      .split("\n")
      .map((b) => b.trim())
      .filter(Boolean);

    let jobData: JobDataClass;
    try {
      jobData = new JobDataClass({
        name,
        type,
        disabilityType,
        workModel,
        salaryRange,
        location,
        address,
        fullDescription,
        companyId,
        companyName,
        requirements: requirements.length > 0 ? requirements : ["Vontade de aprender e crescer com a equipe"],
        benefits: benefits.length > 0 ? benefits : ["Vale Transporte", "Vale Refeição", "Seguro de Vida"],
        accessibilityBadges: accessibilityBadges.length > 0 ? accessibilityBadges : ["Acessibilidade no Local"],
        latitude: -23.5505,
        longitude: -46.6333,
      });
    } catch (err) {
      const msg = ValidationErrorHandler.handle(err).message;
      setError(msg);
      return;
    }

    setIsSubmitting(true);
    try {
      await JobApiService.create(jobData);
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro ao cadastrar vaga.";
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-line w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Cabeçalho */}
        <div className="p-6 border-b border-line flex items-center justify-between bg-surface">
          <div>
            <span className="text-[11px] font-bold uppercase text-brand-blue tracking-wider">
              {companyName}
            </span>
            <h3 className="text-lg font-bold text-brand-navy">Publicar Nova Vaga Inclusiva</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white border border-line text-ink hover:bg-slate-100 flex items-center justify-center text-sm font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Formulário */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          {error && (
            <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xl">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-brand-navy uppercase mb-1">
              Título da Vaga *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Analista de Acessibilidade Digital"
              className="w-full px-3.5 py-2.5 rounded-lg border border-line text-sm focus:outline-none focus:border-brand-blue"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-brand-navy uppercase mb-1">
                Tipo de Contratação *
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-line text-sm focus:outline-none focus:border-brand-blue bg-white"
              >
                <option value="Efetivo (CLT)">Efetivo (CLT)</option>
                <option value="Prestador (PJ)">Prestador (PJ)</option>
                <option value="Estágio">Estágio</option>
                <option value="Temporário">Temporário</option>
                <option value="Jovem Aprendiz">Jovem Aprendiz</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-navy uppercase mb-1">
                Modalidade de Trabalho *
              </label>
              <select
                value={workModel}
                onChange={(e) => setWorkModel(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-line text-sm focus:outline-none focus:border-brand-blue bg-white"
              >
                <option value="Presencial">Presencial</option>
                <option value="Híbrido">Híbrido</option>
                <option value="Remoto">Remoto</option>
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-brand-navy uppercase mb-1">
                Faixa Salarial *
              </label>
              <input
                type="text"
                required
                value={salaryRange}
                onChange={(e) => setSalaryRange(e.target.value)}
                placeholder="Ex: R$ 4.000 – R$ 5.000"
                className="w-full px-3.5 py-2.5 rounded-lg border border-line text-sm focus:outline-none focus:border-brand-blue"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-navy uppercase mb-1">
                Foco de Inclusão / Deficiência *
              </label>
              <input
                type="text"
                required
                value={disabilityType}
                onChange={(e) => setDisabilityType(e.target.value)}
                placeholder="Ex: Visual, Física, Auditiva, Qualquer deficiência"
                className="w-full px-3.5 py-2.5 rounded-lg border border-line text-sm focus:outline-none focus:border-brand-blue"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-brand-navy uppercase mb-1">
                Cidade • Estado *
              </label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Ex: São Paulo, SP"
                className="w-full px-3.5 py-2.5 rounded-lg border border-line text-sm focus:outline-none focus:border-brand-blue"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-navy uppercase mb-1">
                Endereço Completo (para GPS) *
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Ex: Av. Paulista, 1000, Bela Vista, São Paulo, SP"
                className="w-full px-3.5 py-2.5 rounded-lg border border-line text-sm focus:outline-none focus:border-brand-blue"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-brand-navy uppercase mb-1">
              Descrição Completa da Oportunidade *
            </label>
            <textarea
              required
              rows={4}
              value={fullDescription}
              onChange={(e) => setFullDescription(e.target.value)}
              placeholder="Descreva as responsabilidades, o ambiente de trabalho e o suporte de inclusão oferecido..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-line text-sm focus:outline-none focus:border-brand-blue"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-brand-navy uppercase mb-1">
                Requisitos (1 por linha)
              </label>
              <textarea
                rows={3}
                value={requirementsText}
                onChange={(e) => setRequirementsText(e.target.value)}
                placeholder="Conhecimentos básicos de informática&#10;Disponibilidade no horário"
                className="w-full px-3.5 py-2.5 rounded-lg border border-line text-sm focus:outline-none focus:border-brand-blue"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-navy uppercase mb-1">
                Benefícios (1 por linha)
              </label>
              <textarea
                rows={3}
                value={benefitsText}
                onChange={(e) => setBenefitsText(e.target.value)}
                placeholder="Vale Transporte&#10;Vale Refeição / Alimentação&#10;Plano de Saúde"
                className="w-full px-3.5 py-2.5 rounded-lg border border-line text-sm focus:outline-none focus:border-brand-blue"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-brand-navy uppercase mb-2">
              Recursos de Acessibilidade no Local
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {ACCESSIBILITY_OPTIONS.map((opt) => {
                const isSelected = accessibilityBadges.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => toggleBadge(opt)}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold text-left transition-colors cursor-pointer border ${
                      isSelected
                        ? "bg-brand-blue text-white border-brand-blue"
                        : "bg-surface hover:bg-slate-100 text-ink border-line"
                    }`}
                  >
                    {isSelected ? "✓ " : "+ "}
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-line flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2.5 rounded-xl border border-line text-xs font-bold text-ink hover:bg-surface cursor-pointer transition-colors"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl bg-brand-blue hover:bg-brand-navy text-white text-xs font-bold transition-colors cursor-pointer flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <InclusiSpinner size="sm" />
                  <span>Publicando vaga...</span>
                </>
              ) : (
                <span>Publicar Vaga</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
