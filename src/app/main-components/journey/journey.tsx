import { education } from "@/content/profile";
import { EducationMilestone } from "@/components/home-content";

export default function Journey() {
    return (
        <section className="home-section" id="journey" aria-labelledby="journey-title">
            <p className="section-badge">My journey</p>
            <h2 className="section-title" id="journey-title">Journey<span>.</span></h2>
            <p className="section-intro">Different places, different chapters. Always learning.</p>
            <ol className="education-list">
                {education.map((milestone) => <EducationMilestone key={milestone.school} {...milestone} />)}
            </ol>
        </section>
    )
}