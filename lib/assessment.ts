import { z } from "zod";

export const STORAGE_KEY = "crf-discovery-assessment";
const text = z.string();
const list = z.array(z.string());

export const assessmentSchema = z.object({
  companyType: text,
  hostingModel: text,
  managedSecurity: text,
  ncaAssessed: text,
  governanceOwner: text,
  inventoryMaturity: text,
  iamMfa: text,
  loggingSiem: text,
  incidentReady: text,
  thirdPartyRisk: text,
  evidenceStore: list,
  tools: list,
  notes: text,
});

export type AssessmentValues = z.infer<typeof assessmentSchema>;

export const defaultAssessment: AssessmentValues = {
  companyType: "",
  hostingModel: "",
  managedSecurity: "",
  ncaAssessed: "",
  governanceOwner: "",
  inventoryMaturity: "",
  iamMfa: "",
  loggingSiem: "",
  incidentReady: "",
  thirdPartyRisk: "",
  evidenceStore: [],
  tools: [],
  notes: "",
};

export const evidenceOptions = ["SharePoint", "مجلدات", "GRC", "Tickets", "لا يوجد"];
export const toolOptions = ["إكسل فقط", "SIEM", "EDR", "IAM", "PAM", "CMDB", "غير معروف"];

export function loadAssessment(): AssessmentValues {
  if (typeof window === "undefined") return defaultAssessment;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultAssessment;
    return { ...defaultAssessment, ...JSON.parse(raw) };
  } catch {
    return defaultAssessment;
  }
}

export function saveAssessment(values: AssessmentValues) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
}

export function summarizeAssessment(values: AssessmentValues) {
  const filled = Object.values(values).filter((value) =>
    Array.isArray(value) ? value.length > 0 : Boolean(value && String(value).trim()),
  ).length;
  const total = Object.keys(defaultAssessment).length;
  return { filled, total, pct: Math.round((filled / total) * 100) };
}
