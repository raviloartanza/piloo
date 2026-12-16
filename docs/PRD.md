# PRD — Piloo

<!-- The PRD owns the "what" and the "why". Technology choices live in ARCHITECTURE.md; look and brand live in DESIGN.md. -->

## Background

Piloo is the personal portfolio of Ravilo Artanza (nickname Piloo), served at `piloo.site`. Today there is no single place that shows who the PO is, what they can do, and what they have built, and no simple way for a prospective client to reach them. Every application the PO builds in this workspace is served at `<app>.piloo.site`; Piloo is the main application at the domain itself and the hub that leads to all of them. The PO also sells custom application work, and the portfolio is where that work is won: a visitor should come away impressed enough to remember the site, come back to it, and get in touch.

## Goals

- **G1.** A visitor learns who the PO is (name, roles, one-line pitch) from the first screen after the loader, with no scrolling.
- **G2.** Every application the PO has released in the workspace appears in Projects with its name, category, version, and a link to its address.
- **G3.** A visitor reaches every contact channel (email, WhatsApp, Instagram) in one click from the hero, the Contacts section, or the footer.
- **G4.** The site is memorable: a terminal loader, a living pixel background, a resident cat, and an entrance for every element each time it comes into view make it an experience worth returning to, while the reduced-motion preference and the motion switch keep it calm and fully usable for anyone who wants less motion.

## Non-Goals

- No content management screen or sign-in: projects and skills change through content files in the repository, by tickets.
- No blog, articles, or case-study pages in v1.0.0.
- No light theme: the site is dark only.
- No interface language other than English.
- No payments, advertisements, or other income from the site itself; custom work is agreed by email or chat.
- No contact form: visitors use the PO's own channels, so the site stores no visitor data.
- No tracking script or third-party analytics.

## User Personas

### Prospective client

Someone with an idea for an application who is looking for a person to build it. They want to see quickly that the PO can design and ship real products, and to start a conversation without friction. Today they find the PO through scattered profiles that show neither the work nor a clear way to ask for it.

### Hiring manager or colleague

A recruiter, team lead, or fellow engineer checking the PO's skills for a role in UI/UX design, site reliability engineering, or post-sales engineering. They want the skills, their levels, and evidence of shipped work in one scan. Today a CV lists them without showing how the PO works.

### The PO

The owner, who adds each newly released application to Projects and keeps skills current. They want an update to be one small content change, never a redesign.

## Functional Requirements

| ID | Requirement | Persona | Priority |
| --- | --- | --- | --- |
| FR-01 | A terminal loader opens the first visit of each browser tab session: it types its commands, builds the PILOO banner in an ASCII frame, runs a progress bar of at least 5 s, and waits on a `ready to launch.` line that a click, a tap, or Enter launches. Later page loads in the same tab session skip it. | All | Must |
| FR-02 | Launching opens the page with the Pixelated Rift transition, cracking from the centre of the loader's last frame. | All | Must |
| FR-03 | A fixed header shows the logo with the PILOO wordmark, the section navigation (01 Projects, 02 Skills, 03 Contacts) with a highlight on the section in view, a live clock, and the FX switch. | All | Must |
| FR-04 | The FX switch turns animations on and off for the whole site, and the choice persists across visits. With FX off, or under the reduced-motion preference, every element shows its final state at once and the loader is skipped. | All | Must |
| FR-05 | The hero shows the name "Piloo", a speech bubble that cycles the PO's roles ("I'm a UI/UX Designer", "Site Reliability Engineer", "Post Sales Engineer"), the tagline, and two buttons: Explore (to Projects) and Start a project (to email). | Prospective client, Hiring manager | Must |
| FR-06 | On the laptop (1024 px and wider; left out on the tablet and the phone, `DESIGN.md`, Layout and Spacing), a voxel cat lives in the hero: it hops in after the page opens, idles through its behaviours, and answers clicks and pointer rests with reactions and speech bubbles. | All | Should |
| FR-07 | A living background sits behind the whole site: dithered noise, an ASCII glyph field, floating particles that react to the pointer, parallax on scroll and pointer, and occasional shooting stars. | All | Should |
| FR-08 | Projects shows a carousel of ten slots with a counter (`01 / 10`) and a level bar under the heading. A slot holding a released application shows its category, name, version, and preview; selecting it opens a panel with its logo, name, category, version, description, address, and repository link. An unused slot shows an empty state. | Prospective client, Hiring manager | Must |
| FR-09 | The list of projects comes from content files in the repository, so adding an application is a content change with no code change. | The PO | Must |
| FR-10 | Skills shows 21 skills in five groups (UI/UX Design; Software Engineering; DevSecOps and CI/CD; Observability; Infrastructure), each card with the technology's logo, its name, and its level (Core, Proficient, Familiar) as blocks and text. Selecting a card opens it in a dialog that shows its description and level. | Hiring manager | Must |
| FR-11 | Contacts shows the "Open for new projects" statement, a Start a project button, and one row each for email, WhatsApp, and Instagram, each opening that channel. | Prospective client | Must |
| FR-12 | The footer shows the logo and wordmark, the section links, the contact links, and the copyright line. | All | Must |
| FR-13 | On devices with a fine pointer, the cursor is the thinking orb, which turns into a labelled ring over anything clickable. | All | Should |
| FR-14 | Every element has an entrance that plays each time it comes into view, scrolling down or up, and returns to its hidden start state once it is wholly out of view. The header plays its entrance once after the launch, the cat's hop-in plays once per visit, the loader and the rift once per tab session, and the background has none. | All | Should |
| FR-15 | Each page has a title ("Piloo \| Portfolio"), a description, a favicon and icon set derived from the logo, and a link preview image. | All | Must |

## Non-Functional Requirements

| ID | Requirement | Measure |
| --- | --- | --- |
| NFR-01 | Interface language | English only |
| NFR-02 | Income | The site earns no money in any way: no payments, no advertisements (free hosting plan, `STACK.md`) |
| NFR-03 | Accessibility | WCAG 2.2 AA: text contrast at least 4.5:1 (3:1 for large text), every control reachable and operable by keyboard with a visible focus style, and an Impeccable audit with no P0 or P1 finding |
| NFR-04 | Reduced motion | Under `prefers-reduced-motion: reduce` or with FX off, no loader, no transition, no entrance, no cycling text, and the native cursor; checked by an end-to-end test for each |
| NFR-05 | Smoothness | After the loader has launched, no main-thread task longer than 50 ms during the transition, the hero entrance, and scrolling, measured with a performance trace on a mid-range laptop |
| NFR-06 | Display scaling | No seam, shift, or clipped text at 100%, 125%, and 150% display scaling, and at browser zoom 90% and 110% |
| NFR-07 | Stability | No layout shift after content appears: cumulative layout shift below 0.05 |
| NFR-08 | Browsers | The latest two versions of Chrome, Edge, Firefox, and Safari, on desktop and mobile; screens from 360 px wide |
| NFR-09 | Weight | JavaScript sent on first load at most 400 KB compressed; fonts at most 250 KB |
| NFR-10 | Loader length | From first paint to a fully typed `ready to launch.` line in about 10.5 s, never more than 12 s when the network is fast |
| NFR-11 | Without script | With JavaScript off, every section's content is visible and each contact channel shows as readable text |

## Success Metrics

- Monthly unique visitors to `piloo.site`, read from Cloudflare's analytics for the domain, grow over the first three months after release.
- At least one in five visitors comes back within 30 days, read from the same source where it reports returning visitors.
- At least two enquiries a month reach the PO through the site's contact channels, counted by the PO.

## Release Scope

- **v1.0.0:** FR-01 to FR-15 and NFR-01 to NFR-11.
- **Deferred:** none of the requirements above; case-study pages and a blog are outside the scope (Non-Goals).
