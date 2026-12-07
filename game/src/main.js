// Boot and the main loop: a fixed-step simulation, a canvas that scales to the
// window, and the ?shot= scenes the screenshots are taken from.
import { BEST_KEY, FIELD, STEP } from './config.js';
import { createWorld } from './world.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, draw } from './render.js';
import { attachInput } from './input.js';
import { createSounds } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
canvas.width = FIELD.width;
canvas.height = FIELD.height;
const ctx = canvas.getContext('2d');

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const world = createWorld(mulberry32(20261206));
const sounds = createSounds();
const mouse = attachInput(canvas, world, sounds);

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
let screen = SCREEN_TITLE;
if (shotName) {
  screen = stageShot(shotName, world).screen;
  // Screenshots are taken with no real mouse: park the custom cursor off-screen.
  mouse.x = -100;
  mouse.y = -100;
} else {
  world.say('Mira', world.state.dialogue.text);
}

// A click on the title screen starts the game instead of walking Mira.
canvas.addEventListener(
  'pointerdown',
  (event) => {
    if (screen === SCREEN_TITLE) {
      screen = SCREEN_PLAY;
      event.stopPropagation();
    }
  },
  true,
);

let last = performance.now();
let acc = 0;
let t = 0;
let announced = '';

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  t += dt;
  while (acc >= STEP) {
    acc -= STEP;
    if (screen === SCREEN_PLAY) {
      const events = world.step(STEP);
      if (events & 4) {
        screen = SCREEN_WIN;
        sounds.react(events);
        try {
          const best = Number(window.localStorage.getItem(BEST_KEY) || '0');
          const secs = Math.round(world.state.elapsed);
          if (!best || secs < best) window.localStorage.setItem(BEST_KEY, String(secs));
        } catch {
          // private mode: best time just is not kept
        }
      } else if (events) {
        sounds.react(events);
      }
    }
  }
  draw(ctx, world, screen, mouse, t);
  const line = `${world.state.dialogue.speaker}: ${world.state.dialogue.text} ${world.state.objective}`;
  if (line !== announced) {
    announced = line;
    status.textContent = line;
  }
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
