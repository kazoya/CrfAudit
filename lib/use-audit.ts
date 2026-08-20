"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AUDIT_STORAGE_KEY,
  type AuditMap,
  type AuditStatus,
  emptyAuditMap,
  migrateAuditMap,
} from "@/lib/crf";

export function useAuditResults() {
  const [map, setMap] = useState<AuditMap>(emptyAuditMap);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw =
        window.localStorage.getItem(AUDIT_STORAGE_KEY) ||
        window.localStorage.getItem("crf-audit-results-v2") ||
        window.localStorage.getItem("crf-audit-results-v1");
      if (raw) {
        setMap(migrateAuditMap(JSON.parse(raw) as Record<string, unknown>));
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

  const setStatus = useCallback((id: string, status: AuditStatus) => {
    setMap((prev) => {
      const next = { ...prev, [id]: status };
      window.localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const setManyStatus = useCallback((ids: string[], status: AuditStatus) => {
    setMap((prev) => {
      const next = { ...prev };
      for (const id of ids) next[id] = status;
      window.localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    const cleared = emptyAuditMap();
    setMap(cleared);
    window.localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(cleared));
  }, []);

  return useMemo(
    () => ({ map, setStatus, setManyStatus, reset, ready, persist }),
    [map, setStatus, setManyStatus, reset, ready, persist],
  );
}
