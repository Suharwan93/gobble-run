// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh world for a fixed time, steered by a simple
// autopilot (jump the fence or oven ahead, step away from a falling knife,
// chase the nearest corn), so the frame is what a real run looks like and the
// same seed always gives the same frame. The end scene's pilot looks only a
// short way ahead, so it gets caught, as a hurried player would.
import { FIELD, GOAL_METRES, GROUND_Y, TURKEY } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 4;
const PLAY_SECONDS = 12;
const END_LIMIT_SECONDS = 150;
const HORIZON_PLAY = 250;
const HORIZON_END = 85;
const STEP = 1 / 60;

/** What the autopilot would do this tick: which way to run and whether to jump. */
function autopilot(state, horizonPx) {
  const centre = state.x + TURKEY.width / 2;
  let move = 0;
  let jump = false;

  // The nearest fence or oven ahead: jump it once it is close, and stop
  // chasing corn while one is near, so the turkey stays left with room to react.
  let threatGap = Infinity;
  for (const item of state.items) {
    if (!item.active || (item.kind !== 'fence' && item.kind !== 'oven')) continue;
    const gap = item.x - (state.x + TURKEY.width);
    if (gap >= -10 && gap < 420 && gap < threatGap) threatGap = gap;
  }
  const dangerNear = threatGap < 340;
  if (threatGap < 260 && state.onGround) jump = true;

  // A knife falling onto the turkey: step away from its x.
  for (const item of state.items) {
    if (!item.active || item.kind !== 'knife') continue;
    if (item.y < state.y - 60) {
      const dx = item.x + 7 - centre;
      if (Math.abs(dx) < 52) move = dx > 0 ? -1 : 1;
    }
  }

  // No threat and no knife to dodge: chase the nearest corn or feather, but
  // only while the turkey is still on the left half of the field — running far
  // right leaves no room to react. Otherwise drift back toward the start.
  if (move === 0) {
    let target = null;
    for (const item of state.items) {
      if (!item.active || (item.kind !== 'corn' && item.kind !== 'feather')) continue;
      if (target === null || item.x < target.x) target = item;
    }
    if (target !== null && !dangerNear && state.x < 300) {
      const tx = target.x + 10;
      if (tx > centre + 10) move = 1;
      else if (tx < centre - 10) move = -1;
      if (target.y < GROUND_Y - 60 && state.onGround) jump = true;
    } else if (state.x > TURKEY.startX + 10) {
      move = -1;
    }
  }
  return { move, jump };
}

function runFor(world, seconds, horizonPx) {
  let events = 0;
  const ticks = Math.floor(seconds / STEP);
  for (let i = 0; i < ticks; i += 1) {
    const choice = autopilot(world.state, horizonPx);
    events = world.step(STEP, choice.move, choice.jump, false);
    if (events & EVENT_OVER) break;
  }
  return events;
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start)
 * and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    for (let i = 0; i < START_SECONDS / STEP; i += 1) world.step(STEP, 0, false, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const horizon = name === 'end' ? HORIZON_END : HORIZON_PLAY;
  const limit = name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  const events = runFor(world, limit, horizon);
  const over = (events & EVENT_OVER) !== 0 || world.state.over !== null;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
}
