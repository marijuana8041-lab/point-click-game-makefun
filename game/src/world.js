// The game's rules and state, with no drawing and no browser in it: the scenes,
// the walking keeper, the inventory, the puzzle chain and the dialogue. step()
// advances one fixed step; act() answers a click the moment Mira arrives.
import { FIELD, MIRA, STEP } from './config.js';
import {
  CAT_LINES,
  HOTSPOTS,
  INTRO,
  ITEMS,
  MIRA_LINES,
  OBJECTIVE_START,
  OBJECTIVE_WIN,
} from './story.js';

export const EVENT_PICKUP = 1;
export const EVENT_TALK = 2;
export const EVENT_WIN = 4;
export const EVENT_UNLOCK = 8;
export const EVENT_FAIL = 16;

export function createWorld(random) {
  const state = {
    scene: 'yard',
    mira: {
      x: MIRA.startX,
      y: MIRA.startY,
      targetX: MIRA.startX,
      walking: false,
      face: -1,
      bob: 0,
    },
    inventory: [],
    selected: null,
    flags: {
      metCat: false,
      fedCat: false,
      hasKey: false,
      shedOpen: false,
      hasOil: false,
      doorOiled: false,
      lampFilled: false,
      lampLit: false,
      won: false,
    },
    dialogue: { speaker: INTRO.speaker, text: INTRO.text },
    objective: OBJECTIVE_START,
    elapsed: 0,
    pending: null, // { hotspotId } — the act to run when Mira arrives
    hover: null,
    log: [],
  };

  function say(speaker, text) {
    state.dialogue = { speaker, text };
    state.log.push(`${speaker}: ${text}`);
  }

  function has(item) {
    return state.inventory.includes(item);
  }

  function give(item) {
    if (!has(item)) state.inventory.push(item);
  }

  function take(item) {
    state.inventory = state.inventory.filter((i) => i !== item);
  }

  function hotspotAt(scene, x, y) {
    const list = HOTSPOTS[scene];
    for (let i = list.length - 1; i >= 0; i -= 1) {
      const h = list[i];
      if (h.needs && !state.flags[h.needs && Object.keys(h.needs)[0]]) continue;
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
    return null;
  }

  /** Walk Mira toward x; returns true while she still has to walk. */
  function walkTo(x) {
    const m = state.mira;
    m.targetX = Math.max(60, Math.min(FIELD.width - 60, x));
    m.walking = true;
    return true;
  }

  function arrive() {
    const m = state.mira;
    m.walking = false;
    if (!state.pending) return 0;
    const pending = state.pending;
    state.pending = null;
    return doAct(pending.hotspotId, pending.itemId);
  }

  /** The click itself: start walking, and queue the act for arrival. */
  function clickHotspot(hotspot, itemId) {
    const centre = hotspot.x + hotspot.w / 2;
    state.pending = { hotspotId: hotspot.id, itemId: itemId ?? null };
    // Background hotspots (the sea) are looked at from where she stands.
    if (hotspot.background) return doAct(hotspot.id, itemId ?? null);
    walkTo(centre);
    return 0;
  }

  /** Run the act now (Mira has arrived, or it needs no walking). */
  function doAct(hotspotId, itemId) {
    const f = state.flags;
    // --- using an inventory item on a hotspot ---
    if (itemId) {
      if (itemId === 'key' && hotspotId === 'shed' && !f.shedOpen) {
        f.shedOpen = true;
        say('Mira', MIRA_LINES.shedOpen);
        return EVENT_UNLOCK;
      }
      if (itemId === 'fish' && hotspotId === 'cat' && !f.fedCat) {
        f.fedCat = true;
        take('fish');
        give('matches');
        say('Barnaby', 'The cat wolfs the fish in two bites — then, with great ceremony, bats a matchbox out from behind the barrel.');
        return EVENT_PICKUP | EVENT_TALK;
      }
      if (itemId === 'oil' && hotspotId === 'lighthouse' && !f.doorOiled) {
        f.doorOiled = true;
        say('Mira', MIRA_LINES.doorOiled);
        return EVENT_UNLOCK;
      }
      if (itemId === 'oil' && hotspotId === 'lamp' && !f.lampFilled) {
        f.lampFilled = true;
        say('Mira', MIRA_LINES.lampFilled);
        return EVENT_UNLOCK;
      }
      if (itemId === 'matches' && hotspotId === 'lamp' && f.lampFilled && !f.lampLit) {
        f.lampLit = true;
        f.won = true;
        state.objective = OBJECTIVE_WIN;
        say('Mira', MIRA_LINES.lampLit);
        return EVENT_WIN;
      }
      if (itemId === 'matches' && hotspotId === 'lamp' && !f.lampFilled) {
        say('Mira', MIRA_LINES.lampEmpty);
        return EVENT_FAIL;
      }
      say('Mira', `That does not work on the ${hotspotId}.`);
      return EVENT_FAIL;
    }

    // --- default verb on a hotspot ---
    switch (hotspotId) {
      case 'doormat': {
        if (!f.hasKey) {
          f.hasKey = true;
          give('key');
          say('Mira', 'Under the mat — the brass key! The keeper hid it where only a keeper would look.');
          return EVENT_PICKUP;
        }
        say('Mira', 'Just a mat now. The key is already in my pocket.');
        return 0;
      }
      case 'shed': {
        if (!f.shedOpen) {
          if (f.hasKey) {
            f.shedOpen = true;
            say('Mira', MIRA_LINES.shedOpen);
            return EVENT_UNLOCK;
          }
          say('Mira', MIRA_LINES.noKeyYet);
          return EVENT_FAIL;
        }
        say('Mira', 'The shed stands open, oil can on the shelf.');
        return 0;
      }
      case 'oilcan': {
        if (f.shedOpen && !f.hasOil) {
          f.hasOil = true;
          give('oil');
          say('Mira', 'The oil can is mine. Half full — enough for the lamp, and maybe a rusty hinge or two.');
          return EVENT_PICKUP;
        }
        return 0;
      }
      case 'bucket': {
        if (!has('fish')) {
          give('fish');
          say('Mira', 'A smoked fish for the road. Barnaby’s nose twitches from across the yard.');
          return EVENT_PICKUP;
        }
        say('Mira', 'The bucket is empty now, save for the smell of smoke and salt.');
        return 0;
      }
      case 'cat': {
        const line = CAT_LINES.find((l) =>
          Object.entries(l.when).every(([k, v]) => f[k] === v),
        ) ?? CAT_LINES[CAT_LINES.length - 1];
        f.metCat = true;
        say('Barnaby', line.text);
        return EVENT_TALK;
      }
      case 'lighthouse': {
        if (!f.doorOiled) {
          say('Mira', MIRA_LINES.doorStuck);
          return EVENT_FAIL;
        }
        state.scene = 'lamp';
        state.mira.x = 640;
        state.mira.targetX = 640;
        say('Mira', 'Up the winding stair, into the lamp room. The great lens waits above the sea.');
        return EVENT_UNLOCK;
      }
      case 'lamp': {
        if (!f.lampFilled) {
          say('Mira', MIRA_LINES.lampEmpty);
          return EVENT_FAIL;
        }
        if (!f.lampLit) {
          say('Mira', MIRA_LINES.noMatches);
          return EVENT_FAIL;
        }
        say('Mira', MIRA_LINES.win);
        return 0;
      }
      case 'ladder': {
        state.scene = 'yard';
        state.mira.x = 1085;
        state.mira.targetX = 1085;
        say('Mira', 'Back down to the yard, the lighthouse door creaking behind me.');
        return 0;
      }
      case 'logbook':
      case 'window':
      case 'cottage':
      case 'boat':
      case 'sea': {
        const h = HOTSPOTS[state.scene].find((x) => x.id === hotspotId);
        say('Mira', h ? h.look : 'Nothing more to see here.');
        return 0;
      }
      default: {
        say('Mira', 'Nothing happens.');
        return 0;
      }
    }
  }

  function step(dt) {
    state.elapsed += dt;
    const m = state.mira;
    if (m.walking) {
      const dx = m.targetX - m.x;
      const stepX = MIRA.walkSpeed * dt;
      if (Math.abs(dx) <= stepX) {
        m.x = m.targetX;
        return arrive();
      }
      m.face = dx > 0 ? 1 : -1;
      m.x += Math.sign(dx) * stepX;
      m.bob += dt * 10;
    }
    return 0;
  }

  function reset() {
    const fresh = createWorld(random);
    Object.assign(state, fresh);
  }

  return {
    state,
    say,
    has,
    give,
    take,
    hotspotAt,
    clickHotspot,
    doAct,
    step,
    reset,
    items: ITEMS,
  };
}

/** The verb the cursor shows for a hotspot, given the selected item. */
export function verbFor(hotspot, selectedItem) {
  if (selectedItem) return `Use ${ITEMS[selectedItem].name} on`;
  return hotspot.verb;
}
