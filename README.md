# toa-lab

Tower Lab · 모험의 탑 연구소는 쿠키런: 모험의 탑 플레이어를 위한 비공식 팬 제작 분석 도구입니다. 게임사와 무관하며 계정 연결이나 서버 저장 없이 동작합니다.

## 실행

Node.js 24와 npm을 설치한 뒤 저장소 루트에서 실행합니다.

```sh
npm ci
npm run dev
```

터미널의 로컬 주소를 엽니다. 기본 주소는 http://localhost:5173/ 입니다.
홈의 카드에서 시즈나이트 강화, 빙고 이벤트, 장비 세팅의 목적과 필요한 데이터를 확인합니다.
게임 분석은 모두 준비 중입니다. 빙고 이벤트의 일반 예시에서만 칸을 클릭하거나 Tab으로 이동한 뒤 Space로 선택·해제할 수 있습니다.
가로 5줄, 세로 5줄, 대각선 2줄 중 다섯 칸을 모두 선택한 줄만 셉니다. 자동 선택 칸은 없으며 초기화, 화면 이탈 또는 새로고침 시 선택이 사라집니다. 실제 이벤트 확률이나 추천을 제공하지 않습니다.

## 검증 및 미리보기

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run preview
```

미리보기 기본 주소는 http://localhost:4173/ 입니다. PR과 master 푸시에서 CI가 설치부터 빌드까지 실행합니다.

## 구조와 설계

- src/main.tsx에서 공통 화면과 해시 이동을 처리합니다. Vite 상대 경로와 해시를 사용해 정적 호스팅에서도 별도 서버 설정 없이 /toa-lab/#/bingo 같은 링크를 새로고침할 수 있습니다.
- src/features/tools.ts에 도구별 안내와 경로를 모았습니다. 실제 게임 데이터는 검증 후 출처·버전·기준일과 함께 별도 모듈로 추가합니다.
- src/features/bingo에서 Demo.tsx와 순수 계산 함수 domain.ts를 분리해 브라우저 없이 줄 수를 검증합니다. 테스트는 src/features/tools.test.ts에 있습니다.
- src/style.css와 직접 제작한 src/sky.svg, public/icon.svg를 사용합니다. 아이콘은 Lucide를 사용합니다.
- .github/workflows에 자동 검증과 수동 배포를 분리했습니다.

## 선택적 GitHub Pages 배포

현재 비공개 저장소를 유지합니다. 소유자가 비공개 저장소의 Pages 지원 요금제와 사이트 공개 범위, 비용을 확인하고 승인할 때까지 배포하지 않습니다.
승인 후 워크플로가 master에 반영되면 Settings → Pages에서 GitHub Actions를 선택하고 Actions → Manual Pages → Run workflow에서 master를 선택합니다. 배포 후 /toa-lab/ 및 세 상세 링크의 직접 접속을 점검합니다.

[요구사항과 필요한 게임 자료](docs/PRODUCT_REQUIREMENTS.md) · [변경 및 검증 기록](docs/CHANGELOG.md)
