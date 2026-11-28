import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ProjectArt, ProjectCover } from "@/components/project-art";
import { projectCategories, projectPath, type CatalogIllustration, type Project } from "@/content/projects";

function CatalogPreview({ kind, title }: { kind: CatalogIllustration; title: string }) {
  return (
    <div className={`catalog-preview catalog-preview-${kind}`} aria-hidden="true">
      <p>{title}</p>
      {kind === "pulse" && (
        <div className="catalog-preview-pulse-trace"><ProjectArt kind="pulse" /><ProjectArt kind="pulse" /></div>
      )}
      {kind === "window" && (
        <div className="catalog-preview-window-body">
          <span className="catalog-preview-sidebar" />
          <div className="catalog-preview-lines"><i /><i /><i /><i /></div>
        </div>
      )}
      {kind === "network" && (
        <div className="catalog-preview-network-body">
          <span className="catalog-preview-landscape" />
          <div className="catalog-preview-lines"><i /><i /><i /><i /><i /></div>
        </div>
      )}
      {kind === "bars" && (
        <div className="catalog-preview-bars-body">
          {[30, 47, 36, 65, 54, 76, 65, 100].map((height, index) => (
            <i key={index} style={{ height: `${height}%` }} />
          ))}
        </div>
      )}
      {kind === "routing" && (
        <div className="catalog-preview-routing-body"><i /><i /><i /><i /></div>
      )}
    </div>
  );
}

export function CatalogProjectCard({ project, title, highlights }: {
  project: Project;
  title: string;
  highlights: readonly string[];
}) {
  const preview = <CatalogPreview kind={project.catalog?.illustration ?? project.illustration} title={title} />;

  return (
    <article className="project-card">
      <Link className="project-card-link" href={projectPath(project)}>
        <ProjectCover project={project} placeholder={preview}
          sizes="(max-width: 767px) calc(100vw - 48px), (max-width: 899px) 45vw, 385px" />
        <div className="project-card-copy">
          <div className="project-card-badges">
            {project.categories.map((category) => (
              <span className="badge" key={category}>{projectCategories[category]}</span>
            ))}
          </div>
          <h2>{title}</h2>
          <p>{highlights.join(" · ")}</p>
          <span className="project-card-arrow" aria-hidden="true"><ArrowUpRight size={18} /></span>
        </div>
      </Link>
    </article>
  );
}
