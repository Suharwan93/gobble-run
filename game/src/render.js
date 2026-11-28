// Everything the player sees, painted on one canvas: a warm autumn farmyard,
// the turkey, the farmer, the hazards, the HUD and the screens. All art is
// drawn from code (flat shapes, no images), so the game loads nothing at all.
import { FIELD, GOAL_METRES, GROUND_Y, PX_PER_METRE, TURKEY } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function heart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 16, size / 16);
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.bezierCurveTo(-9, -3, -5, -10, 0, -5);
  ctx.bezierCurveTo(5, -10, 9, -3, 0, 5);
  ctx.closePath();
  ctx.fillStyle = filled ? '#e63946' : 'rgba(255,255,255,0.35)';
  ctx.fill();
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = FIELD.width * dpr;
  canvas.height = FIELD.height * dpr;
  ctx.scale(dpr, dpr);

  function skyAndHills(state) {
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, '#8ec9ee');
    sky.addColorStop(0.7, '#ffe3a3');
    sky.addColorStop(1, '#ffd27a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, FIELD.width, GROUND_Y);

    // Sun.
    ctx.fillStyle = '#ffdf6b';
    ctx.beginPath();
    ctx.arc(830, 70, 34, 0, Math.PI * 2);
    ctx.fill();

    // Clouds.
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (const cloud of state.clouds) {
      ctx.beginPath();
      ctx.ellipse(cloud.x, cloud.y, cloud.size, cloud.size * 0.36, 0, 0, Math.PI * 2);
      ctx.ellipse(cloud.x + cloud.size * 0.5, cloud.y + 6, cloud.size * 0.6, cloud.size * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rolling hills, parallaxed by the distance run.
    ctx.fillStyle = '#a8c686';
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= FIELD.width; x += 24) {
      ctx.lineTo(x, GROUND_Y - 46 - Math.sin((x + state.distance * 0.12) * 0.012) * 16);
    }
    ctx.lineTo(FIELD.width, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8fb573';
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= FIELD.width; x += 24) {
      ctx.lineTo(x, GROUND_Y - 18 - Math.sin((x + state.distance * 0.3) * 0.02 + 2) * 10);
    }
    ctx.lineTo(FIELD.width, GROUND_Y);
    ctx.closePath();
    ctx.fill();

    // A red barn far away on the left horizon.
    const barnX = 120 - ((state.distance * 0.3) % 1400);
    ctx.fillStyle = '#b3402e';
    ctx.fillRect(barnX, GROUND_Y - 74, 90, 54);
    ctx.beginPath();
    ctx.moveTo(barnX - 6, GROUND_Y - 74);
    ctx.lineTo(barnX + 45, GROUND_Y - 100);
    ctx.lineTo(barnX + 96, GROUND_Y - 74);
    ctx.closePath();
    ctx.fillStyle = '#7e2a1e';
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillRect(barnX + 34, GROUND_Y - 66, 22, 22);

    // Ground: grass strip over dirt.
    ctx.fillStyle = '#6faf4a';
    ctx.fillRect(0, GROUND_Y, FIELD.width, 14);
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(0, GROUND_Y + 14, FIELD.width, FIELD.height - GROUND_Y - 14);
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    for (let x = 0; x < FIELD.width; x += 90) {
      const offset = -((state.distance * 1) % 90);
      ctx.fillRect(x + offset, GROUND_Y + 30, 40, 4);
    }
  }

  function drawTurkey(state, blink) {
    const x = state.x;
    const feet = state.y;
    const runPhase = state.time * 14;
    const legSwing = state.onGround ? Math.sin(runPhase) * 7 : 3;
    ctx.save();
    if (blink && Math.floor(state.time * 12) % 2 === 0) ctx.globalAlpha = 0.35;
    if (state.stumble > 0) ctx.rotate(-0.12);
    ctx.translate(x + TURKEY.width / 2, feet);
    // Fan tail.
    const tailColors = ['#d97b29', '#c1440e', '#e8a13a', '#a34a2a', '#e8c33a'];
    for (let i = 0; i < 5; i += 1) {
      const angle = -Math.PI * (0.15 + i * 0.175);
      ctx.save();
      ctx.rotate(angle);
      ctx.fillStyle = tailColors[i];
      ctx.beginPath();
      ctx.ellipse(-26, 0, 22, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Legs.
    ctx.strokeStyle = '#e8a13a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-6, -8);
    ctx.lineTo(-6 + legSwing, 0);
    ctx.moveTo(6, -8);
    ctx.lineTo(6 - legSwing, 0);
    ctx.stroke();
    // Body.
    ctx.fillStyle = '#8b5a2b';
    ctx.beginPath();
    ctx.ellipse(0, -22, 26, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    ctx.fillStyle = '#6d4420';
    ctx.beginPath();
    ctx.ellipse(-4, -20, 14, 10, -0.3, 0, Math.PI * 2);
    ctx.fill();
    // Head.
    ctx.fillStyle = '#8b5a2b';
    ctx.beginPath();
    ctx.arc(20, -44, 11, 0, Math.PI * 2);
    ctx.fill();
    // Beak.
    ctx.fillStyle = '#f4a259';
    ctx.beginPath();
    ctx.moveTo(28, -46);
    ctx.lineTo(40, -42);
    ctx.lineTo(28, -38);
    ctx.closePath();
    ctx.fill();
    // Wattle.
    ctx.fillStyle = '#d62828';
    ctx.beginPath();
    ctx.ellipse(28, -36, 4, 7, 0.3, 0, Math.PI * 2);
    ctx.fill();
    // Eye.
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(22, -47, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(23, -47, 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFarmer(state) {
    const x = state.x - state.farmerGap;
    if (x < -70) return;
    const runPhase = state.time * 16;
    const legSwing = Math.sin(runPhase) * 9;
    ctx.save();
    ctx.translate(x, GROUND_Y);
    // Legs.
    ctx.strokeStyle = '#2b4c7e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-5, -26);
    ctx.lineTo(-5 + legSwing, 0);
    ctx.moveTo(5, -26);
    ctx.lineTo(5 - legSwing, 0);
    ctx.stroke();
    // Body: overalls over a red shirt.
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(-14, -52, 28, 28);
    ctx.fillStyle = '#2b4c7e';
    ctx.fillRect(-12, -34, 24, 12);
    // Arms reaching forward.
    ctx.strokeStyle = '#c0392b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(10, -48);
    ctx.lineTo(26, -40 + Math.sin(runPhase) * 3);
    ctx.stroke();
    // Head + straw hat.
    ctx.fillStyle = '#f1c27d';
    ctx.beginPath();
    ctx.arc(0, -60, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8c33a';
    ctx.beginPath();
    ctx.ellipse(0, -68, 20, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-9, -80, 18, 12);
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(4, -62, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawItems(state) {
    for (const item of state.items) {
      if (!item.active) continue;
      if (item.kind === 'fence') {
        ctx.fillStyle = '#7a4a21';
        ctx.fillRect(item.x, item.y, 6, item.height);
        ctx.fillRect(item.x + item.width - 6, item.y, 6, item.height);
        ctx.fillRect(item.x - 4, item.y + 8, item.width + 8, 7);
        ctx.fillRect(item.x - 4, item.y + 26, item.width + 8, 7);
      } else if (item.kind === 'oven') {
        ctx.fillStyle = '#a34a2a';
        ctx.fillRect(item.x, item.y, item.width, item.height);
        ctx.strokeStyle = 'rgba(0,0,0,0.25)';
        ctx.lineWidth = 2;
        for (let row = 0; row < 3; row += 1) {
          ctx.beginPath();
          ctx.moveTo(item.x, item.y + 18 + row * 16);
          ctx.lineTo(item.x + item.width, item.y + 18 + row * 16);
          ctx.stroke();
        }
        // Fire mouth.
        ctx.fillStyle = '#3a1c10';
        ctx.fillRect(item.x + 14, item.y + 30, item.width - 28, 24);
        ctx.fillStyle = '#ff7b00';
        ctx.beginPath();
        const flick = Math.sin(state.time * 9 + item.x) * 4;
        ctx.moveTo(item.x + 22, item.y + 52);
        ctx.lineTo(item.x + item.width / 2, item.y + 34 + flick);
        ctx.lineTo(item.x + item.width - 22, item.y + 52);
        ctx.closePath();
        ctx.fill();
        // Chimney + smoke.
        ctx.fillStyle = '#7e2a1e';
        ctx.fillRect(item.x + item.width - 20, item.y - 16, 12, 16);
        ctx.fillStyle = 'rgba(200,200,200,0.6)';
        ctx.beginPath();
        ctx.arc(item.x + item.width - 14, item.y - 26 - ((state.time * 20) % 14), 5, 0, Math.PI * 2);
        ctx.fill();
      } else if (item.kind === 'knife') {
        // Telegraph: a red warning on the ground where it will land.
        if (item.y < GROUND_Y - 120) {
          ctx.fillStyle = 'rgba(214,40,40,0.35)';
          ctx.beginPath();
          ctx.ellipse(item.x + item.width / 2, GROUND_Y + 4, 22, 6, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.save();
        ctx.translate(item.x + item.width / 2, item.y + item.height / 2);
        ctx.rotate(0.5);
        ctx.fillStyle = '#dfe6ea';
        ctx.beginPath();
        ctx.moveTo(-5, -26);
        ctx.lineTo(5, -26);
        ctx.lineTo(0, 14);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#4a2c14';
        ctx.fillRect(-6, 14, 12, 12);
        ctx.restore();
      } else if (item.kind === 'puddle') {
        ctx.fillStyle = '#4aa3df';
        ctx.beginPath();
        ctx.ellipse(item.x + item.width / 2, GROUND_Y + 2, item.width / 2, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.beginPath();
        ctx.ellipse(item.x + item.width / 2 - 14, GROUND_Y, 16, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (item.kind === 'corn') {
        ctx.fillStyle = '#2e7d32';
        ctx.beginPath();
        ctx.moveTo(item.x, item.y + 14);
        ctx.lineTo(item.x - 8, item.y - 8);
        ctx.lineTo(item.x + 4, item.y + 2);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffca28';
        ctx.beginPath();
        ctx.ellipse(item.x + 10, item.y, 9, 13, 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e6a700';
        for (let row = -1; row <= 1; row += 1) {
          for (let col = -1; col <= 1; col += 1) {
            ctx.beginPath();
            ctx.arc(item.x + 10 + col * 4, item.y + row * 6, 1.4, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (item.kind === 'feather') {
        ctx.save();
        ctx.translate(item.x + 11, item.y + 11);
        ctx.rotate(-0.5 + Math.sin(state.time * 3) * 0.15);
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.ellipse(0, 0, 7, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#b8860b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.lineTo(0, 16);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  function drawGate(state) {
    const remaining = GOAL_METRES - state.metres;
    const gateX = state.x + remaining * PX_PER_METRE;
    if (gateX > FIELD.width + 120 || state.over === 'escaped') return;
    // Two pine trees and a banner: the forest gate.
    for (const dx of [-40, 60]) {
      ctx.fillStyle = '#2e7d32';
      ctx.beginPath();
      ctx.moveTo(gateX + dx, GROUND_Y - 120);
      ctx.lineTo(gateX + dx - 26, GROUND_Y - 60);
      ctx.lineTo(gateX + dx + 26, GROUND_Y - 60);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#6d4420';
      ctx.fillRect(gateX + dx - 5, GROUND_Y - 60, 10, 60);
    }
    ctx.fillStyle = '#4a7c2f';
    ctx.fillRect(gateX - 34, GROUND_Y - 128, 128, 26);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FOREST', gateX + 30, GROUND_Y - 110);
  }

  function drawHud(state, best) {
    ctx.fillStyle = 'rgba(20,20,20,0.55)';
    ctx.fillRect(0, 0, FIELD.width, 44);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${state.score}`, 16, 29);
    ctx.textAlign = 'center';
    ctx.fillText(`${state.metres}m / ${GOAL_METRES}m`, FIELD.width / 2, 29);
    ctx.textAlign = 'left';
    for (let i = 0; i < 3; i += 1) heart(ctx, FIELD.width - 30 - i * 30, 22, 22, i < state.lives);
    // Progress bar: turkey to the gate.
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fillRect(16, 50, FIELD.width - 32, 6);
    ctx.fillStyle = '#ffd700';
    ctx.fillRect(16, 50, (FIELD.width - 32) * Math.min(1, state.metres / GOAL_METRES), 6);
  }

  function panel(title, lines, accent) {
    // The panel sizes itself to its lines and stays centred, so no line ever
    // falls outside it.
    const height = 120 + lines.length * 30;
    const top = Math.round((FIELD.height - height) / 2);
    ctx.fillStyle = 'rgba(20,16,8,0.62)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff8e7';
    ctx.beginPath();
    ctx.roundRect(180, top, 600, height, 18);
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, FIELD.width / 2, top + 64);
    ctx.fillStyle = '#4a3220';
    ctx.font = '19px system-ui, sans-serif';
    lines.forEach((line, i) => ctx.fillText(line, FIELD.width / 2, top + 109 + i * 30));
  }

  function draw(state, screen, best) {
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    skyAndHills(state);
    drawGate(state);
    drawItems(state);
    drawFarmer(state);
    drawTurkey(state, screen === SCREEN_PLAY && state.invincible > 0);
    if (screen === SCREEN_TITLE) {
      panel('GOBBLE RUN', [
        "The turkey's great escape — Thanksgiving is coming!",
        'Run 600m to the forest. Jump fences and the oven,',
        'dodge the falling carving knives, grab the corn.',
        'The farmer is right behind you. Do not get caught!',
        '',
        'Move: ← → or A / D · Jump: Space, ↑ or click · Pause: P · Mute: M',
        `Best score: ${best}`,
        '',
        'Press Enter or click to start',
      ], '#c1440e');
      return;
    }
    drawHud(state, best);
    if (screen === SCREEN_PAUSED) {
      panel('PAUSED', ['Take a breath. The farmer waits for no turkey.', '', 'Press P or Enter to keep running'], '#2b4c7e');
    } else if (screen === SCREEN_OVER) {
      if (state.over === 'escaped') {
        panel('ESCAPED!', [
          'You made it to the forest — no Thanksgiving dinner today!',
          `Score: ${state.score}   ·   Best: ${Math.max(best, state.score)}`,
          `Distance: ${state.metres}m of ${GOAL_METRES}m`,
          '',
          'Press Enter or click to run again',
        ], '#2e7d32');
      } else {
        panel('CAUGHT!', [
          'The farmer caught you. Thanksgiving dinner it is…',
          `Score: ${state.score}   ·   Best: ${Math.max(best, state.score)}`,
          `Distance: ${state.metres}m of ${GOAL_METRES}m`,
          '',
          'Press Enter or click to try again',
        ], '#c0392b');
      }
    }
  }

  return { draw };
}
