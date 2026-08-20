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
      const raw =
        window.localStorage.getItem(AUDIT_STORAGE_KEY) ||
        window.localStorage.getItem("crf-audit-results-v1");
      if (raw) {
        const parsed = JSON.parse(raw) as AuditMap;
        setMap({ ...emptyAuditMap(), ...parsed });
      }
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  const setStatus = useCallback((id: string, status: AuditStatus) => {
    setMap((prev) => {
      const next = { ...prev, [id]: status };
      window.localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    const cleared = emptyAuditMap();
    setMap(cleared);
    window.localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(cleared));
  }, []);

  const persist = useCallback((next: AuditMap) => {
    setMap(next);
    window.localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(next));
  }, []);

  return useMemo(
    () => ({ map, setStatus, reset, ready, persist }),
    [map, setStatus, reset, ready, persist],
  );
}
