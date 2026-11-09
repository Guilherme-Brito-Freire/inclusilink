import { useState, useEffect, useCallback } from "react";
import { HttpClient } from "../services/http/HttpClient";
import { useAuth } from "./useAuth";

export const useJobApplications = () => {
  const { user, isAuthenticated } = useAuth();
  const [appliedJobIds, setAppliedJobIds] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchApplications = useCallback(
    async (signal?: AbortSignal) => {
      if (!isAuthenticated) return;
      setLoading(true);
      setError(null);
      try {
        const data = await HttpClient.getInstance().get<any[]>(
          "/job-applications/my",
          signal ? { signal } : undefined
        );
        if (signal?.aborted) return;
        const ids = data.map((app: any) => String(app.jobId));
        setAppliedJobIds(ids);
      } catch (err: any) {
        if (err?.name === "AbortError" || signal?.aborted) {
          return;
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [isAuthenticated]
  );

  useEffect(() => {
    if (!isAuthenticated) return;

    const controller = new AbortController();
    fetchApplications(controller.signal);

    return () => {
      controller.abort();
    };
  }, [fetchApplications, isAuthenticated]);

  const applyToJob = useCallback(
    async (jobId: string) => {
      const numericJobId = parseInt(jobId, 10);
      // Atualização otimista
      setAppliedJobIds((prev) => (prev.includes(jobId) ? prev : [...prev, jobId]));

      if (!isNaN(numericJobId)) {
        try {
          await HttpClient.getInstance().post("/job-applications", {
            jobId: numericJobId,
            candidateId: user?.id,
            status: "PENDING",
          });
        } catch (err: any) {
          setError(err?.message || "Não foi possível enviar a candidatura.");
        }
      }
    },
    [user]
  );

  return {
    appliedJobIds,
    loading,
    error,
    refetch: fetchApplications,
    applyToJob,
    isApplied: (id: string) => appliedJobIds.includes(id),
  };
};
