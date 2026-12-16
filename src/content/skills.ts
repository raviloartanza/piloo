import file from "../../content/skills.json";
import { brandIcon } from "./brand-icons";

// The skills (`docs/ARCHITECTURE.md`, Data Model): one technology each, with its skill group, its
// level, one sentence about it, and the Simple Icons slug of its logo. The skill groups and the
// levels are fixed lists; a skill names one of each.

export const LEVELS = [
  { id: "core", label: "Core", blocks: 3 },
  { id: "proficient", label: "Proficient", blocks: 2 },
  { id: "familiar", label: "Familiar", blocks: 1 },
] as const;

/** The five skill groups, in the order the page shows them. */
export const SKILL_GROUPS = [
  { id: "ui-ux-design", name: "UI/UX Design" },
  { id: "software-engineering", name: "Software Engineering" },
  { id: "devsecops-ci-cd", name: "DevSecOps and CI/CD" },
  { id: "observability", name: "Observability" },
  { id: "infrastructure", name: "Infrastructure" },
] as const;

export type Level = (typeof LEVELS)[number]["id"];
export type SkillGroupId = (typeof SKILL_GROUPS)[number]["id"];
export type Skill = {
  id: string;
  name: string;
  group: SkillGroupId;
  level: Level;
  description: string;
  icon: string;
};

const FILE = "content/skills.json";

const fail = (field: string, rule: string): never => {
  throw new Error(`${FILE}: ${field ? `${field} ` : ""}${rule}`);
};
const text = (value: unknown, field: string) =>
  typeof value === "string" && /\S/.test(value) ? value : fail(field, "must be a non-empty text");
const oneOf = <T extends string>(value: unknown, field: string, allowed: readonly T[]) =>
  allowed.includes(value as T) ? (value as T) : fail(field, `must be one of ${allowed.join(", ")}`);

function parseSkill(value: unknown, at: number, seen: Set<string>): Skill {
  const field = `[${at}]`;
  if (typeof value !== "object" || value === null) return fail(field, "must be an object");
  const skill = value as Record<string, unknown>;
  const id = text(skill.id, `${field}.id`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) {
    return fail(`${field}.id`, "must be lower case letters and digits, joined by hyphens");
  }
  if (seen.has(id)) return fail(`${field}.id`, `must be unique, and "${id}" comes earlier in the file`);
  seen.add(id);
  const icon = text(skill.icon, `${field}.icon`);
  if (!brandIcon(icon)) return fail(`${field}.icon`, `must be a slug that Simple Icons holds, and "${icon}" is not one`);
  return {
    id,
    name: text(skill.name, `${field}.name`),
    group: oneOf(skill.group, `${field}.group`, SKILL_GROUPS.map(({ id: group }) => group)),
    level: oneOf(skill.level, `${field}.level`, LEVELS.map(({ id: level }) => level)),
    description: text(skill.description, `${field}.description`),
    icon,
  };
}

/** Validates the file: a list of skills, each field checked against its type in the data model. */
export function parseSkills(value: unknown): Skill[] {
  if (!Array.isArray(value)) return fail("", "must be a list of skills");
  if (value.length === 0) return fail("", "must hold at least one skill");
  const seen = new Set<string>();
  return value.map((skill, at) => parseSkill(skill, at, seen));
}

// Parsed once, when the build reads this module: an invalid file fails the build.
const skills = parseSkills(file);

export const getSkills = () => skills;

/** The skill groups that hold a skill, in page order, each with its skills in file order. */
export const getSkillGroups = (list: Skill[] = skills) =>
  SKILL_GROUPS.map((group) => ({ ...group, skills: list.filter((skill) => skill.group === group.id) })).filter(
    ({ skills: members }) => members.length > 0,
  );
