# Cardfolio 구현 진행 및 완료 내역 (Implementation Log)

본 문서는 Cardfolio 프로젝트의 로드맵 단계별 구현 작업 내역과 주요 변경 사항을 기록하는 작업 로그입니다. 새로운 기능 구현 완료 시마다 업데이트합니다.

---

## 로드맵 1단계: 기반 구축 및 카드 메타데이터 생성 (완료)

- **React + TypeScript + Vite 프로젝트 구성**
  - Vite 기반의 React 19 + TypeScript SPA 프로젝트 스캐폴딩
  - 절대 경로 별칭(`@/*`) 설정 및 타입 체크 스크립트(`npm run typecheck`) 구성
- **카드 이미지 및 데이터 파이프라인 구성**
  - `images/` 디렉터리 내 20개 부스터팩, 총 2,370장의 WebP 이미지 파일 연동
  - `scripts/build-card-data.ts` 스크립트를 작성하여 이미지 디렉터리 구조를 분석하고 `src/data/cards.json` 메타데이터 자동 생성
  - Vite 커스텀 플러그인(`cardfolio-images`)을 통해 개발 서버(`/images/...`) 프록시 및 프로덕션 빌드 복사(`dist/images`) 구현

---

## 로드맵 2단계: 부스터팩 선택, 카드 그리드, 이미지 표시 (완료)

- **7대 시리즈 부스터팩 카테고리 정렬 및 셀렉터**
  - 공식 사이트 분류 및 사용자 지정 순서에 맞춘 7대 카테고리 그룹화 유틸리티(`src/utils/packCategories.ts`) 구현
    1. 아이돌마스터
    2. 아이돌마스터 신데렐라 걸즈
    3. 아이돌마스터 밀리언라이브
    4. 아이돌마스터 SIDE M
    5. 아이돌마스터 샤이니 컬러즈
    6. 학원 아이돌마스터
    7. 프리미엄 팩 시리즈
  - `<optgroup>` 기반의 드롭다운 선택기(`PackSelector.tsx`) 구현
- **반응형 카드 그리드 및 지연 로딩**
  - 카드 타일 내 파일명이나 불필요한 텍스트 없이 순수 카드 이미지만 렌더링하도록 UI 구성 (`CardTile.tsx`, `CardGrid.tsx`)
  - TCG 카드 표준 종횡비(5:7, 0.714) 적용 및 이미지 스켈레톤 로딩/에러 처리
  - 브라우저 너비에 따라 열 수가 자동으로 조절되는 반응형 CSS Grid 구축
- **라이트박스 모달 확대 뷰어**
  - 카드 클릭 시 고화질 원본 비율을 감상할 수 있는 라이트박스 모달(`CardModal.tsx`) 구현 (ESC 키 및 배경 클릭으로 닫기 지원)

---

## 로드맵 3단계: 보유 수량 영속 저장, 수집 진척도, 보유 필터 (완료)

- **Zustand 기반 보유 수량 영속 저장**
  - `useCollectionStore.ts`: `persist(localStorage)` 미들웨어를 사용하여 브라우저 로컬 저장소(`cardfolio-collection-storage`)에 보유 수량 영속 보관
  - 수량 증가(`increment`), 감소(`decrement`), 직접 설정(`setQuantity`), 팩 단위 초기화 기능 구현
- **수량 조절 컨트롤러 (`QuantityControl.tsx`)**
  - `+/-` 버튼과 직접 숫자 입력(0~999)을 모두 지원
  - 카드 타일 내 클릭 이벤트 버블링 차단(`stopPropagation`)으로 모달 오픈과 수량 조절 동작 분리
- **보유/미보유 시각적 구분**
  - 보유 카드(수량 ≥ 1): 풀컬러 표시 및 우상단 보유 수량 뱃지(`×N`) 노출
  - 미보유 카드(수량 = 0): 회색조(grayscale) 및 반투명 처리, 호버 시 불투명도 일부 복원
- **팩별 수집 진척도 프로그레스 바 (`CollectionProgress.tsx`)**
  - 수집 기준: 카드 **종류** 기준 (보유 수량이 1 이상인 카드 수 ÷ 팩 전체 카드 수)
  - 퍼센트(%) 및 수집 종수 / 총 보유 매수 통계 시각화
- **카드 목록 필터링 탭 (`CollectionFilter.tsx`)**
  - `전체` / `보유 카드` / `미보유 카드` 3가지 모드 토글 지원 및 각 상태별 실시간 카드 개수 뱃지 표시

---

## 로드맵 4단계: 위시 리스트와 목표 수량 관리 (완료)

- **위시리스트 영속 상태 스토어 (`useWishlistStore.ts`)**
  - Zustand의 `persist(localStorage)` 미들웨어를 사용하여 `cardfolio-wishlist-storage` 키로 브라우저에 영속 보관
  - 카드 ID별 목표 수량 관리, 위시 토글(`toggleWishlist`), 목표 수량 수정(`setWishQuantity`), 개별/전체 삭제(`removeFromWishlist`, `clearWishlist`) 기능 구현
- **React Router 기반 화면 전환 (`App.tsx`)**
  - `react-router-dom` 패키지 도입
  - 상단 전역 내비게이션 바 구성:
    - **카드 목록** (`/`)
    - **위시 리스트** (`/wishlist`, 등록된 위시 카드 수 실시간 뱃지 표시)
- **카드 타일 및 모달 연동 (`CardTile.tsx`, `CardModal.tsx`)**
  - **카드 타일**: 호버 시 좌측 하단에 하트 버튼(♡/♥) 노출 (이미 추가된 카드는 항상 ♥ 표시 및 활성화 색상 유지)
  - **라이트박스 모달**: 모달 하단에 위시리스트 추가/제거 토글 버튼 제공
- **위시리스트 전용 화면 (`WishlistPage.tsx`, `WishlistGrid.tsx`, `WishlistTile.tsx`)**
  - 등록된 카드를 부스터팩 카테고리 순서대로 그리드 렌더링
  - 카드 타일 클릭 시 원본 고화질 라이트박스 모달 오픈
  - 하단에서 소속 팩 명칭 확인, 목표 수량 조절(`+/-` 및 직접 입력), 개별 삭제(✕), 전체 비우기 버튼 지원
- **부스터팩 선택 상태 영속 유지 (`useCollectionStore.ts`, `CardListPage.tsx`)**
  - 마지막으로 선택된 부스터팩 ID(`selectedPackId`)를 전역 Zustand 로컬 스토리지 스토어에 보관
  - 카드 목록 ↔ 위시 리스트 간 탭 이동 시 또는 새로고침 시에도 기존에 선택했던 부스터팩이 그대로 유지되도록 개선
- **카드 레어도(등급) 메타데이터 구축 및 가중치 시스템 (`build-card-data.ts`, `card.ts`)**
  - 브랜드 및 부스터팩별 상이한 레어도 체계(`N`, `R`, `SR`, `SSR`, `MR`, `MR+`, `MLR`, `PSR`, `CP`, `CGR`, `BCGR`, `SEC` 등)를 분석하여 `src/data/cards.json`에 `rarity`, `rarityName`, `rarityRank` 메타데이터 자동 주입
  - 추후 세부 등급 삽입 및 튜닝에 유연하게 대응할 수 있도록 등급 가중치(`rarityRank`)의 range를 10 단위(10, 20, 30, ...)로 넓게 배치
- **부스터팩별 레어도 정밀 분류 및 가공 등급/시크릿(SEC) 반영 (`ToFix.txt` 반영)**
  - **신데렐라 걸즈 (vol.1~6)**:
    - R 등급의 호화 가공/사인 버전인 **CGR** (vol.1~3, 63/64종) 및 **BCGR** (vol.4~6, 63/64종) 독립 카드 엔트리 생성 (일러스트 공유, 고유 cardId 부여)
    - MR 등급의 호화 가공 버전인 **MR+** (vol.5~6, 6종) 독립 카드 엔트리 생성 (일러스트 공유, 고유 cardId 부여)
  - **밀리언라이브 (vol.1 `ミリオンライブ！ver`)**:
    - 파일명 정규식 불일치(`img_ml_xxxx.webp`)로 인해 전 종이 Other로 빠지던 문제 수정 (N 52종, R 52종, SR 52종, MR 2종 정상 분류)
    - SR의 호화 가공 버전인 **MLR** (52종) 독립 카드 엔트리 추가 생성
    - 번호순 정렬(기본값) 시 MR(0157~0158번)이 MLR(0105~0156번 가공)보다 앞에 배치되던 문제 수정 (`N -> R -> SR -> MLR -> MR` 순서 및 sortOrder 정규화)
    - 신데렐라 걸즈 팩도 번호순 체계에 맞춰 `N -> R -> CGR/BCGR -> MR -> MR+` 순서로 일관 배치
  - **프리미엄 팩 (MOIW DAY1, DAY2, IWSF)**:
    - DAY1/DAY2: R(59종), SSR(59종, `0060~0118`), SR(27종, `sr_0119~0145`) 번호 체계 오류 수정
    - IWSF: R(43종, `0001~0043`), SSR(43종, `0044~0086`), SR(25종, `0087~0111`) 분류 정정
    - IWSF 공식 사이트 미공개 시크릿 **SEC 3종**: 실제 규격에 맞는 WebP 플레이스홀더 이미지(`img_iwsf_01_sec_01~03.webp`)를 생성하여 등록
  - 총 관리 카드 수: 20개 팩 총 **2,814장**으로 확장 (모든 팩에서 `OTHER` 미분류 등급 0건 달성)
- **레어도별 종류수 바 UI 구현 (`RaritySummary.tsx`)**
  - 공식 사이트 구성과 동일하게 해당 부스터팩의 등급별 카드 종류수를 요약 뱃지(`[레어도] [종류수]종`) 형태로 표시
  - 각 레어도 뱃지 클릭 시 해당 등급 카드만 즉시 필터링(퀵 필터) 지원 및 전체 보기 초기화 기능 제공
  - 특수 기호가 포함된 등급(`MR+`) CSS 클래스 네이밍 정규화(`rarity-mr-plus`)
- **카드 등급 정렬 기능 및 상태 영속화 (`useCollectionStore.ts`, `CardListPage.tsx`)**
  - `기본 순서 (번호순)`, `등급 높은 순 (MR/SSR → N/R)`, `등급 낮은 순 (N/R → MR/SSR)` 정렬 드롭다운 지원
  - 사용자가 선택한 정렬 옵션(`sortMode`)을 Zustand 로컬 스토리지에 영속 저장하여 새로고침/탭 이동 시에도 유지
  - 같은 등급 내에서는 카드 고유 번호 순서를 안정적으로 유지
- **카드 타일 레어도 뱃지 UI (`CardTile.tsx`, `app.css`)**
  - 카드 타일 좌상단에 컴팩트한 레어도 뱃지 배치 및 등급별 고유 테마 컬러(N, R, SR, SSR, MR, MR+, SEC 등) 시각화 적용
- **스타일 및 다크 테마 완성**
  - `src/styles/app.css`에 글로벌 nav, 위시 버튼, 위시리스트 전용 그리드/타일 스타일 반영
  - `npm run typecheck` 및 `npm run build` 검증 통과

---

## 로드맵 5단계: 위시 리스트 PNG 미리보기·다운로드 및 반응형 점검

- **위시 리스트 PNG 내보내기 기능 (`html-to-image`)**
  - `html-to-image` 패키지 설치 및 연동
  - **`WishlistExportView.tsx`** — PNG 캡처 전용 정적 렌더링 뷰 구현:
    - 흰색 배경, 팩 이름 섹션 구분선, 카드 수에 따른 자동 열 수 조정 (최대 7열)
    - 카드 이미지 + **좌상단 레어도 컬러 뱃지** + **우상단 원형 목표 수량 뱃지** 표시
    - 화면에는 보이지 않고(`position:fixed; left:-99999px`) `html-to-image`만 캡처 가능
  - **`WishlistPage.tsx`** 헤더에 `🖼 이미지로 저장` 버튼 추가:
    - 버튼 클릭 → 숨겨진 뷰를 `toPng()`로 캡처 (2× 고해상도) → `wishlist_YYYY-MM-DD.png`로 자동 다운로드
    - 내보내기 진행 중 버튼 비활성화 및 `저장 중…` 상태 표시
  - `app.css`에 `.wishlist-header-actions`, `.wishlist-export-btn` 스타일 추가 (인디고 계열 테마)
  - `npm run typecheck` 및 `npm run build` 검증 통과
- **반응형 레이아웃 최종 점검 및 모바일 최적화**
  - 모바일 해상도(`max-width: 639px`) 대응 미디어 쿼리 추가:
    - 네비게이션, 헤더, 대시보드 패딩 최적화
    - 부스터팩 셀렉터 및 정렬 드롭다운 모바일 100% 폭 대응
    - 필터 탭 바(`전체/보유/미보유`) 모바일 균등 분할 및 터치 타겟 확보
    - 스마트폰 뷰포트에서 카드 및 위시리스트 그리드 2열(`repeat(2, minmax(0, 1fr))`) 최적화
    - 모달 팝업 패딩 및 높이 조정
  - 위시리스트 타일(`WishlistTile.tsx`)에도 카드 타일과 일관되게 좌상단 레어도 뱃지 표시 추가
  - `npm run typecheck` 및 `npm run build` 검증 통과

---

## 로드맵 이후 추가 구현 및 편의 기능

- **프리미엄 팩 명칭 표기 개선**:
  - `プレミアムパック DAY1` → `プレミアムパック MOIW DAY1`
  - `プレミアムパック DAY2` → `プレミアムパック MOIW DAY2` 로 UI 표시명 변경 (`scripts/build-card-data.ts`)
  - 기존 이미지 경로 및 폴더 원본 구조는 보존하면서 메타데이터 표시명 매핑 적용
- **부스터팩 선택 및 수집률 진행률 바 상단 Sticky 고정 통합**:
  - 스크롤 시 화면 상단(`top: 56px`, 글로벌 nav 바로 아래)에 부스터팩 셀렉터와 수집 진척도 진행률 바를 통합 고정(`sticky-pack-header`)
  - 좌측에 팩 선택 드롭다운과 카테고리 뱃지, 우측에 수집 통계(종수, 수집률 %, 소장 총 장수), 하단에 슬림형 그라데이션 프로그레스 바 배치
  - 스크롤 중 언제든 다른 팩으로 즉시 전환하고 수집률을 직관적으로 확인 가능하도록 UX 개선
  - 모바일 화면 가변 폭 정렬 및 블러 백드롭(`backdrop-filter: blur(14px)`) 적용
- **다크 모드 / 라이트 모드 전환 토글 지원**:
  - `useThemeStore.ts` 구현: Zustand + `persist(localStorage)` 기반 테마 상태 관리 (`dark` / `light`)
  - 상단 글로벌 네비게이션 바 우측에 직관적인 원클릭 테마 토글 버튼(☀️/🌙) 배치
  - CSS 변수(`--bg-primary`, `--bg-secondary`, `--bg-card`, `--text-primary`, `--border-color` 등) 기반 전체 테마 체계화
  - 카드 미보유 타일, 스켈레톤, 라이트박스 모달, 드롭다운, 상단 고정 헤더 등 라이트 모드 전용 세부 컴포넌트 시각 보정
- `npm run typecheck` 및 `npm run build` 검증 통과

### 2026-10-17 — 아이돌 검색·데이터 추가 및 UI 개선

- **아이돌 검색 추가**: 전체·시리즈·팩별 이름·별칭 검색과 신호등 검색 지원.
- **검색 확장**: 샤니마스(REFRAC7IONS 포함)·SideM 유닛의 한·일 이름·별칭 검색, 쉼표로 여러 인물·유닛 검색 및 자동완성 지원.
- **검색 상태 유지**: 위시 리스트 왕복 시 검색어·필터·페이지를 유지하고, 홈 로고 클릭 시 초기화.
- **아이돌 데이터 추가**: 아이돌·직원·교사 등 검색용 인물 347명 등록.
- **카드 연결 완료**: IWSF의 SR·SEC를 제외한 모든 카드에 등장 인물 연결.
- **검색 UI 개선**: 추천 목록 폭을 검색창에 맞추고 신호등을 마지막에 배치. 키보드·터치 선택 지원.
- **단체 카드 옵션 추가**: 검색 결과에서 2인 이상 카드 포함·제외 및 관련 통계 갱신.
- **화면 편의 개선**: 로고 클릭 시 전체 카드 화면으로 복귀, 라이트 모드 레어도 개수 가독성 개선.
- **보유 수량 일괄 추가**: 카드 다중 선택·현재 페이지 전체 선택, 각 1장씩 추가 및 최근 작업 되돌리기 지원.
- **검증**: 타입 검사·프로덕션 빌드 통과, PC·모바일 동작 확인.

### 2026-10-18 — 위시 리스트 일괄 추가 및 삭제 UI 개선

- 카드 다중 선택에서 위시 리스트 일괄 추가·되돌리기 지원. 기존 목표 수량 유지.
- 위시 리스트 전체 삭제 확인창을 다크·라이트 모드에 맞는 모달로 교체.
- 타입 검사·프로덕션 빌드 및 PC·모바일·키보드 동작 검증 완료.

### 2026-10-21 — 위시 리스트 정렬 기능 추가

- **위시 리스트 정렬 옵션 지원**:
  - 부스터 팩 순 (기본값): 7대 시리즈 공식 순서 및 팩 내 번호 순으로 정렬.
  - 등급 높은 순 / 등급 낮은 순: 카드 레어도 가중치(rarityRank) 기준 내림차순/오름차순 정렬 (동일 등급 내 팩 순서 유지).
  - 아이돌 이름순 (가나다): 1인 카드를 한국어 이름 가나다순으로 정렬.
  - 아이돌 이름순 (가나순): 1인 카드를 일본 가나(五十音/히라가나 읽기)순으로 정렬.
- **단체 카드 및 미연결 카드 처리**:
  - 2인 이상 단체 카드는 요청에 따라 이름순 정렬 결과의 맨 마지막에 팩 순서대로 모아서 배치.
  - 인물 정보가 없는 카드(IWSF 일부 등)는 단체 카드 뒤에 팩 순서대로 배치.
- **UI 및 상태 영속화**:
  - 위시리스트 헤더의 오클릭 방지를 위해 [전체 삭제]와 분리하여 [이미지로 저장] 버튼 왼쪽에 정렬 드롭다운 배치.
  - useWishlistStore에 sortMode를 포함하여 localStorage에 영속 저장 (새로고침 시 유지).
  - PNG 이미지 내보내기(WishlistExportView)는 기존대로 부스터 팩별 구성을 온전히 유지.
- **검증**: 
pm run typecheck 및 
pm run build 정상 통과.


### 2026-10-28 — 페이지당 카드 표시 개수 옵션 추가

- **페이지당 카드 표시 개수 선택 기능 구현**:
  - 기본 60장 외에 드롭다운을 통해 `30장씩`, `60장씩`(기본값), `120장씩`, `전체 보기` 옵션 선택 지원.
  - `useCardBrowseStore`에 `pageSize: PageSizeOption` 상태 및 `setPageSize` 액션 추가 (표시 개수 변경 시 1페이지로 안전하게 리셋).
  - `CardListPage.tsx` 상단 컨트롤 바에 정렬 드롭다운과 함께 표시 개수 드롭다운 배치.
  - `전체 보기` 선택 시 페이지 분할 없이 현재 필터링된 모든 카드를 한 번에 탐색할 수 있도록 처리하고 하단 페이지네이션 숨김.
  - 팩 범위(단일 팩 / 시리즈 전체 / 전체 카드 / 검색 결과) 전반에 걸쳐 일관되게 페이지 크기 옵션 적용.
- **반응형 스타일 및 레이아웃 조정 (`app.css`)**:
  - `.collection-controls-right` 래퍼를 도입하여 데스크톱에서는 정렬과 표시 개수를 나란히 배치하고, 모바일(<640px)에서는 각각 100% 폭으로 깔끔하게 정렬되도록 조정.
- **검증**: `npm run typecheck` 및 `npm run build` 정상 통과.

- **위시 리스트 페이지 아이돌 검색 기능 추가 (`WishlistPage.tsx`, `app.css`)**:
  - 위시 리스트 상단에 `IdolSearch` 검색창 별도 행(B안) 배치.
  - 인물 및 유닛, 별칭 검색 지원 및 단체 카드 항상 포함 검색.
  - 검색 중일 때 검색 결과 안내 바(`N장 / 전체 M장`) 및 [검색 해제] 버튼 제공, 검색 결과 없을 시 전용 안내 UI 표시.
  - 이미지 저장 시 검색된 카드들만 모아서 부스터 팩 순서대로 PNG 내보내기 지원 (A안 반영).


### 2026-11-01 — 미사용 레거시 컴포넌트 및 CSS 정리

- **미사용 컴포넌트 정리**:
  - 과거 수집 진척도 표시용으로 사용되다 상단 고정 헤더 개편 이후 어디에서도 참조되지 않던 `src/features/collection/CollectionProgress.tsx` 제거.
- **스타일시트 정리 (`app.css`)**:
  - `CollectionProgress` 전용 레거시 스타일(`.collection-progress-container`, `.progress-stats`, `.progress-bar-track` 등 약 70줄) 제거.
- **검증**: `npm run typecheck` 및 `npm run build` 정상 통과.


### 2026-11-03 — 패키지 보안 취약점 업데이트

- **의존성 보안 패치 (`package.json`, `package-lock.json`)**:
  - `npm audit`에서 검출된 `vite` 및 `source-map-js` 보안 취약점 해결 (`vite` 8.3.0 -> 8.3.5 업데이트).
  - 의존성 취약점 0건 달성 (`found 0 vulnerabilities`).
- **검증**: `npm run typecheck` 및 `npm run build` 정상 통과.

### 2026-11-12 — Cloudflare Pages 무료 호스팅 준비: 공식 CDN 이미지 직접 참조 전환

- **배경**: Cloudflare Pages 무료 정적 호스팅 배포를 위한 사전 준비 작업.
  - 카드 이미지를 로컬 `images/` 폴더 대신 공식 사이트(`cardfolio.idolmaster-official.jp`) CDN URL에서 직접 로드하도록 전환.
  - 공식 CDN 핫링킹 허용 여부 사전 검증 완료 (외부 도메인 `<img>` 태그 로딩 테스트 통과).
- **변경 사항**:
  - `scripts/build-card-data.ts`: `imagePath` 필드를 로컬 경로(`/images/...`)에서 공식 CDN URL(`https://cardfolio.idolmaster-official.jp/images/cardlist/...`)로 교체. `sourceUrl`과 동일한 값 사용.
  - `vite.config.ts`: 로컬 이미지 서빙 및 `dist/images/` 복사 담당 커스텀 플러그인(`cardfolio-images`) 제거.
  - `.gitignore`: `src/data/cards.json` 제외 항목 삭제 → git에 포함하여 CI 빌드 시 사용 가능하게 함.
  - `src/data/cards.json`: `imagePath`가 공식 CDN URL로 갱신된 상태로 재생성 후 git 포함 대상으로 전환.
- **검증**: `npm run build:card-data`, `npm run typecheck`, `npm run build` 정상 통과.


### 2026-11-13 — 보유 수량 및 위시리스트 데이터 백업/복원(내보내기·불러오기) 기능 구현

- **배경**: 별도의 DB/서버 없이 개인 브라우저 LocalStorage에만 저장되는 데이터를 다른 기기나 브라우저로 백업/이전할 수 있도록 JSON 기반의 데이터 이식성 기능 제공.
- **주요 구현 내용**:
  - `src/utils/dataTransfer.ts`:
    - `exportData`: 현재 `quantities`(보유 수량)와 `wishes`(위시리스트 목표 수량)를 버전 및 타임스탬프 메타데이터를 포함한 JSON 파일(`cardfolio-backup-YYYYMMDD.json`)로 다운로드.
    - `parseBackupFile`: 업로드된 JSON 파일의 버전(version 1) 및 유효성을 검증하여 파싱.
  - `src/components/DataTransferDialog.tsx`:
    - 내보내기 및 파일 업로드(불러오기) 모달 UI 구현.
    - 불러오기 시 기존 브라우저 데이터를 덮어쓰기 전 백업 파일 내 보유 종류 수·위시리스트 수량 및 생성 일시를 표시하고 확인 단계를 거치도록 안전장치 마련.
    - ESC 키 및 오버레이 클릭 닫기 지원.
  - `src/app/App.tsx`:
    - 상단 글로벌 내비게이션 바 우측에 데이터 관리 아이콘 버튼 추가.
  - `src/styles/app.css`:
    - 내비게이션 바 버튼, 모달 다이얼로그, 카드 레이아웃, 결과 및 확인 화면, 라이트 모드 대응 스타일 추가.
  - `vite.config.ts`:
    - 최신 Vite 빌드 환경 호환을 위해 `resolve.alias` 경로 설정을 `fileURLToPath` 기반으로 정리.
- **검증**: `npm run typecheck` 및 `npm run build` 정상 통과.


### 2026-12-14 — 신규 프리미엄 팩 `プレミアムパック CLASH M@TCH!!` 데이터 추가

- **배경**: 신데렐라 걸즈 × 밀리언라이브 합동 라이브 기념 신규 프리미엄 팩(`CLASH M@TCH!! プレミアムパック`)의 공식 카드리스트 공개 데이터 반영.
- **주요 구현 내용**:
  - `images/プレミアムパック CLASH M@TCH!!/`: 공식 카드리스트에 공개된 123종(`img_cgml_01_0001.webp` ~ `img_cgml_01_0123.webp`) 로컬 원본 이미지 배치 (미공개 SEC 12종은 공식 CDN 이미지 부재로 추후 공개 시 추가 예정).
  - `src/data/clash-match-pack-order.json`: R(1~54)·SSR(64~117) 개인 카드에 적용되는 출연 아이돌 54인 순서 정의.
  - `scripts/build-card-data.ts`: `getCardRarity()`에 `プレミアムパック CLASH M@TCH!!` 레어도 구간 추가 (`R`: 63종, `SSR`: 54종, `MR`: 6종).
  - `scripts/card-idol-rules.ts`: 개인 카드(1~54, 64~117) 및 2인 콜라보 카드(R 55~63, MR 118~123) 123종 전체 아이돌 ID 매핑 추가.
  - `src/utils/packCategories.ts`: `getSubOrder()`에 `CLASH M@TCH` 정렬 순서(4) 추가 (`MOIW DAY1` → `MOIW DAY2` → `IWSF` → `CLASH M@TCH!!`).
  - `src/data/cards.json`: `npm run build:card-data`로 재생성 완료 (총 21개 팩, 2,937장).
- **검증**: `npm run build:card-data`, `npm run typecheck`, `npm run build` 정상 통과 및 `プレミアムパック CLASH M@TCH!!` 123종 레어도/아이돌 ID/카테고리 정렬 검증 완료.


### 2026-12-14 — 위시 리스트 내보내기 기능을 인쇄 / PDF 출력 뷰로 전환

- **배경**: 공식 CDN 이미지 직접 참조 전환 이후 공식 CDN이 CORS(`Access-Control-Allow-Origin`) 헤더를 제공하지 않아 `html-to-image` 기반 PNG 캡처가 실패하던 문제 해결. 별도 서버/프록시 호출 및 스패밍 위험이 없는 순수 정적 인쇄/PDF 출력 방식으로 전환.
- **주요 구현 내용**:
  - `src/features/wishlist/WishlistExportView.tsx`:
    - `ExportViewForCapture`를 `WishlistPrintModal`로 전환 (`createPortal` 기반 미리보기 모달).
    - 팩별 그룹핑, 레어도 뱃지, 목표 수량 뱃지, 검색 필터 요약 및 이미지 로드 상태 표시 지원.
    - 가로형/세로형 카드 모두 잘리지 않도록 `object-fit: contain` 적용 및 ESC/오버레이 닫기 지원.
  - `src/pages/WishlistPage.tsx`:
    - `html-to-image` 동적 마운트 캡처 로직 제거, `🖨 인쇄 / PDF 저장` 버튼 클릭 시 인쇄 미리보기 모달 오픈.
    - 검색 중일 때는 검색된 위시 카드만, 아닐 때는 전체 위시 카드를 팩 순서대로 출력.
  - `src/styles/app.css`:
    - 미리보기 모달 스타일 및 `@media print` 다중 페이지 출력 규칙(`body.is-printing-wishlist #root` 숨김, `print-color-adjust: exact`, `break-inside: avoid` 등) 추가.
  - `package.json`, `package-lock.json`: 미사용 `html-to-image` 패키지 제거.
- **검증**: `npm run typecheck` 및 `npm run build` 정상 통과.


### 2026-12-23 — 검색창 브랜드 검색 지원

- **주요 구현 내용**:
  - `src/components/IdolSearch.tsx`: 검색창 `placeholder`를 `이름·유닛 검색`에서 `이름·유닛·브랜드 검색`으로 수정.
  - `src/utils/idolSearch.ts`: `getSearchGroups()`에 브랜드별 검색 그룹(`brandDefinitions`) 추가 및 자동완성/정확 매칭 지원.
    - 사무원·교사(`isStaff`) 등 기타 인원도 브랜드 검색 결과에 포함.
    - `밀리언라이브` 검색 시 밀리언라이브 정규팩에 등장하는 765 올스타즈 13인을 함께 포함(총 53명).
    - `아이돌마스터` / `올스타즈` 검색 시 765 올스타즈 및 사무원 14명 기준으로 매칭되어 밀리언라이브 정규팩 내 올스타즈 카드도 함께 검색되도록 구성.
- **검증**: `npm run typecheck`, `npm run build` 및 브랜드별 검색 결과(`findMatchingIdolIds`, `getIdolSearchSuggestions`) 검증 통과.


### 2026-12-23 — 의존성 패키지 최신화 및 보안 취약점 패치

- **주요 구현 내용**:
  - `npm update` 실행으로 `package-lock.json` 내 전체 의존성 최신 호환 버전 갱신 (`vite` `8.3.5` → `8.4.5`, `react-router-dom` `7.18.4` → `7.18.8`, `react`/`react-dom` `19.3.0` → `19.3.1`, `zustand` `5.0.15` → `5.1.1`, `@vitejs/plugin-react` `6.1.1` → `6.4.0`, `typescript` `7.0.2` → `7.1.2`, `tsx` `4.23.13` → `4.23.16`, `@types/node` `26.5.1` → `26.6.12`, `@types/react` `19.3.0` → `19.3.4`).
  - `vite` Critical 1건 및 `react-router` High 2건 해소 (`npm audit` 취약점 0건 달성).
- **검증**: `npm outdated` (미갱신 항목 0건), `npm audit` (`found 0 vulnerabilities`), `npm run typecheck`, `npm run build` 정상 통과.


### 2026-12-29 — 서비스 표기명을 `Cardfolio Binder`로 변경

- **주요 구현 내용**:
  - `index.html`: 문서 `<title>`을 `Cardfolio Binder`로 변경.
  - `src/app/App.tsx`: 상단 네비게이션 로고 텍스트 및 `aria-label`을 `Cardfolio Binder`로 변경.
  - `src/features/wishlist/WishlistExportView.tsx`: 인쇄/PDF 출력 상단 제목을 `Cardfolio Binder 위시 리스트`로 변경.
  - 기존 사용자 `localStorage` 키 및 백업 포맷은 호환성을 위해 유지.
- **검증**: `npm run typecheck` 및 `npm run build` 정상 통과.


### 2026-12-29 — 최초 방문자 안내 및 도움말(`?`) 모달 구현

- **주요 구현 내용**:
  - `src/components/HelpDialog.tsx`:
    - `HELP_GUIDE_VERSION = '1'` 및 `localStorage` 키(`cardfolio-help-guide-version`) 기반 안내 확인 여부 관리(`hasSeenHelpGuide`, `markHelpGuideSeen`).
    - 카드 조회/수량 관리, 아이돌·유닛·브랜드 검색, 위시리스트 및 인쇄/PDF 저장, 브라우저 저장 및 JSON 백업 안내 UI 구현 (`ESC` 및 바깥 클릭 닫기 지원).
  - `src/app/App.tsx`:
    - 최초 방문 시(또는 안내 버전 불일치 시) `HelpDialog` 자동 표시, 닫을 때 현재 안내 버전 기록.
    - 상단 네비게이션 바 테마 토글 버튼 우측에 `?` 도움말 버튼 추가.
  - `src/styles/app.css`: `.help-nav-btn`, `.help-dialog` 다크/라이트 모드 및 모바일 반응형 스타일 추가.
- **검증**: `npm run typecheck` 및 `npm run build` 정상 통과.

