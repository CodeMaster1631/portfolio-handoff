import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CatalogProjectCard } from "@/components/catalog-project-card";
import { WorkCatalog } from "@/components/work-catalog";
import { projectCategories, projects } from "@/content/projects";
import { getSiteUrl } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "My work",
  description: "Explore Apurva Bhavsar’s projects across software development, AI, machine learning, and data engineering.",
  alternates: getSiteUrl() ? { canonical: "/work" } : undefined,
};

const entries = projects.map((project) => {
  const title = project.catalog?.title ?? project.selectedWork?.title ?? project.title;
  const highlights = project.catalog?.highlights ?? project.selectedWork?.tools ?? project.tools ?? project.tags;
  const categories = project.categories.map((category) => projectCategories[category]);
  const searchText = [
    title, project.title, project.summary, ...categories, ...highlights, ...project.tags, ...(project.tools ?? []),
  ].join(" ").toLowerCase();

  return {
    slug: project.slug,
    categories: project.categories,
    searchText,
    card: <CatalogProjectCard project={project} title={title} highlights={highlights} />,
  };
});

export default async function WorkPage({ searchParams }: PageProps<"/work">) {
  const { category, q, view } = await searchParams;

  return (
    <div className="frame inner-page work-page">
      <Link className="work-back-link" href="/"><ArrowLeft size={16} aria-hidden="true" /> Back to home</Link>
      <header className="work-heading">
        <div>
          <p className="section-badge">From ideas to reality</p>
          <h1>My work<span>.</span></h1>
          <p className="page-intro">Experiments, challenges and ideas brought to life.</p>
        </div>
        <p className="work-total"><strong>{projects.length}</strong> Projects</p>
      </header>

      <WorkCatalog entries={entries} initialCategory={typeof category === "string" ? category : null}
        initialQuery={typeof q === "string" ? q : ""} initialView={view === "list" ? "list" : "grid"} />
    </div>
  );
}
