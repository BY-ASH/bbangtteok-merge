# 이게머지? 빵떡이지! Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 떡 또는 빵을 골라, 실제 모양대로 쌓고 합치고 스킬로 위기를 넘기는 퍼즐을 브라우저에서 끝까지 플레이할 수 있게 만든다.

**Architecture:** 규칙(`world.js`, `game.js`, `skills.js`)은 화면을 모르는 코드라 Node로 시험한다. 움직임은 Matter.js에 맡긴다. 떡·빵의 차이는 `themes/`에만 있고, 그림은 상태를 읽기만 한다.

**Tech Stack:** HTML5 Canvas, JavaScript ES 모듈, Matter.js 0.20.0(폴더에 포함), Node 내장 `node:test`

**Spec:** `docs/superpowers/specs/2026-12-23-merge-puzzle-design.md`

## Global Constraints

- 게임은 `bbangtteok-merge` 저장소에 만든다. (처음에는 기획 자료를 별도 비공개 저장소에 두었다가 이 저장소로 합쳤다.) `chaltteok-defense`는 읽기만 한다.
- **저장소에 넣지 않는 것:** PC 경로, 개인 정보, 이메일, 키와 비밀번호.
- 올리기(push)는 Task 2, 5, 6, 7 끝에서만, 최종 승인을 받은 저장소에만 한다. force push 금지. 커밋 작성자는 기존 저장소와 같은 GitHub 비공개용 주소.
- **휴대폰이 기준이다.** 확인 크기 360×640, 375×812, 412×915. PC는 가운데에 나오는지만 본다.
- 모든 주소는 상대 경로(`./`)로 쓴다(Pages는 하위 폴더에서 열린다). 외부 파일은 Matter.js와 주아체 글꼴 둘뿐이고 모두 폴더 안에 둔다. 게임은 인터넷 없이 돌아간다.
- 내려받기 두 건은 **사용자 승인 뒤에만** 한다. 내려받기가 막히면 우회하지 않고 멈춰서 알린다.
- 정식 이름 `이게머지? 빵떡이지!`, 아이콘 이름 `빵떡머지`. 벌레 관련 표현과 다른 게임의 이름·그림·소리 금지. 화면 글은 쉬운 한국어.
- 수치는 `src/config.js`, 단계별 이름·크기·모양은 `src/themes/`에만 둔다. 단계(stage)는 어디서나 **1~10**.
- 테스트: `npm test`, 성공은 `fail 0`. 전체 1분 안에 끝나야 한다.

## Review Focus

1. 끝나는 순간 누르고 있던 손을 뗌 → 저절로 다시 시작하거나 버튼이 눌리지 않는다 (Task 4)
2. 다른 탭에 갔다 옴 → 떡이 튀거나 바로 끝나지 않는다 (Task 2)
3. 스킬 대상을 고르다 취소하거나 빈 곳을 누름 → 카드·게이지가 줄지 않는다 (Task 3)
4. 벽 옆의 것을 키움 → 벽을 뚫거나 밖으로 튀어나가지 않는다 (Task 3)
5. 저장이 막히거나 값이 깨짐, 소리를 못 냄 → 게임은 정상으로 돌아간다 (Task 4)

## 파일

| 파일 | 맡은 일 |
|---|---|
| `src/config.js` | 모든 수치 |
| `src/themes/tteok.js`, `bread.js`, `index.js` | 이름·크기·모양·색·배경·끝 문구 |
| `src/shapes.js` | 모양 윤곽선 점 만들기 |
| `src/world.js` | Matter.js 감싸기: 그릇, 만들기, 한 걸음, 합치기 |
| `src/game.js` | 떨어뜨리기, 점수, 연속, 끝 |
| `src/skills.js` | 시작 카드, 게이지, 스킬 5개 |
| `src/storage.js`, `sound.js`, `input.js` | 저장, 소리, 누른 곳 → 할 일 |
| `src/render/items.js`, `screens.js`, `src/main.js`, `index.html` | 그림, 화면, 연결 |

---

### Task 1: 모양과 움직임

**Files:** Create `package.json`, `vendor/matter.min.js`, `vendor/MATTER-LICENSE`, `vendor/package.json`, `src/config.js`, `src/shapes.js`, `src/themes/*`, `src/world.js`, `tests/setup.mjs`; Test `tests/world.test.js`

**Interfaces — Produces:** (규칙 좌표는 540×960 고정. 긴 화면은 Task 5가 그릴 때만 옮긴다)
- `config`: `view {w:540,h:960}`, `bowl {left:40,right:500,floor:855,line:215}`, `dropY:150`, `step:1/60`, `maxDt:0.1`, `cooldown:0.5`, `overTime:2`, `comboTime:1`, `comboStep:0.5`, `comboMax:3`, `finalBonus:100`, `dropWeights:[30,30,20,12,8]`, `easyDrops:10`, `easyMaxStage:3`, `growMaxStage:7`, `celebrateFrom:6`, `blinkHz:2`, `gauge:[30,45,60,75]`, `tapSlack:14`, `shakeTime:1.5`, `body {friction:0.4, restitution:0.05, density:0.001}`
- `themes: {tteok, bread}`. 각 `{id, name, overText, colors, items}`, `items[i]`는 `{name, w, h, color, outline, hull, hole?}`(i = stage−1, 값은 기획서 표). `outline`은 그림용, `hull`은 부딪힘용 볼록한 점 최대 24개. 크루아상은 반달, 도넛은 바깥 원.
- `createWorld(theme): World`. `World.items`는 `Item[]`, `Item`은 `{id, stage, body, touched, over}`
- `addItem(world, stage, x, y, angle = 0): Item`, `removeItem(world, item)`
- `itemPose(item): {x, y, angle}` — 그림 원점(윤곽선 상자의 가운데) 위치
- `stepWorld(world): Array<{stage, x, y}>` — `config.step`만큼 진행. `stage`는 합쳐진 원래 단계
- `itemAt(world, x, y): Item | null` — 정확히 누른 것이 먼저, 없으면 `tapSlack` 안에서 가장 가까운 것

- [ ] **Step 1: 준비.** 새 폴더에 `git init -b main`, 작성자 설정, 빈 `.nojekyll`, `chaltteok-defense/.gitignore` 복사. 이어서 임시 폴더에서 `npm pack matter-js@0.20.0`, 꾸러미의 `build/matter.min.js`와 `LICENSE`를 `vendor/`로 복사. `vendor/package.json`은 `{"type":"commonjs"}`. 루트 `package.json`은 `{"type":"module","private":true,"scripts":{"test":"node --import ./tests/setup.mjs --test"}}`. 브라우저는 일반 `<script>`로 읽어 `globalThis.Matter`를 쓰고, `tests/setup.mjs`는 `createRequire`로 같은 자리에 넣는다.
- [ ] **Step 2: 실패하는 테스트 작성** (`run(world, sec)`은 반복 실행하며 합쳐진 목록을 모으는 도우미)

```js
for (const theme of [themes.tteok, themes.bread]) {
  test(theme.id + ': 10단계 크기와 볼록한 모양', () => {
    assert.equal(theme.items.length, 10);
    let last = 0;
    for (const it of theme.items) {
      assert.ok(it.hull.length <= 24 && Matter.Vertices.isConvex(it.hull.map(([x, y]) => ({ x, y }))));
      const a = polygonArea(it.hull); assert.ok(a > last, it.name); last = a;
    }
  });
  test(theme.id + ': 어느 단계든 바닥에 멈추고 그림과 몸이 맞는다', () => {
    theme.items.forEach((it, i) => {
      const w = createWorld(theme), item = addItem(w, i + 1, 270, 500); run(w, 3);
      const b = item.body.bounds; assert.ok(Math.abs(b.max.y - 855) < 2, it.name);
      assert.ok(item.body.speed < 0.1, it.name); assert.equal(item.touched, true);
      const p = itemPose(item); if (Math.abs(p.angle) < 0.02) assert.ok(Math.abs(p.y - (855 - it.h / 2)) < 3, it.name);
    });
  });
  test(theme.id + ': 섞어 쌓아도 그릇 안', () => {
    const w = createWorld(theme);
    [5, 3, 8, 1, 4, 6, 2, 7, 5, 3].forEach((s, i) => { addItem(w, s, 150 + (i % 3) * 110, 150); run(w, 0.7); });
    run(w, 2);
    for (const { body: { bounds: b } } of w.items) assert.ok(b.min.x > 37 && b.max.x < 503 && b.max.y < 858);
  });
}
test('같은 것 둘은 다음 단계 하나', () => {
  const w = createWorld(themes.tteok); addItem(w, 1, 250, 830); addItem(w, 1, 284, 830);
  assert.deepEqual(run(w, 0.5).map(m => m.stage), [1]); assert.deepEqual(w.items.map(i => i.stage), [2]);
});
test('셋이 닿으면 둘만', () => {
  const w = createWorld(themes.tteok); for (const x of [236, 270, 304]) addItem(w, 1, x, 837);
  assert.equal(stepWorld(w).length, 1); assert.deepEqual(w.items.map(i => i.stage).sort(), [1, 2]);
});
test('10단계 둘은 함께 사라진다', () => {
  const w = createWorld(themes.tteok); addItem(w, 10, 156, 760); addItem(w, 10, 380, 760);
  assert.equal(run(w, 1)[0].stage, 10); assert.equal(w.items.length, 0);
});
test('누른 자리의 것을 찾는다', () => {
  const w = createWorld(themes.bread), a = addItem(w, 7, 270, 700);
  assert.equal(itemAt(w, 270, 700), a); assert.equal(itemAt(w, 100, 300), null);
  const tiny = addItem(w, 1, 100, 500); assert.equal(itemAt(w, 100, 526), tiny); assert.equal(itemAt(w, 100, 540), null);
});
```

- [ ] **Step 3:** `npm test` → FAIL
- [ ] **Step 4: 구현.** 윤곽선은 `docs/preview/mockup-source.html`의 `E, B, H, shell, toast, cres`를 옮긴다. 몸은 `Bodies.fromVertices`(볼록해서 추가 도구가 필요 없음). Matter의 위치는 무게중심이므로 그림 원점과의 차이를 만들 때 저장해 `itemPose`에서 각도만큼 돌려 되돌린다. 벽은 두께 200, 위로 2000. 합치기는 한 걸음 뒤 `engine.pairs.list`의 활성 쌍에서 같은 단계를 가까운 순으로 고르고, 한 걸음에 하나당 한 번. 새것은 가운데에 만들고 벽·바닥 안으로 맞추며 `touched=true`. 10단계 테스트가 두 폭의 합(452 < 460)으로 겨우 닿으므로, 시작 위치에서 닿지 않으면 `x`만 닿게 조정한다.
- [ ] **Step 5:** `npm test` → PASS
- [ ] **Step 6:** `git add . && git commit -m "1단계: 떡·빵 모양과 움직임"`

### Task 2: 점수와 끝나는 규칙

**Files:** Create `src/game.js`; Test `tests/game.test.js`

**Interfaces — Consumes:** Task 1 전부. **Produces:**
- `createGame(theme, rng = Math.random): Game` — `{theme, world, current, next, aimX:270, cooldown:0, score:0, combo:0, comboLeft:0, phase:'play', effects:[], sounds:[], rng, acc:0, dealt:0, topStage:0}`(`dealt`는 뽑은 개수, `topStage`는 이번 판에 만든 가장 높은 단계). `phase`는 `'play' | 'pause' | 'choose' | 'pickItem' | 'target' | 'over'`
- `aim(game, x)`, `drop(game): boolean`, `update(game, dt)`, `inDanger(game): boolean`, `dangerLeft(game): number`(1 → 0, 위험하지 않으면 1), `pause(game)`(`play`일 때만), `resume(game)`
- `pickStage(rng, dealt = Infinity): number`(1~5, `dealt < easyDrops`면 1~3), `mergeScore(stage, combo): number`
- `effects`: `{x, y, points, combo, age}`(0.8초 뒤 삭제). `sounds`: `{name:'drop'|'merge'|'combo'|'over', stage?}`를 쌓고 `main.js`가 비운다.

- [ ] **Step 1: 실패하는 테스트 작성** (`g()`는 `createGame(themes.tteok, () => 0)`, `tick(game, n)`은 1/60초씩 n번)

```js
test('확률 구간', () => assert.deepEqual([0, .299, .3, .6, .8, .92, .999].map(v => pickStage(() => v)), [1, 1, 2, 3, 4, 5, 5]));
test('처음 10개는 1~3단계', () => { for (let i = 0; i < 10; i++) assert.ok(pickStage(() => .999, i) === 3); assert.equal(pickStage(() => .999, 10), 5); });
test('멈추고 잇기', () => { const a = g(); drop(a); pause(a); const y = a.world.items[0].body.position.y; tick(a, 60); assert.equal(a.world.items[0].body.position.y, y); assert.equal(drop(a), false); resume(a); tick(a, 5); assert.ok(a.world.items[0].body.position.y > y); });
test('점수', () => assert.deepEqual([mergeScore(1, 1), mergeScore(1, 2), mergeScore(9, 1), mergeScore(10, 1), mergeScore(10, 9)], [3, 4, 55, 100, 300]));
test('폭만큼 안쪽으로 겨눈다', () => { const a = g(); a.current = 5; aim(a, -999); assert.equal(a.aimX, 110); aim(a, 9999); assert.equal(a.aimX, 430); });
test('다음 것이 넓어도 벽을 넘지 않는다', () => { const a = g(); aim(a, 0); a.next = 5; drop(a); assert.equal(a.current, 5); assert.equal(a.aimX, 110); });
test('0.5초에 하나', () => { const a = g(); assert.equal(drop(a), true); assert.equal(drop(a), false); tick(a, 31); assert.equal(drop(a), true); });
test('연속', () => {
  const a = g(), pair = x => { addItem(a.world, 1, x, 837); addItem(a.world, 1, x + 34, 837); };
  pair(100); tick(a, 3); assert.equal(a.score, 3); pair(350); tick(a, 3); assert.equal(a.score, 7); assert.equal(a.combo, 2);
  tick(a, 70); assert.equal(a.combo, 0);
});
test('선 위에 2초면 끝, 막 떨어뜨린 것은 제외', () => {
  const a = g(); const it = blockAboveLine(a);
  it.touched = false; tick(a, 1); assert.equal(inDanger(a), false);
  it.touched = true; tick(a, 90); assert.equal(inDanger(a), true); assert.ok(Math.abs(dangerLeft(a) - .25) < .03); assert.equal(a.phase, 'play');
  tick(a, 40); assert.equal(a.phase, 'over'); assert.equal(drop(a), false);
});
test('가장 높이 만든 단계', () => { const a = g(); addItem(a.world, 5, 200, 834); addItem(a.world, 5, 338, 834); tick(a, 3); assert.equal(a.topStage, 6); });
test('오래 비워도 0.1초까지만', () => { const a = g(); const it = blockAboveLine(a); it.touched = true; update(a, 600); assert.ok(it.over <= .12); assert.equal(a.phase, 'play'); });
test('고르는 동안 멈춘다', () => { const a = g(); drop(a); const y = a.world.items[0].body.position.y; a.phase = 'choose'; tick(a, 60); assert.equal(a.world.items[0].body.position.y, y); });
```
`blockAboveLine(game)`은 도우미: 8단계를 (270, 200)에 만들고 `Matter.Body.setStatic`으로 고정해 돌려준다. `touched`가 거짓인 채로 두는 검사는 아무것도 닿지 않아야 하므로 다른 것을 놓지 않는다.

- [ ] **Step 2:** `npm test` → FAIL
- [ ] **Step 3: 구현.** `dt`를 `maxDt`로 자르고 `step` 단위로 진행하며, `phase`가 `play`일 때만 흐른다. 선 판정은 `touched && body.bounds.min.y < line`. `mergeScore`: n = stage+1, n(n+1)/2(10단계는 100) × `min(3, 1+0.5*(combo-1))`, 내림.
- [ ] **Step 4:** `npm test` → PASS
- [ ] **Step 5:** `git add src tests && git commit -m "2단계: 점수·연속·끝나는 규칙"`
- [ ] **Step 6: 맛보기 화면.** `index.html`과 `src/playtest.js`에 색칠한 윤곽선, 이름, 점수, 선만 있는 임시 화면을 만든다(떡·빵 바꾸기 버튼, 구석에 버전 글자 `v0.2`). 터치로 조작되고 위 세 크기에서 화면에 맞아야 한다. 작업 폴더의 `.claude/launch.json`에 `bbangtteok`을 추가한다: `python -m http.server 8001 --bind 127.0.0.1 --directory bbangtteok-merge`, 포트 8001. 콘솔 오류 0개를 확인하고 커밋한다.
- [ ] **Step 7: GitHub에 올리기.** 이름이 비어 있는지 다시 보고 `gh repo create ansh925-hub/bbangtteok-merge --public --source . --push`, `gh api -X POST repos/ansh925-hub/bbangtteok-merge/pages -f "source[branch]=main" -f "source[path]=/"`. `game2`는 `gh repo create ansh925-hub/bbangtteok-merge-app --private --source . --push`. 만든 뒤 공개 여부를 `gh repo view --json visibility`로 각각 확인한다. 막히면 우회하지 않고 사용자에게 알린다.
- [ ] **Step 8: 주소 확인.** 브라우저로 `https://ansh925-hub.github.io/bbangtteok-merge/`를 열어 `v0.2`와 콘솔 오류 0개를 확인한다(처음에는 몇 분 걸린다).
- [ ] **Step 9: 멈추고 사용자가 휴대폰으로 해 보게 한다.** 떨어지는 빠르기, 크기, 쌓이는 느낌, 끊김을 묻고 답을 `config.js`와 `themes/`에 반영한다. **사용자가 좋다고 할 때까지 Task 3으로 넘어가지 않는다.**

### Task 3: 특수 스킬

**Files:** Create `src/skills.js`; Modify `src/game.js`(만들 때 `game.skills` 준비, 합칠 때마다 `onMerge` 호출, 흔드는 힘); Test `tests/skills.test.js`

**Interfaces — Consumes:** Task 1·2. **Produces:**
- `SKILLS`: 순서대로 `pick 골라 뽑기`, `remove 쏙 빼기`, `grow 한 단계 업`, `shake 흔들흔들`, `clean 꼬마 정리` — `{id, name, desc}`
- `game.skills`: `{card: id|null, gauge:0, uses:0, active:null|{source,id}, shakeLeft:0, notice:null|{text,age}}`
- `gaugeNeed(skills): number`, `gaugeReady(skills): boolean`, `onMerge(game)`
- `openCard(game)`: 시작 카드 쓰기. `openGauge(game)`: 가득 찼을 때 `choose`로. `chooseSkill(game, id)`: 5장 중 고르기
- `pickSkillStage(game, stage)`, `targetSkill(game, item|null)`, `cancelSkill(game)`

- [ ] **Step 1: 실패하는 테스트 작성** (`withCard(id)`는 카드가 id인 게임)

```js
test('시작 카드는 5개 중 하나', () => assert.deepEqual([0, .2, .4, .6, .8].map(v => createGame(themes.tteok, () => v).skills.card), SKILLS.map(s => s.id)));
test('게이지 30→45→60→75→75, 넘치지 않음', () => {
  const a = g(), seen = [];
  for (let k = 0; k < 5; k++) { seen.push(gaugeNeed(a.skills)); for (let i = 0; i < 99; i++) onMerge(a);
    assert.equal(a.skills.gauge, seen[k]); openGauge(a); chooseSkill(a, 'pick'); pickSkillStage(a, 3); assert.equal(a.skills.gauge, 0); }
  assert.equal(a.next, 3);
  assert.deepEqual(seen, [30, 45, 60, 75, 75]); assert.equal(a.current, 3);
});
test('덜 찼으면 열리지 않는다', () => { const a = g(); onMerge(a); openGauge(a); assert.equal(a.phase, 'play'); });
test('취소와 빈 곳 누르기는 줄지 않는다', () => {
  const a = withCard('remove'); addItem(a.world, 4, 270, 800);
  openCard(a); assert.equal(a.phase, 'target'); targetSkill(a, null); assert.equal(a.phase, 'target');
  cancelSkill(a); assert.equal(a.phase, 'play'); assert.equal(a.skills.card, 'remove'); assert.equal(a.world.items.length, 1);
});
test('쏙 빼기: 하나만 없애고 점수·게이지 그대로', () => {
  const a = withCard('remove'); const it = addItem(a.world, 4, 270, 800); addItem(a.world, 6, 120, 800);
  openCard(a); targetSkill(a, it); assert.deepEqual(a.world.items.map(i => i.stage), [6]);
  assert.equal(a.skills.card, null); assert.equal(a.score, 0); assert.equal(a.skills.gauge, 0); assert.equal(a.phase, 'play');
});
test('한 단계 업: 벽 옆에서도 그릇 안', () => {
  const a = withCard('grow'); const it = addItem(a.world, 7, 116, 807); openCard(a); targetSkill(a, it); tick(a, 60);
  const big = a.world.items[0]; assert.equal(big.stage, 8); assert.equal(a.topStage, 8); assert.ok(big.body.bounds.min.x > 37 && big.body.bounds.max.y < 858);
});
test('한 단계 업: 8단계부터는 안 됨', () => {
  const a = withCard('grow'); const it = addItem(a.world, 8, 150, 790); openCard(a); assert.equal(a.phase, 'play'); assert.equal(a.skills.card, 'grow'); assert.ok(a.skills.notice);
  addItem(a.world, 3, 400, 830); openCard(a); targetSkill(a, it); assert.equal(a.phase, 'target'); assert.equal(a.skills.card, 'grow'); assert.equal(it.stage, 8);
});
test('꼬마 정리: 1~2단계만, 없으면 쓰지 않음', () => {
  const a = withCard('clean'); addItem(a.world, 5, 270, 800); openCard(a); assert.equal(a.skills.card, 'clean'); assert.ok(a.skills.notice);
  addItem(a.world, 1, 100, 800); addItem(a.world, 2, 400, 800); openCard(a); assert.deepEqual(a.world.items.map(i => i.stage), [5]);
});
test('흔들흔들: 움직이지만 그릇 밖으로 안 나감', () => {
  const a = withCard('shake'); [3, 5, 1, 6, 4].forEach((s, i) => addItem(a.world, s, 100 + i * 80, 780)); tick(a, 120);
  const before = a.world.items.map(i => i.body.position.x); openCard(a);
  for (let i = 0; i < 90; i++) { tick(a, 1); for (const { body: { bounds: b } } of a.world.items) assert.ok(b.min.x > 30 && b.max.x < 510 && b.min.y > 215); }
  assert.ok(a.world.items.some((it, i) => Math.abs(it.body.position.x - (before[i] ?? 0)) > 5)); assert.equal(a.phase, 'play');
});
test('스킬을 쓰면 2초를 다시 센다, 끝난 뒤엔 못 씀', () => {
  const a = withCard('pick'); const it = blockAboveLine(a); it.touched = true; tick(a, 100); openCard(a); pickSkillStage(a, 1); assert.equal(it.over, 0);
  a.skills.card = 'pick'; a.phase = 'over'; openCard(a); assert.equal(a.phase, 'over');
});
```

- [ ] **Step 2:** `npm test` → FAIL
- [ ] **Step 3: 구현.** 카드나 게이지는 효과가 실제로 일어난 순간에만 줄인다. `grow`는 제자리에 다음 단계를 만들고 그릇 안으로 맞춘다. `shake`는 0.15초마다 좌우 방향을 바꿔 속도를 더하고 위쪽 속도를 제한한다. 흔들려서 저절로 합쳐진 것은 점수와 게이지에 넣는다. 안내 글은 1.5초 뒤 사라진다.
- [ ] **Step 4:** `npm test` → PASS
- [ ] **Step 5:** `git add src tests && git commit -m "3단계: 시작 카드·게이지·스킬 5개"`

### Task 4: 저장·소리·조작

**Files:** Create `src/storage.js`, `src/sound.js`, `src/input.js`, `assets/sounds/{drop,merge,combo,over}.wav`(`docs/preview/sounds`에서 복사); Test `tests/storage.test.js`, `tests/input.test.js`, `tests/sound.test.js`

**Interfaces — Produces:**
- `loadBest(store, themeId)`, `saveBest(store, themeId, score): number`, `loadMuted(store): boolean`, `saveMuted(store, muted)`. 키 `bbangtteok.best.tteok`, `bbangtteok.best.bread`, `bbangtteok.muted`
- `loadTop(store, themeId): number`, `saveTop(store, themeId, stage): number`(0~10, 키 `bbangtteok.top.<id>`), `loadSeen(store): boolean`, `saveSeen(store)`(첫 판 안내, 키 `bbangtteok.seen`)
- `createSound(audioContext | null): {play({name, stage}), setMuted(b)}`, `mergeRate(stage): number` = 2^((stage−1)/12)
- `createInput(app): {down(x, y), move(x, y), up(x, y), cancel()}`
- `app`: `{screen:'title'|'game', game, buttons:[{id, x, y, w, h}], press(id)}`. `buttons`는 지금 누를 수 있는 것만.

- [ ] **Step 1: 실패하는 테스트 작성**

```js
test('깨진 값·막힌 저장소', () => {
  for (const v of [null, 'abc', '-5', 'Infinity']) assert.equal(loadBest({ getItem: () => v }, 'tteok'), 0);
  const x = { getItem() { throw Error(); }, setItem() { throw Error(); } };
  assert.equal(loadBest(x, 'tteok'), 0); assert.equal(saveBest(x, 'tteok', 50), 50); assert.equal(loadBest(null, 'bread'), 0); assert.equal(loadMuted(x), false); assert.equal(loadSeen(x), false);
  assert.equal(loadTop({ getItem: () => '99' }, 'tteok'), 0);
});
test('떡과 빵 최고 점수는 따로, 높을 때만', () => {
  assert.equal(saveBest(mem, 'tteok', 80), 80); assert.equal(saveBest(mem, 'tteok', 30), 80); assert.equal(loadBest(mem, 'bread'), 0);
});
test('누르고 옮기고 떼면 떨어진다, 취소면 안 떨어진다', () => {
  input.down(100, 400); input.move(300, 400); input.up(300, 400); assert.equal(dropped(app).length, 1);
  tick(app.game, 31); input.down(100, 400); input.cancel(); input.up(100, 400); assert.equal(dropped(app).length, 1);
});
test('버튼은 같은 버튼에서 떼야 눌리고, 떡은 안 떨어진다', () => {
  input.down(60, 920); input.up(60, 920); assert.deepEqual(pressed, ['card']);
  input.down(60, 920); input.up(300, 400); assert.deepEqual(pressed, ['card']); assert.equal(dropped(app).length, 0);
});
test('끝나는 순간 손을 떼도 아무 일 없음', () => {
  input.down(270, 520); app.game.phase = 'over'; app.buttons = [{ id: 'again', x: 170, y: 490, w: 200, h: 60 }]; input.up(270, 520);
  assert.deepEqual(pressed, []); input.down(270, 520); input.up(270, 520); assert.deepEqual(pressed, ['again']);
});
test('소리 장치가 없어도 괜찮다', () => { const s = createSound(null); s.play({ name: 'merge', stage: 3 }); s.setMuted(true); assert.equal(mergeRate(1), 1); assert.equal(mergeRate(13), 2); });
```

- [ ] **Step 2:** `npm test` → FAIL
- [ ] **Step 3: 구현.** `down`에서 누른 버튼이나 "겨누는 중"을 기억하고 `up`에서 그것만 마무리한다. `phase`가 `target`이면 `up`이 `targetSkill(game, itemAt(...))`를 부른다. 소리는 첫 누름 때 켜고(브라우저 규칙), 오류는 조용히 넘긴다.
- [ ] **Step 4:** `npm test` → PASS
- [ ] **Step 5:** `git add src tests assets && git commit -m "4단계: 저장·소리·조작"`

### Task 5: 그림과 화면

**Files:** Create `index.html`, `src/render/items.js`, `src/render/screens.js`, `src/main.js`, `tools/make_font.py`, `assets/fonts/*`; Delete `src/playtest.js`

**Interfaces — Consumes:** 앞의 모두. **Produces:** `drawItem(ctx, theme, stage, x, y, angle, scale = 1)`, `drawApp(ctx, app)`, `layoutButtons(app): Button[]`, `fitView(cssW, cssH, safeTop, safeBottom): {scale, offsetX, viewH, topY, bowlDy, barDy}`; Test `tests/fit.test.js`

- [ ] **Step 0: 화면 맞춤 테스트와 구현.** 폭 540 기준으로 `viewH`는 960~1200. 남는 높이의 절반만큼 그릇을, 전부만큼 아래 줄을 내린다. 이보다 넓은 화면은 가운데에 맞춘다.

```js
test('휴대폰을 꽉 채운다', () => {
  for (const [w, h] of [[360, 640], [375, 812], [412, 915]]) {
    const f = fitView(w, h, 0, 0); assert.ok(Math.abs(f.scale * 540 - w) < 1); assert.ok(Math.abs(f.scale * f.viewH - h) < 1);
    assert.ok(f.barDy >= f.bowlDy && f.bowlDy >= 0);
  }
});
test('카메라 구멍과 아래 막대를 피한다', () => { const f = fitView(375, 812, 47, 34); assert.ok(f.topY * f.scale >= 47); assert.ok((f.barDy + 954) * f.scale <= 812 - 34 + 1); });
test('넓은 화면은 가운데', () => { const f = fitView(1280, 800, 0, 0); assert.ok(f.offsetX > 300); assert.ok(f.scale * 960 <= 801); });
```
- [ ] **Step 1: 그림.** `mockup-source.html`의 `item`, `face`와 그릇·배경 그리기를 옮긴다. 색은 기획서의 "색 구분"을 따른다. 움직임이 끊기지 않게 단계별 그림을 미리 한 번 그려 두고 복사한다.
- [ ] **Step 2: 화면.** 배치는 예상 화면을 따르되 아래 줄은 기획서의 새 규칙대로 한다.
  - 시작: 제목 "이게머지? 빵떡이지!", 떡·빵 카드에 최고 점수와 "8단계 쑥떡"(없으면 생략), 소리 버튼
  - 게임 위: 점수, 최고 점수, 다음, 일시정지
  - 일시정지: "계속하기", "다시 하기", "처음으로", 소리, 1~10단계 순서표(5개씩 두 줄, 그림과 이름, 모두 같은 칸 크기)
  - 위험: 선이 `blinkHz`로 빨갛게 깜빡이고 선 위에 `dangerLeft` 막대
  - 첫 판 안내 두 마디와 6단계부터의 "처음 만들었어요! <이름>"(기획서 문구 그대로)
  - 게임 아래(y 888~954에 `barDy`를 더함): 왼쪽 시작 카드(x 20, 폭 110, 쓰면 "사용함"), 오른쪽 게이지(x 142, 폭 378, "스킬 12/30"). 가득 차면 "스킬 고르기!" 버튼. `inDanger`면 쓸 수 있는 것이 반짝임
  - 고르기: 어두운 덮개 위에 카드 5장(이름과 한 줄 설명), "취소"
  - 골라 뽑기: 1~5단계 다섯 칸, "취소". 대상 고르기: "빼고 싶은 것을 눌러 주세요" / "키우고 싶은 것을 눌러 주세요", "취소"
  - 끝: 버전별 문구, 점수, 최고 점수(새 기록이면 "새 기록!"), "다시 하기", "처음으로"
- [ ] **Step 3: 연결.** `fitView`로 맞추고(높이는 `100dvh`, 안전 영역은 `env(safe-area-inset-*)`), 누른 곳은 같은 값으로 게임 좌표로 되돌린다. 누르는 범위는 44 CSS픽셀 이상(보이는 크기보다 넓힘). `touch-action: none`, `overscroll-behavior: none`, `user-select: none`, 뒤로 가기는 `popstate`로 기획서 순서대로, 가로면 "세로로 돌려 주세요"와 함께 `pause`, 선명도 배율 최대 2, `setPointerCapture`로 첫 손가락만. `<title>`은 정식 이름, `apple-mobile-web-app-title`은 `빵떡머지`. 끝나는 순간과 일시정지에서 "다시 하기"·"처음으로"로 나갈 때 `saveBest`와 `saveTop`. 이 두 버튼은 첫 누름에 글자가 "한 번 더 누르면 끝나요"로 바뀌고 두 번째에 실행한다. `visibilitychange`로 숨겨지면 `pause(game)`과 소리 멈춤. 멈춘 동안에는 바뀐 것이 있을 때만 그린다. `?debug`일 때만 `window.__app`.
- [ ] **Step 4: 글꼴.** `chaltteok-defense/tools/make_font.py`와 글꼴 `LICENSE.txt`를 복사해, 승인을 받은 뒤 `python tools/make_font.py` 실행. 끝에 `완료`가 나와야 한다.
- [ ] **Step 5: 브라우저 확인.** 콘솔 오류 0개. 떡·빵 각각 떨어뜨리기, 합치기, 끝, 다시 하기, 처음으로. 스킬 5개를 카드와 게이지로 각각 사용·취소. 새로고침 뒤 최고 점수. 소리 끄기. 일시정지 세 버튼과 순서표, 도중에 나가도 최고 점수가 남는지, 다른 탭에 갔다 오면 멈춰 있는지, 첫 판 안내가 한 번만 나오는지. 뒤로 가기 순서와 가로 안내. 360×640, 375×812, 412×915 화면 사진. PC 크기는 가운데에 나오는지만.
- [ ] **Step 6:** `npm test` → PASS, `git add . && git commit -m "5단계: 그림과 화면"`, push, 주소에서 새 버전 글자를 확인하고 사용자에게 휴대폰 확인을 부탁한다

### Task 6: 난이도 확인과 마무리

**Files:** Create `tools/simulate.mjs`, `README.md`; Modify `src/config.js`, `src/themes/*`(필요할 때 수치만)

- [ ] **Step 1: 자동 플레이.** `node --import ./tests/setup.mjs tools/simulate.mjs`가 떡·빵을 20판씩, 1.5초마다 "같은 단계가 맨 위에 보이는 곳, 없으면 가장 낮은 곳"에 떨어뜨리고 평균 시간·점수·합친 횟수·찬 게이지 수를 출력한다. 두 버전을 동시에 돌려 1분 안에 끝낸다. 스킬은 게이지가 차면 쏙 빼기로 가장 작은 것을 없앤다.
- [ ] **Step 2: 조절.** 목표는 한 판 3~5분, 게이지 2~3번, 두 버전 평균 시간 차이 25% 이내. 벗어나면 `config.gauge`와 단계 크기만 고친다(단계별 넓이 순서는 유지). 사람의 결과와 다를 수 있으니 전후 수치를 그대로 사용자에게 알린다.
- [ ] **Step 3: `README.md`.** 규칙, 스킬, 실행법(http://localhost:8001), 테스트, 수치 바꾸는 곳, 가져온 것(Matter.js MIT, 주아체 OFL).
- [ ] **Step 4:** `npm test` → PASS, 브라우저로 한 판씩 다시 확인, `git add . && git commit -m "6단계: 난이도 조절"`, push

### Task 7: 설치와 앱 배포 준비

**Files:** 공개 폴더에 Create `manifest.webmanifest`, `sw.js`, `privacy.html`, `assets/icons/{icon-192,icon-512,apple-touch-icon}.png`, `tools/make_icons.py`; `game2`에 Create `README.md`, `store/listing.md`, `store/release-steps.md`; Test `tests/pwa.test.js`

- [ ] **Step 1: 실패하는 테스트.** `manifest`의 `name`은 `이게머지? 빵떡이지!`, `short_name`은 `빵떡머지`, `display`는 `standalone`, `orientation`은 `portrait`, `start_url`·`scope`는 `./`. `sw.js`의 저장 목록이 `index.html`, `src/**`, `vendor/matter.min.js`, `assets/**`의 실제 파일과 정확히 같다.
- [ ] **Step 2: 구현.** 아이콘은 찹쌀떡과 식빵이 나란히 있는 얼굴 그림(가운데 80% 안). `sw.js`는 **인터넷이 되면 새것 먼저**, 안 되면 저장한 것(고친 내용이 휴대폰에 늦게 보이는 일을 막음). `privacy.html`은 "정보를 모으지 않고, 점수는 이 기기에만 저장돼요"와 가져온 것(Matter.js MIT, 주아체 OFL). 개인 이메일은 넣지 않는다.
- [ ] **Step 3: 배포 문서.** `chaltteok-defense/docs`의 앱 만들기와 출시 순서를 빵떡머지에 맞게 고쳐 `game2/store/`에 둔다. 패키지 이름은 제안값 `com.bbangtteok.merge`, 확정은 사용자에게 다시 묻는다고 적는다. `ansh925-hub.github.io`는 이번에 고치지 않는다.
- [ ] **Step 4: 확인.** `npm test` → PASS. 올린 주소를 한 번 연 뒤 네트워크를 끄고 다시 열어도 시작되는지, 콘솔 오류 0개인지 본다.
- [ ] **Step 5:** 두 저장소에 각각 커밋하고 push. `git commit -m "7단계: 설치와 앱 배포 준비"`. 사용자에게 휴대폰 홈 화면 추가를 부탁한다.
- [ ] **Step 6: 전체 검토.** 새 검토자가 공개 저장소 전체를 한 번 살펴보고, 진짜 문제만 고쳐 다시 올린다.
