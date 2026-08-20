"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AUDIT_STORAGE_KEY,
  type AuditMap,
  type AuditStatus,
  emptyAuditMap,
} from "@/lib/crf";

export function useAuditResults() {
  const [map, setMap] = useState<AuditMap>(emptyAuditMap);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(AUDIT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AuditMap;
        setMap({ ...emptyAuditMap(), ...parsed });
      }
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  const persist = useCallback((next: AuditMap) => {
    setMap(next);
    window.localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(next));
  }, []);

  const setStatus = useCallback(
    (id: string, status: AuditStatus) => {
      persist({ ...map, [id]: status });
    },
    [map, persist],
  );

  const reset = useCallback(() => {
    const cleared = emptyAuditMap();
    persist(cleared);
  }, [persist]);

  return useMemo(
    () => ({ map, setStatus, reset, ready, persist }),
    [map, setStatus, reset, ready, persist],
  );
}
