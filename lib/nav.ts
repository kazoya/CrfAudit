export type NavItem = { href: string; label: string };
export type NavGroup = { id: string; label: string; items: NavItem[] };

export const navGroups: NavGroup[] = [
  {
    id: "concept",
    label: "التصور",
    items: [
      { href: "/", label: "الرئيسية" },
      { href: "/overview", label: "التصور التنفيذي" },
      { href: "/domains", label: "مجالات CRF الستة" },
      { href: "/workflow", label: "رحلة التدقيق" },
      { href: "/bottlenecks", label: "اختناقات الامتثال" },
    ],
  },
  {
    id: "audit",
    label: "محرّك التدقيق",
    items: [
      { href: "/audit", label: "استبيان Audit" },
      { href: "/package", label: "الحزمة والمثال الحي" },
      { href: "/auditor", label: "وكيل التدقيق" },
      { href: "/company", label: "بيانات الشركة" },
      { href: "/evidence", label: "رفع الأدلة والصيغ" },
      { href: "/scoring", label: "آلية النسبة CL" },
      { href: "/solutions", label: "طرق الحل" },
      { href: "/results", label: "نتيجة الامتثال" },
    ],
  },
  {
    id: "enablement",
    label: "التمكين",
    items: [
      { href: "/automation", label: "فرص الأتمتة" },
      { href: "/playbooks", label: "أدلة التنفيذ" },
      { href: "/messages", label: "رسائل المبيعات" },
    ],
  },
  {
    id: "management",
    label: "الإدارة",
    items: [
      { href: "/dashboard", label: "لوحة القيادة" },
      { href: "/roi", label: "العائد على الاستثمار" },
      { href: "/architecture", label: "البنية المقترحة" },
      { href: "/pilot", label: "خطة التنفيذ" },
    ],
  },
  {
    id: "discovery",
    label: "الاكتشاف",
    items: [
      { href: "/assessment", label: "تقييم الجاهزية" },
      { href: "/assessment/results", label: "نتائج التقييم" },
      { href: "/readiness", label: "جاهزية الأدلة" },
      { href: "/contact", label: "تواصل معنا" },
    ],
  },
];

export function findNavLabel(pathname: string): string {
  if (pathname === "/") return "الرئيسية";
  for (const group of navGroups) {
    const match = group.items.find((item) => item.href === pathname);
    if (match) return match.label;
  }
  if (pathname.startsWith("/audit/")) return "ضوابط المجال";
  if (pathname.startsWith("/auditor")) return "وكيل التدقيق";
  if (pathname.startsWith("/package")) return "الحزمة والمثال الحي";
  return "المنصة";
}
