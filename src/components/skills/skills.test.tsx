import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getSkills } from "@/content/skills";
import { Skills } from "./skills";

const markup = renderToStaticMarkup(<Skills />);
const stripTags = (html: string) => html.replace(/<[^>]+>/g, "");
const attribute = (tag: string, name: string) => new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1];
const groups = [...markup.matchAll(/<div\b([^>]*\bdata-skill-group\b[^>]*)>(.*?)<\/ul><\/div>/gs)].map(([, tag, inner]) => ({
  tag,
  inner,
}));
const cards = [...markup.matchAll(/<button\b([^>]*)>(.*?)<\/button>/gs)].map(([, tag, inner]) => ({ tag, inner }));

describe("the Skills section as the server renders it", () => {
  it("sits under its numbered heading", () => {
    expect(markup).toMatch(/<section id="skills" aria-labelledby="skills-title"/);
    expect(markup).toMatch(/<h2 id="skills-title"[^>]*>Skills<\/h2>/);
  });

  it("holds the legend of the three levels above the skill groups", () => {
    const legend = /<ul\b[^>]*aria-label="Level key"[^>]*>(.*?)<\/ul>/s.exec(markup)!;
    expect(legend).not.toBeNull();
    expect([...legend[1].matchAll(/<li\b[^>]*>(.*?)<\/li>/gs)].map(([, inner]) => stripTags(inner))).toEqual([
      "Core",
      "Proficient",
      "Familiar",
    ]);
    expect(markup.indexOf("Level key")).toBeLessThan(markup.indexOf("data-skill-group"));
  });

  it("holds the five skill groups, each named by its heading", () => {
    expect(groups).toHaveLength(5);
    expect(groups.map(({ tag }) => attribute(tag, "role"))).toEqual(Array(5).fill("group"));
    const names = groups.map(({ tag, inner }) => {
      const heading = /<h3 id="([^"]+)"[^>]*>(.*?)<\/h3>/s.exec(inner)!;
      expect(attribute(tag, "aria-labelledby")).toBe(heading[1]);
      return stripTags(heading[2]);
    });
    expect(names).toEqual(["UI/UX Design", "Software Engineering", "DevSecOps and CI/CD", "Observability", "Infrastructure"]);
  });

  it("counts the skills of each skill group in words a screen reader reads", () => {
    const counts = groups.map(({ inner }) => stripTags(/<p\b[^>]*>(.*?)<\/p>/s.exec(inner)![1]));
    expect(counts).toEqual(["01 skill", "07 skills", "06 skills", "03 skills", "04 skills"]);
  });

  it("holds a button for each of the 21 skills, in its group, naming the skill and its level in text", () => {
    expect(cards).toHaveLength(21);
    const skills = getSkills();
    const levelLabel = { core: "Core", proficient: "Proficient", familiar: "Familiar" };
    groups.forEach(({ inner }) => {
      for (const [, , body] of inner.matchAll(/<button\b([^>]*)>(.*?)<\/button>/gs)) {
        const name = stripTags(/<span class="skill-name">(.*?)<\/span>/s.exec(body)![1]);
        const skill = skills.find((candidate) => candidate.name === name)!;
        expect(stripTags(/<span class="skill-level-text">(.*?)<\/span>/s.exec(body)![1])).toBe(levelLabel[skill.level]);
      }
    });
    expect(cards.map(({ inner }) => stripTags(/<span class="skill-name">(.*?)<\/span>/s.exec(inner)![1]))).toEqual(
      skills.map(({ name }) => name),
    );
    expect(cards.every(({ tag }) => attribute(tag, "type") === "button")).toBe(true);
  });

  it("shows each level as blocks: Core 3, Proficient 2, Familiar 1 filled", () => {
    const filled = { core: 3, proficient: 2, familiar: 1 };
    const skills = getSkills();
    cards.forEach(({ inner }, at) => {
      const level = /<span class="skill-level" data-level="([a-z]+)"/.exec(inner)![1] as keyof typeof filled;
      expect(level).toBe(skills[at].level);
      const blocks = /<span class="skill-level"[^>]*>(.*?)<\/span>/s.exec(inner)![1];
      expect(blocks.match(/<i>/g)).toHaveLength(3);
      expect(blocks.match(/<b data-skill-fill="true"><\/b>/g)).toHaveLength(filled[level]);
    });
  });

  it("draws each logo in one colour, inheriting the text colour, never animated", () => {
    cards.forEach(({ inner }) => {
      const logo = /<svg\b([^>]*)>(.*?)<\/svg>/s.exec(inner)!;
      expect(attribute(logo[1], "viewBox")).toBe("0 0 24 24");
      expect(attribute(logo[1], "aria-hidden")).toBe("true");
      expect(logo[2]).toMatch(/^<path d="[^"]+"><\/path>$/);
    });
    expect(markup).not.toMatch(/<animate|<style|<linearGradient|<image/);
    // No hex or rgb colour in an icon: the page's own token colours the path.
    expect(markup).not.toMatch(/<(svg|path)\b[^>]*(fill|stroke)="(#|rgb)/);
  });

  it("renders no content field as HTML", () => {
    expect(markup).not.toMatch(/dangerouslySetInnerHTML/);
    expect(markup).not.toContain("&lt;/");
  });

  it("puts no hidden start state in the markup: the page without script shows everything", () => {
    expect(markup).not.toMatch(/style="[^"]*(visibility|opacity)/);
    // `aria-hidden` is not a start state.
    expect(markup).not.toMatch(/(?<![-\w])hidden(?![-\w])/);
  });
});
