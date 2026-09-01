# brand/ — 새 브랜드로 포크하기

이 폴더는 "맘큐" 브랜드 고유의 설정/콘텐츠를 담는다. 원칙적으로 새 브랜드로 포크할 때는
이 폴더의 파일들만 교체하면 되지만, **아래 3번 목록의 core 파일들은 여전히 손으로 고쳐야 한다**
(이번 리팩터의 범위 밖).

## 1. 이 폴더의 파일들

| 파일 | 담당 내용 |
|---|---|
| `config.ts` | `BRAND` 객체 — id/name/vertical/domain/rules(구독·배송·사은품 정책)/ownPlatformMeta/멤버십 정책 프롬프트 원문 |
| `categories.ts` | `CATEGORIES`, `CATEGORY_GROUPS` — 취급 카테고리 id·라벨 목록 |
| `events.ts` | `EVENTS`, `LIFECYCLE_RECOS`, 상시 크로스셀 — 캘린더 이벤트/추천 상품 핵심 데이터 (가장 큰 파일) |
| `platform-tips.ts` | 자사몰 핵심 카테고리 집합 + 자사몰 전용 플랫폼 팁/대체 인사이트 |
| `competitor-strategies.ts` | 경쟁 플랫폼별 MD 브리핑 문구 + 대응 전략 문구 |
| `trend-keywords.ts` | 카테고리별 네이버 DataLab 검색어 그룹 (trends/event-trend 라우트가 공유) |
| `trend-queries.ts` | news-events 라우트의 업종별 소비 트렌드 뉴스 검색어 (`VERTICAL_TREND_QUERIES`) |
| `trendCatConfigs.ts` | `useAutoTrendEvents` 훅이 쓰는 카테고리별 급등 대응 상품/체크리스트/MD 팁 (`CAT_CONFIGS`) |
| `weatherProducts.ts` | weather 라우트의 날씨별(한파/강수/눈) 업종 전용 추천 상품 (`VERTICAL_WEATHER_PRODUCTS`) |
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

최초 core/brand 분리는 브랜드 *정체성*(이름/id/도메인/정책)만 옮겼고, 브랜드 *업종
콘텐츠*(유아용품 데이터)는 여러 core 파일에 남아있었다. 후속 작업으로 대부분 정리했지만,
아래 2곳은 구조적인 이유로 여전히 core에 남아있다:

- `components/tabs/CRMPromos.tsx`의 `TRIGGER_LABELS` + `lib/types.ts`의 `LifecycleTrigger` 타입
  — "생애주기 단계"(신생아/유아/미취학 등) 분류 자체가 유아용품 업종을 전제로 한 타입 설계라,
  콘텐츠 이동이 아니라 "이 구조를 다른 업종에도 쓸 것인가"라는 별도의 설계 판단이 필요함
- `app/api/weather/route.ts` — 날씨별 추천 상품은 `brand/weatherProducts.ts`로 이미 분리됐지만,
  체크리스트 항목 1곳("유아 방수 장화 재고 확인")과 상품 사유 문구 1곳("유아·반려동물 쿨링
  수요")에 업종 언급이 남아있음 — 사소해서 후속 작업에서 보류

`app/api/news-events/route.ts`, `hooks/useAutoTrendEvents.ts`,
`components/tabs/TrendReportPanel.tsx`, `app/brief/page.tsx`는 모두 브랜드 콘텐츠를
`brand/`로 이전 완료 — 이제 새 브랜드 포크 시 이 파일들은 손댈 필요 없음.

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
4. `trend-queries.ts`, `trendCatConfigs.ts`, `weatherProducts.ts`를 새 업종 콘텐츠로 교체
5. `npx vitest run test/brand-config-invariants.test.ts` 로 드리프트 없는지 확인
6. 위 3번 목록의 core 파일들(생애주기 타입, weather 라우트 잔여 문구)을 새 업종에 맞게 손으로 검토
7. `productCatalog.ts`는 미사용이므로 채우지 않아도 무방 (필요 시 실제로 연결하거나 삭제)
