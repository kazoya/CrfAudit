"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { EvidenceUploader } from "@/components/audit/evidence-uploader";
import { LiveScoreBar } from "@/components/audit/live-score-bar";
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
} from "@/lib/crf";
import { useAuditResults } from "@/lib/use-audit";
import { cn } from "@/lib/utils";

const statuses: AuditStatus[] = ["Pending", "Implemented", "Not Implemented", "N/A"];

const statusLabel: Record<AuditStatus, string> = {
  Pending: "قيد المراجعة",
  Implemented: "مطبّق",
  "Not Implemented": "غير مطبّق / لا يمكن تطبيقه الآن",
  "N/A": "غير منطبق (N/A)",
};

const statusClass: Record<AuditStatus, string> = {
  Pending: "border-slate-300 bg-slate-50 text-slate-700",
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
    const ids = filtered.map((c) => c.id);
    if (!ids.length) return;
    const label = statusLabel[status];
    const ok = window.confirm(
      `وسم ${ids.length} ضابطاً معروضاً كـ «${label}»؟\n\nملاحظة: إن كنت داخل مجال واحد فقط، لن يتغيّر باقي المنصة — النسبة الكلية تعتمد على كل الـ 215 ضابطاً.`,
    );
    if (!ok) return;
    setManyStatus(ids, status);
  }

  return (
    <div className="space-y-4">
      {title ? <h2 className="font-heading text-lg font-semibold">{title}</h2> : null}
      <LiveScoreBar map={map} ready={ready} />
      <HumanInTheLoop note="وسم مطبّق أو غير منطبق يغيّر النسبة فوراً حسب وزن CL. رفع الدليل لا يغيّر النسبة وحده — الحالة هي ما يُحسب." />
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
      <div className="flex flex-wrap gap-2 rounded-xl border bg-muted/30 p-3">
        <p className="w-full text-[11px] text-muted-foreground">
          وسم جماعي للضوابط المعروضة الآن ({filtered.length}
          {controls.length < 215 ? ` من أصل ${controls.length} في هذه الصفحة` : ""} — الكلي 215):
        </p>
        <Button
          type="button"
          size="sm"
          className="cursor-pointer"
          onClick={() => bulkMark("Implemented")}
        >
          الكل المعروض مطبّق
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="cursor-pointer"
          onClick={() => bulkMark("Pending")}
        >
          إعادة المعروض لمعلّق
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="cursor-pointer"
          onClick={() => bulkMark("N/A")}
        >
          المعروض غير منطبق
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        {filtered.length} ضابطاً معروضاً من أصل {controls.length}
        {!ready ? " · جاري تحميل الحالة المحلية…" : null}
      </p>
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
                const status = map[c.id] ?? "Pending";
                const w = clWeight(c.cl);
                const earned = earnedPoints(status, c.cl);
                const pct = controlPercent(status, c.cl);
                const share = controlShareOfTotal(c.cl);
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
                            {earned}/{w} · {pct}% · حصة {share}%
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
                          <div>
                            <p className="mb-1 text-xs font-medium text-muted-foreground">
                              تفاصيل المتطلب
                            </p>
                            <ul className="list-disc space-y-1 pr-5 text-sm leading-7">
                              {c.bullets.map((b) => (
                                <li key={b}>{b}</li>
                              ))}
                            </ul>
                          </div>
                        ) : null}
                        <div className="rounded-xl border border-primary/20 bg-primary/5 p-3">
                          <p className="text-xs font-medium text-primary">طرق الحل المقترحة</p>
                          <ol className="mt-2 list-decimal space-y-1.5 pr-5 text-sm leading-7">
                            {c.solution.howAr.map((h) => (
                              <li key={h}>{h}</li>
                            ))}
                          </ol>
                          <p className="mt-3 text-xs font-medium text-primary">أدلة مقترحة</p>
                          <ul className="mt-1 flex flex-wrap gap-1.5">
                            {c.solution.evidenceAr.map((e) => (
                              <li
                                key={e}
                                className="rounded-full border bg-card px-2.5 py-0.5 text-[11px]"
                              >
                                {e}
                              </li>
                            ))}
                          </ul>
                          <p className="mt-3 text-xs text-muted-foreground">
                            المالك المقترح: {c.solution.ownerAr} · {c.solution.priorityAr}
                          </p>
                        </div>
                        <div>
                          <p className="mb-2 text-xs font-medium">
                            حالة الضابط — تُحدَّث النسبة فوراً حسب وزن {c.cl}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {statuses.map((s) => (
                              <Button
                                key={s}
                                type="button"
                                size="sm"
                                variant={status === s ? "default" : "outline"}
                                className="cursor-pointer"
                                onClick={() => setStatus(c.id, s)}
                              >
                                {statusLabel[s]}
                              </Button>
                            ))}
                          </div>
                          <p className="mt-2 text-[11px] leading-5 text-muted-foreground">
                            مطبّق أو غير منطبق = {w} نقطة · غير مطبّق أو معلّق = 0 · حصة هذا الضابط من
                            الكلي ≈ {share}%
                          </p>
                        </div>
                        <EvidenceUploader controlId={c.id} />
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
