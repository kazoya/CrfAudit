"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { HonestyNote } from "@/components/shared/demo-badge";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

export default function RoiPage() {
  const [controlsGap, setControlsGap] = useState(40);
  const [hoursPerControl, setHoursPerControl] = useState(3);
  const [rate, setRate] = useState(150);
  const effortHours = controlsGap * hoursPerControl;
  const cost = effortHours * rate;
  const saved = Math.round(effortHours * 0.35);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        eyebrow="ROI Sketch"
        title="عائد توضيحي على الاستثمار"
        description="حاسبة تقريبية لوقت إغلاق الفجوات — أرقام تجريبية للنقاش لا للتعاقد."
      />
      <HonestyNote>ليست عرض سعر. غيّر الافتراضات حسب منشأتك.</HonestyNote>
      <div className="space-y-5 rounded-2xl border bg-card p-5">
        <Field
          label={`فجوات ضوابط: ${controlsGap}`}
          value={controlsGap}
          min={5}
          max={120}
          onChange={setControlsGap}
        />
        <Field
          label={`ساعات لكل ضابط: ${hoursPerControl}`}
          value={hoursPerControl}
          min={1}
          max={12}
          onChange={setHoursPerControl}
        />
        <Field
          label={`تكلفة ساعة استشارية (افتراض): ${rate}`}
          value={rate}
          min={50}
          max={400}
          step={10}
          onChange={setRate}
        />
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label="ساعات جهد تقديرية" value={`${effortHours}`} />
          <Stat label="تكلفة تقديرية" value={`${cost.toLocaleString()}`} />
          <Stat label="ساعات تُوفَّر بالأتمتة (~35%)" value={`${saved}`} />
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (n: number) => void;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Slider
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={(v) => onChange(v[0] ?? value)}
      />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border bg-background p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-heading text-2xl font-bold tabular">{value}</p>
    </div>
  );
}
