import { ProjectArt, ProjectCover } from "@/components/project-art";
import { type CatalogIllustration, type Project } from "@/content/projects";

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

export function CatalogProjectCover({ project, title, sizes }: {
  project: Project;
  title: string;
  sizes: string;
}) {
  return (
    <ProjectCover project={project} sizes={sizes}
      placeholder={<CatalogPreview kind={project.catalog?.illustration ?? project.illustration} title={title} />} />
  );
}
