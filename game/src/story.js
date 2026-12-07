// The story of Gull Rock: every line of dialogue, every hotspot's description and
// the puzzle script. No drawing and no browser in here — world.js turns these
// words into state, render.js turns the state into pictures.

export const INTRO = {
  speaker: 'Mira',
  text: 'Dusk already. The supply ship comes at dawn — if the lamp stays dark, it will pass Gull Rock by. Light the lighthouse before night falls.',
};

export const OBJECTIVE_START =
  'Light the lighthouse lamp before night falls.';
export const OBJECTIVE_WIN =
  'The lamp is lit. Gull Rock shines again.';

/** Inventory item definitions, in the order they appear in the strip. */
export const ITEMS = {
  key: {
    id: 'key',
    name: 'Brass Key',
    blurb: 'A heavy brass key, green at the edges. It smells of the sea.',
  },
  oil: {
    id: 'oil',
    name: 'Oil Can',
    blurb: 'A dented oil can, still half full of lamp oil.',
  },
  fish: {
    id: 'fish',
    name: 'Smoked Fish',
    blurb: 'A smoked fish from the bucket. Barnaby would trade anything for this.',
  },
  matches: {
    id: 'matches',
    name: 'Matchbox',
    blurb: 'A dry matchbox. The matches inside rattle like tiny promises.',
  },
};

/** Dialogue lines. The cat remembers what you did: each talk picks the first
 *  line whose `when` flag set is true. */
export const CAT_LINES = [
  {
    when: { lampLit: true },
    text: 'Barnaby curls around your ankles, purring like a small engine. The light is lit — he knew it would be.',
  },
  {
    when: { fedCat: true },
    text: '"Mrrp." Barnaby licks his whiskers. Somewhere behind the barrel, he says with his tail, is where the keeper hid the matches.',
  },
  {
    when: { metCat: true },
    text: '"Mrrp?" The cat flicks an ear toward the shed. The oil is in there, he seems to say — and the shed key is under the doormat.',
  },
  {
    when: {},
    text: '"Mrrp." A grey cat watches you from the cottage step. He looks like he knows where everything on Gull Rock is kept.',
  },
];

export const MIRA_LINES = {
  noKeyYet:
    'The shed is locked tight. The keeper always kept the key somewhere close… under the doormat, maybe?',
  shedOpen:
    'The shed sighs open. Inside, on the shelf: an oil can, and the smell of lamp oil.',
  doorStuck:
    'The lighthouse door is swollen shut with salt and rust. It will not budge — unless something slick loosens it.',
  doorOiled:
    'The hinges drink the oil and give a long, low groan. The lighthouse door swings open.',
  lampEmpty:
    'The great lamp is dry as bone. It needs oil before any flame will take.',
  lampFilled:
    'Oil glugs into the lamp’s belly. Now it only needs a flame.',
  lampLit:
    'The match catches — and the lamp wakes. Light pours out over the sea like sunrise arriving early.',
  noMatches:
    'The lamp is full of oil, but I have nothing to light it with. Where would the keeper hide matches?',
  win: 'The beam turns, slow and sure, across the dark water. Dawn will find the ship safe. Gull Rock shines again.',
};

/** Hotspot definitions per scene. x/y/w/h are in field coordinates; `verb` is the
 *  default action; `look` is the examine line. */
export const HOTSPOTS = {
  // Order matters: hotspotAt checks from the end of the list, so the most
  // specific (smallest, front-most) hotspot of an overlapping pair goes last.
  yard: [
    {
      id: 'sea',
      name: 'The Sea',
      x: 60, y: 120, w: 1160, h: 150,
      verb: 'Look',
      look: 'The sea turns copper in the last light. Somewhere out there, the supply ship is making for Gull Rock.',
      background: true,
    },
    {
      id: 'cottage',
      name: 'Cottage',
      x: 120, y: 330, w: 260, h: 230,
      verb: 'Look',
      look: 'The keeper’s cottage, stone walls and a crooked chimney. Smoke curls up, and the windows glow warm.',
    },
    {
      id: 'boat',
      name: 'Rowboat',
      x: 830, y: 600, w: 150, h: 60,
      verb: 'Look',
      look: 'The rowboat, pulled up above the tide line. It will not be needed tonight — the ship comes to us.',
    },
    {
      id: 'lighthouse',
      name: 'Lighthouse Door',
      x: 1020, y: 300, w: 130, h: 260,
      verb: 'Open',
      look: 'The lighthouse door, swollen shut with salt and rust. Above it, the dark lamp room waits.',
    },
    {
      id: 'shed',
      name: 'Shed',
      x: 470, y: 420, w: 120, h: 140,
      verb: 'Open',
      look: 'A lean-to shed, padlocked. A painted sign reads: LAMP OIL — KEEP DRY.',
    },
    {
      id: 'bucket',
      name: 'Fish Bucket',
      x: 400, y: 520, w: 70, h: 42,
      verb: 'Take',
      look: 'A wooden bucket of smoked fish, left out for the cat. One fish is missing — the cat’s doing, no doubt.',
    },
    {
      id: 'doormat',
      name: 'Doormat',
      x: 268, y: 520, w: 110, h: 40,
      verb: 'Take',
      look: 'A worn coir mat. Something brass glints beneath one corner.',
    },
    {
      id: 'oilcan',
      name: 'Oil Can',
      x: 500, y: 470, w: 60, h: 60,
      verb: 'Take',
      look: 'An oil can on the shed shelf, half full and waiting.',
      needs: { shedOpen: true },
    },
    {
      id: 'cat',
      name: 'Barnaby the Cat',
      x: 340, y: 500, w: 70, h: 62,
      verb: 'Talk',
      look: 'Barnaby, the lighthouse cat. Grey as sea-fog, and twice as knowing.',
    },
  ],
  lamp: [
    {
      id: 'lamp',
      name: 'The Great Lamp',
      x: 520, y: 180, w: 240, h: 300,
      verb: 'Use',
      look: 'The great Fresnel lens, a honeycomb of glass. Its belly is a brass oil lamp, waiting.',
    },
    {
      id: 'window',
      name: 'Lamp Room Window',
      x: 120, y: 180, w: 180, h: 200,
      verb: 'Look',
      look: 'Through the glass: the whole dark sea, and the first stars coming out like pinpricks.',
    },
    {
      id: 'ladder',
      name: 'Ladder Down',
      x: 1000, y: 380, w: 120, h: 180,
      verb: 'Go',
      look: 'The ladder winds back down to the yard. The night air smells of salt.',
    },
    {
      id: 'logbook',
      name: 'Keeper’s Logbook',
      x: 880, y: 470, w: 110, h: 60,
      verb: 'Look',
      look: 'The logbook lies open: “Oct 12 — lamp dark three nights. The ship passed us by. Never again.”',
    },
  ],
};
