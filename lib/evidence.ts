/**
 * آلية رفع الأدلة — صيغ وحدود واضحة للمستثمر والمؤسسة.
 * التخزين الحالي: IndexedDB على جهاز المستخدم (طبقة إنتاج للطيار).
 * المرحلة التالية: Object Storage مركزي مع صلاحيات مؤسسة.
 */

export const EVIDENCE_SPEC = {
  maxFilesPerControl: 5,
  maxBytesPerFile: 5 * 1024 * 1024, // 5 MB
  acceptedExtensions: [
    ".pdf",
    ".png",
    ".jpg",
    ".jpeg",
    ".webp",
    ".docx",
    ".xlsx",
    ".txt",
  ] as const,
  acceptedMime: [
    "application/pdf",
    "image/png",
    "image/jpeg",
    "image/webp",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "text/plain",
  ] as const,
  namingHintAr:
    "CRF-{رقم_الضابط}-{نوع_الدليل}-{YYYYMMDD}.{امتداد} — مثال: CRF-1.1.1-policy-20260821.pdf",
} as const;

export type EvidenceMeta = {
  id: string;
  controlId: string;
  fileName: string;
  mime: string;
  size: number;
  uploadedAt: string;
};

const DB_NAME = "crf-evidence-v1";
const STORE = "files";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, { keyPath: "id" });
        store.createIndex("controlId", "controlId", { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export function validateEvidenceFile(file: File): string | null {
  const lower = file.name.toLowerCase();
  const okExt = EVIDENCE_SPEC.acceptedExtensions.some((ext) => lower.endsWith(ext));
  if (!okExt) {
    return `صيغة غير مقبولة. المسموح: ${EVIDENCE_SPEC.acceptedExtensions.join(" ")}`;
  }
  if (file.size > EVIDENCE_SPEC.maxBytesPerFile) {
    return `الحجم يتجاوز ${(EVIDENCE_SPEC.maxBytesPerFile / (1024 * 1024)).toFixed(0)} MB`;
  }
  return null;
}

export async function listEvidence(controlId: string): Promise<EvidenceMeta[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const idx = tx.objectStore(STORE).index("controlId");
    const req = idx.getAll(controlId);
    req.onsuccess = () => {
      const rows = (req.result as Array<EvidenceMeta & { blob?: Blob }>).map((r) => ({
        id: r.id,
        controlId: r.controlId,
        fileName: r.fileName,
        mime: r.mime,
        size: r.size,
        uploadedAt: r.uploadedAt,
      }));
      resolve(rows.sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt)));
    };
    req.onerror = () => reject(req.error);
  });
}

export async function countEvidence(controlId: string): Promise<number> {
  const list = await listEvidence(controlId);
  return list.length;
}

export async function addEvidence(controlId: string, file: File): Promise<EvidenceMeta> {
  const err = validateEvidenceFile(file);
  if (err) throw new Error(err);
  const existing = await listEvidence(controlId);
  if (existing.length >= EVIDENCE_SPEC.maxFilesPerControl) {
    throw new Error(`الحد الأقصى ${EVIDENCE_SPEC.maxFilesPerControl} ملفات لكل ضابط`);
  }
  const meta: EvidenceMeta & { blob: Blob } = {
    id: `${controlId}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    controlId,
    fileName: file.name,
    mime: file.type || "application/octet-stream",
    size: file.size,
    uploadedAt: new Date().toISOString(),
    blob: file,
  };
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(meta);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  const { blob: _b, ...rest } = meta;
  return rest;
}

export async function removeEvidence(id: string): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function downloadEvidence(id: string): Promise<void> {
  const db = await openDb();
  const row = await new Promise<EvidenceMeta & { blob: Blob }>((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const req = tx.objectStore(STORE).get(id);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  if (!row?.blob) throw new Error("الملف غير موجود");
  const url = URL.createObjectURL(row.blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = row.fileName;
  a.click();
  URL.revokeObjectURL(url);
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}
