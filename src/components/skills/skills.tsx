import { brandIcon } from "@/content/brand-icons";
import { getSkillGroups, LEVELS, type Level, type Skill } from "@/content/skills";
import { Section } from "../section";
import { SkillsMotion } from "./skills-motion";
import "./skills.css";

/**
 * A level as blocks: three outlined blocks, filled from the left for Core (3, Red), Proficient (2,
 * Orange), and Familiar (1, White). The level is also written out beside it, so the blocks are
 * decoration. Each fill is its own element, so a block can light up as the card lands.
 */
function LevelBlocks({ level }: { level: Level }) {
  const { blocks } = LEVELS.find(({ id }) => id === level)!;
  return (
    <span className="skill-level" data-level={level} aria-hidden="true">
      {[0, 1, 2].map((at) => (
        <i key={at}>{at < blocks && <b data-skill-fill />}</i>
      ))}
    </span>
  );
}

/** The technology's logo, drawn in one colour (the text's) from its Simple Icons path. It never animates. */
function SkillLogo({ icon }: { icon: string }) {
  return (
    <svg className="skill-logo" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={brandIcon(icon)!.path} />
    </svg>
  );
}

function SkillCard({ skill }: { skill: Skill }) {
  const { label } = LEVELS.find(({ id }) => id === skill.level)!;
  return (
    <li>
      <button type="button" className="skill-card" data-skill-card data-skill={skill.id}>
        <SkillLogo icon={skill.icon} />
        <span className="skill-name">{skill.name}</span>
        <span className="skill-foot">
          <LevelBlocks level={skill.level} />
          <span className="skill-level-text">{label}</span>
        </span>
      </button>
    </li>
  );
}

const pad = (value: number) => String(value).padStart(2, "0");

/**
 * The Skills section (`DESIGN.md`, Interface Components): the legend of the three levels, then the
 * skill groups, each a label and its skill cards. Server rendered whole, so every skill and level
 * is in the page without script; the one client island only plays the entrance.
 */
export function Skills() {
  return (
    <Section id="skills">
      <SkillsMotion>
        <ul className="skill-legend" aria-label="Level key" data-skill-legend>
          {LEVELS.map(({ id, label }) => (
            <li key={id}>
              <LevelBlocks level={id} />
              <span>{label}</span>
            </li>
          ))}
        </ul>
        <div className="skill-groups">
          {getSkillGroups().map(({ id, name, skills }) => (
            <div key={id} className="skill-group" role="group" aria-labelledby={`skill-group-${id}`} data-skill-group={id}>
              <i className="skill-rule" aria-hidden="true" data-skill-rule />
              <div className="skill-group-head">
                <h3 id={`skill-group-${id}`} className="skill-group-title" data-skill-title>
                  {name}
                </h3>
                <p className="skill-count" data-skill-count>
                  <b>{pad(skills.length)}</b> {skills.length === 1 ? "skill" : "skills"}
                </p>
              </div>
              <ul className="skill-cards" data-skill-cards>
                {skills.map((skill) => (
                  <SkillCard key={skill.id} skill={skill} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      </SkillsMotion>
    </Section>
  );
}
