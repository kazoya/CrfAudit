export function BrandLogo({
  alt,
  priority = false,
}: {
  alt: string;
  priority?: boolean;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/logo.svg"
      alt={alt}
      className="h-full w-full object-contain"
      decoding="async"
      fetchPriority={priority ? "high" : "auto"}
    />
  );
}
