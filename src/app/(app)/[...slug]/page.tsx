import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/patterns/page/page-header";
import { Panel } from "@/components/patterns/data/panel";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/config/nav";

type PageProps = {
  params: Promise<{ slug: string[] }>;
};

function titleize(value: string) {
  return value
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const href = `/${slug.join("/")}`;
  return { title: pageMeta[href]?.title ?? titleize(slug[slug.length - 1] ?? "Page") };
}

export default async function PlaceholderPage({ params }: PageProps) {
  const { slug } = await params;
  const href = `/${slug.join("/")}`;
  if (href === "/customers" || href.startsWith("/customers/")) notFound();
  const meta = pageMeta[href];
  const title = meta?.title ?? titleize(slug[slug.length - 1] ?? "Page");

  return (
    <div className="w-full space-y-4 px-5 py-4">
      <PageHeader
        title={title}
        subtitle="Reference slot - this module is intentionally empty in the starter kit."
        actions={
          <Button size="sm" variant="outline" asChild>
            <Link href="/kit">View patterns</Link>
          </Button>
        }
      />
      <Panel
        title="What goes here"
        description="The kit supplies the chrome; the module supplies the data."
      >
        <ul className="space-y-2 py-1 text-xs text-muted-foreground">
          <li>- Route metadata from `pageMeta` (group + title) drives breadcrumbs.</li>
          <li>- Compose `IndexTemplate`, `DetailTemplate` or a phase 4 form template.</li>
          <li>- Keep domain types, columns and field schemas inside `src/modules`.</li>
          <li>- Do not add one-off layout to a page; extend the template instead.</li>
        </ul>
        <div className="mt-3 flex items-center gap-2 border-t border-border-subtle pt-3 text-[11px] text-muted-foreground">
          <span className="flex size-5 items-center justify-center rounded-full bg-muted font-medium">
            0
          </span>
          Phase 0-3 scaffold. Forms, profile and auth arrive in phases 4-6.
        </div>
      </Panel>
    </div>
  );
}
