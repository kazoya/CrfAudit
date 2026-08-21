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
  COVERAGE_LABELS,
  FINDING_LABELS,
  REVIEW_STATUS_LABELS,
  countCoverage,
  emptyControlReview,
  scoreAfterAuditorDecisions,
  statusLabelAr,
  type CoverageDecision,
  type FindingLevel,
} from "@/lib/review";
import { listEvidence, formatBytes, type EvidenceMeta } from "@/lib/evidence";
import {
  buildAuditReportHtml,
  buildPortablePackage,
  downloadJson,
  downloadText,
} from "@/lib/package-io";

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
  const [filter, setFilter] = useState<"claimed" | "all" | "undecided">("claimed");
  const [selectedId, setSelectedId] = useState("");
  const [evidence, setEvidence] = useState<EvidenceMeta[]>([]);
  const [notes, setNotes] = useState("");
  const [nextSteps, setNextSteps] = useState("");
  const [overallNotes, setOverallNotes] = useState("");
  const [overallNext, setOverallNext] = useState("");
  const [finding, setFinding] = useState<FindingLevel>("none");
  const [coverage, setCoverage] = useState<CoverageDecision>("undecided");

  useEffect(() => {
    if (!reviewReady || !ready) return;
    ensureDraft(map);
  }, [reviewReady, ready, map, ensureDraft]);

  useEffect(() => {
    if (!pkg) return;
    setOverallNotes(pkg.overallNotes);
    setOverallNext(pkg.overallNextSteps);
  }, [pkg?.id, pkg?.overallNotes, pkg?.overallNextSteps]);

  const visibleControls = useMemo(() => {
    const snap = pkg?.snapshot ?? map;
    return crfData.controls.filter((c) => {
      const st = normalizeStatus(snap[c.id]);
      const cov = pkg?.controlReviews[c.id]?.coverage ?? "undecided";
      if (filter === "all") return true;
      if (filter === "undecided") return cov === "undecided";
      return st === "Implemented" || st === "N/A";
    });
  }, [pkg, map, filter]);

  useEffect(() => {
    if (!visibleControls.length) return;
    if (!selectedId || !visibleControls.some((c) => c.id === selectedId)) {
      setSelectedId(visibleControls[0].id);
    }
  }, [visibleControls, selectedId]);

  useEffect(() => {
    if (!selectedId || !pkg) return;
    const r = pkg.controlReviews[selectedId] ?? emptyControlReview(selectedId);
    setNotes(r.note);
    setNextSteps(r.nextSteps);
    setFinding(r.finding);
    setCoverage(r.coverage);
    void listEvidence(selectedId).then(setEvidence).catch(() => setEvidence([]));
  }, [selectedId, pkg?.id, pkg?.controlReviews]);

  const selected = useMemo(
    () => crfData.controls.find((c) => c.id === selectedId),
    [selectedId],
  );
  const snapStatus = normalizeStatus(
    (pkg?.snapshot[selectedId] ?? map[selectedId]) as string,
  );
  const after = pkg
    ? scoreAfterAuditorDecisions(pkg.snapshot ?? map, pkg.controlReviews)
    : null;
  const covCount = pkg ? countCoverage(pkg) : null;

  if (!ready || !reviewReady) {
    return <p className="p-8 text-sm text-muted-foreground">جاري التحميل…</p>;
  }

  const status = pkg?.status ?? "draft";
  const canDecide = status === "submitted";

  function saveDecision(nextCoverage: CoverageDecision) {
    if (!selected) return;
    setCoverage(nextCoverage);
    saveControlReview(selected.id, {
      note: notes,
      nextSteps,
      finding,
      coverage: nextCoverage,
    });
    toast.success(
      nextCoverage === "accepted"
        ? `قُبلت تغطية ${selected.id}`
        : nextCoverage === "rejected"
          ? `رُفضت تغطية ${selected.id}`
          : `أُلغيت القرار لـ ${selected.id}`,
    );
  }

  function downloadResult() {
    if (!pkg) return;
    downloadText(
      `CRF-audit-result-${Date.now()}.html`,
      buildAuditReportHtml(pkg, map),
      "text/html;charset=utf-8",
    );
    downloadJson(
      `CRF-audit-result-${Date.now()}.json`,
      buildPortablePackage({
        map: pkg.snapshot,
        review: pkg,
        companyName: pkg.companyName,
      }),
    );
    toast.success("نُزّلت نتيجة الأوديت (HTML + JSON)");
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        eyebrow="Auditor / Agent"
        title="وكيل التدقيق — قبول أو رفض التغطية"
        description="لكل نقطة: هل دليل الشركة يغطي الضابط فعلاً؟ القبول يدخل في نتيجة الأوديت الرسمية؛ الرفض يعيده للشركة مع خطوات تالية."
        demoLabel="دور المدقق"
      />

      {role !== "auditor" ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm">
          الدور الحالي: معدّ الشركة.{" "}
          <button
            type="button"
            className="cursor-pointer font-medium text-copper underline underline-offset-4"
            onClick={() => setRole("auditor")}
          >
            بدّل إلى مدقق
          </button>
        </div>
      ) : null}

      <div className="grid gap-3 rounded-2xl border bg-card p-4 sm:grid-cols-4">
        <div>
          <p className="text-xs text-muted-foreground">حالة الحزمة</p>
          <p className="text-sm font-medium">{REVIEW_STATUS_LABELS[status]}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">ادّعاء الشركة</p>
          <p className="text-sm font-medium tabular">
            {pkg?.scoreAtSubmit.compliance ?? "—"}%
          </p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">نتيجة بعد القبول</p>
          <p className="text-sm font-medium tabular text-primary">
            {after ? `${after.compliance}%` : "—"}
          </p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">قرارات</p>
          <p className="text-sm font-medium">
            {covCount
              ? `✓${covCount.accepted} · ✗${covCount.rejected} · ؟${covCount.undecided}`
              : "—"}
          </p>
        </div>
      </div>

      {status === "draft" ? (
        <HonestyNote>
          لا حزمة مُرسلة بعد. الشركة ترفع الأدلة من الاستبيان أو تستورد المثال من{" "}
          <Link href="/package" className="underline">
            الحزمة والمثال
          </Link>{" "}
          ثم تضغط «أرسل للمدقق».
        </HonestyNote>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["claimed", "ادّعاءات الشركة فقط"],
            ["undecided", "لم يُبتّ بعد"],
            ["all", "كل الضوابط"],
          ] as const
        ).map(([id, label]) => (
          <Button
            key={id}
            type="button"
            size="sm"
            variant={filter === id ? "default" : "outline"}
            className="cursor-pointer"
            onClick={() => setFilter(id)}
          >
            {label}
          </Button>
        ))}
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="ms-auto cursor-pointer"
          onClick={downloadResult}
          disabled={!pkg}
        >
          تنزيل نتيجة الأوديت
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
        <aside className="max-h-[70vh] overflow-auto rounded-2xl border bg-card p-2">
          <p className="px-2 py-1.5 text-[10px] text-muted-foreground">
            {visibleControls.length} نقطة
          </p>
          {visibleControls.map((c) => {
            const st = normalizeStatus((pkg?.snapshot[c.id] ?? map[c.id]) as string);
            const cov = pkg?.controlReviews[c.id]?.coverage ?? "undecided";
            return (
              <button
                key={c.id}
                type="button"
                className={`flex w-full cursor-pointer flex-col gap-0.5 rounded-lg px-2 py-1.5 text-right text-xs ${
                  selectedId === c.id ? "bg-primary/10 text-primary" : "hover:bg-muted/60"
                }`}
                onClick={() => setSelectedId(c.id)}
              >
                <span className="flex justify-between gap-2 font-mono">
                  <span>{c.id}</span>
                  <span>
                    {cov === "accepted" ? "✓" : cov === "rejected" ? "✗" : "·"}
                  </span>
                </span>
                <span className="truncate text-[10px] text-muted-foreground">
                  {statusLabelAr(st)} · {COVERAGE_LABELS[cov]}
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
                  <h2 className="mt-1 font-heading text-base font-semibold">
                    {selected.subTitle}
                  </h2>
                </div>
                <div className="flex flex-wrap gap-1">
                  <Badge variant="outline">ادّعاء: {statusLabelAr(snapStatus)}</Badge>
                  <Badge variant="outline">{COVERAGE_LABELS[coverage]}</Badge>
                </div>
              </div>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                {selected.requirement}
              </p>

              <div className="mt-4 rounded-xl border bg-muted/30 p-3">
                <p className="text-xs font-medium">أدلة الشركة ({evidence.length})</p>
                {evidence.length ? (
                  <ul className="mt-2 space-y-1 text-xs">
                    {evidence.map((e) => (
                      <li key={e.id}>
                        {e.fileName} · {formatBytes(e.size)}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-xs text-rose-700">
                    لا أدلة — غالباً يُرفض ادّعاء «مطبّق» ما لم يوجد مبرّر واضح.
                  </p>
                )}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  type="button"
                  className="cursor-pointer bg-teal-700 hover:bg-teal-800"
                  disabled={!canDecide}
                  onClick={() => saveDecision("accepted")}
                >
                  قبول التغطية
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  className="cursor-pointer"
                  disabled={!canDecide}
                  onClick={() => saveDecision("rejected")}
                >
                  رفض التغطية
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="cursor-pointer"
                  disabled={!canDecide}
                  onClick={() => saveDecision("undecided")}
                >
                  إلغاء القرار
                </Button>
              </div>

              <div className="mt-4 grid gap-3">
                <div className="space-y-1.5">
                  <Label>ملاحظة المدقق</Label>
                  <Textarea
                    value={notes}
                    disabled={!canDecide}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    placeholder="لماذا قُبل أو رُفض؟ ما الناقص في الدليل؟"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>الخطوات التالية للشركة</Label>
                  <Textarea
                    value={nextSteps}
                    disabled={!canDecide}
                    onChange={(e) => setNextSteps(e.target.value)}
                    rows={3}
                    placeholder="ما الذي يجب تعديله قبل إعادة الرفع؟"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>مستوى الملاحظة</Label>
                    <Select
                      value={finding}
                      disabled={!canDecide}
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
                      variant="outline"
                      className="w-full cursor-pointer"
                      disabled={!canDecide}
                      onClick={() => saveDecision(coverage)}
                    >
                      حفظ الملاحظة مع القرار الحالي
                    </Button>
                  </div>
                </div>
              </div>
            </section>
          ) : null}

          <section className="rounded-2xl border bg-card p-4 sm:p-5">
            <h3 className="font-heading text-base font-semibold">إغلاق الجولة</h3>
            <div className="mt-3 space-y-3">
              <div className="space-y-1.5">
                <Label>ملاحظات عامة</Label>
                <Textarea
                  value={overallNotes}
                  disabled={!canDecide}
                  onChange={(e) => setOverallNotes(e.target.value)}
                  rows={2}
                />
              </div>
              <div className="space-y-1.5">
                <Label>خطة معالجة عامة</Label>
                <Textarea
                  value={overallNext}
                  disabled={!canDecide}
                  onChange={(e) => setOverallNext(e.target.value)}
                  rows={2}
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="cursor-pointer"
                  disabled={!canDecide}
                  onClick={() => {
                    setOverall(overallNotes, overallNext);
                    auditorRequestChanges();
                    toast.success("أُعيدت للشركة للتعديل وإعادة الرفع");
                  }}
                >
                  إعادة للشركة (تعديل + إعادة رفع)
                </Button>
                <Button
                  type="button"
                  className="cursor-pointer"
                  disabled={!canDecide}
                  onClick={() => {
                    if (covCount && covCount.undecided > 0) {
                      const ok = window.confirm(
                        `ما زال ${covCount.undecided} ضابطاً بلا قرار قبول/رفض. الاعتماد الآن؟`,
                      );
                      if (!ok) return;
                    }
                    setOverall(overallNotes, overallNext);
                    auditorApprove();
                    toast.success("اعتُمدت نتيجة الأوديت — يمكن تنزيل التقرير");
                  }}
                >
                  اعتماد نتيجة الأوديت
                </Button>
                <Button asChild variant="outline" className="cursor-pointer">
                  <Link href="/package">صفحة الحزمة والتنزيل</Link>
                </Button>
              </div>
            </div>
          </section>

          {pkg?.history?.length ? (
            <section className="rounded-2xl border bg-muted/20 p-4 text-xs leading-6">
              <p className="mb-2 font-medium">سجل الجولات</p>
              <ul className="space-y-1 text-muted-foreground">
                {pkg.history
                  .slice()
                  .reverse()
                  .map((h, i) => (
                    <li key={`${h.at}-${i}`}>
                      {new Date(h.at).toLocaleString()} ·{" "}
                      {h.by === "auditor" ? "مدقق" : "شركة"} · {h.action}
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
