# PRD — Piloo

<!-- The PRD owns the "what" and the "why". Technology choices live in ARCHITECTURE.md; look and brand live in DESIGN.md. -->

## Background

Piloo is the personal portfolio of Ravilo Artanza (nickname Piloo), served at `piloo.site`. Today there is no single place that shows who the PO is, what they can do, and what they have built, and no simple way for a prospective client to reach them. Every application the PO builds in this workspace is served at `<app>.piloo.site`; Piloo is the main application at the domain itself and the hub that leads to all of them. The PO also sells custom application work, and the portfolio is where that work is won: a visitor should come away impressed enough to remember the site, come back to it, and get in touch.

## Goals

- **G1.** A visitor learns who the PO is (name, a greeting, one-line pitch) from the first screen after the loader, with no scrolling.
- **G2.** Every application the PO has released in the workspace appears in Projects as a card with its name, its address, and a looping preview of the application, and a click on it opens the application in a new tab.
- **G3.** A visitor reaches every contact channel (email, WhatsApp, Instagram) in one click from the hero, the Contacts section, or the footer.
- **G4.** The site is memorable: a film in which a droplet and a cursor build the logo, a header that reshapes itself like an island, a living pixel background, a resident cat, a turning ring of project cards, and an entrance for every element each time it comes into view make it an experience worth returning to, while the reduced-motion preference and the motion switch keep it calm and fully usable for anyone who wants less motion.

## Non-Goals

- No content management screen or sign-in: projects change through content files in the repository, changed by the Engineer.
- No blog, articles, or case-study pages in v1.0.0.
- No light theme: the site is dark only.
- No interface language other than English, except the greetings of the hero's bubble (FR-05).
- No payments, advertisements, or other income from the site itself; custom work is agreed by email or chat.
- No contact form: visitors use the PO's own channels, so the site stores no visitor data.
- No tracking of individual visitors, and no analytics besides Cloudflare Web Analytics, which counts visits for every application (the workspace's `STACK.md`, Public use).
- No skills section: the PO's skills are not listed on the site.
- No project detail panel or page: a project card opens the application itself.

## User Personas

### Prospective client

Someone with an idea for an application who is looking for a person to build it. They want to see quickly that the PO can design and ship real products, and to start a conversation without friction. Today they find the PO through scattered profiles that show neither the work nor a clear way to ask for it.

### Hiring manager or colleague

A recruiter, team lead, or fellow engineer checking the PO's fit for a role in UI/UX design, site reliability engineering, or post-sales engineering. They want evidence of shipped work in one scan. Today a CV lists skills without showing how the PO works.

### The PO

The owner, who adds each newly released application to Projects. They want an update to be one small content change, never a redesign.

## Functional Requirements

| ID | Requirement | Persona | Priority |
| --- | --- | --- | --- |
| FR-01 | A motion-logo loader opens the first visit of each browser tab session: one canvas film with no words in which a droplet falls and a cursor builds the PILOO logo in a design editor, then the field sinks to plain Black and the logo is held and fades out. It lasts 7.8 s and the page then opens by itself. Later page loads in the same tab session skip it. | All | Must |
| FR-02 | The page opens with the Pixelated Rift transition, cracking from the centre of the loader's last frame (empty Black), onto the living background; the hero and the header then arrive. | All | Must |
| FR-03 | The header is a Dynamic Island fixed at the top centre. In every window it is a mini island at rest (the logo, the section in view, the Jakarta clock, a scroll-progress line) that opens into the full header, on hover or keyboard focus with a fine pointer from 768 px and on a tap otherwise: the logo and wordmark, the section navigation (01 Projects, 02 Contacts) with a highlight on the section in view, the clock, and the FX switch. A short live activity inside the island, which changes only its length, reports what the visitor did: the front project changed, a project link opened, FX switched. | All | Must |
| FR-04 | The FX switch turns animations on and off for the whole site, and the choice persists across visits. With FX off, or under the reduced-motion preference, every element shows its final state at once and the loader is skipped. | All | Must |
| FR-05 | The hero shows the name "Piloo", a speech bubble that cycles short greetings in several languages ("Hello!", "Halo!", "Hola!", "Bonjour!", "Ciao!"), the tagline ("From idea to production, turning concepts into meaningful digital experiences."), and two buttons: Explore (to Projects) and Start a project (to email). | Prospective client, Hiring manager | Must |
| FR-06 | On the laptop (1024 px and wider; left out on the tablet and the phone, `DESIGN.md`, Layout and Spacing), a voxel cat lives in the hero: it hops in after the page opens, idles through its behaviours, and answers clicks and pointer rests with reactions and speech bubbles. | All | Should |
| FR-07 | A living background sits behind the whole site: dithered noise, an ASCII glyph field, floating particles that react to the pointer, parallax on scroll and pointer, and occasional shooting stars. | All | Should |
| FR-08 | Projects shows a ring of ten cards turning in depth, with a counter (`01 / 10`) and a tick bar (not on the phone) under the heading. A card holding a released application shows its name, its host, and a looping preview of what the application shows when it opens; clicking the front card opens the application in a new tab, and clicking a card at the side brings it to the front. A drag, a swipe, or the arrow keys turn the ring. An unused slot shows an empty state with a living ASCII number. | Prospective client, Hiring manager | Must |
| FR-09 | The list of projects comes from content files in the repository (name, version, address, preview recordings, order), so adding an application is a content change with no code change. | The PO | Must |
| FR-11 | Contacts shows the "Open for new projects" statement, one paragraph ("Websites, web apps and full-stack apps, from idea to production. Tell me what you need designed, built or run."), a Start a project button, and one row each for email, WhatsApp, and Instagram, each opening that channel. | Prospective client | Must |
| FR-12 | The footer shows the logo and wordmark, the section links, the contact links, and the copyright line. | All | Must |
| FR-13 | On devices with a fine pointer, the cursor is the thinking orb, which turns into a labelled ring over anything clickable and shows Drag over the project ring. | All | Should |
| FR-14 | Every element has an entrance that plays each time it comes into view, scrolling down or up, and returns to its hidden start state once it is wholly out of view. The island plays its droplet entrance once after the launch, the cat's hop-in plays once per visit, the loader and the rift once per tab session, and the background has none. | All | Should |
| FR-15 | Each page has a title ("Piloo \| Portfolio"), a description, a favicon and icon set derived from the logo, and a link preview image. | All | Must |

## Non-Functional Requirements

| ID | Requirement | Measure |
| --- | --- | --- |
| NFR-01 | Interface language | English only, except the greetings of the hero's bubble (FR-05) |
| NFR-02 | Income | The site earns no money in any way: no payments, no advertisements (free hosting plan, `STACK.md`) |
| NFR-03 | Accessibility | WCAG 2.2 AA: text contrast at least 4.5:1 (3:1 for large text), every control reachable and operable by keyboard with a visible focus style, and an Impeccable audit with no P0 or P1 finding |
| NFR-04 | Reduced motion | Under `prefers-reduced-motion: reduce` or with FX off, no loader, no transition, no island droplet, no entrance, no cycling text, no turning ring (a flat row instead), no preview playback (its frame at rest), and the native cursor; checked by an end-to-end test for each |
| NFR-05 | Smoothness | After the loader has launched, no main-thread task longer than 50 ms during the transition, the hero entrance, and scrolling, measured with a performance trace on a mid-range laptop |
| NFR-06 | Display scaling | No seam, shift, or clipped text at 100%, 125%, and 150% display scaling, and at browser zoom 90% and 110% |
| NFR-07 | Stability | No layout shift after content appears: cumulative layout shift below 0.05. The island, the ring's cards, and the preview have reserved sizes (the island is fixed, cards keep their aspect ratio, the preview has a poster), so nothing shifts when they load |
| NFR-08 | Browsers | The latest two versions of Chrome, Edge, Firefox, and Safari, on desktop and mobile; screens from 360 px wide |
| NFR-09 | Weight | JavaScript sent on first load at most 400 KB compressed; fonts at most 250 KB |
| NFR-10 | Loader length | The film lasts 7.8 s from its first frame to empty Black, the rift follows at once, and the page is open about 4 s later when the network is fast; never more than 12 s of waiting when the network is fast. A failsafe opens the page after 40 s if a script error stops it |
| NFR-11 | Without script | With JavaScript off, every section's content is visible and each contact channel shows as readable text; the island shows as the full header and the ring as a plain row of cards |

## Success Metrics

- Monthly unique visitors to `piloo.site`, read from Cloudflare's analytics for the domain, grow over the first three months after release.
- At least one in five visitors comes back within 30 days, read from the same source where it reports returning visitors.
- At least two enquiries a month reach the PO through the site's contact channels, counted by the PO.

## Release Scope

- **v1.0.0:** FR-01 to FR-09, FR-11 to FR-15, and NFR-01 to NFR-11.
- **Deferred:** none of the requirements above; case-study pages and a blog are outside the scope (Non-Goals).
