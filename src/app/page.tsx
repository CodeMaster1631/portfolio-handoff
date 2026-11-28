import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Arrow } from "@/components/arrow";
import { Button, ButtonLink } from "@/components/button";
import { EducationMilestone } from "@/components/home-content";
import { ContactForm } from "@/components/contact-form";
import { ProjectVideo } from "@/components/project-video";
import { ProfileLinks } from "@/components/site-shell";
import { TechnicalToolkit } from "@/components/technical-toolkit";
import { SelectedWork } from "@/components/selected-work";
import { education, profile } from "@/content/profile";
import { projectPath, spotlight, spotlightTopics } from "@/content/projects";
import { getContactConfig } from "@/lib/contact-delivery";
import { getSiteUrl, getSpotlightVideo } from "@/lib/site-config";

export const metadata: Metadata = {
  alternates: getSiteUrl() ? { canonical: "/" } : undefined,
};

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
            <ButtonLink href="/work">Explore my work</ButtonLink>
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
          <p className="section-badge">Featured project</p>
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
        <p className="section-badge">My journey</p>
        <h2 className="section-title" id="journey-title">Journey<span>.</span></h2>
        <p className="section-intro">Different places, different chapters. Always learning.</p>
        <ol className="education-list">
          {education.map((milestone) => <EducationMilestone key={milestone.school} {...milestone} />)}
        </ol>
      </section>

      <section className="home-section" id="profile" aria-labelledby="profile-title">
        <header className="profile-heading">
          <p className="section-badge">Beyond the code</p>
          <h2 className="section-title" id="profile-title">My profile<span>.</span></h2>
        </header>
        <div className="profile-grid">
          <div className="profile-copy">
            <h3>The person behind the screen.</h3>
            <p>{profile.bio}</p>
            {profile.hobbies.length > 0 && (
              <div className="profile-interests">
                <h4>Outside technology</h4>
                <ul className="profile-hobbies">
                  {profile.hobbies.map(({ label, icon: Icon }) => (
                    <li className="badge" key={label}>
                      <Icon size={14} aria-hidden="true" />
                      {label}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="portrait">
            {profile.portrait ? (
              <Image
                src={profile.portrait.src}
                alt={profile.portrait.alt}
                fill
                sizes="(max-width: 508px) calc(100vw - 48px), (max-width: 767px) 460px, (max-width: 1248px) 40vw, 475px"
              />
            ) : (
              <span className="eyebrow">Portrait coming soon</span>
            )}
          </div>
        </div>
      </section>

      <TechnicalToolkit leetCodeUrl={profile.links.find(({ label }) => label === "LeetCode")?.href} />

      <SelectedWork />

      <section className="home-section contact-grid" id="contact" aria-labelledby="contact-title">
        <div>
          <p className="eyebrow">Get in touch</p>
          <h2 id="contact-title">Let’s build<br className="desktop-break" /> something together.</h2>
          <p className="section-intro">Have an opportunity, an idea, or simply want to say hello?</p>
          <div className="inline-links text-link"><ProfileLinks /></div>
        </div>
        <ContactForm enabled={getContactConfig() !== null} />
      </section>
    </div>
  );
}
