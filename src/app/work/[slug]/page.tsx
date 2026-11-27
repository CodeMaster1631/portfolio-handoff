import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/button";
import { Arrow } from "@/components/arrow";
import { ProjectCover } from "@/components/project-art";
import { ProjectVideo } from "@/components/project-video";
import { projectPath, projects, spotlight } from "@/content/projects";
import { getSiteUrl, getSpotlightVideo } from "@/lib/site-config";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

function findProject(slug: string) {
  const project = projects.find((entry) => entry.slug === slug);
  if (!project) notFound();
  return project;
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const project = findProject((await params).slug);
  return {
    title: project.title,
    description: project.summary,
    alternates: getSiteUrl() ? { canonical: projectPath(project) } : undefined,
    openGraph: { title: project.title, description: project.summary },
  };
}

export default async function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  const project = findProject((await params).slug);
  const featured = project.slug === spotlight.slug;

  return (
    <article className="frame inner-page detail-page">
      <Link className="text-link" href="/work"><span aria-hidden="true">←</span> Back to my work</Link>
      {(featured || project.dates) && (
        <p className="eyebrow detail-label">{[featured && "Featured project", project.dates].filter(Boolean).join(" / ")}</p>
      )}
      <h1>{project.title}{featured ? "." : ""}</h1>
      <p className="page-intro">{project.summary}</p>
      <ul className="tag-list" aria-label="Technologies">
        {(project.tools ?? project.tags).map((tool) => <li key={tool}>{tool}</li>)}
      </ul>

      {featured ? <ProjectVideo {...getSpotlightVideo()} /> : <ProjectCover project={project} />}
      <div className="detail-body">
        {project.details?.map(({ label, title, text }, index) => (
          <section key={label}>
            <p className="eyebrow">{String(index + 1).padStart(2, "0")} / {label}</p>
            <h2>{title}</h2>
            <p>{text}</p>
          </section>
        ))}
        {project.screenshots?.length ? (
          <section aria-labelledby="screenshots-title">
            <h2 id="screenshots-title">Screenshots</h2>
            <ul className="screenshot-list">
              {project.screenshots.map(({ src, alt }) => (
                <li key={src}><Image src={src} alt={alt} fill sizes="(max-width: 767px) 90vw, 580px" /></li>
              ))}
            </ul>
          </section>
        ) : null}
        {project.links?.length ? (
          <ul className="inline-links">
            {project.links.map(({ label, href }) => (
              <li key={href}><a className="text-link" href={href}>{label}<Arrow /></a></li>
            ))}
          </ul>
        ) : null}
        <ButtonLink variant="secondary" href="/work">Back to all projects<Arrow /></ButtonLink>
      </div>
    </article>
  );
}
