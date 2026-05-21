import { useCallback, useEffect, useState } from "react";

import type { Identity } from "../types/poll";

function storageKey(slug: string) {
  return `doodle.identity.${slug}`;
}

export function readIdentity(slug: string): Identity | null {
  if (!slug || typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(storageKey(slug));
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Identity;
    if (parsed.response_id && parsed.name) {
      return parsed;
    }
  } catch {
    window.localStorage.removeItem(storageKey(slug));
  }
  return null;
}

export function useIdentity(slug: string) {
  const [identity, setIdentityState] = useState<Identity | null>(() => readIdentity(slug));

  useEffect(() => {
    setIdentityState(readIdentity(slug));
  }, [slug]);

  const setIdentity = useCallback(
    (next: Identity) => {
      window.localStorage.setItem(storageKey(slug), JSON.stringify(next));
      setIdentityState(next);
    },
    [slug],
  );

  const clearIdentity = useCallback(() => {
    window.localStorage.removeItem(storageKey(slug));
    setIdentityState(null);
  }, [slug]);

  return { identity, setIdentity, clearIdentity };
}

