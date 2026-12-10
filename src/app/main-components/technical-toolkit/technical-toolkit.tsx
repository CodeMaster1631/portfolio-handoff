import Image from "next/image";
import { Check, CodeXml } from "lucide-react";
import { profile } from "@/content/profile";
import { certifications } from "@/content/toolkit";
import { Arrow } from "@/components/arrow";
import { SkillTabs } from "@/components/skill-tabs";
import type { CertificatePreviewProps, TechnicalToolkitProps } from "../types/types";

export function TechnicalToolkit({ leetCodeUrl }: TechnicalToolkitProps) {
  return (
    <section className="home-section" id="technical-skills" aria-labelledby="skills-title">
      <p className="section-badge">My toolkit</p>
      <h2 className="section-title" id="skills-title">Technical skills<span>.</span></h2>
      <p className="section-intro toolkit-intro">Different tools. Different challenges. Always building.</p>
      <SkillTabs />

      <section className="toolkit-block toolkit-certifications" aria-labelledby="certifications-title">
        <p className="section-badge toolkit-secondary-badge">Continuous learning</p>
        <h3 className="toolkit-subtitle" id="certifications-title">Certifications<span>.</span></h3>
        <p className="section-intro toolkit-intro">Taking learning beyond the classroom.</p>
        <ul className="certification-grid">
          {certifications.map(({ title, issuer, image, credentialUrl }) => (
            <li className="certification-card" key={title}>
              <div className="certification-preview">
                {image ? (
                  <Image src={image.src} alt={image.alt} fill sizes="(max-width: 599px) 90vw, (max-width: 959px) 45vw, 280px" />
                ) : (
                  <CertificatePreview issuer={issuer} />
                )}
              </div>
              <div className="certification-copy">
                <h4>{title}</h4>
                <p>{issuer}</p>
                {credentialUrl && <a className="text-link" href={credentialUrl}>View credential<Arrow /></a>}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <div className="toolkit-block leetcode-highlight">
        <span className="leetcode-mark" aria-hidden="true"><CodeXml size={28} strokeWidth={1.7} /></span>
        <div>
          <h3>500+ problems solved</h3>
          <p>Problem solving on LeetCode</p>
        </div>
        {leetCodeUrl && <a className="text-link" href={leetCodeUrl}>View profile<Arrow /></a>}
      </div>
    </section>
  );
}

function CertificatePreview({ issuer }: CertificatePreviewProps) {
  return (
    <div className="certificate-paper" role="img" aria-label="Illustrative certificate preview">
      <div className="certificate-content" aria-hidden="true">
        <p className="certificate-issuer">{issuer}</p>
        <p className="certificate-heading">Certificate</p>
        <p className="certificate-recipient">{profile.name}</p>
        <span className="certificate-rules" />
        <span className="certificate-seal"><Check size={15} strokeWidth={2.25} /></span>
      </div>
    </div>
  );
}
