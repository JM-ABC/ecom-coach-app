import { describe, it, expect } from 'vitest';
import { EVENTS } from '../brand/events';
import { PLATFORM_META } from '../lib/data';
import { TREND_KEYWORD_GROUPS } from '../brand/trend-keywords';
import { BATCH_KEYS } from '../app/api/trends/route';

// 리뷰 지적: brand/events.ts는 플랫폼 키를 리터럴 문자열로 ~101회 사용한다
// (예: platforms: ['momq', 'coupang', 'naver']). lib/data.ts의 PLATFORM_META는
// 자사몰 항목을 [BRAND.id] 계산된 키로 등록한다. 포크가 BRAND.id만 바꾸고
// brand/events.ts의 리터럴을 누락하면, 에러 없이 자사몰 플랫폼 카드가
// PlatformInsights에서 조용히 사라진다 (meta가 없으면 null 반환). 이 테스트는
// 그 드리프트를 막는 회귀 가드다.
describe('brand config invariants (silent-drift guard)', () => {
  it('EVENTS의 모든 platforms 항목은 PLATFORM_META에 등록된 키여야 한다', () => {
    for (const event of EVENTS) {
      for (const platform of event.platforms) {
        expect(
          platform in PLATFORM_META,
          `event "${event.id}"의 platform "${platform}"이 PLATFORM_META에 없음`
        ).toBe(true);
      }
    }
  });

  // 관련 드리프트: trends/route.ts의 BATCH_KEYS는 non-null assertion(!)으로
  // TREND_KEYWORD_GROUPS에서 그룹을 찾는다. BATCH_KEYS가 참조하는 키가
  // TREND_KEYWORD_GROUPS에 없으면 import 시점에 throw한다.
  it('trends/route.ts의 BATCH_KEYS가 참조하는 모든 키는 TREND_KEYWORD_GROUPS에 존재해야 한다', () => {
    const knownKeys = new Set(TREND_KEYWORD_GROUPS.map(g => g.ourKey));
    for (const batch of BATCH_KEYS) {
      for (const key of batch) {
        expect(knownKeys.has(key), `BATCH_KEYS의 "${key}"가 TREND_KEYWORD_GROUPS에 없음`).toBe(true);
      }
    }
  });
});
