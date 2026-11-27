import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Arrow } from "@/components/arrow";
import { Button, ButtonLink } from "@/components/button";
import { EducationMilestone, SkillGroup } from "@/components/home-content";
import { ContactForm } from "@/components/contact-form";
import { ProjectVideo } from "@/components/project-video";
import { ProfileLinks } from "@/components/site-shell";
import { certifications, education, profile, skillGroups } from "@/content/profile";
import { projectPath, spotlight, spotlightTopics } from "@/content/projects";
import { getContactConfig } from "@/lib/contact-delivery";
import { getSiteUrl, getSpotlightVideo } from "@/lib/site-config";

export const metadata: Metadata = {
  alternates: getSiteUrl() ? { canonical: "/" } : undefined,
};

const workTeasers = [
  { category: "software", title: "Software", description: "Full-stack applications" },
  { category: "ai-ml", title: "AI / ML", description: "Models and intelligent systems" },
  { category: "data", title: "Data engineering", description: "Pipelines and analytics" },
];

export default async function HomePage() {
  await connection();
  const spotlightVideo = getSpotlightVideo();

  return (
    <div className="frame home">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-intro">
          <h1 id="hero-title">
            Hi, I&apos;m{" "}
            <span className="hero-name">{profile.name}.</span>
          </h1>
          <p className="hero-tagline">{profile.hero.tagline}</p>
          <p className="hero-description">{profile.hero.description}</p>
          <div className="hero-actions">
            <ButtonLink href="/work">Explore my work<Arrow /></ButtonLink>
            {profile.resume ? (
              <ButtonLink variant="secondary" href={profile.resume}>Résumé <span aria-hidden="true">↓</span></ButtonLink>
            ) : (
              <Button variant="secondary" type="button" disabled aria-label="Résumé coming soon">
                Résumé <span aria-hidden="true">↓</span>
              </Button>
            )}
          </div>
          <div className="inline-links"><ProfileLinks /></div>
        </div>
        <div className="hero-spotlight">
          <p className="spotlight-badge">Featured project</p>
          <h2 className="spotlight-title">Spotlight<span>.</span></h2>
          <ProjectVideo {...spotlightVideo} showYouTubeFallback={false} />
          <h3 className="spotlight-project-title">{spotlight.title}</h3>
          <ul className="spotlight-tags" aria-label="Project topics">
            {spotlightTopics.map((topic) => <li className="badge" key={topic}>{topic}</li>)}
          </ul>
          <div className="spotlight-links">
            <Link className="text-link" href={projectPath(spotlight)}>Explore project<Arrow /></Link>
            <a className="spotlight-watch-link" href={spotlightVideo.youtubeWatchUrl}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2" y="5" width="20" height="14" rx="3" />
                <path d="m10 9 5 3-5 3z" />
              </svg>
              Watch on YouTube
            </a>
          </div>
        </div>
      </section>

      <section className="home-section" id="journey" aria-labelledby="journey-title">
        <p className="eyebrow">01 / My journey</p>
        <h2 id="journey-title">From curiosity to creation.</h2>
        <p className="section-intro">An academic path from power electronics to computer science.</p>
        <ol className="education-list">
          {education.map((milestone) => <EducationMilestone key={milestone.school} {...milestone} />)}
        </ol>
      </section>

      <section className="home-section" id="profile" aria-labelledby="profile-title">
        <p className="eyebrow">02 / Behind the code</p>
        <h2 id="profile-title">A little more about me.</h2>
        <div className="profile-grid">
          <div className="portrait">
            {profile.portrait ? (
              <Image src={profile.portrait.src} alt={profile.portrait.alt} fill sizes="(max-width: 767px) 90vw, 420px" />
            ) : (
              <span className="eyebrow">Portrait coming soon</span>
            )}
          </div>
          <div>
            <h3>The person behind the screen.</h3>
            <p>{profile.bio}</p>
            {profile.hobbies.length > 0 && (
              <>
                <h4>Outside technology</h4>
                <ul className="tag-list">
                  {profile.hobbies.map((hobby) => <li key={hobby}>{hobby}</li>)}
                </ul>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="home-section" id="technical-skills" aria-labelledby="skills-title">
        <p className="eyebrow">03 / My toolkit</p>
        <h2 id="skills-title">What I work with.</h2>
        <p className="section-intro">A practical toolkit spanning software, machine learning and data.</p>
        <ul className="skills-grid">
          {skillGroups.map((group, index) => <SkillGroup key={group.title} number={index + 1} {...group} />)}
        </ul>
        <div className="achievements">
          <div><strong>500+</strong><p>Problems solved on LeetCode</p></div>
          <div><h3>Continuous learning</h3><p>{certifications.join(" · ")}</p></div>
        </div>
      </section>

      <section className="home-section" id="my-work" aria-labelledby="work-title">
        <p className="eyebrow">04 / Projects</p>
        <h2 id="work-title">Ideas turned into reality.</h2>
        <p className="section-intro">Applications, experiments and solutions across software, AI and data.</p>
        <ul className="work-teasers">
          {workTeasers.map(({ category, title, description }, index) => (
            <li key={category}>
              <Link href={{ pathname: "/work", query: { category } }}>
                <p className="eyebrow" aria-hidden="true">{String(index + 1).padStart(2, "0")}</p>
                <h3>{title}</h3>
                <p>{description}</p>
              </Link>
            </li>
          ))}
        </ul>
        <ButtonLink href="/work">Explore all projects<Arrow /></ButtonLink>
      </section>

      <section className="home-section contact-grid" id="contact" aria-labelledby="contact-title">
        <div>
          <p className="eyebrow">05 / Get in touch</p>
          <h2 id="contact-title">Let’s build<br className="desktop-break" /> something together.</h2>
          <p className="section-intro">Have an opportunity, an idea, or simply want to say hello?</p>
          <div className="inline-links text-link"><ProfileLinks /></div>
        </div>
        <ContactForm enabled={getContactConfig() !== null} />
      </section>
    </div>
  );
}
