import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Boxes, Check, CodeXml, Network, ScanLine } from "lucide-react";
import { ButtonLink } from "@/components/button";
import { CatalogProjectCover } from "@/components/catalog-project-cover";
import { JsonLd } from "@/components/json-ld";
import { ProjectCard } from "@/components/project-card";
import { ProjectMedia } from "@/components/project-media";
import { ProjectVideo } from "@/components/project-video";
import {
  getCatalogProjectHighlights, getCatalogProjectTitle, projectCategories, projectPath, projects, spotlight,
  spotlightTopics, type Project,
} from "@/content/projects";
import { skillGroups } from "@/content/toolkit";
import { getPageMetadata } from "@/lib/seo";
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
  return getPageMetadata({
    path: projectPath(project),
    title: project.title,
    description: project.summary,
  });
}

function getRelatedProjects(project: Project) {
  const otherProjects = projects.filter(({ slug }) => slug !== project.slug);
  const sameCategory = otherProjects.filter(({ categories }) =>
    categories.some((category) => project.categories.includes(category)));
  return [...new Set([...sameCategory, ...otherProjects])].slice(0, 2);
}

const toolkitSkills = skillGroups.flatMap(({ skills }) => skills);
const detailToolIcons = { "Hyperledger Fabric": Boxes, CNN: Network, Autoencoder: ScanLine };

function ToolMark({ name }: { name: string }) {
  const skill = toolkitSkills.find((entry) => entry.name === name);
  if (skill?.logo) return <Image src={skill.logo} alt="" width={24} height={24} />;

  const DetailIcon = Object.hasOwn(detailToolIcons, name) ? detailToolIcons[name as keyof typeof detailToolIcons] : undefined;
  const Icon = skill?.icon ?? DetailIcon ?? CodeXml;
  return <Icon size={22} aria-hidden="true" />;
}

export default async function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  const project = findProject((await params).slug);
  const origin = getSiteUrl();
  const breadcrumbs = origin && {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "My work", item: new URL("/work", origin).href },
      { "@type": "ListItem", position: 2, name: project.title, item: new URL(projectPath(project), origin).href },
    ],
  };
  const featured = project.slug === spotlight.slug;
  const video = featured ? getSpotlightVideo() : null;
  const categories = project.categories.map((category) => projectCategories[category]);
  const topics = featured ? spotlightTopics.filter((topic) => !project.tools?.includes(topic))
    : project.tags.filter((tag) => !categories.some((category) => category.toLowerCase() === tag.toLowerCase()));
  const details = (project.details ?? []).map((detail, index) => ({
    ...detail,
    id: `detail-${index + 1}`,
  }));
  const features = project.features ?? [];
  const tools = project.tools ?? project.tags;
  const stackLabel = project.tools ? "Built with" : "Topics and tools";
  const sections = details.map(({ id, label }) => ({ id, label }));
  if (features.length) sections.push({ id: "key-features", label: "Key features" });
  if (tools.length) sections.push({ id: "tech-stack", label: stackLabel });
  const relatedProjects = getRelatedProjects(project);
  const hasSidebar = sections.length > 1 || Boolean(project.links?.length);

  const demo = video && (
    <figure>
      <ProjectVideo {...video} detail showYouTubeFallback={false} />
      <figcaption className="detail-media-caption">
        <span>Project demonstration</span>
        <a href={video.youtubeWatchUrl}>Watch on YouTube <ArrowUpRight size={14} aria-hidden="true" /></a>
      </figcaption>
    </figure>
  );
  const screenshots = Boolean(project.screenshots?.length) && (
    <ul className="screenshot-list" aria-label="Project screenshots">
      {project.screenshots?.map(({ src, alt }) => (
        <li key={src}><Image src={src} alt={alt} fill sizes="(max-width: 767px) 90vw, 580px" /></li>
      ))}
    </ul>
  );

  return (
    <article className="frame inner-page detail-page">
      {breadcrumbs && <JsonLd data={breadcrumbs} />}
      <Link className="work-back-link" href="/work"><ArrowLeft size={16} aria-hidden="true" /> Back to all projects</Link>
      <header className="detail-heading">
        <div className="detail-badges">
          {categories.map((category) => <span className="section-badge" key={category}>{category}</span>)}
          {featured && <span className="badge detail-featured">Featured project</span>}
        </div>
        <h1>{project.title}<span className="detail-heading-dot" aria-hidden="true">.</span></h1>
        <p className="page-intro">{project.summary}</p>
        <dl className="detail-facts">
          <div><dt>Category</dt><dd>{categories.join(" · ")}</dd></div>
          {topics.length > 0 && <div><dt>Focus</dt><dd>{topics.join(" · ")}</dd></div>}
          {project.dates && <div><dt>Timeline</dt><dd>{project.dates}</dd></div>}
        </dl>
      </header>

      {demo || screenshots ? <ProjectMedia demo={demo} screenshots={screenshots} /> : (
        <figure className="detail-cover">
          <CatalogProjectCover project={project} title={getCatalogProjectTitle(project)}
            sizes="(max-width: 1248px) calc(100vw - 48px), 1200px" />
          {!project.cover && <figcaption>Illustrative project preview</figcaption>}
        </figure>
      )}

      {(sections.length > 0 || hasSidebar) && (
        <div className={hasSidebar ? "detail-body detail-body--with-sidebar" : "detail-body"}>
          {hasSidebar && (
            <aside className="detail-sidebar">
              {sections.length > 0 && (
                <nav aria-label="On this page">
                  <p className="eyebrow">On this page</p>
                  <ul>{sections.map(({ id, label }) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}</ul>
                </nav>
              )}
              {Boolean(project.links?.length) && (
                <div className="detail-resources">
                  <p className="eyebrow">Project resources</p>
                  <ul>
                    {project.links?.map(({ label, href }, index) => (
                      <li key={href}><ButtonLink variant={index === 0 ? "primary" : "secondary"} href={href}>
                        {label}<ArrowUpRight size={16} aria-hidden="true" />
                      </ButtonLink></li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>
          )}
          <div className="detail-content">
            {details.map(({ id, label, title, text }) => (
              <section key={id} id={id} aria-labelledby={`${id}-title`}>
                <h2 className="detail-section-title" id={`${id}-title`}>{label}<span aria-hidden="true">.</span></h2>
                <h3>{title}</h3>
                <p>{text}</p>
              </section>
            ))}
            {features.length > 0 && (
              <section id="key-features" aria-labelledby="key-features-title">
                <h2 className="detail-section-title" id="key-features-title">Key features<span aria-hidden="true">.</span></h2>
                <ul className="detail-feature-list">
                  {features.map((feature) => <li key={feature}><Check size={17} aria-hidden="true" />{feature}</li>)}
                </ul>
              </section>
            )}
            {tools.length > 0 && (
              <section id="tech-stack" aria-labelledby="tech-stack-title">
                <h2 className="detail-section-title" id="tech-stack-title">{stackLabel}<span aria-hidden="true">.</span></h2>
                <ul className="detail-tech-grid">
                  {tools.map((tool) => <li key={tool}><ToolMark name={tool} /><span>{tool}</span></li>)}
                </ul>
              </section>
            )}
          </div>
        </div>
      )}

      {relatedProjects.length > 0 && (
        <section className="detail-related" aria-labelledby="detail-related-title">
          <h2 className="detail-section-title" id="detail-related-title">Keep exploring<span aria-hidden="true">.</span></h2>
          <p>Discover more projects from my portfolio.</p>
          <ul>
            {relatedProjects.map((related) => (
              <li key={related.slug}><ProjectCard project={related} title={getCatalogProjectTitle(related)}
                tools={getCatalogProjectHighlights(related)} headingLevel={3}
                sizes="(max-width: 767px) calc(100vw - 48px), (max-width: 1248px) 47vw, 588px" /></li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
