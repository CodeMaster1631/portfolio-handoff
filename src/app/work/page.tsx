import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "@/components/button";
import { Arrow } from "@/components/arrow";
import { ProjectCover } from "@/components/project-art";
import { projectCategories, projectPath, projects, type ProjectCategory } from "@/content/projects";
import { getSiteUrl } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "My work",
  description: "Explore Apurva Bhavsar’s projects across software development, AI, machine learning, and data engineering.",
  alternates: getSiteUrl() ? { canonical: "/work" } : undefined,
};

const indexedProjects = projects.map((project, index) => ({ project, index }));

const filters = [
  ["all", "All projects"],
  ...Object.entries(projectCategories),
] as const;

export default async function WorkPage({ searchParams }: PageProps<"/work">) {
  const { category } = await searchParams;
  const selected = typeof category === "string" && Object.hasOwn(projectCategories, category)
    ? category as ProjectCategory
    : "all";
  const visibleProjects = selected === "all"
    ? indexedProjects
    : indexedProjects.filter(({ project }) => project.categories.includes(selected));

  return (
    <div className="frame inner-page work-page">
      <p className="eyebrow"><Link href="/">Portfolio</Link> / My work</p>
      <h1>My work.</h1>
      <p className="page-intro">Exploring technology through building.</p>

      <nav className="filter-list" aria-label="Project categories">
        {filters.map(([value, name]) => (
          <ButtonLink
            key={value}
            href={value === "all" ? "/work" : { pathname: "/work", query: { category: value } }}
            scroll={false}
            aria-current={selected === value ? "page" : undefined}
            variant={selected === value ? "primary" : "secondary"}
          >
            {name}
          </ButtonLink>
        ))}
      </nav>

      <p className="sr-only" role="status">{visibleProjects.length} projects</p>
      {visibleProjects.length ? (
        <ul className="projects-grid">
          {visibleProjects.map(({ project, index }) => (
            <li key={project.slug}>
              <article className="project-card">
                <Link className="project-card-link" href={projectPath(project)}>
                  <ProjectCover project={project} index={index} />
                  <h2>{project.title}</h2>
                  <p>{project.tags.join(" · ")}</p>
                  <span className="text-link" aria-hidden="true">View project<Arrow /></span>
                </Link>
              </article>
            </li>
          ))}
        </ul>
      ) : (
        <p>No projects in this category yet.</p>
      )}
    </div>
  );
}
