# toa-lab

Tower Lab · 모험의 탑 연구소는 쿠키런: 모험의 탑 플레이어를 위한 비공식 팬 제작 분석 도구입니다. 게임사와 무관하며 계정 연결이나 서버 저장 없이 동작합니다.

## 웹에서 바로 사용하기

[Tower Lab 열기](https://galler-ist.github.io/toa-lab/) · [빙고 계산기 바로가기](https://galler-ist.github.io/toa-lab/bingo/)

PC와 모바일 브라우저에서 설치 없이 이용할 수 있습니다.

홈에서 **빙고 이벤트**를 엽니다. 왼쪽 위 1번부터 오른쪽 아래 25번까지 판의 위치를 기준으로 입력합니다.
내가 고른 칸과 게임이 뽑은 칸을 순서대로 누르거나, 각 번호를 입력하고 Enter를 누릅니다. 매 두 칸마다 추천과 후보별 확률이 갱신됩니다.
실수하면 한 칸 취소를 사용합니다. 판 초기화, 화면 이탈 또는 새로고침 시 기록이 지워집니다.
시즈나이트 강화와 장비 세팅은 규칙 확인 전까지 준비 중입니다.

## 빙고 분석

기획자 확인 규칙 v1 기준으로 빈 5×5 판에서 내 선택과 남은 칸 균등 추첨을 8회 반복합니다. 4빙고 후에도 16칸까지 계속합니다.
가로 5줄, 세로 5줄, 대각선 2줄을 세며 4줄 이상이면 최대 보상입니다.
각 칸의 수치는 지금 그 칸을 고르고 이후 결과에 맞춰 최선의 선택을 계속했을 때의 최종 확률입니다.
4줄 이상 확률이 같은 경우에만 3줄 이상 확률로 비교하고 둘 다 같으면 모두 추천합니다. 3줄 이상에는 4줄 이상도 포함됩니다.

src/features/bingo/solver.ts는 선택된 칸 집합을 비트마스크로 나타내고 16칸에서부터 역순으로 계산합니다.
게임 차례에는 가능한 결과별 성공 경로 수를 더하고, 내 차례에는 두 목표의 성공 경로 수를 순서대로 비교해 최선의 쌍을 사용합니다.
같은 깊이에서는 전체 추첨 경로 수가 같아 정수 비교가 가능합니다. 빈 판의 분모는 24×22×20×18×16×14×12×10입니다.
표시 단계에서만 반올림합니다. 무작위 시뮬레이션을 사용하지 않습니다.

npm run dev와 npm run build는 Node 24에서 scripts/openings.mjs로 첫 세 차례의 후보 55,455개를 계산합니다.
생성된 public/openings/v1-8.json은 빌드에 포함되고 Git에서는 제외됩니다. 이후에는 Web Worker에서 남은 칸만 계산합니다.

## 개발자용 실행 및 검증

코드를 수정할 때만 Node.js 24와 npm이 필요합니다.

```sh
npm ci
npm run dev
```

검증 명령은 다음과 같습니다.

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run preview
```

PR과 master 푸시에서 CI가 설치부터 빌드까지 실행합니다.

## 구조와 설계

- Vite의 기본 경로는 /toa-lab/입니다. 빌드 후 scripts/pages.mjs가 도구별 디렉터리에 index.html을 생성해 직접 접속과 새로고침을 지원합니다. 이전 해시 링크도 새 주소로 연결됩니다.
- src/features/tools.ts에 도구별 안내와 경로를 모았습니다. 실제 게임 데이터는 검증 후 출처·버전·기준일과 함께 별도 모듈로 추가합니다.
- src/features/bingo에서 Advisor.tsx와 MoveInput.tsx가 화면과 입력을 담당하고 domain.ts와 solver.ts가 계산을 담당합니다.
- src/style.css와 직접 제작한 src/sky.svg, public/icon.svg를 사용합니다. 아이콘은 Lucide를 사용합니다.
- .github/workflows에서 PR 검증과 master 배포를 관리합니다.

## GitHub Pages 배포

공개 저장소의 PR에서는 CI만 실행합니다. master에 푸시하거나 병합하면 Pages가 설치, 린트, 타입 검사, 테스트, 빌드를 통과한 뒤 자동 배포합니다.
필요하면 Actions → Pages → Run workflow에서 master로 다시 실행할 수 있습니다. Settings → Pages의 Source는 GitHub Actions를 사용합니다.
배포 후 [빙고 화면](https://galler-ist.github.io/toa-lab/bingo/)에서 첫 추천과 직접 접속을 확인합니다.

[요구사항과 필요한 게임 자료](docs/PRODUCT_REQUIREMENTS.md) · [변경 및 검증 기록](docs/CHANGELOG.md)
