"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
  type AssessmentValues,
  defaultAssessment,
  loadAssessment,
  summarizeAssessment,
} from "@/lib/assessment";

export default function AssessmentResultsPage() {
  const [values, setValues] = useState<AssessmentValues>(defaultAssessment);
  useEffect(() => {
    setValues(loadAssessment());
  }, []);
  const summary = summarizeAssessment(values);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        eyebrow="Assessment Results"
        title="نتائج تقييم الجاهزية"
        description="اكتمال إجابات الاكتشاف — ليست درجة امتثال CRF."
        actions={
          <Button asChild variant="outline" className="cursor-pointer">
            <Link href="/assessment">تعديل</Link>
          </Button>
        }
      />
      <div className="rounded-2xl border bg-card p-5">
        <p className="text-sm text-muted-foreground">اكتمال النموذج</p>
        <p className="font-heading text-4xl font-bold">{summary.pct}%</p>
        <Progress value={summary.pct} className="mt-3" />
        <p className="mt-2 text-xs text-muted-foreground">
          {summary.filled} / {summary.total} حقول
        </p>
      </div>
      <Button asChild className="cursor-pointer">
        <Link href="/audit">الانتقال لاستبيان Audit</Link>
      </Button>
    </div>
  );
}
