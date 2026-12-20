import Image from "next/image";
import type { CSSProperties } from "react";
import { readProjects, SLOTS, versionedPreview, type Project } from "@/content/projects";
import { cardCursor } from "@/effects/cursor-labels";
import { TALL_QUERY } from "@/effects/project-preview";
import { placeInRow, wrapDistance } from "@/effects/ring-placement";
import { Section } from "../section";
import { ProjectsRing } from "./projects-ring";
import "./projects.css";

const pad = (value: number) => String(value).padStart(2, "0");

/**
 * The filled card's body (GLOSSARY.md, Preview). The poster is a picture, so the width picks which
 * one is fetched and a first load carries only that; it is the recording's frame at rest (`REST_AT`), and sits
 * under the `<video>`, which has no source until the script sets it (`project-preview.ts`). Every
 * address carries a version made from the file's bytes, so a recording filmed again is fetched anew.
 */
function Preview({ project }: { project: Project }) {
  const { wide, tall } = versionedPreview(project.preview);
  return (
    <span className="card-field card-preview">
      <picture>
        <source media={TALL_QUERY} srcSet={tall.poster} />
        <Image src={wide.poster} alt="" width={1024} height={584} loading="eager" unoptimized />
      </picture>
      <video
        data-preview
        muted
        loop
        playsInline
        preload="none"
        disablePictureInPicture
        tabIndex={-1}
        aria-hidden="true"
        data-wide={wide.video}
        data-wide-poster={wide.poster}
        data-tall={tall.video}
        data-tall-poster={tall.poster}
      />
    </span>
  );
}

/**
 * One slot. Without script it stands where the plain row puts it (`--d` slots from the front), so
 * the page is the same before and after the ring takes over, and nothing shifts.
 */
function Slot({ index, project }: { index: number; project: Project | undefined }) {
  const number = pad(index + 1);
  const distance = wrapDistance(index, SLOTS);
  const row = placeInRow(distance, 0);
  const style = { "--d": distance, "--dim": row.veil.toFixed(3), zIndex: row.z } as CSSProperties;

  return (
    <li
      data-slot
      className="ring-slot"
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${SLOTS}`}
      data-far={row.hidden ? "" : undefined}
      // The live activity the island shows when this slot comes to the front (GLOSSARY.md): the host of the project's address.
      data-front-activity={project ? project.host : undefined}
      style={style}
    >
      {project ? (
        <a
          data-card-link
          data-cursor={cardCursor(distance, true)}
          className="card card-link"
          href={project.url}
          target="_blank"
          rel="noopener noreferrer"
          draggable={false}
          aria-label={`${project.name}, opens ${project.host} in a new tab`}
        >
          <span className="card-bar card-bar-filled">
            <span className="card-no">{number}</span>
            <span className="card-title">{project.name}</span>
            <span className="card-rule" />
            <span className="card-mark card-host">{project.host}</span>
          </span>
          <Preview project={project} />
        </a>
      ) : (
        <div data-cursor={cardCursor(distance, false)} className="card card-empty">
          <div className="card-bar">
            <span className="card-no">{number}</span>
            <span className="card-title">Empty slot</span>
            <span className="card-rule" />
            <span className="card-mark" aria-hidden="true">
              --
            </span>
          </div>
          <div className="card-field">
            <canvas aria-hidden="true" data-n={number} />
          </div>
        </div>
      )}
    </li>
  );
}

/**
 * Projects: a ring of ten slots turning in depth, under a counter and a tick bar. The projects come
 * from the content files (`content/projects/`); a slot without one shows the empty state.
 */
export function Projects() {
  const projects = readProjects();
  const slots = Array.from({ length: SLOTS }, (_, index) => projects.find((project) => project.order === index + 1));

  return (
    <Section id="projects">
      <ProjectsRing>
        <div className="ring-foot wrap">
          <p data-counter className="ring-counter" aria-live="polite">
            <b data-count-current>01</b>
            <span className="text-halo">
              {" / "}
              <span data-count-total>{pad(SLOTS)}</span>
            </span>
          </p>
          <div data-ticks aria-hidden="true" className="ring-ticks">
            {slots.map((_, index) => (
              <i key={index} data-tick={index === 0 ? "now" : undefined} />
            ))}
          </div>
        </div>
        <div data-ring="" role="region" aria-roledescription="carousel" aria-label="Projects" className="ring-region">
          <div data-ring-stage data-cursor="Drag" tabIndex={0} role="group" aria-label="Projects. Swipe, drag, or use the arrow keys." className="ring-stage">
            <div data-reel className="ring-reel">
              <div className="ring-scene">
                <ul data-track role="list" className="ring-track">
                  {slots.map((project, index) => (
                    <Slot key={index} index={index} project={project} />
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </ProjectsRing>
    </Section>
  );
}
