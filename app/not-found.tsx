import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <h1 className="font-heading text-xl font-bold">الصفحة غير موجودة</h1>
      <Button asChild className="mt-6 cursor-pointer">
        <Link href="/">العودة للرئيسية</Link>
      </Button>
    </div>
  );
}
