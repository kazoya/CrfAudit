"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { EvidenceUploader } from "@/components/audit/evidence-uploader";
import { LiveScoreBar } from "@/components/audit/live-score-bar";
import { SubmitToAuditorBar } from "@/components/audit/submit-to-auditor";
import { HumanInTheLoop } from "@/components/shared/human-loop";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  type AuditStatus,
  type CrfControl,
  clWeight,
  controlPercent,
  controlShareOfTotal,
  earnedPoints,
  groupBySubdomain,
  normalizeStatus,
} from "@/lib/crf";
import { useAuditResults } from "@/lib/use-audit";
import { useReview } from "@/lib/review-context";
import { canPreparerEdit } from "@/lib/review";
import { cn } from "@/lib/utils";

const statuses: AuditStatus[] = ["Implemented", "Not Implemented", "N/A"];

const statusLabel: Record<AuditStatus, string> = {
  Implemented: "مطبّق",
  "Not Implemented": "غير مطبّق",
  "N/A": "غير منطبق (N/A)",
};

const statusClass: Record<AuditStatus, string> = {
  Implemented: "border-teal-300 bg-teal-50 text-teal-800",
  "Not Implemented": "border-rose-300 bg-rose-50 text-rose-800",
  "N/A": "border-amber-300 bg-amber-50 text-amber-900",
};

export function AuditBoard({
  controls,
  title,
}: {
  controls: CrfControl[];
  title?: string;
}) {
  const { map, setStatus, setManyStatus, ready } = useAuditResults();
  const { pkg, role } = useReview();
  const editable = role === "preparer" && canPreparerEdit(pkg?.status ?? "draft");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(controls[0]?.id ?? null);
  const [clFilter, setClFilter] = useState<string>("all");

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return controls.filter((c) => {
      if (clFilter !== "all" && c.cl !== clFilter) return false;
      if (!query) return true;
      return (
        c.id.includes(query) ||
        c.requirement.toLowerCase().includes(query) ||
        c.subTitle.toLowerCase().includes(query) ||
        c.solution.howAr.some((h) => h.includes(q.trim()))
      );
    });
  }, [controls, q, clFilter]);

  const groups = useMemo(() => groupBySubdomain(filtered), [filtered]);

  function bulkMark(status: AuditStatus) {
    if (!editable) return;
    const ids = filtered.map((c) => c.id);
    if (!ids.length) return;
    const ok = window.confirm(`وسم ${ids.length} ضابطاً معروضاً كـ «${statusLabel[status]}»؟`);
    if (!ok) return;
    setManyStatus(ids, status);
  }

  return (
    <div className="space-y-4">
      {title ? <h2 className="font-heading text-lg font-semibold">{title}</h2> : null}
      <LiveScoreBar map={map} ready={ready} />
      <SubmitToAuditorBar />
      <HumanInTheLoop note="ثلاث حالات فقط: مطبّق · غير مطبّق · غير منطبق. بعد «أرسل للمدقق» تُجمَّد الحالات ويكتب المدقق الملاحظات والخطوات التالية." />
      {!editable ? (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-950">
          التعديل مقفل لهذه الجولة (الدور أو حالة الحزمة). بدّل إلى معدّ أو انتظر إعادة من المدقق.
        </p>
      ) : null}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-2.5 right-3 size-4 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="ابحث برقم الضابط أو النص أو الحل…"
            className="pr-10"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {["all", "CL 1", "CL 2", "CL 3"].map((cl) => (
            <Button
              key={cl}
              type="button"
              size="sm"
              variant={clFilter === cl ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => setClFilter(cl)}
            >
              {cl === "all" ? "الكل" : cl}
            </Button>
          ))}
        </div>
      </div>
      {editable ? (
        <div className="flex flex-wrap gap-2 rounded-xl border bg-muted/30 p-3">
          <p className="w-full text-[11px] text-muted-foreground">
            وسم جماعي للمعروض ({filtered.length}):
          </p>
          <Button type="button" size="sm" className="cursor-pointer" onClick={() => bulkMark("Implemented")}>
            مطبّق
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="cursor-pointer"
            onClick={() => bulkMark("Not Implemented")}
          >
            غير مطبّق
          </Button>
          <Button type="button" size="sm" variant="outline" className="cursor-pointer" onClick={() => bulkMark("N/A")}>
            غير منطبق
          </Button>
        </div>
      ) : null}
      <div className="space-y-6">
        {groups.map((g) => (
          <section key={g.subId} className="rounded-2xl border bg-card p-4 shadow-sm">
            <header className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p className="text-xs tracking-wide text-copper uppercase">{g.subId}</p>
                <h3 className="font-heading text-base font-semibold">{g.subTitle || "ضوابط"}</h3>
              </div>
              <Badge variant="outline">{g.items.length} ضابط</Badge>
            </header>
            <ul className="space-y-2">
              {g.items.map((c) => {
                const open = openId === c.id;
                const status = normalizeStatus(map[c.id]);
                const w = clWeight(c.cl);
                const earned = earnedPoints(status, c.cl);
                const pct = controlPercent(status, c.cl);
                const share = controlShareOfTotal(c.cl);
                const review = pkg?.controlReviews[c.id];
                return (
                  <li key={c.id} className="rounded-xl border border-border/80 bg-background/60">
                    <button
                      type="button"
                      className="flex w-full cursor-pointer items-start gap-3 px-3 py-3 text-right"
                      onClick={() => setOpenId(open ? null : c.id)}
                    >
                      <span className="mt-0.5 shrink-0 rounded-md bg-primary/10 px-2 py-0.5 font-mono text-xs text-primary">
                        {c.id}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <Badge variant="outline" className="text-[10px]">
                            {c.cl} · وزن {w}
                          </Badge>
                          <span
                            className={cn(
                              "rounded-full border px-2 py-0.5 text-[10px]",
                              statusClass[status],
                            )}
                          >
                            {statusLabel[status]}
                          </span>
                          <span className="rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[10px] text-primary tabular">
                            {earned}/{w} · {pct}%
                          </span>
                        </span>
                        <span className="mt-1 block text-sm leading-7">{c.requirement}</span>
                      </span>
                      <ChevronDown
                        className={cn(
                          "mt-1 size-4 shrink-0 text-muted-foreground transition",
                          open && "rotate-180",
                        )}
                      />
                    </button>
                    {open ? (
                      <div className="space-y-4 border-t px-3 py-4">
                        {c.bullets.length ? (
                          <ul className="list-disc space-y-1 pr-5 text-sm leading-7">
                            {c.bullets.map((b) => (
                              <li key={b}>{b}</li>
                            ))}
                          </ul>
                        ) : null}
                        <div className="rounded-xl border border-primary/20 bg-primary/5 p-3">
                          <p className="text-xs font-medium text-primary">طرق الحل المقترحة</p>
                          <ol className="mt-2 list-decimal space-y-1.5 pr-5 text-sm leading-7">
                            {c.solution.howAr.map((h) => (
                              <li key={h}>{h}</li>
                            ))}
                          </ol>
                        </div>
                        <div>
                          <p className="mb-2 text-xs font-medium">حالة الضابط (ثلاث فقط)</p>
                          <div className="flex flex-wrap gap-2">
                            {statuses.map((s) => (
                              <Button
                                key={s}
                                type="button"
                                size="sm"
                                variant={status === s ? "default" : "outline"}
                                className="cursor-pointer"
                                disabled={!editable}
                                onClick={() => setStatus(c.id, s)}
                              >
                                {statusLabel[s]}
                              </Button>
                            ))}
                          </div>
                          <p className="mt-2 text-[11px] text-muted-foreground">
                            حصة الضابط ≈ {share}% من الكلي
                          </p>
                        </div>
                        <EvidenceUploader controlId={c.id} />
                        {review && (review.note || review.nextSteps) ? (
                          <div className="rounded-xl border border-teal-200 bg-teal-50/80 p-3 text-sm">
                            <p className="text-xs font-medium text-teal-900">ملاحظة المدقق</p>
                            {review.note ? <p className="mt-1 leading-7">{review.note}</p> : null}
                            {review.nextSteps ? (
                              <p className="mt-2 text-xs text-teal-800">
                                خطوات تالية: {review.nextSteps}
                              </p>
                            ) : null}
                          </div>
                        ) : null}
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
