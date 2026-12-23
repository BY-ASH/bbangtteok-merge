# 이게머지? 빵떡이지! (빵떡머지)

같은 떡, 같은 빵을 붙여서 점점 크게 만드는 한 손 퍼즐이에요. 휴대폰에 맞춰 만들었어요.

**바로 해 보기:** https://ansh925-hub.github.io/bbangtteok-merge/

## 하는 법

1. 시작 화면에서 **떡 버전**이나 **빵 버전**을 골라요.
2. 손가락으로 좌우로 옮기고, 손을 떼면 떨어져요.
3. 같은 것끼리 닿으면 합쳐져서 한 단계 커져요. 10단계까지 있어요.
4. 빨간 점선 위에 2초 넘게 쌓여 있으면 끝나요.

막힐 때는 스킬을 써요. 시작할 때 카드 한 장을 받고, 합치다 보면 게이지가 차서 다섯 가지 중 하나를 고를 수 있어요.

## 홈 화면에 앱처럼 넣기

- **안드로이드(Chrome):** 오른쪽 위 ⋮ → "홈 화면에 추가"
- **아이폰(Safari):** 공유 버튼 → "홈 화면에 추가"

한 번 열어 두면 인터넷이 없어도 할 수 있어요.

## 고치고 싶을 때

| 파일 | 하는 일 |
|---|---|
| `src/config.js` | 크기, 빠르기, 점수, 게이지 같은 모든 숫자 |
| `src/themes/` | 떡·빵 이름과 색 |
| `src/world.js`, `src/game.js`, `src/skills.js` | 움직임, 규칙, 스킬 |
| `src/render/`, `src/ui.js`, `style.css` | 화면 그리기, 버튼과 창 |
| `src/fx.js` | 부스러기, 통통 튀기, 표정 |
| `src/main.js` | 모두 이어 주는 곳 |
| `src/compat.js` | 오래된 휴대폰에 없는 기능 채우기 |

설치할 것은 없어요. 내 컴퓨터에서 열려면 이 폴더에서 `python -m http.server 8001`을 실행하고 http://localhost:8001 을 열어요.

고친 뒤에는 아래 순서로 확인해요. (Node.js 22 이상)

```
npm run sw    # 인터넷 없이 열기 파일 새로 만들기
npm test      # 자동 검사
```

새 글자를 썼다면 먼저 `python tools/make_font.py`로 글꼴을 다시 만들어요.

## 가져다 쓴 것

- [Matter.js](https://github.com/liabru/matter-js) — MIT 라이선스 (`vendor/`)
- [주아체](https://fonts.google.com/specimen/Jua) — SIL Open Font License 1.1 (`assets/fonts/`)

[개인정보 안내](https://ansh925-hub.github.io/bbangtteok-merge/privacy.html)

## 기획과 출시 자료

| 어디 | 무엇 |
|---|---|
| `docs/superpowers/specs/` | 기획서 |
| `docs/superpowers/plans/`, `progress.md` | 작업 계획과 진행 기록 |
| `docs/preview/art-v2/` | 떡·빵 그림과 아이콘 원본 |
| `store/` | 스토어 글, 그림, 앱으로 내는 순서 |

앱 서명 키와 비밀번호는 저장소에 넣지 않아요.
