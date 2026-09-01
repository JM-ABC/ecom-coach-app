# brand/ — 새 브랜드로 포크하기

이 폴더는 "맘큐" 브랜드 고유의 설정/콘텐츠를 담는다. 원칙적으로 새 브랜드로 포크할 때는
이 7개 파일만 교체하면 되지만, **아래 3번 목록의 core 파일들은 여전히 손으로 고쳐야 한다**
(이번 리팩터의 범위 밖).

## 1. 이 폴더의 7개 파일

| 파일 | 담당 내용 |
|---|---|
| `config.ts` | `BRAND` 객체 — id/name/vertical/domain/rules(구독·배송·사은품 정책)/ownPlatformMeta/멤버십 정책 프롬프트 원문 |
| `categories.ts` | `CATEGORIES`, `CATEGORY_GROUPS` — 취급 카테고리 id·라벨 목록 |
| `events.ts` | `EVENTS`, `LIFECYCLE_RECOS`, 상시 크로스셀 — 캘린더 이벤트/추천 상품 핵심 데이터 (가장 큰 파일) |
| `platform-tips.ts` | 자사몰 핵심 카테고리 집합 + 자사몰 전용 플랫폼 팁/대체 인사이트 |
| `competitor-strategies.ts` | 경쟁 플랫폼별 MD 브리핑 문구 + 대응 전략 문구 |
| `trend-keywords.ts` | 카테고리별 네이버 DataLab 검색어 그룹 (trends/event-trend 라우트가 공유) |
| `productCatalog.ts` | 카테고리별 대표 제품·시즌 시그널 (현재 어디서도 import되지 않는 미사용 참고 데이터) |

## 2. 반드시 알아야 할 숨은 커플링: `BRAND.id` ↔ 리터럴 문자열

**`BRAND.id`(`config.ts`)를 바꾸면, `events.ts`와 `platform-tips.ts` 안의 모든
`'momq'`(또는 그에 해당하는) 리터럴을 같이 바꿔야 한다.**

- `events.ts`의 모든 `platforms: [...]` 배열 항목 (예: `platforms: ['momq', 'coupang', 'naver']`) — 약 100군데
- `events.ts`의 `platformTips: { momq: {...} }` 같은 키

`lib/data.ts`의 `PLATFORM_META`는 자사몰 항목을 `[BRAND.id]`로 **계산해서** 등록한다.
`BRAND.id`만 바꾸고 `events.ts`의 리터럴을 놓치면:

- `PLATFORM_META['momq']`는 여전히 존재하지만 새 `BRAND.id`(예: `'acme'`) 키는 없음
- `PlatformInsights`가 `meta`를 못 찾아 `return null` → **자사몰 카드가 UI에서 조용히 사라짐**
- 타입 에러도, 런타임 에러도, 콘솔 경고도 없음 — 그냥 안 보임

`test/brand-config-invariants.test.ts`가 이 드리프트를 잡아준다
(`EVENTS[].platforms`가 전부 `PLATFORM_META`에 있는지 검사). **`BRAND.id`를 바꿨다면 이
테스트를 먼저 돌려서 통과하는지 확인할 것.**

## 3. `brand/` 밖에 있지만 포크 시 손으로 고쳐야 하는 파일

이번 core/brand 분리는 브랜드 *정체성*(이름/id/도메인/정책)만 옮겼고, 브랜드 *업종
콘텐츠*(유아용품 데이터)는 아래 파일들에 그대로 남아있다:

- `hooks/useAutoTrendEvents.ts` — `CAT_CONFIGS` (카테고리별 상품명/사유/체크리스트/MD 팁 데이터셋)
- `components/tabs/TrendReportPanel.tsx` — 자체 하드코딩된 카테고리 목록 (`app/brief/page.tsx`와 중복, `brand/categories.ts` 미사용)
- `app/brief/page.tsx` — 위와 동일한 카테고리 목록이 별도로 하드코딩됨
- `app/api/news-events/route.ts` — 네이버 뉴스 검색 쿼리가 유아/생활용품 업종에 맞춰짐
- `app/api/weather/route.ts` — 날씨 API 실패 시 폴백 이벤트의 상품명(유아 장화/패딩/쿨링 매트 등)이 하드코딩됨

그리고 의도적으로 이번 리팩터 범위 밖으로 남겨둔 마케팅 카피 컴포넌트 4개
(브랜드 톤이 짙게 섞여 있어 기계적 치환이 위험 판단):

- `components/OnboardingGuide.tsx`
- `components/PricingFooter.tsx`
- `components/PromoPlanPanel.tsx`
- `components/tabs/InsightsPanel.tsx`

## 체크리스트

새 브랜드로 포크할 때:

1. `config.ts`의 `BRAND` 값 전체 교체 (id, name, vertical, domain, rules, ownPlatformMeta, membershipPolicyPrompt)
2. `categories.ts`, `trend-keywords.ts`를 새 브랜드의 취급 카테고리로 교체
3. `events.ts`, `platform-tips.ts`를 새 콘텐츠로 교체하면서 **모든 `platforms`/`platformTips` 리터럴을 새 `BRAND.id`로 통일** (위 2번 참조)
4. `npx vitest run test/brand-config-invariants.test.ts` 로 드리프트 없는지 확인
5. 위 3번 목록의 core 파일들을 새 업종에 맞게 손으로 수정
6. `productCatalog.ts`는 미사용이므로 채우지 않아도 무방 (필요 시 실제로 연결하거나 삭제)
