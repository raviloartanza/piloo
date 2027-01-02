# Piloo

<!-- The README is the front door. It holds only what a newcomer needs; details live in the linked documents and are not repeated here. -->

## About

Piloo is the personal portfolio of Ravilo Artanza (Piloo): who they are, the applications they have built, and how to reach them for custom application work. It is the main application of the workspace, served at the domain itself, and the hub that leads to every other application at `<app>.piloo.site`. It is built for prospective clients and hiring managers, and it aims to be an experience worth coming back to: a logo film whose camera flies into the page, a header that reshapes itself like an island, a living pixel background, and a resident cat.

## Install

Node.js on its active LTS line, the version named in `engines.node` of `package.json`. Run `npx playwright install chromium` once before the end-to-end and performance tests. The commands are in the Commands table of [CLAUDE.md](CLAUDE.md).

## Usage

Production: https://piloo.site

Open the site; the page opens by itself when the loader finishes. Use the navigation in the island at the top (hover it on a laptop to open it: 01 Projects, 02 Contacts) or scroll. Drag or swipe the ring of projects, or use the arrow keys; click the front card to open that application in a new tab. The FX switch in the island turns animations off and on.

## Documentation

| Document | Contents |
| --- | --- |
| [PRD](docs/PRD.md) | What is built and why |
| [Architecture](docs/ARCHITECTURE.md) | How the application is built |
| [Design](DESIGN.md) | Brand identity and design system |
| [Security](docs/SECURITY.md) | What is protected and how |
| [Glossary](GLOSSARY.md) | Terms used in this project |

## License

<!-- Kept as written: it is the workspace's license rule for every application. -->

The code, the documents, and the content are under the MIT License: see [LICENSE](LICENSE).

The name of the application and its logo, in every file and form that carries them, are not covered by that license. All rights in them are reserved by Ravilo Artanza Divanil.
