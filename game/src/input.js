// The mouse and the keyboard: hover tells the cursor what will answer, a click
// walks Mira there and acts on arrival, right-click clears the selected item.
import { FIELD } from './config.js';
import { HOTSPOTS, ITEMS } from './story.js';
import { verbFor } from './world.js';

/** Convert a pointer event on the canvas to field coordinates. */
export function toField(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = FIELD.width / rect.width;
  const scaleY = FIELD.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

function inventorySlotAt(state, x, y) {
  if (y < 646 || y > 694) return null;
  const items = state.inventory;
  for (let i = 0; i < items.length; i += 1) {
    const sx = 130 + i * 150;
    if (x >= sx && x <= sx + 140) return items[i];
  }
  return null;
}

export function attachInput(canvas, world, sounds) {
  const mouse = { x: FIELD.width / 2, y: FIELD.height / 2, label: '' };

  function hoverAt(x, y) {
    const state = world.state;
    const slot = inventorySlotAt(state, x, y);
    if (slot) {
      state.hover = null;
      mouse.label = state.selected === slot ? 'Examine' : `Select ${ITEMS[slot].name}`;
      return;
    }
    const h = world.hotspotAt(state.scene, x, y);
    state.hover = h;
    if (h) {
      mouse.label = state.selected
        ? `${verbFor(h, state.selected)} ${h.name}`
        : `${h.verb} ${h.name}`;
    } else if (y < FIELD.groundY) {
      mouse.label = 'Walk';
    } else {
      mouse.label = '';
    }
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = toField(canvas, event);
    mouse.x = p.x;
    mouse.y = p.y;
    hoverAt(p.x, p.y);
  });

  canvas.addEventListener('pointerdown', (event) => {
    if (event.button === 2) {
      world.state.selected = null;
      return;
    }
    if (event.button !== 0) return;
    const p = toField(canvas, event);
    const state = world.state;
    const slot = inventorySlotAt(state, p.x, p.y);
    if (slot) {
      if (state.selected === slot) {
        world.say('Mira', ITEMS[slot].blurb);
        state.selected = null;
      } else {
        state.selected = slot;
        sounds.blip();
      }
      return;
    }
    const h = world.hotspotAt(state.scene, p.x, p.y);
    if (h) {
      const events = world.clickHotspot(h, state.selected);
      state.selected = null;
      if (events) sounds.react(events);
      return;
    }
    // empty ground: just walk there
    state.selected = null;
    state.pending = null;
    state.mira.targetX = Math.max(60, Math.min(FIELD.width - 60, p.x));
    state.mira.walking = true;
    sounds.blip();
  });

  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') world.state.selected = null;
  });

  return mouse;
}
