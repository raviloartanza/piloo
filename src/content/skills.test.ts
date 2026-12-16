import { describe, expect, it } from "vitest";
import { brandIcon } from "./brand-icons";
import { getSkillGroups, getSkills, LEVELS, parseSkills, SKILL_GROUPS } from "./skills";

const valid = () => [
  {
    id: "figma",
    name: "Figma",
    group: "ui-ux-design",
    level: "core",
    description: "A browser-based design tool.",
    icon: "figma",
  },
  {
    id: "git",
    name: "Git",
    group: "software-engineering",
    level: "familiar",
    description: "A distributed version control system.",
    icon: "git",
  },
];

describe("the skills of content/skills.json", () => {
  it("holds the 21 skills of FR-10, in the order the page shows them", () => {
    expect(getSkills().map(({ name }) => name)).toEqual([
      "Figma",
      "Git",
      "GitHub",
      "Claude",
      "Bash",
      "TypeScript",
      "Next.js",
      "Go",
      "Jenkins",
      "SonarQube",
      "Snyk",
      "Docker",
      "Kubernetes",
      "HashiCorp Vault",
      "Grafana",
      "Elastic Stack",
      "Datadog",
      "Linux",
      "VMware ESXi",
      "Proxmox",
      "Tailscale",
    ]);
  });

  it("sorts them into the five skill groups, in order", () => {
    expect(getSkillGroups().map(({ name, skills }) => [name, skills.length])).toEqual([
      ["UI/UX Design", 1],
      ["Software Engineering", 7],
      ["DevSecOps and CI/CD", 6],
      ["Observability", 3],
      ["Infrastructure", 4],
    ]);
  });

  it("gives each level its text and its blocks: Core 3, Proficient 2, Familiar 1", () => {
    expect(LEVELS.map(({ id, label, blocks }) => [id, label, blocks])).toEqual([
      ["core", "Core", 3],
      ["proficient", "Proficient", 2],
      ["familiar", "Familiar", 1],
    ]);
    const counts = { core: 0, proficient: 0, familiar: 0 };
    getSkills().forEach(({ level }) => (counts[level] += 1));
    expect(counts).toEqual({ core: 4, proficient: 11, familiar: 6 });
  });

  it("names a Simple Icons logo for every skill", () => {
    for (const { icon } of getSkills()) expect(brandIcon(icon)?.path, icon).toMatch(/^[Mm]/);
  });
});

describe("the validation of the skills", () => {
  it("accepts a well-formed file", () => {
    expect(parseSkills(valid())).toHaveLength(2);
  });

  const rejected: [string, (skills: ReturnType<typeof valid>) => unknown, RegExp][] = [
    ["a file that is not a list", () => ({}), /^content\/skills\.json: must be a list of skills$/],
    ["an empty list", () => [], /^content\/skills\.json: must hold at least one skill$/],
    ["an entry that is not an object", (s) => [s[0], "Figma"], /^content\/skills\.json: \[1\] must be an object$/],
    ["an id with a capital letter", (s) => [{ ...s[0], id: "Figma" }, s[1]], /^content\/skills\.json: \[0\]\.id must be/],
    ["an id used twice", (s) => [s[0], { ...s[1], id: "figma" }], /^content\/skills\.json: \[1\]\.id .*"figma"/],
    ["a blank name", (s) => [{ ...s[0], name: "  " }, s[1]], /^content\/skills\.json: \[0\]\.name must be/],
    ["a name that is not text", (s) => [{ ...s[0], name: 3 }, s[1]], /^content\/skills\.json: \[0\]\.name must be/],
    [
      "an unknown skill group",
      (s) => [s[0], { ...s[1], group: "databases" }],
      /^content\/skills\.json: \[1\]\.group must be one of ui-ux-design, software-engineering, devsecops-ci-cd, observability, infrastructure/,
    ],
    [
      "an unknown level",
      (s) => [{ ...s[0], level: "expert" }, s[1]],
      /^content\/skills\.json: \[0\]\.level must be one of core, proficient, familiar/,
    ],
    ["a missing description", (s) => [s[0], { ...s[1], description: undefined }], /^content\/skills\.json: \[1\]\.description must be/],
    ["a logo Simple Icons does not hold", (s) => [{ ...s[0], icon: "no-such-brand" }, s[1]], /^content\/skills\.json: \[0\]\.icon .*Simple Icons/],
  ];

  it.each(rejected)("rejects %s, naming the file and the field", (_name, change, message) => {
    expect(() => parseSkills(change(valid()))).toThrow(message);
  });

  it("leaves a skill group with no skill out of the page", () => {
    const groups = getSkillGroups(parseSkills(valid()));
    expect(groups.map(({ id }) => id)).toEqual(["ui-ux-design", "software-engineering"]);
    expect(SKILL_GROUPS).toHaveLength(5);
  });
});
