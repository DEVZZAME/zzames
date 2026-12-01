# zzames portfolio

개인 포트폴리오 사이트입니다. `Next.js + TypeScript + Tailwind CSS + Prisma + MariaDB` 조합으로 구성되어 있고, 공개 포트폴리오 페이지와 관리자 콘텐츠 입력 화면을 포함합니다.

## Local development

1. `.env.local`에 MariaDB 접속 정보와 관리자 계정을 설정합니다.
2. 의존성을 설치합니다.
3. Prisma 스키마를 DB에 반영합니다.
4. 개발 서버를 실행합니다.

```bash
npm install
npm run prisma:generate
npx prisma db push
npm run prisma:seed
npm run dev
```

## Environment variables

필수 환경변수:

```env
DATABASE_ENABLED="true"
DATABASE_URL="mysql://USER:PASSWORD@127.0.0.1:3306/zzames"
NEXTAUTH_SECRET="replace-this-secret"
NEXTAUTH_URL="http://localhost:3000"
ADMIN_EMAIL="dev.zzame@gmail.com"
ADMIN_PASSWORD="replace-this-password"
```

`.env*` 파일은 Git에 포함하지 않습니다.

## Deployment notes

- 프로덕션 환경에서는 `DATABASE_URL`, `NEXTAUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`를 배포 플랫폼의 secret 관리 기능으로 주입합니다.
- `DATABASE_ENABLED`는 운영 DB 연결이 준비된 환경에서만 `true`로 설정합니다.
- 사이트 메타데이터는 `app/layout.tsx`, `app/sitemap.ts`, `app/robots.ts`, `app/opengraph-image.tsx`에서 관리합니다.
- `next.config.ts`는 `output: "standalone"`으로 설정되어 있어 컨테이너 기반 배포에도 대응합니다.
- EC2 배포 절차는 [EC2-DEPLOY.md](./EC2-DEPLOY.md)를 참고합니다.
- PM2 실행 설정은 [ecosystem.config.js](./ecosystem.config.js), Nginx 샘플은 [deploy.nginx.conf](./deploy.nginx.conf)에 있습니다.
- GitHub Actions CI/CD는 [.github/workflows/ci.yml](./.github/workflows/ci.yml), [.github/workflows/deploy.yml](./.github/workflows/deploy.yml), [scripts/deploy-remote.sh](./scripts/deploy-remote.sh)에 있습니다.

## Interactive exhibition

홈은 Three.js 기반의 3D 전시 공간입니다. `/works`는 동일한 공간의 작품 앞으로 카메라를 이동하며, `/about`에서 소개·경력·기술을 확인합니다. 기존 내용은 유지하며, `/projects/[slug]` 상세 링크도 같은 전시 공간에서 열립니다. 이전 홈 화면은 `/archive`에 남아 있습니다.

- EXPLORE: 방향키 / WASD 이동, Space 최대 3단 점프 / 두 번째·세 번째 점프는 공중제비, 방향키 / WASD 같은 방향을 300ms 안에 두 번 눌러 유지하면 부스터, Shift 빠르게 이동, 드래그 시점, 휠 확대·축소
- 한글 입력 상태에서도 물리 WASD 키로 이동합니다. 버튼에 초점이 있어도 이동하며, 브라우저 초점을 잃으면 입력을 해제합니다.
- 작품 클릭: 거리와 관계없이 즉시 큰 홀로그램으로 열기. E: 화면에 보이는 가까운 작품 열기(24 단위 범위, 포인터 아래 작품 우선). 낮은 화단·벤치는 점프로 넘거나 위에 착지할 수 있습니다.
- WORKS: 좌우 방향키 / A·D / 이전·다음 / 휠 / 모바일 가로 스와이프로 작품 전환
- INFO: 기존 프로젝트 원문. Esc로 닫기. `/works?project=2&info=1`처럼 직접 접근할 수 있습니다.
- 시스템 모션 감소 설정과 애니메이션 정지를 지원합니다.

장면·카메라·이동은 `lib/exhibition/world.ts`, 작품은 `artworks.ts`, 건축물은 `museum.ts`, 공간·포탈 위치는 `museum-layout.ts`, 고양이는 `cat.ts`, 점프는 `jump.ts`, 원문은 `components/gallery-content.tsx`에서 관리합니다.

검증: `npm run build`, `npm run lint`, `node --test lib/exhibition/*.test.mjs` (Node 22.18 이상).

밝은 야외 미술관은 석조 Courtyard / 초록색 Glasshouse / 해안 Harbor로 구성됩니다. 맵마다 건축, 바닥, 배경, 미니맵과 점프 경로가 다릅니다. `Map & travel`로 바로 이동하거나 아치 문을 클릭해 걸어가면 다른 공간으로 이동합니다. `Find a project`는 장애물을 피해 해당 작품까지 안내합니다. 기본 이동 속도는 6.5, 달리기는 9.2, 더블탭 부스터는 13입니다. 방향키를 놓으면 부스터가 해제되고, 화면 전환·모달·포커스 해제 시에도 입력이 초기화됩니다. 바닥은 무광 단일 표면이며 반사·물결·발광 애니메이션을 사용하지 않습니다.

- YOUR CAT: 민쵸 / 플라 / 프링 / 페퍼 / 던이 순서. 사진의 3번 / 1번 / 5번 / 2번 / 4번에 대응하며 이름만 표시. 얼굴 마스크, 이마·볼·몸·꼬리 줄무늬, 눈, 비대칭 흰 입가, 가슴 무늬와 체형을 반영합니다. 선택할 때 카메라가 가까워지며 기기에 저장됩니다. 이전 품종 선택 값도 새 캐릭터로 이관됩니다.
- 각 공간에서 생선 4개, 츄르 2개, 움직이는 장난감 쥐 1개를 찾습니다(총 21개). 높이와 거리가 맞아야 수집되며, 높은 간식에는 점프가 필요합니다. 수집 현황도 저장됩니다. 실뭉치는 몸으로 밀어 굴릴 수 있습니다.
- 고양이 외형은 `cat-breeds.ts`, 부스터 입력은 `boost.ts`, 수집·장난감 동작은 `play.ts`, 아이템·발판 배치는 `play-layout.ts`에서 관리합니다.
- Things to do: 상자 착용, 비밀 통로, 지붕 달리기, 햇볕 자리까지 자동 이동합니다. 월드의 상자·자리도 직접 클릭하거나 가까이서 E로 사용합니다. X는 상자 벗기, 낮잠 중 이동·점프·E는 깨우기입니다. 가만히 있으면 그루밍·기지개를 켭니다.
- 비밀 상자는 Courtyard의 Sunroom 옥상으로 연결되며 옥상의 상자로 복귀합니다. Harbor의 Rooftop run은 5개 링에 순서대로 착지하는 코스입니다. 미니맵에 다음 링을 표시하며 최고 기록은 `zzame-rooftop-best`에 저장합니다. WORKS/ABOUT·상세 화면·고양이 선택·일시정지 중 타이머는 멈춥니다.
- 놀이 위치와 높이는 `adventure-layout.ts`, 오브젝트는 `adventure-world.ts`, 기록·체크포인트는 `race.ts`에서 관리합니다. `node --test lib/exhibition/*.test.mjs`로 기존 이동과 새 코스의 실제 점프 도달 가능성을 확인합니다.
