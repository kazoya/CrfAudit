"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { HonestyNote } from "@/components/shared/demo-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { COMPANY_STORAGE_KEY, crfData } from "@/lib/crf";
import { toast } from "sonner";

type CompanyState = Record<string, string>;

export default function CompanyPage() {
  const fields = crfData.companyFields;
  const [values, setValues] = useState<CompanyState>({});

  useEffect(() => {
    try {
      const raw = localStorage.getItem(COMPANY_STORAGE_KEY);
      if (raw) setValues(JSON.parse(raw) as CompanyState);
    } catch {
      /* ignore */
    }
  }, []);

  function save() {
    localStorage.setItem(COMPANY_STORAGE_KEY, JSON.stringify(values));
    toast.success("حُفظت بيانات الشركة محلياً");
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow="Company's Details"
        title="بيانات الشركة كما في النموذج"
        description="نفس حقول ورقة Company's Details — تُحفظ في المتصفح فقط لتجهيز تقرير التدقيق."
      />
      <HonestyNote>لا تُرسل البيانات لأي خادم في هذا التصور. التخزين محلي على جهازك.</HonestyNote>
      <div className="mt-6 space-y-4 rounded-2xl border bg-card p-5">
        {fields.map((field) => (
          <div key={field} className="space-y-1.5">
            <Label htmlFor={field}>{field}</Label>
            <Input
              id={field}
              value={values[field] ?? ""}
              onChange={(e) => setValues((v) => ({ ...v, [field]: e.target.value }))}
              placeholder={field}
            />
          </div>
        ))}
        <Button type="button" className="cursor-pointer" onClick={save}>
          حفظ محلي
        </Button>
      </div>
    </div>
  );
}
