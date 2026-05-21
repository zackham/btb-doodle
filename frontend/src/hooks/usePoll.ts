import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createResponse,
  deleteResponse,
  fetchPolls,
  fetchPoll,
  updateResponse,
} from "../lib/api";
import type { SaveResponseRequest } from "../types/poll";

export function usePolls() {
  return useQuery({
    queryKey: ["polls"],
    queryFn: fetchPolls,
  });
}

export function usePoll(slug: string) {
  return useQuery({
    queryKey: ["poll", slug],
    queryFn: () => fetchPoll(slug),
    enabled: Boolean(slug),
    refetchInterval: 5000,
  });
}

export function useCreateResponse(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SaveResponseRequest) => createResponse(slug, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["poll", slug] }),
  });
}

export function useUpdateResponse(slug: string, responseId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SaveResponseRequest) => updateResponse(slug, responseId, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["poll", slug] }),
  });
}

export function useDeleteResponse(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (responseId: string) => deleteResponse(slug, responseId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["poll", slug] }),
  });
}
