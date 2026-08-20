"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  EVIDENCE_SPEC,
  addEvidence,
  downloadEvidence,
  formatBytes,
  listEvidence,
  removeEvidence,
  type EvidenceMeta,
} from "@/lib/evidence";

export function EvidenceUploader({ controlId }: { controlId: string }) {
  const [items, setItems] = useState<EvidenceMeta[]>([]);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    try {
      setItems(await listEvidence(controlId));
    } catch {
      setItems([]);
    }
  }, [controlId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function onPick(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    try {
      for (const file of Array.from(files)) {
        await addEvidence(controlId, file);
      }
      toast.success("رُفع الدليل بنجاح");
      await refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "تعذّر الرفع");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-xl border border-dashed border-primary/30 bg-card p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-primary">رفع أدلة الضابط {controlId}</p>
          <p className="mt-0.5 text-[11px] leading-5 text-muted-foreground">
            الصيغ: {EVIDENCE_SPEC.acceptedExtensions.join(" ")} · حتى{" "}
            {EVIDENCE_SPEC.maxFilesPerControl} ملفات · أقصى ملف{" "}
            {EVIDENCE_SPEC.maxBytesPerFile / (1024 * 1024)} MB
          </p>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border bg-background px-3 py-1.5 text-xs font-medium hover:border-gold/50">
          <Upload className="size-3.5" />
          {busy ? "جاري الرفع…" : "اختر ملفاً"}
          <input
            type="file"
            className="hidden"
            multiple
            accept={EVIDENCE_SPEC.acceptedExtensions.join(",")}
            disabled={busy}
            onChange={(e) => {
              void onPick(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
      </div>
      {items.length ? (
        <ul className="mt-3 space-y-1.5">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-2 rounded-lg border bg-background px-2.5 py-1.5 text-xs"
            >
              <span className="min-w-0 truncate">
                {item.fileName}
                <span className="text-muted-foreground"> · {formatBytes(item.size)}</span>
              </span>
              <span className="flex shrink-0 gap-1">
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="size-7 cursor-pointer"
                  onClick={() =>
                    downloadEvidence(item.id).catch(() => toast.error("تعذّر التنزيل"))
                  }
                  aria-label="تنزيل"
                >
                  <Download className="size-3.5" />
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="size-7 cursor-pointer text-destructive"
                  onClick={() =>
                    removeEvidence(item.id)
                      .then(refresh)
                      .then(() => toast.message("حُذف الدليل"))
                      .catch(() => toast.error("تعذّر الحذف"))
                  }
                  aria-label="حذف"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-[11px] text-muted-foreground">لا أدلة مرفوعة لهذا الضابط بعد.</p>
      )}
    </div>
  );
}
