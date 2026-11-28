import Image from "next/image";
import type { EducationEntry } from "@/content/profile";

export function EducationMilestone({ years, school, stage, description, results, image }: EducationEntry) {
  return (
    <li className="education-milestone">
      <p className="education-years">{years}</p>
      <div className="education-photo">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes="(max-width: 767px) calc(100vw - 80px), (max-width: 1248px) 33vw, 384px"
        />
      </div>
      <span className="badge education-stage">{stage}</span>
      <h3>{school}</h3>
      <p className="education-description">{description}</p>
      <ul className="education-results" aria-label="Academic results">
        {results.map((result) => <li className="badge education-result" key={result}>{result}</li>)}
      </ul>
    </li>
  );
}
