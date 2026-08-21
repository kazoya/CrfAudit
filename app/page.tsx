import Link from "next/link";
import {
  ArrowLeft,
  ClipboardCheck,
  FileCheck2,
  Package,
  Shield,
} from "lucide-react";
import { HonestyNote } from "@/components/shared/demo-badge";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/layout/brand-logo";
import { crfData, getDomains } from "@/lib/crf";
import { siteConfig } from "@/lib/config";

const pillars = [
  {
    title: "الشركة ترفع الأدلة",
    text: "لكل نقطة: مطبّق / غير مطبّق / غير منطبق + ملفات تثبت التغطية.",
  },
  {
    title: "الوكيل يقبل أو يرفض",
    text: "بعد التقديم يراجع المدقق كل نقطة: هل الدليل يغطيها فعلاً أم لا.",
  },
  {
    title: "نتيجة قابلة للتنزيل",
    text: "تقرير أوديت HTML/JSON للمراجعة، ثم التعديل وإعادة الرفع لجولة جديدة.",
  },
];

export default function HomePage() {
  const domains = getDomains();
  return (
    <div className="agri-glow field-grid -mx-4 rounded-2xl px-4 py-4 sm:-mx-6 sm:px-6">
      <section className="mx-auto max-w-5xl overflow-hidden rounded-3xl border border-gold/40 bg-primary px-5 py-8 text-primary-foreground shadow-lg sm:px-10 sm:py-12">
        <div className="animate-brand-rise flex flex-col items-start gap-6 sm:flex-row sm:items-center">
          <span className="relative h-28 w-28 shrink-0 overflow-hidden rounded-3xl border border-gold/70 bg-white p-2">
            <BrandLogo alt={siteConfig.nameAr} priority />
          </span>
          <div>
            <p className="text-xs font-medium tracking-[0.2em] text-gold uppercase">
              {siteConfig.brandLine} · أوديت بقبول أدلة
            </p>
            <h1 className="mt-2 font-heading text-[1.65rem] font-bold text-balance sm:text-4xl">
              ارفع أدلة تغطية CRF — والمدقق يقرر القبول نقطةً نقطة
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-primary-foreground/85 sm:text-base">
              المستخدم الأول (الشركة) يحدد الانطباق ويرفع ما يثبت التغطية. بعد التقديم، وكيل التدقيق
              يقبل أو يرفض كل نقطة، مع ملاحظات وخطوات تالية، ونتيجة أوديت قابلة للتنزيل والتعديل
              وإعادة الرفع — {crfData.meta.controlCount} ضابطاً عبر {domains.length} مجالات.
            </p>
          </div>
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg" className="cursor-pointer bg-ochre text-primary hover:bg-gold">
            <Link href="/package">
              المثال الحي والتنزيل <ArrowLeft />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="cursor-pointer border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
          >
            <Link href="/audit">استبيان الشركة</Link>
          </Button>
        </div>
      </section>

      <section className="mx-auto -mt-5 grid max-w-5xl gap-3 px-1 md:grid-cols-3">
        {pillars.map((item) => (
          <div key={item.title} className="harvest-panel rounded-2xl px-4 py-5 shadow-md">
            <h2 className="font-heading text-lg font-semibold">{item.title}</h2>
            <p className="mt-2 text-sm leading-6 opacity-95">{item.text}</p>
          </div>
        ))}
      </section>

      <section className="mx-auto mt-8 max-w-5xl">
        <HonestyNote>
          ادّعاء الشركة ≠ نتيجة الأوديت. النسبة الرسمية بعد قبول المدقق فقط للنقاط المقبولة التغطية.
        </HonestyNote>
      </section>

      <section className="mx-auto mt-6 grid max-w-5xl gap-3 md:grid-cols-3">
        <NextCard href="/package" icon={Package} title="حزمة ومثال حي" text="نزّل JSON، عدّل، ارفع، أعد الدورة." />
        <NextCard href="/audit" icon={ClipboardCheck} title="أدلة الشركة" text="ثلاث حالات + رفع ملفات لكل ضابط." />
        <NextCard href="/auditor" icon={Shield} title="قبول / رفض" text="وكيل التدقيق يبتّ في تغطية كل نقطة." />
      </section>

      <section className="mx-auto mt-6 max-w-5xl rounded-2xl border bg-card p-5">
        <FileCheck2 className="size-4 text-copper" />
        <h2 className="mt-2 font-heading text-xl font-semibold">دورة قابلة للبيع للمؤسسات</h2>
        <p className="mt-2 text-sm leading-7 text-muted-foreground">
          مثال حي للتنزيل → تخصيص للشركة → تقديم → مراجعة وقبول أدلة → تقرير نتيجة → تعديل المرفوض →
          إعادة الرفع. هذا هو مسار الأوديت التشغيلي، لا مجرد نسبة جماعية.
        </p>
      </section>
    </div>
  );
}

function NextCard({
  href,
  icon: Icon,
  title,
  text,
}: {
  href: string;
  icon: typeof Shield;
  title: string;
  text: string;
}) {
  return (
    <Link href={href} className="cursor-pointer rounded-2xl border bg-card p-4 shadow-sm hover:border-gold/50">
      <Icon className="size-4 text-copper" />
      <p className="mt-2 font-medium">{title}</p>
      <p className="mt-1 text-sm leading-6 text-muted-foreground">{text}</p>
    </Link>
  );
}
