import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CatalogProjectCover } from "@/components/catalog-project-cover";
import { ProjectArt, ProjectCover } from "@/components/project-art";
import { projectCategories, projectPath, type CoverIllustration, type Project } from "@/content/projects";

function SelectedProjectPreview({ kind, title }: { kind: CoverIllustration; title: string }) {
  if (kind === "pulse") return <ProjectArt kind={kind} />;

  return (
    <div className={`work-preview work-preview-${kind}`} aria-hidden="true">
      <p className="work-preview-title">{title}</p>
      {kind === "window" && (
        <div className="work-preview-dashboard">
          <span className="work-preview-sidebar" />
          <div className="work-preview-lines"><i /><i /><i /><i /><i /></div>
        </div>
      )}
      {kind === "network" && (
        <div className="work-preview-chat">
          <span className="work-preview-landscape" />
          <div className="work-preview-conversation">
            <p>What is in the image?</p>
            <div className="work-preview-lines"><i /><i /><i /><i /></div>
          </div>
        </div>
      )}
      {kind === "bars" && (
        <>
          <div className="work-preview-pipeline"><span>Extract</span><span>Transform</span><span>Load</span></div>
          <div className="work-preview-chart"><i /><i /><i /><i /><i /><i /></div>
        </>
      )}
    </div>
  );
}

export function ProjectCard({
  project, title, tools, categories, size = "compact", headingLevel = 2, sizes,
}: {
  project: Project;
  title: string;
  tools?: readonly string[];
  categories?: readonly string[];
  size?: "large" | "compact";
  headingLevel?: 2 | 3 | 4;
  sizes?: string;
}) {
  const Heading = `h${headingLevel}` as const;
  const labels = categories ?? project.categories.map((category) => projectCategories[category]);
  const imageSizes = sizes ?? (size === "large"
    ? "(max-width: 599px) 84vw, (max-width: 1248px) 39vw, 460px"
    : "(max-width: 767px) calc(100vw - 48px), (max-width: 899px) 45vw, 385px");
  const useSelectedPreview = project.selectedWork && (size === "large" || !project.catalog?.illustration);

  return (
    <article className="project-card" data-size={size}>
      <Link className="project-card-link" href={projectPath(project)}>
        {useSelectedPreview ? (
          <ProjectCover project={project} sizes={imageSizes}
            placeholder={<SelectedProjectPreview kind={project.illustration} title={title} />} />
        ) : (
          <CatalogProjectCover project={project} title={title} sizes={imageSizes} />
        )}
        <div className="project-card-copy">
          <div className="project-card-meta">
            <div className="project-card-categories">
              {labels.map((label) => <span key={label} className="badge">{label}</span>)}
            </div>
            <span className="project-card-arrow" aria-hidden="true"><ArrowUpRight size={18} /></span>
          </div>
          <Heading className="project-card-title">{title}</Heading>
          {tools && tools.length > 0 && (
            <ul className="project-card-tools" aria-label="Technologies">
              {tools.map((tool) => <li key={tool}>{tool}</li>)}
            </ul>
          )}
        </div>
      </Link>
    </article>
  );
}
