"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  type AppRole,
  type ReviewPackage,
  approvePackage,
  createDraftPackage,
  loadReviewPackage,
  loadRole,
  requestChanges,
  saveReviewPackage,
  saveRole,
  submitToAuditor,
  upsertControlReview,
  type ControlReview,
} from "@/lib/review";
import type { AuditMap } from "@/lib/crf";

type ReviewCtx = {
  role: AppRole;
  setRole: (r: AppRole) => void;
  pkg: ReviewPackage | null;
  ready: boolean;
  ensureDraft: (map: AuditMap) => ReviewPackage;
  sendToAuditor: (map: AuditMap) => void;
  saveControlReview: (controlId: string, patch: Partial<ControlReview>) => void;
  setOverall: (notes: string, nextSteps: string) => void;
  auditorRequestChanges: () => void;
  auditorApprove: () => void;
  resetReview: (map: AuditMap) => void;
  replacePackage: (next: ReviewPackage) => void;
};

const Ctx = createContext<ReviewCtx | null>(null);

export function ReviewProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<AppRole>("preparer");
  const [pkg, setPkg] = useState<ReviewPackage | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setRoleState(loadRole());
    setPkg(loadReviewPackage());
    setReady(true);
  }, []);

  const setRole = useCallback((r: AppRole) => {
    setRoleState(r);
    saveRole(r);
  }, []);

  const persist = useCallback((next: ReviewPackage) => {
    setPkg(next);
    saveReviewPackage(next);
  }, []);

  const replacePackage = useCallback(
    (next: ReviewPackage) => {
      persist(next);
    },
    [persist],
  );

  const ensureDraft = useCallback(
    (map: AuditMap) => {
      if (pkg) return pkg;
      const draft = createDraftPackage(map);
      persist(draft);
      return draft;
    },
    [pkg, persist],
  );

  const sendToAuditor = useCallback(
    (map: AuditMap) => {
      const base = pkg ?? createDraftPackage(map);
      const next = submitToAuditor(base, map);
      persist(next);
      setRoleState("auditor");
      saveRole("auditor");
    },
    [pkg, persist],
  );

  const saveControlReview = useCallback(
    (controlId: string, patch: Partial<ControlReview>) => {
      if (!pkg) return;
      persist(upsertControlReview(pkg, controlId, patch));
    },
    [pkg, persist],
  );

  const setOverall = useCallback(
    (notes: string, nextSteps: string) => {
      if (!pkg) return;
      persist({ ...pkg, overallNotes: notes, overallNextSteps: nextSteps });
    },
    [pkg, persist],
  );

  const auditorRequestChanges = useCallback(() => {
    if (!pkg) return;
    const next = requestChanges(pkg);
    persist(next);
    setRoleState("preparer");
    saveRole("preparer");
  }, [pkg, persist]);

  const auditorApprove = useCallback(() => {
    if (!pkg) return;
    persist(approvePackage(pkg));
  }, [pkg, persist]);

  const resetReview = useCallback(
    (map: AuditMap) => {
      persist(createDraftPackage(map));
    },
    [persist],
  );

  const value = useMemo(
    () => ({
      role,
      setRole,
      pkg,
      ready,
      ensureDraft,
      sendToAuditor,
      saveControlReview,
      setOverall,
      auditorRequestChanges,
      auditorApprove,
      resetReview,
      replacePackage,
    }),
    [
      role,
      setRole,
      pkg,
      ready,
      ensureDraft,
      sendToAuditor,
      saveControlReview,
      setOverall,
      auditorRequestChanges,
      auditorApprove,
      resetReview,
      replacePackage,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useReview() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useReview must be used within ReviewProvider");
  return ctx;
}
