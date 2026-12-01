import { ProjectVideo } from "@/components/project-video";
import { projectPath, spotlight, spotlightTopics } from "@/content/projects";
import { Arrow } from "@/components/arrow";
import Link from "next/link";
import { connection } from "next/server";
import { SpotlightVideo } from "../types/types";
import { getSpotlightVideo } from "@/lib/site-config";


export default async function HeroSpotlight() {
    await connection();
    const spotlightVideo: SpotlightVideo = getSpotlightVideo();

    return (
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
    )
}