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

export const AUDIT_STORAGE_KEY = "crf-audit-results-v2";
export const COMPANY_STORAGE_KEY = "crf-company-details-v1";

/**
 * أوزان الإنتاج — كل ضابط يساهم في المقام دائماً.
 * CL 1 أساسي (وزن أعلى) · CL 2 متوسط · CL 3 نضج.
 */
export const CL_WEIGHTS = {
  "CL 1": 3,
  "CL 2": 2,
  "CL 3": 1,
} as const;

export type ClKey = keyof typeof CL_WEIGHTS;

export const SCORING_RULES_AR = [
  "كل ضابط له وزن حسب مستواه: CL 1 = 3 نقاط، CL 2 = 2، CL 3 = 1.",
  "المقام = مجموع أوزان كل الضوابط (لا يُستثنى معلّق أو غير مطبّق).",
  "مطبّق (Implemented) = كامل وزن الضابط.",
  "غير منطبق (N/A) = كامل وزن الضابط (لا عقوبة على ضابط خارج النطاق).",
  "غير مطبّق (Not Implemented) = صفر.",
  "قيد المراجعة (Pending) = صفر حتى يُحسم.",
  "النسبة الكلية = (مجموع النقاط المكتسبة ÷ مجموع الأوزان) × 100.",
  "تُحسب أيضاً نسبة مستقلة لكل مستوى CL ولكل مجال بنفس القاعدة.",
] as const;

export function clWeight(cl: string): number {
  if (cl === "CL 1" || cl === "CL 2" || cl === "CL 3") return CL_WEIGHTS[cl];
  return 1;
}

/** نقاط مكتسبة لضابط واحد حسب حالته ووزنه */
export function earnedPoints(status: AuditStatus, cl: string): number {
  const w = clWeight(cl);
  if (status === "Implemented" || status === "N/A") return w;
  return 0;
}

/** نسبة الضابط الواحد 0–100 */
export function controlPercent(status: AuditStatus, cl: string): number {
  const w = clWeight(cl);
  if (w <= 0) return 0;
  return Math.round((earnedPoints(status, cl) / w) * 100);
}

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

export type ClBucketScore = {
  cl: ClKey;
  weight: number;
  count: number;
  maxPoints: number;
  earnedPoints: number;
  percent: number;
  implemented: number;
  notImplemented: number;
  na: number;
  pending: number;
};

export type ScoreBreakdown = {
  implemented: number;
  notImplemented: number;
  na: number;
  pending: number;
  total: number;
  /** مجموع أوزان كل الضوابط (المقام الثابت) */
  maxPoints: number;
  /** النقاط المكتسبة */
  earnedPoints: number;
  /** النسبة الموزّعة الموزونة 0–100 */
  compliance: number;
  /** تفصيل لكل مستوى CL */
  byCl: ClBucketScore[];
  /** صيغة مقروءة للتدقيق */
  formulaAr: string;
};

function roundPct(earned: number, max: number): number {
  if (max <= 0) return 0;
  return Math.round((earned / max) * 10000) / 100; // منزلتان ثم نعرض
}

function displayPct(earned: number, max: number): number {
  if (max <= 0) return 0;
  return Math.round((earned / max) * 100);
}

function scoreControls(controls: CrfControl[], map: AuditMap): ScoreBreakdown {
  let implemented = 0;
  let notImplemented = 0;
  let na = 0;
  let pending = 0;
  let maxPoints = 0;
  let earned = 0;

  const clAcc: Record<
    ClKey,
    {
      count: number;
      maxPoints: number;
      earnedPoints: number;
      implemented: number;
      notImplemented: number;
      na: number;
      pending: number;
    }
  > = {
    "CL 1": {
      count: 0,
      maxPoints: 0,
      earnedPoints: 0,
      implemented: 0,
      notImplemented: 0,
      na: 0,
      pending: 0,
    },
    "CL 2": {
      count: 0,
      maxPoints: 0,
      earnedPoints: 0,
      implemented: 0,
      notImplemented: 0,
      na: 0,
      pending: 0,
    },
    "CL 3": {
      count: 0,
      maxPoints: 0,
      earnedPoints: 0,
      implemented: 0,
      notImplemented: 0,
      na: 0,
      pending: 0,
    },
  };

  for (const c of controls) {
    const s = map[c.id] ?? "Pending";
    const w = clWeight(c.cl);
    maxPoints += w;
    const e = earnedPoints(s, c.cl);
    earned += e;

    if (s === "Implemented") implemented += 1;
    else if (s === "Not Implemented") notImplemented += 1;
    else if (s === "N/A") na += 1;
    else pending += 1;

    const key = (c.cl === "CL 1" || c.cl === "CL 2" || c.cl === "CL 3" ? c.cl : "CL 1") as ClKey;
    clAcc[key].count += 1;
    clAcc[key].maxPoints += w;
    clAcc[key].earnedPoints += e;
    if (s === "Implemented") clAcc[key].implemented += 1;
    else if (s === "Not Implemented") clAcc[key].notImplemented += 1;
    else if (s === "N/A") clAcc[key].na += 1;
    else clAcc[key].pending += 1;
  }

  const byCl: ClBucketScore[] = (["CL 1", "CL 2", "CL 3"] as ClKey[]).map((cl) => ({
    cl,
    weight: CL_WEIGHTS[cl],
    count: clAcc[cl].count,
    maxPoints: clAcc[cl].maxPoints,
    earnedPoints: clAcc[cl].earnedPoints,
    percent: displayPct(clAcc[cl].earnedPoints, clAcc[cl].maxPoints),
    implemented: clAcc[cl].implemented,
    notImplemented: clAcc[cl].notImplemented,
    na: clAcc[cl].na,
    pending: clAcc[cl].pending,
  }));

  const compliance = displayPct(earned, maxPoints);
  const precise = roundPct(earned, maxPoints);

  return {
    implemented,
    notImplemented,
    na,
    pending,
    total: controls.length,
    maxPoints,
    earnedPoints: earned,
    compliance,
    byCl,
    formulaAr: `${earned} ÷ ${maxPoints} = ${precise}% → تُعرض ${compliance}%`,
  };
}

export function scoreAudit(map: AuditMap): ScoreBreakdown {
  return scoreControls(crfData.controls, map);
}

export function domainScores(map: AuditMap) {
  return getDomains().map((d) => {
    const items = getControlsByDomain(d.id);
    const score = scoreControls(items, map);
    return {
      ...d,
      ...score,
      applicable: score.implemented + score.notImplemented,
    };
  });
}

/** حصة الضابط من النسبة الكلية (نقاط مئوية من الـ 100) */
export function controlShareOfTotal(cl: string): number {
  const totalMax = crfData.controls.reduce((sum, c) => sum + clWeight(c.cl), 0);
  if (totalMax <= 0) return 0;
  return Math.round((clWeight(cl) / totalMax) * 10000) / 100;
}

export function demoAuditMap(): AuditMap {
  const map = emptyAuditMap();
  for (const c of crfData.controls) {
    if (c.cl === "CL 1")
      map[c.id] =
        c.theme === "strategy" || c.theme === "organization"
          ? "Implemented"
          : "Not Implemented";
    else if (c.cl === "CL 2")
      map[c.id] = c.id.endsWith(".1") || c.id.endsWith(".2") ? "Implemented" : "Pending";
    else map[c.id] = "Pending";
  }
  return map;
}
