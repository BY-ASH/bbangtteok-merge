// 게임의 모든 수치. 느낌을 바꾸고 싶으면 여기만 고쳐요.
export const config = {
  view: { w: 540, h: 960, maxH: 1200 },
  bowl: { left: 40, right: 500, floor: 855, line: 215 },
  dropY: 150,
  gravity: 1.6,
  step: 1 / 60,
  maxDt: 0.1,           // 한 번에 흐를 수 있는 가장 긴 시간(초)
  cooldown: 0.5,        // 떨어뜨린 뒤 쉬는 시간(초)
  overTime: 2,          // 선 위에 이만큼 있으면 끝(초)
  comboTime: 1,
  comboStep: 0.5,
  comboMax: 3,
  finalBonus: 100,      // 10단계 둘이 만났을 때 점수
  dropWeights: [30, 30, 20, 12, 8],
  easyDrops: 10,        // 처음 이만큼은
  easyMaxStage: 3,      // 이 단계까지만 나와요
  growMaxStage: 7,
  celebrateFrom: 6,
  blinkHz: 2,
  gauge: [30, 45, 60, 75],
  tapSlack: 14,
  shakeTime: 1.5,
  effectTime: 0.8,
  body: { friction: 0.4, restitution: 0.05, density: 0.001 },
};
