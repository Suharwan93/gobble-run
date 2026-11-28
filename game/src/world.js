// The world of Gobble Run: a side-scrolling farmyard. The turkey runs right
// toward the forest gate 600 metres away while the farmer chases from behind.
// Fences and the oven must be jumped, falling carving knives dodged, puddles
// slow the run, and corn is worth points. Everything steps in fixed 1/60 s
// ticks from one seeded generator, so the same seed always plays the same run.
import {
  FIELD, GOAL_METRES, GROUND_Y, HAZARDS, INVINCIBLE_SECONDS, LIVES, PX_PER_METRE,
  FARMER, SCORE_CORN, SCORE_FEATHER, SPAWN, SPEED, STEP, STUMBLE_SECONDS, TURKEY,
} from './config.js';

export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_CORN = 4;
export const EVENT_FEATHER = 8;

export const KIND_FENCE = 'fence';
export const KIND_OVEN = 'oven';
export const KIND_KNIFE = 'knife';
export const KIND_PUDDLE = 'puddle';
export const KIND_CORN = 'corn';
export const KIND_FEATHER = 'feather';

function overlap(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

function turkeyBox(state) {
  return { x: state.x, y: state.y - TURKEY.height, width: TURKEY.width, height: TURKEY.height };
}

export function createWorld(random) {
  const state = freshState();

  function freshState() {
    return {
      x: TURKEY.startX,
      y: GROUND_Y,
      vy: 0,
      onGround: true,
      lives: LIVES,
      score: 0,
      cornScore: 0,
      distance: 0,
      metres: 0,
      time: 0,
      farmerGap: FARMER.gapStart,
      invincible: 0,
      stumble: 0,
      onPuddle: false,
      over: null,
      items: [],
      nextSpawnAt: 420,
      clouds: [],
    };
  }

  function reset() {
    Object.assign(state, freshState());
    for (let i = 0; i < 5; i += 1) {
      state.clouds.push({ x: random.range(0, FIELD.width), y: random.range(30, 130), speed: random.range(6, 16), size: random.range(40, 90) });
    }
    // A gentle start: a line of corn to run into, then the first fence.
    for (let i = 0; i < 3; i += 1) {
      state.items.push({ kind: KIND_CORN, x: 560 + i * 46, y: GROUND_Y - 26, width: 20, height: 20, active: true });
    }
  }

  function spawnPattern() {
    const roll = random.next();
    const at = FIELD.width + SPAWN.ahead;
    if (roll < 0.22) {
      // Fence with a corn arc over it.
      state.items.push({ kind: KIND_FENCE, x: at, y: GROUND_Y - HAZARDS.fenceHeight, width: HAZARDS.fenceWidth, height: HAZARDS.fenceHeight, active: true });
      for (let i = 0; i < 3; i += 1) {
        state.items.push({ kind: KIND_CORN, x: at - 34 + i * 34, y: GROUND_Y - 108 + Math.abs(i - 1) * 22, width: 20, height: 20, active: true });
      }
    } else if (roll < 0.42) {
      // The oven: wide and hot, with corn leading up to the jump.
      state.items.push({ kind: KIND_OVEN, x: at, y: GROUND_Y - HAZARDS.ovenHeight, width: HAZARDS.ovenWidth, height: HAZARDS.ovenHeight, active: true });
      for (let i = 0; i < 2; i += 1) {
        state.items.push({ kind: KIND_CORN, x: at - 70 - i * 44, y: GROUND_Y - 30, width: 20, height: 20, active: true });
      }
    } else if (roll < 0.58) {
      // Two fences close together.
      state.items.push({ kind: KIND_FENCE, x: at, y: GROUND_Y - HAZARDS.fenceHeight, width: HAZARDS.fenceWidth, height: HAZARDS.fenceHeight, active: true });
      state.items.push({ kind: KIND_FENCE, x: at + 150, y: GROUND_Y - HAZARDS.fenceHeight, width: HAZARDS.fenceWidth, height: HAZARDS.fenceHeight, active: true });
    } else if (roll < 0.74) {
      // A puddle to splash through, corn above it.
      state.items.push({ kind: KIND_PUDDLE, x: at, y: GROUND_Y - 10, width: HAZARDS.puddleWidth, height: 10, active: true });
      for (let i = 0; i < 3; i += 1) {
        state.items.push({ kind: KIND_CORN, x: at + 12 + i * 34, y: GROUND_Y - 96, width: 20, height: 20, active: true });
      }
    } else if (roll < 0.9) {
      // Knives rain: each one falls straight down at a fixed spot on the
      // field, telegraphed by its shadow, so the turkey can step away.
      const count = 2 + Math.floor(random.next() * 2);
      for (let i = 0; i < count; i += 1) {
        state.items.push({
          kind: KIND_KNIFE, x: random.range(480, 880) + i * random.range(80, 130), y: -HAZARDS.knifeHeight,
          width: HAZARDS.knifeWidth, height: HAZARDS.knifeHeight, speed: HAZARDS.knifeFall * random.range(0.9, 1.15), active: true,
        });
      }
      state.items.push({ kind: KIND_CORN, x: at + 30, y: GROUND_Y - 26, width: 20, height: 20, active: true });
    } else {
      // A breather: a line of corn, and sometimes a golden feather.
      for (let i = 0; i < 4; i += 1) {
        state.items.push({ kind: KIND_CORN, x: at + i * 48, y: GROUND_Y - 26, width: 20, height: 20, active: true });
      }
      if (random.next() < 0.5) {
        state.items.push({ kind: KIND_FEATHER, x: at + 220, y: GROUND_Y - 110, width: 22, height: 22, active: true });
      }
    }
    state.nextSpawnAt = state.distance + random.range(SPAWN.minGap, SPAWN.maxGap);
  }

  function hit(events) {
    state.lives -= 1;
    state.invincible = INVINCIBLE_SECONDS;
    state.stumble = STUMBLE_SECONDS;
    state.farmerGap = Math.max(10, state.farmerGap - FARMER.gainPerStumble);
    events |= EVENT_HIT;
    if (state.lives <= 0) {
      state.over = 'caught';
      events |= EVENT_OVER;
    }
    return events;
  }

  // Advance one fixed tick. `move` is -1/0/1, `jump` starts a jump, `attract`
  // runs the title-screen background: no damage, no farmer catch, corn only.
  function step(dt, move, jump, attract) {
    if (state.over !== null) return EVENT_OVER;
    let events = 0;
    state.time += dt;

    const speedBase = Math.min(SPEED.base + state.metres * SPEED.perMetre, SPEED.max);
    let speed = speedBase;
    if (state.stumble > 0) speed *= SPEED.stumble;
    if (state.onPuddle) speed *= HAZARDS.puddleSlow;

    // The turkey's own movement.
    state.x = Math.min(TURKEY.maxX, Math.max(TURKEY.minX, state.x + move * TURKEY.walkSpeed * dt));
    if (jump && state.onGround) {
      state.vy = -TURKEY.jumpVelocity;
      state.onGround = false;
    }
    state.vy += TURKEY.gravity * dt;
    state.y += state.vy * dt;
    if (state.y >= GROUND_Y) {
      state.y = GROUND_Y;
      state.vy = 0;
      state.onGround = true;
    }

    // The world scrolls past; distance is the score's backbone.
    state.distance += speed * dt;
    state.metres = Math.floor(state.distance / PX_PER_METRE);
    for (const cloud of state.clouds) {
      cloud.x -= cloud.speed * dt;
      if (cloud.x < -cloud.size) {
        cloud.x = FIELD.width + random.range(20, 120);
        cloud.y = random.range(30, 130);
      }
    }

    if (state.distance >= state.nextSpawnAt) spawnPattern();
    state.items = state.items.filter((item) => item.active && item.x + (item.width ?? 0) > -80);

    // Everything scrolls with the world, except knives: they fall straight
    // down at a fixed spot, so their ground shadow tells the truth.
    for (const item of state.items) {
      if (item.kind === KIND_KNIFE) {
        item.y += item.speed * dt;
        if (item.y >= GROUND_Y - 6) item.active = false;
      } else {
        item.x -= speed * dt;
      }
    }

    // The farmer: he falls behind while the turkey runs, and gains on every stumble.
    if (!attract) {
      state.farmerGap = Math.min(FARMER.gapMax, state.farmerGap + FARMER.lagPerSecond * dt);
      if (state.farmerGap <= FARMER.catchDistance) {
        state.over = 'caught';
        return events | EVENT_OVER;
      }
    }

    if (state.invincible > 0) state.invincible -= dt;
    if (state.stumble > 0) state.stumble -= dt;

    // Collisions.
    const box = turkeyBox(state);
    state.onPuddle = false;
    for (const item of state.items) {
      if (!item.active) continue;
      const itemBox = { x: item.x, y: item.y, width: item.width, height: item.height };
      if (item.kind === KIND_PUDDLE) {
        if (overlap(box, itemBox)) state.onPuddle = true;
        continue;
      }
      if (item.kind === KIND_CORN || item.kind === KIND_FEATHER) {
        if (overlap(box, itemBox)) {
          item.active = false;
          if (item.kind === KIND_CORN) {
            state.cornScore += SCORE_CORN;
            events |= EVENT_CORN;
          } else {
            state.cornScore += SCORE_FEATHER;
            events |= EVENT_FEATHER;
          }
        }
        continue;
      }
      if (attract || state.invincible > 0) continue;
      if (overlap(box, itemBox)) {
        item.active = false;
        events = hit(events);
        if (events & EVENT_OVER) return events;
      }
    }
    state.score = state.metres + state.cornScore;

    if (!attract && state.metres >= GOAL_METRES) {
      state.over = 'escaped';
      events |= EVENT_OVER;
    }
    return events;
  }

  reset();
  return { state, reset, step };
}

export { STEP };
