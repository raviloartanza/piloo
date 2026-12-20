import { HERO_PRINT_AT, HERO_PRINT_DURATION, printDivider, seedOf, setupDivider } from "@/effects/ascii-divider";
import { buildButton, handOverButton, popIn, takeBackButton } from "@/effects/entrance-choreography";
import { riseLetters, riseLines, splitLetters } from "@/effects/masked-rise";
import { createUnit, gsap, onView, registerSetup, type SplitText } from "@/effects/motion-engine";
import { setupTypewriter } from "@/effects/typewriter";
import { cancelHop, catWhole, HOP_AT, playHop, settlePet } from "@/effects/virtual-pet";

// The hero as one unit (`DESIGN.md`, Effects, Entrance Choreography): one timeline of about 1.1 s in
// which the name's letters rise (Masked Rise) and its Red shadow slides out, the tagline is dealt
// by lines, the bubble pops in and starts typing its greetings (Typewriter), each button builds, and the
// divider at the hero's foot prints. It plays as the page opens and again each time the hero comes
// back into view. The cat's hop-in (Virtual Pet) is started from it at `HOP_AT`, once per visit, and
// is the hero's to make whole again: the motion context's revert puts the cat's plain entrance
// values back to the hop's start. A hop that is playing when the hero ends is left to finish.

/** Seconds into the timeline, as in `DESIGN.md`. */
const LETTERS_AT = 0.04;
const TAGLINE_AT = 0.22;
const BUBBLE_AT = 0.64;
const TYPING_AT = 1.0;
const BUTTONS_AT = 0.44;
const BUTTONS_APART = 0.1;
const BUTTONS_SCALE = 0.82;
/** Seconds the entrance waits for its faces, and never longer: a late swap would move the name after it has risen. */
const FACE_WAIT = 1.5;
/** What a timeline leaves on its targets, put back to the stylesheet's values by the final-state and reset functions. */
const PROPS = "transform,translate,opacity,visibility,willChange,--a,--g,--f,--s,--sh";

/** The faces the hero is set in: the name, the tagline and the bubble, and the buttons. */
function whenFacesReady() {
  const style = getComputedStyle(document.documentElement);
  const pixel = style.getPropertyValue("--font-pixelify").trim();
  const mono = style.getPropertyValue("--font-jetbrains").trim();
  const loads = Promise.all(
    [`700 100px ${pixel}`, `500 20px ${mono}`, `700 13px ${mono}`].map((face) => document.fonts.load(face).catch(() => {})),
  );
  return Promise.race([loads, new Promise((resolve) => setTimeout(resolve, FACE_WAIT * 1000))]);
}

/** Sets the hero up on its server-rendered markup. Returns the cleanup. */
export function setupHero(host: HTMLElement, greetings: readonly string[]) {
  const name = host.querySelector<HTMLElement>("[data-name]")!;
  const tagline = host.querySelector<HTMLElement>("[data-tagline]")!;
  const pop = host.querySelector<HTMLElement>("[data-bubble] .bubble-pop")!;
  const buttons = [...host.querySelectorAll<HTMLElement>(".btn")];
  const labels = buttons.map((button) => button.querySelector<HTMLElement>(".btn-in")!);
  const canvas = host.querySelector<HTMLCanvasElement>(".ascii-divider canvas")!;

  return registerSetup(({ anim, ctx }) => {
    const typewriter = setupTypewriter(host, greetings);
    const divider = setupDivider(canvas, { animate: anim, seed: seedOf(0) });
    let running: gsap.core.Timeline | undefined;
    let split: SplitText | undefined;
    let ended = false;
    let loading = false;

    /**
     * Puts every part of the entrance back to the stylesheet's values and stops what is still running.
     * A button goes to its own border, fill, and shadow when the unit is done, and back to the start of its build otherwise.
     */
    const clear = (done: boolean) => {
      running?.kill();
      running = undefined;
      split?.revert();
      split = undefined;
      const parts = [name, tagline, pop, ...buttons, ...labels, ...name.querySelectorAll("[data-letter]")];
      gsap.killTweensOf(parts);
      gsap.set(parts, { clearProps: PROPS });
      buttons.forEach(done ? handOverButton : takeBackButton);
      gsap.killTweensOf(divider);
      divider.reveal = 1;
      divider.paint();
      settlePet();
    };
    const unit = createUnit("hero", host, clear);

    // The bubble types once the hero shows its final state, and waits again once the hero is back at its start state.
    const watching = new MutationObserver(() => {
      const state = host.dataset.entrance;
      if (state === "done") typewriter.begin();
      else if (state === undefined) typewriter.prepare();
    });
    watching.observe(host, { attributes: true, attributeFilter: ["data-entrance"] });

    const stop = () => {
      ended = true;
      watching.disconnect();
      typewriter.destroy();
      divider.stop();
    };

    if (!anim) {
      typewriter.rest();
      catWhole();
      unit.final();
      return () => {
        stop();
        unit.dispose();
      };
    }

    const play = () => {
      if (loading) return;
      loading = true;
      void whenFacesReady().then(() => {
        loading = false;
        if (ended || unit.state !== "wait") return;
        ctx.add(() => {
          const letters = splitLetters(name);
          typewriter.prepare();
          typewriter.layout();
          const timeline = gsap.timeline({ onComplete: unit.final });
          riseLetters(timeline, letters, name, LETTERS_AT);
          split = riseLines(timeline, tagline, TAGLINE_AT);
          popIn(timeline, pop, BUBBLE_AT);
          timeline.call(typewriter.begin, [], TYPING_AT);
          timeline.call(() => playHop(ctx), [], HOP_AT);
          buttons.forEach((button, i) => buildButton(timeline, button, labels[i], BUTTONS_AT + i * BUTTONS_APART, BUTTONS_SCALE));
          printDivider(timeline, divider, HERO_PRINT_AT, HERO_PRINT_DURATION);
          running = timeline;
          // The buttons and their labels get no `will-change`: a layer of their own would draw the label's letters
          // differently from the page's, and the label would change the instant the build hands over.
          gsap.set([pop, tagline], { willChange: "transform, opacity" });
          unit.begin();
        });
      });
    };

    const stopView = onView(ctx, [{ unit, play }]);
    return () => {
      stopView();
      stop();
      cancelHop(ctx);
      unit.dispose();
    };
  });
}
