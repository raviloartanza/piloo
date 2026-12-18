// The few strings the scripts write themselves. The page is English only; everything else is plain text in index.html.
export const S = {
  cat: {
    aria: 'Piloo\'s cat, a voxel Scottish Fold munchkin. Press it and it does something different each time.',
    sleep: 'Piloo\'s cat, a voxel Scottish Fold munchkin, asleep. Press it to wake it.',
    play: 'Piloo\'s cat, a voxel Scottish Fold munchkin, playing with a ball.',
  },
  bub: { meow: 'Meow', play: 'Mrrp!', look: 'Mrrp?', startle: '!', sleep: 'Zzz…', purr: 'Prrr' },
  // round 12: the behaviours that had no bubble. Each has two lines, one picked at random, never the same one twice in a row (catbrain.js, `line`). No line repeats or nearly repeats
  // another, or one of the bubbles above. HEART stands for a small pixel heart (the bubble font has no heart glyph): catbrain.js draws it from the icon sprite (#i-heart).
  heart: '{heart}',
  says: {
    sit: ['…', '*stares*'],
    slow: ['{heart}', '*blink*'],
    groom: ['Mlem', '*lick lick*'],
    yawn: ['Hwaaa…', '*yawn*'],
    stretch: ['Nnngh~', '*streeetch*'],
    loaf: ['Comfy.', '*loafing*'],
    walk: ['*trot trot*', 'Patrol.'],
    wake: ['Hm…?', '*rubs eyes*'],
  },
  car: { slide: 'of', slot: 'Slot', empty: 'empty' },
};
