"use client";

import { useState, type ReactNode } from "react";

export function ProjectMedia({ demo, screenshots }: { demo?: ReactNode; screenshots?: ReactNode }) {
  const [showScreenshots, setShowScreenshots] = useState(false);

  if (!demo || !screenshots) {
    return (
      <div className="detail-media">
        <p className="section-badge">{demo ? "Demo video" : "Screenshots"}</p>
        {demo ?? screenshots}
      </div>
    );
  }

  return (
    <div className="detail-media">
      <div className="detail-media-switch" role="group" aria-label="Project media">
        <button type="button" aria-pressed={!showScreenshots} aria-controls="project-media"
          onClick={() => setShowScreenshots(false)}>Demo video</button>
        <button type="button" aria-pressed={showScreenshots} aria-controls="project-media"
          onClick={() => setShowScreenshots(true)}>Screenshots</button>
      </div>
      <div id="project-media">{showScreenshots ? screenshots : demo}</div>
    </div>
  );
}
