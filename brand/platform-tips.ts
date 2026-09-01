// brand/platform-tips.ts
import type { EventType, PlatformInsight } from '../lib/types';

// 자사몰(BRAND.id) 유아 카테고리 집합
export const OWN_BRAND_CORE_CATEGORIES = new Set(['b_diaper', 'b_wipe', 'b_toy', 'b_fashion', 'b_formula', 'b_bedding', 'b_safety']);

// 이벤트 카테고리가 생활/가전(l_*) 계열일 때 자사몰 대체 인사이트
export const OWN_BRAND_FALLBACK_TIPS: Partial<Record<EventType, PlatformInsight>> = {
  season: {
    tip: '봄 대청소·환절기 시즌, 맘큐에선 "성분 걱정 없는" 유아 안심 세정제·물티슈 기획전이 기회입니다. 영유아 가구의 청결 니즈와 직결됩니다.',
    action: '유아 안심 세정용품 기획전',
    metric: '신규 카테고리 유입',
  },
  holiday: {
    tip: '명절·공휴일 시즌, 유아 청결·위생용품 선물세트 기획으로 맘큐만의 차별화 포인트를 만드세요.',
    action: '유아 위생 선물세트 기획',
    metric: '객단가 향상',
  },
  platform: {
    tip: '대형 플랫폼 행사 기간, 유아 안심 세정·위생용품 번들로 자사몰 단독 기획전을 런칭하세요.',
    action: '유아 안심 번들 기획전',
    metric: '자사몰 차별화',
  },
  weather: {
    tip: '날씨 변화 시즌, 유아 피부에 안전한 세정·보습 제품 기획전이 영유아 부모의 니즈와 직결됩니다.',
    action: '유아 피부 케어 기획전',
    metric: '시즌 신규 유입',
  },
};

export const OWN_BRAND_PLATFORM_TIPS: Partial<Record<EventType, PlatformInsight>> = {
  holiday: { tip: '자사몰 CRM이 핵심 레버. 공휴일 10일 전 구매 이력 기반 세그먼트별 맞춤 쿠폰을 발송해 재구매를 유도하세요.', action: '세그먼트 타깃 쿠폰 발송', metric: '재구매 전환 유도' },
  season: { tip: '월령별(0~6 / 7~12 / 13~24개월) 상품 추천 배너로 교체. 육아 단계별 니즈가 다르므로 세분화된 기획전이 전환 훅입니다.', action: '월령 맞춤 기획전 오픈', metric: '방문자 체류 개선' },
  platform: { tip: '대형 플랫폼 행사 기간은 맘큐 신규 기능·서비스 런칭 타이밍. 번들 기획전·회원 전용 혜택 페이지를 새로 오픈해 자사몰 차별화를 강화하세요.', action: '신규 기획전 / 기능 런칭', metric: '자사몰 차별화' },
  weather: { tip: '기저귀·물티슈는 날씨 민감도가 낮습니다. 환절기에는 스킨케어·유아용품 크로스셀 배너 교체와 커뮤니티 포스팅을 연계하면 자연 유입이 증가합니다.', action: '환절기 케어 배너 + 커뮤니티 연계', metric: '객단가 및 유입 향상' },
};
