import { PageHeader } from "@/components/shared/page-header";
import { HonestyNote } from "@/components/shared/demo-badge";
import { CL_WEIGHTS, SCORING_RULES_AR, crfData, clWeight } from "@/lib/crf";

export default function ScoringPage() {
  const maxPoints = crfData.controls.reduce((s, c) => s + clWeight(c.cl), 0);
  const byCl = (["CL 1", "CL 2", "CL 3"] as const).map((cl) => {
    const items = crfData.controls.filter((c) => c.cl === cl);
    const pts = items.length * CL_WEIGHTS[cl];
    return {
      cl,
      count: items.length,
      weight: CL_WEIGHTS[cl],
      pts,
      share: maxPoints ? Math.round((pts / maxPoints) * 1000) / 10 : 0,
    };
  });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        eyebrow="Production Scoring"
        title="آلية النسبة — موزّعة على كل ضابط حسب CL"
        description="ليست نسبة جماعية من «ما طُبّق فقط». كل ضابط له وزن ثابت في المقام، وتُحدَّث النسبة بعد كل تغيير حالة."
        demoLabel="Production formula"
      />
      <HonestyNote>
        الصيغة للمستثمر والمؤسسة: النسبة = مجموع النقاط المكتسبة ÷ {maxPoints} (مجموع أوزان{" "}
        {crfData.meta.controlCount} ضابطاً) × 100.
      </HonestyNote>
      <section className="rounded-2xl border bg-card p-5">
        <h2 className="font-heading text-lg font-semibold">القواعد</h2>
        <ol className="mt-3 list-decimal space-y-2 pr-5 text-sm leading-7">
          {SCORING_RULES_AR.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ol>
      </section>
      <section className="grid gap-3 sm:grid-cols-3">
        {byCl.map((b) => (
          <article key={b.cl} className="rounded-2xl border bg-card p-4">
            <p className="text-xs text-muted-foreground">{b.cl}</p>
            <p className="mt-1 font-heading text-2xl font-bold">وزن {b.weight}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              {b.count} ضابط · {b.pts} نقطة · ≈ {b.share}% من الكلي
            </p>
          </article>
        ))}
      </section>
      <section className="rounded-2xl border bg-primary/5 p-5 text-sm leading-7">
        <h2 className="font-heading text-base font-semibold">مثال تدقيق سريع</h2>
        <p className="mt-2 text-muted-foreground">
          ضابط CL 1 مطبّق يضيف 3 نقاط. ضابط CL 2 معلّق يضيف 0 ويبقى وزنه 2 في المقام. ضابط CL 3 غير
          منطبق (N/A) يضيف 1 نقطة (لا عقوبة على خارج النطاق). النسبة لا تُحسب فقط من المطبّق ÷
          المُجاب — المعلّق وغير المطبّق يخفضان النسبة لأنهما في المقام.
        </p>
      </section>
    </div>
  );
}
