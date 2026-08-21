"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { HonestyNote } from "@/components/shared/demo-badge";
import { Button } from "@/components/ui/button";
import { useAuditResults } from "@/lib/use-audit";
import { useReview } from "@/lib/review-context";
import { COMPANY_STORAGE_KEY, scoreAudit } from "@/lib/crf";
import { countCoverage, scoreAfterAuditorDecisions } from "@/lib/review";
import {
  applyPortablePackage,
  buildAuditReportHtml,
  buildPortablePackage,
  downloadJson,
  downloadText,
  parsePortablePackage,
} from "@/lib/package-io";

export default function PackagePage() {
  const { map, ready, persist } = useAuditResults();
  const { pkg, replacePackage, ready: reviewReady, setRole } = useReview();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const claim = ready ? scoreAudit(map) : null;
  const after =
    pkg && ready
      ? scoreAfterAuditorDecisions(pkg.snapshot ?? map, pkg.controlReviews)
      : null;
  const cov = pkg ? countCoverage(pkg) : null;

  async function exportCurrent() {
    const companyRaw = localStorage.getItem(COMPANY_STORAGE_KEY);
    let companyDetails: Record<string, string> = {};
    let companyName = pkg?.companyName || "شركة";
    try {
      if (companyRaw) {
        companyDetails = JSON.parse(companyRaw) as Record<string, string>;
        companyName = companyDetails["Company Name"] || companyName;
      }
    } catch {
      /* ignore */
    }
    const portable = buildPortablePackage({
      map,
      review: pkg,
      companyName,
      companyDetails,
      evidenceFiles: [],
    });
    downloadJson(`CRF-audit-package-${Date.now()}.json`, portable);
    toast.success("تم تنزيل حزمة الحالات + مراجعات المدقق (JSON)");
  }

  function exportReport() {
    if (!pkg) {
      toast.error("لا توجد حزمة مراجعة بعد");
      return;
    }
    const html = buildAuditReportHtml(pkg, map);
    downloadText(`CRF-audit-result-${Date.now()}.html`, html, "text/html;charset=utf-8");
    downloadJson(`CRF-audit-result-${Date.now()}.json`, {
      ...buildPortablePackage({ map, review: pkg, companyName: pkg.companyName }),
      officialScore: after,
    });
    toast.success("تم تنزيل تقرير HTML + JSON للمراجعة والتعديل");
  }

  async function onImport(file: File | null) {
    if (!file) return;
    setBusy(true);
    try {
      const text = await file.text();
      const portable = parsePortablePackage(JSON.parse(text));
      await applyPortablePackage(portable, {
        persistMap: persist,
        persistReview: replacePackage,
      });
      setRole("preparer");
      toast.success(
        `استُوردت حزمة «${portable.companyName}» — ${portable.evidenceFiles.length} دليل مضمّن. راجع الاستبيان ثم أرسل للمدقق.`,
      );
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "تعذّر الاستيراد");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        eyebrow="Live package cycle"
        title="الحزمة والمثال الحي"
        description="نزّل مثالاً قابلاً للتعديل، ارفعه بعد التعديل، أرسل للمدقق لقبول/رفض كل دليل، ثم نزّل نتيجة الأوديت وأعد الدورة."
      />
      <HonestyNote>
        الهدف: الشركة ترفع أدلة تغطية النقاط وتحدد مطبّق / غير مطبّق / غير منطبق. المدقق (الوكيل) يقرر لكل
        نقطة: مقبول أو مرفوض. النتيجة قابلة للتنزيل ثم التعديل وإعادة الرفع.
      </HonestyNote>

      <section className="rounded-2xl border bg-card p-5 space-y-3">
        <h2 className="font-heading text-lg font-semibold">1) مثال حي جاهز</h2>
        <p className="text-sm leading-7 text-muted-foreground">
          ملف JSON فيه 215 ضابطاً، ادّعاءات تجريبية على نقاط مختارة، ودليلان نصيّان لـ 1.1.1 و 2.1.1.
          عدّله محلياً أو استورده كما هو للتجربة.
        </p>
        <Button asChild className="cursor-pointer">
          <a href="/examples/crf-live-sample-package.json" download>
            تنزيل المثال الحي
          </a>
        </Button>
      </section>

      <section className="rounded-2xl border bg-card p-5 space-y-3">
        <h2 className="font-heading text-lg font-semibold">2) استيراد بعد التعديل</h2>
        <p className="text-sm leading-7 text-muted-foreground">
          ارفع ملف الحزمة (المثال المعدَّل أو نتيجة سابقة). تُحمَّل الحالات والأدلة المضمّنة وتصبح جاهزة
          للإرسال للمدقق.
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => void onImport(e.target.files?.[0] ?? null)}
        />
        <Button
          type="button"
          variant="outline"
          className="cursor-pointer"
          disabled={busy || !ready || !reviewReady}
          onClick={() => inputRef.current?.click()}
        >
          {busy ? "جاري الاستيراد…" : "رفع حزمة JSON"}
        </Button>
        <Button asChild variant="outline" className="cursor-pointer">
          <Link href="/audit">افتح الاستبيان بعد الاستيراد</Link>
        </Button>
      </section>

      <section className="rounded-2xl border bg-card p-5 space-y-3">
        <h2 className="font-heading text-lg font-semibold">3) تصدير الحالة الحالية / نتيجة الأوديت</h2>
        <div className="grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
          <p>
            ادّعاء الشركة الآن:{" "}
            <strong className="text-foreground">{claim ? `${claim.compliance}%` : "—"}</strong>
          </p>
          <p>
            بعد قبول المدقق:{" "}
            <strong className="text-foreground">{after ? `${after.compliance}%` : "—"}</strong>
            {cov ? ` · مقبول ${cov.accepted} / مرفوض ${cov.rejected}` : null}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" className="cursor-pointer" onClick={() => void exportCurrent()}>
            تنزيل حزمة العمل الحالية
          </Button>
          <Button
            type="button"
            variant="outline"
            className="cursor-pointer"
            onClick={exportReport}
            disabled={!pkg}
          >
            تنزيل نتيجة الأوديت (HTML + JSON)
          </Button>
          <Button asChild variant="outline" className="cursor-pointer">
            <Link href="/auditor">مساحة المدقق — قبول/رفض</Link>
          </Button>
        </div>
      </section>

      <section className="rounded-2xl border border-dashed p-5 text-sm leading-7 text-muted-foreground">
        <p className="font-medium text-foreground">دورة العمل المقترحة للشركة</p>
        <ol className="mt-2 list-decimal space-y-1 pr-5">
          <li>تنزيل المثال → تعديل ادّعاءات الضوابط وملفات الأدلة</li>
          <li>رفع الحزمة هنا → مراجعة في الاستبيان → أرسل للمدقق</li>
          <li>المدقق يقبل أو يرفض تغطية كل نقطة مع ملاحظة وخطوات تالية</li>
          <li>تنزيل تقرير النتيجة → تعديل المرفوض → إعادة الرفع لجولة جديدة</li>
        </ol>
      </section>
    </div>
  );
}
