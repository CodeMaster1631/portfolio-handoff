import { ProfileLinks } from "@/components/site-shell";
import { profile } from "@/content/profile";
import { Button, ButtonLink } from "@/components/button";

export default function HeroText() {
    return (
        <div className="hero-intro">
            <h1 id="hero-title">
                Hi, I&apos;m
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
        </div>
    )
}