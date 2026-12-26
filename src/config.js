// 게임의 모든 수치. 느낌을 바꾸고 싶으면 여기만 고쳐요.
export const config = {
  view: { w: 540, h: 960, maxH: 1200 },
  bowl: { left: 40, right: 500, floor: 855, line: 215 },
  itemScale: { tteok: 1.35, bread: 1.22 }, // 떡·빵 크기 배율. 키우면 그릇이 빨리 차서 어려워져요
  itemTune: { tteok: {}, bread: { 4: 0.92, 6: 1.07 } }, // 단계마다 따로 더하는 배율. 크루아상은 조금 작게, 단팥빵은 조금 크게
  dropY: 156,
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
  gauge: [30, 40, 50, 60], // 스킬 게이지에 필요한 합치기 횟수(쓸 때마다 다음 칸)
  tapSlack: 14,         // 살짝 빗나간 누름을 봐주는 거리
  shakeTime: 1.5,
  shake: { beat: 0.15, speed: 7, lift: 5 }, // 방향을 바꾸는 간격(초), 옆으로 미는 힘, 띄우는 힘
  noticeTime: 1.5,
  effectTime: 0.8,
  body: { friction: 0.4, restitution: 0.05, density: 0.001 },
};
