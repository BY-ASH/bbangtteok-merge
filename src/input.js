// 그릇을 누르는 손가락 하나만 따라가요. 다른 손가락은 뗄 때까지 무시해요.
import { aim, drop } from './game.js';
import { itemAt } from './world.js';
import { targetSkill } from './skills.js';

export function createInput(app) {
  let held = null;
  return {
    get holding() { return held !== null; },
    down(id, x) {
      if (held) return;
      held = { id, phase: app.game.phase };
      aim(app.game, x);
    },
    move(id, x) {
      if (!held || held.id === id) aim(app.game, x);
    },
    up(id, x, y) {
      if (held?.id !== id) return;
      const { phase } = held, { game } = app;
      held = null;
      if (phase !== game.phase) return; // 누른 사이에 상황이 바뀌었으면 아무것도 안 해요
      if (phase === 'target') targetSkill(game, itemAt(game.world, x, y));
      else if (phase === 'play') {
        aim(game, x);
        drop(game);
      }
    },
    cancel(id = held?.id) {
      if (held?.id === id) held = null;
    },
  };
}
