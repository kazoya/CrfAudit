import crfRaw from "@/data/crf-controls.json";

export type AuditStatus = "Implemented" | "Not Implemented" | "N/A" | "Pending";

export type CrfControl = {
  id: string;
  domain: string;
  domainAr: string;
  domainId: string;
  subId: string;
  subTitle: string;
  cl: string;
  clPriority: string;
  requirement: string;
  bullets: string[];
  theme: string;
  solution: {
    howAr: string[];
    evidenceAr: string[];
    ownerAr: string;
    priorityAr: string;
  };
};

export type CrfDomainMeta = {
  en: string;
  ar: string;
  id: string;
  order: number;
  count: number;
};

export type CrfPayload = {
  meta: {
    title: string;
    sector: string;
    form: string;
    sourceFile: string;
    sheets: string[];
    controlCount: number;
    domains: CrfDomainMeta[];
  };
  companyFields: string[];
  controls: CrfControl[];
};

export const crfData = crfRaw as CrfPayload;

export const AUDIT_STORAGE_KEY = "crf-audit-results-v1";
export const COMPANY_STORAGE_KEY = "crf-company-details-v1";

export function getDomains(): CrfDomainMeta[] {
  return [...crfData.meta.domains].sort((a, b) => a.order - b.order);
}

export function getControlsByDomain(domainId: string): CrfControl[] {
  return crfData.controls.filter((c) => c.domainId === domainId);
}

export function getControl(id: string): CrfControl | undefined {
  return crfData.controls.find((c) => c.id === id);
}

export function groupBySubdomain(controls: CrfControl[]) {
  const map = new Map<string, { subId: string; subTitle: string; items: CrfControl[] }>();
  for (const c of controls) {
    const key = c.subId || "other";
    const existing = map.get(key);
    if (existing) existing.items.push(c);
    else map.set(key, { subId: c.subId, subTitle: c.subTitle, items: [c] });
  }
  return [...map.values()];
}

export type AuditMap = Record<string, AuditStatus>;

export function emptyAuditMap(): AuditMap {
  const map: AuditMap = {};
  for (const c of crfData.controls) map[c.id] = "Pending";
  return map;
}

export function scoreAudit(map: AuditMap) {
  let implemented = 0;
  let notImplemented = 0;
  let na = 0;
  let pending = 0;
  for (const c of crfData.controls) {
    const s = map[c.id] ?? "Pending";
    if (s === "Implemented") implemented += 1;
    else if (s === "Not Implemented") notImplemented += 1;
    else if (s === "N/A") na += 1;
    else pending += 1;
  }
  const applicable = implemented + notImplemented;
  const compliance = applicable === 0 ? 0 : Math.round((implemented / applicable) * 100);
  return {
    implemented,
    notImplemented,
    na,
    pending,
    total: crfData.controls.length,
    applicable,
    compliance,
  };
}

export function domainScores(map: AuditMap) {
  return getDomains().map((d) => {
    const items = getControlsByDomain(d.id);
    let implemented = 0;
    let notImplemented = 0;
    let na = 0;
    let pending = 0;
    for (const c of items) {
      const s = map[c.id] ?? "Pending";
      if (s === "Implemented") implemented += 1;
      else if (s === "Not Implemented") notImplemented += 1;
      else if (s === "N/A") na += 1;
      else pending += 1;
    }
    const applicable = implemented + notImplemented;
    const compliance = applicable === 0 ? 0 : Math.round((implemented / applicable) * 100);
    return { ...d, implemented, notImplemented, na, pending, applicable, compliance };
  });
}

/** Demo seed: partial scoring for marketing dashboard only */
export function demoAuditMap(): AuditMap {
  const map = emptyAuditMap();
  for (const c of crfData.controls) {
    if (c.cl === "CL 1") map[c.id] = c.theme === "strategy" || c.theme === "organization" ? "Implemented" : "Not Implemented";
    else if (c.cl === "CL 2") map[c.id] = c.id.endsWith(".1") || c.id.endsWith(".2") ? "Implemented" : "Pending";
    else map[c.id] = "Pending";
  }
  return map;
}
