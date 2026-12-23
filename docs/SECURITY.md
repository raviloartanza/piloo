# Security — Piloo

<!-- SECURITY owns what is protected and how in this application. The security baseline every application shares lives in the workspace's STACK.md and is not repeated here; the general architecture lives in ARCHITECTURE.md. A section that does not apply keeps its heading and says why in one line. -->

## Assets and Threats

- **The PO's contact details** (email address, WhatsApp number, Instagram handle) are public by the PO's choice, but scrapers harvest addresses from page source for spam. Defence: the links are assembled by script at runtime (Input Validation).
- **The site's integrity:** an attacker who altered a dependency or injected script could deface the PO's main application or serve malicious code under the domain. Defences: the baseline's lockfile and audit, the Content Security Policy below, and no third-party script but Cloudflare's analytics beacon. Cloudflare already carries every response of the site, so its script adds no new party to trust.
- **The domain's reputation:** the site is the hub to every other application at `<app>.piloo.site`, so a compromise reaches the whole workspace's trust.
- **No visitor data** is collected or kept by the application, so none can leak from it.

## Trust Boundaries

- **Repository content to the build:** `content/` files change only through commits on `build` that CI checks; the build still validates every field (Input Validation) before rendering.
- **Visitor's device to the page:** the two stored values (`localStorage` FX choice, `sessionStorage` loader flag) can be edited by the visitor; the page accepts only the expected values and treats anything else as absent.
- **Page to outside sites:** outbound links to WhatsApp, Instagram, and project addresses open in a new tab with `rel="noopener noreferrer"`.

## Authentication and Authorization

Not applicable: the site has no accounts, sign-in, or protected content.

## Data Protection

- The application collects, stores, and sends no personal data of visitors; it has no form and sets no cookie.
- **Visits** are counted by Cloudflare Web Analytics (the workspace's `STACK.md`, Public use). Cloudflare adds its beacon to the page in transit; the application only allows it. The beacon loads from `https://static.cloudflareinsights.com` and sends page-view and page-speed measurements to `/cdn-cgi/rum` under the site's own address. Cloudflare states that it collects no personal data (https://developers.cloudflare.com/web-analytics/about/) and does not track a visitor across its customers' sites (https://developers.cloudflare.com/web-analytics/data-metrics/data-origin-and-collection/). It is the only request to another origin the page makes.
- The only stored values are the FX choice and the loader flag, on the visitor's own device, holding no personal data.
- Traffic is encrypted by Cloudflare's TLS and the baseline's HTTPS redirect and HSTS.

## Secrets Management

Not applicable: the application uses no key, token, or password, and `.env.example` lists no variable.

## Input Validation

- **Content files:** every field is checked at build time against its type in the data model (`docs/ARCHITECTURE.md`); text is rendered as text, never as HTML; `url` must be an absolute `https:` address; preview and poster paths must point inside `public/projects/<slug>/`, and their `?v=` version is added by the build from the file's bytes, never read from a content file; an invalid file fails the build.
- **Contact links:** the source and the static HTML never hold a complete `mailto:` address or WhatsApp link. Each channel is stored as parts (for email: user and domain), and a client script joins them into the link after the page loads. Without script the address shows as readable text with its separator spelled out (` at `, `EMAIL_SEPARATOR_SPELLED` in `src/content/contact-link.ts`), so a person can still use it; the browser joins the link and writes `@` after load. The Start a project buttons are rendered as links to `#contacts` and get their `mailto:` the same way.
- **Stored values:** `localStorage` and `sessionStorage` values are compared with an allow-list (`on`, `off`, `seen`). The FX value (`piloo-fx`) is checked in `src/effects/pre-paint.ts`, inline, before first paint, with unit tests.
- **Motion failsafe:** the inline script registers an `error` listener (capture phase) that only removes `data-motion` from the root; it reads nothing from the page and sends nothing. A third party can insert a script into the page's HTML in transit, as Cloudflare does with its analytics beacon. A script the Content Security Policy blocks, or one an ad blocker stops, as many do with the beacon, still fires an `error` event on its element. The failsafe therefore answers only to the page's own code failing: a script element whose address is under the page's origin, or an uncaught error from a file under it. A script from another origin, whether blocked, failed, or throwing, changes nothing: it never puts the page in its no-script state.
- **Content Security Policy,** set in the Next.js configuration and replacing the host's: `default-src 'self'`; `script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com`, the inline allowance because a statically rendered page cannot carry a per-request nonce for Next.js's inline scripts, a risk accepted since no visitor input reaches the page, and the one outside origin for Cloudflare's analytics beacon (Data Protection); `style-src 'self' 'unsafe-inline'`; `img-src 'self' data: blob:`; `font-src 'self'`; `connect-src 'self'`, which covers the beacon's reports; `worker-src 'self' blob:`; `object-src 'none'`; `base-uri 'none'`; `form-action 'none'`; `frame-ancestors 'none'`.
- **Permissions Policy:** camera, microphone, geolocation, and payment are off.

## Dependencies

- **three** (MIT) and **gsap** (GreenSock's no-charge standard licence): pinned in the lockfile like every dependency; a major upgrade is its own change, checked against `TOOLKIT.md`.

## Logging and Audit

The application writes no logs. Requests are seen only by the host's own logs and Cloudflare's dashboard, which the PO alone can read. The application logs no personal data because it collects none.

## Review Checklist

<!-- What the Engineer checks on every change to this application, beyond the baseline. Each item has a yes or no answer. -->

- [ ] No complete email address or WhatsApp link appears in the source, the built HTML, or the content files.
- [ ] Every outbound link that opens a new tab has `rel="noopener noreferrer"`.
- [ ] No content field is rendered as HTML (`dangerouslySetInnerHTML` is absent).
- [ ] The content validation rejects a non-`https:` address and an unknown level or group, shown by a test.
- [ ] The Content Security Policy and Permissions Policy headers are present on the built page and match this document.
- [ ] The application itself makes no request outside the site's own origin when the page loads and is used (checked in the end-to-end network log); Cloudflare's beacon, which Cloudflare adds in transit and a local or CI build does not carry, is the one exception.
- [ ] Stored values outside the allow-list are ignored, shown by a test.
