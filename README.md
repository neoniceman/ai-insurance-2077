# AI Insurance 2077 — NeoShield

서기 2077년, 미래 보험회사 **NeoShield Insurance**의 최고 AI 운영자가 되어
도시의 위험을 예측하고 고객을 보호하며 회사를 은하 최대 보험 네트워크로 키우는
**SF 경영 시뮬레이션 / 타이쿤** 게임입니다.

## ▶ 웹에서 플레이

- **게임:** https://neoniceman.github.io/ai-insurance-2077/
- **스토리 · 게임 방법 안내:** https://neoniceman.github.io/ai-insurance-2077/guide.html

## 주요 특징

- 🛡 **HTML5 / SVG 벡터** 기반 — 모든 그래픽·아이콘·연출을 자체 생성 (외부 IP 미사용)
- 🔊 **WebAudio**로 합성한 경쾌한 전자 효과음
- 👥 4종 고객(인간·사이보그·로봇·우주여행객), 4분야 사고, 5단계 성장
- 🔬 연구 트리 · 랜덤 이벤트 · 최종 보스 **Singularity Crisis** · 4가지 엔딩
- 💾 **LocalStorage** 자동 저장 / 이어하기
- 📱 모바일·PC 반응형, 오브젝트 풀링 등 성능 최적화
- 🧩 **데이터 기반 설계** — 신규 고객/사고/상품/연구 추가가 쉬운 구조

## 로컬에서 실행

빌드 단계가 없는 정적 사이트입니다. 저장소를 받은 뒤 간단한 정적 서버만 띄우면 됩니다.

```bash
python3 -m http.server 8080
# http://localhost:8080 접속
```

## 구조

```
index.html        게임 화면
guide.html        스토리 · 게임 방법 안내
css/style.css     스타일 (밝은 캐주얼 사이버펑크, 반응형)
js/data.js        데이터 레이어 (고객·사고·연구·이벤트·단계)
js/svg.js         SVG 에셋 생성 (아이콘·캐릭터·도시 배경)
js/audio.js       WebAudio 효과음
js/game.js        게임 엔진 (시뮬레이션·상태·저장)
js/ui.js          렌더링·오브젝트 풀링
js/main.js        부트스트랩·이벤트 연결
js/guide.js       안내 페이지 렌더링
```
