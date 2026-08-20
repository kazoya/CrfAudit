import Link from "next/link";
import {
  ArrowLeft,
  ClipboardCheck,
  FileCheck2,
  Shield,
  Sparkles,
} from "lucide-react";
import { HonestyNote } from "@/components/shared/demo-badge";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/layout/brand-logo";
import { crfData, getDomains } from "@/lib/crf";
import { siteConfig } from "@/lib/config";

const pillars = [
  {
    title: "كل ضابط Audit",
    text: `${crfData.meta.controlCount} ضابطاً من ورقة Audit مع مستوى CL وطرق حل وأدلة مقترحة.`,
  },
  {
    title: "امتثال يُقاس",
    text: "Implemented / Not Implemented / N/A — ثم نسبة امتثال للمجال وللمنشأة.",
  },
  {
    title: "قرار بشري",
    text: "الاقتراح آلي، والاعتماد للمدقق أو CISO قبل أي ادعاء امتثال رسمي.",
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
              {siteConfig.brandLine} · {siteConfig.cityDetailAr}
            </p>
            <h1 className="mt-2 font-heading text-[1.65rem] font-bold text-balance sm:text-4xl">
              CRF Audit — من الاستبيان إلى الأدلة في جلسة واحدة
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-primary-foreground/85 sm:text-base">
              منصة تصور مستقلة لمزوّدي خدمات قطاع CST: تعرض ضوابط إطار التنظيم السيبراني، وتقترح
              طرق حل واقعية لكل بند في ورقة Audit، وتقيس الفجوة قبل أن يتصل مدير الأمن أو الامتثال
              لبدء برنامج معالجة.
            </p>
          </div>
        </div>
        <p className="mt-6 text-sm font-medium text-gold">إلى عناية {siteConfig.recipient}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg" className="cursor-pointer bg-ochre text-primary hover:bg-gold">
            <Link href="/audit">
              افتح استبيان Audit <ArrowLeft />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="cursor-pointer border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
          >
            <Link href="/solutions">عرض طرق الحل</Link>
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
          المصدر: ملف CRF Audit Form.xlsx (Cover · Company&apos;s Details · Audit · Audit Result).
          أرقام الامتثال داخل المنصة محلية/تجريبية وليست شهادة رسمية.
        </HonestyNote>
      </section>

      <section className="mx-auto mt-6 grid max-w-5xl gap-3 md:grid-cols-3">
        <NextCard
          href="/domains"
          icon={Shield}
          title="ستة مجالات"
          text={domains.map((d) => d.ar).join(" · ")}
        />
        <NextCard
          href="/audit"
          icon={ClipboardCheck}
          title="محرّك التدقيق"
          text="بحث، فلترة CL، توسيع الضابط، وسم الحالة، وحفظ محلي."
        />
        <NextCard
          href="/dashboard"
          icon={FileCheck2}
          title="لوحة الامتثال"
          text="نسب حسب المجال ونتيجة Audit Result كما في النموذج."
        />
      </section>

      <section className="mx-auto mt-6 max-w-5xl rounded-2xl border bg-card p-5">
        <Sparkles className="size-4 text-copper" />
        <h2 className="mt-2 font-heading text-xl font-semibold">
          لماذا هذه المنصة وليس جدول إكسل فقط؟
        </h2>
        <p className="mt-2 text-sm leading-7 text-muted-foreground">
          الإكسل يخزّن السؤال. المنصة تربط كل ضابط بطريقة حل، مالك، وأدلة — ثم تُظهر الفجوة لمدير
          المبيعات الأمنية/الامتثال ليغلق مكالمة اكتشاف في نفس اليوم. التنفيذ يبقى بشرياً؛ الأتمتة
          تسرّع الاكتشاف لا الشهادة.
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
