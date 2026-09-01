# 맘큐 툴킷 core/brand 분리 리팩터링 Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 맘큐 전용으로 하드코딩된 로직/콘텐츠를 `brand/` 폴더로 분리해, 이 레포를 다른 쇼핑몰에도 복제 가능한 "core 엔진 + brand 설정" 구조로 만든다. 맘큐 운영 서비스는 이 작업 중·후에도 화면상 동일하게 동작해야 한다.

**Architecture:** `lib/`(core)는 타입·유틸 함수·범용 플랫폼 정보만 남기고, 맘큐 전용 데이터(카테고리, 이벤트 콘텐츠, 멤버십 정책, 경쟁사 대응 카피, 트렌드 키워드 매핑)는 신설 `brand/` 폴더로 옮긴다. `lib/data.ts`는 옮겨진 값들을 재수출(re-export)해서 기존 20여 개 소비 파일의 import 경로는 그대로 유지한다. 코드 전역의 `'momq'` 리터럴 비교는 `BRAND.id` 참조로 치환한다.

**Tech Stack:** Next.js 16 (App Router) / TypeScript strict / 기존 Vitest (이 리팩터링 범위엔 신규 유닛 테스트 없음 — 검증은 `tsc --noEmit` + 수동 화면 QA)

**참고 설계 문서:** `docs/superpowers/specs/2026-09-01-multi-brand-toolkit-design.md`

---

## 작업 원칙

- 이 계획의 모든 작업은 **`refactor/multi-brand-split` 브랜치**에서 진행한다. `main`은 건드리지 않는다.
- 이번 리팩터링은 **내용을 바꾸지 않고 위치만 옮기는 작업**이다. 화면에 보이는 문구·데이터가 리팩터링 전후로 달라지면 버그다.
- 각 Task 끝에서 `npx tsc --noEmit`이 깨끗해야 다음 Task로 넘어간다.
- 마지막에 전체 수동 QA(Task 20)를 통과해야 `main`에 merge한다.

---

### Task 1: 작업 브랜치 생성

**Step 1:** 현재 브랜치 상태 확인 및 새 브랜치 생성

```bash
git status
git checkout -b refactor/multi-brand-split
```

Expected: `Switched to a new branch 'refactor/multi-brand-split'`

---

### Task 2: `Product.momqTip` → `Product.brandTip` 타입 리네임

**Files:**
- Modify: `lib/types.ts:22`

**Step 1:** 필드명 변경

`lib/types.ts` 22번째 줄:
```ts
  momqTip?: string;
```
→
```ts
  brandTip?: string;
```

**Step 2:** 이 시점에서 타입체크 (아직 사용처는 안 고쳤으니 에러 나는 게 정상)

Run: `npx tsc --noEmit`
Expected: `lib/data.ts`, `app/api/promo-plan/route.ts`, `hooks/useAutoTrendEvents.ts`, `components/DetailPanel.tsx` 등에서 `momqTip` 관련 타입 에러 다수 발생 — 이후 Task들에서 하나씩 해소된다.

**Step 3:** 커밋

```bash
git add lib/types.ts
git commit -m "refactor: Product.momqTip을 Product.brandTip으로 일반화"
```

---

### Task 3: `brand/config.ts` 생성 — 브랜드 식별 정보 · 사업 규칙 · 멤버십 정책

**Files:**
- Create: `brand/config.ts`

**Step 1:** 폴더/파일 생성. `app/api/promo-plan/route.ts:72-98`의 멤버십 정책 블록을 그대로 옮겨온다 (내용 변경 없음, 그대로 복사).

```ts
// brand/config.ts
export const BRAND = {
  id: 'momq',
  name: '맘큐',
  vertical: '유아동',
  domain: 'momq.co.kr',
  rules: {
    subscriptionEnabled: false,
    canProposeDelivery: false,
    deliveryServiceName: '맘쑝배송',
    giftThresholdPct: 10,
  },
  ownPlatformMeta: {
    label: '맘큐',
    color: 'oklch(0.68 0.15 20)',
    bg: 'oklch(0.97 0.028 20)',
    note: '하기스 중심 유아동 자사몰',
  },
  // app/api/promo-plan/route.ts 프롬프트에서 그대로 인용하는 실제 멤버십 정책 블록.
  // 새 브랜드로 복제 시 이 문자열 전체를 그 브랜드의 실제 정책으로 교체한다.
  membershipPolicyPrompt: `[맘큐 프리미엄 멤버십 체계 — 실제 정책]
유료 가입제. 3등급(라이트/스탠다드/레귤러) 구성이며 "프리미엄 멤버십"은 프로그램 전체 명칭입니다. 상위 등급일수록 가입축하 포인트·매월 쇼핑지원금·혜택 규모가 커집니다. 혜택 설계 시 이 등급 체계를 활용하세요.

| 등급 | 가입비 | 이용기간 | 가입축하 포인트 | 매월 쇼핑지원금 | 업그레이드 보너스 | 최대 혜택 |
|------|--------|----------|------------------|------------------|--------------------|-----------|
| 라이트 | 6,000원 | 100일 | 맘큐포인트 4,000원 | 매월 3,000원 (총 12,000원·4회) | 1,000원 | 최대 17,000원 |
| 스탠다드 | 20,000원 | 365일 | 맘큐포인트 15,000원 | 매월 4,000원 (총 52,000원·13회) | 3,000원 | 최대 70,000원 |
| 레귤러 | 50,000원 | 365일 | 맘큐포인트 30,000원 | 매월 8,500원 (총 110,500원·13회) | 7,000원 | 최대 147,500원 |

등급별 포지셔닝:
- 라이트: 100일 멤버십 체험형 (가입 진입점)
- 스탠다드: 육아&생활용품 구매 고객 기본형
- 레귤러: 기저귀 반복구매 고객 혜택 강화형

공통 혜택:
- 가입축하 포인트: 가입 즉시 지급, 현금처럼 사용 (맘큐포인트)
- 매월 쇼핑지원금: 가입 즉시 + 매월 1일 쿠폰함 지급
- 멤버십데이 +5% 추가 할인 (멤버십 회원 전용)
- 업그레이드 보너스: 맘큐 신규가입 후 7일 이내 멤버십 가입 시 (라이트 1,000 / 스탠다드 3,000 / 레귤러 7,000원)
- 멤버십 재가입 보너스: 만료 후 7일 이내 재가입 시 (스탠다드·레귤러)
- 데일리리워즈 5회 참여 시 프리미엄 멤버십 추가 적립

가입 첫구매 쿠폰: 가입축하 50% 웰컴쿠폰, 기저귀 첫구매 50% 쿠폰, 육아용품 첫구매 50% 쿠폰
추천인: 추천인 링크 가입 시 총 7,000P (기본 가입축하 2,000P + 추천인 5,000P)
앱전용 30% 쿠폰: 구매 시 발급, 14일 유효, 최대 20,000원 할인

활용: 위 수치는 확정 정책이므로 그대로 인용해도 됩니다. 등급별 차등(라이트→스탠다드→레귤러)을 업그레이드 유도 훅으로 설계하고, 본 표에 없는 수치를 추가할 경우에만 "추정치"로 표기하세요.`,
} as const;

export type Brand = typeof BRAND;
```

**Step 2:** 타입체크 (신규 파일이라 에러 없어야 정상)

Run: `npx tsc --noEmit`
Expected: PASS (새 파일 자체는 독립적이라 에러 없음)

**Step 3:** 커밋

```bash
git add brand/config.ts
git commit -m "feat: brand/config.ts 신설 — 브랜드 식별정보·사업규칙·멤버십 정책 이동"
```

---

### Task 4: `brand/categories.ts` — 카테고리 체계 이동

**Files:**
- Create: `brand/categories.ts`
- Modify: `lib/data.ts:3-39`

**Step 1:** `lib/data.ts`의 `CATEGORIES`(3~33줄), `CATEGORY_GROUPS`(35~39줄) 정의를 그대로 잘라서 `brand/categories.ts`에 붙여넣는다. import는 `./types`가 아니라 `../lib/types`로 경로만 조정.

```ts
// brand/categories.ts
import type { Category, CategoryGroup } from '../lib/types';

export const CATEGORIES: Category[] = [
  // ... lib/data.ts 3~33줄 내용을 그대로 옮김 (내용 변경 없음)
];

export const CATEGORY_GROUPS: CategoryGroup[] = [
  // ... lib/data.ts 35~39줄 내용을 그대로 옮김
];
```

**Step 2:** `lib/data.ts`에서 원래 정의를 지우고 재수출로 대체 (소비 파일들의 `import { CATEGORIES } from '@/lib/data'` 구문은 안 건드림):

```ts
// lib/data.ts 최상단 import 구역에 추가
export { CATEGORIES, CATEGORY_GROUPS } from '../brand/categories';
```

**Step 3:** 타입체크

Run: `npx tsc --noEmit`
Expected: PASS

**Step 4:** 커밋

```bash
git add brand/categories.ts lib/data.ts
git commit -m "refactor: CATEGORIES/CATEGORY_GROUPS를 brand/categories.ts로 이동"
```

---

### Task 5: `brand/events.ts` — 마케팅 캘린더 콘텐츠 이동

**Files:**
- Create: `brand/events.ts`
- Modify: `lib/data.ts:193-1737`

**Step 1:** `lib/data.ts`의 `EVENTS`(193~1453줄)와 `LIFECYCLE_RECOS`(1454~1737줄) 정의 전체를 그대로 잘라서 `brand/events.ts`로 옮긴다. import 경로만 `../lib/types`로 조정.

이 파일 안에서 `momqTip:` 으로 쓰인 필드명을 전부 `brandTip:` 으로 바꾼다 (내용 문자열은 그대로, 키 이름만 변경). 에디터의 "찾아 바꾸기"(전체, 이 파일 한정)로 처리한다 — 값은 절대 건드리지 않는다.

```ts
// brand/events.ts
import type { MarketingEvent, LifecycleReco } from '../lib/types';

export const EVENTS: MarketingEvent[] = [
  // ... lib/data.ts 193~1453줄 내용, momqTip → brandTip 키만 변경
];

export const LIFECYCLE_RECOS: LifecycleReco[] = [
  // ... lib/data.ts 1454~1737줄 내용, momqTip → brandTip 키만 변경
];
```

**Step 2:** `lib/data.ts`에서 원래 정의 삭제, 재수출 추가:

```ts
export { EVENTS, LIFECYCLE_RECOS } from '../brand/events';
```

**Step 3:** `momqTip` 필드를 참조하는 나머지 소비처도 이 시점에 같이 고친다 (같은 리네임이므로 한 Task로 묶음):
- `lib/candidates.ts` — `momqTip` 참조 있는지 확인 후 있으면 변경 (Read 결과상 없었음, 확인만)
- `components/DetailPanel.tsx` — `momqTip` 참조 부분을 `brandTip`으로 변경 (Task 16에서 이 파일을 다시 다루므로, 여기서는 필드명만 우선 수정)
- `hooks/useAutoTrendEvents.ts:28` — `momqTip:` → `brandTip:` 키 변경 (내용 문자열은 이후 Task 14에서 다룸)

**Step 4:** 타입체크

Run: `npx tsc --noEmit`
Expected: PASS. 실패 시 `momqTip` 참조가 남은 파일을 grep으로 재확인:
```bash
grep -rn "momqTip" --include="*.ts" --include="*.tsx" .
```

**Step 5:** 화면 확인 (이 Task는 데이터량이 커서 특히 중요)

`npm run dev` 실행 후 캘린더 탭에서 이벤트 카드 몇 개를 열어 상품 추천·momqTip 문구(이제 brandTip)가 예전과 동일하게 보이는지 확인.

**Step 6:** 커밋

```bash
git add brand/events.ts lib/data.ts lib/candidates.ts components/DetailPanel.tsx hooks/useAutoTrendEvents.ts
git commit -m "refactor: EVENTS/LIFECYCLE_RECOS를 brand/events.ts로 이동, momqTip→brandTip 필드 통일"
```

---

### Task 6: `brand/platform-tips.ts` — 자사몰 전용 인사이트 이동 + `getPlatformInsight` 일반화

**Files:**
- Create: `brand/platform-tips.ts`
- Modify: `lib/data.ts:70-147`

**Step 1:** `lib/data.ts`의 `PLATFORM_TIPS` 중 `momq` 항목(96~101줄), `MOMQ_BABY_CATS`(105줄), `MOMQ_HOUSEHOLD_TIPS`(108~129줄)를 잘라서 `brand/platform-tips.ts`로 옮긴다. 이름은 브랜드 중립적으로 일반화한다.

```ts
// brand/platform-tips.ts
import type { EventType, PlatformInsight } from '../lib/types';

// 자사몰(BRAND.id) 카테고리가 유아 계열이 아닐 때 대체 인사이트에 쓰는 카테고리 집합
export const OWN_BRAND_CORE_CATEGORIES = new Set(['b_diaper', 'b_wipe', 'b_toy', 'b_fashion', 'b_formula', 'b_bedding', 'b_safety']);

export const OWN_BRAND_FALLBACK_TIPS: Partial<Record<EventType, PlatformInsight>> = {
  // ... 기존 MOMQ_HOUSEHOLD_TIPS 내용 그대로
};

export const OWN_BRAND_PLATFORM_TIPS: Partial<Record<EventType, PlatformInsight>> = {
  // ... 기존 PLATFORM_TIPS.momq 내용 그대로
};
```

**Step 2:** `lib/data.ts`에서 해당 블록 삭제 후, `PLATFORM_TIPS`와 `getPlatformInsight`를 BRAND 참조 기반으로 수정:

```ts
import { BRAND } from '../brand/config';
import { OWN_BRAND_CORE_CATEGORIES, OWN_BRAND_FALLBACK_TIPS, OWN_BRAND_PLATFORM_TIPS } from '../brand/platform-tips';

const PLATFORM_TIPS: Record<string, Partial<Record<EventType, PlatformInsight>>> = {
  coupang: { /* 기존 그대로 */ },
  naver: { /* 기존 그대로 */ },
  '11st': { /* 기존 그대로 */ },
  gmarket: { /* 기존 그대로 */ },
  kakao: { /* 기존 그대로 */ },
  [BRAND.id]: OWN_BRAND_PLATFORM_TIPS,
};

export function getPlatformInsight(event: MarketingEvent, platform: string): PlatformInsight | null {
  if (event.platformTips?.[platform]) return event.platformTips[platform];

  const tips = PLATFORM_TIPS[platform];
  if (!tips) return null;

  if (platform === BRAND.id && event.categories.length > 0) {
    const hasCoreCat = event.categories.some(c => OWN_BRAND_CORE_CATEGORIES.has(c));
    if (!hasCoreCat) {
      return OWN_BRAND_FALLBACK_TIPS[event.type as EventType] ?? tips[event.type as EventType] ?? null;
    }
  }

  return tips[event.type as EventType] ?? null;
}
```

**Step 3:** `PLATFORM_META`도 BRAND 병합 방식으로 수정 (57~65줄):

```ts
export const PLATFORM_META: Record<string, PlatformMeta> = {
  coupang: { /* 기존 그대로 */ },
  naver: { /* 기존 그대로 */ },
  '11st': { /* 기존 그대로 */ },
  gmarket: { /* 기존 그대로 */ },
  kakao: { /* 기존 그대로 */ },
  wemakeprice: { /* 기존 그대로 */ },
  [BRAND.id]: BRAND.ownPlatformMeta,
};
```

**Step 4:** 타입체크

Run: `npx tsc --noEmit`
Expected: PASS

**Step 5:** 커밋

```bash
git add brand/platform-tips.ts lib/data.ts
git commit -m "refactor: 자사몰 전용 플랫폼 인사이트를 brand/platform-tips.ts로 이동, getPlatformInsight BRAND.id 기반으로 일반화"
```

---

### Task 7: `components/calendar/CalendarParts.tsx` — 'momq' 리터럴 비교 치환

**Files:**
- Modify: `components/calendar/CalendarParts.tsx:58-78`

**Step 1:** 파일 상단에 `import { BRAND } from '@/brand/config';` 추가.

**Step 2:** 아래 4곳을 `BRAND.id` 참조로 치환:
- 60줄: `if (a === 'momq') return -1;` → `if (a === BRAND.id) return -1;`
- 61줄: `if (b === 'momq') return 1;` → `if (b === BRAND.id) return 1;`
- 65줄: `useState<Set<string>>(new Set(['momq']))` → `useState<Set<string>>(new Set([BRAND.id]))`
- 78줄: `const isMomq = p === 'momq';` → `const isOwnBrand = p === BRAND.id;` (변수명도 일반화, 아래 사용처도 같이 변경)

**Step 3:** 타입체크 + 화면 확인 (캘린더 탭 → 플랫폼 인사이트 섹션에서 자사몰 카드가 여전히 맨 앞에 펼쳐지는지)

Run: `npx tsc --noEmit`

**Step 4:** 커밋

```bash
git add components/calendar/CalendarParts.tsx
git commit -m "refactor: CalendarParts의 momq 리터럴 비교를 BRAND.id로 치환"
```

---

### Task 8: 플랫폼 목록 하드코딩 치환 — CRMPromos / TrendReportPanel / brief/page

**Files:**
- Modify: `components/tabs/CRMPromos.tsx:275`
- Modify: `components/tabs/TrendReportPanel.tsx:59, 142, 245, 284`
- Modify: `app/brief/page.tsx:60, 185, 319, 364`

**Step 1:** 각 파일에 `import { BRAND } from '@/brand/config';` 추가.

**Step 2:** `CRMPromos.tsx:275`
```ts
{platform === 'momq' ? '맘큐' : platform}
```
→
```ts
{platform === BRAND.id ? BRAND.name : platform}
```

**Step 3:** `TrendReportPanel.tsx`와 `app/brief/page.tsx`는 거의 동일한 코드가 중복돼 있음 (기존 중복 구조는 이번 스코프에서 통합하지 않고, 각각 동일하게 수정만 한다):
- `{ id: 'momq', label: '맘큐' }` → `{ id: BRAND.id, label: BRAND.name }`
- `new Set(['coupang', 'naver', 'momq'])` → `new Set(['coupang', 'naver', BRAND.id])`
- `` `📊 맘큐 주간 수요 브리핑 (${today})` `` → `` `📊 ${BRAND.name} 주간 수요 브리핑 (${today})` ``
- `` `맘큐 주간 수요 브리핑` `` → `` `${BRAND.name} 주간 수요 브리핑` ``

**Step 4:** 타입체크

Run: `npx tsc --noEmit`

**Step 5:** 화면 확인 — 트렌드 리포트 탭, `/brief` 페이지에서 플랫폼 선택 목록에 브랜드명이 정상 표시되는지.

**Step 6:** 커밋

```bash
git add components/tabs/CRMPromos.tsx components/tabs/TrendReportPanel.tsx app/brief/page.tsx
git commit -m "refactor: 플랫폼 목록/브리핑 카피의 momq 하드코딩을 BRAND 참조로 치환"
```

---

### Task 9: `lib/candidates.ts` — 후보 이벤트 생성 로직 치환

**Files:**
- Modify: `lib/candidates.ts:50, 64`

**Step 1:** `import { BRAND } from '../brand/config';` 추가.

**Step 2:**
- 50줄: `platforms: ['momq', 'naver', 'coupang'],` → `` platforms: [BRAND.id, 'naver', 'coupang'], ``
- 64줄: `{ d: -3, task: '맘큐 기획전 배너·상세 구성 검토', done: false },` → `` { d: -3, task: `${BRAND.name} 기획전 배너·상세 구성 검토`, done: false }, ``

**Step 3:** 타입체크

Run: `npx tsc --noEmit`

**Step 4:** 커밋

```bash
git add lib/candidates.ts
git commit -m "refactor: candidates.ts의 momq 하드코딩을 BRAND 참조로 치환"
```

---

### Task 10: `hooks/useCandidateCart.ts` — localStorage 키 브랜드 스코프화

**Files:**
- Modify: `hooks/useCandidateCart.ts:6`

**Step 1:** `import { BRAND } from '@/brand/config';` 추가.

**Step 2:**
```ts
const STORAGE_KEY = 'momq-candidate-cart';
```
→
```ts
const STORAGE_KEY = `${BRAND.id}-candidate-cart`;
```

**Step 3:** 타입체크 + 브라우저에서 장바구니 담기→새로고침 후 유지되는지 확인 (localStorage 키가 바뀌므로 기존 배포에서 이 변경이 merge되는 시점에 진행 중이던 사용자 장바구니는 한 번 초기화됨 — 영향 미미하므로 허용).

Run: `npx tsc --noEmit`

**Step 4:** 커밋

```bash
git add hooks/useCandidateCart.ts
git commit -m "refactor: candidate cart localStorage 키를 BRAND.id 기반으로 변경"
```

---

### Task 11: `app/api/weather/route.ts` — 폴백 이벤트 플랫폼 목록 치환

**Files:**
- Modify: `app/api/weather/route.ts:127, 181`

**Step 1:** `import { BRAND } from '@/brand/config';` 추가.

**Step 2:** 두 곳 모두
```ts
platforms: ['coupang', 'naver', 'momq'],
```
→
```ts
platforms: ['coupang', 'naver', BRAND.id],
```

**Step 3:** 타입체크

Run: `npx tsc --noEmit`

**Step 4:** 커밋

```bash
git add app/api/weather/route.ts
git commit -m "refactor: weather route 폴백 이벤트의 momq 하드코딩을 BRAND.id로 치환"
```

---

### Task 12: `brand/competitor-strategies.ts` — 경쟁사 대응 전략 카피 이동

**Files:**
- Create: `brand/competitor-strategies.ts`
- Modify: `hooks/useNewsAsCalendarEvents.ts:1-55`

**Step 1:** `hooks/useNewsAsCalendarEvents.ts`의 플랫폼별 `items`/`concept`/`insight` 매핑(12~17줄)과 `COUNTER_STRATEGIES`(21~26줄)를 `brand/competitor-strategies.ts`로 옮긴다. 내용은 그대로, "맘큐" 문자열 위치만 나중에 이 브랜드가 다른 이름이어도 되게 함수화한다.

```ts
// brand/competitor-strategies.ts
import { BRAND } from './config';

export const PLATFORM_EVENT_FALLBACK: Record<string, { items: string; concept: string; insight: string }> = {
  coupang:     { items: '가전·패션·식품·생활', concept: '로켓와우 멤버십 메가딜', insight: `${BRAND.name} 독점 유아 브랜드로 쿠팡 미취급 카테고리 선점` },
  gmarket:     { items: '가전·패션·생활·뷰티', concept: '빅스마일 라이브커머스·셀러 직참', insight: `라이브 기간 ${BRAND.name} 단독 기획전 동시 운영으로 트래픽 방어` },
  '11st':      { items: 'T멤버십 전 카테고리', concept: '구매 횟수 무제한 멤버십 할인', insight: `${BRAND.name} 전용 쿠폰으로 비멤버십 고객 즉시 혜택 제공` },
  naver:       { items: '전 카테고리', concept: '네이버페이 포인트 적립 빅세일', insight: `포인트 미적립 고객에게 ${BRAND.name} 전용 혜택 차별화` },
  wemakeprice: { items: '생활·식품·패션', concept: '타임딜 즉시 특가', insight: `${BRAND.name} 타임딜 병행으로 즉시 구매 전환율 제고` },
};

export const COUNTER_STRATEGIES: Record<string, string> = {
  coupang:     `쿠팡 행사 기간 → ${BRAND.name} 단독 쿠폰·번들로 유아 특화 가격 경쟁력 확보. 쿠팡 미취급 독점 브랜드 전면 배치.`,
  naver:       `네이버 행사 기간 → ${BRAND.name} 회원 전용 적립 이벤트로 충성 고객 Lock-in. 네이버 미노출 독점 번들 기획.`,
  '11st':      `11번가 행사 기간 → ${BRAND.name} 포인트 2배 이벤트로 락인 강화. 11번가 미취급 유아 특화 브랜드 집중 노출.`,
  gmarket:     `G마켓 행사 기간 → ${BRAND.name} 전용 선물 포장·기프트카드 기획으로 차별화.`,
  kakao:       `카카오 행사 기간 → ${BRAND.name} 개인화 추천 캠페인 연동으로 전환율 제고.`,
  wemakeprice: `위메프 행사 기간 → ${BRAND.name} 타임딜 운영으로 즉각적 가격 메리트 제공.`,
};
```

(원본 `kakao`용 `PLATFORM_EVENT_FALLBACK` 항목이 있었는지 `hooks/useNewsAsCalendarEvents.ts` 원본 12~17줄을 다시 확인해 누락 없이 옮긴다.)

**Step 2:** `hooks/useNewsAsCalendarEvents.ts`에서 위 두 상수 정의를 지우고 import로 대체, `ev.platform !== 'momq'`(35줄)를 `ev.platform !== BRAND.id`로 변경:

```ts
import { BRAND } from '../brand/config';
import { PLATFORM_EVENT_FALLBACK, COUNTER_STRATEGIES } from '../brand/competitor-strategies';
```

**Step 3:** 타입체크

Run: `npx tsc --noEmit`

**Step 4:** 화면 확인 — 이벤트 관리 탭의 "뉴스 감지" 섹션에서 경쟁사 플랫폼 행사 카드의 대응 전략 문구가 예전과 동일하게 보이는지 확인.

**Step 5:** 커밋

```bash
git add brand/competitor-strategies.ts hooks/useNewsAsCalendarEvents.ts
git commit -m "refactor: 경쟁사 대응 전략 카피를 brand/competitor-strategies.ts로 이동"
```

---

### Task 13: `hooks/useAutoTrendEvents.ts` — 폴백 상품 콘텐츠 브랜드화

**Files:**
- Modify: `hooks/useAutoTrendEvents.ts:28, 228`

**Step 1:** `import { BRAND } from '@/brand/config';` 추가.

**Step 2:** 228줄:
```ts
platforms: ['momq', 'coupang', 'naver'],
```
→
```ts
platforms: [BRAND.id, 'coupang', 'naver'],
```

**Step 3:** 28줄의 하드코딩된 폴백 상품 (하기스 기저귀 대용량)은 브랜드 콘텐츠이므로 `brand/events.ts`로 옮기는 대신, 이 파일이 "네이버 트렌드 급등 시 자동 이벤트 생성"이라는 core 로직이고 이 한 줄만 브랜드 예시 데이터인 점을 고려해 `brand/config.ts`가 아닌 별도 상수로 분리한다:

`brand/events.ts` 하단에 추가:
```ts
export const AUTO_TREND_FALLBACK_PRODUCT = {
  name: '하기스 기저귀 대용량',
  reason: '검색 급등 — 브랜드 1위 선점 필요',
  urgency: 'high' as const,
  category: 'b_diaper',
  prepDays: 2,
  brandTip: '맘큐 독점 단가로 경쟁 방어 가능',
};
```

`hooks/useAutoTrendEvents.ts` 28줄:
```ts
{ name: '하기스 기저귀 대용량', reason: '검색 급등 — 브랜드 1위 선점 필요', urgency: 'high', category: 'b_diaper', prepDays: 2, momqTip: '맘큐 독점 단가로 경쟁 방어 가능' },
```
→
```ts
AUTO_TREND_FALLBACK_PRODUCT,
```
(import 추가: `import { AUTO_TREND_FALLBACK_PRODUCT } from '@/brand/events';`)

**Step 4:** 타입체크

Run: `npx tsc --noEmit`

**Step 5:** 커밋

```bash
git add brand/events.ts hooks/useAutoTrendEvents.ts
git commit -m "refactor: useAutoTrendEvents 폴백 상품을 brand/events.ts로 이동"
```

---

### Task 14: `brand/trend-keywords.ts` — 카테고리·키워드 매핑 이동

**Files:**
- Create: `brand/trend-keywords.ts`
- Modify: `app/api/trends/route.ts:10`
- Modify: `app/api/event-trend/route.ts:6`

**Step 1:** 두 라우트 파일에서 카테고리별 검색 키워드 그룹 정의를 확인한다 (지금까지 확인된 건 `b_diaper` 하나뿐이지만, 파일 전체를 열어 다른 카테고리 그룹이 더 있는지 먼저 확인).

```bash
grep -n "groupName\|ourKey" app/api/trends/route.ts app/api/event-trend/route.ts
```

**Step 2:** 확인된 카테고리-키워드 그룹 전체를 `brand/trend-keywords.ts`로 옮긴다 (내용 그대로):

```ts
// brand/trend-keywords.ts
export const TREND_KEYWORD_GROUPS = [
  { groupName: '기저귀', keywords: ['기저귀', '팸퍼스', '하기스', '일회용기저귀'], ourKey: 'b_diaper' },
  // ... 두 라우트에서 확인된 나머지 그룹 전부
];
```

**Step 3:** 두 라우트 파일에서 원래 정의를 지우고 import로 대체. 두 파일의 그룹 정의 형태(필드명)가 서로 다르면(하나는 `groupName`, 하나는 `groupName` 없이 `keywords`만) 각 라우트가 필요한 필드만 매핑해서 사용하도록 조정한다 (예: `event-trend/route.ts`는 `TREND_KEYWORD_GROUPS.map(g => ({ groupName: g.groupName, keywords: g.keywords }))`).

**Step 4:** 타입체크

Run: `npx tsc --noEmit`

**Step 5:** 트렌드 리포트 탭에서 기저귀 카테고리 트렌드 데이터가 정상 조회되는지 확인 (네이버 API 키 필요 — 로컬 `.env`에 설정돼 있는지 먼저 확인).

**Step 6:** 커밋

```bash
git add brand/trend-keywords.ts app/api/trends/route.ts app/api/event-trend/route.ts
git commit -m "refactor: 카테고리-키워드 매핑을 brand/trend-keywords.ts로 이동"
```

---

### Task 15: `components/DetailPanel.tsx` — 하드코딩된 크로스셀 샘플 치환

**Files:**
- Modify: `components/DetailPanel.tsx:56, 64-65, 205`

**Step 1:** 56줄, 64~65줄의 하드코딩된 상시 크로스셀 상품(하기스 기저귀/물티슈)을 확인한다. 이 목록이 이미 `brand/events.ts`의 `EVENTS`/`LIFECYCLE_RECOS` 어딘가와 중복 콘텐츠인지, 아니면 이 컴포넌트만의 독립 상수인지 먼저 위아래 30줄을 읽어 구조를 파악한다.

**Step 2:** 독립 상수라면 `brand/events.ts`에 `ALWAYS_ON_CROSS_SELL` 같은 이름으로 옮기고 이 파일에서는 import해서 쓴다 (Task 5·13과 같은 패턴).

**Step 3:** 205줄 `getPlatformInsight(event, 'momq')` → `getPlatformInsight(event, BRAND.id)`로 변경 (`import { BRAND } from '@/brand/config';` 추가).

**Step 4:** 타입체크 + 이벤트 상세 패널 화면에서 "맘큐 핵심 상시 크로스셀"·"맘큐 대응 전략" 섹션이 예전과 동일하게 보이는지 확인.

Run: `npx tsc --noEmit`

**Step 5:** 커밋

```bash
git add components/DetailPanel.tsx brand/events.ts
git commit -m "refactor: DetailPanel의 하드코딩된 크로스셀 상품과 momq 참조를 브랜드 설정으로 이동"
```

---

### Task 16: `app/api/brief-ai/route.ts` — 브랜드 규칙 문장 동적 생성

**Files:**
- Modify: `app/api/brief-ai/route.ts:83-85`

**Step 1:** `import { BRAND } from '@/brand/config';` 추가.

**Step 2:** `buildPrompt` 함수 내 83~85줄:
```ts
- 맘큐(유아동 자사몰) 담당 MD를 위한 기획전 컨셉 정확히 3개
- 단순 시즌 상품 나열이 아닌, 여러 신호를 교차한 역발상 컨셉
- 맘큐 규칙: 구독 없음, 배송 제안 금지, CRM/번들/기획전 위주
```
→ 규칙 문장을 `BRAND.rules` 기반으로 동적 생성하는 헬퍼로 교체:

```ts
function buildBrandRuleLine(): string {
  const parts: string[] = [];
  if (!BRAND.rules.subscriptionEnabled) parts.push('구독 없음');
  if (!BRAND.rules.canProposeDelivery) parts.push('배송 제안 금지');
  parts.push('CRM/번들/기획전 위주');
  return `${BRAND.name} 규칙: ${parts.join(', ')}`;
}
```

템플릿 리터럴 내부는:
```ts
- ${BRAND.name}(${BRAND.vertical} 자사몰) 담당 MD를 위한 기획전 컨셉 정확히 3개
- 단순 시즌 상품 나열이 아닌, 여러 신호를 교차한 역발상 컨셉
- ${buildBrandRuleLine()}
```

**Step 3:** 타입체크

Run: `npx tsc --noEmit`

**Step 4:** 브리핑 탭에서 AI 컨셉 생성이 예전과 동일하게 동작하는지 확인 (`ANTHROPIC_API_KEY` 필요).

**Step 5:** 커밋

```bash
git add app/api/brief-ai/route.ts
git commit -m "refactor: brief-ai 프롬프트의 맘큐 규칙 문장을 BRAND.rules 기반 동적 생성으로 변경"
```

---

### Task 17: `app/api/trend-products/route.ts` — 프롬프트 전체 브랜드화

**Files:**
- Modify: `app/api/trend-products/route.ts:15-31`

**Step 1:** `import { BRAND } from '@/brand/config';` 추가.

**Step 2:** `buildTrendProductsPrompt` 내부 15~31줄의 "하기스 중심 유아동+생활용품 자사몰 "맘큐"" / "맘큐가 실제로..." 등 맘큐 하드코딩 문장들을 `BRAND` 값 참조로 치환:

```ts
return `당신은 ${BRAND.vertical}+생활용품 자사몰 "${BRAND.name}"의 MD입니다.
아래 소비 트렌드 기사에서 ${BRAND.name}가 실제로 판매할 수 있는 구체적 "품목 후보"를 추출하세요.

[${BRAND.name} 카테고리 ID 목록] ${req.categories.join(', ')}

[소비 트렌드 기사]
${articles}

[규칙]
- ${BRAND.name}가 실제 취급 가능한 구체 품목만. ${BRAND.name} 카테고리와 무관한 품목은 제외하세요.
- 각 품목의 category는 위 ${BRAND.name} 카테고리 ID 중 가장 맞는 것으로 매핑하세요.
${BRAND.rules.subscriptionEnabled ? '' : `- ${BRAND.name}는 정기구독 모델이 없습니다. 정기구독 제안 금지.\n`}${BRAND.rules.canProposeDelivery ? '' : '- 배송 운영(무료배송·배송보장 등) 제안 금지. 쿠팡 로켓배송 등 플랫폼 기능 언급도 하지 마세요.\n'}- 가격대(priceRange)는 확정 데이터가 아니므로 추정할 경우 estimated를 true로 설정하세요.
- signalLabel은 "기사 핵심 (뉴스)" 형식으로 작성하세요.
- sourceLink는 해당 기사의 출처 링크를 그대로 넣으세요.
- 관련 품목이 없는 기사는 후보를 만들지 마세요(빈 결과 허용).`;
```

("하기스 중심"이라는 표현은 맘큐 고유 브랜드 묘사이므로 이번엔 `BRAND.vertical`로 일반화하고, 새 브랜드 복제 시 `brand/config.ts`의 `vertical` 필드를 그 쇼핑몰 성격에 맞게 채우면 된다.)

**Step 3:** 기존 테스트 확인 — `test/trend-products-prompt.test.ts`가 이 함수의 출력 문자열을 검증하고 있을 가능성이 높으므로 먼저 열어서 어떤 문자열을 assert하는지 확인한다.

```bash
cat test/trend-products-prompt.test.ts
```

내용에 맞춰 테스트의 기대값도 `BRAND.name`/`BRAND.vertical` 등을 사용하도록 갱신한다 (하드코딩된 "맘큐"/"하기스" 문자열을 assert하고 있다면 `BRAND.name`/`BRAND.vertical`을 import해서 비교하도록 수정).

**Step 4:** 테스트 + 타입체크

Run: `npx vitest run test/trend-products-prompt.test.ts`
Run: `npx tsc --noEmit`
Expected: PASS

**Step 5:** 커밋

```bash
git add app/api/trend-products/route.ts test/trend-products-prompt.test.ts
git commit -m "refactor: trend-products 프롬프트를 BRAND 값 기반으로 일반화"
```

---

### Task 18: `app/api/promo-plan/route.ts` — 브랜드명·멤버십 정책 동적 삽입

**Files:**
- Modify: `app/api/promo-plan/route.ts` (전체 `buildPrompt` 함수, 19줄 타입 정의 포함)

**Step 1:** `import { BRAND } from '@/brand/config';` 추가.

**Step 2:** 19줄 `momqTip?: string;` → `brandTip?: string;`, 39줄 `p.momqTip` → `p.brandTip`, 안내 문구 `맘큐 전략:` → `` `${BRAND.name} 전략:` ``.

**Step 3:** 55~56줄, 72~98줄(멤버십 정책 표 전체), 107줄, 120~122줄의 "맘큐" 하드코딩을 `BRAND.name`/`BRAND.domain`/`BRAND.membershipPolicyPrompt`(Task 3에서 만든 것) 참조로 치환:

```ts
return `당신은 ${BRAND.name}(${BRAND.domain}) D2C 브랜드의 시니어 MD입니다.
아래 이벤트와 실시간 검색 트렌드 데이터를 기반으로 ${BRAND.name} 자사몰 전용 프로모션 기획서를 작성하세요.

[이벤트 정보]
...
${BRAND.membershipPolicyPrompt}

[출력 형식 — 마크다운]
...
## ${BRAND.name} 자사몰 프로모션 전략
...
주의: 쿠팡·네이버 등 외부 채널 전략은 제외. ${BRAND.name} 자사몰 프로모션에 집중.
...`;
```

**Step 4:** 타입체크

Run: `npx tsc --noEmit`

**Step 5:** AI 기획서 패널에서 실제로 기획서를 하나 생성해보고, 스트리밍 결과에 브랜드명·멤버십 표가 예전과 동일하게 인용되는지 확인 (`ANTHROPIC_API_KEY` 필요, `claude-opus-4-8` 호출이라 비용 발생 — 1회만 실행).

**Step 6:** 커밋

```bash
git add app/api/promo-plan/route.ts
git commit -m "refactor: promo-plan 프롬프트의 브랜드명·멤버십 정책을 BRAND 참조로 동적 삽입"
```

---

### Task 19: 가벼운 브랜드명 치환 — Sidebar / layout.tsx

**Files:**
- Modify: `components/Sidebar.tsx:140, 173-174`
- Modify: `app/layout.tsx:5-6`

**Step 1:** 두 파일에 `import { BRAND } from '@/brand/config';`(또는 서버 컴포넌트 metadata의 경우 동일 import) 추가.

**Step 2:** `Sidebar.tsx`:
- 140줄: `<span style={{ color: 'var(--accent)' }}>맘큐</span> MD 플래너` → `<span style={{ color: 'var(--accent)' }}>{BRAND.name}</span> MD 플래너`
- 173줄: `맘큐 MD 담당자` → `` {`${BRAND.name} MD 담당자`} ``
- 174줄: `맘큐 플랫폼` → `` {`${BRAND.name} 플랫폼`} ``

**Step 3:** `app/layout.tsx`:
```ts
title: '맘큐 MD 플래너',
description: '맘큐 D2C 브랜드 마케팅 기획 툴',
```
→
```ts
title: `${BRAND.name} MD 플래너`,
description: `${BRAND.name} D2C 브랜드 마케팅 기획 툴`,
```

**Step 4:** 타입체크 + 화면 확인 (사이드바 타이틀, 브라우저 탭 타이틀)

Run: `npx tsc --noEmit`

**Step 5:** 커밋

```bash
git add components/Sidebar.tsx app/layout.tsx
git commit -m "refactor: Sidebar/layout 타이틀의 맘큐 하드코딩을 BRAND.name으로 치환"
```

**참고:** `components/OnboardingGuide.tsx`, `components/PricingFooter.tsx`, `components/PromoPlanPanel.tsx:197,201`, `components/tabs/InsightsPanel.tsx:438,446`의 "맘큐" 문구는 이번 작업에서 다루지 않는다. 새 브랜드 복제 시 그 브랜드 톤에 맞게 손으로 다시 쓰는 것이 맞는 마케팅 카피이기 때문이다.

---

### Task 20: 전체 검증

**Step 1:** 최종 타입체크

Run: `npx tsc --noEmit`
Expected: 에러 0건

**Step 2:** 남은 `momq` 하드코딩 재확인 (스코프 밖으로 명시한 컴포넌트들만 남아야 함)

```bash
grep -rn "momq\|맘큐\|하기스" --include="*.ts" --include="*.tsx" app components hooks lib
```

Expected: `components/OnboardingGuide.tsx`, `components/PricingFooter.tsx`, `components/PromoPlanPanel.tsx`, `components/tabs/InsightsPanel.tsx` (Task 19에서 스코프 밖으로 명시한 파일들) 정도만 남아있어야 함. 그 외 파일에 남아있으면 누락된 것이므로 추가로 고친다.

**Step 3:** 로컬 서버 실행 후 수동 QA 체크리스트

```bash
npm run dev
```

브라우저에서 아래 항목을 하나씩 리팩터링 전 화면 기억과 비교:
- [ ] 캘린더(FocusView) — 이벤트 카드, D-day, 플랫폼 인사이트(자사몰 카드가 맨 앞) 정상
- [ ] 캘린더 그리드뷰/타임라인뷰 정상
- [ ] 이벤트 상세 패널 — 액션플랜, 추천 상품, 자사몰 대응 전략, 상시 크로스셀 정상
- [ ] 이벤트 관리 탭 — 뉴스 감지, 날씨 이벤트, 트렌드 이벤트, 직접 등록 정상
- [ ] 트렌드 리포트 탭 — 플랫폼 선택, 주간 브리핑 카피 정상
- [ ] `/brief` 페이지 정상
- [ ] AI 기획서 패널 — 기획서 생성 스트리밍 정상 (Task 18에서 이미 1회 확인했으면 스킵 가능)
- [ ] 시즌 기획전 탭 — 트렌드/뉴스 기반 품목 후보 + 장바구니 정상
- [ ] 사이드바 타이틀, 브라우저 탭 타이틀 정상

**Step 4:** 문제 없으면 최종 커밋 정리 후 PR 준비 (main으로의 merge는 사용자 확인 후 별도 진행 — 이 계획 범위는 여기까지)

```bash
git log --oneline refactor/multi-brand-split -20
git status
```

---

## 스코프 밖 (후속 작업)

- `docs/superpowers/specs/2026-09-01-multi-brand-toolkit-design.md`의 마이그레이션 순서 9~11단계: `ecom-toolkit` 원본 레포 생성, 신규 쇼핑몰 착수, upstream remote 연동
- `OnboardingGuide.tsx`/`PricingFooter.tsx` 등 마케팅 카피의 브랜드화 (Task 19 참고 — 의도적으로 제외)
- 새 브랜드용 `brand/events.ts` 콘텐츠 신규 작성 (MD의 콘텐츠 기획 작업, 코드 작업 아님)
