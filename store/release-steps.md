# 앱으로 내는 순서

앱 파일은 **개인 인터넷(집)** 에서 만들어요. 이 문서에 비밀번호나 서명 키를 적지 마세요.

## 정한 것
- 패키지 이름: **`com.bbangtteok.merge`** (2026-12-23 사용자 확정). 출시한 뒤에는 못 바꿔요.

## 1. 앱 파일 만들기
1. https://www.pwabuilder.com 에서 `https://ansh925-hub.github.io/bbangtteok-merge/` 를 넣고 **Start**
2. **Package For Stores** → Google Play → **Package ID** 를 `com.bbangtteok.merge` 로 바꾸기
3. 확인: Start URL `/bbangtteok-merge/`, App name `이게머지? 빵떡이지!`, Short name `빵떡머지`, Signing key 는 New
4. ZIP 받기. `.apk`는 시험용, `.aab`는 스토어에 올리는 파일이에요.

## 2. 서명 키 보관 (가장 중요)
- `signing.keystore`와 `signing-key-info.txt`를 두 곳 이상(개인 USB 등)에 보관해요. GitHub나 채팅에는 절대 올리지 않아요.
- 다음에 고친 앱을 올릴 때도 같은 키가 필요해요.

## 3. 주소창 없애기
- ZIP 안 `assetlinks.json` 내용을 `ansh925-hub.github.io` 저장소의 `.well-known/assetlinks.json`에 **더해요**.
- 그 파일에는 찰떡방위대 내용도 있어요. 지우지 말고 목록에 한 개를 추가해요.

## 4. 휴대폰에서 확인
- [ ] 주소창이 안 보이고, 아이콘과 이름이 맞다
- [ ] 세로로 고정되고, 소리와 진동이 된다
- [ ] 뒤로 가기: 게임 중에는 멈추고, 한 번 더 누르면 처음 화면
- [ ] 비행기 모드에서도 열리고, 껐다 켜도 하던 판과 점수가 남아 있다

## 5. 스토어에 올리기
1. Play Console 개발자 계정 만들기(등록비, 신원 확인). 개인 계정의 비공개 테스트 조건은 그때 콘솔 안내로 확인해요.
2. `listing.md` 내용, 콘텐츠 등급 설문, 데이터 보안 양식, 개인정보 안내 주소 넣기
3. 비공개 테스트 → 출시 신청
4. 콘솔 "앱 무결성"의 SHA-256 지문도 `assetlinks.json`에 추가하기
