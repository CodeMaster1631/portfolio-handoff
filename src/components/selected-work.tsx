import Image from "next/image";
import Link from "next/link";
import type { StaticImageData } from "next/image";
import nextLogo from "devicon/icons/nextjs/nextjs-original.svg";
import mongoLogo from "devicon/icons/mongodb/mongodb-original.svg";
import { Arrow } from "@/components/arrow";
import { ButtonLink } from "@/components/button";
import { ProjectArt, ProjectCover } from "@/components/project-art";
import { ProjectCarousel } from "@/components/project-carousel";
import { projectPath, selectedProjects, type CoverIllustration } from "@/content/projects";

const toolLogos: Readonly<Record<string, StaticImageData | undefined>> = {
  "Next.js": nextLogo,
  MongoDB: mongoLogo,
};

function WorkPlaceholder({ kind, title }: { kind: CoverIllustration; title: string }) {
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

export function SelectedWork() {
  return (
    <section className="home-section" id="my-work" aria-labelledby="work-title">
      <header className="selected-work-heading">
        <p className="section-badge">From ideas to reality</p>
        <h2 className="section-title" id="work-title">My work<span>.</span></h2>
        <p className="section-intro">Experiments, challenges and ideas brought to life.</p>
      </header>

      {selectedProjects.length > 0 && (
        <ProjectCarousel>
          {selectedProjects.map(({ project, badge, title = project.title, tools = project.tools }) => (
            <li key={project.slug}>
              <Link className="selected-project-link" href={projectPath(project)}>
                <ProjectCover project={project}
                  placeholder={<WorkPlaceholder kind={project.illustration} title={title} />}
                  sizes="(max-width: 599px) 84vw, (max-width: 1248px) 39vw, 460px" />
                <div className="selected-project-meta">
                  <span className="badge">{badge}</span>
                  <Arrow />
                </div>
                <h4>{title}</h4>
              </Link>
              {tools && tools.length > 0 && (
                <ul className="selected-project-tools" aria-label="Technologies">
                  {tools.map((tool) => {
                    const logo = toolLogos[tool];
                    return (
                      <li key={tool}>
                        {logo && <Image src={logo} alt="" width={16} height={16} />}
                        {tool}
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          ))}
        </ProjectCarousel>
      )}

      <div className="all-work-callout">
        <div>
          <h3>There&apos;s more to explore.</h3>
          <p>Discover my complete collection of projects.</p>
        </div>
        <ButtonLink href="/work">All work<Arrow /></ButtonLink>
      </div>
    </section>
  );
}
