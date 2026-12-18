/** The two sections after the hero, in page order: the island's navigation and each heading read this. */
export const sections = [
  { id: "projects", number: "01", title: "Projects" },
  { id: "contacts", number: "02", title: "Contacts" },
] as const;

export type SectionId = (typeof sections)[number]["id"];

/** The place above the sections, which the island names `00 Home`: the hero. */
export const home = { id: "top", number: "00", title: "Home" } as const;

/** Every place the island names, in page order. */
export const positions = [home, ...sections] as const;
