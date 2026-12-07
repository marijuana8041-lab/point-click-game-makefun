// The screenshot scenes behind ?shot=start|play|puzzle|win. Each one plays the
// real rules forward from a fresh world — the same doAct calls a player's clicks
// make — so every frame is what a real game really looks like, and the same
// seed always gives the same frame.
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

function playForward(world, actions) {
  for (const [hotspotId, itemId] of actions) {
    world.doAct(hotspotId, itemId ?? null);
  }
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * Unknown names are the title scene.
 */
export function stageShot(name, world) {
  world.reset();
  const s = world.state;
  if (name === 'play') {
    // Mid-game: key found, shed open, oil and fish in hand, talking to Barnaby.
    playForward(world, [
      ['doormat'],
      ['shed'],
      ['oilcan'],
      ['bucket'],
      ['cat'],
    ]);
    s.mira.x = 620;
    s.mira.targetX = 620;
    s.mira.face = -1;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'puzzle') {
    // In the lamp room, lamp filled with oil, matches in hand, ready to light.
    playForward(world, [
      ['doormat'],
      ['shed'],
      ['oilcan'],
      ['bucket'],
      ['cat'],
      ['cat', 'fish'],
      ['lighthouse', 'oil'],
      ['lighthouse'],
      ['lamp', 'oil'],
    ]);
    s.mira.x = 480;
    s.mira.targetX = 480;
    s.mira.face = 1;
    world.say('Mira', 'The lamp is full of oil — and the matchbox is dry and ready. One spark, and Gull Rock shines.');
    return { screen: SCREEN_PLAY };
  }
  if (name === 'win') {
    // The lamp is lit: the beam turns over the sea.
    playForward(world, [
      ['doormat'],
      ['shed'],
      ['oilcan'],
      ['bucket'],
      ['cat'],
      ['cat', 'fish'],
      ['lighthouse', 'oil'],
      ['lighthouse'],
      ['lamp', 'oil'],
      ['lamp', 'matches'],
    ]);
    s.mira.x = 480;
    s.mira.targetX = 480;
    s.mira.face = 1;
    return { screen: SCREEN_WIN };
  }
  return { screen: SCREEN_TITLE };
}
