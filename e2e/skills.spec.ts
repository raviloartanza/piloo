import { expect, test, type Page } from "@playwright/test";
import { entrances, recordEntrances, scrollByViewport, scrollGently, storeFx, whenSettled } from "./support";

// The Skills section (PL-008): the 21 skills of the ticket, in their five skill groups, each card
// with its logo, name, and level as blocks and as text, and the Stagger Reveal that deals them.

type LevelId = "core" | "proficient" | "familiar";
const groups: { id: string; name: string; skills: [string, LevelId][] }[] = [
  { id: "ui-ux-design", name: "UI/UX Design", skills: [["Figma", "core"]] },
  {
    id: "software-engineering",
    name: "Software Engineering",
    skills: [
      ["Git", "core"],
      ["GitHub", "core"],
      ["Claude", "core"],
      ["Bash", "proficient"],
      ["TypeScript", "familiar"],
      ["Next.js", "familiar"],
      ["Go", "familiar"],
    ],
  },
  {
    id: "devsecops-ci-cd",
    name: "DevSecOps and CI/CD",
    skills: [
      ["Jenkins", "proficient"],
      ["SonarQube", "proficient"],
      ["Snyk", "proficient"],
      ["Docker", "proficient"],
      ["Kubernetes", "proficient"],
      ["HashiCorp Vault", "proficient"],
    ],
  },
  {
    id: "observability",
    name: "Observability",
    skills: [
      ["Grafana", "proficient"],
      ["Elastic Stack", "proficient"],
      ["Datadog", "proficient"],
    ],
  },
  {
    id: "infrastructure",
    name: "Infrastructure",
    skills: [
      ["Linux", "proficient"],
      ["VMware ESXi", "familiar"],
      ["Proxmox", "familiar"],
      ["Tailscale", "familiar"],
    ],
  },
];
const levels: Record<LevelId, { label: string; blocks: number; token: string }> = { core: { label: "Core", blocks: 3, token: "red" }, proficient: { label: "Proficient", blocks: 2, token: "orange" }, familiar: { label: "Familiar", blocks: 1, token: "white" } } as const;
const allSkills = groups.flatMap(({ skills }) => skills);

const unitStates = async (page: Page, name: string) => (await entrances(page))[name] ?? [];
const runs = async (page: Page, name: string) => (await unitStates(page, name)).filter((state) => state === "run").length;
const group = (page: Page, id: string) => page.locator(`[data-skill-group="${id}"]`);
const cardOpacity = (page: Page, id: string) =>
  group(page, id).locator("[data-skill-card]").evaluateAll((cards) => cards.map((card) => getComputedStyle(card).opacity));
const entranceOf = (page: Page, selector: string) => page.locator(selector).evaluate((e) => e.getAttribute("data-entrance"));

/** Scrolls, without animation, so that `edge` of the element sits at `ratio` of the viewport's height. */
const placeAt = (page: Page, selector: string, edge: "top" | "bottom", ratio: number) =>
  page.locator(selector).first().evaluate(
    (element, [side, at]) => {
      const box = element.getBoundingClientRect();
      scrollTo({ top: scrollY + (side === "top" ? box.top : box.bottom) - innerHeight * (at as number), behavior: "instant" });
    },
    [edge, ratio] as const,
  );

/** Each step is a move of less than half a screen; waiting 300 ms keeps one from being taken for a jump. */
const settle = (page: Page) => page.waitForTimeout(300);

/** The colour a token paints, read the way the browser resolves a custom property. */
const tokenColour = (page: Page, name: string) =>
  page.evaluate((token) => {
    const probe = document.createElement("div");
    probe.style.backgroundColor = `var(--color-${token})`;
    document.body.append(probe);
    const colour = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return colour;
  }, name);

test.describe("the skills grid", () => {
  test("shows the 21 skills in their five skill groups, each with its level as blocks and as text", async ({ page }) => {
    await storeFx(page, "off");
    await page.goto("/");
    const section = page.locator("main > section#skills");
    await expect(section.getByRole("group")).toHaveCount(groups.length);
    expect(await section.locator("[data-skill-card]").count()).toBe(21);

    for (const { id, name, skills } of groups) {
      const box = section.getByRole("group", { name });
      await expect(box.getByRole("heading", { level: 3, name })).toBeVisible();
      await expect(group(page, id)).toHaveCount(1);
      await expect(box.locator("[data-skill-card]")).toHaveCount(skills.length);
      for (const [at, [skill, level]] of skills.entries()) {
        const card = box.locator("[data-skill-card]").nth(at);
        await expect(card.locator(".skill-name")).toHaveText(skill);
        await expect(card.locator(".skill-level-text")).toHaveText(levels[level].label);
        // The blocks: three outlined, the level's count filled in the level's colour.
        const colour = await tokenColour(page, levels[level].token);
        const fills = await card.locator(".skill-level i").evaluateAll((blocks) =>
          blocks.map((block) => {
            const fill = block.querySelector("b");
            return fill ? getComputedStyle(fill).backgroundColor : null;
          }),
        );
        expect(fills, skill).toEqual(
          Array.from({ length: 3 }, (_, block) => (block < levels[level].blocks ? colour : null)),
        );
      }
    }
  });

  test("names each card by its skill and its level, and each is a button", async ({ page }) => {
    await storeFx(page, "off");
    await page.goto("/");
    for (const [skill, level] of allSkills) {
      await expect(page.getByRole("button", { name: `${skill} ${levels[level].label}` })).toHaveCount(1);
    }
  });

  test("shows the legend of the three levels above the skill groups", async ({ page }) => {
    await storeFx(page, "off");
    await page.goto("/");
    const legend = page.getByRole("list", { name: "Level key" });
    await expect(legend.getByRole("listitem")).toHaveText(["Core", "Proficient", "Familiar"]);
    const legendBox = (await legend.boundingBox())!;
    const firstGroup = (await group(page, "ui-ux-design").boundingBox())!;
    expect(legendBox.y + legendBox.height).toBeLessThan(firstGroup.y);
    // 20 px between the legend and the groups.
    expect(firstGroup.y - (legendBox.y + legendBox.height)).toBeCloseTo(20, 0);
  });

  test("draws each logo in one colour, the text's, and nothing ever animates it", async ({ page }) => {
    await recordEntrances(page);
    await page.addInitScript(() => {
      const touched: string[] = [];
      Object.assign(window, { __logoTouched: touched });
      new MutationObserver((records) => {
        for (const record of records) {
          const logo = (record.target as Element).closest?.(".skill-logo");
          if (logo) touched.push(`${record.attributeName}`);
        }
      }).observe(document, { attributes: true, subtree: true, attributeFilter: ["style", "class", "transform", "fill", "opacity"] });
    });
    await page.goto("/");
    await whenSettled(page);
    await placeAt(page, "[data-skill-legend]", "top", 0.95);
    await settle(page);
    await scrollGently(page, 0.5);
    await expect.poll(async () => (await entranceOf(page, '[data-skill-group="software-engineering"]'))).toBe("done");

    const logos = await page.locator(".skill-logo").evaluateAll((svgs) =>
      svgs.map((svg) => ({
        fill: getComputedStyle(svg).fill,
        stroke: getComputedStyle(svg).stroke,
        colour: getComputedStyle(svg.closest("button")!).color,
        paths: svg.querySelectorAll("path").length,
        shapes: svg.querySelectorAll("*").length,
        style: svg.getAttribute("style"),
        animations: svg.getAnimations({ subtree: true }).length,
        viewBox: svg.getAttribute("viewBox"),
      })),
    );
    expect(logos).toHaveLength(21);
    for (const logo of logos) {
      expect(logo.fill).toBe(logo.colour);
      expect(logo.stroke).toBe("none");
      expect(logo).toMatchObject({ paths: 1, shapes: 1, style: null, animations: 0, viewBox: "0 0 24 24" });
    }
    // Neither its own style nor a class changed while its card was dealt.
    expect(await page.evaluate(() => (window as unknown as { __logoTouched: string[] }).__logoTouched)).toEqual([]);
  });

  test("sets the skill groups in two columns from 1100 px wide and in one column below", async ({ page }) => {
    await storeFx(page, "off");
    await page.goto("/");
    const wide = page.viewportSize()!.width >= 1100;
    for (const { id } of groups) {
      const title = (await group(page, id).locator("[data-skill-title]").boundingBox())!;
      const cards = (await group(page, id).locator("[data-skill-cards]").boundingBox())!;
      if (wide) {
        expect(cards.x).toBeGreaterThan(title.x + title.width);
        expect(Math.abs(cards.y - title.y)).toBeLessThan(12);
      } else {
        expect(cards.x).toBeCloseTo(title.x, 0);
        expect(cards.y).toBeGreaterThan(title.y + title.height);
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });

  test("keeps every card at least 104 px wide, in at least two columns, on the phone", async ({ page }, testInfo) => {
    await storeFx(page, "off");
    await page.goto("/");
    const widths = await page.locator("[data-skill-card]").evaluateAll((cards) => cards.map((card) => card.getBoundingClientRect().width));
    const phone = testInfo.project.name === "phone";
    for (const width of widths) expect(width).toBeGreaterThanOrEqual(phone ? 104 : 126);
    const columns = await group(page, "software-engineering").locator("[data-skill-card]").evaluateAll(
      (cards) => new Set(cards.map((card) => Math.round(card.getBoundingClientRect().left))).size,
    );
    expect(columns).toBeGreaterThanOrEqual(phone ? 3 : 4);
  });

  test("uses the DESIGN.md type and colours on a card", async ({ page }) => {
    await storeFx(page, "off");
    await page.goto("/");
    const card = page.locator("[data-skill-card]").first();
    const style = await card.evaluate((e) => {
      const name = getComputedStyle(e.querySelector(".skill-name")!);
      const text = getComputedStyle(e.querySelector(".skill-level-text")!);
      const box = getComputedStyle(e);
      return {
        nameFamily: name.fontFamily,
        nameWeight: name.fontWeight,
        textFamily: text.fontFamily,
        textTransform: text.textTransform,
        border: box.borderTopWidth,
        borderStyle: box.borderTopStyle,
        radius: box.borderTopLeftRadius,
        background: box.backgroundColor,
      };
    });
    expect(style.nameFamily).toMatch(/jetbrains/i);
    expect(style.nameWeight).toBe("500");
    expect(style.textFamily).toMatch(/departure/i);
    expect(style.textTransform).toBe("uppercase");
    expect(style).toMatchObject({ border: "2px", borderStyle: "solid", radius: "0px" });
    expect(style.background).toBe(await tokenColour(page, "panel"));
  });
});

test.describe("the Stagger Reveal of the skills grid", () => {
  test("deals each skill group on its own, when its top reaches 88% of the viewport", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await whenSettled(page);

    // Below the line: every skill group and the legend wait under their start state.
    await placeAt(page, "[data-skill-legend]", "top", 0.95);
    await settle(page);
    for (const { id } of groups) {
      expect(await entranceOf(page, `[data-skill-group="${id}"]`), id).toBeNull();
      expect(new Set(await cardOpacity(page, id)), id).toEqual(new Set(["0"]));
    }
    expect(await entranceOf(page, "[data-skill-legend]")).toBeNull();

    // Scrolling down by hand: each group plays once its own top is past 88%, and not before.
    const where = (id: string) =>
      group(page, id).evaluate((e) => {
        const { top, bottom } = e.getBoundingClientRect();
        return { past: top <= innerHeight * 0.88, inView: bottom > 0 && top < innerHeight };
      });
    for (let step = 0; step < 40; step++) {
      await scrollGently(page, 0.3);
      await settle(page);
      for (const { id } of groups) {
        const { past, inView } = await where(id);
        if (!past) expect(await entranceOf(page, `[data-skill-group="${id}"]`), id).toBeNull();
        else if (inView) await expect.poll(() => entranceOf(page, `[data-skill-group="${id}"]`), id).toBe("done");
      }
      if ((await runs(page, "skills-infrastructure")) > 0 && !(await where("infrastructure")).inView) break;
    }
    for (const { id } of groups) expect(await runs(page, `skills-${id}`), id).toBe(1);
    expect(await runs(page, "skills-legend")).toBe(1);
  });

  test("lands the cards on their slots and lights the level blocks, all with transform and opacity only", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await whenSettled(page);
    await placeAt(page, '[data-skill-group="software-engineering"]', "top", 0.95);
    await settle(page);
    const before = await group(page, "software-engineering").evaluate((e) => ({ top: (e as HTMLElement).offsetTop, height: (e as HTMLElement).offsetHeight }));
    await scrollGently(page, 0.15);
    await expect.poll(() => entranceOf(page, '[data-skill-group="software-engineering"]')).toBe("run");

    // While it plays the cards hold their slots: the group's box never moves or grows.
    const during = await group(page, "software-engineering").evaluate((e) => ({ top: (e as HTMLElement).offsetTop, height: (e as HTMLElement).offsetHeight }));
    expect(during).toEqual(before);
    await expect.poll(() => entranceOf(page, '[data-skill-group="software-engineering"]')).toBe("done");

    // The final state is the plain page: no leftover transform, opacity, or will-change.
    const left = await group(page, "software-engineering").evaluate((e) => ({
      groupStyle: e.getAttribute("style"),
      parts: [...e.querySelectorAll("[data-skill-rule], [data-skill-title], [data-skill-count], [data-skill-card], [data-skill-fill]")].map(
        (part) => [part.getAttribute("style"), getComputedStyle(part).opacity, getComputedStyle(part).transform] as const,
      ),
    }));
    expect(left.groupStyle ?? "").toBe("");
    for (const [style, opacity, transform] of left.parts) {
      // GSAP leaves an empty style attribute behind when it clears the last property.
      expect(style ?? "").toBe("");
      expect(opacity).toBe("1");
      expect(transform).toBe("none");
    }
  });

  test("takes about two seconds to deal the seven cards of the largest group", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await whenSettled(page);
    await placeAt(page, '[data-skill-group="software-engineering"]', "top", 0.95);
    await settle(page);
    const took = await page.evaluate(() => {
      const host = document.querySelector('[data-skill-group="software-engineering"]')!;
      return new Promise<number>((resolve) => {
        let begin = 0;
        new MutationObserver(() => {
          const state = host.getAttribute("data-entrance");
          if (state === "run") begin = performance.now();
          if (state === "done") resolve(performance.now() - begin);
        }).observe(host, { attributes: true, attributeFilter: ["data-entrance"] });
        [0, 1, 2].forEach((step) => setTimeout(() => scrollBy({ top: innerHeight * 0.04, behavior: "instant" }), step * 50));
      });
    });
    // 0.3 s of lead, cards 0.06 s apart landing in 0.75 s, then the last blocks: about 1.8 s of tweens.
    expect(took).toBeGreaterThan(1400);
    expect(took).toBeLessThan(4500);
  });

  test("plays again each time the grid comes back into view, and waits under its start state in between", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await whenSettled(page);
    const name = "skills-observability";
    const selector = '[data-skill-group="observability"]';

    await placeAt(page, selector, "top", 0.95);
    await settle(page);
    await scrollGently(page, 0.12);
    await expect.poll(() => runs(page, name)).toBe(1);
    await expect.poll(async () => (await unitStates(page, name)).at(-1)).toBe("done");

    // Wholly out of view above: back at its start state, the cards hidden, the blocks unlit.
    await placeAt(page, selector, "bottom", -0.1);
    await expect.poll(async () => (await unitStates(page, name)).at(-1)).toBe("wait");
    expect(new Set(await cardOpacity(page, "observability"))).toEqual(new Set(["0"]));
    await settle(page);

    // Up: it plays when it comes back, and a third time on the way down again.
    await scrollGently(page, -0.3);
    await settle(page);
    await scrollGently(page, -0.3);
    await expect.poll(() => runs(page, name)).toBe(2);
    await expect.poll(async () => (await unitStates(page, name)).at(-1)).toBe("done");
    await placeAt(page, selector, "top", 1.1);
    await expect.poll(async () => (await unitStates(page, name)).at(-1)).toBe("wait");
    await settle(page);
    await scrollGently(page, 0.3);
    await expect.poll(() => runs(page, name)).toBe(3);
  });

  test("returns a group to its start state only once it is wholly out of view", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await whenSettled(page);
    const selector = '[data-skill-group="observability"]';
    await placeAt(page, selector, "top", 0.95);
    await settle(page);
    await scrollGently(page, 0.15);
    await expect.poll(() => entranceOf(page, selector)).toBe("done");

    // A sliver of the group still in view at the top: it holds its final state.
    await placeAt(page, selector, "bottom", 0.04);
    await page.waitForTimeout(500);
    expect(await entranceOf(page, selector)).toBe("done");
    expect(new Set(await cardOpacity(page, "observability"))).toEqual(new Set(["1"]));
    // The last of it leaves: back at its start state.
    await scrollGently(page, 0.08);
    await expect.poll(() => entranceOf(page, selector)).toBeNull();
  });

  test("shows the final state of a grid reached in one jump, with nothing played", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await whenSettled(page);
    await placeAt(page, "[data-skill-legend]", "top", 0.1);
    await page.waitForTimeout(600);
    // Whatever is past the line is whole; what is not waits for it.
    const states = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("[data-skill-group], [data-skill-legend]")].map((e) => {
        const { top, bottom } = e.getBoundingClientRect();
        return { past: bottom > 0 && top <= innerHeight * 0.88, entrance: e.getAttribute("data-entrance") };
      }),
    );
    for (const { past, entrance } of states) expect(entrance).toBe(past ? "done" : null);
    for (const name of ["skills-legend", ...groups.map(({ id }) => `skills-${id}`)]) {
      expect(await runs(page, name), name).toBe(0);
    }
  });

  test("shows a group whole when focus enters it, even before it has played", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await whenSettled(page);
    for (const { id } of groups) expect(await entranceOf(page, `[data-skill-group="${id}"]`)).toBeNull();

    // A card that waits at its start state still takes focus, and focus shows its group at once.
    await page.getByRole("button", { name: "Grafana Proficient" }).focus();
    await expect(group(page, "observability")).toHaveAttribute("data-entrance", "done");
    expect(new Set(await cardOpacity(page, "observability"))).toEqual(new Set(["1"]));
    expect(await runs(page, "skills-observability")).toBe(0);
  });

  test("reaches the 21 cards in order with the Tab key", async ({ page }) => {
    await page.goto("/");
    await whenSettled(page);
    await page.getByRole("button", { name: "Figma Core" }).focus();
    const seen: string[] = [];
    for (let step = 0; step < allSkills.length; step++) {
      seen.push(await page.evaluate(() => (document.activeElement as HTMLElement).dataset.skill ?? ""));
      await page.keyboard.press("Tab");
    }
    expect(seen).toEqual([
      "figma", "git", "github", "claude", "bash", "typescript", "nextjs", "go", "jenkins", "sonarqube", "snyk",
      "docker", "kubernetes", "hashicorp-vault", "grafana", "elastic-stack", "datadog", "linux", "vmware-esxi",
      "proxmox", "tailscale",
    ]);
  });

  test("shows every final state when the scroll plugin fails to load", async ({ page }) => {
    await recordEntrances(page);
    await page.route("**/_next/static/**/*.js", async (route) => {
      const response = await route.fetch();
      const body = await response.text();
      if (body.includes("scrollerProxy")) await route.abort();
      else await route.fulfill({ response, body });
    });
    await page.goto("/");
    await whenSettled(page);
    await page.evaluate(() => scrollBy({ top: 40, behavior: "instant" }));
    for (const { id } of groups) {
      await expect(group(page, id)).toHaveAttribute("data-entrance", "done");
      expect(new Set(await cardOpacity(page, id)), id).toEqual(new Set(["1"]));
    }
  });
});

test.describe("the skills grid with motion off", () => {
  const expectWhole = async (page: Page) => {
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    const parts = await page.evaluate(() =>
      [...document.querySelectorAll("[data-skill-legend] > li, [data-skill-rule], [data-skill-title], [data-skill-count], [data-skill-card], [data-skill-fill]")].map(
        (part) => [getComputedStyle(part).opacity, getComputedStyle(part).transform] as const,
      ),
    );
    expect(parts.length).toBeGreaterThan(60);
    for (const [opacity, transform] of parts) {
      expect(opacity).toBe("1");
      expect(transform).toBe("none");
    }
  };
  const expectNothingPlayed = async (page: Page) => {
    const seen = await entrances(page);
    const names = ["skills-legend", ...groups.map(({ id }) => `skills-${id}`)];
    for (const name of names) expect(seen[name], name).toEqual(["done"]);
  };

  test("shows it whole at once with FX off, and scrolling plays nothing", async ({ page }) => {
    await recordEntrances(page);
    await storeFx(page, "off");
    await page.goto("/");
    await whenSettled(page);
    await expectWhole(page);
    await scrollByViewport(page, 1.2);
    await page.waitForTimeout(500);
    await expectWhole(page);
    await expectNothingPlayed(page);
  });

  test.describe("under reduced motion", () => {
    test.use({ reducedMotion: "reduce" });

    test("shows it whole at once", async ({ page }) => {
      await recordEntrances(page);
      await page.goto("/");
      await whenSettled(page);
      await expectWhole(page);
      await expectNothingPlayed(page);
    });
  });
});

test.describe("without script", () => {
  test.use({ javaScriptEnabled: false });

  test("shows every skill's name and level", async ({ page }) => {
    await page.goto("/");
    for (const [skill, level] of allSkills) {
      const card = page.getByRole("button", { name: `${skill} ${levels[level].label}` });
      await expect(card).toBeVisible();
      expect(await card.evaluate((e) => getComputedStyle(e).opacity)).toBe("1");
      await expect(card.locator(".skill-level-text")).toBeVisible();
    }
    // The blocks are lit too: nothing waits under a start state without script.
    const lit = await page.locator("[data-skill-fill]").evaluateAll((fills) => fills.map((fill) => getComputedStyle(fill).opacity));
    expect(new Set(lit)).toEqual(new Set(["1"]));
    expect(lit).toHaveLength(4 * 3 + 11 * 2 + 6 * 1 + 6);
  });
});
