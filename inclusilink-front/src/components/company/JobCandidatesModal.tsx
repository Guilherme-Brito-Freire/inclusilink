import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  JobApplicationApiService,
  type JobApplicationResponse,
} from "../../services/api/jobApplicationService";
import { InclusiSpinner } from "../feedback/InclusiSpinner";
import { CheckCircle } from "../ui/Icons";

interface JobCandidatesModalProps {
  jobId: number;
  jobTitle: string;
  isOpen: boolean;
  onClose: () => void;
  onStatusChanged?: () => void;
}

export const JobCandidatesModal: React.FC<JobCandidatesModalProps> = ({
  jobId,
  jobTitle,
  isOpen,
  onClose,
  onStatusChanged,
}) => {
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState<JobApplicationResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ id: number; message: string } | null>(null);

  const loadCandidates = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await JobApplicationApiService.getByJobId(jobId);
      setCandidates(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro ao carregar candidatos da vaga.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    if (isOpen) {
      loadCandidates();
    }
  }, [isOpen, loadCandidates]);

  const handleUpdateStatus = async (
    applicationId: number,
    newStatus: "APPROVED" | "REJECTED"
  ) => {
    setUpdatingId(applicationId);
    try {
      await JobApplicationApiService.updateStatus(applicationId, newStatus);
      setCandidates((prev) =>
        prev.map((c) => (c.id === applicationId ? { ...c, status: newStatus } : c))
      );
      setFeedback({
        id: applicationId,
        message: newStatus === "APPROVED" ? "Candidato APROVADO com sucesso!" : "Candidato REJEITADO.",
      });
      if (onStatusChanged) onStatusChanged();
      setTimeout(() => setFeedback(null), 3000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro ao atualizar status do candidato.";
      alert(msg);
    } finally {
      setUpdatingId(null);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-line w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Cabeçalho */}
        <div className="p-6 border-b border-line flex items-center justify-between bg-surface">
          <div>
            <span className="text-[11px] font-bold uppercase text-brand-blue tracking-wider">
              Triagem de Candidatos
            </span>
            <h3 className="text-lg font-bold text-brand-navy truncate max-w-md">
              {jobTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white border border-line text-ink hover:bg-slate-100 flex items-center justify-center text-sm font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Corpo do Modal */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {loading && (
            <div className="py-12 flex flex-col items-center justify-center">
              <InclusiSpinner size="md" label="Buscando candidatos inscritos..." showText />
            </div>
          )}

          {!loading && error && (
            <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl text-center">
              {error}
            </div>
          )}

          {!loading && !error && candidates.length === 0 && (
            <div className="py-12 text-center bg-surface rounded-xl border border-line">
              <p className="text-sm font-bold text-ink">Nenhum candidato inscrito ainda</p>
              <p className="text-xs text-muted mt-1">
                Assim que profissionais com deficiência se candidatarem a esta vaga, eles aparecerão aqui para triagem.
              </p>
            </div>
          )}

          {!loading &&
            !error &&
            candidates.map((cand) => {
              const initials = (cand.candidateName || "C").slice(0, 2).toUpperCase();
              const isUpdating = updatingId === cand.id;
              const isApproved = cand.status === "APPROVED";
              const isRejected = cand.status === "REJECTED";

              return (
                <div
                  key={cand.id}
                  className="p-4 rounded-xl border border-line bg-surface/50 hover:bg-white transition-all space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          navigate(`/perfil/${cand.candidateId}`);
                        }}
                        className="w-10 h-10 rounded-full bg-brand-sky text-brand-blue text-xs font-bold flex items-center justify-center shrink-0 hover:ring-2 hover:ring-brand-blue cursor-pointer"
                        title="Ver perfil completo do candidato"
                      >
                        {initials}
                      </button>
                      <div>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            navigate(`/perfil/${cand.candidateId}`);
                          }}
                          className="text-sm font-bold text-ink hover:text-brand-blue hover:underline cursor-pointer text-left"
                        >
                          {cand.candidateName}
                        </button>
                        <p className="text-xs text-muted">{cand.candidateEmail}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          isApproved
                            ? "bg-emerald-100 text-emerald-800"
                            : isRejected
                            ? "bg-red-100 text-red-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {isApproved
                          ? "✓ Aprovado"
                          : isRejected
                          ? "✗ Reprovado"
                          : "⏳ Em Análise"}
                      </span>
                    </div>
                  </div>

                  {/* Informações adicionais do candidato */}
                  {cand.candidateCv && (
                    <p className="text-xs text-ink/80 bg-white p-2.5 rounded-lg border border-line/60">
                      <strong>Resumo do Perfil:</strong> {cand.candidateCv}
                    </p>
                  )}

                  {feedback?.id === cand.id && (
                    <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5" />
                      {feedback.message}
                    </div>
                  )}

                  {/* Ações de Triagem */}
                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-line/50">
                    <button
                      type="button"
                      disabled={isUpdating || isApproved}
                      onClick={() => handleUpdateStatus(cand.id, "APPROVED")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        isApproved
                          ? "bg-emerald-600 text-white opacity-70 cursor-not-allowed"
                          : "bg-emerald-600 hover:bg-emerald-700 text-white"
                      }`}
                    >
                      {isUpdating ? "Salvando..." : isApproved ? "Aprovado" : "Aprovar Candidato"}
                    </button>

                    <button
                      type="button"
                      disabled={isUpdating || isRejected}
                      onClick={() => handleUpdateStatus(cand.id, "REJECTED")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        isRejected
                          ? "bg-red-600 text-white opacity-70 cursor-not-allowed"
                          : "bg-red-50 hover:bg-red-100 text-red-700 border border-red-200"
                      }`}
                    >
                      {isRejected ? "Reprovado" : "Reprovar"}
                    </button>
                  </div>
                </div>
              );
            })}
        </div>

        {/* Rodapé */}
        <div className="p-4 border-t border-line bg-surface flex justify-between items-center text-xs text-muted">
          <span>{candidates.length} candidato{candidates.length === 1 ? "" : "s"} inscrito{candidates.length === 1 ? "" : "s"}</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-ink text-white font-bold hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
