/** The site's version, set by the build from the release tag (`next.config.ts`). */
export const siteVersion = process.env.SITE_VERSION as string;

/** The year of the build, shown in the footer's copyright line (`next.config.ts`). */
export const siteYear = process.env.SITE_YEAR as string;
