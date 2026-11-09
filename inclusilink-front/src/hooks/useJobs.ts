import { useState, useEffect, useCallback } from "react";
import { JobApiService } from "../services/api/jobService";
import {
  getUserLocation,
  calculateDistanceKm,
  DEFAULT_USER_LOCATION,
} from "../services/locationService";
import type { JobItem, LatLng } from "../types";

export interface UseJobsOptions {
  initialSearch?: string;
  initialWorkModel?: string;
  autoFetch?: boolean;
}

export const useJobs = (options: UseJobsOptions = {}) => {
  const { initialSearch = "", initialWorkModel = "", autoFetch = true } = options;

  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [loading, setLoading] = useState<boolean>(autoFetch);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState<string>(initialSearch);
  const [workModel, setWorkModel] = useState<string>(initialWorkModel);
  const [userLocation, setUserLocation] = useState<LatLng>(DEFAULT_USER_LOCATION);
  const [jobDistancesKm, setJobDistancesKm] = useState<Record<string, number>>({});

  // Obtém a localização do usuário
  useEffect(() => {
    let active = true;
    getUserLocation().then((loc) => {
      if (active) {
        setUserLocation(loc);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const fetchJobs = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      try {
        const data = await JobApiService.getAll(
          search.trim() || undefined,
          workModel.trim() || undefined,
          signal ? { signal } : undefined
        );

        if (signal?.aborted) return;

        // Mapeia o DTO do backend para o JobItem da interface web
        const mappedJobs: JobItem[] = data.map((item: any) => {
          const companyName = item.companyName || "Empresa Parceira";
          const initials =
            companyName
              .split(" ")
              .slice(0, 2)
              .map((w: string) => w[0]?.toUpperCase() || "")
              .join("") || "EP";

          const coords: LatLng = {
            lat: item.latitude ?? (DEFAULT_USER_LOCATION.lat + (Math.random() - 0.5) * 0.05),
            lng: item.longitude ?? (DEFAULT_USER_LOCATION.lng + (Math.random() - 0.5) * 0.05),
          };

          return {
            id: String(item.id),
            co: initials,
            company: companyName,
            time: item.startDate ? "Aberta" : "Recente",
            title: item.name || "Oportunidade Inclusiva",
            place: item.location || "São Paulo, SP",
            address: item.address || item.location || "São Paulo, SP",
            mode: item.workModel || item.type || "Presencial",
            salary: item.salaryRange || "A combinar",
            note: item.disabilityType || "Todas as deficiências",
            accessibilityBadges:
              Array.isArray(item.accessibilityBadges) && item.accessibilityBadges.length > 0
                ? item.accessibilityBadges
                : [item.disabilityType || "Acessibilidade Garantida"],
            fullDescription: item.fullDescription || "",
            requirements: Array.isArray(item.requirements) ? item.requirements : [],
            benefits: Array.isArray(item.benefits) ? item.benefits : [],
            coordinates: coords,
          };
        });

        // Calcula distâncias
        const distances: Record<string, number> = {};
        for (const j of mappedJobs) {
          distances[j.id] = calculateDistanceKm(userLocation, j.coordinates);
        }

        setJobs(mappedJobs);
        setJobDistancesKm(distances);
      } catch (err: any) {
        if (err?.name === "AbortError" || signal?.aborted) {
          return;
        }
        setError(err?.message || "Não foi possível carregar as vagas. Verifique a conexão.");
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [search, workModel, userLocation]
  );

  useEffect(() => {
    if (!autoFetch) return;

    const controller = new AbortController();
    fetchJobs(controller.signal);

    return () => {
      controller.abort();
    };
  }, [fetchJobs, autoFetch]);

  return {
    jobs,
    loading,
    error,
    refetch: fetchJobs,
    search,
    setSearch,
    workModel,
    setWorkModel,
    userLocation,
    jobDistancesKm,
  };
};
