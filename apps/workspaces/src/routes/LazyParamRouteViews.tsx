import React from "react";
import { AppShell } from "@/app/app-shell";
import { slugify, SLUG_TO_FRAMEWORK_NAME } from "@/core/frameworkCatalog";
import { CURRICULUM_DISCIPLINES } from "@/features/curated/curriculumData";
import CuratedApp from "@/features/curated/App";
import { FrameworkByNameView } from "@/features/nonWhiteApps/NonWhiteAppRenderer";

export function KurasiChapterRouteContent({ chapter }: { chapter: string }) {
  const disc = CURRICULUM_DISCIPLINES.find(
    (d) => d.slug === chapter.toLowerCase(),
  );
  const id = disc?.id ?? 1;
  return (
    <AppShell
      title={`Kurasi: ${disc?.title || chapter}`}
      subtitle={disc?.subtitle || "Materi kurasi terapan"}
    >
      <div className="w-full">
        <CuratedApp initialChapterId={id} />
      </div>
    </AppShell>
  );
}

export function KurasiChapterEmbeddedContent({ chapter }: { chapter: string }) {
  const disc = CURRICULUM_DISCIPLINES.find(
    (d) => d.slug === chapter.toLowerCase(),
  );
  return <CuratedApp initialChapterId={disc?.id ?? 1} />;
}

export function FrameworkSlugRouteContent({ slug }: { slug: string }) {
  const normalized = slugify(slug);
  const name =
    SLUG_TO_FRAMEWORK_NAME[normalized] ||
    SLUG_TO_FRAMEWORK_NAME[slug] ||
    slug;
  return <FrameworkByNameView name={name} />;
}
