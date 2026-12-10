export const siteTopId = "top";

const sections = [
  { id: "journey", label: "Journey" },
  { id: "profile", label: "My Profile", headerLabel: "Profile" },
  { id: "technical-skills", label: "Technical Skills", headerLabel: "Technical Skills" },
  { id: "my-work", label: "My Work", headerLabel: "My Work", headerHref: "/work" },
  { id: "contact", label: "Contact Me" },
] as const;

export const sectionNavigation = sections.map(({ id, label }) => ({ id, label, href: `/#${id}` }));

export const headerNavigation = sections.map((section) => ({
  label: "headerLabel" in section ? section.headerLabel : section.label,
  href: "headerHref" in section ? section.headerHref : `/#${section.id}`,
}));
