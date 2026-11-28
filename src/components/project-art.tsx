import Image from "next/image";
import type { ReactNode } from "react";
import type { CoverIllustration, Project } from "@/content/projects";

export function ProjectArt({ kind }: { kind: CoverIllustration }) {
  if (kind === "pulse") {
    return (
      <svg className="art art-pulse" viewBox="0 0 240 92" aria-hidden="true">
        <path d="M2 49h67l11-13h21l17-37 18 81 16-31h86"
          fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round"
          transform="translate(0 8) scale(1 .9)" />
      </svg>
    );
  }

  if (kind === "network") {
    return (
      <svg className="art" viewBox="0 0 240 140" aria-hidden="true">
        <path d="M39 39 120 24 200 57 39 112 120 108 200 112 120 24 39 112 200 57 120 108 39 39 200 112"
          fill="none" stroke="#a9a9a4" strokeWidth="2" />
        <g fill="var(--ink)">
          <path d="M39 39 120 24 73 69ZM120 24 200 57 103 52ZM39 112 120 108 84 80ZM120 108 200 112 158 78Z" />
          <circle cx="39" cy="39" r="13" /><circle cx="39" cy="112" r="13" />
          <circle cx="120" cy="24" r="13" /><circle cx="120" cy="108" r="13" />
        </g>
        <g fill="var(--accent)">
          <circle cx="200" cy="57" r="13" /><circle cx="200" cy="112" r="13" />
        </g>
      </svg>
    );
  }

  if (kind === "bars") {
    return (
      <svg className="art" viewBox="0 0 240 140" aria-hidden="true">
        <g fill="var(--ink)">
          <rect x="19" y="82" width="26" height="36" rx="3" /><rect x="60" y="60" width="26" height="58" rx="3" />
          <rect x="101" y="38" width="26" height="80" rx="3" /><rect x="142" y="14" width="26" height="104" rx="3" />
        </g>
        <path d="M9 128h194" stroke="#aaa9a5" strokeWidth="1.5" />
      </svg>
    );
  }

  return (
    <svg className="art" viewBox="0 0 240 140" aria-hidden="true">
      <rect x="11" y="4" width="218" height="132" rx="7" fill="white" stroke="#c8c8c3" strokeWidth="2" />
      <path d="M12 26h216" stroke="#e0e0de" strokeWidth="2" />
      <g fill="#e3e3e0">
        <rect x="22" y="38" width="47" height="86" rx="4" /><rect x="81" y="38" width="137" height="34" rx="4" />
        <rect x="81" y="82" width="64" height="42" rx="4" />
      </g>
      <rect x="153" y="82" width="65" height="42" rx="4" fill="var(--accent)" />
    </svg>
  );
}

type ProjectCoverProps = {
  project: Project;
  index?: number;
  placeholder?: ReactNode;
  sizes?: string;
};

export function ProjectCover({
  project,
  index,
  placeholder,
  sizes = "(max-width: 639px) 90vw, (max-width: 899px) 45vw, 380px",
}: ProjectCoverProps) {
  return (
    <div className={`cover ${project.cover ? "" : "illustrated-cover"}`}>
      {project.cover ? (
        <Image
          src={project.cover.src}
          alt={project.cover.alt}
          fill
          sizes={sizes}
        />
      ) : (
        <>
          {placeholder ?? <ProjectArt kind={project.illustration} />}
          {index !== undefined && (
            <div className="mobile-cover-title" aria-hidden="true">
              <p className="eyebrow">Project / {String(index + 1).padStart(2, "0")}</p>
              <strong>{project.title}</strong>
            </div>
          )}
        </>
      )}
    </div>
  );
}
