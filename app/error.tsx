"use client";

import { Button } from "@/components/ui/button";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <h1 className="font-heading text-xl font-bold">حدث خطأ في العرض</h1>
      <p className="mt-2 text-sm text-muted-foreground">أعد المحاولة أو ارجع للرئيسية.</p>
      <Button type="button" className="mt-6 cursor-pointer" onClick={reset}>
        إعادة المحاولة
      </Button>
    </div>
  );
}
