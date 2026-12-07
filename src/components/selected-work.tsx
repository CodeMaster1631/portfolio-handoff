import { Arrow } from "@/components/arrow";
import { ButtonLink } from "@/components/button";
import { ProjectCard } from "@/components/project-card";
import { ProjectCarousel } from "@/components/project-carousel";
import { selectedProjects } from "@/content/projects";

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
              <ProjectCard project={project} title={title} tools={tools} categories={[badge]} size="large" headingLevel={4} />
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
