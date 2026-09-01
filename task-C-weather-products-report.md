# Task C — Weather Products Vertical/Generic Split

## 1. Classification table (12 products, 4 events × 3)

| Event | Idx | Product name | category | Classification |
|---|---|---|---|---|
| heat (폭염) | 0 | 이동식 에어컨·냉풍기 | `l_electric` | generic |
| heat | 1 | 아이스팩·쿨링 매트 | `l_body` | generic |
| heat | 2 | 제습기·선풍기 | `l_electric` | generic |
| cold (한파) | 0 | 전기요·온열 매트 | `l_electric` | generic |
| cold | 1 | 유아 경량 패딩·방한복 | `b_fashion` | **vertical** |
| cold | 2 | 수면 조끼·내복 | `b_bedding` | **vertical** |
| rain (강수) | 0 | 휴대용 우산·우비 | `b_safety` | **vertical** (name sounds generic, category says vertical) |
| rain | 1 | 제습기·제습제 | `l_electric` | generic |
| rain | 2 | 방수 매트·현관 발판 | `l_air` | generic |
| snow (눈/적설) | 0 | 발열 내의·방한 장갑 | `b_fashion` | **vertical** |
| snow | 1 | 유아 방수 장화·방한화 | `b_safety` | **vertical** |
| snow | 2 | 전기 히터·온열기구 | `l_electric` | generic |

Heat event has **zero** vertical products, so `VERTICAL_WEATHER_PRODUCTS` in `brand/weatherProducts.ts` omits a `heat` key entirely, per the task instructions.

## 2. `brand/weatherProducts.ts` (new file)

```ts
import type { Product } from '@/lib/types';

export const VERTICAL_WEATHER_PRODUCTS: Partial<Record<'cold' | 'rain' | 'snow', Product[]>> = {
  cold: [
    { name: '유아 경량 패딩·방한복', reason: '외출 필수 방한 아이템', urgency: 'high', category: 'b_fashion' },
    { name: '수면 조끼·내복', reason: '취침 저온 대응 수요', urgency: 'mid', category: 'b_bedding' },
  ],
  rain: [
    { name: '휴대용 우산·우비', reason: '강수 당일 즉시 구매', urgency: 'high', category: 'b_safety' },
  ],
  snow: [
    { name: '발열 내의·방한 장갑', reason: '적설 시 외출 준비 수요', urgency: 'high', category: 'b_fashion' },
    { name: '유아 방수 장화·방한화', reason: '어린이 등원 대비 필수', urgency: 'high', category: 'b_safety' },
  ],
};
```

All entries moved verbatim (name/reason/urgency/category unchanged).

## 3. `app/api/weather/route.ts` changes

- Added `import { VERTICAL_WEATHER_PRODUCTS } from '@/brand/weatherProducts';` (same `@/brand/...` alias convention already used for `import { BRAND } from '@/brand/config';`).
- Heat event: unchanged — all 3 products are generic, left as inline literals.
- Cold event: `products: [GENERIC_COLD_0, ...(VERTICAL_WEATHER_PRODUCTS.cold ?? [])]`
- Rain event: `products: [...(VERTICAL_WEATHER_PRODUCTS.rain ?? []), GENERIC_RAIN_1, GENERIC_RAIN_2]`
- Snow event: `products: [...(VERTICAL_WEATHER_PRODUCTS.snow ?? []), GENERIC_SNOW_2]`

The `?? []` fallback is defensive typing only (the object is a `Partial<Record<...>>`); at runtime the keys always exist since they are hardcoded in the same file.

## 4. Index-by-index order verification (original vs reconstructed)

### heat — unchanged, no reconstruction needed
| Idx | Original | Reconstructed | Match |
|---|---|---|---|
| 0 | 이동식 에어컨·냉풍기 (l_electric) | 이동식 에어컨·냉풍기 (l_electric) | identical (untouched) |
| 1 | 아이스팩·쿨링 매트 (l_body) | 아이스팩·쿨링 매트 (l_body) | identical (untouched) |
| 2 | 제습기·선풍기 (l_electric) | 제습기·선풍기 (l_electric) | identical (untouched) |

### cold — `[GENERIC_COLD_0, ...VERTICAL_WEATHER_PRODUCTS.cold]`
| Idx | Original | Reconstructed | Match |
|---|---|---|---|
| 0 | 전기요·온열 매트 (l_electric) | 전기요·온열 매트 (l_electric) — inline literal | ✅ |
| 1 | 유아 경량 패딩·방한복 (b_fashion) | `VERTICAL_WEATHER_PRODUCTS.cold[0]` = 유아 경량 패딩·방한복 (b_fashion) | ✅ |
| 2 | 수면 조끼·내복 (b_bedding) | `VERTICAL_WEATHER_PRODUCTS.cold[1]` = 수면 조끼·내복 (b_bedding) | ✅ |

### rain — `[...VERTICAL_WEATHER_PRODUCTS.rain, GENERIC_RAIN_1, GENERIC_RAIN_2]`
| Idx | Original | Reconstructed | Match |
|---|---|---|---|
| 0 | 휴대용 우산·우비 (b_safety) | `VERTICAL_WEATHER_PRODUCTS.rain[0]` = 휴대용 우산·우비 (b_safety) | ✅ |
| 1 | 제습기·제습제 (l_electric) | 제습기·제습제 (l_electric) — inline literal | ✅ |
| 2 | 방수 매트·현관 발판 (l_air) | 방수 매트·현관 발판 (l_air) — inline literal | ✅ |

### snow — `[...VERTICAL_WEATHER_PRODUCTS.snow, GENERIC_SNOW_2]`
| Idx | Original | Reconstructed | Match |
|---|---|---|---|
| 0 | 발열 내의·방한 장갑 (b_fashion) | `VERTICAL_WEATHER_PRODUCTS.snow[0]` = 발열 내의·방한 장갑 (b_fashion) | ✅ |
| 1 | 유아 방수 장화·방한화 (b_safety) | `VERTICAL_WEATHER_PRODUCTS.snow[1]` = 유아 방수 장화·방한화 (b_safety) | ✅ |
| 2 | 전기 히터·온열기구 (l_electric) | 전기 히터·온열기구 (l_electric) — inline literal | ✅ |

All 12 positions across the 4 events match the original array order and values exactly.

## 5. Files changed

- `app/api/weather/route.ts` (modified — import added, 3 of 4 `products` arrays reconstructed)
- `brand/weatherProducts.ts` (new file)

## 6. `npx tsc --noEmit`

```
$ npx tsc --noEmit
(no output)
EXIT_CODE=0
```

0 errors.
