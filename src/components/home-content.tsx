type EducationMilestoneProps = {
  years: string;
  school: string;
  program: string;
  result: string;
};

export function EducationMilestone({ years, school, program, result }: EducationMilestoneProps) {
  return (
    <li>
      <p className="eyebrow">{years}</p>
      <h3>{school}</h3>
      <p>{program}</p>
      <p className="education-result">{result}</p>
    </li>
  );
}

export function SkillGroup({ title, tools, number }: { title: string; tools: readonly string[]; number: number }) {
  return (
    <li>
      <p className="eyebrow" aria-hidden="true">{String(number).padStart(2, "0")}</p>
      <h3>{title}</h3>
      <p>{tools.join(" · ")}</p>
    </li>
  );
}
