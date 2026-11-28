import Image from "next/image";

import { Card, CardContent } from "@/components/ui/card";

export function SummaryCards({
  totalDocuments,
  storageUsed,
}: {
  totalDocuments: number;
  storageUsed: string;
}) {
  const cards = [
    {
      title: "Total documents",
      value: String(totalDocuments),
      caption: "In your workspace",
      image: "/images/documents-summary.jpg",
      alt: "Documents stored in the cloud",
    },
    {
      title: "Storage used",
      value: storageUsed,
      caption: "of 10 GB demo capacity",
      image: "/images/storage-summary.jpg",
      alt: "Cloud storage usage",
    },
  ];

  return (
    <section className="grid gap-3 sm:grid-cols-2">
      {cards.map(({ title, value, caption, image, alt }) => (
        <Card
          key={title}
          className="relative min-h-28 overflow-hidden rounded-lg border-slate-200/80 py-0 shadow-sm shadow-slate-950/[0.02]"
        >
          <CardContent className="relative z-10 p-4 pr-24">
            <p className="text-sm font-medium text-slate-600">{title}</p>
            <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
              {value}
            </p>
            <p className="mt-1 text-xs text-slate-500">{caption}</p>
          </CardContent>
          <Image
            src={image}
            alt={alt}
            width={96}
            height={96}
            className="absolute bottom-0 right-1 size-24 object-contain mix-blend-multiply"
          />
        </Card>
      ))}
    </section>
  );
}
