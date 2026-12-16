/** The three sections, in page order: the header's navigation and each section's heading read this. */
export const sections = [
  { id: "projects", number: "01", title: "Projects" },
  { id: "skills", number: "02", title: "Skills" },
  { id: "contacts", number: "03", title: "Contacts" },
] as const;

export type SectionId = (typeof sections)[number]["id"];
