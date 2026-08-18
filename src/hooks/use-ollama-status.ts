import { useQuery } from "@tanstack/react-query";

interface OllamaModel {
  name: string;
  model: string;
  modified_at: string;
  size: number;
  digest: string;
  details: {
    parent_model: string;
    format: string;
    family: string;
    families: string[];
    parameter_size: string;
    quantization_level: string;
  };
}

interface OllamaTagsResponse {
  models: OllamaModel[];
}

export function useOllamaStatus() {
  const { data, isLoading, error } = useQuery<OllamaTagsResponse>({
    queryKey: ["ollama-status"],
    queryFn: async () => {
      const response = await fetch("/api/v1/chat/models");
      if (!response.ok) {
        throw new Error("Failed to fetch Ollama status");
      }
      return response.json();
    },
    retry: false, // Don't keep retrying if Ollama is down
    refetchInterval: 10000, // Poll every 10 seconds to see if it comes back
  });

  return {
    isAvailable: !!data?.models && data.models.length > 0 && !error,
    models: data?.models || [],
    isLoading,
    error,
  };
}
