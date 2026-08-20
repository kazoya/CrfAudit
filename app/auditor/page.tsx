"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { HonestyNote } from "@/components/shared/demo-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { crfData, normalizeStatus } from "@/lib/crf";
import { useAuditResults } from "@/lib/use-audit";
import { useReview } from "@/lib/review-context";
import {
  FINDING_LABELS,
  REVIEW_STATUS_LABELS,
  emptyControlReview,
  statusLabelAr,
  type FindingLevel,
} from "@/lib/review";
import { listEvidence, formatBytes, type EvidenceMeta } from "@/lib/evidence";

export default function AuditorPage() {
  const { map, ready } = useAuditResults();
  const {
    role,
    setRole,
    pkg,
    ensureDraft,
    saveControlReview,
    setOverall,
    auditorRequestChanges,
    auditorApprove,
    ready: reviewReady,
  } = useReview();
  const [selectedId, setSelectedId] = useState(crfData.controls[0]?.id ?? "");
  const [evidence, setEvidence] = useState<EvidenceMeta[]>([]);
  const [notes, setNotes] = useState("");
  const [nextSteps, setNextSteps] = useState("");
  const [overallNotes, setOverallNotes] = useState("");
  const [overallNext, setOverallNext] = useState("");
  const [finding, setFinding] = useState<FindingLevel>("none");

  useEffect(() => {
    if (!reviewReady || !ready) return;
    ensureDraft(map);
  }, [reviewReady, ready, map, ensureDraft]);

  useEffect(() => {
    if (!pkg) return;
    setOverallNotes(pkg.overallNotes);
    setOverallNext(pkg.overallNextSteps);
  }, [pkg?.id, pkg?.overallNotes, pkg?.overallNextSteps]);

  useEffect(() => {
    if (!selectedId || !pkg) return;
    const r = pkg.controlReviews[selectedId] ?? emptyControlReview(selectedId);
    setNotes(r.note);
    setNextSteps(r.nextSteps);
    setFinding(r.finding);
    void listEvidence(selectedId).then(setEvidence).catch(() => setEvidence([]));
  }, [selectedId, pkg?.id, pkg?.controlReviews]);

  const selected = useMemo(
    () => crfData.controls.find((c) => c.id === selectedId),
    [selectedId],
  );
  const snapStatus = normalizeStatus(
    (pkg?.snapshot[selectedId] ?? map[selectedId]) as string,
  );

  if (!ready || !reviewReady) {
    return <p className="p-8 text-sm text-muted-foreground">جاري التحميل…</p>;
  }

  const status = pkg?.status ?? "draft";

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        eyebrow="Auditor workspace"
        title="مساحة المدقق"
        description="مراجعة الحزمة المُرسلة: الأدلة، الملاحظات، والخطوات التالية (CAPA) ثم اعتماد أو طلب تعديل."
        demoLabel="دور المدقق"
      />

      {role !== "auditor" ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm">
          الدور الحالي: معدّ.{" "}
          <button
            type="button"
            className="cursor-pointer font-medium text-copper underline underline-offset-4"
            onClick={() => setRole("auditor")}
          >
            بدّل إلى مدقق
          </button>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2 rounded-2xl border bg-card p-4 text-sm">
        <Badge variant="outline">{REVIEW_STATUS_LABELS[status]}</Badge>
        {pkg ? (
          <span className="text-muted-foreground">
            جولة {pkg.round}
            {pkg.submittedAt
              ? ` · أُرسلت ${new Date(pkg.submittedAt).toLocaleString()}`
              : " · لم تُرسل بعد"}
          </span>
        ) : null}
        {pkg?.scoreAtSubmit ? (
          <span className="tabular text-muted-foreground">
            امتثال عند الإرسال: {pkg.scoreAtSubmit.compliance}% (
            {pkg.scoreAtSubmit.earnedPoints}/{pkg.scoreAtSubmit.maxPoints})
          </span>
        ) : null}
        <Button asChild size="sm" variant="outline" className="ms-auto cursor-pointer">
          <Link href="/audit">عودة للاستبيان</Link>
        </Button>
      </div>

      {status === "draft" ? (
        <HonestyNote>
          لا توجد حزمة مُرسلة بعد. من صفحة الاستبيان اضغط «أرسل للمدقق» بعد وسم الضوابط ورفع الأدلة.
        </HonestyNote>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
        <aside className="max-h-[70vh] overflow-auto rounded-2xl border bg-card p-2">
          <p className="px-2 py-1.5 text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
            الضوابط
          </p>
          {crfData.controls.map((c) => {
            const st = normalizeStatus((pkg?.snapshot[c.id] ?? map[c.id]) as string);
            const hasNote = Boolean(pkg?.controlReviews[c.id]?.note);
            return (
              <button
                key={c.id}
                type="button"
                className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-right text-xs ${
                  selectedId === c.id ? "bg-primary/10 text-primary" : "hover:bg-muted/60"
                }`}
                onClick={() => setSelectedId(c.id)}
              >
                <span className="font-mono">{c.id}</span>
                <span className="truncate text-[10px] text-muted-foreground">
                  {statusLabelAr(st)}
                  {hasNote ? " · ملاحظة" : ""}
                </span>
              </button>
            );
          })}
        </aside>

        <div className="space-y-4">
          {selected ? (
            <section className="rounded-2xl border bg-card p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-xs text-primary">{selected.id}</p>
                  <h2 className="mt-1 font-heading text-base font-semibold">{selected.subTitle}</h2>
                </div>
                <Badge variant="outline">{statusLabelAr(snapStatus)}</Badge>
              </div>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{selected.requirement}</p>

              <div className="mt-4 rounded-xl border bg-muted/30 p-3">
                <p className="text-xs font-medium">أدلة مرفوعة ({evidence.length})</p>
                {evidence.length ? (
                  <ul className="mt-2 space-y-1 text-xs">
                    {evidence.map((e) => (
                      <li key={e.id}>
                        {e.fileName} · {formatBytes(e.size)}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-xs text-muted-foreground">لا أدلة لهذا الضابط.</p>
                )}
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>ملاحظة المدقق</Label>
                  <Textarea
                    value={notes}
                    disabled={status !== "submitted"}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    placeholder="ما الذي ينقص في الدليل أو التطبيق؟"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>الخطوات التالية (CAPA)</Label>
                  <Textarea
                    value={nextSteps}
                    disabled={status !== "submitted"}
                    onChange={(e) => setNextSteps(e.target.value)}
                    rows={3}
                    placeholder="إجراء تصحيحي، مالك، وموعد مقترح…"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>مستوى الملاحظة</Label>
                  <Select
                    value={finding}
                    disabled={status !== "submitted"}
                    onValueChange={(v) => setFinding(v as FindingLevel)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(Object.keys(FINDING_LABELS) as FindingLevel[]).map((k) => (
                        <SelectItem key={k} value={k}>
                          {FINDING_LABELS[k]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end">
                  <Button
                    type="button"
                    className="w-full cursor-pointer"
                    disabled={status !== "submitted"}
                    onClick={() => {
                      saveControlReview(selected.id, { note: notes, nextSteps, finding });
                      toast.success(`حُفظت ملاحظة ${selected.id}`);
                    }}
                  >
                    حفظ ملاحظة الضابط
                  </Button>
                </div>
              </div>
            </section>
          ) : null}

          <section className="rounded-2xl border bg-card p-4 sm:p-5">
            <h3 className="font-heading text-base font-semibold">خلاصة الجولة</h3>
            <div className="mt-3 space-y-3">
              <div className="space-y-1.5">
                <Label>ملاحظات عامة</Label>
                <Textarea
                  value={overallNotes}
                  disabled={status !== "submitted"}
                  onChange={(e) => setOverallNotes(e.target.value)}
                  rows={3}
                />
              </div>
              <div className="space-y-1.5">
                <Label>خطوات تالية عامة (خطة معالجة)</Label>
                <Textarea
                  value={overallNext}
                  disabled={status !== "submitted"}
                  onChange={(e) => setOverallNext(e.target.value)}
                  rows={3}
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="cursor-pointer"
                  disabled={status !== "submitted"}
                  onClick={() => {
                    setOverall(overallNotes, overallNext);
                    toast.message("حُفظت الخلاصة");
                  }}
                >
                  حفظ الخلاصة
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="cursor-pointer"
                  disabled={status !== "submitted"}
                  onClick={() => {
                    setOverall(overallNotes, overallNext);
                    auditorRequestChanges();
                    toast.success("طُلبت تعديلات — أُعيدت الحزمة للمعدّ");
                  }}
                >
                  طلب تعديلات
                </Button>
                <Button
                  type="button"
                  className="cursor-pointer"
                  disabled={status !== "submitted"}
                  onClick={() => {
                    setOverall(overallNotes, overallNext);
                    auditorApprove();
                    toast.success("اعتُمدت الجولة");
                  }}
                >
                  اعتماد الجولة
                </Button>
              </div>
            </div>
          </section>

          {pkg?.history?.length ? (
            <section className="rounded-2xl border bg-muted/20 p-4 text-xs leading-6">
              <p className="mb-2 font-medium">سجل الجولة</p>
              <ul className="space-y-1 text-muted-foreground">
                {pkg.history
                  .slice()
                  .reverse()
                  .map((h, i) => (
                    <li key={`${h.at}-${i}`}>
                      {new Date(h.at).toLocaleString()} · {h.by === "auditor" ? "مدقق" : "معدّ"} ·{" "}
                      {h.action}
                      {h.detail ? ` — ${h.detail}` : ""}
                    </li>
                  ))}
              </ul>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
