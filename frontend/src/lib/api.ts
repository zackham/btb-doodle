import type {
  CreatePollRequest,
  CreatePollResult,
  PollData,
  PollListItem,
  SaveResponseRequest,
  SaveResponseResult,
} from "../types/poll";

export function apiBaseUrl() {
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }
  return "http://localhost:8020";
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBaseUrl()}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    let detail = `Request failed with ${response.status}`;
    try {
      const body = await response.json();
      detail = body.detail ?? detail;
    } catch {
      // Keep the generic message.
    }
    throw new Error(Array.isArray(detail) ? detail.map((item) => item.msg).join(", ") : detail);
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return response.json() as Promise<T>;
}

export function createPoll(payload: CreatePollRequest) {
  return request<CreatePollResult>("/api/polls", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchPolls() {
  return request<PollListItem[]>("/api/polls");
}

export function fetchPoll(slug: string) {
  return request<PollData>(`/api/polls/${slug}`);
}

export function createResponse(slug: string, payload: SaveResponseRequest) {
  return request<SaveResponseResult>(`/api/polls/${slug}/responses`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateResponse(slug: string, responseId: string, payload: SaveResponseRequest) {
  return request<SaveResponseResult>(`/api/polls/${slug}/responses/${responseId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteResponse(slug: string, responseId: string) {
  return request<void>(`/api/polls/${slug}/responses/${responseId}`, {
    method: "DELETE",
  });
}
