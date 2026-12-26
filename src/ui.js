// 시작 화면, 아래 버튼, 창, 안내 글. 내용이 바뀔 때만 다시 만들어요.
import { config } from './config.js';
import { inDanger } from './game.js';
import { SKILLS, gaugeNeed, gaugeReady, openCard, openGauge, chooseSkill, pickSkillStage, cancelSkill } from './skills.js';
import { thumb } from './sprites.js';

const $ = id => document.getElementById(id);
const icon = body => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const ICONS = {
  pick: icon('<circle cx="7.5" cy="8" r="4"/><circle cx="16.5" cy="8" r="4"/><path d="M12 14v7M9 18l3 3 3-3"/>'),
  remove: icon('<path d="M12 14V3M8 7l4-4 4 4"/><path d="M4 13v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6"/>'),
  grow: icon('<circle cx="12" cy="13" r="8"/><path d="M12 17V9.5M8.8 12.5 12 9.3l3.2 3.2"/>'),
  shake: icon('<path d="M6 7h12l-1.5 12h-9z"/><path d="M2.5 9.5v6M21.5 9.5v6M9 3.5h6"/>'),
  clean: icon('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16v5M16.5 18.5h5"/>'),
  menu: icon('<path d="M9 5v14M15 5v14"/>'),
  sound: icon('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>'),
  muted: icon('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>'),
};

function make(tag, className, content) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  for (const c of [content].flat()) if (c != null) el.append(c);
  return el;
}
const html = (tag, className, markup) => { const el = make(tag, className); el.innerHTML = markup; return el; };

const SURE_TIME = 6; // 한 번 더 누르기를 기다리는 시간(초). 남은 시간은 버튼 아래 막대로 보여요

export function createUi(app) {
  const keys = {};
  let sayTimer = 0, bannerTimer = 0;

  const changed = (name, key) => (keys[name] === key ? false : ((keys[name] = key), true));

  function button(className, content, act) {
    const b = make('button', className, content);
    b.type = 'button';
    b.onclick = e => { app.tap(); act(e); };
    return b;
  }
  // 하던 판을 끝내는 버튼은 한 번 더 눌러야 해요.
  function sureButton(className, content, warning, risky, act) {
    return button(className, content, ({ currentTarget: b }) => {
      if (!risky() || b.dataset.sure) { act(); return; }
      b.dataset.sure = '1';
      b.classList.add('sure');
      b.style.setProperty('--sure', SURE_TIME + 's');
      b.replaceChildren(...[warning].flat().map(w => (typeof w === 'string' ? w : w())));
      setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.classList.remove('sure'); b.replaceChildren(...[content].flat()); } }, SURE_TIME * 1000);
    });
  }
  const soundButton = className => {
    const b = button(className, null, app.toggleSound);
    b.innerHTML = app.muted ? ICONS.muted : ICONS.sound;
    b.setAttribute('aria-label', app.muted ? '소리 켜기' : '소리 끄기');
    return b;
  };

  function syncTitle() {
    const { themes, saved } = app;
    $('title').hidden = app.screen !== 'title';
    if (app.screen !== 'title' || !changed('title', [saved?.theme.id, saved?.score, app.muted, app.visit].join())) return;
    $('sound').replaceChildren(soundButton('round'));
    const cards = Object.values(themes).map(theme => {
      const best = app.best(theme.id), top = app.top(theme.id);
      const pictures = make('span', 'pictures', [thumb(theme, 6, 52, 48), thumb(theme, theme.id === 'tteok' ? 7 : 8, 84, 74, 'happy'), thumb(theme, 3, 48, 42)]);
      const record = make('span', 'record', best ? [`최고 ${best.toLocaleString()}`, make('br'), top ? `${top}단계 ${theme.items[top - 1].name}` : ''] : '첫 도전!');
      const risky = () => app.saved !== null;
      return sureButton('version ' + theme.id, [pictures, make('b', '', theme.name + ' 버전'), record], ['한 번 더 누르면 새로 시작해요', () => make('small', '', '하던 판은 사라져요')], risky, () => app.play(theme));
    });
    const resume = saved && button('primary', [thumb(saved.theme, Math.max(1, saved.topStage), 44, 40), make('span', '', [`하던 ${saved.theme.name} 판 이어 하기`, make('small', '', `점수 ${saved.score.toLocaleString()}`)])], app.resumeSaved);
    $('choices').replaceChildren(...[resume, make('div', 'versions', cards)].filter(Boolean));
  }

  function syncBar() {
    const { game } = app, { skills, phase } = game;
    const hidden = app.screen !== 'game' || phase === 'over';
    $('bar').hidden = hidden;
    $('menu').hidden = app.screen !== 'game' || phase === 'over';
    if (hidden) return;
    const ready = gaugeReady(skills), danger = inDanger(game), need = gaugeNeed(skills), target = phase === 'target';
    if (!changed('bar', [phase, skills.card, skills.gauge, need, danger, skills.active?.id].join())) return;
    const skill = SKILLS.find(s => s.id === skills.card), card = $('card'), gauge = $('gauge');
    card.disabled = !target && (!skill || phase !== 'play');
    card.innerHTML = target ? '취소' : skill ? `${ICONS[skill.id]}<span><small>시작 카드</small>${skill.name}</span>` : '<span><small>시작 카드</small>사용함</span>';
    card.onclick = () => { app.tap(); if (target) cancelSkill(game); else openCard(game); };
    gauge.disabled = target || !ready || phase !== 'play';
    gauge.textContent = target ? (skills.active.id === 'grow' ? '키우고 싶은 것을 눌러 주세요' : '빼고 싶은 것을 눌러 주세요') : ready ? '스킬 고르기!' : `스킬 ${skills.gauge}/${need}`;
    gauge.onclick = () => { app.tap(); openGauge(game); };
    gauge.style.setProperty('--full', target ? '0%' : skills.gauge / need * 100 + '%');
    gauge.classList.toggle('ready', ready && !target);
    gauge.classList.toggle('asking', target);
    gauge.classList.toggle('hurry', ready && danger && phase === 'play');
    card.classList.toggle('hurry', !!skill && danger && phase === 'play');
  }

  function orderChart(theme) {
    const top = app.top(theme.id);
    return make('ol', 'chart', theme.items.map((it, i) => make('li', i < Math.max(5, top) ? '' : 'yet', [thumb(theme, i + 1, 50, 42), it.name])));
  }

  const panels = {
    pause({ game }) {
      return [
        make('h2', '', '잠깐 멈췄어요'),
        button('primary', '계속하기', app.resume),
        make('div', 'row', [
          sureButton('', '다시 하기', '한 번 더 누르면 새로 시작해요', () => game.world.items.length > 0, app.restart),
          button('', '처음으로', app.goTitle),
          soundButton('small'),
        ]),
        make('h3', '', '합치는 순서'),
        orderChart(game.theme),
      ];
    },
    choose({ game }) {
      return [
        make('h2', '', game.skills.notice?.text ?? '스킬을 하나 고르세요'),
        ...SKILLS.map(s => button('skill', html('span', 'line', `${ICONS[s.id]}<span>${s.name}<small>${s.desc}</small></span>`), () => chooseSkill(game, s.id))),
        button('ghost', '취소', () => cancelSkill(game)),
      ];
    },
    pickItem({ game }) {
      return [
        make('h2', '', '무엇을 2개 뽑을까요?'),
        make('div', 'picks', game.theme.items.slice(0, config.dropWeights.length).map((it, i) => button('', [thumb(game.theme, i + 1, 76, 52), it.name], () => pickSkillStage(game, i + 1)))),
        button('ghost', '취소', () => cancelSkill(game)),
      ];
    },
    over({ game, newBest }) {
      const { theme, topStage } = game, made = theme.items[topStage - 1];
      return [
        make('h2', '', theme.overText),
        newBest ? make('p', 'newbest', '새 최고 점수!') : null,
        make('p', 'score', game.score.toLocaleString()),
        newBest ? null : make('p', 'soft', `최고 ${app.best(theme.id).toLocaleString()}`),
        made ? make('div', 'made', [thumb(theme, topStage, 150, 104, 'happy'), `가장 크게 만든 것: ${topStage}단계 ${made.name}`]) : null,
        button('primary', '다시 하기', app.restart),
        button('', '처음으로', app.goTitle),
      ].filter(Boolean);
    },
  };

  function syncPanel() {
    const { phase, skills } = app.game;
    const kind = app.screen !== 'game' ? '' : phase === 'over' ? (app.overReady ? 'over' : '') : panels[phase] ? phase : '';
    $('panel').hidden = !kind;
    if (!changed('panel', [kind, kind && app.muted, kind === 'choose' && skills.notice?.text].join()) || !kind) return;
    $('sheet').className = kind;
    $('sheet').replaceChildren(...panels[kind](app));
    $('sheet').scrollTop = 0;
  }

  function syncCoach() {
    const { game } = app, playing = app.screen === 'game' && game.phase === 'play';
    const step = !playing || app.seen ? '' : game.world.items.length ? '같은 것끼리 붙이면 커져요' : '좌우로 옮기고, 손을 떼면 떨어져요';
    const words = playing && game.skills.notice ? game.skills.notice.text : step;
    $('coach').hidden = !words;
    if (words && changed('coach', words)) $('coach').replaceChildren(...[step && !game.world.items.length ? make('i', 'finger') : null, words].filter(Boolean));
    if (!words) keys.coach = '';
  }

  return {
    sync() {
      syncTitle();
      syncBar();
      syncPanel();
      syncCoach();
    },
    say(words) {
      clearTimeout(sayTimer);
      $('say').textContent = words;
      $('say').hidden = false;
      sayTimer = setTimeout(() => { $('say').hidden = true; }, 2200);
    },
    celebrate(theme, stage) {
      clearTimeout(bannerTimer);
      const banner = $('banner');
      banner.hidden = true;
      banner.replaceChildren(thumb(theme, stage, 92, 68, 'happy'), make('span', '', ['처음 만들었어요!', make('b', '', theme.items[stage - 1].name)]));
      void banner.offsetWidth; // 움직임을 처음부터 다시 보여 줘요
      banner.hidden = false;
      bannerTimer = setTimeout(() => { banner.hidden = true; }, 2200);
    },
    quiet() {
      for (const id of ['say', 'banner']) $(id).hidden = true;
    },
    menuIcon() { $('menu').innerHTML = ICONS.menu; },
  };
}
