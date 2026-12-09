export const siteTopId = "top";

const sections = [
  { id: "journey", label: "Journey" },
  { id: "profile", label: "My profile", headerLabel: "Profile" },
  { id: "technical-skills", label: "Technical skills", headerLabel: "Technical Skills" },
  { id: "my-work", label: "My work", headerLabel: "My Work", headerHref: "/work" },
  { id: "contact", label: "Contact me" },
] as const;

export const sectionNavigation = sections.map(({ id, label }) => ({ id, label, href: `/#${id}` }));

export const headerNavigation = sections.map((section) => ({
  label: "headerLabel" in section ? section.headerLabel : section.label,
  href: "headerHref" in section ? section.headerHref : `/#${section.id}`,
}));
