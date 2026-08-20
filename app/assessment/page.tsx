"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  type AssessmentValues,
  defaultAssessment,
  evidenceOptions,
  loadAssessment,
  saveAssessment,
  toolOptions,
} from "@/lib/assessment";

const textFields: { key: keyof AssessmentValues; label: string }[] = [
  { key: "companyType", label: "نوع الخدمات الرئيسية" },
  { key: "hostingModel", label: "نموذج الاستضافة (ذاتي / مستضاف / سحابة)" },
  { key: "managedSecurity", label: "خدمات أمن مدارة؟" },
  { key: "ncaAssessed", label: "هل قُيّمتم من NCA؟" },
  { key: "governanceOwner", label: "مالك الحوكمة السيبرانية" },
  { key: "inventoryMaturity", label: "نضج جرد الأصول" },
  { key: "iamMfa", label: "حالة MFA / IAM" },
  { key: "loggingSiem", label: "المراقبة والسجلات / SIEM" },
  { key: "incidentReady", label: "جاهزية الاستجابة للحوادث" },
  { key: "thirdPartyRisk", label: "إدارة مخاطر الأطراف الثالثة" },
];

export default function AssessmentPage() {
  const [values, setValues] = useState<AssessmentValues>(defaultAssessment);

  useEffect(() => {
    setValues(loadAssessment());
  }, []);

  function toggle(listKey: "evidenceStore" | "tools", item: string) {
    setValues((v) => {
      const list = v[listKey];
      const next = list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
      return { ...v, [listKey]: next };
    });
  }

  function save() {
    saveAssessment(values);
    toast.success("حُفظ التقييم محلياً");
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        eyebrow="Discovery Assessment"
        title="تقييم جاهزية CRF"
        description="أسئلة اكتشاف سريعة قبل جلسة التدقيق الكامل — تُحفظ في المتصفح."
        actions={
          <Button asChild variant="outline" className="cursor-pointer">
            <Link href="/assessment/results">النتائج</Link>
          </Button>
        }
      />
      <div className="space-y-4 rounded-2xl border bg-card p-5">
        {textFields.map((f) => (
          <div key={f.key} className="space-y-1.5">
            <Label htmlFor={String(f.key)}>{f.label}</Label>
            <Input
              id={String(f.key)}
              value={String(values[f.key] ?? "")}
              onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
            />
          </div>
        ))}
        <div>
          <p className="mb-2 text-sm font-medium">أين تُحفظ الأدلة اليوم؟</p>
          <div className="flex flex-wrap gap-3">
            {evidenceOptions.map((o) => (
              <label key={o} className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={values.evidenceStore.includes(o)}
                  onCheckedChange={() => toggle("evidenceStore", o)}
                />
                {o}
              </label>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 text-sm font-medium">أدوات متوفرة</p>
          <div className="flex flex-wrap gap-3">
            {toolOptions.map((o) => (
              <label key={o} className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={values.tools.includes(o)}
                  onCheckedChange={() => toggle("tools", o)}
                />
                {o}
              </label>
            ))}
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="notes">ملاحظات</Label>
          <Textarea
            id="notes"
            value={values.notes}
            onChange={(e) => setValues((v) => ({ ...v, notes: e.target.value }))}
            rows={4}
          />
        </div>
        <Button type="button" className="cursor-pointer" onClick={save}>
          حفظ التقييم
        </Button>
      </div>
    </div>
  );
}
