// The few lines the cat writes itself (DESIGN.md, Effects, Virtual Pet). The page is in English.

/** The slow blink's heart has no glyph in the bubble's face: the bubble draws it as a pixel icon. */
export const HEART = "{heart}";

export const S = {
  cat: {
    aria: "Piloo's cat, a voxel Scottish Fold munchkin. Press it and it does something different each time.",
    sleep: "Piloo's cat, a voxel Scottish Fold munchkin, asleep. Press it to wake it.",
    play: "Piloo's cat, a voxel Scottish Fold munchkin, playing with a ball.",
  },
  /** The behaviours with one line each. */
  bubble: { meow: "Meow", play: "Mrrp!", look: "Mrrp?", startle: "!", sleep: "Zzz…", purr: "Prrr" },
  /** The behaviours with two lines each, one picked at random, never the same one twice in a row. */
  says: {
    sit: ["…", "*stares*"],
    slow: [HEART, "*blink*"],
    groom: ["Mlem", "*lick lick*"],
    yawn: ["Hwaaa…", "*yawn*"],
    stretch: ["Nnngh~", "*streeetch*"],
    loaf: ["Comfy.", "*loafing*"],
    walk: ["*trot trot*", "Patrol."],
    wake: ["Hm…?", "*rubs eyes*"],
  },
} as const;
